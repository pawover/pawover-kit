[**@pawover/kit-hooks**](../../index.md)

***

[@pawover/kit-hooks](../../index.md) / [alova-react](../index.md) / useAlovaWatcher

# Function: useAlovaWatcher()

> **useAlovaWatcher**\<`AG`, `Args`\>(`methodHandler`, `watchingStates`, `hookOptions?`): [`UseAlovaWatcherResult`](../interfaces/UseAlovaWatcherResult.md)\<`AG`, `Args`\>

Defined in: [alova-react/useAlovaWatcher.ts:71](https://github.com/pawover/pawover-kit/blob/46d315bccfa7b674b0c533e891b23a40773a16a1/packages/hooks/src/alova-react/useAlovaWatcher.ts#L71)

Alova 监听请求 Hook（React）。

监听 `watchingStates`，值变化后按 `debounce` 延时请求；默认不立即请求。
并发请求中只有最新一次会写入 `data` / `loading` / `error`。
不支持 `abortLast`，需要取消时显式调用 `abort()` 或 `generation.invalidate()`。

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

`AG`\[`"StatesExport"`\]\[`"Watched"`\][]

被监听的状态值数组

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
import { useState } from "react";
import { useAlovaWatcher } from "@pawover/kit/hooks/alova-react";

const [keyword] = useState("");
const { data, loading } = useAlovaWatcher(handler, [keyword], {
  debounce: 300,
  onSuccess: ({ data }) => { setList(data); },
});
```
