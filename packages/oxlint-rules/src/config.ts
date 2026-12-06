import { importRules } from "./core.imports.ts";
import { javascriptRules } from "./core.javascript.ts";
import { jsdocRules } from "./core.jsdoc.ts";
import { jsxA11yRules } from "./core.jsxA11y.ts";
import { jestRules } from "./core.jest.ts";
import { nextjsRules } from "./core.nextjs.ts";
import { nodeRules } from "./core.node.ts";
import { promiseRules } from "./core.promise.ts";
import { reactRules } from "./core.react.ts";
import { reactPerfRules } from "./core.reactPerf.ts";
import { typescriptRules } from "./core.typescript.ts";
import { unicornRules } from "./core.unicorn.ts";
import { vitestRules } from "./core.vitest.ts";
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
  | "jest"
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
 * 与 ESLint 预设的 `PawoverESLintRulesOverrideOptions` 同名同义：`rules: false` 只跳过该组规则合并与 `overrides`，插件注册保留。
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
   * 传 `false` 时只跳过规则合并，该组的原生插件仍会注册；该组独占的规则保持关闭基线，
   * 与其它开启组重叠的规则仍由开启组生效。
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
 * `rules: false` 时只注册原生插件，不写 `javascriptRules` 与 `overrides`。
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
 * 只包含 14 个分组开关与各组规则覆盖；所有组默认关闭，关闭时由关闭基线把常驻 `eslint` / `oxc` 规则写 `0`。
 * 无 `mode` / `native` / 顶层 `rules` / `jsPlugins`。
 *
 * @example
 * ```ts
 * import type { PawoverOxlintOptions } from "@pawover/kit-oxlint-rules";
 *
 * const options: PawoverOxlintOptions = {
 *   typescript: { typeAware: true },
 *   react: true,
 *   unicorn: true,
 *   import: { overrides: { "import/no-cycle": "error" } },
 * };
 * ```
 */
