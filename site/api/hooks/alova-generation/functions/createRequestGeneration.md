[**@pawover/kit-hooks**](../../index.md)

***

[@pawover/kit-hooks](../../index.md) / [alova-generation](../index.md) / createRequestGeneration

# Function: createRequestGeneration()

> **createRequestGeneration**(): [`RequestGeneration`](../interfaces/RequestGeneration.md)

Defined in: [alova/generation/createRequestGeneration.ts:20](https://github.com/pawover/pawover-kit/blob/aa435b853dffe77f5db2e9617c81879f465dcfdc/packages/hooks/src/alova/generation/createRequestGeneration.ts#L20)

创建一个请求序列，用来判断多次异步任务中哪一次仍是最新。

不依赖 React / Vue；同一序列只有最新一次 `run` / `track` 的结果会被视为有效。

## Returns

[`RequestGeneration`](../interfaces/RequestGeneration.md)

可 `run` / `track` / `invalidate` / `dispose` / `isCurrent` 的序列

## Example

```ts
import { createRequestGeneration } from "@pawover/kit/hooks/alova-generation";

const generation = createRequestGeneration();
const result = await generation.track(async (ctx) => {
  ctx.set(count, await fetchCount());
});
```
