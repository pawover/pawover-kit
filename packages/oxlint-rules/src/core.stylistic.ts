import type { PawoverOxlintRuleMap } from "./config.ts";

/**
 * `stylistic` 组原生规则预设
 *
 * Oxlint 没有 stylistic 插件；`eslint-rules` 的启用项无原生对应，见 `unsupported.ts`。
 * 组开关保留是为了与 `@pawover/kit-eslint-rules` 的参数形状对齐，用户可通过 `overrides` 添加原生风格规则。
 */
export const stylisticRules: PawoverOxlintRuleMap = {};
