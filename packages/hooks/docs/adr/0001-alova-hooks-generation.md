# ADR-0001: Alova hooks 内置请求代次与 pagination fork

> 注：本 ADR 中的入口命名（`/alova`、`/generation`、`/generation/vue`）已被 [ADR-0002](./0002-entry-layout-shared-alova.md) 取代；代次语义、显式共享与 pagination fork 决策仍然有效。

`@pawover/kit-hooks` 的 Alova hooks 由「透传上游 client hooks」改为**自带请求代次**：React（`/alova`）与 Vue（`/alova-vue`）两版内置同一套代次内核，`send()` 返回 `GenerationResult`，晚到响应不写管理状态、不触发回调；任意 async 任务可用 `generation.track(async (ctx) => ...)` 加入同一代次。代次原语独立为 `./generation`（框架无关）与 `./generation/vue`（`useRequestGeneration`）两个入口。pagination 改为 fork 上游 3.5.5 源码并接入代次。React / Vue 同一次 minor 发布（`0.1.1 → 0.2.0`），正文标注 breaking。

背景：旧入口只是把 `onSuccess` / `onError` / `onComplete` 挂到 exposure 上再原样返回，不持有任何代次语义。消费端因此长期手写 `generation.run(async (isCurrent) => { ... if (!isCurrent()) return ... })`，每个加载点重复包装，且分页、多请求共享、晚到失败等边界容易漏写。上游只对 watcher 类 hook 应用 `abortLast`，request / fetcher 类不应用，loading 复位也在门控之外，无法只靠选项解决。

连带决策：

1. **两版共用一套内核，各自内置代次**：React 与 Vue 的差异只保留响应式形态（值 vs `Ref`）、清理时机（`useEffect` cleanup vs `onScopeDispose`）与触发源（`useEffect` vs `onMounted` / `watch`）。竞态逻辑只有一份，默认自建、显式共享、pagination 都走同一 runner，不引入第二套实现。
2. **默认独立、显式共享、嵌套不继承**：不传 `generation` 时每个 hook 自建独立代次，同组件多个 hook 互不作废；传同一个 `generation` 才跨 hook / 跨组件 / 跨 `track` 共享；子组件不继承父组件的代次。曾评估「组件级默认共享」，因其在无关请求之间制造意外取消而被否。显式共享的 hook 不注册清理，生命周期由创建者负责。
3. **`invalidate` 可复用，`dispose` 才是终态**：同一个 generation 会在生命周期内多次作废并重开，因此把「作废」与「销毁」拆成两种语义。默认自建代次的卸载只 `invalidate`，StrictMode 双挂载与重渲染后仍可用；`dispose` 仅用于明确销毁。此项与旧原语语义不同，列入 breaking。
4. **`track` / `ctx` 作为主 API**：`track` 一次 `begin`，任务内多个请求属于同一代、互不作废；`ctx.set` / `ctx.commit` 提供受控写入，stale 时静默跳过，消费端不再手写 `isCurrent` 判定。二者是**写入门控而非事务**：写入时仍是当前代就执行，之后作废不回滚。`run` 保留为只暴露探针的底层入口。`track` 内不得调用同一 generation 的 hook / pagination `send`，否则会开新代把当前任务作废。
5. **原语独立入口**：`createRequestGeneration` 与 `Generation*` 类型放 `./generation`，不依赖任何框架；Vue 的 `useRequestGeneration` 放 `./generation/vue`，只做「创建 + 作用域销毁时 `invalidate`」。React 不提供专属适配入口，用 `createRequestGeneration()` 或 hook 返回的 `generation` 显式共享。这样无框架场景与 Svelte / Solid（本次不提供适配）也能用原语。
6. **pagination fork 上游并改造**：上游 `usePagination` 的 `send` 强制追加占位参数、内部固定监听 `page` / `pageSize`、高级方法依赖内部状态，无法在外部接入代次。因此 fork 3.5.5（MIT，保留版权与许可文本）并改造：状态原语与触发源由适配层注入，`Method.send` 为唯一发送入口，发送 / 加载 / 回调处接入 `begin` / `settle`，预取只写缓存与 `fetching` / `onFetch*`。保留全部公开能力（分页状态、`update` / `refresh` / `append` / `insert` / `remove` / `replace` / `reload`、`status` / `removing` / `replacing` / `fetching`、`onFetch*`、`preload*`、`middleware`、`debounce`）；不保留内部 stateCache 共享、`__referingObj`、`then` / suspense、`managedStates`。代价是维护 fork 与升级同步：基线锁定 3.5.5，升级前须 diff 上游 `usePagination` 与快照管理器，并同步各 fork 文件头与 `src/pagination/NOTICE.md` 的版本、日期与改动摘要。
7. **Breaking 与发布级别**：`send()` 改为返回 `Promise<GenerationResult<Responded>>`；三个回调不再出现在 exposure（运行时与类型都无）；`data` / `loading` / `error` 由 hook 自有维护；`invalidate` 语义调整、新增 `dispose`；新增 `generation` 参数、`track` / `ctx` 公共 API 与返回的 `generation` 字段；`/alova` 收紧为 React 专用（Vue 用 `/alova-vue`，Svelte / Solid 本次不支持）；`attachExposureHandlers` 删除或内部化。按 0.x 语义取 **minor**（`0.1.1 → 0.2.0`），React 与 Vue 同一 version、同一 changeset，正文标注 breaking 与新增能力。
8. **options 捕获时点与运行时不合并（接受的取舍）**：React 经 `useLatest` 读取选项，回调 / 选项可跨渲染更新；Vue 在 setup 期读取一次（分页选项同样），回调应传稳定引用，动态数据在回调内读响应式源。两版 request runtime 未抽成同一发送 / 回调内核：状态形态、清理时机与触发源不同，强行合并会把框架差异塞进运行时分支。共享的只有 generation runner 与竞态判定，不复制第二套竞态逻辑；这是有意的设计边界，不是遗漏。
9. **`abortLast` 不支持**：watcher 与 pagination 的公开选项类型声明 `abortLast?: never` 并移除该能力，运行时忽略经 JS 绕过的传参，不会发起自动网络取消。需要取消时显式 `abort()`；`generation.invalidate()` 只停止状态写入与回调，不取消网络请求。此项与旧行为不同，列入 breaking 与 changeset。

Status: accepted
