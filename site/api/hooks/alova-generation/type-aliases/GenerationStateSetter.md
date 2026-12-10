[**@pawover/kit-hooks**](../../index.md)

***

[@pawover/kit-hooks](../../index.md) / [alova-generation](../index.md) / GenerationStateSetter

# Type Alias: GenerationStateSetter\<T\>

> **GenerationStateSetter**\<`T`\> = (`value`) => `void`

Defined in: [alova/generation/types.ts:60](https://github.com/pawover/pawover-kit/blob/aa435b853dffe77f5db2e9617c81879f465dcfdc/packages/hooks/src/alova/generation/types.ts#L60)

接收新值或 updater 的状态写入函数，例如 React 的 `setState`。

## Type Parameters

### T

`T`

## Parameters

### value

`T` \| ((`prev`) => `T`)

## Returns

`void`

## Example

```ts
import type { GenerationStateSetter } from "@pawover/kit/hooks/alova-generation";

const setCount: GenerationStateSetter<number> = (next) => { console.log(next); };
```
