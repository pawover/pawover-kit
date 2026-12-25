import { ArrayUtil } from "@pawover/kit-utils";
import type { Linter } from "eslint";
import { composer, type FlatConfigComposer } from "eslint-flat-config-utils";
import { antfuRules } from "./core.antfu.ts";
import { importRules } from "./core.import.ts";
import { importSortRules } from "./core.importSort.ts";
import { javascriptRules } from "./core.javascript.ts";
import { reactRules } from "./core.react.ts";
import { reactHooksRules } from "./core.reactHooks.ts";
import { stylisticRules } from "./core.stylistic.ts";
import { typescriptRules } from "./core.typescript.ts";
import { vueRules } from "./core.vue.ts";
import { vueTemplateRules } from "./core.vueTemplate.ts";
import { GLOB_EXCLUDE } from "./globExclude.ts";
import { GLOB_JSX, GLOB_SOURCE, GLOB_TYPESCRIPT, GLOB_VUE } from "./globs.ts";
import { plugins, reactTypeCheckedNames, reactTypeCheckedOff, reactWithoutTypeChecked } from "./plugins.ts";
import { getReactCompilerDisabledRuleMap, getReactCompilerRuleMap, type PawoverESLintReactCompilerPreset } from "./reactCompiler.ts";

/**
 * ESLint flat config 规则表类型
 *
 * @example
 * ```ts
 * import type { PawoverESLintRuleMap } from "@pawover/kit-eslint-rules";
 *
 * const rules: PawoverESLintRuleMap = { "no-console": "error" };
 * ```
 */
export type PawoverESLintRuleMap = NonNullable<Linter.Config["rules"]>;

/**
 * 单个 flat config 配置层
 *
 * 每个配置层都带唯一 `name`，可配合 composer 的 `override(name, config)` 精确定位并覆盖。
 *
 * @example
 * ```ts
 * import type { PawoverESLintConfigLayer } from "@pawover/kit-eslint-rules";
 *
 * const layer: PawoverESLintConfigLayer = {
 *   name: "custom/rules",
 *   rules: { "no-console": "error" },
 * };
 * ```
 */
export type PawoverESLintConfigLayer = Linter.Config;

/** 层名字典：预设产出的全部唯一配置层名称。 */
const LAYER_NAMES = {
  ignores: "pawover/ignores",
  javascript: {
    parser: "pawover/javascript/parser",
    rules: "pawover/javascript/rules",
  },
  typescript: {
    setup: "pawover/typescript/setup",
    parser: "pawover/typescript/parser",
    rules: "pawover/typescript/rules",
    typeAware: "pawover/typescript/type-aware",
  },
  stylistic: {
    setup: "pawover/stylistic/setup",
    rules: "pawover/stylistic/rules",
  },
  antfu: {
    setup: "pawover/antfu/setup",
    rules: "pawover/antfu/rules",
  },
  import: {
    setup: "pawover/import/setup",
    rules: "pawover/import/rules",
  },
  importSort: {
    setup: "pawover/import-sort/setup",
    rules: "pawover/import-sort/rules",
  },
  react: {
    setup: "pawover/react/setup",
    rules: "pawover/react/rules",
    typeAware: "pawover/react/type-aware",
  },
  vue: {
    setup: "pawover/vue/setup",
    parser: "pawover/vue/parser",
    rules: "pawover/vue/rules",
    templateRules: "pawover/vue/template-rules",
  },
} as const;

/** 递归提取对象字面量的全部值类型。 */
type DeepValue<T> = T extends object
  ? { [K in keyof T]: DeepValue<T[K]> }[keyof T]
  : T;

/**
 * 各配置层名称
 *
 * 每层配置都带唯一 `name`，可配合 composer 的 `override(name, config)` 精确定位并覆盖。
 *
 * @example
 * ```ts
 * import type { PawoverESLintConfigNames } from "@pawover/kit-eslint-rules";
 *
 * const name: PawoverESLintConfigNames = "pawover/typescript/rules";
 * ```
 */
export type PawoverESLintConfigNames = DeepValue<typeof LAYER_NAMES>;

/**
 * 用户追加的 flat config
 *
 * 可以是单个配置对象、配置数组、composer，或配置数组的 Promise。
 *
 * @example
 * ```ts
 * import type { PawoverESLintUserConfig } from "@pawover/kit-eslint-rules";
 *
 * const config: PawoverESLintUserConfig = { rules: { "no-console": "error" } };
 * ```
 */
export type PawoverESLintUserConfig =
  | PawoverESLintConfigLayer
  | PawoverESLintConfigLayer[]
  | FlatConfigComposer<any>
  | Promise<PawoverESLintConfigLayer[]>;

const javascript = javascriptRules as unknown as PawoverESLintRuleMap;
const typescript = typescriptRules as unknown as PawoverESLintRuleMap;
const stylistic = stylisticRules as unknown as PawoverESLintRuleMap;
const antfu = antfuRules as unknown as PawoverESLintRuleMap;
const imports = importRules as unknown as PawoverESLintRuleMap;
const importSort = importSortRules as unknown as PawoverESLintRuleMap;
const react = reactRules as unknown as PawoverESLintRuleMap;
const reactHooks = reactHooksRules as unknown as PawoverESLintRuleMap;
const vue = vueRules as unknown as PawoverESLintRuleMap;
const vueTemplate = vueTemplateRules as unknown as PawoverESLintRuleMap;
/** `vueTemplate` 规则表键集合：用于把 `vue.overrides` 中的模板规则归属到模板层。 */
const vueTemplateRuleIds = new Set(Object.keys(vueTemplate));

