[**@pawover/kit-hooks**](../../index.md)

***

[@pawover/kit-hooks](../../index.md) / [alova-react](../index.md) / useAlovaRequest

# Function: useAlovaRequest()

> **useAlovaRequest**\<`AG`, `Args`\>(`methodHandler`, `hookOptions?`): [`UseAlovaRequestResult`](../interfaces/UseAlovaRequestResult.md)\<`AG`, `Args`\>

Defined in: [alova-react/useAlovaRequest.ts:55](https://github.com/pawover/pawover-kit/blob/46d315bccfa7b674b0c533e891b23a40773a16a1/packages/hooks/src/alova-react/useAlovaRequest.ts#L55)

Alova 请求 Hook（React）。

组件挂载后默认立即请求一次；并发请求中只有最新一次会写入 `data` / `loading` / `error`，更早的响应被丢弃。
不传 `generation` 时每个 hook 持有独立请求序列，互不影响。

## Type Parameters

### AG

`AG` *extends* `AlovaGenerics`\<`any`, `any`, `any`, `any`, `any`, `any`, `any`, `any`\>

### Args

`Args` *extends* `any`[] = `any`[]

## Parameters

### methodHandler

`Method`\<`AG`\> \| `AlovaMethodHandler`\<`AG`, `Args`\>

Method 实例，或按 `send` 参数返回 Method 的函数

### hookOptions?

`HookOptions`\<`AG`, `Args`\>

请求配置与回调；传 `generation` 可让多个 hook 共享同一请求序列

## Returns

[`UseAlovaRequestResult`](../interfaces/UseAlovaRequestResult.md)\<`AG`, `Args`\>

当前 `data` / `loading` / `error`，以及 `send` / `abort` / `invalidate` / `isCurrent` 与 `generation`

## Throws

`send` 返回的 Promise 在请求失败时以原始错误 reject

## Example

```ts
import { useAlovaRequest } from "@pawover/kit/hooks/alova-react";

const { loading, data, error, send } = useAlovaRequest(handler, {
  immediate: false,
  onSuccess: ({ data }) => { setList(data); },
});

await send();
```
