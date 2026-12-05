import { importRules } from "./core.imports.ts";
import { javascriptRules } from "./core.javascript.ts";
import { reactRules } from "./core.react.ts";
import { stylisticRules } from "./core.stylistic.ts";
import { typescriptRules } from "./core.typescript.ts";
import { vueRules } from "./core.vue.ts";

/**
 * Oxlint 内置插件名
 *
 * 纯原生预设只使用 Oxlint 自带插件，不加载任何 ESLint JS 插件。
 *
 * @example
 * ```ts
 * import type { PawoverOxlintPluginName } from "@pawover/kit-oxlint-rules";
 *
 * const plugin: PawoverOxlintPluginName = "typescript";
 * ```
 */
export type PawoverOxlintPluginName =
  | "eslint"
  | "import"
  | "jsdoc"
  | "jsx-a11y"
  | "nextjs"
  | "node"
  | "oxc"
  | "promise"
  | "react"
  | "react-perf"
  | "typescript"
  | "unicorn"
  | "vitest"
  | "vue";

/**
 * 规则严重级别
 *
 * 数字 `0|1|2` 与名称 `"off"|"warn"|"error"` 等价。
 *
 * @example
 * ```ts
 * import type { PawoverOxlintSeverity } from "@pawover/kit-oxlint-rules";
 *
 * const a: PawoverOxlintSeverity = 2;
 * const b: PawoverOxlintSeverity = "warn";
 * ```
 */
export type PawoverOxlintSeverity = 0 | 1 | 2 | "off" | "warn" | "error";

/**
 * 单条规则配置
 *
 * 支持纯严重级别，或 `[严重级别, ...规则选项]` 元组。
 *
 * @example
 * ```ts
 * import type { PawoverOxlintRuleConfig } from "@pawover/kit-oxlint-rules";
 *
 * const a: PawoverOxlintRuleConfig = "error";
 * const b: PawoverOxlintRuleConfig = [1, { ignoreReadBeforeAssign: true }];
 * ```
 */
export type PawoverOxlintRuleConfig = PawoverOxlintSeverity | [PawoverOxlintSeverity, ...unknown[]];

/**
 * 规则映射
 *
 * 键为含命名空间前缀的 Oxlint 规则 id。
 *
 * @example
 * ```ts
 * import type { PawoverOxlintRuleMap } from "@pawover/kit-oxlint-rules";
 *
 * const rules: PawoverOxlintRuleMap = { "eslint/no-console": "warn" };
 * ```
 */
export type PawoverOxlintRuleMap = Record<string, PawoverOxlintRuleConfig>;

/**
 * 规则类别严重级别
 *
 * @example
 * ```ts
 * import type { PawoverOxlintCategory } from "@pawover/kit-oxlint-rules";
 *
 * const category: PawoverOxlintCategory = "correctness";
 * ```
 */
export type PawoverOxlintCategory = "correctness" | "nursery" | "pedantic" | "perf" | "restriction" | "style" | "suspicious";

/**
 * 规则类别映射
 *
 * @example
 * ```ts
 * import type { PawoverOxlintCategories } from "@pawover/kit-oxlint-rules";
 *
 * const categories: PawoverOxlintCategories = { correctness: "error" };
 * ```
 */
export type PawoverOxlintCategories = Partial<Record<PawoverOxlintCategory, PawoverOxlintSeverity>>;

/**
 * 分组规则覆盖
 *
 * 与 ESLint 预设的 `PawoverESLintRulesOverrideOptions` 同名同义：`rules: false` 只跳过该组规则合并，插件注册保留。
 *
 * @example
 * ```ts
 * import type { PawoverOxlintRulesOverrideOptions } from "@pawover/kit-oxlint-rules";
 *
 * const options: PawoverOxlintRulesOverrideOptions = {
 *   rules: true,
 *   overrides: { "eslint/no-console": "warn" },
 * };
 * ```
 */
export interface PawoverOxlintRulesOverrideOptions {
  /**
   * 是否写入该组的预设规则与 `overrides`，默认 `true`
   *
   * 传 `false` 时只跳过规则合并，该组的原生插件仍会注册；javascript 组同时不写 `categories`。
   *
   * @default true
   */
  rules?: boolean;
  /** 用户覆盖的规则映射，最终合并优先级高于预设值 */
  overrides?: PawoverOxlintRuleMap;
}

/**
 * javascript 组选项
 *
 * `rules: false` 时不写 `javascriptRules` 与 `overrides`，也不写 `categories`。
 *
 * @example
 * ```ts
 * import type { PawoverOxlintJavaScriptOptions } from "@pawover/kit-oxlint-rules";
 *
 * const options: PawoverOxlintJavaScriptOptions = { rules: false };
 * ```
 */
