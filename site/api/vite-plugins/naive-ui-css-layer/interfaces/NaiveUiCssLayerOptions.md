[**@pawover/kit-vite-plugins**](../../index.md)

***

[@pawover/kit-vite-plugins](../../index.md) / [naive-ui-css-layer](../index.md) / NaiveUiCssLayerOptions

# Interface: NaiveUiCssLayerOptions

Defined in: [naive-ui-css-layer/index.ts:33](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/naive-ui-css-layer/index.ts#L33)

样式分层运行时插件配置

## Example

```ts
const options: NaiveUiCssLayerOptions = {
  layerName: "vendor",
  dev: true,
};
```

## Properties

### attribute?

> `optional` **attribute?**: `string`

Defined in: [naive-ui-css-layer/index.ts:37](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/naive-ui-css-layer/index.ts#L37)

标记层序声明 `<style>` 的属性名，默认 `"data-css-layer-order"`

***

### dev?

> `optional` **dev?**: `boolean`

Defined in: [naive-ui-css-layer/index.ts:41](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/naive-ui-css-layer/index.ts#L41)

是否开启开发期自检告警，默认 `false`

***

### layerName?

> `optional` **layerName?**: `string`

Defined in: [naive-ui-css-layer/index.ts:35](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/naive-ui-css-layer/index.ts#L35)

包裹样式的 `@layer` 名称，默认 `"vendor"`

***

### selector?

> `optional` **selector?**: `string`

Defined in: [naive-ui-css-layer/index.ts:39](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/naive-ui-css-layer/index.ts#L39)

目标样式选择器，默认 `"style[cssr-id]"`

***

### sort?

> `optional` **sort?**: `number`

Defined in: [naive-ui-css-layer/index.ts:43](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/naive-ui-css-layer/index.ts#L43)

插件安装顺序，默认 `0`，仅 `createNaiveUiCssLayerPlugin` 使用
