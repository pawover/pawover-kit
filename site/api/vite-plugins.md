# @pawover/kit-vite-plugins

构建期 Vite 插件与浏览器样式分层运行时，双入口：主入口提供层序注入与资源类型生成，子路径 `naive-ui-css-layer` 提供运行时插件。构建期能力以插件对象接入 `vite.config.ts`，纯函数可单独调用；运行时插件在浏览器安装，模块顶层不访问 DOM，Node / SSR 导入安全。

`vite` 为可选 peer（`^7 || ^8`）。

## 导出

### 主入口 `@pawover/kit-vite-plugins`

| 导出 | 说明 |
| :--- | :--- |
| `createPluginCssLayerOrder(options)` | 层序注入插件：`configResolved` 读取并校验一次，`transformIndexHtml`（`order: "post"`）每次重读并把声明内联进 `head` 首位 |
| `validateCssLayerStatement(statement, requiredLayers?)` | 校验声明包含全部必需层且相对顺序一致，缺层或逆序抛错 |
| `readCssLayerStatement(cssFile, requiredLayers?)` | 读取文件首条层序声明并校验，返回声明原文 |
| `createPluginAutoAssets(options?)` | 资源类型生成插件：`enforce: "pre"`，`buildStart` 与 dev 文件增删（去抖）时重写声明文件，并暴露虚拟资源模块 |
| `syncAssetsTypes(options?)` | 扫描资源目录并生成声明文件，供构建前脚本调用；不输出日志 |
| `scanAssetFiles(directory, extensions?)` | 递归扫描资源目录，返回可用 / 路径排除 / 白名单外 / 重名四类结果 |
| `generateAssetTypes(entries, virtualId?, typeName?)` | 由资源相对路径生成声明文件文本（纯函数，不访问文件系统） |
| `writeFileIfChanged(filePath, content)` | 内容有变才写盘，临时文件加 `rename` 原子替换 |
| `isUsableAssetPath(assetPath)` / `isSupportedAssetFile(fileName, extensions?)` | 资源路径可用性与扩展名白名单判定 |
| 常量与类型 | `DEFAULT_*` 常量；`CssLayerOrderOptions` / `AutoAssetsOptions` / `SyncAssetsTypesOptions` / `AssetScanResult` / `AssetSyncResult` |

### 子入口 `@pawover/kit-vite-plugins/naive-ui-css-layer`

| 导出 | 说明 |
| :--- | :--- |
| `installNaiveUiCssLayer(options?)` | 安装样式分层运行时：把匹配样式的 `textContent` 包进目标层，并保持层序声明在 `head` 首位；幂等，非 DOM 环境直接返回 |
| `createNaiveUiCssLayerPlugin(options?)` | 返回带 `sort` 与 `install` 的插件对象，可交给宿主插件表按序安装 |
| 类型 | `NaiveUiCssLayerOptions` / `NaiveUiCssLayerPlugin` / `UserPluginLike` |

## 默认值

| 项 | 默认值 |
| :--- | :--- |
| `DEFAULT_CSS_LAYER_ORDER_ATTRIBUTE` | `"data-css-layer-order"`（层序注入与运行时共用） |
| `DEFAULT_ASSET_EXTENSIONS` | 图片 / 音视频 / 字体 / 文档扩展名白名单（小写、不含点） |
| `DEFAULT_AUTO_ASSETS_DIR` | `"src/assets"` |
| `DEFAULT_AUTO_ASSETS_DTS` | `"src/types/auto-assets.d.ts"` |
| `DEFAULT_AUTO_ASSETS_VIRTUAL_ID` | `"virtual:assets"` |
| `DEFAULT_ASSET_TYPE_NAME` | `"AssetsPath"` |
| `AutoAssetsOptions.debounceMs` / `log` | `150` / `true` |
| `NaiveUiCssLayerOptions.layerName` / `selector` / `dev` / `sort` | `"vendor"` / `"style[cssr-id]"` / `false` / `0` |

## 用法

```ts
import { createPluginAutoAssets, createPluginCssLayerOrder } from "@pawover/kit/vite-plugins";

export default {
  plugins: [
    createPluginCssLayerOrder({
      cssFile: "src/styles/index.css",
      requiredLayers: ["vendor", "utilities"],
    }),
    createPluginAutoAssets({ dir: "src/assets", dts: "src/types/auto-assets.d.ts" }),
  ],
};
```

```ts
import { installNaiveUiCssLayer } from "@pawover/kit-vite-plugins/naive-ui-css-layer";

installNaiveUiCssLayer({ layerName: "vendor", dev: import.meta.env.DEV });
```

## 边界

- 层序声明只取文件首条正则匹配，不做 CSS 解析；注释内形如 `@layer ...;` 的文本可能被取到。
- 资源路径含 `#` / `?` / `%` 或控制字符时被排除；NFC 归一化后重名的只保留排序靠前者。
- 运行时插件 patch `HTMLStyleElement.prototype.textContent` 与 `document.head.insertBefore`，同一页面应只安装一次；`dev` 默认关闭，生产无 console 输出。