/** react 映射中依赖类型信息的规则 id（`react/` 前缀） */
const reactTypeCheckedRuleIds = new Set(reactTypeCheckedNames.map((name) => `react/${name}`));
/** 按是否依赖类型信息对 react 规则表一次分区（各组保持原映射顺序） */
const [reactTypeCheckedEntries, reactBaseEntries] = ArrayUtil.fork(
  Object.entries(react),
  ([ruleId]) => reactTypeCheckedRuleIds.has(ruleId),
);
/** react 映射中的 type-aware 规则子集（仅在 ts/tsx/jsx 层启用） */
const reactTypeCheckedRules = Object.fromEntries(reactTypeCheckedEntries);
/** react 映射中剔除 type-aware 规则后的基础规则表（作用于全部源文件） */
const reactBase = Object.fromEntries(reactBaseEntries);

/** flat config 插件类型。 */
type FlatConfigPlugin = NonNullable<Linter.Config["plugins"]>[string];

/** 规则组的通用装配参数。 */
interface RulesGroupOptions {
  /** setup 层名称 */
  setup: PawoverESLintConfigNames;
  /** rules 层名称 */
  rules: PawoverESLintConfigNames;
  /** 插件注册名（与规则命名空间前缀一致） */
  plugin: string;
  /** 插件实现 */
  pluginImpl: FlatConfigPlugin;
  /** 规则映射 */
  ruleMap: PawoverESLintRuleMap;
  /** 规则组覆盖 */
  overrides?: PawoverESLintRuleMap | undefined;
  /** 是否写入 rules 层，默认 `true` */
  enableRules?: boolean | undefined;
  /** rules 层文件范围 */
  files: string[];
  /** 可选的 parser 层（插入 setup 与 rules 之间） */
  parserLayer?: PawoverESLintConfigLayer | undefined;
}

/** 追加「setup（注册插件）→ parser（可选）→ rules（规则与文件范围）」三层；`rules: false` 时省略 rules 层。 */
function addGroup (configs: PawoverESLintConfigLayer[], options: RulesGroupOptions): void {
  configs.push({
    name: options.setup,
    plugins: { [options.plugin]: options.pluginImpl },
  });

  if (options.parserLayer) {
    configs.push(options.parserLayer);
  }

  if (options.enableRules === false) {
    return;
  }

  configs.push({
    name: options.rules,
    files: [...options.files],
    rules: {
      ...options.ruleMap,
      ...options.overrides,
    },
  });
}

/**
 * 规则组覆盖选项
 *
 * 覆盖规则会与预设规则表合并，同名规则以 `overrides` 为准。
 *
 * @example
 * ```ts
 * const options: PawoverESLintRulesOverrideOptions = {
 *   overrides: { "typescript/consistent-type-definitions": ["error", "interface"] },
 * };
 * ```
 */
export interface PawoverESLintRulesOverrideOptions {
  /**
   * 是否写入该规则组的规则层，默认 `true`
   *
   * 传 `false` 时只保留 parser / setup 层；typescript / react 的 type-aware 层一并跳过。
   *
   * @default true
   */
  rules?: boolean;
  /** 覆盖该规则组的规则（与预设规则表浅合并，同名规则以本参数为准） */
  overrides?: PawoverESLintRuleMap;
}

/**
 * javascript 规则组选项
 *
 * 基础 parser 层独立于规则层：默认常驻，仅在 `parser: false` 时关闭；
 * `rules` 默认 `true`，传 `false` 时只保留 parser 层。
 *
 * @example
 * ```ts
 * const options: PawoverESLintJavaScriptOptions = {
 *   rules: true,
 *   parserOptions: { ecmaFeatures: { jsx: true } },
 * };
 * ```
 */
export interface PawoverESLintJavaScriptOptions extends PawoverESLintRulesOverrideOptions {
  /**
   * 是否启用基础 javascript parser 层
   *
   * @default true
   */
  parser?: boolean;
  /** 透传给基础 parser 的解析选项；与默认 `{ ecmaFeatures: { jsx: true } }` 浅合并，同名键以本参数为准 */
  parserOptions?: Record<string, unknown>;
}

/**
 * 引号风格快捷值
 *
 * 用于 `stylistic.quotes` 快捷项；仅支持单引号与双引号，不包含模板字符串（backtick）。
 *
 * @example
 * ```ts
 * const quotes: PawoverESLintStylisticQuotes = "single";
 * ```
 */
export type PawoverESLintStylisticQuotes = "single" | "double";

/**
 * stylistic 规则组选项
 *
 * 除通用 `overrides` 外提供常用风格设置；`overrides` 优先级最高，可覆盖这里的风格设置。
 *
 * @example
 * ```ts
 * // 单引号 + 不写分号（自动联动 JSX 引号与 TypeScript 成员分隔符）
 * const options: PawoverESLintStylisticOptions = { quotes: "single", semi: false };
 * ```
 *
 * @example
 * ```ts
 * // 保留原有 `{ overrides }` 用法
 * const legacy: PawoverESLintStylisticOptions = { overrides: { "stylistic/quotes": 0 } };
 * ```
 */
export interface PawoverESLintStylisticOptions extends PawoverESLintRulesOverrideOptions {
  /** 引号风格：同时切换 `stylistic/quotes` 与 `stylistic/jsx-quotes`（不传则不产生覆写） */
  quotes?: PawoverESLintStylisticQuotes;
  /** 是否保留语句分号；传 `false` 时自动联动 `stylistic/member-delimiter-style`（不传则不产生覆写） */
  semi?: boolean;
}

/**
 * TypeScript 规则组选项
 *
 * @example
 * ```ts
 * const options: PawoverESLintTypeScriptOptions = {
 *   overrides: { "typescript/consistent-type-definitions": ["error", "interface"] },
 *   overridesTypeAware: { "typescript/no-unsafe-assignment": "warn" },
 *   parserOptions: { tsconfigRootDir: import.meta.dirname },
 * };
 * ```
 */
