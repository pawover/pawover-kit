[**@pawover/kit-hooks**](../../index.md)

***

[@pawover/kit-hooks](../../index.md) / [alova-generation](../index.md) / GenerationProbe

# Type Alias: GenerationProbe

> **GenerationProbe** = () => `boolean`

Defined in: [alova/generation/types.ts:34](https://github.com/pawover/pawover-kit/blob/aa435b853dffe77f5db2e9617c81879f465dcfdc/packages/hooks/src/alova/generation/types.ts#L34)

查询某次任务是否仍是最新一次。

每次 `run` / `track` 都会开启新的一次；更早的任务调用它为 `false`。

## Returns

`boolean`

## Example

```ts
import type { GenerationProbe } from "@pawover/kit/hooks/alova-generation";
import { createRequestGeneration } from "@pawover/kit/hooks/alova-generation";

const generation = createRequestGeneration();
const isCurrent: GenerationProbe = () => generation.isCurrent();
```
