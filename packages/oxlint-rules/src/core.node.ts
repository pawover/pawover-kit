import type { PawoverOxlintRuleMap } from "./config.ts";

/**
 * `node` 组原生规则表（oxlint 1.96.0）
 *
 * 覆盖 `node` 插件全部 11 条规则，按 category 分段；correctness 写 `2`，其余写 `0`。
 */
export const nodeRules: PawoverOxlintRuleMap = {
  // Suspicious
  /**
   * @desc 禁止给 exports 赋值
   * @descEN Disallows assignment to exports.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/node/no-exports-assign
   */
  "node/no-exports-assign": 0,
  // Restriction
  /**
   * @desc 要求 Node.js 回调模式中处理错误
   * @descEN This rule expects that when you're using the callback pattern in Node.js you'll handle the error.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/node/handle-callback-err
   */
  "node/handle-callback-err": 0,
  /**
   * @desc 警告对 require 使用 new
   * @descEN Warn about calling new on require.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/node/no-new-require
   */
  "node/no-new-require": 0,
  /**
   * @desc 禁止用字符串拼接 __dirname 与 __filename
   * @descEN Disallows string concatenation with __dirname and __filename.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/node/no-path-concat
   */
  "node/no-path-concat": 0,
  /**
   * @desc 禁止使用 process.env
   * @descEN Disallows use of process.env.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/node/no-process-env
   */
  "node/no-process-env": 0,
  /**
   * @desc 禁止在函数外使用顶层 await，含 for await...of 与 await using
   * @descEN Disallows the use of top-level await, including for await...of loops and await using declarations that are not nested inside a function.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/node/no-top-level-await
   */
  "node/no-top-level-await": 0,
  // Style
  /**
   * @desc 要求回调之后写 return 语句
   * @descEN Require return statements after callbacks.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/node/callback-return
   */
  "node/callback-return": 0,
  /**
   * @desc 要求统一使用 module.exports 或 exports
   * @descEN Enforce either module.exports or exports.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/node/exports-style
   */
  "node/exports-style": 0,
  /**
   * @desc 要求 require() 调用位于模块顶层
   * @descEN Require require() calls to be placed at top-level module scope.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/node/global-require
   */
  "node/global-require": 0,
  /**
   * @desc 禁止 require 调用与普通变量声明混用
   * @descEN Disallows require calls to be mixed with regular variable declarations.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/node/no-mixed-requires
   */
  "node/no-mixed-requires": 0,
  /**
   * @desc 禁止在 Node.js 代码中调用同步方法
   * @descEN Disallows synchronous methods from being called in Node.js code.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/node/no-sync
   */
  "node/no-sync": 0,
};
