[**@pawover/kit-hooks**](../../index.md)

***

[@pawover/kit-hooks](../../index.md) / [alova-generation](../index.md) / TrackContext

# Type Alias: TrackContext

> **TrackContext** = [`GenerationContext`](../interfaces/GenerationContext.md)

Defined in: [alova/generation/types.ts:127](https://github.com/pawover/pawover-kit/blob/aa435b853dffe77f5db2e9617c81879f465dcfdc/packages/hooks/src/alova/generation/types.ts#L127)

`track` 任务上下文的别名。

## Example

```ts
import type { TrackContext } from "@pawover/kit/hooks/alova-generation";

declare const ctx: TrackContext;
if (ctx.isCurrent()) ctx.commit(() => {});
```
