# @pawover/kit-hooks

React Hooks（5 个）+ Alova Hooks（React 入口 3 个 hook、Vue 入口 3 个 hook）+ 请求代次原语（`alova-generation`）与 Vue helper（`alova-generation/vue`）。根导出为空，必须从子路径导入。

## React Hooks

```ts
import { useLatest, useMount, useUnmount, useTitle, useResponsive } from "@pawover/kit/hooks/react";
```

| Hook | 签名 | 说明 |
| :--- | :--- | :--- |
| `useMount` | `(effect: EffectCallback \| AnyAsyncFunction) => void` | 初始化执行一次；严格模式下也只执行一次；自动使用最新 effect |
| `useUnmount` | `(effect: AnyFunction) => void` | 卸载时执行；自动使用最新 effect |
| `useLatest` | `<T>(value: T) => RefObject<T>` | 返回始终指向最新值的 ref |
| `useTitle` | `(title: string, options?: { isRestoreOnUnmount?: boolean }) => void` | 设置 `document.title`，可选卸载恢复 |
| `useResponsive` | `(options?: { breakPointTokens? }) => { responsive; current; breakPointTokens }` | 断点检测（xs ~ xxxl），多实例共享 resize 监听 |

同时导出 `BREAK_POINT_TOKEN` 常量与 `BreakPointTokens` 类型。

## Alova Hooks

React 入口：

```ts
import {
  useAlovaRequest,
  useAlovaPagination,
  useAlovaWatcher,
} from "@pawover/kit/hooks/alova-react";
import type { BeforeRequestHandler } from "@pawover/kit/hooks/alova-react";
```

Vue 3 入口（三个 hook 与 `BeforeRequestHandler`，不导出 `useRequestGeneration`）：

```ts
import {
  useAlovaRequest,
  useAlovaPagination,
  useAlovaWatcher,
} from "@pawover/kit/hooks/alova-vue";
import type { BeforeRequestHandler } from "@pawover/kit/hooks/alova-vue";
```

Vue 请求代次 helper 单独从子路径导入：

```ts
import { useRequestGeneration } from "@pawover/kit/hooks/alova-generation/vue";
```

| 导出 | 说明 |
| :--- | :--- |
| `useAlovaRequest` | 请求 hook，默认 `immediate: true`；返回自有 `data` / `loading` / `error` / `send` / `abort` / `invalidate` / `isCurrent` / `generation` |
| `useAlovaPagination` | fork 上游分页并接入代次，`methodHandler` 接收 `(page, pageSize, ...args)` |
| `useAlovaWatcher` | 监听状态自动发送（不默认 immediate） |
| `BeforeRequestHandler<AG, Args>` | 请求前回调类型；`onBeforeRequest` 由包内中间件组合，helper 不对外导出 |
| `useRequestGeneration` | 仅 `alova-generation/vue` 子路径：创建随作用域销毁而 `invalidate` 的代次 |

内置请求代次：不传 `generation` 时每个 hook 自建独立代次，互不作废；显式传同一个 `generation` 才跨 hook / 跨组件共享，嵌套不继承。`send()` 返回 `Promise<GenerationResult<T>>`（`{ stale, value }`）；晚到响应不写状态、不触发回调，晚到失败按原错误对象 reject。`onSuccess` / `onError` / `onComplete` 只从 `hookOptions` 读取。

pagination 保留 `page` / `pageSize` / `total` / `data` / `pageCount` / `isLastPage` / `update` / `refresh` / `append` / `reload` / `insert` / `remove` / `replace` / `actions` / `status` / `removing` / `replacing` / `fetching` / `onFetch*` / `preload*` / `middleware` / `debounce`。

watcher 与 pagination 不支持 `abortLast`（已从公开类型移除，运行时忽略 JS 绕过传参）：需要取消时显式调用 `abort()` 或 `generation.invalidate()`，代次作废本身不会发起网络取消。

pagination 同批修改 `page` / `pageSize`（含 `update({ page, pageSize })`）在 `debounce` 缺省或 `delay <= 0` 时合并为同步批结束后的一个微任务：只发一次请求且参数取最终值；`debounce` 为单值正数时按 timer 合并，任意赋值顺序都只发一次。注意：`debounce` 数组混合延迟（如 `[0, 1]`）不合并——先改 `pageSize` 后改 `page` 只发一次，反序（先 `page` 后 `pageSize`）仍会先发一次（微任务）再由 timer 发一次；要任意顺序可靠单发请用单值正数 `debounce: N`。合并仅覆盖 watch 触发的 `delay <= 0` 调度（`page` / `pageSize` / `watchingStates` 变化），显式调用 `send` / `refresh` / `reload` 不参与合并。

## 请求代次原语

```ts
import { createRequestGeneration } from "@pawover/kit/hooks/alova-generation";
import type { GenerationContext, GenerationResult, RequestGeneration } from "@pawover/kit/hooks/alova-generation";
import { useRequestGeneration } from "@pawover/kit/hooks/alova-generation/vue";
```

`createRequestGeneration()` 返回 `run` / `track` / `invalidate` / `dispose` / `isCurrent`；`track(async (ctx) => ...)` 让任意 async 任务加入同一代次，`ctx.set` / `ctx.commit` 提供受控写入。`/alova-generation` 不依赖框架，Svelte / Solid 等无适配入口的场景可直接使用；`/alova-generation/vue` 单独提供 `useRequestGeneration`。

> [!WARNING]
> `/alova-react` 为 React 专用，需要 `alova` 与 `react`；Vue 3 用 `/alova-vue`，需要 `alova` 与 `vue`。Alova 实例由应用自行创建（`createAlova({ statesHook })` 只负责请求执行），hook 入口只消费 Method / handler 与 hook 选项；状态形态由本包对应入口决定。

## 完整参考

- [react 子路径全部导出（自动生成）](hooks/react/)
- [alova-react 子路径全部导出（自动生成）](hooks/alova-react/)
