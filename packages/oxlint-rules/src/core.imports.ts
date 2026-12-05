import type { PawoverOxlintRuleMap } from "./config.ts";

/**
 * `imports` 组原生规则预设
 *
 * 规则值在编写期参考 `@pawover/kit-eslint-rules` 的 `core.imports.ts`。
 */
export const importsRules: PawoverOxlintRuleMap = {
  "import/consistent-type-specifier-style": [2, "prefer-top-level"],
  "import/first": 2,
  "import/newline-after-import": [
    2,
    { count: 1 },
  ],
  "import/no-duplicates": 2,
  "import/no-mutable-exports": 2,
  "import/no-named-default": 2,
};
