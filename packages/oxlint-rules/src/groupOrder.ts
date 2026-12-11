/**
 * 规则组标识
 *
 * `javascript` 聚合 `eslint` 与 `oxc`，其余组与 Oxlint 插件一一对应。
 *
 * @example
 * ```ts
 * const group: PawoverOxlintRuleGroup = "jsxA11y";
 * ```
 */
export type PawoverOxlintRuleGroup =
  | "javascript"
  | "typescript"
  | "import"
  | "react"
  | "vue"
  | "jest"
  | "vitest"
  | "unicorn"
  | "jsxA11y"
  | "jsdoc"
  | "nextjs"
  | "node"
  | "promise"
  | "reactPerf";

export const GROUP_ORDER: readonly PawoverOxlintRuleGroup[] = [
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
];
