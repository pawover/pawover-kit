[**@pawover/kit-hooks**](../../index.md)

***

[@pawover/kit-hooks](../../index.md) / [alova-vue](../index.md) / useAlovaRequest

# Function: useAlovaRequest()

> **useAlovaRequest**\<`AG`, `Args`\>(`methodHandler`, `hookOptions?`): [`UseAlovaRequestResult`](../interfaces/UseAlovaRequestResult.md)\<`AG`, `Args`\>

Defined in: [alova-vue/useAlovaRequest.ts:58](https://github.com/pawover/pawover-kit/blob/aa435b853dffe77f5db2e9617c81879f465dcfdc/packages/hooks/src/alova-vue/useAlovaRequest.ts#L58)

Alova 请求 Hook（Vue）。

组件挂载后默认立即请求一次；并发请求中只有最新一次会写入 `data` / `loading` / `error`，更早的响应被丢弃。
在 `setup` 中调用；不传 `generation` 时每个 hook 持有独立请求序列，随作用域销毁而作废。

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
import { ref } from "vue";
import { useAlovaRequest } from "@pawover/kit/hooks/alova-vue";

const list = ref([]);
const { loading, data, error, send } = useAlovaRequest(handler, {
  immediate: false,
  onSuccess: ({ data }) => { list.value = data; },
});

await send();
```