export interface PawoverESLintTypeScriptOptions extends PawoverESLintRulesOverrideOptions {
  /** 仅覆盖类型感知规则（作用于 `filesTypeAware` 限定的文件） */
  overridesTypeAware?: PawoverESLintRuleMap;
  /** 类型感知规则的文件范围；默认 {@link GLOB_TYPESCRIPT} */
  filesTypeAware?: string[];
  /**
   * 透传给 TypeScript parser 的解析选项；与默认值浅合并，同名键以本参数为准
   *
   * `extraFileExtensions` 例外：启用 `vue` 时会自动并入 `.vue`，本参数中的同名数组与之去重合并；
   * 未启用 `vue` 时按原值透传（不裁剪、不改写）。
   */
  parserOptions?: Record<string, unknown>;
}

/**
 * React 规则组选项
 *
 * @example
 * ```ts
 * const options: PawoverESLintReactOptions = {
 *   compiler: "latest",
 *   overrides: { "react/no-implicit-key": "warn" },
 *   overridesTypeAware: { "react/no-unused-props": "off" },
 * };
 * ```
 */
export interface PawoverESLintReactOptions extends PawoverESLintRulesOverrideOptions {
  /**
   * React Compiler 规则切换
   *
   * react 组启用时默认开启（`true` 等价 `"recommended"`）：将 10 条与 `@eslint-react` 重叠的
   * Compiler 规则切换为 `eslint-plugin-react-hooks` 官方实现，并关闭 `@eslint-react` 等价规则；
   * 同时关闭 `react/no-unstable-context-value`（React Compiler 会自动记忆化 Context value）；
   * 传 `false` 回退到 `@eslint-react` 实现，传 `"latest"` 额外启用实验性 `react-hooks/void-use-memo`。
   *
   * 仅控制这 10 条重叠规则；官方独有的 `config` / `gating` / `incompatible-library` /
   * `preserve-manual-memoization` 始终由 `react-hooks` 提供。
   *
   * @default true
   *
   * @example
   * ```ts
   * const options: PawoverESLintReactOptions = { compiler: "latest" };
   * const legacy: PawoverESLintReactOptions = { compiler: false };
   * ```
   */
  compiler?: boolean | PawoverESLintReactCompilerPreset;
  /** 仅覆盖依赖类型信息的 react 规则（仅在开启 `typescript` 时生效） */
  overridesTypeAware?: PawoverESLintRuleMap;
}

/**
 * Vue 组件命名风格或关闭选项
 *
 * 用于模板标签、组件属性与自定义事件的命名检查：`"PascalCase"` / `"camelCase"` / `"kebab-case"`
 * 选择命名风格，`"off"` 关闭对应检查。`"off"` 区分大小写，仅小写形式有效；关闭的检查可在
 * `overrides` 中重新开启。
 *
 * @example
 * ```ts
 * const casing: PawoverESLintVueNamingCasing = "kebab-case";
 * const off: PawoverESLintVueNamingCasing = "off";
 * ```
 */
export type PawoverESLintVueNamingCasing = "PascalCase" | "camelCase" | "kebab-case" | "off";

/**
 * Vue 命名分项设置
 *
 * 分别设置模板标签（`template`）、组件属性（`attribute`）与自定义事件（`event`）的命名检查。
 * 未设置的项沿用预设默认行为（不会关闭检查）；传 `"off"` 可单独关闭对应检查。`{}` 合法，等同不设置。
 *
 * @example
 * ```ts
 * const naming: PawoverESLintVueNamingOptions = {
 *   template: "PascalCase",
 *   attribute: "off",
 *   event: "kebab-case",
 * };
 * ```
 */
export interface PawoverESLintVueNamingOptions {
  /** 模板标签命名风格；预设默认 `"PascalCase"`；传 `"off"` 关闭该检查 */
  template?: PawoverESLintVueNamingCasing;
  /** 组件属性命名风格：`"kebab-case"` 要求连字符属性名，其余风格不强制；预设默认不强制；传 `"off"` 关闭该检查 */
  attribute?: PawoverESLintVueNamingCasing;
  /** 自定义事件命名风格：`"kebab-case"` 要求连字符事件名，其余风格不强制；预设默认不强制；传 `"off"` 关闭该检查 */
  event?: PawoverESLintVueNamingCasing;
}

/**
 * vue 规则组选项
 *
 * 命名设置 `naming` 支持两种写法：
 * - 字符串：模板标签、组件属性与自定义事件使用同一命名风格（或同时关闭）。
 * - 对象 `{ template?, attribute?, event? }`：分别设置；未设置的项沿用预设默认行为。
 *
 * 取值 `"PascalCase" | "camelCase" | "kebab-case" | "off"`；`"off"` 关闭对应检查，区分大小写。
 * 优先级：`vueTemplate.overrides` > `vue.overrides`（模板规则）> `naming` > 预设默认；
 * 关闭的检查可在 `overrides` 中重新开启。命名设置仅对模板生效，`vueTemplate: false` 时不生效。
 *
 * @example
 * ```ts
 * // 三处使用同一命名风格
 * const options: PawoverESLintVueOptions = { naming: "kebab-case" };
 * ```
 *
 * @example
 * ```ts
 * // 分别设置：模板标签 PascalCase、组件属性关闭、自定义事件 kebab-case
 * const perSlot: PawoverESLintVueOptions = {
 *   naming: { template: "PascalCase", attribute: "off", event: "kebab-case" },
 * };
 * ```
 *
 * @example
 * ```ts
 * // 关闭全部命名检查，仅重新开启组件属性检查
 * const offOptions: PawoverESLintVueOptions = {
 *   naming: "off",
 *   overrides: { "vue/attribute-hyphenation": "error" },
 * };
 * ```
 *
 * @example
 * ```ts
 * // 保留原有 `{ overrides }` 用法
 * const legacy: PawoverESLintVueOptions = { overrides: { "vue/attribute-hyphenation": "off" } };
 * ```
 */
