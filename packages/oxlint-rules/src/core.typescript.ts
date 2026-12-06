import type { PawoverOxlintRuleMap } from "./config.ts";

/**
 * `typescript` 组原生规则表（oxlint 1.96.0）
 *
 * 覆盖 `typescript` 插件 113 条规则与 8 条由 `eslint/*` 承载的扩展规则，按 category 分段；既有预设值原样保留，其余按 Oxlint 默认。
 */
export const typescriptRules: PawoverOxlintRuleMap = {
  // Correctness
  /**
   * @desc 禁止类成员重复
   * @descEN Disallow duplicate class members
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-dupe-class-members
   */
  "eslint/no-dupe-class-members": 2,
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
   * @desc 禁止 await 非 Thenable 的值
   * @descEN This rule disallows awaiting a value that is not a Thenable.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/await-thenable
   */
  "typescript/await-thenable": 0,
  /**
   * @desc 禁止对数组值使用 delete 操作符
   * @descEN Disallow using the delete operator on array values
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-array-delete
   */
  "typescript/no-array-delete": 2,
  /**
   * @desc 要求 toString() 与 toLocaleString() 只用于字符串化后信息有用的对象
   * @descEN This rule requires toString() and toLocaleString() calls to only be called on objects which provide useful information when stringified.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-base-to-string
   */
  "typescript/no-base-to-string": 0,
  /**
   * @desc 禁止重复的枚举成员值
   * @descEN Disallow duplicate enum member values
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-duplicate-enum-values
   */
  "typescript/no-duplicate-enum-values": 2,
  /**
   * @desc 禁止联合或交叉类型中重复的成员
   * @descEN This rule disallows duplicate constituents of union or intersection types.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-duplicate-type-constituents
   */
  "typescript/no-duplicate-type-constituents": 0,
  /**
   * @desc 禁止多余的非空断言
   * @descEN Disallow extra non-null assertions.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-extra-non-null-assertion
   */
  "typescript/no-extra-non-null-assertion": 0,
  /**
   * @desc 禁止未处理结果的悬浮 Promise
   * @descEN This rule disallows "floating" Promises in TypeScript code, which is a Promise that is created without any code to handle its resolution or rejection.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-floating-promises
   */
  "typescript/no-floating-promises": 0,
  /**
   * @desc 禁止用 for-in 遍历数组
   * @descEN This rule disallows iterating over an array with a for-in loop.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-for-in-array
   */
  "typescript/no-for-in-array": 0,
  /**
   * @desc 禁止使用类似 eval 的函数
   * @descEN Disallow the use of eval()-like functions
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-implied-eval
   */
  "typescript/no-implied-eval": 2,
  /**
   * @desc 禁止对已是 void 或 undefined 的值使用 void 运算符
   * @descEN This rule disallows the void operator when its argument is already of type void or undefined.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-meaningless-void-operator
   */
  "typescript/no-meaningless-void-operator": 0,
  /**
   * @desc 约束 new 与 constructor 的定义用法
   * @descEN Enforces valid definitions of new and constructor. This rule prevents classes from defining a method named new, interfaces from defining a method named constructor, and interfaces from defining a construct signature that returns the interface itself.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-misused-new
   */
  "typescript/no-misused-new": 0,
  /**
   * @desc 禁止展开运算符可能导致意外行为的使用
   * @descEN Disallow using the spread operator when it might cause unexpected behavior
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-misused-spread
   */
  "typescript/no-misused-spread": 2,
  /**
   * @desc 禁止可选链表达式后的非空断言
   * @descEN Disallow non-null assertions after an optional chain expression
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-non-null-asserted-optional-chain
   */
  "typescript/no-non-null-asserted-optional-chain": 2,
  /**
   * @desc 禁止联合或交叉类型中冗余的成员
   * @descEN This rule disallows type constituents of unions and intersections that are redundant.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-redundant-type-constituents
   */
  "typescript/no-redundant-type-constituents": 0,
  /**
   * @desc 禁止别名 this
   * @descEN Disallow aliasing this
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-this-alias
   */
  "typescript/no-this-alias": [
    2,
    { allowDestructuring: true },
  ],
  /**
   * @desc 禁止对参数属性做多余赋值
   * @descEN Prevents unnecessary assignment of parameter properties.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-unnecessary-parameter-property-assignment
   */
  "typescript/no-unnecessary-parameter-property-assignment": 0,
  /**
   * @desc 禁止不安全的声明合并
   * @descEN Disallow unsafe declaration merging.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-unsafe-declaration-merging
   */
  "typescript/no-unsafe-declaration-merging": 0,
  /**
   * @desc 要求一元否定运算作用于数字
   * @descEN Require unary negation to take a number
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-unsafe-unary-minus
   */
  "typescript/no-unsafe-unary-minus": 2,
  /**
   * @desc 禁止永远不会生效的默认赋值
   * @descEN Disallow default assignments that can never be used.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-useless-default-assignment
   */
  "typescript/no-useless-default-assignment": 0,
  /**
   * @desc 禁止对模块无影响的空导出
   * @descEN Disallow empty exports that don't change anything in a module file.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-useless-empty-export
   */
  "typescript/no-useless-empty-export": 0,
  /**
   * @desc 禁止使用令人困惑的内置基本类型包装器
   * @descEN Disallow using confusing built-in primitive class wrappers
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-wrapper-object-types
   */
  "typescript/no-wrapper-object-types": 2,
  /**
   * @desc 要求使用 as const 代替字面量类型
   * @descEN Enforce the use of as const over literal types.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/prefer-as-const
   */
  "typescript/prefer-as-const": 0,
  /**
   * @desc 要求使用 namespace 关键字而非 module 关键字
   * @descEN Require using namespace keyword over module keyword
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/prefer-namespace-keyword
   */
  "typescript/prefer-namespace-keyword": 2,
  /**
   * @desc 要求调用 Array#sort() 时传入比较函数
   * @descEN This rule requires Array#sort() to be called with a comparison function.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/require-array-sort-compare
   */
  "typescript/require-array-sort-compare": 0,
  /**
   * @desc 限制模板字符串中允许的类型
   * @descEN This rule restricts the types allowed in template literal expressions.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/restrict-template-expressions
   */
  "typescript/restrict-template-expressions": 0,
  /**
   * @desc 禁止某些三斜线指令，推荐使用 ES6 导入声明
   * @descEN Disallow certain triple slash directives in favor of ES6-style import declarations
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/triple-slash-reference
   */
  "typescript/triple-slash-reference": [
    2,
    { path: "never", types: "always", lib: "always" },
  ],
  /**
   * @desc 要求未绑定的方法在正确的 this 上下文中调用
   * @descEN This rule enforces that unbound methods are called with their expected scope.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/unbound-method
   */
  "typescript/unbound-method": 0,
  // Suspicious
  /**
   * @desc 要求函数中的 return 行为一致
   * @descEN Enforce consistent return behavior in functions.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/consistent-return
   */
  "typescript/consistent-return": 0,
  /**
   * @desc 禁止在易混淆位置使用非空断言
   * @descEN Disallow non-null assertion in locations that may be confusing.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-confusing-non-null-assertion
   */
  "typescript/no-confusing-non-null-assertion": 0,
  /**
   * @desc 禁止只含静态成员或只有构造函数的类
   * @descEN This rule reports when a class has no non-static members, such as for a class used exclusively as a static namespace. This rule also reports classes that have only a constructor and no fields. Those classes can generally be replaced with a standalone function.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-extraneous-class
   */
  "typescript/no-extraneous-class": 0,
  /**
   * @desc 禁止解析为 {} 空对象类型的类型操作
   * @descEN Disallows type operations that resolve to the empty object type {}. This includes generic type references and intersections, but excludes mapped types whose keys have not yet been resolved.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-generated-empty-object-type
   */
  "typescript/no-generated-empty-object-type": 0,
  /**
   * @desc 禁止空值合并运算符左操作数中的非空断言
   * @descEN Disallow non-null assertions in the left operand of a nullish coalescing operator
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-non-null-asserted-nullish-coalescing
   */
  "typescript/no-non-null-asserted-nullish-coalescing": 2,
  /**
   * @desc 禁止与布尔字面量进行多余的相等比较
   * @descEN This rule disallows unnecessary equality comparisons with boolean literals.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-unnecessary-boolean-literal-compare
   */
  "typescript/no-unnecessary-boolean-literal-compare": 0,
  /**
   * @desc 禁止不必要的模板表达式
   * @descEN Disallow unnecessary template expressions
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-unnecessary-template-expression
   */
  "typescript/no-unnecessary-template-expression": 2,
  /**
   * @desc 禁止与默认类型参数相同的类型实参
   * @descEN This rule disallows type arguments that are identical to the default type parameter.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-unnecessary-type-arguments
   */
  "typescript/no-unnecessary-type-arguments": 0,
  /**
   * @desc 禁止不改变表达式类型的类型断言
   * @descEN This rule disallows type assertions that do not change the type of an expression.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-unnecessary-type-assertion
   */
  "typescript/no-unnecessary-type-assertion": 0,
  /**
   * @desc 禁止对泛型类型的不必要约束
   * @descEN Disallow unnecessary constraints on generic types
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-unnecessary-type-constraint
   */
  "typescript/no-unnecessary-type-constraint": 2,
  /**
   * @desc 禁止多余的类型转换表达式
   * @descEN Disallow unnecessary type conversion expressions.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-unnecessary-type-conversion
   */
  "typescript/no-unnecessary-type-conversion": 0,
  /**
   * @desc 禁止声明后未实质性使用的类型参数
   * @descEN Disallow type parameters that are declared but not meaningfully used.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-unnecessary-type-parameters
   */
  "typescript/no-unnecessary-type-parameters": 0,
  /**
   * @desc 禁止在需要类实例处赋入结构兼容的值
   * @descEN Disallows using structurally compatible values where an instance of a class or one of its subclasses is expected. It also checks values nested in types such as arrays and promises.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-unsafe-class-instance-assignment
   */
  "typescript/no-unsafe-class-instance-assignment": 0,
  /**
   * @desc 禁止将非枚举值赋值给枚举类型位置
   * @descEN Disallow assigning non-enum values to enum typed locations
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-unsafe-enum-assignment
   */
  "typescript/no-unsafe-enum-assignment": 2,
  /**
   * @desc 禁止将枚举值与枚举之外的值比较
   * @descEN This rule disallows comparing an enum value with a non-enum value.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-unsafe-enum-comparison
   */
  "typescript/no-unsafe-enum-comparison": 0,
  /**
   * @desc 禁止收窄类型的非安全类型断言
   * @descEN Disallows unsafe type assertions that narrow a type.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-unsafe-type-assertion
   */
  "typescript/no-unsafe-type-assertion": 0,
  // Pedantic
  /**
   * @desc 禁止使用 Array 构造函数
   * @descEN Disallow `Array` constructors
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-array-constructor
   */
  "eslint/no-array-constructor": 2,
  /**
   * @desc 禁止重复声明变量
   * @descEN Disallow variable redeclaration
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-redeclare
   */
  "eslint/no-redeclare": 2,
  /**
   * @desc 限制允许使用的 TypeScript 指令注释
   * @descEN This rule lets you set which directive comments you want to allow in your codebase.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/ban-ts-comment
   */
  "typescript/ban-ts-comment": 0,
  /**
   * @desc 禁止使用指定类型并可给出替代方案
   * @descEN This rule bans specific types and can suggest alternatives. Note that it does not ban the corresponding runtime objects from being used.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/ban-types
   */
  "typescript/ban-types": 0,
  /**
   * @desc 要求 void 类型的表达式出现在语句位置
   * @descEN Require expressions of type void to appear in statement position
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-confusing-void-expression
   */
  "typescript/no-confusing-void-expression": [
    2,
    { ignoreArrowShorthand: true, ignoreVoidOperator: false },
  ],
  /**
   * @desc 禁止使用标记为 @deprecated 的代码
   * @descEN Disallow using code marked as @deprecated.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-deprecated
   */
  "typescript/no-deprecated": 0,
  /**
   * @desc 禁止在不设计处理 Promise 的地方使用 Promise
   * @descEN Disallow Promises in places not designed to handle them
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-misused-promises
   */
  "typescript/no-misused-promises": [
    2,
    { checksVoidReturn: false },
  ],
  /**
   * @desc 禁止枚举同时包含字符串与数值成员
   * @descEN This rule disallows enums from having both string and numeric members.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-mixed-enums
   */
  "typescript/no-mixed-enums": 0,
  /**
   * @desc 禁止向函数传入 any 类型的参数
   * @descEN This rule disallows calling a function with an argument which is typed as any.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-unsafe-argument
   */
  "typescript/no-unsafe-argument": 0,
  /**
   * @desc 禁止将 any 类型的值赋给变量或属性
   * @descEN This rule disallows assigning a value with type any to variables and properties.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-unsafe-assignment
   */
  "typescript/no-unsafe-assignment": 0,
  /**
   * @desc 禁止调用 any 类型的值
   * @descEN This rule disallows calling a value with type any.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-unsafe-call
   */
  "typescript/no-unsafe-call": 0,
  /**
   * @desc 禁止使用不安全的原生 Function 类型
   * @descEN Disallow using the unsafe built-in Function type
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-unsafe-function-type
   */
  "typescript/no-unsafe-function-type": 2,
  /**
   * @desc 禁止访问 any 类型值的成员
   * @descEN This rule disallows member access on a value with type any.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-unsafe-member-access
   */
  "typescript/no-unsafe-member-access": 0,
  /**
   * @desc 禁止从函数返回 any 类型的值
   * @descEN This rule disallows returning a value with type any from a function.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-unsafe-return
   */
  "typescript/no-unsafe-return": 0,
  /**
   * @desc 禁止抛出非 Error 值作为异常
   * @descEN Disallow throwing non-Error values as exceptions
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/only-throw-error
   */
  "typescript/only-throw-error": [
    2,
    {
      allow: [
        { from: "package", package: "@tanstack/router-core", name: "Redirect" },
      ],
    },
  ],
  /**
   * @desc 要求枚举成员显式初始化
   * @descEN Require each enum member value to be explicitly initialized.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/prefer-enum-initializers
   */
  "typescript/prefer-enum-initializers": 0,
  /**
   * @desc 要求使用 .includes() 代替 .indexOf() !== -1 或正则 test()
   * @descEN Enforce using .includes() instead of .indexOf() !== -1 or /regex/.test().
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/prefer-includes
   */
  "typescript/prefer-includes": 0,
  /**
   * @desc 要求使用 ?? 代替 || 或条件表达式处理可能为 null 或 undefined 的值
   * @descEN Enforce using the nullish coalescing operator (??) instead of logical OR (||) or conditional expressions when the left operand might be null or undefined.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/prefer-nullish-coalescing
   */
  "typescript/prefer-nullish-coalescing": 0,
  /**
   * @desc 要求向 Promise.reject() 传入 Error 对象
   * @descEN This rule enforces passing an Error object to Promise.reject().
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/prefer-promise-reject-errors
   */
  "typescript/prefer-promise-reject-errors": 0,
  /**
   * @desc 要求函数与方法参数使用只读兼容类型
   * @descEN Require function and method parameters to use readonly-compatible types.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/prefer-readonly-parameter-types
   */
  "typescript/prefer-readonly-parameter-types": 0,
  /**
   * @desc 要求使用 @ts-expect-error 代替 @ts-ignore
   * @descEN Enforce using @ts-expect-error over @ts-ignore.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/prefer-ts-expect-error
   */
  "typescript/prefer-ts-expect-error": 0,
  /**
   * @desc 强制 get 类型应可赋值给其对应的 set 类型
   * @descEN Enforce that get() types should be assignable to their equivalent set() type
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/related-getter-setter-pairs
   */
  "typescript/related-getter-setter-pairs": 2,
  /**
   * @desc 禁止没有 await 表达式的 async 函数
   * @descEN This rule disallows async functions which do not have an await expression.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/require-await
   */
  "typescript/require-await": 0,
  /**
   * @desc 要求加法两侧操作数类型相同且为 number、string 或 any
   * @descEN This rule requires both operands of addition to be the same type and be number, string, or any.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/restrict-plus-operands
   */
  "typescript/restrict-plus-operands": 0,
  /**
   * @desc 要求 async 函数中 await 值的返回方式一致
   * @descEN This rule enforces consistent returning of awaited values from async functions.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/return-await
   */
  "typescript/return-await": 0,
  /**
   * @desc 禁止在布尔表达式中使用特定类型
   * @descEN Disallow certain types in boolean expressions.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/strict-boolean-expressions
   */
  "typescript/strict-boolean-expressions": 0,
  /**
   * @desc 禁止在期望 void 返回处返回非 void 值
   * @descEN Disallow returning non-void values where a void return is expected.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/strict-void-return
   */
  "typescript/strict-void-return": 0,
  /**
   * @desc 要求对联合类型做穷尽 switch
   * @descEN This rule requires switch statements to be exhaustive when switching on union types.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/switch-exhaustiveness-check
   */
  "typescript/switch-exhaustiveness-check": 0,
  // Restriction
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
   * @desc 要求函数显式标注返回类型
   * @descEN This rule enforces that functions have an explicit return type annotation.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/explicit-function-return-type
   */
  "typescript/explicit-function-return-type": 0,
  /**
   * @desc 要求类成员显式标注访问修饰符
   * @descEN Require explicit accessibility modifiers on class properties and methods.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/explicit-member-accessibility
   */
  "typescript/explicit-member-accessibility": 0,
  /**
   * @desc 要求导出函数与类公开方法显式标注参数和返回类型
   * @descEN Require explicit return and argument types on exported functions' and classes' public class methods.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/explicit-module-boundary-types
   */
  "typescript/explicit-module-boundary-types": 0,
  /**
   * @desc 禁止对计算属性使用 delete 运算符
   * @descEN Disallow using the delete operator on computed key expressions.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-dynamic-delete
   */
  "typescript/no-dynamic-delete": 0,
  /**
   * @desc 禁止意外使用空对象类型
   * @descEN Disallow accidentally using the "empty object" type
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-empty-object-type
   */
  "typescript/no-empty-object-type": [
    2,
    { allowInterfaces: "with-single-extends" },
  ],
  /**
   * @desc 禁止 any 类型
   * @descEN Disallow the any type
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-explicit-any
   */
  "typescript/no-explicit-any": [
    2,
    { fixToUnknown: true, ignoreRestArgs: true },
  ],
  /**
   * @desc 强制当导入只有内联类型限定符时使用顶级 import type 限定符
   * @descEN Enforce the use of top-level import type qualifier when an import only has specifiers with inline type qualifiers
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-import-type-side-effects
   */
  "typescript/no-import-type-side-effects": 2,
  /**
   * @desc 禁止在泛型或返回类型之外使用 void 类型
   * @descEN Disallow void type outside of generic or return types
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-invalid-void-type
   */
  "typescript/no-invalid-void-type": 2,
  /**
   * @desc 禁止 TypeScript 命名空间
   * @descEN Disallow TypeScript namespaces
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-namespace
   */
  "typescript/no-namespace": [
    2,
    { allowDeclarations: true, allowDefinitionFiles: true },
  ],
  /**
   * @desc 禁止使用 ! 后缀非空断言
   * @descEN Disallow non-null assertions using the ! postfix operator.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-non-null-assertion
   */
  "typescript/no-non-null-assertion": 0,
  /**
   * @desc 禁止调用 require()
   * @descEN Disallow invocation of require()
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-require-imports
   */
  "typescript/no-require-imports": 2,
  /**
   * @desc 禁止使用指定类型
   * @descEN Disallow certain types from being used.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-restricted-types
   */
  "typescript/no-restricted-types": 0,
  /**
   * @desc 禁止在 import 语句之外使用 require
   * @descEN Disallow require statements except in import statements.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-var-requires
   */
  "typescript/no-var-requires": 0,
  /**
   * @desc 对非空类型优先使用非空断言而非显式类型转换
   * @descEN This rule prefers a non-null assertion over an explicit type cast for non-nullable types.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/non-nullable-type-assertion-style
   */
  "typescript/non-nullable-type-assertion-style": 0,
  /**
   * @desc 要求枚举成员值为字面量
   * @descEN Explicit enum values must only be literal values (string, number, boolean, etc.).
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/prefer-literal-enum-member
   */
  "typescript/prefer-literal-enum-member": 0,
  /**
   * @desc 要求返回 Promise 的函数或方法标记为 async
   * @descEN This rule requires any function or method that returns a Promise to be marked as async.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/promise-function-async
   */
  "typescript/promise-function-async": 0,
  /**
   * @desc 要求 catch 回调变量使用 unknown 而非 any
   * @descEN This rule enforces using unknown for catch clause variables instead of any.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/use-unknown-in-catch-callback-variable
   */
  "typescript/use-unknown-in-catch-callback-variable": 0,
  // Style
  /**
   * @desc 强制默认参数放在最后
   * @descEN Require default parameters to be last
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/default-param-last
   */
  "eslint/default-param-last": 2,
  /**
   * @desc 要求函数重载签名连续
   * @descEN Require that function overload signatures be consecutive
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/adjacent-overload-signatures
   */
  "typescript/adjacent-overload-signatures": 2,
  /**
   * @desc 要求一致使用 T[] 或 Array<T>
   * @descEN Require consistently using either T[] or Array<T> for arrays
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/array-type
   */
  "typescript/array-type": 2,
  /**
   * @desc 禁止 tslint:<rule-flag> 注释
   * @descEN This rule disallows tslint:<rule-flag> comments.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/ban-tslint-comment
   */
  "typescript/ban-tslint-comment": 0,
  /**
   * @desc 强制类上的字面量以一致风格暴露
   * @descEN Enforce that literals on classes are exposed in a consistent style
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/class-literal-property-style
   */
  "typescript/class-literal-property-style": [2, "fields"],
  /**
   * @desc 要求泛型类构造时的类型参数统一写在左侧或右侧
   * @descEN When constructing a generic class, you can specify the type arguments on either the left-hand side (as a type annotation) or the right-hand side (as part of the constructor call).
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/consistent-generic-constructors
   */
  "typescript/consistent-generic-constructors": 0,
  /**
   * @desc 要求统一使用 Record 或索引签名类型
   * @descEN Choose between requiring either Record type or indexed signature types.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/consistent-indexed-object-style
   */
  "typescript/consistent-indexed-object-style": 0,
  /**
   * @desc 强制类型断言风格一致
   * @descEN Enforce consistent usage of type assertions
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/consistent-type-assertions
   */
  "typescript/consistent-type-assertions": 2,
  /**
   * @desc 强制类型定义一致使用 interface 或 type
   * @descEN Enforce type definitions to consistently use either interface or type
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/consistent-type-definitions
   */
  "typescript/consistent-type-definitions": [2, "interface"],
  /**
   * @desc 强制一致使用 type 导出
   * @descEN Enforce consistent usage of type exports
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/consistent-type-exports
   */
  "typescript/consistent-type-exports": 2,
  /**
   * @desc 强制一致使用 type 导入
   * @descEN Enforce consistent usage of type imports
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/consistent-type-imports
   */
  "typescript/consistent-type-imports": [
    2,
    { fixStyle: "inline-type-imports" },
  ],
  /**
   * @desc 在属性访问可安全写成 obj.prop 时要求使用点号
   * @descEN Enforce dot notation whenever property access can be written safely as obj.prop.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/dot-notation
   */
  "typescript/dot-notation": 0,
  /**
   * @desc 强制使用特定的方法签名语法
   * @descEN Enforce using a particular method signature syntax
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/method-signature-style
   */
  "typescript/method-signature-style": 2,
  /**
   * @desc 禁止声明空接口
   * @descEN Disallow the declaration of empty interfaces.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-empty-interface
   */
  "typescript/no-empty-interface": 0,
  /**
   * @desc 禁止对初始化为数字、字符串或布尔值的变量或参数使用显式类型声明
   * @descEN Disallow explicit type declarations for variables or parameters initialized to a number, string, or boolean
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-inferrable-types
   */
  "typescript/no-inferrable-types": [
    2,
    { ignoreParameters: true, ignoreProperties: true },
  ],
  /**
   * @desc 禁止对已在作用域内的名称重复使用命名空间限定符
   * @descEN Disallow namespace qualifiers when the referenced name is already in scope.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-unnecessary-qualifier
   */
  "typescript/no-unnecessary-qualifier": 0,
  /**
   * @desc 要求或禁止类构造函数使用参数属性
   * @descEN Requires or disallows parameter properties in class constructors.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/parameter-properties
   */
  "typescript/parameter-properties": 0,
  /**
   * @desc 强制使用 Array.prototype.find 而不是 filter 后跟 [0]
   * @descEN Enforce the use of Array.prototype.find() over Array.prototype.filter() followed by [0]
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/prefer-find
   */
  "typescript/prefer-find": 2,
  /**
   * @desc 要求使用 for...of 代替简单下标的 for 循环
   * @descEN Enforces the use of a for...of loop instead of a for loop with simple iteration.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/prefer-for-of
   */
  "typescript/prefer-for-of": 0,
  /**
   * @desc 强制使用函数类型替代带调用签名的接口
   * @descEN Enforce using function types instead of interfaces with call signatures
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/prefer-function-type
   */
  "typescript/prefer-function-type": 2,
  /**
   * @desc 要求从未重新赋值的类成员标记为 readonly
   * @descEN Require class members that are never reassigned to be marked readonly.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/prefer-readonly
   */
  "typescript/prefer-readonly": 0,
  /**
   * @desc 要求 Array#reduce() 使用类型参数而非类型转换指定累加器类型
   * @descEN This rule prefers using a type parameter for the accumulator in Array#reduce() instead of casting.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/prefer-reduce-type-parameter
   */
  "typescript/prefer-reduce-type-parameter": 0,
  /**
   * @desc 提取正则匹配时优先使用 RegExp#exec() 而非 String#match()
   * @descEN Prefer RegExp#exec() over String#match() when extracting a regex match.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/prefer-regexp-exec
   */
  "typescript/prefer-regexp-exec": 0,
  /**
   * @desc 要求返回类型尽可能使用 this 类型
   * @descEN This rule enforces using this types for return types when possible.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/prefer-return-this-type
   */
  "typescript/prefer-return-this-type": 0,
  /**
   * @desc 优先使用 startsWith 与 endsWith 而非手工边界判断
   * @descEN Prefer startsWith and endsWith over manual string boundary checks.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/prefer-string-starts-ends-with
   */
  "typescript/prefer-string-starts-ends-with": 0,
  /**
   * @desc 禁止可合并为一个签名的重载签名
   * @descEN Disallow overload signatures that can be unified into one.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/unified-signatures
   */
  "typescript/unified-signatures": 0,
  // Nursery
  /**
   * @desc 禁止基于类型信息恒为真、恒为假或恒为 nullish 的条件
   * @descEN Disallow conditions that are always truthy, always falsy, or always nullish based on TypeScript's type information.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-unnecessary-condition
   */
  "typescript/no-unnecessary-condition": 0,
  /**
   * @desc 要求使用简洁的可选链表达式代替链式 &&、取反的 || 或空对象判断
   * @descEN Enforce using concise optional chain expressions instead of chained logical AND operators, negated logical OR operators, or empty objects.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/prefer-optional-chain
   */
  "typescript/prefer-optional-chain": 0,
};
