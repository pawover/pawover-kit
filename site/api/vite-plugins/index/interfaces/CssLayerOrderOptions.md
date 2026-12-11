[**@pawover/kit-vite-plugins**](../../index.md)

***

[@pawover/kit-vite-plugins](../../index.md) / [index](../index.md) / CssLayerOrderOptions

# Interface: CssLayerOrderOptions

Defined in: [css-layer-order/index.ts:22](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/css-layer-order/index.ts#L22)

层序注入插件配置

## Example

```ts
const options: CssLayerOrderOptions = {
  cssFile: "src/styles/index.css",
  requiredLayers: ["vendor", "utilities"],
};
```

## Properties

### attribute?

> `optional` **attribute?**: `string`

Defined in: [css-layer-order/index.ts:28](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/css-layer-order/index.ts#L28)

注入的 `<style>` 标签属性名，默认 `DEFAULT_CSS_LAYER_ORDER_ATTRIBUTE`

***

### cssFile

> **cssFile**: `string`

Defined in: [css-layer-order/index.ts:24](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/css-layer-order/index.ts#L24)

相对 Vite 项目根的 POSIX 路径，指向包含 `@layer` 声明的 CSS 文件

***

### pluginName?

> `optional` **pluginName?**: `string`

Defined in: [css-layer-order/index.ts:30](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/css-layer-order/index.ts#L30)

插件名，默认 `"pawover:css-layer-order"`

***

### requiredLayers?

> `optional` **requiredLayers?**: readonly `string`[]

Defined in: [css-layer-order/index.ts:26](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/css-layer-order/index.ts#L26)

必需层，按声明顺序校验存在性与相对顺序；为空时只要求文件存在 `@layer` 声明