export interface PawoverESLintVueOptions extends PawoverESLintRulesOverrideOptions {
  /**
   * 是否启用 vue-eslint-parser 与 `vue/vue` processor，默认 `true`
   *
   * 传 `false` 时 `.vue` 不进入文件范围与 `extraFileExtensions`，script / template 规则均不生效；
   * 即使 `vueTemplate: true` 也不挂载 parser。`rules: false` 只关闭 script 规则层，不影响本开关。
   *
   * @default true
   */
  parser?: boolean;
  /**
   * Vue 命名设置：三处统一风格或分别设置
   *
   * 可传 `"PascalCase" | "camelCase" | "kebab-case" | "off"`（模板标签、组件属性与自定义事件使用同一设置），
   * 或 `{ template?, attribute?, event? }`（分别设置；未传的项沿用预设默认行为）。`"off"` 关闭对应命名检查，
   * `overrides` 可覆盖此设置。
   */
  naming?: PawoverESLintVueNamingCasing | PawoverESLintVueNamingOptions;
}

/**
 * `vueTemplate` 模板选项
 *
 * 支持通用 `rules` / `overrides`，另提供 `stylistic` 开关控制预设的 Vue 模板格式（排版）检查。
 * `stylistic` 默认 `true`（保持预设行为）；传 `false` 关闭这些格式检查，不影响命名检查、顶层
 * `stylistic` 组或 `.vue` 的 script 规则；可通过 `vueTemplate.overrides` 或 `vue.overrides` 重新开启单条规则。
 *
 * @example
 * ```ts
 * const options: PawoverESLintVueTemplateOptions = {
 *   stylistic: false,
 *   overrides: { "vue/singleline-html-element-content-newline": "warn" },
 * };
 * ```
 */
export interface PawoverESLintVueTemplateOptions extends PawoverESLintRulesOverrideOptions {
  /**
   * 是否启用预设的 Vue 模板格式（排版）检查，默认 `true`
   *
   * 省略或 `true` 保持预设行为（不额外调整任何规则）；传 `false` 关闭预设的模板格式检查
   * （换行、缩进、引号、属性换行等），可在 `vueTemplate.overrides` 或 `vue.overrides` 中重新开启单条规则。
   * 不影响 Vue 命名检查、顶层 `stylistic` 组或 `.vue` 的 script 规则；无模板可检查时（`vueTemplate: false`、
   * `vueTemplate: { rules: false }` 或 `vue.parser: false`）设置不生效。
   *
   * @default true
   */
  stylistic?: boolean;
}

/**
 * 预设工厂选项
 *
 * 所有规则组默认关闭，通过对应字段显式开启；javascript 的基础 parser 层常驻，
 * 可用 `javascript.parser: false` 单独关闭。
 * 每个规则组都接受 `{ overrides }` 形式，同名规则以 `overrides` 为准。
 *
 * @example
 * ```ts
 * const options: PawoverESLintOptions = {
 *   javascript: true,
 *   typescript: {
 *     overrides: { "typescript/strict-void-return": [1, { allowReturnAny: true }] },
 *   },
 *   react: true,
 * };
 * ```
 *
 * @example
 * ```ts
 * // 风格快捷开关
 * const options: PawoverESLintOptions = {
 *   stylistic: { quotes: "single", semi: false },
 *   vue: { naming: "kebab-case" },
 * };
 * ```
 */
export interface PawoverESLintOptions {
  /**
   * javascript 规则组开关或选项，默认 `false`
   *
   * 基础 parser 层不受该开关影响，默认常驻；`{ parser: false }` 可单独关闭 parser。
   * `javascript: true` 启用规则层，`{ rules: false }` 只保留 parser 层。
   *
   * @default false
   */
  javascript?: boolean | PawoverESLintJavaScriptOptions;
  /** 启用 `typescript` 规则组（ts / tsx 文件；同时注册 TypeScript parser，默认启用 type-aware 解析） */
  typescript?: boolean | PawoverESLintTypeScriptOptions;
  /** 启用 `stylistic` 规则组（支持 `quotes` / `semi` 风格快捷项） */
  stylistic?: boolean | PawoverESLintStylisticOptions;
  /** 启用 `antfu` 规则组 */
  antfu?: boolean | PawoverESLintRulesOverrideOptions;
  /** 启用 `import` 规则组（eslint-plugin-import-lite） */
  import?: boolean | PawoverESLintRulesOverrideOptions;
  /** 启用 `importSort` 规则组（eslint-plugin-simple-import-sort） */
  importSort?: boolean | PawoverESLintRulesOverrideOptions;
  /** 启用 `react` 规则组（注册 `@eslint-react` 与 `eslint-plugin-react-hooks` 两个插件，默认开启 React Compiler 规则切换）；与 `typescript` 同开时，依赖类型信息的规则作用于 ts/tsx/jsx */
  react?: boolean | PawoverESLintReactOptions;
  /**
   * 启用 `vue` 规则组（Vue 单文件组件的 script 与模板检查；同时接入 vue-eslint-parser，
   * 与 `typescript` 同开时自动支持 `.vue` 扩展名）
   *
   * 支持 `naming` 命名设置：可传字符串统一设置模板标签/组件属性/自定义事件命名，或传
   * `{ template?, attribute?, event? }` 分别设置；取值含 `"off"`（关闭对应检查）。
   *
   * `parser: false` 关闭 vue-eslint-parser 与 `vue/vue` processor，`.vue` 不进入文件范围，
   * script / template 规则均不生效；`rules: false` 只关闭 script 规则层，parser / processor 保留。
   *
   * 模板规则由 `vueTemplate` 控制，默认跟随本开关启用。
   */
  vue?: boolean | PawoverESLintVueOptions;
  /**
   * 启用 `vue` 规则组的模板规则
   *
   * 未显式传入时跟随 `vue`：`vue: true` 默认启用，`vue: false` 默认关闭。
   * 可独立开启（`vue: false, vueTemplate: true`），此时只检查模板；`vueTemplate: false` 时只检查 script，
   * 且 `vue` 的 `naming` 设置（含 `"off"`）不生效。
   *
   * 传对象可设置 `rules`、`overrides` 与 `stylistic`：`stylistic` 默认 `true`；传 `false` 关闭预设的
   * Vue 模板格式检查，可被 `overrides` 重新开启；不影响命名检查与顶层 `stylistic` 组。
   *
   * `vue.parser: false` 时即使本开关为 `true` 也不挂载 parser，模板规则不生效；
   * `rules: false` 只关闭模板规则层，parser 保留。
   *
   * 规则表包含同时作用于 script 与 template 的混合规则。
   *
   * @default 跟随 `vue`
   */
  vueTemplate?: boolean | PawoverESLintVueTemplateOptions;
}

