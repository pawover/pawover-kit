[**@pawover/kit-hooks**](../../index.md)

***

[@pawover/kit-hooks](../../index.md) / [alova-vue](../index.md) / UseAlovaWatcherResult

# Interface: UseAlovaWatcherResult\<AG, Args\>

Defined in: [alova-vue/useAlovaWatcher.ts:15](https://github.com/pawover/pawover-kit/blob/aa435b853dffe77f5db2e9617c81879f465dcfdc/packages/hooks/src/alova-vue/useAlovaWatcher.ts#L15)

Alova 监听请求 Hook（Vue）的返回值。

## Type Parameters

### AG

`AG` *extends* `AlovaGenerics`

### Args

`Args` *extends* `any`[]

## Properties

### abort

> **abort**: () => `Promise`\<`void`\>

Defined in: [alova-vue/useAlovaWatcher.ts:29](https://github.com/pawover/pawover-kit/blob/aa435b853dffe77f5db2e9617c81879f465dcfdc/packages/hooks/src/alova-vue/useAlovaWatcher.ts#L29)

中断当前请求

#### Returns

`Promise`\<`void`\>

***

### data

> **data**: `ShallowRef`\<`AG`\[`"Responded"`\] \| `undefined`\>

Defined in: [alova-vue/useAlovaWatcher.ts:17](https://github.com/pawover/pawover-kit/blob/aa435b853dffe77f5db2e9617c81879f465dcfdc/packages/hooks/src/alova-vue/useAlovaWatcher.ts#L17)

最近一次未被取代的请求返回的数据；尚未成功时为 `undefined`

***

### error

> **error**: `ShallowRef`\<`Error` \| `undefined`\>

Defined in: [alova-vue/useAlovaWatcher.ts:21](https://github.com/pawover/pawover-kit/blob/aa435b853dffe77f5db2e9617c81879f465dcfdc/packages/hooks/src/alova-vue/useAlovaWatcher.ts#L21)

最近一次未被取代的请求的错误；成功后退回 `undefined`

***

### generation

> **generation**: [`RequestGeneration`](../../alova-generation/interfaces/RequestGeneration.md)

Defined in: [alova-vue/useAlovaWatcher.ts:35](https://github.com/pawover/pawover-kit/blob/aa435b853dffe77f5db2e9617c81879f465dcfdc/packages/hooks/src/alova-vue/useAlovaWatcher.ts#L35)

本 hook 的请求序列；传给其他 hook 的 `generation` 选项可让它们互相取代

***

### invalidate

> **invalidate**: () => `void`

Defined in: [alova-vue/useAlovaWatcher.ts:31](https://github.com/pawover/pawover-kit/blob/aa435b853dffe77f5db2e9617c81879f465dcfdc/packages/hooks/src/alova-vue/useAlovaWatcher.ts#L31)

作废当前请求序列；下一次 `send` 视为新的一次请求

#### Returns

`void`

***

### isCurrent

> **isCurrent**: () => `boolean`

Defined in: [alova-vue/useAlovaWatcher.ts:33](https://github.com/pawover/pawover-kit/blob/aa435b853dffe77f5db2e9617c81879f465dcfdc/packages/hooks/src/alova-vue/useAlovaWatcher.ts#L33)

当前请求序列是否仍然有效；调用 `invalidate` 后为 `false`

#### Returns

`boolean`

***

### loading

> **loading**: `Ref`\<`boolean`\>

Defined in: [alova-vue/useAlovaWatcher.ts:19](https://github.com/pawover/pawover-kit/blob/aa435b853dffe77f5db2e9617c81879f465dcfdc/packages/hooks/src/alova-vue/useAlovaWatcher.ts#L19)

是否有请求正在等待响应；更早的请求结束时不会覆盖最新请求的状态

***

### send

> **send**: (...`args`) => `Promise`\<[`GenerationResult`](../../alova-generation/interfaces/GenerationResult.md)\<`AG`\[`"Responded"`\]\>\>

Defined in: [alova-vue/useAlovaWatcher.ts:27](https://github.com/pawover/pawover-kit/blob/aa435b853dffe77f5db2e9617c81879f465dcfdc/packages/hooks/src/alova-vue/useAlovaWatcher.ts#L27)

发起请求。

resolve `{ stale: false, value }`；请求期间若又发起了新请求，本次 resolve `{ stale: true }` 且不写入 `data` / `loading` / `error`；请求失败时以原始错误 reject。

#### Parameters

##### args

...\[`...Args[]`, `...any[]`\]

#### Returns

`Promise`\<[`GenerationResult`](../../alova-generation/interfaces/GenerationResult.md)\<`AG`\[`"Responded"`\]\>\>
