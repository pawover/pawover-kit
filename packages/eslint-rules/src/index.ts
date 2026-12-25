import { pawoverESLint } from "./config.ts";
import { GLOB_EXCLUDE } from "./globExclude.ts";
import { GLOB_JSX, GLOB_SOURCE, GLOB_TYPESCRIPT, GLOB_VUE } from "./globs.ts";

export type {
  PawoverESLintConfigLayer,
  PawoverESLintConfigNames,
  PawoverESLintJavaScriptOptions,
  PawoverESLintOptions,
  PawoverESLintReactOptions,
  PawoverESLintRuleMap,
  PawoverESLintRulesOverrideOptions,
  PawoverESLintStylisticOptions,
  PawoverESLintStylisticQuotes,
  PawoverESLintTypeScriptOptions,
  PawoverESLintUserConfig,
  PawoverESLintVueNamingCasing,
  PawoverESLintVueNamingOptions,
  PawoverESLintVueOptions,
  PawoverESLintVueTemplateOptions
} from "./config.ts";
export type { PawoverESLintReactCompilerPreset } from "./reactCompiler.ts";

/**
 * 规则严重级别（数字形式）
 *
 * ESLint 规则严重级别的数字表示：`0` 关闭、`1` 警告、`2` 错误。
 *
 * @example
 * ```ts
 * import type { PawoverESLintSeverityLevel } from "@pawover/kit-eslint-rules";
 *
 * const level: PawoverESLintSeverityLevel = 2; // error
 * ```
 */
export type PawoverESLintSeverityLevel = 0 | 1 | 2;

/**
 * 规则严重级别（名称形式）
 *
 * ESLint 规则严重级别的名称表示：`"off"` 关闭、`"warn"` 警告、`"error"` 错误。
 *
 * @example
 * ```ts
 * import type { PawoverESLintSeverityName } from "@pawover/kit-eslint-rules";
 *
 * const name: PawoverESLintSeverityName = "error";
 * ```
 */
export type PawoverESLintSeverityName = "off" | "warn" | "error";

/**
 * 规则严重级别
 *
 * 数字与名称两种形式均可，等价于 ESLint 原生 `Linter.RuleLevel`。
 *
 * @example
 * ```ts
 * import type { PawoverESLintSeverity } from "@pawover/kit-eslint-rules";
 *
 * const a: PawoverESLintSeverity = 1;
 * const b: PawoverESLintSeverity = "off";
 * ```
 */
export type PawoverESLintSeverity = PawoverESLintSeverityName | PawoverESLintSeverityLevel;

/**
 * 规则配置
 *
 * 支持纯严重级别，或 `[严重级别, ...规则选项]` 的元组形式，规则选项按 ESLint 规则声明顺序传入。
 *
 * @template RuleOptions 规则选项参数元组
 *
 * @example
 * ```ts
 * import type { PawoverESLintRuleConfig } from "@pawover/kit-eslint-rules";
 *
 * const a: PawoverESLintRuleConfig = "error";
 * const b: PawoverESLintRuleConfig<[boolean]> = [2, true];
 * ```
 */
export type PawoverESLintRuleConfig<RuleOptions extends unknown[] = unknown[]> =
  | PawoverESLintSeverity
  | [PawoverESLintSeverity, ...Partial<RuleOptions>];

export { pawoverESLint };

export { GLOB_EXCLUDE, GLOB_JSX, GLOB_SOURCE, GLOB_TYPESCRIPT, GLOB_VUE };
