# @pawover/kit-hooks 上下文

本包的领域词汇表，由 `/domain-modeling` 在术语真正落定时惰性维护。工程技能命名领域概念时应使用本表词汇（见根 `CONTEXT-MAP.md` 与 `docs/agents/domain.md`）。

## 词汇

### 入口分层（alova-react / alova-vue / alova-generation）

公共入口按「共享实现 / 框架入口」分层。`src/alova` 只放框架无关实现（代次、pagination fork、`hookOptions`、`createBeforeRequestMiddleware`、`types`），不提供公共入口。四个公共入口为 `alova-react`（React 三个 hook 与 `BeforeRequestHandler`）、`alova-vue`（Vue 三个 hook 与 `BeforeRequestHandler`，不含 `useRequestGeneration`）、`alova-generation`（`createRequestGeneration` 与 `Generation*` / `RequestGeneration` 类型，不依赖 `vue`）、`alova-generation/vue`（仅 `useRequestGeneration`）。旧入口 `/alova`、`/generation`、`/generation/vue` 已删除，无兼容别名。

### 旧入口迁移（entry migration）

`/alova` 迁移到 `/alova-react`，`/generation` 迁移到 `/alova-generation`，`/generation/vue` 迁移到 `/alova-generation/vue`；根包对应 `/hooks/alova-react`、`/hooks/alova-generation`、`/hooks/alova-generation/vue`。`alova-vue` 不再导出 `useRequestGeneration`。

### 请求代次（generation）

一个单调递增的请求纪元。`RequestGeneration` 由 `createRequestGeneration()` 创建，或由 hook 默认自建。新任务开始时旧代次被作废；晚到的旧代次结果不再写状态、不触发回调。每次 hook / `track` / `run` 共用同一序号。

### stale

代次结果的状态位。`GenerationResult<T>` 为 `{ stale: boolean; value?: T }`：成功且仍是当前代时 `stale` 为 `false` 并带 `value`；被更新代次取代时为 `true`、不带 `value`。晚到失败仍按原错误对象 reject。

### 代次门控

写入门控，不是事务。`ctx.set` / `ctx.commit` / hook 状态写入只在「仍是当前代」时执行；`set` 静默跳过，`commit` 返回是否执行。已被取代后才发生的作废不会回滚此前已写入的值。

### invalidate

作废在途代次，下一次 `run` / `track` / `send` 重新开代，不进入终态。默认自建 generation 的卸载清理、`useRequestGeneration` 的作用域销毁都用它。

### dispose

终态。之后 `run` / `track` / `send` 不再执行任务，返回 `{ stale: true }`。仅用于明确销毁；与可复用的 `invalidate` 相对。

### run

底层入口，任务只拿到 `isCurrent` 探针，与 `track` 共用序号。保留给不需要受控写入的场景。

### track

主入口，`generation.track(async (ctx) => ...)` 让任意 async 任务加入同一代次，返回 `GenerationResult<T>`。任务内的多个请求属于同一代，互不作废；后发 `track` / `send` 作废前发。

### ctx.set / ctx.commit

`track` 任务上下文 `GenerationContext` 的写入接口。`ctx.set(target, value)` 对 `.value` 容器（Vue ref）直接赋值，或调用状态设置函数（React setter，支持函数 updater）；`ctx.commit(fn)` 在当前代执行副作用并返回是否执行。两者都只在当前代生效。

### 显式共享

把同一个 `generation` 传给多个 hook、组件或 `track`，使它们互相作废。不传时为每 hook 独立代次；嵌套组件不自动继承。显式共享的创建者负责生命周期（`invalidate` / `dispose`），hook 不代为清理。

### options 捕获时点

React 经 `useLatest` 读取 hook 选项，回调与选项可跨渲染更新；Vue 在 setup 期读取一次（分页选项同样），回调应为稳定引用，随渲染变化的数据放进响应式源并在回调内读取。两版因此不共用同一发送 / 回调内核：共享的是代次 runner 与竞态判定，响应式形态、清理时机与触发源各自实现，属接受的设计。

### abortLast（不支持）

watcher 与 pagination 的公开选项类型已移除 `abortLast`（`abortLast?: never`），运行时忽略 JS 绕过传参，不发起自动网络取消。需要取消时显式调用 `abort()`；`generation.invalidate()` 只作废状态写入，不取消网络请求。

### pagination fork

`useAlovaPagination` 不复用上游 `usePagination` 的公开实现，而是 fork Alova 3.5.5 的分页源码并改造：状态原语与触发源由适配层注入，发送与状态提交接入本包代次，预取独立于主状态。保留分页公开能力，去掉了内部 stateCache 共享、`__referingObj` 与 `then` / suspense。`delay <= 0` 的分页调度按同步批合并（微任务，批内多次触发只发一次、取最终 page / pageSize），dispose 清理挂起微任务；`debounce` 数组混合延迟（如 `[0, 1]`）反序仍双发，可靠单发用单值正数 `debounce`。升级上游前须 diff 上游分页实现与快照管理器并同步文件头。
