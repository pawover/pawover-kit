[**@pawover/kit-vite-plugins**](../../index.md)

***

[@pawover/kit-vite-plugins](../../index.md) / [index](../index.md) / readCssLayerStatement

# Function: readCssLayerStatement()

> **readCssLayerStatement**(`cssFile`, `requiredLayers?`): `string`

Defined in: [css-layer-order/index.ts:97](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/css-layer-order/index.ts#L97)

读取 CSS 文件中首条 `@layer` 声明并校验，返回声明原文

只取首条匹配，不做 CSS 解析：注释中形如 `@layer ...;` 的文本也可能被取到。

## Parameters

### cssFile

`string`

CSS 文件路径，可为绝对路径或相对当前工作目录的路径

### requiredLayers?

readonly `string`[] = `[]`

必需层，按声明顺序排列；为空时只要求文件存在 `@layer` 声明

## Returns

`string`

文件中首条 `@layer` 声明原文

## Throws

文件不存在或无法读取、缺少 `@layer` 声明、层校验失败时抛出，错误信息包含文件路径

## Example

```ts
readCssLayerStatement("/project/src/styles/index.css", ["vendor", "utilities"]);
// "@layer theme, base, components, vendor, utilities;"
```
