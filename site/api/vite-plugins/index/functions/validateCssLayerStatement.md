[**@pawover/kit-vite-plugins**](../../index.md)

***

[@pawover/kit-vite-plugins](../../index.md) / [index](../index.md) / validateCssLayerStatement

# Function: validateCssLayerStatement()

> **validateCssLayerStatement**(`statement`, `requiredLayers?`): `void`

Defined in: [css-layer-order/index.ts:60](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/css-layer-order/index.ts#L60)

校验 `@layer` 声明包含全部必需层，且相对顺序与 `requiredLayers` 一致

层序反转不会报错，只会在浏览器里表现为样式覆盖失效，因此在构建期拦截。

## Parameters

### statement

`string`

完整的 `@layer` 声明原文，如 `@layer vendor, utilities;`

### requiredLayers?

readonly `string`[] = `[]`

必需层，按声明顺序排列；为空时只解析声明，不校验层

## Returns

`void`

校验通过时无返回值

## Throws

缺少必需层或必需层顺序错误时抛出，错误信息包含声明原文

## Example

```ts
validateCssLayerStatement("@layer theme, base, vendor, utilities;", ["vendor", "utilities"]);
// 通过

validateCssLayerStatement("@layer theme, base, utilities, vendor;", ["vendor", "utilities"]);
// 抛错：@layer 声明中 "utilities" 排在必需层 "vendor" 之前
```
