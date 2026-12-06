import type { PawoverOxlintRuleMap } from "./config.ts";

/**
 * `unicorn` 组原生规则表（oxlint 1.96.0）
 *
 * 覆盖 `unicorn` 插件全部 138 条规则，按 category 分段；correctness 写 `2`，其余写 `0`。
 */
export const unicornRules: PawoverOxlintRuleMap = {
  // Correctness
  /**
   * @desc 禁止在 Promise 方法的参数中使用 await
   * @descEN Disallow using await in Promise method parameters.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-await-in-promise-methods
   */
  "unicorn/no-await-in-promise-methods": 2,
  /**
   * @desc 禁止不含有效代码的文件
   * @descEN Disallows files that do not contain any meaningful code.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-empty-file
   */
  "unicorn/no-empty-file": 2,
  /**
   * @desc 禁止 fetch 与 new Request 传入无效选项，如 GET、HEAD 请求携带 body
   * @descEN Disallow invalid options in fetch() and new Request(). Specifically, this rule ensures that a body is not provided when the method is GET or HEAD, as it will result in a TypeError.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-invalid-fetch-options
   */
  "unicorn/no-invalid-fetch-options": 2,
  /**
   * @desc 禁止把非函数值传给 removeEventListener
   * @descEN It warns when you use a non-function value as the second argument of removeEventListener.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-invalid-remove-event-listener
   */
  "unicorn/no-invalid-remove-event-listener": 2,
  /**
   * @desc 禁止使用 new Array()
   * @descEN Disallow new Array().
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-new-array
   */
  "unicorn/no-new-array": 2,
  /**
   * @desc 禁止向 Promise 方法传入单元素数组
   * @descEN Disallow passing single-element arrays to Promise methods.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-single-promise-in-promise-methods
   */
  "unicorn/no-single-promise-in-promise-methods": 2,
  /**
   * @desc 禁止定义 then 属性
   * @descEN Disallow defining a then property.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-thenable
   */
  "unicorn/no-thenable": 2,
  /**
   * @desc 禁止 await 非 Promise 值
   * @descEN Disallow awaiting on non-promise values.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-unnecessary-await
   */
  "unicorn/no-unnecessary-await": 2,
  /**
   * @desc 禁止对象展开时使用无效的兜底值
   * @descEN Disallow useless fallback when spreading in object literals.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-useless-fallback-in-spread
   */
  "unicorn/no-useless-fallback-in-spread": 2,
  /**
   * @desc 检查逻辑表达式或 for...of 前多余的数组长度判断
   * @descEN It checks for an unnecessary array length check in a logical expression or before a for...of loop.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-useless-length-check
   */
  "unicorn/no-useless-length-check": 2,
  /**
   * @desc 禁止下列场景中多余的展开语法
   * @descEN Disallows using spread syntax in unnecessary cases.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-useless-spread
   */
  "unicorn/no-useless-spread": 2,
  /**
   * @desc Set 转为数组时优先使用 Set#size 而非 Set#length
   * @descEN Prefer Set#size over Set#length when the Set is converted to an array.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-set-size
   */
  "unicorn/prefer-set-size": 2,
  /**
   * @desc 优先使用 String#startsWith() 与 String#endsWith() 而非 /^foo/ 或 /foo$/ 正则
   * @descEN Prefer String#startsWith() and String#endsWith() over using a regex with /^foo/ or /foo$/.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-string-starts-ends-with
   */
  "unicorn/prefer-string-starts-ends-with": 2,
  // Suspicious
  /**
   * @desc 禁止定义未捕获外层任何变量的函数
   * @descEN Disallow functions that are declared in a scope which does not capture any variables from the outer scope.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/consistent-function-scoping
   */
  "unicorn/consistent-function-scoping": 0,
  /**
   * @desc 禁止 getter 与 setter 中递归访问 this
   * @descEN Disallow recursive access to this within getters and setters.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-accessor-recursion
   */
  "unicorn/no-accessor-recursion": 0,
  /**
   * @desc 禁止用引用类型值填充 Array#fill()
   * @descEN Disallows using reference values as Array#fill() values.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-array-fill-with-reference-type
   */
  "unicorn/no-array-fill-with-reference-type": 0,
  /**
   * @desc 优先使用 Array#toReversed() 而非 Array#reverse()
   * @descEN Prefer using Array#toReversed() over Array#reverse().
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-array-reverse
   */
  "unicorn/no-array-reverse": 0,
  /**
   * @desc 优先使用 Array#toSorted() 而非 Array#sort()
   * @descEN Prefer using Array#toSorted() over Array#sort().
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-array-sort
   */
  "unicorn/no-array-sort": 0,
  /**
   * @desc 禁止 Array#with() 的易混淆用法
   * @descEN Disallows confusing uses of Array#with().
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-confusing-array-with
   */
  "unicorn/no-confusing-array-with": 0,
  /**
   * @desc 禁止对 ECMAScript 内置构造函数使用 instanceof
   * @descEN Disallows the use of instanceof with ECMAScript built-in constructors because it can fail for values created in another realm.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-instanceof-builtins
   */
  "unicorn/no-instanceof-builtins": 0,
  /**
   * @desc 禁止错误构造函数中多余的 Error.captureStackTrace()
   * @descEN Disallows unnecessary Error.captureStackTrace(…) in error constructors.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-useless-error-capture-stack-trace
   */
  "unicorn/no-useless-error-capture-stack-trace": 0,
  /**
   * @desc 要求使用 addEventListener 与 removeEventListener 而非 on 属性
   * @descEN Enforces the use of .addEventListener() and .removeEventListener() over their on-function counterparts.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-add-event-listener
   */
  "unicorn/prefer-add-event-listener": 0,
  /**
   * @desc 要求 import 与 export 语句的说明符列表非空
   * @descEN Enforce a non-empty specifier list in import and export statements.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/require-module-specifiers
   */
  "unicorn/require-module-specifiers": 0,
  /**
   * @desc 要求 window.postMessage() 传入 targetOrigin
   * @descEN Enforce using the targetOrigin argument with window.postMessage().
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/require-post-message-target-origin
   */
  "unicorn/require-post-message-target-origin": 0,
  // Perf
  /**
   * @desc 鼓励使用 Array#find 与 findLast 而非 filter() 后取首尾元素
   * @descEN Encourages using Array.prototype.find and Array.prototype.findLast instead of taking the first or last matching element from filter(...).
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-array-find
   */
  "unicorn/prefer-array-find": 0,
  /**
   * @desc 优先使用 .flatMap() 而非 .map().flat() 或 .filter().flatMap()
   * @descEN Prefers a single .flatMap() over .map().flat() or .filter().flatMap().
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-array-flat-map
   */
  "unicorn/prefer-array-flat-map": 0,
  /**
   * @desc 检查存在性时优先使用 Set#has() 而非 Array#includes()
   * @descEN Prefer Set#has() over Array#includes() when checking for existence or non-existence.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-set-has
   */
  "unicorn/prefer-set-has": 0,
  // Pedantic
  /**
   * @desc 要求 assert 模块的使用方式一致
   * @descEN Enforces consistent usage of the assert module.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/consistent-assert
   */
  "unicorn/consistent-assert": 0,
  /**
   * @desc 数组展开三元表达式时要求两个分支使用一致的空值类型
   * @descEN When spreading a ternary in an array, we can use both [] and '' as fallbacks, but it's better to have consistent types in both branches.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/consistent-empty-array-spread
   */
  "unicorn/consistent-empty-array-spread": 0,
  /**
   * @desc 要求转义序列使用大写字符
   * @descEN Enforces defining escape sequence values with uppercase characters rather than lowercase ones. This promotes readability by making the escaped value more distinguishable from the identifier.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/escape-case
   */
  "unicorn/escape-case": 0,
  /**
   * @desc 要求显式比较值的 length 或 size 属性
   * @descEN Enforce explicitly comparing the length or size property of a value.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/explicit-length-check
   */
  "unicorn/explicit-length-check": 0,
  /**
   * @desc 要求对指定内置构造函数使用 new
   * @descEN Enforces the use of new for the following builtins: Object, Array, ArrayBuffer, BigInt64Array, BigUint64Array, DataView, Date, Error, Float16Array, Float32Array, Float64Array, Function, Int8Array, Int16Array, Int32Array, Map, WeakMap, Set, WeakSet, Promise, RegExp, Uint8Array, Uint16Array, Uint32Array, Uint8ClampedArray, SharedArrayBuffer, Proxy, WeakRef, FinalizationRegistry.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/new-for-builtins
   */
  "unicorn/new-for-builtins": 0,
  /**
   * @desc 禁止直接将函数引用传给迭代方法
   * @descEN Prevents passing a function reference directly to iterator methods.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-array-callback-reference
   */
  "unicorn/no-array-callback-reference": 0,
  /**
   * @desc 要求使用 Unicode 转义而非十六进制转义
   * @descEN Enforces a convention of using Unicode escapes instead of hexadecimal escapes for consistency and clarity.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-hex-escape
   */
  "unicorn/no-hex-escape": 0,
  /**
   * @desc 禁止初始化后立即修改变量
   * @descEN Disallows mutating a variable immediately after initialization.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-immediate-mutation
   */
  "unicorn/no-immediate-mutation": 0,
  /**
   * @desc 要求使用 Array.isArray() 而非 instanceof Array
   * @descEN Require Array.isArray() instead of instanceof Array.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-instanceof-array
   */
  "unicorn/no-instanceof-array": 0,
  /**
   * @desc 禁止 if 块中只嵌套一个无 else 的 if
   * @descEN Disallow if statements as the only statement in if blocks without else.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-lonely-if
   */
  "unicorn/no-lonely-if": 0,
  /**
   * @desc 禁止使用否定条件
   * @descEN Disallow negated conditions.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-negated-condition
   */
  "unicorn/no-negated-condition": 0,
  /**
   * @desc 禁止在相等或不等比较左侧使用否定表达式
   * @descEN Disallow negated expressions on the left of (in)equality checks.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-negation-in-equality-check
   */
  "unicorn/no-negation-in-equality-check": 0,
  /**
   * @desc 禁止使用已废弃的 new Buffer()
   * @descEN Disallows the deprecated new Buffer() constructor.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-new-buffer
   */
  "unicorn/no-new-buffer": 0,
  /**
   * @desc 禁止用对象字面量作为参数默认值
   * @descEN Disallow the use of an object literal as a default value for a parameter.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-object-as-default-parameter
   */
  "unicorn/no-object-as-default-parameter": 0,
  /**
   * @desc 禁止只含静态成员的类声明
   * @descEN Disallow class declarations that exclusively contain static members.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-static-only-class
   */
  "unicorn/no-static-only-class": 0,
  /**
   * @desc 禁止把 this 赋给变量
   * @descEN Disallow assigning this to a variable.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-this-assignment
   */
  "unicorn/no-this-assignment": 0,
  /**
   * @desc 禁止用 typeof 与 undefined 比较
   * @descEN Disallow typeof comparisons with undefined.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-typeof-undefined
   */
  "unicorn/no-typeof-undefined": 0,
  /**
   * @desc 禁止向 Array#flat 传入 1
   * @descEN Disallows passing 1 to Array.prototype.flat.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-unnecessary-array-flat-depth
   */
  "unicorn/no-unnecessary-array-flat-depth": 0,
  /**
   * @desc 禁止向 splice 或 toSpliced 传入 .length 或 Infinity 作为计数参数
   * @descEN Disallows passing .length or Infinity as the deleteCount or skipCount argument of Array#splice() or Array#toSpliced().
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-unnecessary-array-splice-count
   */
  "unicorn/no-unnecessary-array-splice-count": 0,
  /**
   * @desc 禁止向 slice() 传入不改变结果的第二个参数
   * @descEN Disallows unnecessarily passing a second argument to slice(...), for cases where it would not change the result.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-unnecessary-slice-end
   */
  "unicorn/no-unnecessary-slice-end": 0,
  /**
   * @desc 禁止函数体带括号的箭头函数 IIFE
   * @descEN This rule disallows IIFEs with a parenthesized arrow function body.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-unreadable-iife
   */
  "unicorn/no-unreadable-iife": 0,
  /**
   * @desc 禁止在 async 函数或 Promise 回调中返回被 Promise.resolve 或 reject 包裹的值
   * @descEN Disallows returning values wrapped in Promise.resolve or Promise.reject in an async function or a Promise#then/catch/finally callback.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-useless-promise-resolve-reject
   */
  "unicorn/no-useless-promise-resolve-reject": 0,
  /**
   * @desc 禁止 switch 中多余的 default 分支
   * @descEN Disallows useless default cases in switch statements.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-useless-switch-case
   */
  "unicorn/no-useless-switch-case": 0,
  /**
   * @desc 禁止在无意义处使用 undefined
   * @descEN Prevents usage of undefined in cases where it would be useless.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-useless-undefined
   */
  "unicorn/no-useless-undefined": 0,
  /**
   * @desc 优先使用 Array#flat() 而非传统的数组拍平写法
   * @descEN Prefers Array#flat() over legacy techniques to flatten arrays.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-array-flat
   */
  "unicorn/prefer-array-flat": 0,
  /**
   * @desc 优先使用 Array#some() 而非 find、findIndex 或 filter 后做长度判断
   * @descEN Prefers using Array#some() over Array#find(), Array#findLast() with comparing to undefined, or Array#findIndex(), Array#findLastIndex() and a non-zero length check on the result of Array#filter()
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-array-some
   */
  "unicorn/prefer-array-some": 0,
  /**
   * @desc 优先使用 Array#at() 与 String#at() 做索引访问
   * @descEN Prefer the Array#at() and String#at() methods for index access.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-at
   */
  "unicorn/prefer-at": 0,
  /**
   * @desc 推荐使用 Blob#text() 与 Blob#arrayBuffer() 而非 FileReader 方法
   * @descEN Recommends using Blob#text() and Blob#arrayBuffer() over FileReader#readAsText() and FileReader#readAsArrayBuffer().
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-blob-reading-methods
   */
  "unicorn/prefer-blob-reading-methods": 0,
  /**
   * @desc 优先使用 String#codePointAt 与 String.fromCodePoint 而非 charCode 版本
   * @descEN Prefer usage of String#codePointAt over String#charCodeAt. Prefer usage of String.fromCodePoint over String.fromCharCode.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-code-point
   */
  "unicorn/prefer-code-point": 0,
  /**
   * @desc 优先使用 Date.now() 而非 new Date().getTime() 或 valueOf()
   * @descEN Prefers use of Date.now() over new Date().getTime() or new Date().valueOf().
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-date-now
   */
  "unicorn/prefer-date-now": 0,
  /**
   * @desc DOM 节点操作优先使用 append() 而非 appendChild()
   * @descEN Enforces the use of, for example, document.body.append(div); over document.body.appendChild(div); for DOM nodes.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-dom-node-append
   */
  "unicorn/prefer-dom-node-append": 0,
  /**
   * @desc 优先使用 DOM 元素的 dataset 而非 getAttribute、setAttribute 等方法
   * @descEN Use .dataset on DOM elements over getAttribute(…), .setAttribute(…), .removeAttribute(…) and .hasAttribute(…).
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-dom-node-dataset
   */
  "unicorn/prefer-dom-node-dataset": 0,
  /**
   * @desc 优先使用 child.remove() 而非 parentNode.removeChild(child)
   * @descEN Prefers the use of child.remove() over parentNode.removeChild(child).
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-dom-node-remove
   */
  "unicorn/prefer-dom-node-remove": 0,
  /**
   * @desc 优先使用 EventTarget 而非 EventEmitter
   * @descEN Prefers EventTarget over EventEmitter.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-event-target
   */
  "unicorn/prefer-event-target": 0,
  /**
   * @desc 优先使用 import.meta.dirname 与 filename 获取文件路径
   * @descEN Prefer import.meta.{dirname,filename} over legacy techniques for getting file paths.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-import-meta-properties
   */
  "unicorn/prefer-import-meta-properties": 0,
  /**
   * @desc 简单比较时优先使用 Math.min() 与 Math.max() 而非三元表达式
   * @descEN Prefers use of Math.min() and Math.max() instead of ternary expressions when performing simple comparisons.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-math-min-max
   */
  "unicorn/prefer-math-min-max": 0,
  /**
   * @desc 优先使用 Math.trunc() 而非位运算或 parseInt 取整
   * @descEN Prefers use of Math.trunc() instead of bitwise operations or parseInt(String(x), 10) for clarity and more reliable results.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-math-trunc
   */
  "unicorn/prefer-math-trunc": 0,
  /**
   * @desc 优先使用功能相同的内置函数而非自定义函数
   * @descEN Prefers built-in functions over custom ones with the same functionality.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-native-coercion-functions
   */
  "unicorn/prefer-native-coercion-functions": 0,
  /**
   * @desc 优先使用 Number() 而非 parseFloat() 与十进制 parseInt()
   * @descEN Prefer Number() over parseFloat() and base-10 parseInt().
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-number-coercion
   */
  "unicorn/prefer-number-coercion": 0,
  /**
   * @desc 优先从原型借用方法而非从实例借用
   * @descEN This rule prefers borrowing methods from the prototype instead of the instance.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-prototype-methods
   */
  "unicorn/prefer-prototype-methods": 0,
  /**
   * @desc 优先使用 querySelector 与 querySelectorAll 而非 getElementById 等方法
   * @descEN Prefer .querySelector() over .getElementById(). And prefer .querySelectorAll() over .getElementsByClassName(), .getElementsByTagName(), and .getElementsByName().
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-query-selector
   */
  "unicorn/prefer-query-selector": 0,
  /**
   * @desc 优先使用 RegExp#test() 而非 String#match() 与 String#exec()
   * @descEN Prefers RegExp#test() over String#match() and String#exec().
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-regexp-test
   */
  "unicorn/prefer-regexp-test": 0,
  /**
   * @desc 要求合并多次 push、unshift、classList 操作或 importScripts() 调用
   * @descEN Enforces combining multiple Array#{push,unshift}(), Element#classList.{add,remove}(), and importScripts() into a single call.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-single-call
   */
  "unicorn/prefer-single-call": 0,
  /**
   * @desc 使用带全局标志的正则时优先使用 String#replaceAll() 而非 replace()
   * @descEN Prefers String#replaceAll() over String#replace() when using a regex with the global flag.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-string-replace-all
   */
  "unicorn/prefer-string-replace-all": 0,
  /**
   * @desc 优先使用 String#slice() 而非 substr() 与 substring()
   * @descEN Prefer String#slice() over String#substr() and String#substring().
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-string-slice
   */
  "unicorn/prefer-string-slice": 0,
  /**
   * @desc 优先使用顶层 await 而非顶层 Promise 与 async 函数调用
   * @descEN Prefer top-level await over top-level promises and async function calls.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-top-level-await
   */
  "unicorn/prefer-top-level-await": 0,
  /**
   * @desc 类型检查后的抛错要求使用 TypeError 而非通用 Error
   * @descEN Enforce throwing a TypeError instead of a generic Error after a type checking if-statement.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-type-error
   */
  "unicorn/prefer-type-error": 0,
  /**
   * @desc 要求 Number#toFixed() 传入小数位数参数
   * @descEN Enforce using the digits argument with Number#toFixed().
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/require-number-to-fixed-digits-argument
   */
  "unicorn/require-number-to-fixed-digits-argument": 0,
  // Restriction
  /**
   * @desc 要求各模块使用指定的导入风格
   * @descEN Enforce specific import styles per module.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/import-style
   */
  "unicorn/import-style": 0,
  /**
   * @desc 禁止不带规则名的 eslint-disable 或 oxlint-disable 注释
   * @descEN Disallows oxlint-disable or eslint-disable comments without specifying rules.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-abusive-eslint-disable
   */
  "unicorn/no-abusive-eslint-disable": 0,
  /**
   * @desc 禁止匿名函数或类作为默认导出
   * @descEN Disallows anonymous functions and classes as default exports.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-anonymous-default-export
   */
  "unicorn/no-anonymous-default-export": 0,
  /**
   * @desc 禁止使用 Array#forEach，改用 for 循环
   * @descEN Forbids the use of Array#forEach in favor of a for loop.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-array-for-each
   */
  "unicorn/no-array-for-each": 0,
  /**
   * @desc 禁止使用 Array#reduce() 与 reduceRight()
   * @descEN Disallow Array#reduce() and Array#reduceRight().
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-array-reduce
   */
  "unicorn/no-array-reduce": 0,
  /**
   * @desc 禁止直接使用 document.cookie
   * @descEN Disallows direct use of document.cookie.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-document-cookie
   */
  "unicorn/no-document-cookie": 0,
  /**
   * @desc 禁止把 length 作为 slice 的结束参数
   * @descEN Disallow using length as the end argument of a slice call.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-length-as-slice-end
   */
  "unicorn/no-length-as-slice-end": 0,
  /**
   * @desc 禁止为 Array#flat 的深度使用魔法数字
   * @descEN Disallow magic numbers for Array.prototype.flat depth.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-magic-array-flat-depth
   */
  "unicorn/no-magic-array-flat-depth": 0,
  /**
   * @desc 禁止使用 process.exit()
   * @descEN Disallow all usage of process.exit().
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-process-exit
   */
  "unicorn/no-process-exit": 0,
  /**
   * @desc 检查数学运算中的过时写法并推荐现代 API
   * @descEN Checks for usage of legacy patterns for mathematical operations.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-modern-math-apis
   */
  "unicorn/prefer-modern-math-apis": 0,
  /**
   * @desc 优先使用 ESM 而非 CommonJS
   * @descEN Prefer JavaScript modules (ESM) over CommonJS.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-module
   */
  "unicorn/prefer-module": 0,
  /**
   * @desc 导入 Node.js 内置模块时优先使用 node: 协议
   * @descEN Prefer using the node: protocol when importing Node.js built-in modules.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-node-protocol
   */
  "unicorn/prefer-node-protocol": 0,
  /**
   * @desc 禁止把 parseInt、parseFloat、isNaN、isFinite、NaN 与 Infinity 当作全局变量使用
   * @descEN Disallows use of parseInt(), parseFloat(), isNaN(), isFinite(), NaN, Infinity and -Infinity as global variables.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-number-properties
   */
  "unicorn/prefer-number-properties": 0,
  // Style
  /**
   * @desc 要求 catch 中的错误变量使用一致且具描述性的名称
   * @descEN This rule enforces consistent and descriptive naming for error variables in catch statements, preventing the use of vague names like badName or _ when the error is used.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/catch-error-name
   */
  "unicorn/catch-error-name": 0,
  /**
   * @desc 要求直接通过 Date 构造函数克隆日期对象，而非先转时间戳
   * @descEN The Date constructor can clone a Date object directly when passed as an argument, making timestamp conversion unnecessary. This rule enforces the use of the direct Date cloning instead of using .getTime() for conversion.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/consistent-date-clone
   */
  "unicorn/consistent-date-clone": 0,
  /**
   * @desc 要求 indexOf、findIndex 等存在性检查使用一致的比较风格
   * @descEN Enforce consistent style for element existence checks with indexOf(), lastIndexOf(), findIndex(), and findLastIndex(). This ensures that comparisons are performed in a standard and clear way.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/consistent-existence-index-check
   */
  "unicorn/consistent-existence-index-check": 0,
  /**
   * @desc 要求模板字符串中转义 ${ 的方式一致
   * @descEN Enforce consistent style for escaping ${ in template literals.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/consistent-template-literal-escape
   */
  "unicorn/consistent-template-literal-escape": 0,
  /**
   * @desc 要求以唯一合法方式继承 Error 子类
   * @descEN Enforces the only valid way of Error subclassing. It works with any super class that ends in Error.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/custom-error-definition
   */
  "unicorn/custom-error-definition": 0,
  /**
   * @desc 移除空花括号内多余的空格或换行
   * @descEN Removes the extra spaces or new line characters inside a pair of braces that does not contain additional code. This ensures that braces are clean and do not contain unnecessary spaces or newlines.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/empty-brace-spaces
   */
  "unicorn/empty-brace-spaces": 0,
  /**
   * @desc 要求创建内置 Error 对象时提供消息
   * @descEN Enforces providing a message when creating built-in Error objects to improve readability and debugging.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/error-message
   */
  "unicorn/error-message": 0,
  /**
   * @desc 要求或禁止为 setTimeout() 与 setInterval() 显式指定延迟参数
   * @descEN Enforce or disallow explicit delay argument for setTimeout() and setInterval().
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/explicit-timer-delay
   */
  "unicorn/explicit-timer-delay": 0,
  /**
   * @desc 要求文件名使用一致的大小写风格，默认 kebab-case
   * @descEN Enforces a consistent case style for filenames to improve project organization and maintainability. By default, kebab-case is enforced, but other styles can be configured.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/filename-case
   */
  "unicorn/filename-case": 0,
  /**
   * @desc 限制嵌套调用的深度
   * @descEN Limit the depth of nested calls.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/max-nested-calls
   */
  "unicorn/max-nested-calls": 0,
  /**
   * @desc 禁止在数组迭代方法中使用 thisArg 参数
   * @descEN Disallows the use of the thisArg parameter in array iteration methods such as map, filter, some, every, and similar.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-array-method-this-argument
   */
  "unicorn/no-array-method-this-argument": 0,
  /**
   * @desc 禁止直接访问 await 表达式的成员
   * @descEN Disallows member access from await expressions.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-await-expression-member
   */
  "unicorn/no-await-expression-member": 0,
  /**
   * @desc 禁止 console.log() 等方法参数中出现首尾多余空格
   * @descEN Disallows leading/trailing space inside console.log() and similar methods.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-console-spaces
   */
  "unicorn/no-console-spaces": 0,
  /**
   * @desc 禁止深层嵌套的三元表达式
   * @descEN Disallow deeply nested ternary expressions.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-nested-ternary
   */
  "unicorn/no-nested-ternary": 0,
  /**
   * @desc 禁止使用 null 字面量，鼓励改用 undefined
   * @descEN Disallow the use of the null literal, to encourage using undefined instead.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-null
   */
  "unicorn/no-null": 0,
  /**
   * @desc 禁止难以阅读的数组解构写法
   * @descEN Disallows destructuring values from an array in ways that are difficult to read.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-unreadable-array-destructuring
   */
  "unicorn/no-unreadable-array-destructuring": 0,
  /**
   * @desc 禁止 Set、Map、WeakSet、WeakMap 中多余的值或兜底
   * @descEN Disallow useless values or fallbacks in Set, Map, WeakSet, or WeakMap.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-useless-collection-argument
   */
  "unicorn/no-useless-collection-argument": 0,
  /**
   * @desc 禁止书写带有零小数部分的数字
   * @descEN Prevents the use of zero fractions.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-zero-fractions
   */
  "unicorn/no-zero-fractions": 0,
  /**
   * @desc 要求数字字面量使用规范的大小写
   * @descEN This rule enforces proper case for numeric literals.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/number-literal-case
   */
  "unicorn/number-literal-case": 0,
  /**
   * @desc 要求按约定使用数字分隔符分组数字
   * @descEN Enforces a convention of grouping digits using numeric separators.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/numeric-separators-style
   */
  "unicorn/numeric-separators-style": 0,
  /**
   * @desc 回调为简单严格相等比较时要求使用 indexOf 或 lastIndexOf
   * @descEN Enforces using indexOf or lastIndexOf instead of findIndex or findLastIndex when the callback is a simple strict equality comparison.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-array-index-of
   */
  "unicorn/prefer-array-index-of": 0,
  /**
   * @desc 要求使用 BigInt 字面量而非以字面量参数调用 BigInt()
   * @descEN Requires using BigInt literals (e.g. 123n) instead of calling the BigInt() constructor with literal arguments such as numbers or numeric strings
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-bigint-literals
   */
  "unicorn/prefer-bigint-literals": 0,
  /**
   * @desc 优先使用类字段声明静态值而非在构造函数中赋值
   * @descEN Prefers class field declarations over this assignments in constructors for static values.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-class-fields
   */
  "unicorn/prefer-class-fields": 0,
  /**
   * @desc 优先使用 element.classList.toggle(className, condition) 而非条件式 add 与 remove
   * @descEN Prefers the use of element.classList.toggle(className, condition) over conditional add/remove patterns.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-classlist-toggle
   */
  "unicorn/prefer-classlist-toggle": 0,
  /**
   * @desc 要求用默认参数代替重新赋值函数参数
   * @descEN Instead of reassigning a function parameter, default parameters should be used. The foo = foo || 123 statement evaluates to 123 when foo is falsy, possibly leading to confusing behavior, whereas default parameters only apply when passed an undefined value. This rule only reports reassignments to literal values.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-default-parameters
   */
  "unicorn/prefer-default-parameters": 0,
  /**
   * @desc 要求 DOM 节点使用 .textContent 而非 .innerText
   * @descEN Enforces the use of .textContent over .innerText for DOM nodes.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-dom-node-text-content
   */
  "unicorn/prefer-dom-node-text-content": 0,
  /**
   * @desc 重新导出模块时要求使用 export...from 而非先导入再导出
   * @descEN When re-exporting from a module, it's unnecessary to import and then export. It can be done in a single export…from declaration. This rule encourages using direct re-export syntax (export ... from) instead of importing and then exporting. It helps reduce boilerplate code and keeps the module scope clean by avoiding unnecessary local bindings.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-export-from
   */
  "unicorn/prefer-export-from": 0,
  /**
   * @desc 要求使用 globalThis 而非 window、self 或 global
   * @descEN Enforces the use of globalThis instead of environment‑specific global object aliases (window, self, or global).
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-global-this
   */
  "unicorn/prefer-global-this": 0,
  /**
   * @desc 检查存在性时优先使用 includes() 而非 indexOf()
   * @descEN Prefer includes() over indexOf() when checking for existence/non-existence. All built-ins have .includes() in addition to .indexOf().
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-includes
   */
  "unicorn/prefer-includes": 0,
  /**
   * @desc 要求使用 KeyboardEvent#key 而非已废弃的 keyCode
   * @descEN Enforces the use of KeyboardEvent#key over KeyboardEvent#keyCode, which is deprecated.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-keyboard-event-key
   */
  "unicorn/prefer-keyboard-event-key": 0,
  /**
   * @desc 检查可简化为逻辑运算符的三元表达式
   * @descEN This rule finds ternary expressions that can be simplified to a logical operator.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-logical-operator-over-ternary
   */
  "unicorn/prefer-logical-operator-over-ternary": 0,
  /**
   * @desc 要求使用现代 DOM API
   * @descEN Enforces the use of modern DOM APIs instead of legacy ones.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-modern-dom-apis
   */
  "unicorn/prefer-modern-dom-apis": 0,
  /**
   * @desc 可行时优先使用负索引而非 .length - index
   * @descEN Prefer using a negative index over .length - index when possible.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-negative-index
   */
  "unicorn/prefer-negative-index": 0,
  /**
   * @desc 将键值对数组转为对象时鼓励使用 Object.fromEntries
   * @descEN Encourages using Object.fromEntries when converting an array of key-value pairs into an object.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-object-from-entries
   */
  "unicorn/prefer-object-from-entries": 0,
  /**
   * @desc catch 参数未使用时要求省略绑定
   * @descEN Prefers omitting the catch binding parameter if it is unused.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-optional-catch-binding
   */
  "unicorn/prefer-optional-catch-binding": 0,
  /**
   * @desc 禁止使用 Function.prototype.apply()，改用 Reflect.apply()
   * @descEN Disallows the use of Function.prototype.apply() and suggests using Reflect.apply() instead.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-reflect-apply
   */
  "unicorn/prefer-reflect-apply": 0,
  /**
   * @desc 要求使用 Response.json() 而非 new Response(JSON.stringify())
   * @descEN Enforces the use of Response.json() over new Response(JSON.stringify()).
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-response-static-json
   */
  "unicorn/prefer-response-static-json": 0,
  /**
   * @desc 要求用展开运算符替代过时写法
   * @descEN Enforces the use of the spread operator (...) over outdated patterns.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-spread
   */
  "unicorn/prefer-spread": 0,
  /**
   * @desc 优先使用 String.raw 避免转义反斜杠
   * @descEN Prefers use of String.raw to avoid escaping \.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-string-raw
   */
  "unicorn/prefer-string-raw": 0,
  /**
   * @desc 要求使用 trimStart 与 trimEnd 而非 trimLeft 与 trimRight
   * @descEN String#trimLeft() and String#trimRight() are aliases of String#trimStart() and String#trimEnd(). This is to ensure consistency and use direction-independent wording.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-string-trim-start-end
   */
  "unicorn/prefer-string-trim-start-end": 0,
  /**
   * @desc 优先使用 structuredClone 做深拷贝
   * @descEN Prefer using structuredClone to create a deep clone.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-structured-clone
   */
  "unicorn/prefer-structured-clone": 0,
  /**
   * @desc 简单 if/else 优先改写为三元表达式
   * @descEN Prefers ternary expressions over simple if/else statements.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/prefer-ternary
   */
  "unicorn/prefer-ternary": 0,
  /**
   * @desc 要求相对 URL 使用一致的写法
   * @descEN Enforce consistent relative URL style.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/relative-url-style
   */
  "unicorn/relative-url-style": 0,
  /**
   * @desc 要求 Array#join() 传入分隔符参数
   * @descEN Enforce using the separator argument with Array#join().
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/require-array-join-separator
   */
  "unicorn/require-array-join-separator": 0,
  /**
   * @desc 要求 import 与 export 语句以及 import() 表达式的属性列表非空
   * @descEN This rule enforces a non-empty attribute list in import/export statements and import() expressions.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/require-module-attributes
   */
  "unicorn/require-module-attributes": 0,
  /**
   * @desc 要求空 case 省略花括号、非空 case 使用花括号
   * @descEN Requires empty switch cases to omit braces, while non-empty cases must use braces. This reduces visual clutter for empty cases and enforces proper scoping for non-empty ones.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/switch-case-braces
   */
  "unicorn/switch-case-braces": 0,
  /**
   * @desc 要求 case 子句中 break、return、continue、throw 的位置一致
   * @descEN Enforce consistent break/return/continue/throw position in case clauses.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/switch-case-break-position
   */
  "unicorn/switch-case-break-position": 0,
  /**
   * @desc 要求文本编码标识符使用一致的大小写
   * @descEN This rule enforces consistent casing for text encoding identifiers.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/text-encoding-identifier-case
   */
  "unicorn/text-encoding-identifier-case": 0,
  /**
   * @desc 抛出错误时要求使用 new
   * @descEN This rule makes sure you always use new when throwing an error.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/throw-new-error
   */
  "unicorn/throw-new-error": 0,
  // Nursery
  /**
   * @desc 禁止对迭代器做多余的 .toArray()
   * @descEN Disallow unnecessary .toArray() on iterators.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/unicorn/no-useless-iterator-to-array
   */
  "unicorn/no-useless-iterator-to-array": 0,
};