export type PawoverOxlintJavaScriptOptions = PawoverOxlintRulesOverrideOptions;

/**
 * typescript 组选项
 *
 * @example
 * ```ts
 * import type { PawoverOxlintTypeScriptOptions } from "@pawover/kit-oxlint-rules";
 *
 * const options: PawoverOxlintTypeScriptOptions = {
 *   typeAware: false,
 *   overrides: { "typescript/no-explicit-any": "warn" },
 * };
 * ```
 */
export interface PawoverOxlintTypeScriptOptions extends PawoverOxlintRulesOverrideOptions {
  /** 是否启用依赖类型信息的规则，默认 `true`；需消费端自行安装 `tsrs` 或 `oxlint-tsgolint` 之一，本包不捆绑后端 */
  typeAware?: boolean;
}

/**
 * 预设选项
 *
 * 只包含六组分组开关与各组规则覆盖；无 `mode` / `native` / 顶层 `rules` / `jsPlugins`。
 *
 * @example
 * ```ts
 * import type { PawoverOxlintOptions } from "@pawover/kit-oxlint-rules";
 *
 * const options: PawoverOxlintOptions = {
 *   typescript: { typeAware: true },
 *   react: true,
 *   import: { overrides: { "import/no-cycle": "error" } },
 * };
 * ```
 */
export interface PawoverOxlintOptions {
  /**
   * javascript 组开关或选项，默认 `false`
   *
   * `javascript: true` 写 `javascriptRules` 与 `categories: { correctness: "error" }`；
   * `{ rules: false }` 两者都不写。
   *
   * @default false
   */
  javascript?: boolean | PawoverOxlintJavaScriptOptions;
  /** typescript 组开关或选项 */
  typescript?: boolean | PawoverOxlintTypeScriptOptions;
  /** stylistic 组开关或规则覆盖 */
  stylistic?: boolean | PawoverOxlintRulesOverrideOptions;
  /** import 组开关或规则覆盖 */
  import?: boolean | PawoverOxlintRulesOverrideOptions;
  /** react 组开关或规则覆盖 */
  react?: boolean | PawoverOxlintRulesOverrideOptions;
  /** vue 组开关或规则覆盖，只覆盖 script */
  vue?: boolean | PawoverOxlintRulesOverrideOptions;
}

/**
 * Oxlint 原生选项
 *
 * @example
 * ```ts
 * import type { PawoverOxlintNativeOptions } from "@pawover/kit-oxlint-rules";
 *
 * const options: PawoverOxlintNativeOptions = { typeAware: true };
 * ```
 */
export interface PawoverOxlintNativeOptions {
  /**
   * 是否启用依赖类型信息的规则
   *
   * 需消费端自行安装 `tsrs` 或 `oxlint-tsgolint` 之一；本包不捆绑后端。
   */
  typeAware?: boolean;
}

/**
 * 纯原生 Oxlint 配置对象
 *
 * 可直接序列化为 `.oxlintrc.json`，或作为 `oxlint.config.ts` 的 `extends` 项。
 *
 * @example
 * ```ts
 * import { pawoverOxlint } from "@pawover/kit-oxlint-rules";
 *
 * const config: PawoverOxlintConfig = pawoverOxlint({ typescript: true });
 * ```
 */
export interface PawoverOxlintConfig {
  /** 启用的 Oxlint 内置插件 */
  plugins?: PawoverOxlintPluginName[];
  /** 规则类别开关 */
  categories?: PawoverOxlintCategories;
  /** 规则映射 */
  rules?: PawoverOxlintRuleMap;
  /** Oxlint 原生选项 */
  options?: PawoverOxlintNativeOptions;
}

/**
 * 带 `$schema` 的纯原生 Oxlint 配置对象
 *
 * @example
 * ```ts
 * import type { PawoverOxlintGeneratedConfig } from "@pawover/kit-oxlint-rules";
 *
 * const config: PawoverOxlintGeneratedConfig = {
 *   $schema: "./node_modules/oxlint/configuration_schema.json",
 *   plugins: ["eslint", "oxc"],
 * };
 * ```
 */
export interface PawoverOxlintGeneratedConfig extends PawoverOxlintConfig {
  /** 指向安装包内 `configuration_schema.json` 的配置 schema 路径 */
  $schema: string;
}

