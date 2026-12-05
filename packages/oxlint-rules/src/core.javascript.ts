import type { PawoverOxlintRuleMap } from "./config.ts";

/**
 * `javascript` 组原生规则预设
 *
 * 规则值在编写期参考 `@pawover/kit-eslint-rules` 的 `core.javascript.ts`，只收录 Oxlint 原生同义规则。
 * 无原生实现的启用规则见 `unsupported.ts`。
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
   * @desc 禁止对 catch 异常参数赋值
   * @descEN Disallow reassigning exceptions in `catch` clauses
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-ex-assign
   */
  "eslint/no-ex-assign": 2,
  /**
   * @desc 禁止对函数声明重新赋值
   * @descEN Disallow reassigning function declarations
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-func-assign
   */
  "eslint/no-func-assign": 2,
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
   * @desc 禁止使用 caller 或 callee
   * @descEN Disallow the use of `arguments.caller` or `arguments.callee`
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-caller
   */
  "eslint/no-caller": 2,
  /**
   * @desc 禁止删除变量
   * @descEN Disallow deleting variables
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-delete-var
   */
  "eslint/no-delete-var": 2,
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
   * @desc 禁止不必要的布尔类型转换
   * @descEN Disallow unnecessary boolean casts
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-extra-boolean-cast
   */
  "eslint/no-extra-boolean-cast": 2,
  /**
   * @desc 禁止对全局对象赋值
   * @descEN Disallow assignments to native objects or read-only global variables
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-global-assign
   */
  "eslint/no-global-assign": 2,
  /**
   * @desc 禁止使用 __iterator__
   * @descEN Disallow the use of the `__iterator__` property
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-iterator
   */
  "eslint/no-iterator": 2,
  /**
   * @desc 禁止八进制转义符中的无意义数字
   * @descEN Disallow `\8` and `\9` escape sequences in string literals
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-nonoctal-decimal-escape
   */
  "eslint/no-nonoctal-decimal-escape": 2,
  /**
   * @desc 禁止遮蔽受限的标识符
   * @descEN Disallow identifiers from shadowing restricted names
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-shadow-restricted-names
   */
  "eslint/no-shadow-restricted-names": 2,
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
  // Nursery
  /**
   * @desc 禁止只有一次迭代的循环
   * @descEN Disallow loops with a body that allows only one iteration
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-unreachable-loop
   */
  "eslint/no-unreachable-loop": 2,
  // Pedantic
  /**
   * @desc 强制数组回调函数中必须包含 return 语句
   * @descEN Enforce return statements in callbacks of array methods
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/array-callback-return
   */
  "eslint/array-callback-return": 2,
  /**
   * @desc 禁止构造函数中显式 return 值
   * @descEN Disallow returning a value from a constructor
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-constructor-return
   */
  "eslint/no-constructor-return": 2,
  /**
   * @desc 禁止在嵌套代码块中声明变量或函数
   * @descEN Disallow variable or function declarations in nested blocks
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-inner-declarations
   */
  "eslint/no-inner-declarations": 2,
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
   * @desc 禁止自身比较
   * @descEN Disallow self-comparison
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-self-compare
   */
  "eslint/no-self-compare": 2,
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
   * @desc 强制使用 === 和 !==
   * @descEN Require the use of `===` and `!==`
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/eqeqeq
   */
  "eslint/eqeqeq": 2,
  /**
   * @desc 限制代码块嵌套深度
   * @descEN Enforce a maximum depth that blocks can be nested
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/max-depth
   */
  "eslint/max-depth": [2, 5],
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
   * @desc 禁止重复声明变量
   * @descEN Disallow variable redeclaration
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-redeclare
   */
  "eslint/no-redeclare": 2,
  /**
   * @desc 禁止多余的 return
   * @descEN Disallow redundant return statements
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-useless-return
   */
  "eslint/no-useless-return": 2,
  /**
   * @desc 强制使用 parseInt 时指定基数
   * @descEN Require the use of the second argument in `parseInt()`
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/radix
   */
  "eslint/radix": 2,
  /**
   * @desc 要求 Symbol 描述
   * @descEN Require symbol descriptions
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/symbol-description
   */
  "eslint/symbol-description": 2,
  // Perf
  /**
   * @desc 禁止不必要的函数调用
   * @descEN Disallow unnecessary calls to `.call()` and `.apply()`
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-useless-call
   */
  "eslint/no-useless-call": 2,
  // Restriction
  /**
   * @desc 禁止在定义之前使用变量
   * @descEN Disallow the use of variables before they are defined
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-use-before-define
   */
  "eslint/no-use-before-define": [
    2,
    { functions: false, classes: false, variables: false, allowNamedExports: false },
  ],
  /**
   * @desc 要求 switch 语句中有 default 分支
   * @descEN Require `default` case in switch statements
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/default-case
   */
  "eslint/default-case": 2,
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
   * @desc 禁止使用 == 与 null 比较
   * @descEN Disallow `==` and `!=` comparisons against `null`
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-eq-null
   */
  "eslint/no-eq-null": 2,
  /**
   * @desc 禁止重新分配函数参数
   * @descEN Disallow reassigning function parameters
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-param-reassign
   */
  "eslint/no-param-reassign": 2,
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
   * @desc 禁止使用逗号表达式
   * @descEN Disallow comma operators
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-sequences
   */
  "eslint/no-sequences": 2,
  /**
   * @desc 禁止使用 var
   * @descEN Require `let` or `const` instead of `var`
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-var
   */
  "eslint/no-var": 2,
  // Style
  /**
   * @desc 禁止重复导入
   * @descEN Disallow duplicate imports
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-duplicate-imports
   */
  "eslint/no-duplicate-imports": 2,
  /**
   * @desc 禁止在字符串中使用模板字面量占位符
   * @descEN Disallow template literal placeholder syntax in regular strings
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-template-curly-in-string
   */
  "eslint/no-template-curly-in-string": 2,
  /**
   * @desc 强制花括号风格
   * @descEN Require or disallow braces around all control statements
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/curly
   */
  "eslint/curly": 2,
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
   * @desc 要求构造函数名以大写字母开头
   * @descEN Require constructor names to begin with a capital letter
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/new-cap
   */
  "eslint/new-cap": [
    2,
    { capIsNew: false },
  ],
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
   * @desc 禁止多行字符串
   * @descEN Disallow multiline strings
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-multi-str
   */
  "eslint/no-multi-str": 2,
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
   * @desc 禁止不必要的计算属性键
   * @descEN Disallow unnecessary computed property keys
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-useless-computed-key
   */
  "eslint/no-useless-computed-key": 2,
  /**
   * @desc 强制变量声明风格
   * @descEN Enforce the use of `let` or `const` or `var` per declaration
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/one-var
   */
  "eslint/one-var": [2, "never"],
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
   * @desc 优先使用数字字面量
   * @descEN Disallow `parseInt()` and `Number.parseInt()` in favor of binary, octal, and hexadecimal literals
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/prefer-numeric-literals
   */
  "eslint/prefer-numeric-literals": 2,
  /**
   * @desc 优先使用对象展开运算符
   * @descEN Disallow using `Object.assign()` with an object literal as the first argument
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/prefer-object-spread
   */
  "eslint/prefer-object-spread": 2,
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
  // Suspicious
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
   * @desc 禁止不必要的三元表达式
   * @descEN Disallow ternary operators when simpler alternatives exist
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-unneeded-ternary
   */
  "eslint/no-unneeded-ternary": 2,
  /**
   * @desc 禁止重抛自定义错误时丢失原始错误
   * @descEN Disallow losing originally caught error when re-throwing custom errors
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/preserve-caught-error
   */
  "eslint/preserve-caught-error": 1,
};
