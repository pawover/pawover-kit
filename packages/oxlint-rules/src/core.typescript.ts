import type { PawoverOxlintRuleMap } from "./config.ts";

/**
 * `typescript` 组原生规则预设
 *
 * 规则值在编写期参考 `@pawover/kit-eslint-rules` 的 `core.typescript.ts`。
 * 扩展规则在 Oxlint 中由 `eslint/*` 承载，其余由 `typescript/*` 承载。
 * 无原生实现的启用规则见 `unsupported.ts`。
 */
export const typescriptRules: PawoverOxlintRuleMap = {
  // Correctness
  /**
   * @desc 禁止对数组值使用 delete 操作符
   * @descEN Disallow using the delete operator on array values
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-array-delete
   */
  "typescript/no-array-delete": 2,
  /**
   * @desc 禁止类成员重复
   * @descEN Disallow duplicate class members
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-dupe-class-members
   */
  "eslint/no-dupe-class-members": 2,
  /**
   * @desc 禁止重复的枚举成员值
   * @descEN Disallow duplicate enum member values
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-duplicate-enum-values
   */
  "typescript/no-duplicate-enum-values": 2,
  /**
   * @desc 禁止使用类似 eval 的函数
   * @descEN Disallow the use of eval()-like functions
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-implied-eval
   */
  "typescript/no-implied-eval": 2,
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
   * @desc 禁止别名 this
   * @descEN Disallow aliasing this
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-this-alias
   */
  "typescript/no-this-alias": [
    2,
    { allowDestructuring: true },
  ],
  /**
   * @desc 要求一元否定运算作用于数字
   * @descEN Require unary negation to take a number
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-unsafe-unary-minus
   */
  "typescript/no-unsafe-unary-minus": 2,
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
   * @desc 禁止使用令人困惑的内置基本类型包装器
   * @descEN Disallow using confusing built-in primitive class wrappers
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-wrapper-object-types
   */
  "typescript/no-wrapper-object-types": 2,
  /**
   * @desc 要求使用 namespace 关键字而非 module 关键字
   * @descEN Require using namespace keyword over module keyword
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/prefer-namespace-keyword
   */
  "typescript/prefer-namespace-keyword": 2,
  /**
   * @desc 禁止某些三斜线指令，推荐使用 ES6 导入声明
   * @descEN Disallow certain triple slash directives in favor of ES6-style import declarations
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/triple-slash-reference
   */
  "typescript/triple-slash-reference": [
    2,
    { path: "never", types: "always", lib: "always" },
  ],
  // Pedantic
  /**
   * @desc 禁止使用 Array 构造函数
   * @descEN Disallow `Array` constructors
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-array-constructor
   */
  "eslint/no-array-constructor": 2,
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
   * @desc 禁止在不设计处理 Promise 的地方使用 Promise
   * @descEN Disallow Promises in places not designed to handle them
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-misused-promises
   */
  "typescript/no-misused-promises": [
    2,
    { checksVoidReturn: false },
  ],
  /**
   * @desc 禁止重复声明变量
   * @descEN Disallow variable redeclaration
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-redeclare
   */
  "eslint/no-redeclare": 2,
  /**
   * @desc 禁止使用不安全的原生 Function 类型
   * @descEN Disallow using the unsafe built-in Function type
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-unsafe-function-type
   */
  "typescript/no-unsafe-function-type": 2,
  /**
   * @desc 禁止抛出非 Error 值作为异常
   * @descEN Disallow throwing non-Error values as exceptions
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/only-throw-error
   */
  "typescript/only-throw-error": [
    2,
    {
      allow: [
        {
          from: "package",
          package: "@tanstack/router-core",
          name: "Redirect",
        },
      ],
    },
  ],
  /**
   * @desc 强制 get 类型应可赋值给其对应的 set 类型
   * @descEN Enforce that get() types should be assignable to their equivalent set() type
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/related-getter-setter-pairs
   */
  "typescript/related-getter-setter-pairs": 2,
  // Restriction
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
   * @desc 禁止调用 require()
   * @descEN Disallow invocation of require()
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-require-imports
   */
  "typescript/no-require-imports": 2,
  /**
   * @desc 禁止在定义之前使用变量
   * @descEN Disallow the use of variables before they are defined
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-use-before-define
   */
  "eslint/no-use-before-define": [
    2,
    { functions: false, classes: false, variables: false, allowNamedExports: false },
  ],
  // Style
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
   * @desc 强制类上的字面量以一致风格暴露
   * @descEN Enforce that literals on classes are exposed in a consistent style
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/class-literal-property-style
   */
  "typescript/class-literal-property-style": [2, "fields"],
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
   * @desc 强制默认参数放在最后
   * @descEN Require default parameters to be last
   * @see https://oxc.rs/docs/guide/usage/linter/rules/eslint/default-param-last
   */
  "eslint/default-param-last": 2,
  /**
   * @desc 强制使用特定的方法签名语法
   * @descEN Enforce using a particular method signature syntax
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/method-signature-style
   */
  "typescript/method-signature-style": 2,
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
   * @desc 强制使用 Array.prototype.find 而不是 filter 后跟 [0]
   * @descEN Enforce the use of Array.prototype.find() over Array.prototype.filter() followed by [0]
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/prefer-find
   */
  "typescript/prefer-find": 2,
  /**
   * @desc 强制使用函数类型替代带调用签名的接口
   * @descEN Enforce using function types instead of interfaces with call signatures
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/prefer-function-type
   */
  "typescript/prefer-function-type": 2,
  // Suspicious
  /**
   * @desc 禁止空值合并运算符左操作数中的非空断言
   * @descEN Disallow non-null assertions in the left operand of a nullish coalescing operator
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-non-null-asserted-nullish-coalescing
   */
  "typescript/no-non-null-asserted-nullish-coalescing": 2,
  /**
   * @desc 禁止不必要的模板表达式
   * @descEN Disallow unnecessary template expressions
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-unnecessary-template-expression
   */
  "typescript/no-unnecessary-template-expression": 2,
  /**
   * @desc 禁止对泛型类型的不必要约束
   * @descEN Disallow unnecessary constraints on generic types
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-unnecessary-type-constraint
   */
  "typescript/no-unnecessary-type-constraint": 2,
  /**
   * @desc 禁止将非枚举值赋值给枚举类型位置
   * @descEN Disallow assigning non-enum values to enum typed locations
   * @see https://oxc.rs/docs/guide/usage/linter/rules/typescript/no-unsafe-enum-assignment
   */
  "typescript/no-unsafe-enum-assignment": 2,
};
