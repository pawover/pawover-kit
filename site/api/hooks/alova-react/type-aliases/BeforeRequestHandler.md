[**@pawover/kit-hooks**](../../index.md)

***

[@pawover/kit-hooks](../../index.md) / [alova-react](../index.md) / BeforeRequestHandler

# Type Alias: BeforeRequestHandler\<AG, Args\>

> **BeforeRequestHandler**\<`AG`, `Args`\> = (`context`) => `void`

Defined in: alova/types.ts:19

请求发出前的回调。

在请求真正发出前调用；可以修改请求或记录状态，返回值为 `void`，不会中断发送。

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

## Example

```ts
import type { BeforeRequestHandler } from "@pawover/kit/hooks/alova-react";

const onBeforeRequest: BeforeRequestHandler = (context) => {
  console.log(context.method.url, context.args);
};
```
