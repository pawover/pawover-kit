[**@pawover/kit-hooks**](../../index.md)

***

[@pawover/kit-hooks](../../index.md) / [alova-vue](../index.md) / useAlovaWatcher

# Function: useAlovaWatcher()

> **useAlovaWatcher**\<`AG`, `Args`\>(`methodHandler`, `watchingStates`, `hookOptions?`): [`UseAlovaWatcherResult`](../interfaces/UseAlovaWatcherResult.md)\<`AG`, `Args`\>

Defined in: [alova-vue/useAlovaWatcher.ts:71](https://github.com/pawover/pawover-kit/blob/aa435b853dffe77f5db2e9617c81879f465dcfdc/packages/hooks/src/alova-vue/useAlovaWatcher.ts#L71)

Alova 监听请求 Hook（Vue）。

监听 `watchingStates`，值变化后按 `debounce` 延时请求；默认不立即请求。
并发请求中只有最新一次会写入 `data` / `loading` / `error`。
不支持 `abortLast`，需要取消时显式调用 `abort()` 或 `generation.invalidate()`。
在 `setup` 中调用；配置只在 setup 时读取一次，请传稳定的回调，需要随组件状态变化的值请在回调中读取。

## Type Parameters

### AG

`AG` *extends* `AlovaGenerics`\<`any`, `any`, `any`, `any`, `any`, `any`, `any`, `any`\>

### Args

`Args` *extends* `any`[] = `any`[]

## Parameters

### methodHandler

`Method`\<`AG`\> \| `AlovaMethodHandler`\<`AG`, `Args`\>

Method 实例，或按 `send` 参数返回 Method 的函数

### watchingStates

`WatchSource`[]

被监听的响应式来源数组

### hookOptions?

`HookOptions`\<`AG`, `Args`\> = `{}`

请求配置与回调；传 `generation` 可让多个 hook 共享同一请求序列

## Returns

[`UseAlovaWatcherResult`](../interfaces/UseAlovaWatcherResult.md)\<`AG`, `Args`\>

当前 `data` / `loading` / `error`，以及 `send` / `abort` / `invalidate` / `isCurrent` 与 `generation`

## Throws

`send` 返回的 Promise 在请求失败时以原始错误 reject

## Example

```ts
import { ref } from "vue";
import { useAlovaWatcher } from "@pawover/kit/hooks/alova-vue";

const keyword = ref("");
const { data, loading } = useAlovaWatcher(handler, [keyword], {
  debounce: 300,
  onSuccess: ({ data }) => { list.value = data; },
});
```
