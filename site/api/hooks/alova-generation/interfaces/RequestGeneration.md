[**@pawover/kit-hooks**](../../index.md)

***

[@pawover/kit-hooks](../../index.md) / [alova-generation](../index.md) / RequestGeneration

# Interface: RequestGeneration

Defined in: [alova/generation/types.ts:144](https://github.com/pawover/pawover-kit/blob/aa435b853dffe77f5db2e9617c81879f465dcfdc/packages/hooks/src/alova/generation/types.ts#L144)

一组用来判断新旧任务的序列。

每次 `run` / `track` 开启新的一次；只有最新一次的结果会保留，旧任务的结果标记为 `stale`。可用于给任意异步任务加竞态保护。

## Example

```ts
import { createRequestGeneration } from "@pawover/kit/hooks/alova-generation";

const generation = createRequestGeneration();
const result = await generation.track(async (ctx) => {
  ctx.set(count, await fetchCount());
});
```

## Properties

### dispose

> **dispose**: () => `void`

Defined in: [alova/generation/types.ts:197](https://github.com/pawover/pawover-kit/blob/aa435b853dffe77f5db2e9617c81879f465dcfdc/packages/hooks/src/alova/generation/types.ts#L197)

永久结束该序列，之后的任务不再执行。

#### Returns

`void`

#### Example

```ts
generation.dispose();
```

***

### invalidate

> **invalidate**: () => `void`

Defined in: [alova/generation/types.ts:188](https://github.com/pawover/pawover-kit/blob/aa435b853dffe77f5db2e9617c81879f465dcfdc/packages/hooks/src/alova/generation/types.ts#L188)

作废当前这一次；之后的 `run` / `track` 开启新的一次。

常用于组件卸载或手动重置，避免旧的响应继续写入状态。

#### Returns

`void`

#### Example

```ts
generation.invalidate();
```

***

### isCurrent

> **isCurrent**: () => `boolean`

Defined in: [alova/generation/types.ts:207](https://github.com/pawover/pawover-kit/blob/aa435b853dffe77f5db2e9617c81879f465dcfdc/packages/hooks/src/alova/generation/types.ts#L207)

当前是否有尚未作废的一次。

#### Returns

`boolean`

当前有一次尚未作废时为 `true`；调用 `invalidate` 或 `dispose` 后为 `false`

#### Example

```ts
if (generation.isCurrent()) { console.log("active"); }
```

***

### run

> **run**: \<`T`\>(`task`) => `Promise`\<[`GenerationResult`](GenerationResult.md)\<`T`\>\>

Defined in: [alova/generation/types.ts:161](https://github.com/pawover/pawover-kit/blob/aa435b853dffe77f5db2e9617c81879f465dcfdc/packages/hooks/src/alova/generation/types.ts#L161)

执行任务并返回结果。

任务执行期间若开启了更新的一次或被 `invalidate()` 作废，返回 `{ stale: true }`；否则返回 `{ stale: false, value }`。

#### Type Parameters

##### T

`T`

#### Parameters

##### task

(`isCurrent`) => `Promise`\<`T`\>

接收“是否仍是最新”判断的函数

#### Returns

`Promise`\<[`GenerationResult`](GenerationResult.md)\<`T`\>\>

任务结果与是否已被取代

#### Throws

任务抛出的原始错误

#### Example

```ts
const result = await generation.run(async (isCurrent) => {
  const value = await fetchValue();
  return isCurrent() ? value : undefined;
});
```

***

### track

> **track**: \<`T`\>(`task`) => `Promise`\<[`GenerationResult`](GenerationResult.md)\<`T`\>\>

Defined in: [alova/generation/types.ts:177](https://github.com/pawover/pawover-kit/blob/aa435b853dffe77f5db2e9617c81879f465dcfdc/packages/hooks/src/alova/generation/types.ts#L177)

执行任务，并提供跳过旧结果的写入能力。

与 `run` 的返回值相同；任务内可用 `ctx.set` / `ctx.commit` 只在仍是最新时写入。

#### Type Parameters

##### T

`T`

#### Parameters

##### task

(`ctx`) => `Promise`\<`T`\>

接收上下文的函数

#### Returns

`Promise`\<[`GenerationResult`](GenerationResult.md)\<`T`\>\>

任务结果与是否已被取代

#### Throws

任务抛出的原始错误

#### Example

```ts
const result = await generation.track(async (ctx) => {
  ctx.set(count, await fetchCount());
});
```
