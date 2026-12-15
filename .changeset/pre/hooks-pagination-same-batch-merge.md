---
"@pawover/kit-hooks": minor
---

`useAlovaPagination`（`/hooks/alova-vue` 与 `/hooks/alova-react`）对同一同步批内的分页调度做合并：`debounce` 缺省或解析为 `<= 0` 时，不再在 watch 回调内同步发请求，而是挂起一个微任务，批内后续触发复用同一次登记，微任务执行时只发一次并读取最终的 `page` / `pageSize`。dispose 时清理挂起微任务，不再发送。

- 修复：Vue 入口同批执行 `pageSize.value = N; page.value = M`（或 `update({ page, pageSize })`）时，首条请求携带「新 pageSize + 旧 page」中间态并双发两次；现在只发一次且参数为最终值，与 React 批处理结果一致。
- 边界：合并仅覆盖同一同步批内 `delay <= 0` 的多次触发。`debounce` 数组混合延迟（如 `[0, 1]`）不合并——先改 `pageSize` 后改 `page` 只发一次，反序（先 `page` 后 `pageSize`）仍会先由微任务发一次、再由 timer 发一次；需要任意顺序可靠单发请用单值正数 `debounce: N`。
- 不变：公开类型与 API（`types.ts`、两入口 `UseAlovaPaginationResult`）、`send` / `refresh` / `reload` / 预取 / 代次语义、`debounce > 0` 的 timer 合并与数组索引映射、`generation.invalidate()` 不取消网络请求。
- 迁移：调用方无需改代码；缺省或 `delay <= 0` 的请求由「同步启动」变为「当前同步批结束后（微任务）启动」。若测试在赋值后立刻断言请求次数，需先等一个微任务（`await Promise.resolve()` / `flushMicrotasks()`）。