/** 将布尔 / 对象选项归一化为选项对象。 */
function resolveOptions<T extends object> (value: boolean | T | undefined): Partial<T> {
  return typeof value === "object" && value !== null
    ? value
    : {};
}

/** 将 React Compiler 开关归一化为官方预设名；`false` 表示回退到 `@eslint-react` 实现。 */
function resolveReactCompilerPreset (value: boolean | PawoverESLintReactCompilerPreset | undefined): PawoverESLintReactCompilerPreset | undefined {
  if (value === false) {
    return undefined;
  }

  return value === "latest"
    ? "latest"
    : "recommended";
}

/** `stylistic/quotes` 引号风格 → `stylistic/jsx-quotes` 选项 */
const JSX_QUOTES_BY_QUOTES = {
  single: "prefer-single",
  double: "prefer-double",
} as const;

/**
 * 把 stylistic 快捷项编译为规则覆写
 *
 * 仅编译用户显式传入的快捷项，未传时返回空表，保证装配结果与规则映射默认值完全一致。
 *
 * @param options stylistic 规则组选项（布尔形式已归一化为空对象）
 * @returns 快捷项对应的规则覆写表
 *
 * @example
 * ```ts
 * const rules = resolveStylisticShortcuts({ semi: false });
 * // {"stylistic/semi": [2, "never"], "stylistic/member-delimiter-style": [...]}
 * ```
 */
function resolveStylisticShortcuts (options: Partial<PawoverESLintStylisticOptions>): PawoverESLintRuleMap {
  const rules: PawoverESLintRuleMap = {};
  const { quotes, semi } = options;

  if (quotes !== undefined) {
    rules["stylistic/quotes"] = [2, quotes];
    rules["stylistic/jsx-quotes"] = [2, JSX_QUOTES_BY_QUOTES[quotes]];
  }

  if (semi !== undefined) {
    rules["stylistic/semi"] = [
      2,
      semi ? "always" : "never",
    ];

    // 不写分号时，TypeScript 接口/类型字面量的成员分隔符必须同步改为无分隔符风格。
    if (!semi) {
      rules["stylistic/member-delimiter-style"] = [
        2,
        {
          multiline: { delimiter: "none", requireLast: false },
          singleline: { delimiter: "comma" },
          multilineDetection: "brackets",
        },
      ];
    }
  }

  return rules;
}

/** 把命名风格转换为 `always`（kebab-case）/ `never`（PascalCase、camelCase）连字符选项；`"off"` 不走本转换。 */
function toHyphenationOption (casing: Exclude<PawoverESLintVueNamingCasing, "off">): "always" | "never" {
  return casing === "kebab-case"
    ? "always"
    : "never";
}

/**
 * 把 vue 命名设置编译为规则覆写
 *
 * 不变量与边界：
 * - `naming` 省略时返回空表，装配结果与规则映射默认值逐条一致；
 * - 字符串三槽同值；对象各槽独立，未传字段不写入规则表（保持默认，不等价 `"off"`）；
 * - `"off"` 必须在分支内先判并输出 `0`（不带选项），不得进入 `toHyphenationOption`（否则会误编译为 `"never"`）；
 * - 仅在 `enableVue` 为真时调用并合并进 `pawover/vue/template-rules`；合并顺序为预设默认 → 本函数结果
 *   → `vueTemplate.stylistic` → `vue.overrides` 模板键 → `vueTemplate.overrides`。
 *
 * @param options vue 规则组选项（布尔形式已归一化为空对象）
 * @returns 命名设置对应的规则覆写表
 *
 * @example
 * ```ts
 * const rules = resolveVueNamingShortcuts({ naming: "kebab-case" });
 * // 三条规则同时切换为 kebab-case
 * ```
 *
 * @example
 * ```ts
 * const rules = resolveVueNamingShortcuts({ naming: { template: "PascalCase", attribute: "off" } });
 * // 模板标签切换为 PascalCase，属性规则为 0，事件规则保持默认
 * ```
 */
