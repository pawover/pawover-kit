[**@pawover/kit-vite-plugins**](../../index.md)

***

[@pawover/kit-vite-plugins](../../index.md) / [index](../index.md) / syncAssetsTypes

# Function: syncAssetsTypes()

> **syncAssetsTypes**(`options?`): [`AssetSyncResult`](../interfaces/AssetSyncResult.md)

Defined in: [auto-assets/index.ts:359](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/auto-assets/index.ts#L359)

按配置扫描资源目录并生成声明文件，供 `prepare` 等构建前脚本调用

不输出日志，日志只由 Vite 插件经 `config.logger` 输出。

## Parameters

### options?

[`SyncAssetsTypesOptions`](../interfaces/SyncAssetsTypesOptions.md)

项目根与生成配置

## Returns

[`AssetSyncResult`](../interfaces/AssetSyncResult.md)

扫描结果、是否写盘、扫描目录与生成物绝对路径

## Throws

`dir` 为绝对路径、含盘符、`..` 段或空段时抛出

## Example

```ts
syncAssetsTypes({ root: "/project", dir: "src/assets" });
// { paths: [...], excluded: [], unsupported: [], duplicates: [], changed: true, directory: "/project/src/assets", typesFile: "/project/src/types/auto-assets.d.ts" }
```
