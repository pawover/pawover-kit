[**@pawover/kit-hooks**](../../index.md)

***

[@pawover/kit-hooks](../../index.md) / [alova-react](../index.md) / UseAlovaRequestResult

# Interface: UseAlovaRequestResult\<AG, Args\>

Defined in: [alova-react/useAlovaRequest.ts:10](https://github.com/pawover/pawover-kit/blob/aa435b853dffe77f5db2e9617c81879f465dcfdc/packages/hooks/src/alova-react/useAlovaRequest.ts#L10)

Alova 请求 Hook（React）的返回值。

## Type Parameters

### AG

`AG` *extends* `AlovaGenerics`

### Args

`Args` *extends* `any`[]

## Properties

### abort

> **abort**: () => `Promise`\<`void`\>

Defined in: [alova-react/useAlovaRequest.ts:24](https://github.com/pawover/pawover-kit/blob/aa435b853dffe77f5db2e9617c81879f465dcfdc/packages/hooks/src/alova-react/useAlovaRequest.ts#L24)

中断当前请求

#### Returns

`Promise`\<`void`\>

***

### data

> **data**: `AG`\[`"Responded"`\] \| `undefined`

Defined in: [alova-react/useAlovaRequest.ts:12](https://github.com/pawover/pawover-kit/blob/aa435b853dffe77f5db2e9617c81879f465dcfdc/packages/hooks/src/alova-react/useAlovaRequest.ts#L12)

最近一次未被取代的请求返回的数据；尚未成功时为 `undefined`

***

### error

> **error**: `Error` \| `undefined`

Defined in: [alova-react/useAlovaRequest.ts:16](https://github.com/pawover/pawover-kit/blob/aa435b853dffe77f5db2e9617c81879f465dcfdc/packages/hooks/src/alova-react/useAlovaRequest.ts#L16)

最近一次未被取代的请求的错误；成功后退回 `undefined`

***

### generation

> **generation**: [`RequestGeneration`](../../alova-generation/interfaces/RequestGeneration.md)

Defined in: [alova-react/useAlovaRequest.ts:30](https://github.com/pawover/pawover-kit/blob/aa435b853dffe77f5db2e9617c81879f465dcfdc/packages/hooks/src/alova-react/useAlovaRequest.ts#L30)

本 hook 的请求序列；传给其他 hook 的 `generation` 选项可让它们互相取代

***

### invalidate

> **invalidate**: () => `void`

Defined in: [alova-react/useAlovaRequest.ts:26](https://github.com/pawover/pawover-kit/blob/aa435b853dffe77f5db2e9617c81879f465dcfdc/packages/hooks/src/alova-react/useAlovaRequest.ts#L26)

作废当前请求序列；下一次 `send` 视为新的一次请求

#### Returns

`void`

***

### isCurrent

> **isCurrent**: () => `boolean`

Defined in: [alova-react/useAlovaRequest.ts:28](https://github.com/pawover/pawover-kit/blob/aa435b853dffe77f5db2e9617c81879f465dcfdc/packages/hooks/src/alova-react/useAlovaRequest.ts#L28)

当前请求序列是否仍然有效；调用 `invalidate` 后为 `false`

#### Returns

`boolean`

***

### loading

> **loading**: `boolean`

Defined in: [alova-react/useAlovaRequest.ts:14](https://github.com/pawover/pawover-kit/blob/aa435b853dffe77f5db2e9617c81879f465dcfdc/packages/hooks/src/alova-react/useAlovaRequest.ts#L14)

是否有请求正在等待响应；更早的请求结束时不会覆盖最新请求的状态

***

### send

> **send**: (...`args`) => `Promise`\<[`GenerationResult`](../../alova-generation/interfaces/GenerationResult.md)\<`AG`\[`"Responded"`\]\>\>

Defined in: [alova-react/useAlovaRequest.ts:22](https://github.com/pawover/pawover-kit/blob/aa435b853dffe77f5db2e9617c81879f465dcfdc/packages/hooks/src/alova-react/useAlovaRequest.ts#L22)

发起请求。

resolve `{ stale: false, value }`；请求期间若又发起了新请求，本次 resolve `{ stale: true }` 且不写入 `data` / `loading` / `error`；请求失败时以原始错误 reject。

#### Parameters

##### args

...\[`...Args[]`, `...any[]`\]

#### Returns

`Promise`\<[`GenerationResult`](../../alova-generation/interfaces/GenerationResult.md)\<`AG`\[`"Responded"`\]\>\>
