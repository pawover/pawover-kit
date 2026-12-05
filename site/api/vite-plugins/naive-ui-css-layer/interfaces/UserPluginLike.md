[**@pawover/kit-vite-plugins**](../../index.md)

***

[@pawover/kit-vite-plugins](../../index.md) / [naive-ui-css-layer](../index.md) / UserPluginLike

# Interface: UserPluginLike

Defined in: [naive-ui-css-layer/index.ts:56](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/naive-ui-css-layer/index.ts#L56)

宿主插件表可接受的最小插件形状，不依赖任何框架类型

本包插件对象可赋给该形状；反向不成立，宿主插件类型可能要求更多字段。

## Example

```ts
const plugin: UserPluginLike = { sort: 0, install: () => {} };
```

## Extended by

- [`NaiveUiCssLayerPlugin`](NaiveUiCssLayerPlugin.md)

## Properties

### install?

> `optional` **install?**: (`app`) => `void` \| `Promise`\<`void`\>

Defined in: [naive-ui-css-layer/index.ts:60](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/naive-ui-css-layer/index.ts#L60)

安装入口：接收宿主实例，可异步

#### Parameters

##### app

`unknown`

#### Returns

`void` \| `Promise`\<`void`\>

***

### sort?

> `optional` **sort?**: `number`

Defined in: [naive-ui-css-layer/index.ts:58](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/naive-ui-css-layer/index.ts#L58)

加载顺序
