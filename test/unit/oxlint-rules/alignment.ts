import type { PawoverOxlintRuleConfig } from "@pawover/kit-oxlint-rules";

/**
 * 抽样对齐记录
 *
 * 每组记录 1–3 条代表规则的 Oxlint 预设值，并对照 `@pawover/kit-eslint-rules` 的原始值；
 * 仅用于人工复核与回归抽样，不构成逐条映射表或漂移守卫。
 */
export interface AlignmentSample {
  /** Oxlint 原生规则 id */
  oxlint: string;
  /** eslint-rules 中的规则名 */
  eslint: string;
  /** 预设值，应与 eslint-rules 的规则值一致 */
  value: PawoverOxlintRuleConfig;
}

export const alignment: Record<string, AlignmentSample[]> = {
  javascript: [
    { oxlint: "eslint/no-debugger", eslint: "no-debugger", value: 2 },
    { oxlint: "eslint/eqeqeq", eslint: "eqeqeq", value: 2 },
  ],
  typescript: [
    {
      oxlint: "typescript/no-explicit-any",
      eslint: "typescript/no-explicit-any",
      value: [
        2,
        {
          fixToUnknown: true,
          ignoreRestArgs: true,
        },
      ],
    },
  ],
  stylistic: [],
  import: [
    { oxlint: "import/no-duplicates", eslint: "import/no-duplicates", value: 2 },
  ],
  vue: [
    { oxlint: "vue/no-arrow-functions-in-watch", eslint: "vue/no-arrow-functions-in-watch", value: 2 },
  ],
  react: [
    { oxlint: "react/no-danger", eslint: "react/dom-no-dangerously-set-innerhtml", value: 1 },
    { oxlint: "react/jsx-key", eslint: "react/no-missing-key", value: 2 },
    { oxlint: "react/no-array-index-key", eslint: "react/no-array-index-key", value: 1 },
  ],
};
