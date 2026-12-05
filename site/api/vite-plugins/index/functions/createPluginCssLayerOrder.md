[**@pawover/kit-vite-plugins**](../../index.md)

***

[@pawover/kit-vite-plugins](../../index.md) / [index](../index.md) / createPluginCssLayerOrder

# Function: createPluginCssLayerOrder()

> **createPluginCssLayerOrder**(`options`): `Plugin`

Defined in: [css-layer-order/index.ts:143](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/css-layer-order/index.ts#L143)

创建层序注入 Vite 插件，把 CSS 文件中的 `@layer` 声明内联到 HTML `head` 首位

`configResolved` 时读取并校验一次，让缺文件与层序错误在构建开始前暴露；
`transformIndexHtml` 每次重新读取，开发期修改声明无需重启。

## Parameters

### options

[`CssLayerOrderOptions`](../interfaces/CssLayerOrderOptions.md)

插件配置

## Returns

`Plugin`

Vite 插件对象

## Throws

`configResolved` 或 `transformIndexHtml` 阶段读取失败、层校验失败时抛出

## Example

```ts
createPluginCssLayerOrder({
  cssFile: "src/styles/index.css",
  requiredLayers: ["vendor", "utilities"],
});
```
