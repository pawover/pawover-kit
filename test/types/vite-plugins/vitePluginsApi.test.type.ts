import { createPluginCssLayerOrder, DEFAULT_CSS_LAYER_ORDER_ATTRIBUTE, readCssLayerStatement, validateCssLayerStatement } from "@pawover/kit-vite-plugins";
import type { CssLayerOrderOptions } from "@pawover/kit-vite-plugins";
import {
  createPluginAutoAssets,
  generateAssetTypes,
  isSupportedAssetFile,
  isUsableAssetPath,
  scanAssetFiles,
  syncAssetsTypes,
  writeFileIfChanged,
} from "@pawover/kit-vite-plugins";
import type { AssetSyncResult, AutoAssetsOptions, SyncAssetsTypesOptions } from "@pawover/kit-vite-plugins";
import { createNaiveUiCssLayerPlugin, installNaiveUiCssLayer } from "@pawover/kit-vite-plugins/naive-ui-css-layer";
import type { NaiveUiCssLayerOptions, NaiveUiCssLayerPlugin, UserPluginLike } from "@pawover/kit-vite-plugins/naive-ui-css-layer";

// 默认属性名保持 string，不收窄为字面量之外的其它类型
// @ts-expect-error — 默认属性名是 string，不是 number
const attributeAsNumber: number = DEFAULT_CSS_LAYER_ORDER_ATTRIBUTE;

// cssFile 必填
// @ts-expect-error — 缺少 cssFile 时不可构造
const missingCssFile: CssLayerOrderOptions = { requiredLayers: ["vendor"] };

// cssFile 只接受 string
// @ts-expect-error — cssFile 必须是 string
const numericCssFile: CssLayerOrderOptions = { cssFile: 1 };

// requiredLayers 为只读字符串数组
// @ts-expect-error — requiredLayers 元素必须是 string
const invalidRequiredLayer: CssLayerOrderOptions = { cssFile: "src/styles/index.css", requiredLayers: [1] };

// @ts-expect-error — requiredLayers 必须是数组，不能是单个字符串
const requiredLayersAsString: CssLayerOrderOptions = { cssFile: "src/styles/index.css", requiredLayers: "vendor" };

// exactOptionalPropertyTypes 下可选属性不接受显式 undefined
// @ts-expect-error — requiredLayers 不接受显式 undefined
const explicitUndefinedRequiredLayers: CssLayerOrderOptions = { cssFile: "src/styles/index.css", requiredLayers: undefined };

// attribute / pluginName 只接受 string
// @ts-expect-error — attribute 必须是 string
const numericAttribute: CssLayerOrderOptions = { cssFile: "src/styles/index.css", attribute: 1 };

// @ts-expect-error — pluginName 必须是 string
const numericPluginName: CssLayerOrderOptions = { cssFile: "src/styles/index.css", pluginName: 1 };

// 未声明的选项不可传入
// @ts-expect-error — 未知选项 unknownOption 不在 CssLayerOrderOptions 中
const unknownOption: CssLayerOrderOptions = { cssFile: "src/styles/index.css", unknownOption: true };

// validateCssLayerStatement 返回 void
// @ts-expect-error — 返回 void，不是 string
const validateResult: string = validateCssLayerStatement("@layer vendor;", ["vendor"]);

// readCssLayerStatement 返回声明原文
// @ts-expect-error — 返回 string，不是 number
const readResultAsNumber: number = readCssLayerStatement("src/styles/index.css");

// readCssLayerStatement 的 requiredLayers 只接受字符串数组
// @ts-expect-error — requiredLayers 元素必须是 string
readCssLayerStatement("src/styles/index.css", [1]);

// createPluginCssLayerOrder 的 options 必填
// @ts-expect-error — options 必填
createPluginCssLayerOrder();

// createPluginCssLayerOrder 返回 Vite 插件对象：name 为 string
// @ts-expect-error — Plugin.name 是 string，不是 number
const pluginNameAsNumber: number = createPluginCssLayerOrder({ cssFile: "src/styles/index.css" }).name;

