# @pawover/kit-vite-plugins

## 0.1.0-alpha.0

### Minor Changes

- 6431b12: 新增 `@pawover/kit-vite-plugins` 包。主入口（根子路径 `@pawover/kit/vite-plugins`）提供两项能力：层序注入 `createPluginCssLayerOrder` 把 CSS 文件中的 `@layer` 声明内联到 HTML `head` 首位并校验必需层（默认属性 `data-css-layer-order`）；资源类型生成 `createPluginAutoAssets` 从资源目录生成 `AssetsPath` 联合类型与 `virtual:assets` 虚拟模块（默认目录 `src/assets`、声明文件 `src/types/auto-assets.d.ts`）。两者配套导出纯函数 `validateCssLayerStatement` / `readCssLayerStatement` / `syncAssetsTypes` / `scanAssetFiles` / `generateAssetTypes` / `writeFileIfChanged` / `isUsableAssetPath` / `isSupportedAssetFile` 与 `DEFAULT_*` 常量。子入口（根子路径 `@pawover/kit/vite-plugins/naive-ui-css-layer`）提供样式分层运行时 `installNaiveUiCssLayer` / `createNaiveUiCssLayerPlugin`：把 `style[cssr-id]` 内容包进 `@layer vendor` 并保住层序声明首位，模块顶层不访问 DOM，非 DOM 环境为 no-op，开发期自检由 `dev` 选项控制（默认关闭）。`vite` 为可选 peer（`^7 || ^8`）。