function resolveVueNamingShortcuts (options: Partial<PawoverESLintVueOptions>): PawoverESLintRuleMap {
  const rules: PawoverESLintRuleMap = {};
  const { naming } = options;

  if (naming === undefined) {
    return rules;
  }

  const templateNaming = typeof naming === "string"
    ? naming
    : naming.template;
  const attributeNaming = typeof naming === "string"
    ? naming
    : naming.attribute;
  const eventNaming = typeof naming === "string"
    ? naming
    : naming.event;

  if (templateNaming !== undefined) {
    rules["vue/component-name-in-template-casing"] = templateNaming === "off"
      ? 0
      : [
        2,
        templateNaming,
        { registeredComponentsOnly: false },
      ];
  }

  if (attributeNaming !== undefined) {
    rules["vue/attribute-hyphenation"] = attributeNaming === "off"
      ? 0
      : [
        2,
        toHyphenationOption(attributeNaming),
        { ignore: [] },
      ];
  }

  if (eventNaming !== undefined) {
    rules["vue/v-on-event-hyphenation"] = eventNaming === "off"
      ? 0
      : [
        2,
        toHyphenationOption(eventNaming),
        { autofix: true },
      ];
  }

  return rules;
}

/**
 * 模板层 `meta.type === "layout"` 的 19 条规则清单（15 条默认启用 + 4 条默认 `0`，`eslint-plugin-vue@10.12.1`）
 *
 * 由 `vueTemplate.stylistic: false` 统一写 `0`；升级上游插件后由单测分类守卫显式复核清单等值。
 */
const VUE_TEMPLATE_LAYOUT_RULE_IDS = [
  "vue/first-attribute-linebreak",
  "vue/html-closing-bracket-newline",
  "vue/html-closing-bracket-spacing",
  "vue/html-indent",
  "vue/html-quotes",
  "vue/html-self-closing",
  "vue/max-attributes-per-line",
  "vue/multiline-html-element-content-newline",
  "vue/mustache-interpolation-spacing",
  "vue/no-multi-spaces",
  "vue/no-spaces-around-equal-signs-in-attribute",
  "vue/singleline-html-element-content-newline",
  "vue/block-tag-newline",
  "vue/padding-line-between-blocks",
  "vue/comma-style",
  "vue/padding-line-between-tags",
  "vue/v-for-delimiter-style",
  "vue/max-len",
  "vue/no-extra-parens",
] as const;

/**
 * 把 `vueTemplate.stylistic` 编译为规则覆写
 *
 * 仅 `stylistic === false` 时产出覆写：19 条模板 layout 规则一律写 `0`（不带选项，包含原本已为 `0` 的 4 条，
 * 使结果不依赖默认表）；省略或 `true` 返回空表，保证默认装配逐条不变。
 * 合并位置在 `vue.overrides` 模板键与 `vueTemplate.overrides` 之前，保证用户显式覆盖可恢复单条规则。
 *
 * @param options vueTemplate 选项（布尔形式已归一化为空对象）
 * @returns 模板 layout 规则关闭表；`stylistic` 非 `false` 时为空表
 *
 * @example
 * ```ts
 * const rules = resolveVueTemplateStylisticShortcuts({ stylistic: false });
 * // 19 条模板 layout 规则均为 0
 * ```
 */
function resolveVueTemplateStylisticShortcuts (options: Partial<PawoverESLintVueTemplateOptions>): PawoverESLintRuleMap {
  const rules: PawoverESLintRuleMap = {};

  if (options.stylistic === false) {
    for (const ruleId of VUE_TEMPLATE_LAYOUT_RULE_IDS) {
      rules[ruleId] = 0;
    }
  }

  return rules;
}

/**
 * 合并规则组覆写（优先级：`overrides` > 快捷项 > 规则映射默认值）
 *
 * @param shortcutRules 快捷项编译结果
 * @param overrides 用户显式规则覆盖
 * @returns 合并后的规则表；两者皆为空时返回 `undefined`，保持不传快捷项时的装配结果不变
 */
function mergeGroupOverrides (shortcutRules: PawoverESLintRuleMap, overrides: PawoverESLintRuleMap | undefined): PawoverESLintRuleMap | undefined {
  const merged = {
    ...shortcutRules,
    ...overrides,
  };

  return Object.keys(merged).length > 0
    ? merged
    : undefined;
}

/**
 * 合并 `parserOptions.extraFileExtensions`
 *
 * 用户项保持原顺序在前，随后追加预设必需的扩展名并去重。用户值不是数组时原样返回，
 * 不在预设内做运行时裁剪；用户未提供且无必需扩展名时返回 `undefined`，避免写入空数组。
 *
 * @param provided 用户传入的 `parserOptions.extraFileExtensions` 字段值
 * @param required 预设必需的扩展名
 * @returns 去重合并后的扩展名数组；用户值不是数组时原样返回该值；用户未提供且无必需扩展名时返回 `undefined`
 */
function mergeExtraFileExtensions (provided: unknown, required: readonly string[]): unknown {
  if (provided === undefined) {
    return required.length > 0
      ? [...required]
      : undefined;
  }

  return Array.isArray(provided)
    ? ArrayUtil.merge(provided, required)
    : provided;
}

