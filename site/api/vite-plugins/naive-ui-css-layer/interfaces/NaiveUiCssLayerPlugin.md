[**@pawover/kit-vite-plugins**](../../index.md)

***

[@pawover/kit-vite-plugins](../../index.md) / [naive-ui-css-layer](../index.md) / NaiveUiCssLayerPlugin

# Interface: NaiveUiCssLayerPlugin

Defined in: [naive-ui-css-layer/index.ts:71](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/naive-ui-css-layer/index.ts#L71)

样式分层运行时插件

## Example

```ts
const plugin: NaiveUiCssLayerPlugin = { sort: 0, install: () => {} };
```

## Extends

- [`UserPluginLike`](UserPluginLike.md)

## Properties

### install

> **install**: () => `void`

Defined in: [naive-ui-css-layer/index.ts:75](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/naive-ui-css-layer/index.ts#L75)

安装入口：同步完成 DOM 补丁

#### Returns

`void`

#### Overrides

[`UserPluginLike`](UserPluginLike.md).[`install`](UserPluginLike.md#install)

***

### sort

> **sort**: `number`

Defined in: [naive-ui-css-layer/index.ts:73](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/naive-ui-css-layer/index.ts#L73)

加载顺序

#### Overrides

[`UserPluginLike`](UserPluginLike.md).[`sort`](UserPluginLike.md#sort)
