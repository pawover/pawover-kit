import type { PawoverOxlintRuleMap } from "./config.ts";

/**
 * `promise` 组原生规则表（oxlint 1.96.0）
 *
 * 覆盖 `promise` 插件全部 16 条规则，按 category 分段；correctness 写 `2`，其余写 `0`。
 */
export const promiseRules: PawoverOxlintRuleMap = {
  // Correctness
  /**
   * @desc 禁止在 Promise 的 then 或 catch 中调用回调函数
   * @descEN Disallows calling a callback function (cb()) inside a Promise.prototype.then() or Promise.prototype.catch().
   * @see https://oxc.rs/docs/guide/usage/linter/rules/promise/no-callback-in-promise
   */
  "promise/no-callback-in-promise": 2,
  /**
   * @desc 禁止对 Promise 静态方法使用 new
   * @descEN Disallows calling new on static Promise methods.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/promise/no-new-statics
   */
  "promise/no-new-statics": 2,
  /**
   * @desc 要求向 Promise 函数传入正确数量的参数
   * @descEN Enforces the proper number of arguments are passed to Promise functions.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/promise/valid-params
   */
  "promise/valid-params": 2,
  // Suspicious
  /**
   * @desc 要求每个 then() 内返回值以构建可读的 Promise 链
   * @descEN Require returning inside each then() to create readable and reusable Promise chains. We also allow someone to throw inside a then() which is essentially the same as return Promise.reject().
   * @see https://oxc.rs/docs/guide/usage/linter/rules/promise/always-return
   */
  "promise/always-return": 0,
  /**
   * @desc 警告 Promise 执行器函数中会多次 resolve 的路径
   * @descEN This rule warns of paths that resolve multiple times in executor functions of Promise constructors.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/promise/no-multiple-resolved
   */
  "promise/no-multiple-resolved": 0,
  /**
   * @desc 禁止在 error-first 回调函数中使用 Promise
   * @descEN Disallows the use of Promises within error-first callback functions.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/promise/no-promise-in-callback
   */
  "promise/no-promise-in-callback": 0,
  // Restriction
  /**
   * @desc 要求每个 then() 之后跟随 catch()，从函数返回的 Promise 除外
   * @descEN Ensure that each time a then() is applied to a promise, a catch() must be applied as well. Exceptions are made for promises returned from a function.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/promise/catch-or-return
   */
  "promise/catch-or-return": 0,
  /**
   * @desc 禁止使用非标准的 Promise 静态方法
   * @descEN Disallow use of non-standard Promise static methods.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/promise/spec-only
   */
  "promise/spec-only": 0,
  // Style
  /**
   * @desc 禁止用 new Promise() 创建 Promise
   * @descEN Disallow creating promises with new Promise().
   * @see https://oxc.rs/docs/guide/usage/linter/rules/promise/avoid-new
   */
  "promise/avoid-new": 0,
  /**
   * @desc 禁止嵌套的 then() 或 catch()
   * @descEN Disallow nested then() or catch() statements.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/promise/no-nesting
   */
  "promise/no-nesting": 0,
  /**
   * @desc 禁止用 Promise.resolve 或 Promise.reject 包裹返回值
   * @descEN Prevents unnecessary wrapping of return values in promises with either Promise.resolve or Promise.reject.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/promise/no-return-wrap
   */
  "promise/no-return-wrap": 0,
  /**
   * @desc 要求 Promise 构造函数参数使用标准名称
   * @descEN Enforce standard parameter names for Promise constructors.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/promise/param-names
   */
  "promise/param-names": 0,
  /**
   * @desc 鼓励使用 async/await 替代传统回调处理异步
   * @descEN The rule encourages the use of async/await for handling asynchronous code instead of traditional callback functions. async/await, introduced in ES2017, provides a clearer and more concise syntax for writing asynchronous code, making it easier to read and maintain.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/promise/prefer-await-to-callbacks
   */
  "promise/prefer-await-to-callbacks": 0,
  /**
   * @desc 读取 Promise 值时优先使用 await 而非 then、catch、finally
   * @descEN Prefer await to then()/catch()/finally() for reading Promise values.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/promise/prefer-await-to-then
   */
  "promise/prefer-await-to-then": 0,
  /**
   * @desc 优先使用 catch 而非 then(a, b) 或 then(null, b)
   * @descEN Prefer catch to then(a, b) and then(null, b). This rule disallows the passing of an argument into the second parameter of then calls for handling promise errors.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/promise/prefer-catch
   */
  "promise/prefer-catch": 0,
  // Nursery
  /**
   * @desc 禁止在 Promise 的 finally() 回调中 return
   * @descEN Disallow return statements in a finally() callback of a promise.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/promise/no-return-in-finally
   */
  "promise/no-return-in-finally": 0,
};
