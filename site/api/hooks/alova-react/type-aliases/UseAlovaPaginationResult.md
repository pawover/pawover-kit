[**@pawover/kit-hooks**](../../index.md)

***

[@pawover/kit-hooks](../../index.md) / [alova-react](../index.md) / UseAlovaPaginationResult

# Type Alias: UseAlovaPaginationResult\<AG, L, Args\>

> **UseAlovaPaginationResult**\<`AG`, `L`, `Args`\> = `Omit`\<`UsePaginationExposure`\<`AG`, `L`, `Args`\>, `"onSuccess"` \| `"onError"` \| `"onComplete"` \| `"send"` \| `"then"` \| `"__proxyState"` \| `"__referingObj"` \| `"onFetchSuccess"` \| `"onFetchError"` \| `"onFetchComplete"` \| `"refresh"` \| `"reload"`\> & `object`

Defined in: [alova-react/useAlovaPagination.ts:27](https://github.com/pawover/pawover-kit/blob/aa435b853dffe77f5db2e9617c81879f465dcfdc/packages/hooks/src/alova-react/useAlovaPagination.ts#L27)

Alova 分页 Hook（React）的返回值。

## Type Parameters

### AG

`AG` *extends* `AlovaGenerics`

### L

`L` *extends* `any`[]

### Args

`Args` *extends* `any`[]

## Type Declaration

### generation

> **generation**: [`RequestGeneration`](../../alova-generation/interfaces/RequestGeneration.md)

本 hook 的请求序列；传给其他 hook 的 `generation` 选项可让它们互相取代

### onFetchComplete

> **onFetchComplete**: (`handler`) => `UseAlovaPaginationResult`\<`AG`, `L`, `Args`\>

订阅预取完成事件。

#### Parameters

##### handler

`PaginationFetchCompleteHandler`\<`AG`, `Args`\>

预取结束时调用，参数含 `status`、`data` 或 `error`

#### Returns

`UseAlovaPaginationResult`\<`AG`, `L`, `Args`\>

本 hook 的返回值，可继续链式订阅

### onFetchError

> **onFetchError**: (`handler`) => `UseAlovaPaginationResult`\<`AG`, `L`, `Args`\>

订阅预取失败事件。

#### Parameters

##### handler

`PaginationFetchErrorHandler`\<`AG`, `Args`\>

预取失败时调用，参数含 `error`、`method` 与 `args`

#### Returns

`UseAlovaPaginationResult`\<`AG`, `L`, `Args`\>

本 hook 的返回值，可继续链式订阅

### onFetchSuccess

> **onFetchSuccess**: (`handler`) => `UseAlovaPaginationResult`\<`AG`, `L`, `Args`\>

订阅预取成功事件。

#### Parameters

##### handler

`PaginationFetchHandler`\<`AG`, `Args`\>

预取成功时调用，参数含 `data`、`method`、`args` 与是否来自缓存

#### Returns

`UseAlovaPaginationResult`\<`AG`, `L`, `Args`\>

本 hook 的返回值，可继续链式订阅

### refresh

> **refresh**: (`pageOrItemPage?`) => `Promise`\<`AG`\[`"Responded"`\] \| `undefined`\>

刷新指定页；不传参数时刷新当前页，传入列表项时刷新该项所在页（仅 append 模式）。

被更新的请求取代时 resolve `undefined`；请求失败时以原始错误 reject。

#### Parameters

##### pageOrItemPage?

`number` \| `L`\[`number`\]

#### Returns

`Promise`\<`AG`\[`"Responded"`\] \| `undefined`\>

### reload

> **reload**: () => `Promise`\<`AG`\[`"Responded"`\] \| `undefined`\>

清空分页缓存并从第一页重新请求。

被更新的请求取代时 resolve `undefined`；请求失败时以原始错误 reject。

#### Returns

`Promise`\<`AG`\[`"Responded"`\] \| `undefined`\>

### send

> **send**: (...`args`) => `Promise`\<[`GenerationResult`](../../alova-generation/interfaces/GenerationResult.md)\<`AG`\[`"Responded"`\]\>\>

发起当前页请求。

resolve `{ stale: false, value }`；请求期间若又发起了新请求，本次 resolve `{ stale: true }` 且不写入分页状态。

#### Parameters

##### args

...\[`...Args`, `...any[]`\]

#### Returns

`Promise`\<[`GenerationResult`](../../alova-generation/interfaces/GenerationResult.md)\<`AG`\[`"Responded"`\]\>\>