// createPluginCssLayerOrder 返回值不是普通字符串
// @ts-expect-error — 返回 Plugin，不是 string
const pluginAsString: string = createPluginCssLayerOrder({ cssFile: "src/styles/index.css" });

// autoAssets：选项字段类型
// @ts-expect-error — dir 必须是 string
const numericDir: AutoAssetsOptions = { dir: 1 };

// @ts-expect-error — dts 必须是 string
const numericDts: AutoAssetsOptions = { dts: 1 };

// @ts-expect-error — virtualId 必须是 string
const numericVirtualId: AutoAssetsOptions = { virtualId: 1 };

// @ts-expect-error — extensions 元素必须是 string
const numericExtension: AutoAssetsOptions = { extensions: [1] };

// @ts-expect-error — extensions 必须是数组，不能是单个字符串
const extensionsAsString: AutoAssetsOptions = { extensions: "png" };

// @ts-expect-error — typeName 必须是 string
const numericTypeName: AutoAssetsOptions = { typeName: 1 };

// @ts-expect-error — debounceMs 必须是 number
const stringDebounceMs: AutoAssetsOptions = { debounceMs: "150" };

// @ts-expect-error — log 必须是 boolean
const stringLog: AutoAssetsOptions = { log: "yes" };

// exactOptionalPropertyTypes 下可选属性不接受显式 undefined
// @ts-expect-error — dir 不接受显式 undefined
const explicitUndefinedDir: AutoAssetsOptions = { dir: undefined };

// @ts-expect-error — log 不接受显式 undefined
const explicitUndefinedLog: AutoAssetsOptions = { log: undefined };

// 未声明的选项不可传入
// @ts-expect-error — 未知选项 unknownOption 不在 AutoAssetsOptions 中
const unknownAutoAssetsOption: AutoAssetsOptions = { unknownOption: true };

// SyncAssetsTypesOptions.root 必须是 string
// @ts-expect-error — root 必须是 string
const numericRoot: SyncAssetsTypesOptions = { root: 1 };

// @ts-expect-error — root 不接受显式 undefined
const explicitUndefinedRoot: SyncAssetsTypesOptions = { root: undefined };

// scanAssetFiles 必须传目录
// @ts-expect-error — directory 必填
scanAssetFiles();

// scanAssetFiles 的 extensions 只接受字符串数组
// @ts-expect-error — extensions 元素必须是 string
scanAssetFiles("/project/src/assets", [1]);

// AssetScanResult 字段类型
// @ts-expect-error — paths 是 string[]，不是 number[]
const scanPathsAsNumber: number[] = scanAssetFiles("/project/src/assets").paths;

// AssetSyncResult.changed 是 boolean
// @ts-expect-error — changed 是 boolean，不是 string
const changedAsString: string = syncAssetsTypes({ root: "/project" }).changed;

// AssetSyncResult.duplicates 是 string[]
// @ts-expect-error — duplicates 是 string[]，不是 number[]
const duplicatesAsNumber: number[] = syncAssetsTypes({ root: "/project" }).duplicates;

// syncAssetsTypes 返回 AssetSyncResult，不是字符串
// @ts-expect-error — 返回 AssetSyncResult，不是 string
const syncResultAsString: string = syncAssetsTypes();

// AssetSyncResult 必须包含扫描与同步字段
// @ts-expect-error — 缺少 paths 等必填字段
const incompleteSyncResult: AssetSyncResult = { changed: true, directory: "", typesFile: "" };

// generateAssetTypes entries 只接受字符串数组
// @ts-expect-error — entries 元素必须是 string
generateAssetTypes([1]);

// generateAssetTypes 返回 string
// @ts-expect-error — 返回 string，不是 number
const typesCodeAsNumber: number = generateAssetTypes([]);

