[**@pawover/kit-hooks**](../../index.md)

***

[@pawover/kit-hooks](../../index.md) / [alova-generation](../index.md) / GenerationRefLike

# Interface: GenerationRefLike\<T\>

Defined in: [alova/generation/types.ts:46](https://github.com/pawover/pawover-kit/blob/aa435b853dffe77f5db2e9617c81879f465dcfdc/packages/hooks/src/alova/generation/types.ts#L46)

带可写 `.value` 的响应式容器，例如 Vue 的 `Ref`。

## Example

```ts
import type { GenerationRefLike } from "@pawover/kit/hooks/alova-generation";

const count: GenerationRefLike<number> = { value: 0 };
```

## Type Parameters

### T

`T`

## Properties

### value

> **value**: `T`

Defined in: [alova/generation/types.ts:47](https://github.com/pawover/pawover-kit/blob/aa435b853dffe77f5db2e9617c81879f465dcfdc/packages/hooks/src/alova/generation/types.ts#L47)
