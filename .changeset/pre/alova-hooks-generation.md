---
"@pawover/kit-hooks": minor
---

Alova hooks 内置请求代次，Vue 版新增 `/alova-vue` 入口，代次原语新增 `/generation` 与 `/generation/vue` 入口。

### Breaking Changes

- `send()` 返回 `Promise<GenerationResult<Responded>>`（`{ stale, value }`），不再是原始响应。
- `onSuccess` / `onError` / `onComplete` 不再出现在返回对象上（运行时与类型），只从 `hookOptions` 读取。
- `data` / `loading` / `error` 由 hook 自有维护，不再透传上游 `managedStates`。
- `invalidate()` 改为可复用（作废后下一次 `send` / `track` 重新开代），终态由新增的 `dispose()` 承担。
- `/alova` 收紧为 React 专用；Vue 改用 `/alova-vue`；本次不为 Svelte / Solid 提供适配。
- `useAlovaPagination` 改为 fork 上游分页实现并接入代次：保留分页公开能力，不保留内部 stateCache 共享、`__referingObj`、`then` / suspense。
- watcher 与 pagination 的公开选项类型移除 `abortLast`（`abortLast?: never`），运行时不再接受自动 abort；取消请显式调用 `abort()` 或 `generation.invalidate()`（后者只作废状态，不取消网络请求）。

### New Capabilities

- 每个 hook 默认自建独立代次，同组件多个 hook 互不作废；显式传入同一个 `generation` 才跨 hook / 跨组件共享，嵌套不继承。
- 晚到响应不写 `data` / `loading` / `error`、不触发三回调；晚到失败按原错误对象 reject。
- `createRequestGeneration()` 提供 `run` / `track` / `invalidate` / `dispose` / `isCurrent`；`generation.track(async (ctx) => ...)` 让任意 async 任务加入同一代次。
- `ctx.set` / `ctx.commit` 提供受控写入（写入门控，非事务）；`ctx.isCurrent` 绑定本次任务。
- Vue 版新增三个 Alova hooks 与 `useRequestGeneration`；hook 返回 `generation` 字段便于显式共享。
- pagination 保留 `page` / `pageSize` / `total` / `data` / `pageCount` / `isLastPage` / `update` / `refresh` / `append` / `reload` / `insert` / `remove` / `replace` / `actions` / `status` / `removing` / `replacing` / `fetching` / `onFetch*` / `preload*` / `middleware` / `debounce`。

### Coverage Boundary

覆盖显式代次共享与单 hook 操作；不覆盖自动组件级 / 全局共享、跨应用共享、业务失败分类、提示策略与版本快照、SSR 自动请求、Vue 2 / Nuxt、`abortLast` 式自动网络取消与网络强制取消。

Vue 的 hook 选项（含 pagination）在 setup 期读取一次：回调应传稳定引用，随渲染变化的数据请在回调内读取响应式源；React 经 `useLatest` 支持跨渲染更新选项。
