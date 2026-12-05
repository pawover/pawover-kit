[**@pawover/kit-vite-plugins**](../../index.md)

***

[@pawover/kit-vite-plugins](../../index.md) / [index](../index.md) / AssetSyncResult

# Interface: AssetSyncResult

Defined in: [auto-assets/index.ts:95](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/auto-assets/index.ts#L95)

`syncAssetsTypes` 的结果

## Example

```ts
const result: AssetSyncResult = {
  paths: [],
  excluded: [],
  unsupported: [],
  duplicates: [],
  changed: false,
  directory: "/project/src/assets",
  typesFile: "/project/src/types/auto-assets.d.ts",
};
```

## Extends

- [`AssetScanResult`](AssetScanResult.md)

## Properties

### changed

> **changed**: `boolean`

Defined in: [auto-assets/index.ts:97](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/auto-assets/index.ts#L97)

是否实际写盘

***

### directory

> **directory**: `string`

Defined in: [auto-assets/index.ts:99](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/auto-assets/index.ts#L99)

扫描目录绝对路径

***

### duplicates

> **duplicates**: `string`[]

Defined in: [auto-assets/index.ts:76](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/auto-assets/index.ts#L76)

NFC 归一化后重名、被丢弃的资源说明

#### Inherited from

[`AssetScanResult`](AssetScanResult.md).[`duplicates`](AssetScanResult.md#duplicates)

***

### excluded

> **excluded**: `string`[]

Defined in: [auto-assets/index.ts:72](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/auto-assets/index.ts#L72)

命中白名单但路径非法、被排除的资源

#### Inherited from

[`AssetScanResult`](AssetScanResult.md).[`excluded`](AssetScanResult.md#excluded)

***

### paths

> **paths**: `string`[]

Defined in: [auto-assets/index.ts:70](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/auto-assets/index.ts#L70)

可纳入类型的资源，已归一化为 NFC

#### Inherited from

[`AssetScanResult`](AssetScanResult.md).[`paths`](AssetScanResult.md#paths)

***

### typesFile

> **typesFile**: `string`

Defined in: [auto-assets/index.ts:101](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/auto-assets/index.ts#L101)

生成物绝对路径

***

### unsupported

> **unsupported**: `string`[]

Defined in: [auto-assets/index.ts:74](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/auto-assets/index.ts#L74)

白名单外扩展名、未纳入类型的资源

#### Inherited from

[`AssetScanResult`](AssetScanResult.md).[`unsupported`](AssetScanResult.md#unsupported)