export interface PawoverOxlintOptions {
  /**
   * javascript 组开关或选项，默认 `false`
   *
   * `javascript: true` 写 `eslint` 与 `oxc` 的 214 条规则值；
   * `{ rules: false }` 只注册两个常驻插件，规则保持关闭基线。
   *
   * @default false
   */
  javascript?: boolean | PawoverOxlintJavaScriptOptions;
  /** typescript 组开关或选项 */
  typescript?: boolean | PawoverOxlintTypeScriptOptions;
  /** import 组开关或规则覆盖 */
  import?: boolean | PawoverOxlintRulesOverrideOptions;
  /** react 组开关或规则覆盖 */
  react?: boolean | PawoverOxlintRulesOverrideOptions;
  /** vue 组开关或规则覆盖，只覆盖 script */
  vue?: boolean | PawoverOxlintRulesOverrideOptions;
  /** jest 组开关或规则覆盖 */
  jest?: boolean | PawoverOxlintRulesOverrideOptions;
  /** vitest 组开关或规则覆盖 */
  vitest?: boolean | PawoverOxlintRulesOverrideOptions;
  /** unicorn 组开关或规则覆盖 */
  unicorn?: boolean | PawoverOxlintRulesOverrideOptions;
  /** jsx-a11y 组开关或规则覆盖 */
  jsxA11y?: boolean | PawoverOxlintRulesOverrideOptions;
  /** jsdoc 组开关或规则覆盖 */
  jsdoc?: boolean | PawoverOxlintRulesOverrideOptions;
  /** nextjs 组开关或规则覆盖 */
  nextjs?: boolean | PawoverOxlintRulesOverrideOptions;
  /** node 组开关或规则覆盖 */
  node?: boolean | PawoverOxlintRulesOverrideOptions;
  /** promise 组开关或规则覆盖 */
  promise?: boolean | PawoverOxlintRulesOverrideOptions;
  /** react-perf 组开关或规则覆盖 */
  reactPerf?: boolean | PawoverOxlintRulesOverrideOptions;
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
  /** 规则类别开关；生成器不再输出，保留供调用方自行合并 */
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

interface PawoverOxlintGroupDefinition {
  plugins: readonly PawoverOxlintPluginName[];
  rules: PawoverOxlintRuleMap;
}

const GROUP_ORDER = [
  "javascript",
  "typescript",
  "import",
  "react",
  "vue",
  "jest",
  "vitest",
  "unicorn",
  "jsxA11y",
  "jsdoc",
  "nextjs",
  "node",
  "promise",
  "reactPerf",
] as const;

type PawoverOxlintGroupKey = (typeof GROUP_ORDER)[number];

const GROUP_DEFINITIONS: Readonly<Record<PawoverOxlintGroupKey, PawoverOxlintGroupDefinition>> = {
  javascript: {
    plugins: ["eslint", "oxc"],
    rules: javascriptRules,
  },
  typescript: {
    plugins: ["typescript"],
    rules: typescriptRules,
  },
  import: {
    plugins: ["import"],
    rules: importRules,
  },
  react: {
    plugins: ["react"],
    rules: reactRules,
  },
  vue: {
    plugins: ["vue"],
    rules: vueRules,
  },
  jest: {
    plugins: ["jest"],
    rules: jestRules,
  },
  vitest: {
    plugins: ["vitest"],
    rules: vitestRules,
  },
  unicorn: {
    plugins: ["unicorn"],
    rules: unicornRules,
  },
  jsxA11y: {
    plugins: ["jsx-a11y"],
    rules: jsxA11yRules,
  },
  jsdoc: {
    plugins: ["jsdoc"],
    rules: jsdocRules,
  },
  nextjs: {
    plugins: ["nextjs"],
    rules: nextjsRules,
  },
  node: {
    plugins: ["node"],
    rules: nodeRules,
  },
  promise: {
    plugins: ["promise"],
    rules: promiseRules,
  },
  reactPerf: {
    plugins: ["react-perf"],
    rules: reactPerfRules,
  },
};

const OFF_BASELINE: PawoverOxlintRuleMap = Object.fromEntries(
  Object.keys(javascriptRules).map((id) => [id, 0]),
);

/**
 * 生成纯原生 Oxlint 预设配置
 *
 * 所有组默认关闭；关闭时由关闭基线把常驻 `eslint` / `oxc` 规则全部写 `0`。开启组注册对应内置插件并合并组表，
 * 跨组重叠的规则任一开启组即可生效（并集）；不加载 ESLint JS 插件，不生成 `jsPlugins` 与 `categories`。
 * 合并优先级为分组 `overrides` > 开启组表值 > 关闭基线 > Oxlint 默认。
 *
 * @param options 14 个分组开关与各组规则覆盖
 * @returns 纯 JSON 可序列化的 Oxlint 配置对象
 *
 * @example
 * ```ts
 * import { pawoverOxlint } from "@pawover/kit-oxlint-rules";
 *
 * const config = pawoverOxlint({ javascript: true, typescript: true, unicorn: true });
 * ```
 */
export function pawoverOxlint (options: PawoverOxlintOptions = {}): PawoverOxlintConfig {
  const rules: PawoverOxlintRuleMap = { ...OFF_BASELINE };
  const plugins: PawoverOxlintPluginName[] = ["eslint", "oxc"];
  const overrides: PawoverOxlintRuleMap[] = [];
  const activated = new Set<string>();
  const disabledGroups: PawoverOxlintGroupDefinition[] = [];

  for (const group of GROUP_ORDER) {
    const value = options[group];
    const definition = GROUP_DEFINITIONS[group];

    if (!value) {
      continue;
    }

    for (const plugin of definition.plugins) {
      if (!plugins.includes(plugin)) {
        plugins.push(plugin);
      }
    }

    if (!isGroupRulesEnabled(value)) {
      disabledGroups.push(definition);
      continue;
    }

    Object.assign(rules, definition.rules);
    for (const id of Object.keys(definition.rules)) {
      activated.add(id);
    }
    overrides.push(resolveGroupOverrides(value));
  }

  for (const definition of disabledGroups) {
    for (const id of Object.keys(definition.rules)) {
      if (!activated.has(id)) {
        rules[id] = 0;
      }
    }
  }

  Object.assign(rules, ...overrides);

  const config: PawoverOxlintConfig = { plugins, rules };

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
 * @param options 14 个分组开关与各组规则覆盖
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

function isTypeAwareEnabled (value: boolean | PawoverOxlintTypeScriptOptions): boolean {
  if (typeof value !== "object" || value === null) {
    return true;
  }

  return value.typeAware ?? true;
}
