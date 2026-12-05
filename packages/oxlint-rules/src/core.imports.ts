import type { PawoverOxlintRuleMap } from "./config.ts";

/**
 * `imports` 组原生规则预设
 *
 * 规则值在编写期参考 `@pawover/kit-eslint-rules` 的 `core.imports.ts`。
 */
export const importsRules: PawoverOxlintRuleMap = {
  /**
   * @desc 强制类型导入的标记风格保持一致（顶级或内联）
   * @descEN Enforce consistent style for type-only import specifiers (top-level vs inline)
   * @see https://oxc.rs/docs/guide/usage/linter/rules/import/consistent-type-specifier-style
   */
  "import/consistent-type-specifier-style": [2, "prefer-top-level"],
  /**
   * @desc 确保所有 import 语句在文件顶部
   * @descEN Ensure all imports are at the top of the file
   * @see https://oxc.rs/docs/guide/usage/linter/rules/import/first
   */
  "import/first": 2,
  /**
   * @desc 强制在最后一个 import 或 require 语句后留有空行
   * @descEN Enforce one or more empty lines after the last top-level import or require
   * @see https://oxc.rs/docs/guide/usage/linter/rules/import/newline-after-import
   */
  "import/newline-after-import": [
    2,
    { count: 1 },
  ],
  /**
   * @desc 禁止重复导入同一模块
   * @descEN Disallow duplicate imports from the same module
   * @see https://oxc.rs/docs/guide/usage/linter/rules/import/no-duplicates
   */
  "import/no-duplicates": 2,
  /**
   * @desc 禁止使用 var 或 let 导出可变绑定
   * @descEN Forbid mutable exports using `var` or `let`
   * @see https://oxc.rs/docs/guide/usage/linter/rules/import/no-mutable-exports
   */
  "import/no-mutable-exports": 2,
  /**
   * @desc 禁止将默认导入作为具名导入使用
   * @descEN Disallow named import of default exports
   * @see https://oxc.rs/docs/guide/usage/linter/rules/import/no-named-default
   */
  "import/no-named-default": 2,
};