/**
 * 创建 ESLint flat config 预设
 *
 * 返回 composer（继承 Promise，可直接用于 `eslint.config.js` 的默认导出），也可链式调用
 * `append` / `prepend` / `override` / `renamePlugins` 等能力继续组合。
 *
 * 各规则组以具名配置层产出（如 `pawover/typescript/rules`、`pawover/vue/template-rules`），
 * 可配合 `override(name, config)` 精确调整；后置配置可以直接使用预设已注册的插件规则，
 * 若需注册自定义插件，在自己的配置层中挂载即可。
 *
 * @param options 预设选项；缺省时返回忽略层与常驻的 javascript parser 层，规则组均需显式开启
 * @param userConfigs 追加在预设之后的 flat config（单个对象、数组、composer 或 Promise）
 * @returns 可直接导出或继续链式组合的 flat config composer
 *
 * @example
 * ```ts
 * // TypeScript + React 项目，使用按组 overrides 覆盖规则
 * import { pawoverESLint } from "@pawover/kit-eslint-rules";
 *
 * export default pawoverESLint({
 *   javascript: true,
 *   typescript: {
 *     overrides: { "typescript/strict-void-return": [1, { allowReturnAny: true }] },
 *   },
 *   react: true,
 * });
 * ```
 *
 * @example
 * ```ts
 * // 追加自定义配置层
 * import { pawoverESLint } from "@pawover/kit-eslint-rules";
 *
 * export default pawoverESLint(
 *   { typescript: true },
 *   { rules: { "no-console": "error" } },
 * );
 * ```
 *
 * @example
 * ```ts
 * // 按层名称覆盖
 * import { pawoverESLint } from "@pawover/kit-eslint-rules";
 *
 * export default pawoverESLint({ typescript: true })
 *   .override("pawover/typescript/rules", {
 *     rules: { "typescript/consistent-type-definitions": ["error", "interface"] },
 *   });
 * ```
 */
