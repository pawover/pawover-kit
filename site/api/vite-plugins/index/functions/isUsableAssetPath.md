[**@pawover/kit-vite-plugins**](../../index.md)

***

[@pawover/kit-vite-plugins](../../index.md) / [index](../index.md) / isUsableAssetPath

# Function: isUsableAssetPath()

> **isUsableAssetPath**(`assetPath`): `boolean`

Defined in: [auto-assets/index.ts:158](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/auto-assets/index.ts#L158)

判断资源相对路径是否可被 URL 正确解析

整串校验：目录段同样受 URL 截断语义影响，不能只看文件名。

## Parameters

### assetPath

`string`

相对资源目录的 POSIX 路径

## Returns

`boolean`

路径非空且不含 `#`、`?`、`%` 与控制字符时为 `true`

## Example

```ts
isUsableAssetPath("icons/logo.svg"); // true
isUsableAssetPath("icons/logo#1.svg"); // false
isUsableAssetPath(""); // false
```
