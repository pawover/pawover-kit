[**@pawover/kit-hooks**](../../index.md)

***

[@pawover/kit-hooks](../../index.md) / [alova-generation-vue](../index.md) / useRequestGeneration

# Function: useRequestGeneration()

> **useRequestGeneration**(): [`RequestGeneration`](../../alova-generation/interfaces/RequestGeneration.md)

Defined in: [alova/generation/vue.ts:22](https://github.com/pawover/pawover-kit/blob/aa435b853dffe77f5db2e9617c81879f465dcfdc/packages/hooks/src/alova/generation/vue.ts#L22)

创建一个随当前 Vue 作用域销毁而作废的请求序列。

在组件的 `setup` 中调用；作用域销毁时自动作废进行中的请求。
不在作用域内调用时不会自动清理，需要自行调用 `invalidate()` / `dispose()`。

## Returns

[`RequestGeneration`](../../alova-generation/interfaces/RequestGeneration.md)

可 `run` / `track` / `invalidate` / `dispose` / `isCurrent` 的序列

## Example

```ts
import { useRequestGeneration } from "@pawover/kit/hooks/alova-generation/vue";
import { useAlovaRequest } from "@pawover/kit/hooks/alova-vue";

const generation = useRequestGeneration();
const { send } = useAlovaRequest(handler, { generation });
```
