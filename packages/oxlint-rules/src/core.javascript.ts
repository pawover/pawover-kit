import type { PawoverOxlintRuleMap } from "./config.ts";

/**
 * `javascript` 组原生规则表（oxlint 1.96.0）
 *
 * 覆盖 `eslint` 187 条与 `oxc` 27 条规则，按 category 分段；既有预设值原样保留，其余按 Oxlint 默认（correctness 写 `2`，其余写 `0`）。
 */
export const javascriptRules: PawoverOxlintRuleMap = {
  // Correctness
  /**
   * @desc 确保构造函数中调用了 super()
   * @descEN Require `super()` calls in constructors
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/constructor-super
   */
  "eslint/constructor-super": 2,
  /**
   * @desc 强制 for 循环方向正确
   * @descEN Enforce "for" loop update clause moving the counter in the right direction
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/for-direction
   */
  "eslint/for-direction": 2,
  /**
   * @desc 强制 getter 函数中必须有 return 语句
   * @descEN Enforce that a getter returns a value
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/getter-return
   */
  "eslint/getter-return": 2,
  /**
   * @desc 禁止使用异步函数作为 Promise 执行器
   * @descEN Disallow using an async function as a Promise executor
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-async-promise-executor
   */
  "eslint/no-async-promise-executor": 2,
  /**
   * @desc 禁止使用 caller 或 callee
   * @descEN Disallow the use of `arguments.caller` or `arguments.callee`
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-caller
   */
  "eslint/no-caller": 2,
  /**
   * @desc 禁止给类赋值
   * @descEN Disallow reassigning class members
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-class-assign
   */
  "eslint/no-class-assign": 2,
  /**
   * @desc 禁止与 -0 进行比较
   * @descEN Disallow comparing against -0
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-compare-neg-zero
   */
  "eslint/no-compare-neg-zero": 2,
  /**
   * @desc 禁止在条件表达式中使用赋值运算符
   * @descEN Disallow assignment operators in conditional expressions
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-cond-assign
   */
  "eslint/no-cond-assign": 2,
  /**
   * @desc 禁止修改 const 声明的变量
   * @descEN Disallow reassigning `const` variables
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-const-assign
   */
  "eslint/no-const-assign": 2,
  /**
   * @desc 禁止在常量条件、比较和表达式中出现逻辑错误
   * @descEN Disallow expressions where the operation doesn't match the type
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-constant-binary-expression
   */
  "eslint/no-constant-binary-expression": 2,
  /**
   * @desc 禁止在条件中使用常量表达式
   * @descEN Disallow constant expressions in conditions
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-constant-condition
   */
  "eslint/no-constant-condition": 2,
  /**
   * @desc 禁止在正则表达式中使用控制字符
   * @descEN Disallow control characters in regular expressions
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-control-regex
   */
  "eslint/no-control-regex": 2,
  /**
   * @desc 禁止使用 debugger
   * @descEN Disallow the use of `debugger`
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-debugger
   */
  "eslint/no-debugger": 2,
  /**
   * @desc 禁止删除变量
   * @descEN Disallow deleting variables
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-delete-var
   */
  "eslint/no-delete-var": 2,
  /**
   * @desc 禁止类成员重复
   * @descEN Disallow duplicate class members
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-dupe-class-members
   */
  "eslint/no-dupe-class-members": 2,
  /**
   * @desc 禁止 if-else-if 链中出现重复条件
   * @descEN Disallow duplicate conditions in if-else-if chains
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-dupe-else-if
   */
  "eslint/no-dupe-else-if": 2,
  /**
   * @desc 禁止对象字面量中出现重复键
   * @descEN Disallow duplicate keys in object literals
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-dupe-keys
   */
  "eslint/no-dupe-keys": 2,
  /**
   * @desc 禁止 switch 中出现重复 case
   * @descEN Disallow duplicate case labels
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-duplicate-case
   */
  "eslint/no-duplicate-case": 2,
  /**
   * @desc 禁止在正则字符类中使用空字符
   * @descEN Disallow empty character classes in regular expressions
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-empty-character-class
   */
  "eslint/no-empty-character-class": 2,
  /**
   * @desc 禁止解构赋值中出现空模式
   * @descEN Disallow empty destructuring patterns
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-empty-pattern
   */
  "eslint/no-empty-pattern": 2,
  /**
   * @desc 禁止空静态代码块
   * @descEN Disallow empty static blocks
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-empty-static-block
   */
  "eslint/no-empty-static-block": 2,
  /**
   * @desc 禁止使用 eval
   * @descEN Disallow the use of `eval()`
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-eval
   */
  "eslint/no-eval": 2,
  /**
   * @desc 禁止对 catch 异常参数赋值
   * @descEN Disallow reassigning exceptions in `catch` clauses
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-ex-assign
   */
  "eslint/no-ex-assign": 2,
  /**
   * @desc 禁止不必要的布尔类型转换
   * @descEN Disallow unnecessary boolean casts
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-extra-boolean-cast
   */
  "eslint/no-extra-boolean-cast": 2,
  /**
   * @desc 禁止对函数声明重新赋值
   * @descEN Disallow reassigning function declarations
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-func-assign
   */
  "eslint/no-func-assign": 2,
  /**
   * @desc 禁止对全局对象赋值
   * @descEN Disallow assignments to native objects or read-only global variables
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-global-assign
   */
  "eslint/no-global-assign": 2,
  /**
   * @desc 禁止给导入绑定赋值
   * @descEN Disallow assigning to imported bindings
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-import-assign
   */
  "eslint/no-import-assign": 2,
  /**
   * @desc 禁止使用无效的正则表达式
   * @descEN Disallow invalid regular expressions in string literals
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-invalid-regexp
   */
  "eslint/no-invalid-regexp": 2,
  /**
   * @desc 禁止不规则的空白字符
   * @descEN Disallow irregular whitespace characters
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-irregular-whitespace
   */
  "eslint/no-irregular-whitespace": [
    2,
    {
      skipStrings: true,
      skipComments: false,
      skipRegExps: true,
      skipTemplates: true,
      skipJSXText: true,
    },
  ],
  /**
   * @desc 禁止使用 __iterator__
   * @descEN Disallow the use of the `__iterator__` property
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-iterator
   */
  "eslint/no-iterator": 2,
  /**
   * @desc 禁止数字精度丢失
   * @descEN Disallow literal numbers that lose precision
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-loss-of-precision
   */
  "eslint/no-loss-of-precision": 2,
  /**
   * @desc 禁止误导性的字符类
   * @descEN Disallow characters which are made with multiple code points in character class syntax
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-misleading-character-class
   */
  "eslint/no-misleading-character-class": 2,
  /**
   * @desc 禁止使用 new 调用非构造函数
   * @descEN Disallow `new` operators with global non-constructor functions
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-new-native-nonconstructor
   */
  "eslint/no-new-native-nonconstructor": 2,
  /**
   * @desc 禁止八进制转义符中的无意义数字
   * @descEN Disallow `\8` and `\9` escape sequences in string literals
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-nonoctal-decimal-escape
   */
  "eslint/no-nonoctal-decimal-escape": 2,
  /**
   * @desc 禁止对内置全局对象调用
   * @descEN Disallow calling global object properties as functions
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-obj-calls
   */
  "eslint/no-obj-calls": 2,
  /**
   * @desc 禁止自身赋值
   * @descEN Disallow self-assignment
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-self-assign
   */
  "eslint/no-self-assign": 2,
  /**
   * @desc 禁止 setter 返回值
   * @descEN Disallow returning a value from a setter
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-setter-return
   */
  "eslint/no-setter-return": 2,
  /**
   * @desc 禁止遮蔽受限的标识符
   * @descEN Disallow identifiers from shadowing restricted names
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-shadow-restricted-names
   */
  "eslint/no-shadow-restricted-names": 2,
  /**
   * @desc 禁止稀疏数组
   * @descEN Disallow sparse arrays
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-sparse-arrays
   */
  "eslint/no-sparse-arrays": 2,
  /**
   * @desc 确保在构造函数中调用 super() 之前不能访问 this
   * @descEN Disallow using `this`/`super` before `super()` is called
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-this-before-super
   */
  "eslint/no-this-before-super": 2,
  /**
   * @desc 禁止只读但从未被赋值的 let/var 变量
   * @descEN Disallow `let` or `var` variables that are read but never assigned
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-unassigned-vars
   */
  "eslint/no-unassigned-vars": 2,
  /**
   * @desc 禁止无法到达的代码
   * @descEN Disallow unreachable code after control flow statements
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-unreachable
   */
  "eslint/no-unreachable": 2,
  /**
   * @desc 禁止不安全的 finally 语句
   * @descEN Disallow control flow statements in `finally` blocks
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-unsafe-finally
   */
  "eslint/no-unsafe-finally": 2,
  /**
   * @desc 禁止否定运算符与比较运算符混用
   * @descEN Disallow negating the left operand of relational operators
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-unsafe-negation
   */
  "eslint/no-unsafe-negation": 2,
  /**
   * @desc 禁止对可选链使用不安全的方式
   * @descEN Disallow assignments that can lead to `undefined` in optional chaining
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-unsafe-optional-chaining
   */
  "eslint/no-unsafe-optional-chaining": 2,
  /**
   * @desc 禁止未使用的表达式
   * @descEN Disallow unused expressions
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-unused-expressions
   */
  "eslint/no-unused-expressions": [
    1,
    { ignoreDirectives: true, allowShortCircuit: true },
  ],
  /**
   * @desc 禁止未使用的标签
   * @descEN Disallow unused labels
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-unused-labels
   */
  "eslint/no-unused-labels": 1,
  /**
   * @desc 禁止使用未使用的私有类成员
   * @descEN Disallow unused private class members
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-unused-private-class-members
   */
  "eslint/no-unused-private-class-members": 1,
  /**
   * @desc 禁止未使用的变量
   * @descEN Disallow unused variables
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-unused-vars
   */
  "eslint/no-unused-vars": [
    1,
    {
      vars: "local",
      args: "none",
      caughtErrors: "none",
      varsIgnorePattern: "^_",
      destructuredArrayIgnorePattern: "^_",
    },
  ],
  /**
   * @desc 禁止正则表达式中无用的反向引用
   * @descEN Disallow useless backreferences in regular expressions
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-useless-backreference
   */
  "eslint/no-useless-backreference": 2,
  /**
   * @desc 禁止不必要的 catch 语句
   * @descEN Disallow unnecessary `catch` clauses
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-useless-catch
   */
  "eslint/no-useless-catch": 2,
  /**
   * @desc 禁止不必要的转义
   * @descEN Disallow unnecessary escape characters
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-useless-escape
   */
  "eslint/no-useless-escape": 2,
  /**
   * @desc 禁止不必要的重命名
   * @descEN Disallow renaming import/export/destructured assignments
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-useless-rename
   */
  "eslint/no-useless-rename": 2,
  /**
   * @desc 禁止使用 with
   * @descEN Disallow `with` statements
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-with
   */
  "eslint/no-with": 2,
  /**
   * @desc 要求 generator 函数中有 yield
   * @descEN Require `yield` statements in generator functions
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/require-yield
   */
  "eslint/require-yield": 2,
  /**
   * @desc 强制使用 isNaN() 检查 NaN
   * @descEN Require calls to `isNaN()` when checking for `NaN`
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/use-isnan
   */
  "eslint/use-isnan": 2,
  /**
   * @desc 强制 typeof 比较值是有效的字符串
   * @descEN Enforce comparing `typeof` expressions against valid strings
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/valid-typeof
   */
  "eslint/valid-typeof": 2,
  /**
   * @desc 禁止在 arguments 对象上直接调用数组方法
   * @descEN This rule applies when an array method is called on the arguments object itself.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/oxc/bad-array-method-on-arguments
   */
  "oxc/bad-array-method-on-arguments": 2,
  /**
   * @desc 禁止将 charAt、at 或下标访问得到的单个字符与长度大于 1 的字符串比较
   * @descEN This rule warns when a character accessed with charAt, at, or bracket notation is compared with a string of length greater than 1.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/oxc/bad-char-at-comparison
   */
  "oxc/bad-char-at-comparison": 2,
  /**
   * @desc 禁止连续使用两个及以上比较运算符
   * @descEN This rule applies when the comparison operator is applied two or more times in a row.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/oxc/bad-comparison-sequence
   */
  "oxc/bad-comparison-sequence": 2,
  /**
   * @desc 禁止在 matchAll 中使用缺少全局标志 g 的正则
   * @descEN This rule warns when the matchAll method is called with a regular expression that does not have the global flag (g).
   * @see https://oxc.rs/docs/guide/usage/linter/rules/oxc/bad-match-all-arg
   */
  "oxc/bad-match-all-arg": 2,
  /**
   * @desc 检查 Math.min(Math.max(x, y), z) 这类参数顺序错误导致结果恒定的写法
   * @descEN Checks whether the clamp function Math.min(Math.max(x, y), z) always evaluates to a constant result because the arguments are in the wrong order.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/oxc/bad-min-max-func
   */
  "oxc/bad-min-max-func": 2,
  /**
   * @desc 检查对象与数组字面量之间的比较
   * @descEN Checks for comparisons between object and array literals.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/oxc/bad-object-literal-comparison
   */
  "oxc/bad-object-literal-comparison": 2,
  /**
   * @desc 禁止在 replaceAll 中使用缺少全局标志 g 的正则
   * @descEN This rule warns when the replaceAll method is called with a regular expression that does not have the global flag (g).
   * @see https://oxc.rs/docs/guide/usage/linter/rules/oxc/bad-replace-all-arg
   */
  "oxc/bad-replace-all-arg": 2,
  /**
   * @desc 检查多余或逻辑上不可能成立的比较
   * @descEN Checks for redundant or logically impossible comparisons. This includes:
   * @see https://oxc.rs/docs/guide/usage/linter/rules/oxc/const-comparisons
   */
  "oxc/const-comparisons": 2,
  /**
   * @desc 检查逻辑表达式中的连续双向比较
   * @descEN This rule checks for double comparisons in logical expressions.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/oxc/double-comparisons
   */
  "oxc/double-comparisons": 2,
  /**
   * @desc 检查 x * 0 这类结果被抹除的运算
   * @descEN Checks for erasing operations, e.g., x * 0.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/oxc/erasing-op
   */
  "oxc/erasing-op": 2,
  /**
   * @desc 检查 new 表达式前是否漏写 throw
   * @descEN Checks whether the throw keyword is missing in front of a new expression.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/oxc/missing-throw
   */
  "oxc/missing-throw": 2,
  /**
   * @desc 检查进制或精度参数超出取值范围
   * @descEN Checks whether the radix or precision arguments of number-related functions exceed the limit.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/oxc/number-arg-out-of-range
   */
  "oxc/number-arg-out-of-range": 2,
  /**
   * @desc 检查仅用于递归、无副作用的参数
   * @descEN Checks for arguments that are only used in recursion with no side-effects.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/oxc/only-used-in-recursion
   */
  "oxc/only-used-in-recursion": 2,
  /**
   * @desc 检查空槽数组导致数组方法回调未被调用的情形
   * @descEN This rule applies when an Array function has a callback argument used for an array with empty slots.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/oxc/uninvoked-array-callback
   */
  "oxc/uninvoked-array-callback": 2,
  // Suspicious
  /**
   * @desc 要求变量在同一块级作用域内声明和使用
   * @descEN Enforces that variables are both declared and used within the same block scope. This rule prevents accidental use of variables outside their intended block, mimicking C-style block scoping in JavaScript.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/block-scoped-var
   */
  "eslint/block-scoped-var": 0,
  /**
   * @desc 禁止扩展原生对象
   * @descEN Disallow extending native types
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-extend-native
   */
  "eslint/no-extend-native": 2,
  /**
   * @desc 禁止不必要的函数绑定
   * @descEN Disallow unnecessary calls to `.bind()`
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-extra-bind
   */
  "eslint/no-extra-bind": 2,
  /**
   * @desc 禁止隐式 eval
   * @descEN Disallow the use of `eval()`-like methods
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-implied-eval
   */
  "eslint/no-implied-eval": 2,
  /**
   * @desc 禁止使用 new 而不赋值
   * @descEN Disallow `new` operators outside of assignments or comparisons
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-new
   */
  "eslint/no-new": 2,
  /**
   * @desc 禁止局部变量遮蔽外层作用域的同名变量
   * @descEN Disallows variable declarations from shadowing variables declared in the outer scope.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-shadow
   */
  "eslint/no-shadow": 0,
  /**
   * @desc 禁止标识符中出现前后悬空的下划线
   * @descEN Disallows dangling underscores in identifiers.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-underscore-dangle
   */
  "eslint/no-underscore-dangle": 0,
  /**
   * @desc 禁止使用可能引起歧义的多行表达式
   * @descEN Disallow confusing multiline expressions
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-unexpected-multiline
   */
  "eslint/no-unexpected-multiline": 2,
  /**
   * @desc 禁止未修改的循环条件
   * @descEN Disallow unmodified loop conditions
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-unmodified-loop-condition
   */
  "eslint/no-unmodified-loop-condition": 2,
  /**
   * @desc 禁止不必要的三元表达式
   * @descEN Disallow ternary operators when simpler alternatives exist
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-unneeded-ternary
   */
  "eslint/no-unneeded-ternary": 2,
  /**
   * @desc 禁止无意义的字面量或模板字符串拼接
   * @descEN Disallow unnecessary concatenation of literals or template literals.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-useless-concat
   */
  "eslint/no-useless-concat": 0,
  /**
   * @desc 禁止可安全删除且不影响类行为的构造函数
   * @descEN Disallow constructors that can be safely removed without changing how the class works.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-useless-constructor
   */
  "eslint/no-useless-constructor": 0,
  /**
   * @desc 禁止重抛自定义错误时丢失原始错误
   * @descEN Disallow losing originally caught error when re-throwing custom errors
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/preserve-caught-error
   */
  "eslint/preserve-caught-error": 1,
  /**
   * @desc 禁止使用近似常量，改用 Math 对象中的精确常量
   * @descEN Disallows the use of approximate constants, instead preferring the use of the constants in the Math object.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/oxc/approx-constant
   */
  "oxc/approx-constant": 0,
  /**
   * @desc 检查 a op= a op b、a op= b op a 这类写错的复合赋值
   * @descEN Checks for `a op= a op b` or `a op= b op a` patterns.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/oxc/misrefactored-assign-op
   */
  "oxc/misrefactored-assign-op": 0,
  /**
   * @desc 禁止将 async 函数用作 Express 路由处理函数
   * @descEN Disallows the use of async functions as Express endpoint handlers.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/oxc/no-async-endpoint-handlers
   */
  "oxc/no-async-endpoint-handlers": 0,
  /**
   * @desc 禁止在导出函数中使用 this
   * @descEN Disallows the use of this in exported functions.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/oxc/no-this-in-exported-function
   */
  "oxc/no-this-in-exported-function": 0,
  // Perf
  /**
   * @desc 禁止在循环体内使用 await
   * @descEN This rule disallows the use of await within loop bodies. (for, for-in, for-of, while, do-while).
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-await-in-loop
   */
  "eslint/no-await-in-loop": 0,
  /**
   * @desc 禁止不必要的函数调用
   * @descEN Disallow unnecessary calls to `.call()` and `.apply()`
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-useless-call
   */
  "eslint/no-useless-call": 2,
  /**
   * @desc 禁止在 reduce 或循环中对累加值使用展开语法
   * @descEN Prevents using object or array spreads on accumulators in Array.prototype.reduce() and in loops.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/oxc/no-accumulating-spread
   */
  "oxc/no-accumulating-spread": 0,
  /**
   * @desc 禁止在 map 或 flatMap 中用展开语法向数组元素添加属性或元素
   * @descEN Disallow the use of object or array spreads in Array.prototype.map and Array.prototype.flatMap to add properties/elements to array items.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/oxc/no-map-spread
   */
  "oxc/no-map-spread": 0,
  // Pedantic
  /**
   * @desc 强制 getter/setter 成对出现
   * @descEN Enforce getter/setter pairs in objects and classes
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/accessor-pairs
   */
  "eslint/accessor-pairs": [
    2,
    { setWithoutGet: true, getWithoutSet: false },
  ],
  /**
   * @desc 强制数组回调函数中必须包含 return 语句
   * @descEN Enforce return statements in callbacks of array methods
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/array-callback-return
   */
  "eslint/array-callback-return": 2,
  /**
   * @desc 强制使用 === 和 !==
   * @descEN Require the use of `===` and `!==`
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/eqeqeq
   */
  "eslint/eqeqeq": 2,
  /**
   * @desc 限制单个文件中的类数量上限
   * @descEN Enforce a maximum number of classes per file.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/max-classes-per-file
   */
  "eslint/max-classes-per-file": 0,
  /**
   * @desc 限制代码块嵌套深度
   * @descEN Enforce a maximum depth that blocks can be nested
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/max-depth
   */
  "eslint/max-depth": [2, 5],
  /**
   * @desc 限制单个文件的行数上限
   * @descEN Enforce a maximum number of lines per file.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/max-lines
   */
  "eslint/max-lines": 0,
  /**
   * @desc 限制单个函数的代码行数上限
   * @descEN Enforce a maximum number of lines of code in a function. This rule ensures that functions do not exceed a specified line count, promoting smaller, more focused functions that are easier to maintain and understand.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/max-lines-per-function
   */
  "eslint/max-lines-per-function": 0,
  /**
   * @desc 限制回调函数的嵌套深度
   * @descEN Enforce a maximum depth that callbacks can be nested. This rule helps to limit the complexity of callback nesting, ensuring that callbacks do not become too deeply nested, improving code readability and maintainability.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/max-nested-callbacks
   */
  "eslint/max-nested-callbacks": 0,
  /**
   * @desc 禁止使用 Array 构造函数
   * @descEN Disallow `Array` constructors
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-array-constructor
   */
  "eslint/no-array-constructor": 2,
  /**
   * @desc 禁止在 case/default 子句中使用词法声明
   * @descEN Disallow lexical declarations in case/default clauses
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-case-declarations
   */
  "eslint/no-case-declarations": 2,
  /**
   * @desc 禁止构造函数中显式 return 值
   * @descEN Disallow returning a value from a constructor
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-constructor-return
   */
  "eslint/no-constructor-return": 2,
  /**
   * @desc 禁止 if 分支 return 后再写 else 块
   * @descEN Disallow else blocks after return statements in if statements.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-else-return
   */
  "eslint/no-else-return": 0,
  /**
   * @desc 禁止 switch case 意外贯穿到下一个分支
   * @descEN Disallow fallthrough of case statements
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-fallthrough
   */
  "eslint/no-fallthrough": 0,
  /**
   * @desc 禁止在代码行尾写行内注释
   * @descEN Disallows comments on the same line as code.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-inline-comments
   */
  "eslint/no-inline-comments": 0,
  /**
   * @desc 禁止在嵌套代码块中声明变量或函数
   * @descEN Disallow variable or function declarations in nested blocks
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-inner-declarations
   */
  "eslint/no-inner-declarations": 2,
  /**
   * @desc 禁止 else 块中只嵌套一个 if
   * @descEN Disallow if statements as the only statement in else blocks.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-lonely-if
   */
  "eslint/no-lonely-if": 0,
  /**
   * @desc 禁止在循环中定义引用外层可变变量的函数
   * @descEN Disallows function declarations and expressions inside loop statements when they reference variables declared in the outer scope that may change across iterations.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-loop-func
   */
  "eslint/no-loop-func": 0,
  /**
   * @desc 禁止使用否定条件
   * @descEN Disallow negated conditions.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-negated-condition
   */
  "eslint/no-negated-condition": 0,
  /**
   * @desc 禁止使用原始包装类型
   * @descEN Disallow `new` operators with the `String`, `Number`, and `Boolean` objects
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-new-wrappers
   */
  "eslint/no-new-wrappers": 2,
  /**
   * @desc 禁止使用 Object 构造函数
   * @descEN Disallow `Object` constructors
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-object-constructor
   */
  "eslint/no-object-constructor": 2,
  /**
   * @desc 禁止在 Promise 执行器中返回值
   * @descEN Disallow returning values from Promise executor functions
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-promise-executor-return
   */
  "eslint/no-promise-executor-return": [
    2,
    { allowVoid: true },
  ],
  /**
   * @desc 禁止直接调用对象原型上的方法
   * @descEN Disallow calling some `Object.prototype` methods directly on objects
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-prototype-builtins
   */
  "eslint/no-prototype-builtins": 2,
  /**
   * @desc 禁止重复声明变量
   * @descEN Disallow variable redeclaration
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-redeclare
   */
  "eslint/no-redeclare": 2,
  /**
   * @desc 禁止自身比较
   * @descEN Disallow self-comparison
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-self-compare
   */
  "eslint/no-self-compare": 2,
  /**
   * @desc 禁止抛出字面量或非 Error 对象
   * @descEN Disallows throwing literals or non-Error objects as exceptions.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-throw-literal
   */
  "eslint/no-throw-literal": 0,
  /**
   * @desc 禁止多余的 return
   * @descEN Disallow redundant return statements
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-useless-return
   */
  "eslint/no-useless-return": 2,
  /**
   * @desc 禁止代码中出现 FIXME、XXX 等待办类警示注释
   * @descEN Disallows warning comments such as TODO, FIXME, XXX in code.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-warning-comments
   */
  "eslint/no-warning-comments": 0,
  /**
   * @desc 要求 Promise 的拒绝原因使用 Error 对象
   * @descEN Require using Error objects as Promise rejection reasons.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/prefer-promise-reject-errors
   */
  "eslint/prefer-promise-reject-errors": 0,
  /**
   * @desc 强制使用 parseInt 时指定基数
   * @descEN Require the use of the second argument in `parseInt()`
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/radix
   */
  "eslint/radix": 2,
  /**
   * @desc 禁止没有 await 表达式的 async 函数
   * @descEN Disallow async functions which have no await expression.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/require-await
   */
  "eslint/require-await": 0,
  /**
   * @desc 强制正则使用 u 或 v 标志
   * @descEN Enforce the use of u or v flag on regular expressions.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/require-unicode-regexp
   */
  "eslint/require-unicode-regexp": 0,
  /**
   * @desc 要求同一块内的变量声明按名称排序
   * @descEN Enforce sorting of variable declarations within the same block.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/sort-vars
   */
  "eslint/sort-vars": 0,
  /**
   * @desc 要求 Symbol 描述
   * @descEN Require symbol descriptions
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/symbol-description
   */
  "eslint/symbol-description": 2,
  /**
   * @desc 检查 if 与 else 分支中可提取到外部的重复代码
   * @descEN Checks if the if and else blocks contain shared code that can be moved out of the blocks.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/oxc/branches-sharing-code
   */
  "oxc/branches-sharing-code": 0,
  // Restriction
  /**
   * @desc 要求类方法使用 this
   * @descEN Enforce that class methods utilize this.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/class-methods-use-this
   */
  "eslint/class-methods-use-this": 0,
  /**
   * @desc 限制程序的圈复杂度上限
   * @descEN Enforces a maximum cyclomatic complexity in a program, which is the number of linearly independent paths in a program.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/complexity
   */
  "eslint/complexity": 0,
  /**
   * @desc 要求 switch 语句中有 default 分支
   * @descEN Require `default` case in switch statements
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/default-case
   */
  "eslint/default-case": 2,
  /**
   * @desc 禁止使用 alert、confirm 与 prompt
   * @descEN Disallow the use of alert, confirm, and prompt.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-alert
   */
  "eslint/no-alert": 0,
  /**
   * @desc 禁止使用位运算符
   * @descEN Disallow bitwise operators.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-bitwise
   */
  "eslint/no-bitwise": 0,
  /**
   * @desc 禁止使用 console
   * @descEN Disallow the use of console.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-console
   */
  "eslint/no-console": 0,
  /**
   * @desc 禁止使用正则除法标记
   * @descEN Disallow division operators which might be confused with regular expressions
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-div-regex
   */
  "eslint/no-div-regex": 2,
  /**
   * @desc 禁止空块语句
   * @descEN Disallow empty block statements
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-empty
   */
  "eslint/no-empty": [
    2,
    { allowEmptyCatch: true },
  ],
  /**
   * @desc 禁止使用空函数
   * @descEN Disallows the usage of empty functions.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-empty-function
   */
  "eslint/no-empty-function": 0,
  /**
   * @desc 禁止使用 == 与 null 比较
   * @descEN Disallow `==` and `!=` comparisons against `null`
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-eq-null
   */
  "eslint/no-eq-null": 2,
  /**
   * @desc 禁止在全局作用域声明、泄漏全局变量或写入只读全局变量
   * @descEN Disallows declarations in the global scope, global variable leaks, and writes or redeclarations of read-only globals.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-implicit-globals
   */
  "eslint/no-implicit-globals": 0,
  /**
   * @desc 禁止重新分配函数参数
   * @descEN Disallow reassigning function parameters
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-param-reassign
   */
  "eslint/no-param-reassign": 2,
  /**
   * @desc 禁止使用 ++ 与 -- 一元运算符
   * @descEN Disallow the unary operators ++ and --.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-plusplus
   */
  "eslint/no-plusplus": 0,
  /**
   * @desc 禁止使用 __proto__
   * @descEN Disallow the use of the `__proto__` property
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-proto
   */
  "eslint/no-proto": 2,
  /**
   * @desc 禁止正则表达式中的空格
   * @descEN Disallow multiple spaces in regular expression literals
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-regex-spaces
   */
  "eslint/no-regex-spaces": 2,
  /**
   * @desc 禁止使用指定的全局变量
   * @descEN Specify global variable names that should not be used in your application.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-restricted-globals
   */
  "eslint/no-restricted-globals": 0,
  /**
   * @desc 禁止引入指定模块，含静态导入与字面量动态 import
   * @descEN This rule allows you to specify imports that you don’t want to use in your application. It applies to static imports and to dynamic import() with a string-literal source; computed sources like import(bar) are ignored.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-restricted-imports
   */
  "eslint/no-restricted-imports": 0,
  /**
   * @desc 禁止访问对象上的指定属性
   * @descEN This rule allows you to disallow access to certain properties on certain objects.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-restricted-properties
   */
  "eslint/no-restricted-properties": 0,
  /**
   * @desc 禁止使用逗号表达式
   * @descEN Disallow comma operators
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-sequences
   */
  "eslint/no-sequences": 2,
  /**
   * @desc 禁止将 undefined 用作标识符
   * @descEN Disallow the use of undefined as an identifier.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-undefined
   */
  "eslint/no-undefined": 0,
  /**
   * @desc 禁止在定义之前使用变量
   * @descEN Disallow the use of variables before they are defined
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-use-before-define
   */
  "eslint/no-use-before-define": [
    2,
    {
      functions: false,
      classes: false,
      variables: false,
      allowNamedExports: false,
    },
  ],
  /**
   * @desc 禁止使用 var
   * @descEN Require `let` or `const` instead of `var`
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-var
   */
  "eslint/no-var": 2,
  /**
   * @desc 禁止使用 void 运算符
   * @descEN Disallows the use of the void operator.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-void
   */
  "eslint/no-void": 0,
  /**
   * @desc 要求或禁止文件开头的 Unicode BOM
   * @descEN Require or disallow Unicode byte order mark (BOM)
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/unicode-bom
   */
  "eslint/unicode-bom": 0,
  /**
   * @desc 检查本应使用逻辑运算符却使用位运算符的情况
   * @descEN This rule applies when bitwise operators are used where logical operators are expected.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/oxc/bad-bitwise-operator
   */
  "oxc/bad-bitwise-operator": 0,
  /**
   * @desc 禁止使用 async/await
   * @descEN Disallows the use of async/await.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/oxc/no-async-await
   */
  "oxc/no-async-await": 0,
  /**
   * @desc 禁止使用仅含 export * 且模块数超过阈值的桶文件
   * @descEN Disallow the use of barrel files where the file contains export * statements, and the total number of modules exceeds a threshold.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/oxc/no-barrel-file
   */
  "oxc/no-barrel-file": 0,
  /**
   * @desc 禁止使用 TypeScript const enum
   * @descEN Disallow TypeScript const enum
   * @see https://oxc.rs/docs/guide/usage/linter/rules/oxc/no-const-enum
   */
  "oxc/no-const-enum": 0,
  /**
   * @desc 禁止使用可选链
   * @descEN Disallow optional chaining.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/oxc/no-optional-chaining
   */
  "oxc/no-optional-chaining": 0,
  /**
   * @desc 禁止使用对象剩余与展开属性
   * @descEN Disallow Object Rest/Spread Properties.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/oxc/no-rest-spread-properties
   */
  "oxc/no-rest-spread-properties": 0,
  // Style
  /**
   * @desc 强制或禁止箭头函数体使用花括号
   * @descEN This rule can enforce or disallow the use of braces around arrow function body. Arrow functions can use either:
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/arrow-body-style
   */
  "eslint/arrow-body-style": 0,
  /**
   * @desc 强制或禁止注释首字母大写
   * @descEN Enforces or disallows capitalization of the first letter of a comment.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/capitalized-comments
   */
  "eslint/capitalized-comments": 0,
  /**
   * @desc 强制花括号风格
   * @descEN Require or disallow braces around all control statements
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/curly
   */
  "eslint/curly": 2,
  /**
   * @desc 要求 switch 的 default 子句位于最后
   * @descEN Requires the default clause in switch statements to be the last one.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/default-case-last
   */
  "eslint/default-case-last": 0,
  /**
   * @desc 强制默认参数放在最后
   * @descEN Require default parameters to be last
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/default-param-last
   */
  "eslint/default-param-last": 2,
  /**
   * @desc 强制函数名与赋值的变量名匹配
   * @descEN Require function names to match the name of the variable to which they are assigned
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/func-name-matching
   */
  "eslint/func-name-matching": 2,
  /**
   * @desc 强制命名函数表达式
   * @descEN Require or disallow named function expressions
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/func-names
   */
  "eslint/func-names": 1,
  /**
   * @desc 要求统一使用函数声明或函数表达式
   * @descEN Enforce the consistent use of either function declarations or expressions assigned to variables.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/func-style
   */
  "eslint/func-style": 0,
  /**
   * @desc 强制访问器属性成对出现
   * @descEN Require grouped accessor pairs in object literals and classes
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/grouped-accessor-pairs
   */
  "eslint/grouped-accessor-pairs": [2, "getBeforeSet"],
  /**
   * @desc 强制 for-in 循环中需要 if 保护
   * @descEN Require `for-in` loops to include an `if` statement
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/guard-for-in
   */
  "eslint/guard-for-in": 2,
  /**
   * @desc 禁止使用指定的标识符
   * @descEN Disallow specified identifiers
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/id-denylist
   */
  "eslint/id-denylist": 0,
  /**
   * @desc 限制标识符的最小或最大长度
   * @descEN Enforce a minimum and/or maximum identifier length convention by counting the graphemes for a given identifier.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/id-length
   */
  "eslint/id-length": 0,
  /**
   * @desc 要求标识符名称匹配指定的正则
   * @descEN Enforces a naming convention for identifiers by requiring each checked name to match a configured regular expression.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/id-match
   */
  "eslint/id-match": 0,
  /**
   * @desc 要求或禁止变量声明时初始化
   * @descEN Require or disallow initialization in variable declarations.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/init-declarations
   */
  "eslint/init-declarations": 0,
  /**
   * @desc 要求或禁止使用逻辑赋值运算符简写
   * @descEN This rule requires or disallows logical assignment operator shorthand.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/logical-assignment-operators
   */
  "eslint/logical-assignment-operators": 0,
  /**
   * @desc 限制函数参数数量上限，默认 3 个
   * @descEN Enforce a maximum number of parameters in function definitions which by default is three.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/max-params
   */
  "eslint/max-params": 0,
  /**
   * @desc 限制单个函数的语句数量上限
   * @descEN Enforce a maximum number of statements in a function. This rule ensures that functions do not exceed a specified statements count, promoting smaller, more focused functions that are easier to maintain and understand.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/max-statements
   */
  "eslint/max-statements": 0,
  /**
   * @desc 要求构造函数名以大写字母开头
   * @descEN Require constructor names to begin with a capital letter
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/new-cap
   */
  "eslint/new-cap": [
    2,
    { capIsNew: false },
  ],
  /**
   * @desc 禁止使用 continue 语句
   * @descEN Disallow continue statements.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-continue
   */
  "eslint/no-continue": 0,
  /**
   * @desc 禁止重复导入
   * @descEN Disallow duplicate imports
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-duplicate-imports
   */
  "eslint/no-duplicate-imports": 2,
  /**
   * @desc 禁止多余的标签
   * @descEN Disallow unnecessary labels.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-extra-label
   */
  "eslint/no-extra-label": 0,
  /**
   * @desc 禁止隐式类型转换
   * @descEN Disallow shorthand type conversions
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-implicit-coercion
   */
  "eslint/no-implicit-coercion": [
    2,
    {
      allow: ["!!"],
    },
  ],
  /**
   * @desc 禁止 label 与变量同名
   * @descEN Disallow labels that share a name with a variable
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-label-var
   */
  "eslint/no-label-var": 2,
  /**
   * @desc 禁止使用标签语句
   * @descEN Disallow labeled statements
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-labels
   */
  "eslint/no-labels": 2,
  /**
   * @desc 禁止不必要的代码块
   * @descEN Disallow unnecessary nested blocks
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-lone-blocks
   */
  "eslint/no-lone-blocks": 2,
  /**
   * @desc 禁止直接使用魔法数字，要求声明为常量
   * @descEN This rule aims to make code more readable and refactoring easier by ensuring that special numbers are declared as constants to make their meaning explicit. The current implementation does not support BigInt numbers inside array indexes.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-magic-numbers
   */
  "eslint/no-magic-numbers": 0,
  /**
   * @desc 禁止链式赋值
   * @descEN Disallow use of chained assignment expressions.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-multi-assign
   */
  "eslint/no-multi-assign": 0,
  /**
   * @desc 禁止多行字符串
   * @descEN Disallow multiline strings
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-multi-str
   */
  "eslint/no-multi-str": 2,
  /**
   * @desc 禁止嵌套三元表达式
   * @descEN Disallow nested ternary expressions.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-nested-ternary
   */
  "eslint/no-nested-ternary": 0,
  /**
   * @desc 禁止使用 new Function
   * @descEN Disallow `new Function()` expressions
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-new-func
   */
  "eslint/no-new-func": 2,
  /**
   * @desc 强制 return 赋值
   * @descEN Disallow assignment in `return` statements
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-return-assign
   */
  "eslint/no-return-assign": [2, "always"],
  /**
   * @desc 禁止使用 javascript: URL
   * @descEN Disallow javascript: URLs.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-script-url
   */
  "eslint/no-script-url": 0,
  /**
   * @desc 禁止在字符串中使用模板字面量占位符
   * @descEN Disallow template literal placeholder syntax in regular strings
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-template-curly-in-string
   */
  "eslint/no-template-curly-in-string": 2,
  /**
   * @desc 禁止使用三元运算符
   * @descEN Disallow ternary operators.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-ternary
   */
  "eslint/no-ternary": 0,
  /**
   * @desc 禁止不必要的计算属性键
   * @descEN Disallow unnecessary computed property keys
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-useless-computed-key
   */
  "eslint/no-useless-computed-key": 2,
  /**
   * @desc 要求或禁止对象字面量的属性与方法简写
   * @descEN Require or disallow method and property shorthand syntax for object literals
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/object-shorthand
   */
  "eslint/object-shorthand": 0,
  /**
   * @desc 强制变量声明风格
   * @descEN Enforce the use of `let` or `const` or `var` per declaration
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/one-var
   */
  "eslint/one-var": [2, "never"],
  /**
   * @desc 要求或禁止在可行时使用复合赋值运算符
   * @descEN This rule requires or disallows assignment operator shorthand where possible. It encourages the use of shorthand assignment operators like +=, -=, *=, /=, etc. to make the code more concise and readable.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/operator-assignment
   */
  "eslint/operator-assignment": 0,
  /**
   * @desc 强制使用箭头函数作为回调
   * @descEN Require using arrow functions for callbacks
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/prefer-arrow-callback
   */
  "eslint/prefer-arrow-callback": 2,
  /**
   * @desc 优先使用 const
   * @descEN Require `const` declarations for variables that are never reassigned
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/prefer-const
   */
  "eslint/prefer-const": 2,
  /**
   * @desc 要求从数组或对象中解构取值
   * @descEN Require destructuring from arrays and/or objects.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/prefer-destructuring
   */
  "eslint/prefer-destructuring": 0,
  /**
   * @desc 禁止使用 Math.pow，改用 ** 运算符
   * @descEN Disallow the use of Math.pow in favor of the ** operator.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/prefer-exponentiation-operator
   */
  "eslint/prefer-exponentiation-operator": 0,
  /**
   * @desc 要求正则使用命名捕获组
   * @descEN Enforces the use of named capture groups in regular expressions.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/prefer-named-capture-group
   */
  "eslint/prefer-named-capture-group": 0,
  /**
   * @desc 优先使用数字字面量
   * @descEN Disallow `parseInt()` and `Number.parseInt()` in favor of binary, octal, and hexadecimal literals
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/prefer-numeric-literals
   */
  "eslint/prefer-numeric-literals": 2,
  /**
   * @desc 禁止使用 Object.prototype.hasOwnProperty.call()，改用 Object.hasOwn()
   * @descEN Disallow use of Object.prototype.hasOwnProperty.call() and prefer use of Object.hasOwn()
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/prefer-object-has-own
   */
  "eslint/prefer-object-has-own": 0,
  /**
   * @desc 优先使用对象展开运算符
   * @descEN Disallow using `Object.assign()` with an object literal as the first argument
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/prefer-object-spread
   */
  "eslint/prefer-object-spread": 2,
  /**
   * @desc 禁止使用 RegExp 构造函数，改用正则字面量
   * @descEN Disallow use of the RegExp constructor in favor of regular expression literals.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/prefer-regex-literals
   */
  "eslint/prefer-regex-literals": 0,
  /**
   * @desc 禁止使用 arguments，改用剩余参数
   * @descEN Disallows the use of the arguments object and instead enforces the use of rest parameters.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/prefer-rest-params
   */
  "eslint/prefer-rest-params": 0,
  /**
   * @desc 要求使用展开运算符代替 .apply()
   * @descEN Require spread operators instead of .apply()
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/prefer-spread
   */
  "eslint/prefer-spread": 0,
  /**
   * @desc 要求使用模板字符串代替字符串拼接
   * @descEN Require template literals instead of string concatenation.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/prefer-template
   */
  "eslint/prefer-template": 0,
  /**
   * @desc 要求 import 先按成员语法、再按首个成员或别名排序
   * @descEN This rule checks all import declarations and verifies that all imports are first sorted by the used member syntax and then alphabetically by the first member or alias name.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/sort-imports
   */
  "eslint/sort-imports": 0,
  /**
   * @desc 要求对象属性名按字母顺序排列
   * @descEN When declaring multiple properties, sorting property names alphabetically makes it easier to find and/or diff necessary properties at a later time.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/sort-keys
   */
  "eslint/sort-keys": 0,
  /**
   * @desc 要求所有 var 声明位于作用域顶部
   * @descEN Enforces that all var declarations are placed at the top of their containing scope.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/vars-on-top
   */
  "eslint/vars-on-top": 0,
  /**
   * @desc 强制比较运算符风格
   * @descEN Require or disallow "yoda" conditions
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/yoda
   */
  "eslint/yoda": [
    2,
    "never",
    { onlyEquality: true },
  ],
  // Nursery
  /**
   * @desc 禁止导出指定的名称
   * @descEN This rule disallows specified names from being used as exported names.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-restricted-exports
   */
  "eslint/no-restricted-exports": 0,
  /**
   * @desc 禁止使用未声明的变量
   * @descEN Disallow the use of undeclared variables.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-undef
   */
  "eslint/no-undef": 0,
  /**
   * @desc 禁止只有一次迭代的循环
   * @descEN Disallow loops with a body that allows only one iteration
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-unreachable-loop
   */
  "eslint/no-unreachable-loop": 2,
  /**
   * @desc 检查赋值后再未被读取的无效赋值
   * @descEN Flags assignments where the newly assigned value is never read afterward (a "dead store"). This helps catch wasted work or accidental mistakes.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-useless-assignment
   */
  "eslint/no-useless-assignment": 0,
};
