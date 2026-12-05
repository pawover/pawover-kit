[**@pawover/kit-vite-plugins**](../../index.md)

***

[@pawover/kit-vite-plugins](../../index.md) / [index](../index.md) / SyncAssetsTypesOptions

# Interface: SyncAssetsTypesOptions

Defined in: [auto-assets/index.ts:55](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/auto-assets/index.ts#L55)

`syncAssetsTypes` 的配置：在插件配置基础上指定项目根

## Example

```ts
const options: SyncAssetsTypesOptions = {
  root: "/project",
  dts: "types/assets.d.ts",
};
```

## Extends

- [`AutoAssetsOptions`](AutoAssetsOptions.md)

## Properties

### debounceMs?

> `optional` **debounceMs?**: `number`

Defined in: [auto-assets/index.ts:39](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/auto-assets/index.ts#L39)

文件增删触发生成的合并窗口（毫秒），默认 150

#### Inherited from

[`AutoAssetsOptions`](AutoAssetsOptions.md).[`debounceMs`](AutoAssetsOptions.md#debouncems)

***

### dir?

> `optional` **dir?**: `string`

Defined in: [auto-assets/index.ts:29](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/auto-assets/index.ts#L29)

资源目录，相对项目根的 POSIX 路径，默认 `DEFAULT_AUTO_ASSETS_DIR`

#### Inherited from

[`AutoAssetsOptions`](AutoAssetsOptions.md).[`dir`](AutoAssetsOptions.md#dir)

***

### dts?

> `optional` **dts?**: `string`

Defined in: [auto-assets/index.ts:31](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/auto-assets/index.ts#L31)

生成物路径，相对项目根，默认 `DEFAULT_AUTO_ASSETS_DTS`

#### Inherited from

[`AutoAssetsOptions`](AutoAssetsOptions.md).[`dts`](AutoAssetsOptions.md#dts)

***

### extensions?

> `optional` **extensions?**: readonly `string`[]

Defined in: [auto-assets/index.ts:35](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/auto-assets/index.ts#L35)

扩展名白名单（小写、不含点），默认 `DEFAULT_ASSET_EXTENSIONS`

#### Inherited from

[`AutoAssetsOptions`](AutoAssetsOptions.md).[`extensions`](AutoAssetsOptions.md#extensions)

***

### log?

> `optional` **log?**: `boolean`

Defined in: [auto-assets/index.ts:41](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/auto-assets/index.ts#L41)

是否输出日志，默认 `true`

#### Inherited from

[`AutoAssetsOptions`](AutoAssetsOptions.md).[`log`](AutoAssetsOptions.md#log)

***

### root?

> `optional` **root?**: `string`

Defined in: [auto-assets/index.ts:57](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/auto-assets/index.ts#L57)

项目根绝对路径，默认 `process.cwd()`

***

### typeName?

> `optional` **typeName?**: `string`

Defined in: [auto-assets/index.ts:37](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/auto-assets/index.ts#L37)

资源路径联合类型名，默认 `DEFAULT_ASSET_TYPE_NAME`

#### Inherited from

[`AutoAssetsOptions`](AutoAssetsOptions.md).[`typeName`](AutoAssetsOptions.md#typename)

***

### virtualId?

> `optional` **virtualId?**: `string`

Defined in: [auto-assets/index.ts:33](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/auto-assets/index.ts#L33)

虚拟模块 id，默认 `DEFAULT_AUTO_ASSETS_VIRTUAL_ID`

#### Inherited from

[`AutoAssetsOptions`](AutoAssetsOptions.md).[`virtualId`](AutoAssetsOptions.md#virtualid)
