[**@pawover/kit-hooks**](../../index.md)

***

[@pawover/kit-hooks](../../index.md) / [alova-react](../index.md) / BeforeRequestHandler

# Type Alias: BeforeRequestHandler\<AG, Args\>

> **BeforeRequestHandler**\<`AG`, `Args`\> = (`context`) => `void`

Defined in: [alova/types.ts:20](https://github.com/pawover/pawover-kit/blob/aa435b853dffe77f5db2e9617c81879f465dcfdc/packages/hooks/src/alova/types.ts#L20)

请求发出前的回调。

在请求真正发出前调用；可用于修改请求或记录状态。

## Type Parameters

### AG

`AG` *extends* `AlovaGenerics`

### Args

`Args` *extends* `any`[] = `any`[]

## Parameters

### context

`AlovaFrontMiddlewareContext`\<`AG`, `Args`\>

即将发出的请求上下文

## Returns

`void`

无返回值；返回值会被忽略，请求继续发送

## Example

```ts
import type { BeforeRequestHandler } from "@pawover/kit/hooks/alova-react";

const onBeforeRequest: BeforeRequestHandler = (context) => {
  console.log(context.method.url, context.args);
};
```
