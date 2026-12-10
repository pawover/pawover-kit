[**@pawover/kit-hooks**](../../index.md)

***

[@pawover/kit-hooks](../../index.md) / [alova-react](../index.md) / useAlovaPagination

# Function: useAlovaPagination()

> **useAlovaPagination**\<`AG`, `L`, `Args`\>(`methodHandler`, `hookOptions?`): [`UseAlovaPaginationResult`](../type-aliases/UseAlovaPaginationResult.md)\<`AG`, `L`, `Args`\>

Defined in: [alova-react/useAlovaPagination.ts:107](https://github.com/pawover/pawover-kit/blob/46d315bccfa7b674b0c533e891b23a40773a16a1/packages/hooks/src/alova-react/useAlovaPagination.ts#L107)

Alova 分页 Hook（React）。

默认在组件挂载后请求当前页；并发请求中只有最新一次会写入分页状态。
不支持 `abortLast`，需要取消时显式调用 `abort()` 或 `generation.invalidate()`。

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
import { useAlovaPagination } from "@pawover/kit/hooks/alova-react";

const { data, page, pageCount, send } = useAlovaPagination(
  (page, pageSize) => api.list(page, pageSize),
  { onSuccess: ({ data }) => { setTotal(data.total); } },
);
```
