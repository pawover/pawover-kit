import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { HtmlTagDescriptor, Plugin, ResolvedConfig } from "vite";

import { DEFAULT_CSS_LAYER_ORDER_ATTRIBUTE } from "./constants";

export * from "./constants";

const LAYER_STATEMENT_PATTERN = /^@layer\s+[^;]+;/m;

/**
 * 层序注入插件配置
 *
 * @example
 * ```ts
 * const options: CssLayerOrderOptions = {
 *   cssFile: "src/styles/index.css",
 *   requiredLayers: ["vendor", "utilities"],
 * };
 * ```
 */
export interface CssLayerOrderOptions {
  /** 相对 Vite 项目根的 POSIX 路径，指向包含 `@layer` 声明的 CSS 文件 */
  cssFile: string;
  /** 必需层，按声明顺序校验存在性与相对顺序；为空时只要求文件存在 `@layer` 声明 */
  requiredLayers?: readonly string[];
  /** 注入的 `<style>` 标签属性名，默认 `DEFAULT_CSS_LAYER_ORDER_ATTRIBUTE` */
  attribute?: string;
  /** 插件名，默认 `"pawover:css-layer-order"` */
  pluginName?: string;
}

function parseLayerNames (statement: string): string[] {
  return statement
    .replace(/^@layer\s+/, "")
    .replace(/;\s*$/, "")
    .split(",")
    .map((name) => name.trim());
}

/**
 * 校验 `@layer` 声明包含全部必需层，且相对顺序与 `requiredLayers` 一致
 *
 * 层序反转不会报错，只会在浏览器里表现为样式覆盖失效，因此在构建期拦截。
 *
 * @param statement 完整的 `@layer` 声明原文，如 `@layer vendor, utilities;`
 * @param requiredLayers 必需层，按声明顺序排列；为空时只解析声明，不校验层
 * @returns 校验通过时无返回值
 * @throws 缺少必需层或必需层顺序错误时抛出，错误信息包含声明原文
 *
 * @example
 * ```ts
 * validateCssLayerStatement("@layer theme, base, vendor, utilities;", ["vendor", "utilities"]);
 * // 通过
 *
 * validateCssLayerStatement("@layer theme, base, utilities, vendor;", ["vendor", "utilities"]);
 * // 抛错：@layer 声明中 "utilities" 排在必需层 "vendor" 之前
 * ```
 */
export function validateCssLayerStatement (statement: string, requiredLayers: readonly string[] = []): void {
  const layers = parseLayerNames(statement);
  let previousIndex = -1;
  let previousLayer = "";

  for (const layer of requiredLayers) {
    const index = layers.indexOf(layer);

    if (index === -1) {
      throw new Error(`@layer 声明缺少层 "${layer}"：${statement}`);
    }

    if (index < previousIndex) {
      throw new Error(`@layer 声明中 "${layer}" 排在必需层 "${previousLayer}" 之前：${statement}`);
    }

    previousIndex = index;
    previousLayer = layer;
  }
}

/**
 * 读取 CSS 文件中首条 `@layer` 声明并校验，返回声明原文
 *
 * 只取首条匹配，不做 CSS 解析：注释中形如 `@layer ...;` 的文本也可能被取到。
 *
 * @param cssFile CSS 文件路径，可为绝对路径或相对当前工作目录的路径
 * @param requiredLayers 必需层，按声明顺序排列；为空时只要求文件存在 `@layer` 声明
 * @returns 文件中首条 `@layer` 声明原文
 * @throws 文件不存在或无法读取、缺少 `@layer` 声明、层校验失败时抛出，错误信息包含文件路径
 *
 * @example
 * ```ts
 * readCssLayerStatement("/project/src/styles/index.css", ["vendor", "utilities"]);
 * // "@layer theme, base, components, vendor, utilities;"
 * ```
 */
export function readCssLayerStatement (cssFile: string, requiredLayers: readonly string[] = []): string {
  let content: string;

  try {
    content = readFileSync(cssFile, "utf8");
  } catch (error) {
    throw new Error(`${cssFile} 不存在或无法读取`, { cause: error });
  }

  const statement = LAYER_STATEMENT_PATTERN.exec(content)?.[0];

  if (statement === undefined) {
    throw new Error(`${cssFile} 缺少 @layer 声明`);
  }

  try {
    validateCssLayerStatement(statement, requiredLayers);
  } catch (error) {
    const message = error instanceof Error
      ? error.message
      : String(error);

    throw new Error(`${cssFile} 的 ${message}`, { cause: error });
  }

  return statement;
}

/**
 * 创建层序注入 Vite 插件，把 CSS 文件中的 `@layer` 声明内联到 HTML `head` 首位
 *
 * `configResolved` 时读取并校验一次，让缺文件与层序错误在构建开始前暴露；
 * `transformIndexHtml` 每次重新读取，开发期修改声明无需重启。
 *
 * @param options 插件配置
 * @returns Vite 插件对象
 * @throws `configResolved` 或 `transformIndexHtml` 阶段读取失败、层校验失败时抛出
 *
 * @example
 * ```ts
 * createPluginCssLayerOrder({
 *   cssFile: "src/styles/index.css",
 *   requiredLayers: ["vendor", "utilities"],
 * });
 * ```
 */
export function createPluginCssLayerOrder (options: CssLayerOrderOptions): Plugin {
  const requiredLayers = options.requiredLayers ?? [];
  const attribute = options.attribute ?? DEFAULT_CSS_LAYER_ORDER_ATTRIBUTE;
  let cssFile = resolve(options.cssFile);

  // 包级 tsc 的 preserveSymlinks 下 rolldown 类型不可达，vite 的 Plugin 缺少 name；先赋给变量再返回可避开内联对象的额外属性检查
  const plugin = {
    name: options.pluginName ?? "pawover:css-layer-order",
    configResolved (config: ResolvedConfig): void {
      cssFile = resolve(config.root, options.cssFile);
      readCssLayerStatement(cssFile, requiredLayers);
    },
    transformIndexHtml: {
      // pre 阶段注入的 style 会被构建抽成外链 CSS，post 阶段才能保持内联
      order: "post",
      handler: (): HtmlTagDescriptor[] => [
        {
          tag: "style",
          children: readCssLayerStatement(cssFile, requiredLayers),
          attrs: { [attribute]: "" },
          injectTo: "head-prepend",
        },
      ],
    },
  } as const;

  return plugin;
}
