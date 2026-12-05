[**@pawover/kit-vite-plugins**](../../index.md)

***

[@pawover/kit-vite-plugins](../../index.md) / [naive-ui-css-layer](../index.md) / createNaiveUiCssLayerPlugin

# Function: createNaiveUiCssLayerPlugin()

> **createNaiveUiCssLayerPlugin**(`options?`): [`NaiveUiCssLayerPlugin`](../interfaces/NaiveUiCssLayerPlugin.md)

Defined in: [naive-ui-css-layer/index.ts:358](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/naive-ui-css-layer/index.ts#L358)

创建样式分层运行时插件对象，可直接交给宿主插件表按 `sort` 顺序安装

## Parameters

### options?

[`NaiveUiCssLayerOptions`](../interfaces/NaiveUiCssLayerOptions.md) = `{}`

运行时配置

## Returns

[`NaiveUiCssLayerPlugin`](../interfaces/NaiveUiCssLayerPlugin.md)

带 `sort` 与 `install` 的插件对象

## Example

```ts
const plugin = createNaiveUiCssLayerPlugin({ dev: true });
plugin.install();
```