/**
 * 生成纯原生 Oxlint 预设配置
 *
 * javascript 组默认关闭，其余组按选项启用对应内置插件；不加载 ESLint JS 插件，不生成 `jsPlugins`。
 * 合并优先级为分组 `overrides` > 预设值 > Oxlint 默认。
 *
 * @param options 六组分组开关与各组规则覆盖
 * @returns 纯 JSON 可序列化的 Oxlint 配置对象
 *
 * @example
 * ```ts
 * import { pawoverOxlint } from "@pawover/kit-oxlint-rules";
 *
 * const config = pawoverOxlint({ javascript: true, typescript: true, react: true });
 * ```
 */
export function pawoverOxlint (options: PawoverOxlintOptions = {}): PawoverOxlintConfig {
  const plugins: PawoverOxlintPluginName[] = ["eslint", "oxc"];
  const presetRules: PawoverOxlintRuleMap = {};
  const overrides: PawoverOxlintRuleMap[] = [];
  const javascriptOptions = resolveJavascriptOptions(options.javascript);
  const enableJavascriptRules = Boolean(options.javascript) && (javascriptOptions.rules ?? true);

  if (enableJavascriptRules) {
    Object.assign(presetRules, javascriptRules);
    overrides.push(javascriptOptions.overrides ?? {});
  }

  if (options.typescript) {
    plugins.push("typescript");
    if (isGroupRulesEnabled(options.typescript)) {
      Object.assign(presetRules, typescriptRules);
      overrides.push(resolveGroupOverrides(options.typescript));
    }
  }
  if (options.stylistic) {
    if (isGroupRulesEnabled(options.stylistic)) {
      Object.assign(presetRules, stylisticRules);
      overrides.push(resolveGroupOverrides(options.stylistic));
    }
  }
  if (options.import) {
    plugins.push("import");
    if (isGroupRulesEnabled(options.import)) {
      Object.assign(presetRules, importRules);
      overrides.push(resolveGroupOverrides(options.import));
    }
  }
  if (options.react) {
    plugins.push("react");
    if (isGroupRulesEnabled(options.react)) {
      Object.assign(presetRules, reactRules);
      overrides.push(resolveGroupOverrides(options.react));
    }
  }
  if (options.vue) {
    plugins.push("vue");
    if (isGroupRulesEnabled(options.vue)) {
      Object.assign(presetRules, vueRules);
      overrides.push(resolveGroupOverrides(options.vue));
    }
  }

  const config: PawoverOxlintConfig = {
    plugins,
    rules: Object.assign(presetRules, ...overrides),
  };

  if (enableJavascriptRules) {
    config.categories = { correctness: "error" };
  }

  if (options.typescript && isGroupRulesEnabled(options.typescript) && isTypeAwareEnabled(options.typescript)) {
    config.options = { typeAware: true };
  }

  return config;
}

/**
 * 生成带 `$schema` 的纯原生 Oxlint 配置文本
 *
 * 输出可直接写入 `.oxlintrc.json`；只包含 Oxlint 原生字段，不生成 `jsPlugins`。
 *
 * @param options 六组分组开关与各组规则覆盖
 * @returns 两空格缩进、可直接写入 `.oxlintrc.json` 的 JSON 文本
 *
 * @example
 * ```ts
 * import { generateOxlintConfig } from "@pawover/kit-oxlint-rules";
 *
 * const text = generateOxlintConfig({ typescript: true, react: true });
 * ```
 */
export function generateOxlintConfig (options: PawoverOxlintOptions = {}): string {
  const config: PawoverOxlintGeneratedConfig = {
    $schema: "./node_modules/oxlint/configuration_schema.json",
    ...pawoverOxlint(options),
  };

  return JSON.stringify(config, null, 2);
}

function resolveGroupOverrides (
  value: boolean | PawoverOxlintRulesOverrideOptions | undefined,
): PawoverOxlintRuleMap {
  if (typeof value !== "object" || value === null) {
    return {};
  }

  return value.overrides ?? {};
}

function isGroupRulesEnabled (value: boolean | PawoverOxlintRulesOverrideOptions): boolean {
  return typeof value === "object" && value !== null
    ? (value.rules ?? true)
    : true;
}

function resolveJavascriptOptions (value: boolean | PawoverOxlintJavaScriptOptions | undefined): Partial<PawoverOxlintJavaScriptOptions> {
  return typeof value === "object" && value !== null
    ? value
    : {};
}

function isTypeAwareEnabled (value: boolean | PawoverOxlintTypeScriptOptions): boolean {
  if (typeof value !== "object" || value === null) {
    return true;
  }

  return value.typeAware ?? true;
}
