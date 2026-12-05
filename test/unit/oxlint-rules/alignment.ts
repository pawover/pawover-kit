import type { PawoverOxlintRuleConfig } from "@pawover/kit-oxlint-rules";

/**
 * 抽样对齐记录
 *
 * 每组记录 1–2 条代表规则的 Oxlint 预设值，并对照 `@pawover/kit-eslint-rules` 的原始值；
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
      eslint: "ts/no-explicit-any",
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
  imports: [
    { oxlint: "import/no-duplicates", eslint: "imports/no-duplicates", value: 2 },
  ],
  vue: [
    { oxlint: "vue/no-arrow-functions-in-watch", eslint: "vue/no-arrow-functions-in-watch", value: 2 },
  ],
};
