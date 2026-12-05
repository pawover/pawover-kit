[**@pawover/kit-vite-plugins**](../../index.md)

***

[@pawover/kit-vite-plugins](../../index.md) / [index](../index.md) / scanAssetFiles

# Function: scanAssetFiles()

> **scanAssetFiles**(`directory`, `extensions?`): [`AssetScanResult`](../interfaces/AssetScanResult.md)

Defined in: [auto-assets/index.ts:200](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/auto-assets/index.ts#L200)

递归扫描资源目录，返回已 NFC 归一化、去重并排序的可用资源相对路径

目录不存在时返回空结果，不创建目录；目录内的符号链接、非文件条目、`.` 开头目录段与 `node_modules` 一律跳过。

## Parameters

### directory

`string`

资源目录绝对路径

### extensions?

readonly `string`[] = `DEFAULT_ASSET_EXTENSIONS`

扩展名白名单（小写、不含点），默认 `DEFAULT_ASSET_EXTENSIONS`

## Returns

[`AssetScanResult`](../interfaces/AssetScanResult.md)

扫描结果，`paths` 为相对资源目录的 POSIX 路径

## Example

```ts
scanAssetFiles("/project/src/assets", ["svg"]);
// { paths: ["icons/logo.svg"], excluded: [], unsupported: [], duplicates: [] }
```
