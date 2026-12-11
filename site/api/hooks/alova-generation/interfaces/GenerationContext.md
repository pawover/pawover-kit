[**@pawover/kit-hooks**](../../index.md)

***

[@pawover/kit-hooks](../../index.md) / [alova-generation](../index.md) / GenerationContext

# Interface: GenerationContext

Defined in: [alova/generation/types.ts:80](https://github.com/pawover/pawover-kit/blob/aa435b853dffe77f5db2e9617c81879f465dcfdc/packages/hooks/src/alova/generation/types.ts#L80)

`track` 任务内可用的状态写入与副作用能力。

每次写入都会先判断任务是否仍是最新；已被取代时跳过，避免旧请求覆盖新状态。

## Example

```ts
import { createRequestGeneration } from "@pawover/kit/hooks/alova-generation";

const generation = createRequestGeneration();
await generation.track(async (ctx) => {
  const value = await fetchValue();
  if (!ctx.isCurrent()) return;
  ctx.set(count, value);
  ctx.commit(() => { loaded = true; });
});
```

## Properties

### commit

> **commit**: (`fn`) => `boolean`

Defined in: [alova/generation/types.ts:113](https://github.com/pawover/pawover-kit/blob/aa435b853dffe77f5db2e9617c81879f465dcfdc/packages/hooks/src/alova/generation/types.ts#L113)

任务仍是最新时执行副作用。

#### Parameters

##### fn

() => `void`

副作用

#### Returns

`boolean`

已执行返回 `true`，任务被取代返回 `false`

#### Throws

副作用抛出的原始错误

#### Example

```ts
const ran = ctx.commit(() => { loaded = true; });
```

***

### isCurrent

> **isCurrent**: [`GenerationProbe`](../type-aliases/GenerationProbe.md)

Defined in: [alova/generation/types.ts:82](https://github.com/pawover/pawover-kit/blob/aa435b853dffe77f5db2e9617c81879f465dcfdc/packages/hooks/src/alova/generation/types.ts#L82)

本次任务是否仍是最新一次

***

### set

> **set**: \{\<`T`\>(`target`, `value`): `void`; \<`T`\>(`target`, `value`): `void`; \}

Defined in: [alova/generation/types.ts:98](https://github.com/pawover/pawover-kit/blob/aa435b853dffe77f5db2e9617c81879f465dcfdc/packages/hooks/src/alova/generation/types.ts#L98)

写入状态。

任务已被更新的一次取代时静默跳过；两种写法分别对应响应式容器与状态写入函数。

#### Call Signature

> \<`T`\>(`target`, `value`): `void`

##### Type Parameters

###### T

`T`

##### Parameters

###### target

[`GenerationRefLike`](GenerationRefLike.md)\<`T`\>

###### value

`T`

##### Returns

`void`

#### Call Signature

> \<`T`\>(`target`, `value`): `void`

##### Type Parameters

###### T

`T`

##### Parameters

###### target

[`GenerationStateSetter`](../type-aliases/GenerationStateSetter.md)\<`T`\>

###### value

`T` \| ((`prev`) => `T`)

##### Returns

`void`

#### Param

**target**

可写 `.value` 的容器，或接收新值 / updater 的状态写入函数

#### Param

**value**

新值，或基于旧值的 updater

#### Example

```ts
// 重载 1: 写入 ref
ctx.set(count, 1);
// 重载 2: 写入 setter，支持函数 updater
ctx.set(setCount, (prev) => prev + 1);
```
