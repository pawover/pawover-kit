[**@pawover/kit-vite-plugins**](../../index.md)

***

[@pawover/kit-vite-plugins](../../index.md) / [index](../index.md) / AutoAssetsOptions

# Interface: AutoAssetsOptions

Defined in: [auto-assets/index.ts:27](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/auto-assets/index.ts#L27)

资源类型生成插件与同步入口的配置，全部有默认值

## Example

```ts
const options: AutoAssetsOptions = {
  dir: "src/assets",
  dts: "src/types/auto-assets.d.ts",
  typeName: "AssetsPath",
};
```

## Extended by

- [`SyncAssetsTypesOptions`](SyncAssetsTypesOptions.md)

## Properties

### debounceMs?

> `optional` **debounceMs?**: `number`

Defined in: [auto-assets/index.ts:39](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/auto-assets/index.ts#L39)

文件增删触发生成的合并窗口（毫秒），默认 150

***

### dir?

> `optional` **dir?**: `string`

Defined in: [auto-assets/index.ts:29](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/auto-assets/index.ts#L29)

资源目录，相对项目根的 POSIX 路径，默认 `DEFAULT_AUTO_ASSETS_DIR`

***

### dts?

> `optional` **dts?**: `string`

Defined in: [auto-assets/index.ts:31](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/auto-assets/index.ts#L31)

生成物路径，相对项目根，默认 `DEFAULT_AUTO_ASSETS_DTS`

***

### extensions?

> `optional` **extensions?**: readonly `string`[]

Defined in: [auto-assets/index.ts:35](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/auto-assets/index.ts#L35)

扩展名白名单（小写、不含点），默认 `DEFAULT_ASSET_EXTENSIONS`

***

### log?

> `optional` **log?**: `boolean`

Defined in: [auto-assets/index.ts:41](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/auto-assets/index.ts#L41)

是否输出日志，默认 `true`

***

### typeName?

> `optional` **typeName?**: `string`

Defined in: [auto-assets/index.ts:37](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/auto-assets/index.ts#L37)

资源路径联合类型名，默认 `DEFAULT_ASSET_TYPE_NAME`

***

### virtualId?

> `optional` **virtualId?**: `string`

Defined in: [auto-assets/index.ts:33](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/auto-assets/index.ts#L33)

虚拟模块 id，默认 `DEFAULT_AUTO_ASSETS_VIRTUAL_ID`
