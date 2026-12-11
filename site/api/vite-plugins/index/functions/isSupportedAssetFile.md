[**@pawover/kit-vite-plugins**](../../index.md)

***

[@pawover/kit-vite-plugins](../../index.md) / [index](../index.md) / isSupportedAssetFile

# Function: isSupportedAssetFile()

> **isSupportedAssetFile**(`fileName`, `extensions?`): `boolean`

Defined in: [auto-assets/index.ts:176](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/auto-assets/index.ts#L176)

判断文件名扩展名是否在资源白名单内

## Parameters

### fileName

`string`

文件名，可含目录

### extensions?

readonly `string`[] = `DEFAULT_ASSET_EXTENSIONS`

扩展名白名单（小写、不含点），默认 `DEFAULT_ASSET_EXTENSIONS`

## Returns

`boolean`

扩展名在白名单内（大小写不敏感）时为 `true`；无扩展名或 `.` 开头且无扩展名时为 `false`

## Example

```ts
isSupportedAssetFile("LOGO.PNG"); // true
isSupportedAssetFile("README"); // false
isSupportedAssetFile("notes.md", ["md"]); // true
```
