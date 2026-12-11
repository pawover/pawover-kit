[**@pawover/kit-hooks**](../../index.md)

***

[@pawover/kit-hooks](../../index.md) / [alova-react](../index.md) / UseAlovaWatcherResult

# Interface: UseAlovaWatcherResult\<AG, Args\>

Defined in: [alova-react/useAlovaWatcher.ts:16](https://github.com/pawover/pawover-kit/blob/aa435b853dffe77f5db2e9617c81879f465dcfdc/packages/hooks/src/alova-react/useAlovaWatcher.ts#L16)

Alova 监听请求 Hook（React）的返回值。

## Type Parameters

### AG

`AG` *extends* `AlovaGenerics`

### Args

`Args` *extends* `any`[]

## Properties

### abort

> **abort**: () => `Promise`\<`void`\>

Defined in: [alova-react/useAlovaWatcher.ts:30](https://github.com/pawover/pawover-kit/blob/aa435b853dffe77f5db2e9617c81879f465dcfdc/packages/hooks/src/alova-react/useAlovaWatcher.ts#L30)

中断当前请求

#### Returns

`Promise`\<`void`\>

***

### data

> **data**: `AG`\[`"Responded"`\] \| `undefined`

Defined in: [alova-react/useAlovaWatcher.ts:18](https://github.com/pawover/pawover-kit/blob/aa435b853dffe77f5db2e9617c81879f465dcfdc/packages/hooks/src/alova-react/useAlovaWatcher.ts#L18)

最近一次未被取代的请求返回的数据；尚未成功时为 `undefined`

***

### error

> **error**: `Error` \| `undefined`

Defined in: [alova-react/useAlovaWatcher.ts:22](https://github.com/pawover/pawover-kit/blob/aa435b853dffe77f5db2e9617c81879f465dcfdc/packages/hooks/src/alova-react/useAlovaWatcher.ts#L22)

最近一次未被取代的请求的错误；成功后退回 `undefined`

***

### generation

> **generation**: [`RequestGeneration`](../../alova-generation/interfaces/RequestGeneration.md)

Defined in: [alova-react/useAlovaWatcher.ts:36](https://github.com/pawover/pawover-kit/blob/aa435b853dffe77f5db2e9617c81879f465dcfdc/packages/hooks/src/alova-react/useAlovaWatcher.ts#L36)

本 hook 的请求序列；传给其他 hook 的 `generation` 选项可让它们互相取代

***

### invalidate

> **invalidate**: () => `void`

Defined in: [alova-react/useAlovaWatcher.ts:32](https://github.com/pawover/pawover-kit/blob/aa435b853dffe77f5db2e9617c81879f465dcfdc/packages/hooks/src/alova-react/useAlovaWatcher.ts#L32)

作废当前请求序列；下一次 `send` 视为新的一次请求

#### Returns

`void`

***

### isCurrent

> **isCurrent**: () => `boolean`

Defined in: [alova-react/useAlovaWatcher.ts:34](https://github.com/pawover/pawover-kit/blob/aa435b853dffe77f5db2e9617c81879f465dcfdc/packages/hooks/src/alova-react/useAlovaWatcher.ts#L34)

当前请求序列是否仍然有效；调用 `invalidate` 后为 `false`

#### Returns

`boolean`

***

### loading

> **loading**: `boolean`

Defined in: [alova-react/useAlovaWatcher.ts:20](https://github.com/pawover/pawover-kit/blob/aa435b853dffe77f5db2e9617c81879f465dcfdc/packages/hooks/src/alova-react/useAlovaWatcher.ts#L20)

是否有请求正在等待响应；更早的请求结束时不会覆盖最新请求的状态

***

### send

> **send**: (...`args`) => `Promise`\<[`GenerationResult`](../../alova-generation/interfaces/GenerationResult.md)\<`AG`\[`"Responded"`\]\>\>

Defined in: [alova-react/useAlovaWatcher.ts:28](https://github.com/pawover/pawover-kit/blob/aa435b853dffe77f5db2e9617c81879f465dcfdc/packages/hooks/src/alova-react/useAlovaWatcher.ts#L28)

发起请求。

resolve `{ stale: false, value }`；请求期间若又发起了新请求，本次 resolve `{ stale: true }` 且不写入 `data` / `loading` / `error`；请求失败时以原始错误 reject。

#### Parameters

##### args

...\[`...Args[]`, `...any[]`\]

#### Returns

`Promise`\<[`GenerationResult`](../../alova-generation/interfaces/GenerationResult.md)\<`AG`\[`"Responded"`\]\>\>
