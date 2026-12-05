[**@pawover/kit-vite-plugins**](../../index.md)

***

[@pawover/kit-vite-plugins](../../index.md) / [index](../index.md) / generateAssetTypes

# Function: generateAssetTypes()

> **generateAssetTypes**(`entries`, `virtualId?`, `typeName?`): `string`

Defined in: [auto-assets/index.ts:272](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/auto-assets/index.ts#L272)

由资源相对路径生成声明文件文本

纯函数，不访问文件系统；输入先按 NFC 归一化去重，再排序，保证同一资源集合生成稳定文本。

## Parameters

### entries

readonly `string`[]

资源相对路径列表

### virtualId?

`string` = `DEFAULT_AUTO_ASSETS_VIRTUAL_ID`

虚拟模块 id，默认 `DEFAULT_AUTO_ASSETS_VIRTUAL_ID`

### typeName?

`string` = `DEFAULT_ASSET_TYPE_NAME`

资源路径联合类型名，默认 `DEFAULT_ASSET_TYPE_NAME`

## Returns

`string`

声明文件全文，空集时联合类型为 `never`

## Example

```ts
generateAssetTypes(["logo.svg"], "virtual:assets", "AssetsPath");
// 含 `declare type AssetsPath = "logo.svg";` 与 `declare module "virtual:assets" { ... }`
```
