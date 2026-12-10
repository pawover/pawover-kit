[**@pawover/kit-hooks**](../../index.md)

***

[@pawover/kit-hooks](../../index.md) / [alova-generation](../index.md) / GenerationResult

# Interface: GenerationResult\<T\>

Defined in: [alova/generation/types.ts:13](https://github.com/pawover/pawover-kit/blob/aa435b853dffe77f5db2e9617c81879f465dcfdc/packages/hooks/src/alova/generation/types.ts#L13)

一次任务的结果。

`stale: false` 表示这次任务仍是最新，`value` 为任务返回值；`stale: true` 表示结果已被更新的一次任务取代，`value` 省略。

## Example

```ts
import type { GenerationResult } from "@pawover/kit/hooks/alova-generation";

const result: GenerationResult<number> = { stale: false, value: 1 };
```

## Type Parameters

### T

`T`

## Properties

### stale

> **stale**: `boolean`

Defined in: [alova/generation/types.ts:15](https://github.com/pawover/pawover-kit/blob/aa435b853dffe77f5db2e9617c81879f465dcfdc/packages/hooks/src/alova/generation/types.ts#L15)

结果是否已被更新的一次任务取代

***

### value?

> `optional` **value?**: `T`

Defined in: [alova/generation/types.ts:17](https://github.com/pawover/pawover-kit/blob/aa435b853dffe77f5db2e9617c81879f465dcfdc/packages/hooks/src/alova/generation/types.ts#L17)

未被取代时的任务返回值
