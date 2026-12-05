[**@pawover/kit-vite-plugins**](../../index.md)

***

[@pawover/kit-vite-plugins](../../index.md) / [naive-ui-css-layer](../index.md) / installNaiveUiCssLayer

# Function: installNaiveUiCssLayer()

> **installNaiveUiCssLayer**(`options?`): `void`

Defined in: [naive-ui-css-layer/index.ts:319](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/naive-ui-css-layer/index.ts#L319)

安装样式分层运行时：把匹配选择器的样式内容包进指定 `@layer`，并保持层序声明在 `head` 首位

重复调用不叠加包裹；非 DOM 环境直接返回。

## Parameters

### options?

[`NaiveUiCssLayerOptions`](../interfaces/NaiveUiCssLayerOptions.md) = `{}`

运行时配置

## Returns

`void`

无返回值

## Example

```ts
installNaiveUiCssLayer({ layerName: "vendor", dev: true });
```