// @ts-expect-error — virtualId 必须是 string
generateAssetTypes([], 1);

// @ts-expect-error — typeName 必须是 string
generateAssetTypes([], "virtual:assets", 1);

// writeFileIfChanged 返回 boolean
// @ts-expect-error — 返回 boolean，不是 number
const writeResultAsNumber: number = writeFileIfChanged("a.d.ts", "content");

// isUsableAssetPath 返回 boolean
// @ts-expect-error — 返回 boolean，不是 string
const usableAsString: string = isUsableAssetPath("a.svg");

// @ts-expect-error — assetPath 必须是 string
isUsableAssetPath(1);

// isSupportedAssetFile 参数类型
// @ts-expect-error — fileName 必须是 string
isSupportedAssetFile(1);

// @ts-expect-error — extensions 必须是数组，不能是单个字符串
isSupportedAssetFile("a.svg", "svg");

// createPluginAutoAssets 返回 Plugin
// @ts-expect-error — 返回 Plugin，不是 string
const autoAssetsPluginAsString: string = createPluginAutoAssets();

// @ts-expect-error — enforce 是 Plugin 的钩子字段，不是 number
const autoAssetsEnforceAsNumber: number = createPluginAutoAssets().enforce;

// @ts-expect-error — 未知选项 unknownOption 不在 AutoAssetsOptions 中
createPluginAutoAssets({ unknownOption: true });

// naive 子入口：选项字段类型
// @ts-expect-error — layerName 必须是 string
const numericLayerName: NaiveUiCssLayerOptions = { layerName: 1 };

// @ts-expect-error — attribute 必须是 string
const numericNaiveAttribute: NaiveUiCssLayerOptions = { attribute: 1 };

// @ts-expect-error — selector 必须是 string
const numericSelector: NaiveUiCssLayerOptions = { selector: 1 };

// @ts-expect-error — dev 必须是 boolean
const stringDev: NaiveUiCssLayerOptions = { dev: "true" };

// @ts-expect-error — sort 必须是 number
const stringSort: NaiveUiCssLayerOptions = { sort: "0" };

// @ts-expect-error — 未知选项 unknownOption 不在 NaiveUiCssLayerOptions 中
const unknownNaiveOption: NaiveUiCssLayerOptions = { unknownOption: true };

// exactOptionalPropertyTypes 下可选属性不接受显式 undefined
// @ts-expect-error — layerName 不接受显式 undefined
const explicitUndefinedLayerName: NaiveUiCssLayerOptions = { layerName: undefined };

// installNaiveUiCssLayer 返回 void
// @ts-expect-error — 返回 void，不是 string
const installResultAsString: string = installNaiveUiCssLayer();

// @ts-expect-error — 选项是对象，不是字符串
installNaiveUiCssLayer("vendor");

// createNaiveUiCssLayerPlugin 返回插件对象
// @ts-expect-error — 返回插件对象，不是 string
const naivePluginAsString: string = createNaiveUiCssLayerPlugin();

// @ts-expect-error — install 返回 void，不是 Promise<void>
const installResultAsPromise: Promise<void> = createNaiveUiCssLayerPlugin().install();

// @ts-expect-error — 插件 install 不接受参数
createNaiveUiCssLayerPlugin().install("app");

// @ts-expect-error — sort 是 number，不是 string
const pluginSortAsString: string = createNaiveUiCssLayerPlugin().sort;

// 单向兼容：宿主最小形状的字段可选，不能反过来收窄为本包插件
// @ts-expect-error — UserPluginLike 的 sort / install 可选，不满足必填要求
const narrowedPlugin: NaiveUiCssLayerPlugin = {} as UserPluginLike;

// @ts-expect-error — UserPluginLike.sort 是 number | undefined，不是 string
const userPluginSortAsString: string = ({} as UserPluginLike).sort;

// @ts-expect-error — install 可选，未赋值时不可直接调用
({} as UserPluginLike).install({});

