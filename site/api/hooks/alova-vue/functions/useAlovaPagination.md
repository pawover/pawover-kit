[**@pawover/kit-hooks**](../../index.md)

***

[@pawover/kit-hooks](../../index.md) / [alova-vue](../index.md) / useAlovaPagination

# Function: useAlovaPagination()

> **useAlovaPagination**\<`AG`, `L`, `Args`\>(`methodHandler`, `hookOptions?`): [`UseAlovaPaginationResult`](../type-aliases/UseAlovaPaginationResult.md)\<`AG`, `L`, `Args`\>

Defined in: [alova-vue/useAlovaPagination.ts:112](https://github.com/pawover/pawover-kit/blob/109885466562801ffca4e2b95a14b1978fa71e6c/packages/hooks/src/alova-vue/useAlovaPagination.ts#L112)

Alova 分页 Hook（Vue）。

默认在组件挂载后请求当前页；并发请求中只有最新一次会写入分页状态。
同批修改 `page` 与 `pageSize`（含 `update` 同时写入）在 `debounce` 缺省或 `delay <= 0` 时合并为微任务中的一次请求并取最终值；
单值正数 `debounce` 同样只发一次，混合延迟数组（如 `[0, 1]`）反序仍双发，可靠单发请用单值正数 `debounce`。
不支持 `abortLast`，需要取消时显式调用 `abort()` 或 `generation.invalidate()`。
在 `setup` 中调用；配置只在 setup 时读取一次，请传稳定的回调，需要随组件状态变化的值请在回调中读取。

## Type Parameters

### AG

`AG` *extends* `AlovaGenerics`\<`any`, `any`, `any`, `any`, `any`, `any`, `any`, `any`\>

### L

`L` *extends* `any`[]

### Args

`Args` *extends* `any`[]

## Parameters

### methodHandler

(`page`, `pageSize`, ...`args`) => `Method`\<`AG`\>

按页码与页大小创建 Method 的函数

### hookOptions?

`HookOptions`\<`AG`, `L`, `Args`\>

分页配置与回调；传 `generation` 可让多个 hook 共享同一请求序列

## Returns

[`UseAlovaPaginationResult`](../type-aliases/UseAlovaPaginationResult.md)\<`AG`, `L`, `Args`\>

分页状态、分页方法与 `generation`；`onSuccess` / `onError` / `onComplete` 只在 `hookOptions` 中生效

## Throws

`send` / `refresh` 等分页方法在请求失败时以原始错误 reject

## Example

```ts
import { ref } from "vue";
import { useAlovaPagination } from "@pawover/kit/hooks/alova-vue";

const total = ref(0);
const { data, page, pageCount, send } = useAlovaPagination(
  (page, pageSize) => api.list(page, pageSize),
  { onSuccess: ({ data }) => { total.value = data.total; } },
);
```
