[**@pawover/kit-vite-plugins**](../../index.md)

***

[@pawover/kit-vite-plugins](../../index.md) / [index](../index.md) / createPluginAutoAssets

# Function: createPluginAutoAssets()

> **createPluginAutoAssets**(`options?`): `Plugin`

Defined in: [auto-assets/index.ts:436](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/vite-plugins/src/auto-assets/index.ts#L436)

创建资源类型生成 Vite 插件，写入资源路径联合类型并暴露资源 URL 虚拟模块

`configResolved` 时按项目根推导目录并校验 `dir`；`buildStart` 与 dev 下的文件增删都会重新生成。
文件增删按 `debounceMs` 合并，定时器内失败只告警，避免 dev 进程因生成物写入失败而退出。

## Parameters

### options?

[`AutoAssetsOptions`](../interfaces/AutoAssetsOptions.md)

插件配置

## Returns

`Plugin`

Vite 插件对象，`enforce` 为 `"pre"`，早于 import analysis 挂载 `resolveId` / `load`

## Throws

`dir` 为绝对路径、含盘符、`..` 段或空段时在 `configResolved` 阶段抛出

## Example

```ts
createPluginAutoAssets({ dir: "src/assets", typeName: "AssetsPath" });
```
