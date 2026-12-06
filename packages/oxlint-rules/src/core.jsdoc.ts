import type { PawoverOxlintRuleMap } from "./config.ts";

/**
 * `jsdoc` 组原生规则表（oxlint 1.96.0）
 *
 * 覆盖 `jsdoc` 插件全部 24 条规则，按 category 分段；correctness 写 `2`，其余写 `0`。
 */
export const jsdocRules: PawoverOxlintRuleMap = {
  // Correctness
  /**
   * @desc 禁止同一 JSDoc 块内属性名重复，并要求嵌套属性有已定义的根
   * @descEN Ensures that property names in JSDoc are not duplicated on the same block and that nested properties have defined roots.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsdoc/check-property-names
   */
  "jsdoc/check-property-names": 2,
  /**
   * @desc 报告无效的块标签名，以及在使用类型检查时多余的标签
   * @descEN Reports invalid block tag names. Additionally checks for tag names that are redundant when using a type checker such as TypeScript.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsdoc/check-tag-names
   */
  "jsdoc/check-tag-names": 2,
  /**
   * @desc 报告非构造函数使用 @implements 的问题
   * @descEN Reports an issue with any non-constructor function using @implements.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsdoc/implements-on-classes
   */
  "jsdoc/implements-on-classes": 2,
  /**
   * @desc 报告 @param 或 @default 中的默认值写法，并可报告方括号可选参数
   * @descEN This rule reports defaults being used on the relevant portion of @param or @default. It also optionally reports the presence of the square-bracketed optional arguments at all.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsdoc/no-defaults
   */
  "jsdoc/no-defaults": 2,
  /**
   * @desc 要求 @typedef 与 @namespace 的普通对象类型声明 @property
   * @descEN Requires that all @typedef and @namespace tags have @property tags when their type is a plain object, Object, or PlainObject.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsdoc/require-property
   */
  "jsdoc/require-property": 2,
  /**
   * @desc 要求 @property 标签带有描述
   * @descEN Requires that all @property tags have descriptions.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsdoc/require-property-description
   */
  "jsdoc/require-property-description": 2,
  /**
   * @desc 要求 @property 标签带有名称
   * @descEN Requires that all @property tags have names.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsdoc/require-property-name
   */
  "jsdoc/require-property-name": 2,
  /**
   * @desc 要求每个 @property 标签带有花括号类型
   * @descEN Requires that each @property tag has a type value (within curly brackets).
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsdoc/require-property-type
   */
  "jsdoc/require-property-type": 2,
  /**
   * @desc 要求记录 yield，并禁止重复的 @yields 标签
   * @descEN Requires that yields are documented. Will also report if multiple @yields tags are present.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsdoc/require-yields
   */
  "jsdoc/require-yields": 2,
  // Pedantic
  /**
   * @desc 要求所有函数参数都有 @param 文档
   * @descEN Requires that all function parameters are documented with JSDoc @param tags.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsdoc/require-param
   */
  "jsdoc/require-param": 0,
  /**
   * @desc 要求每个 @param 标签带有描述
   * @descEN Requires that each @param tag has a description value.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsdoc/require-param-description
   */
  "jsdoc/require-param-description": 0,
  /**
   * @desc 要求所有 @param 标签带有名称
   * @descEN Requires that all @param tags have names.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsdoc/require-param-name
   */
  "jsdoc/require-param-name": 0,
  /**
   * @desc 要求每个 @param 标签带有花括号类型
   * @descEN Requires that each @param tag has a type value (within curly brackets).
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsdoc/require-param-type
   */
  "jsdoc/require-param-type": 0,
  /**
   * @desc 要求记录 return 语句，并禁止重复的 @returns 标签
   * @descEN Requires that return statements are documented. Will also report if multiple @returns tags are present.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsdoc/require-returns
   */
  "jsdoc/require-returns": 0,
  /**
   * @desc 要求 @returns 标签带有描述
   * @descEN Requires that the @returns tag has a description value. The error will not be reported if the return value is void or undefined or if it is Promise<void> or Promise<undefined>.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsdoc/require-returns-description
   */
  "jsdoc/require-returns-description": 0,
  /**
   * @desc 要求 @returns 标签带有花括号类型
   * @descEN Requires that the @returns tag has a type value (in curly brackets).
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsdoc/require-returns-type
   */
  "jsdoc/require-returns-type": 0,
  /**
   * @desc 要求 @throws 标签带类型
   * @descEN Requires a type on the @throws tag.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsdoc/require-throws-type
   */
  "jsdoc/require-throws-type": 0,
  /**
   * @desc 要求 @yields 标签带类型
   * @descEN Requires a type on the @yields tag.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsdoc/require-yields-type
   */
  "jsdoc/require-yields-type": 0,
  // Restriction
  /**
   * @desc 检查 @access 标签使用允许的取值
   * @descEN Checks that @access tags use one of the following values:
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsdoc/check-access
   */
  "jsdoc/check-access": 0,
  /**
   * @desc 要求指定标签不包含任何内容
   * @descEN Expects the following tags to be empty of any content:
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsdoc/empty-tags
   */
  "jsdoc/empty-tags": 0,
  // Style
  /**
   * @desc 报告仅含空白的 JSDoc 块并可移除
   * @descEN Reports and optionally removes blocks with whitespace only.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsdoc/no-blank-blocks
   */
  "jsdoc/no-blank-blocks": 0,
  /**
   * @desc 要求 @template 标签带有描述
   * @descEN Requires a description for @template tags.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsdoc/require-template-description
   */
  "jsdoc/require-template-description": 0,
  /**
   * @desc 要求 @throws 标签带有描述
   * @descEN Requires a description for @throws tags.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsdoc/require-throws-description
   */
  "jsdoc/require-throws-description": 0,
  /**
   * @desc 要求 @yields 标签带有描述
   * @descEN Requires a description for @yields tags.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/jsdoc/require-yields-description
   */
  "jsdoc/require-yields-description": 0,
};