export function pawoverESLint (
  options: PawoverESLintOptions = {},
  ...userConfigs: PawoverESLintUserConfig[]
): FlatConfigComposer<PawoverESLintConfigLayer, PawoverESLintConfigNames> {
  const {
    stylistic: enableStylistic = false,
    antfu: enableAntfu = false,
    import: enableImport = false,
    importSort: enableImportSort = false,
    react: enableReact = false,
  } = options;

  const enableJavascript = Boolean(options.javascript);
  const javascriptOptions = resolveOptions<PawoverESLintJavaScriptOptions>(options.javascript);
  const enableJavascriptRules = enableJavascript && (javascriptOptions.rules ?? true);
  const enableJavascriptParser = javascriptOptions.parser ?? true;
  const enableTypescript = Boolean(options.typescript);
  const typescriptOptions = resolveOptions<PawoverESLintTypeScriptOptions>(options.typescript);
  const enableTypescriptRules = typescriptOptions.rules ?? true;
  const stylisticOptions = resolveOptions<PawoverESLintStylisticOptions>(options.stylistic);
  const antfuOptions = resolveOptions<PawoverESLintRulesOverrideOptions>(options.antfu);
  const importOptions = resolveOptions<PawoverESLintRulesOverrideOptions>(options.import);
  const importSortOptions = resolveOptions<PawoverESLintRulesOverrideOptions>(options.importSort);
  const reactOptions = resolveOptions<PawoverESLintReactOptions>(options.react);
  const enableReactRules = reactOptions.rules ?? true;
  const reactCompilerPreset = resolveReactCompilerPreset(reactOptions.compiler);
  const vueOptions = resolveOptions<PawoverESLintVueOptions>(options.vue);
  const vueTemplateOptions = resolveOptions<PawoverESLintVueTemplateOptions>(options.vueTemplate);
  const enableVue = Boolean(options.vue);
  const enableVueRules = vueOptions.rules ?? true;
  const enableVueTemplateRules = vueTemplateOptions.rules ?? true;
  const enableVueTemplate = options.vueTemplate === undefined
    ? enableVue
    : Boolean(options.vueTemplate);
  const enableVueParser = (vueOptions.parser ?? true) && (enableVue || enableVueTemplate);

  const sourceFiles = enableVueParser
    ? [...GLOB_SOURCE, GLOB_VUE]
    : [...GLOB_SOURCE];
  // 启用 vue parser 时，vue-eslint-parser 会把 `.vue` 交给 TypeScript parser 解析 script 块，
  // 需显式放行该非标准扩展名，否则 project service 会报「extension is non-standard」。
  // 未启用 vue parser 时不触碰用户的 extraFileExtensions，原样透传。
  const extraFileExtensions = enableVueParser
    ? mergeExtraFileExtensions(typescriptOptions.parserOptions?.["extraFileExtensions"], [".vue"])
    : undefined;
  const typescriptParserOptions = {
    projectService: true,
    ...typescriptOptions.parserOptions,
    ...(extraFileExtensions === undefined
      ? {}
      : { extraFileExtensions }),
  };
  const filesTypeAware = typescriptOptions.filesTypeAware ?? [...GLOB_TYPESCRIPT];
  const reactTypeAwareFiles = ArrayUtil.merge(filesTypeAware, [GLOB_JSX]);

  const configs: PawoverESLintConfigLayer[] = [
    {
      name: LAYER_NAMES.ignores,
      ignores: [...GLOB_EXCLUDE],
    },
  ];

  if (enableJavascriptParser) {
    configs.push({
      name: LAYER_NAMES.javascript.parser,
      files: [...sourceFiles],
      languageOptions: {
        ecmaVersion: "latest",
        sourceType: "module",
        parserOptions: {
          ecmaFeatures: { jsx: true },
          ...javascriptOptions.parserOptions,
        },
      },
    });
  }

  if (enableJavascriptRules) {
    configs.push({
      name: LAYER_NAMES.javascript.rules,
      files: [...sourceFiles],
      rules: {
        ...javascript,
        ...javascriptOptions.overrides,
      },
    });
  }

  if (enableTypescript) {
    const typescriptRuleFiles = enableVueParser
      ? [...GLOB_TYPESCRIPT, GLOB_VUE]
      : [...GLOB_TYPESCRIPT];
    const typescriptParserFiles = enableReact
      ? [...typescriptRuleFiles, GLOB_JSX]
      : [...typescriptRuleFiles];

    configs.push({
      name: LAYER_NAMES.typescript.setup,
      plugins: { typescript: plugins.typescript },
    });
    configs.push({
      name: LAYER_NAMES.typescript.parser,
      files: [...typescriptParserFiles],
      languageOptions: {
        parser: plugins.typescriptParser,
        parserOptions: { ...typescriptParserOptions },
      },
    });
    if (enableTypescriptRules) {
      configs.push({
        name: LAYER_NAMES.typescript.rules,
        files: [...typescriptRuleFiles],
        rules: {
          ...typescript,
          ...typescriptOptions.overrides,
        },
      });
      if (typescriptOptions.overridesTypeAware) {
        configs.push({
          name: LAYER_NAMES.typescript.typeAware,
          files: [...filesTypeAware],
          rules: { ...typescriptOptions.overridesTypeAware },
        });
      }
    }
  }

  if (enableStylistic) {
    addGroup(configs, {
      setup: LAYER_NAMES.stylistic.setup,
      rules: LAYER_NAMES.stylistic.rules,
      plugin: "stylistic",
      pluginImpl: plugins.stylistic,
      ruleMap: stylistic,
      overrides: mergeGroupOverrides(resolveStylisticShortcuts(stylisticOptions), stylisticOptions.overrides),
      enableRules: stylisticOptions.rules,
      files: sourceFiles,
    });
  }

  if (enableAntfu) {
    addGroup(configs, {
      setup: LAYER_NAMES.antfu.setup,
      rules: LAYER_NAMES.antfu.rules,
      plugin: "antfu",
      pluginImpl: plugins.antfu,
      ruleMap: antfu,
      overrides: antfuOptions.overrides,
      enableRules: antfuOptions.rules,
      files: sourceFiles,
    });
  }

  if (enableImport) {
    addGroup(configs, {
      setup: LAYER_NAMES.import.setup,
      rules: LAYER_NAMES.import.rules,
      plugin: "import",
      pluginImpl: plugins.import,
      ruleMap: imports,
      overrides: importOptions.overrides,
      enableRules: importOptions.rules,
      files: sourceFiles,
    });
  }

  if (enableImportSort) {
    addGroup(configs, {
      setup: LAYER_NAMES.importSort.setup,
      rules: LAYER_NAMES.importSort.rules,
      plugin: "import-sort",
      pluginImpl: plugins["import-sort"],
      ruleMap: importSort,
      overrides: importSortOptions.overrides,
      enableRules: importSortOptions.rules,
      files: sourceFiles,
    });
  }

  if (enableReact) {
    const reactCompilerRules = reactCompilerPreset
      ? getReactCompilerRuleMap(reactCompilerPreset)
      : {
        off: {},
        on: getReactCompilerDisabledRuleMap(),
      };

    configs.push({
      name: LAYER_NAMES.react.setup,
      plugins: {
        "react": enableTypescript ? plugins.react : reactWithoutTypeChecked,
        "react-hooks": plugins.reactHooks,
      },
    });
    if (enableReactRules) {
      configs.push({
        name: LAYER_NAMES.react.rules,
        files: [...GLOB_SOURCE],
        rules: {
          ...reactBase,
          ...reactHooks,
          ...(enableTypescript
            ? {}
            : reactTypeCheckedOff),
          ...reactCompilerRules.off,
          ...reactCompilerRules.on,
          ...reactOptions.overrides,
        },
      });
      if (enableTypescript) {
        configs.push({
          name: LAYER_NAMES.react.typeAware,
          files: [...reactTypeAwareFiles],
          rules: {
            ...reactTypeCheckedRules,
            ...reactOptions.overridesTypeAware,
          },
        });
      }
    }
  }

  if (enableVueParser) {
    // script 与 template 规则共用一次插件注册与 parser 注入，避免两组同时启用时重复配置。
    configs.push({
      name: LAYER_NAMES.vue.setup,
      plugins: { vue: plugins.vue },
    });
    configs.push({
      name: LAYER_NAMES.vue.parser,
      files: [GLOB_VUE],
      // vue processor 负责消费 `vue/comment-directive` 的 `clear` 消息，
      // 缺失时每条 `clear` 都会作为错误暴露给用户。
      processor: "vue/vue",
      languageOptions: {
        parser: plugins.vueParser,
        parserOptions: enableTypescript
          ? { parser: plugins.typescriptParser, ...typescriptParserOptions }
          : {},
      },
    });

    const [templateOverrideEntries, scriptOverrideEntries] = ArrayUtil.fork(
      Object.entries(vueOptions.overrides ?? {}),
      ([ruleId]) => vueTemplateRuleIds.has(ruleId),
    );

    if (enableVue && enableVueRules && enableVueParser) {
      configs.push({
        name: LAYER_NAMES.vue.rules,
        files: [GLOB_VUE],
        rules: {
          ...vue,
          ...Object.fromEntries(scriptOverrideEntries),
        },
      });
    }

    if (enableVueTemplate && enableVueTemplateRules && enableVueParser) {
      configs.push({
        name: LAYER_NAMES.vue.templateRules,
        files: [GLOB_VUE],
        // 合并顺序（后者优先）：预设默认 → 命名设置 → 模板样式开关 → vue.overrides 模板键 → vueTemplate.overrides；
        // 命名设置只在 enableVue 时读取，vue: false + vueTemplate 单独启用时不生效。
        rules: {
          ...vueTemplate,
          ...(enableVue
            ? resolveVueNamingShortcuts(vueOptions)
            : {}),
          ...resolveVueTemplateStylisticShortcuts(vueTemplateOptions),
          ...Object.fromEntries(templateOverrideEntries),
          ...vueTemplateOptions.overrides,
        },
      });
    }
  }

  let result = composer<PawoverESLintConfigLayer, PawoverESLintConfigNames>(...configs);

  if (userConfigs.length > 0) {
    result = result.append(...userConfigs);
  }

  return result;
}
