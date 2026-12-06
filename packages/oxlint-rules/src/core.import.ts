import type { PawoverOxlintRuleMap } from "./config.ts";

/**
 * `import` 组原生规则表（oxlint 1.96.0）
 *
 * 覆盖 `import` 插件全部 33 条规则，按 category 分段；`import/no-empty-named-blocks`、`import/no-self-import`、`import/no-cycle` 为人工显式开启，其余行沿用既有预设与 Oxlint 默认口径。
 */
export const importRules: PawoverOxlintRuleMap = {
  // Correctness
  /**
   * @desc 导入默认导出时，若目标模块没有默认导出则报告
   * @descEN If a default import is requested, this rule will report if there is no default export in the imported module.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/import/default
   */
  "import/default": 2,
  /**
   * @desc 校验通过命名空间导入访问的成员在解引用时确实存在
   * @descEN Enforces names exist at the time they are dereferenced, when imported as a full namespace (i.e. import * as foo from './foo'; foo.bar(); will report if bar is not exported by ./foo.). Will report at the import declaration if there are no exported names found. Also, will report for computed references (i.e. foo["bar"]()). Reports on assignment to a member of an imported namespace.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/import/namespace
   */
  "import/namespace": 2,
  // Suspicious
  /**
   * @desc 禁止使用绝对路径导入模块
   * @descEN Forbid the import of modules using absolute paths.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/import/no-absolute-path
   */
  "import/no-absolute-path": 0,
  /**
   * @desc 禁止空的命名导入块
   * @descEN Enforces that named import blocks are not empty.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/import/no-empty-named-blocks
   */
  "import/no-empty-named-blocks": 2,
  /**
   * @desc 禁止用命名导出的名称作为默认导入的局部名称
   * @descEN Reports use of an exported name as the locally imported name of a default export. This happens when an imported default export is assigned a name that conflicts with a named export from the same module.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/import/no-named-as-default
   */
  "import/no-named-as-default": 0,
  /**
   * @desc 禁止通过默认导出访问同模块的命名导出
   * @descEN Reports the use of an exported name (named export) as a property on the default export. This occurs when trying to access a named export through the default export, which is incorrect.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/import/no-named-as-default-member
   */
  "import/no-named-as-default-member": 0,
  /**
   * @desc 禁止模块导入自身
   * @descEN Forbids a module from importing itself. This can sometimes happen accidentally, especially during refactoring.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/import/no-self-import
   */
  "import/no-self-import": 2,
  /**
   * @desc 禁止仅执行副作用而不赋值的导入
   * @descEN This rule aims to remove modules with side-effects by reporting when a module is imported but not assigned.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/import/no-unassigned-import
   */
  "import/no-unassigned-import": 0,
  // Pedantic
  /**
   * @desc 限制模块的依赖数量，仅统计 import 语句
   * @descEN Forbid modules to have too many dependencies (import statements only).
   * @see https://oxc.rs/docs/guide/usage/linter/rules/import/max-dependencies
   */
  "import/max-dependencies": 0,
  // Restriction
  /**
   * @desc 强制或禁止在导入路径中使用指定文件扩展名
   * @descEN Some file resolve algorithms allow you to omit the file extension within the import source path. For example the node resolver (which does not yet support ESM/import) can resolve ./foo/bar to the absolute path /User/someone/foo/bar.js because the .js extension is resolved automatically by default in CJS. Depending on the resolver you can configure more extensions to get resolved automatically. In order to provide a consistent use of file extensions across your code base, this rule can enforce or disallow the use of certain file extensions.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/import/extensions
   */
  "import/extensions": 0,
  /**
   * @desc 禁止使用 AMD 的 require 与 define 调用
   * @descEN Forbids the use of AMD require and define calls.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/import/no-amd
   */
  "import/no-amd": 0,
  /**
   * @desc 禁止使用 CommonJS 的 require、module.exports 与 exports
   * @descEN Forbids the use of CommonJS require calls. Also forbids module.exports and exports.*.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/import/no-commonjs
   */
  "import/no-commonjs": 0,
  /**
   * @desc 禁止循环依赖
   * @descEN Disallow cyclic dependencies. The rule ensures that there is no resolvable path back to this module via its dependencies.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/import/no-cycle
   */
  "import/no-cycle": 2,
  /**
   * @desc 禁止模块使用默认导出
   * @descEN Disallow modules from having default exports.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/import/no-default-export
   */
  "import/no-default-export": 0,
  /**
   * @desc 禁止使用表达式作为 require 或 import 的模块参数
   * @descEN Forbids imports that use an expression for the module argument. This includes dynamically resolved paths in require or import statements.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/import/no-dynamic-require
   */
  "import/no-dynamic-require": 0,
  /**
   * @desc 禁止用相对路径导入父级目录的模块
   * @descEN Forbids importing modules from parent directories using relative paths.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/import/no-relative-parent-imports
   */
  "import/no-relative-parent-imports": 0,
  /**
   * @desc 禁止在 import 或 require 中直接使用 Webpack loader 语法
   * @descEN Forbids using Webpack loader syntax directly in import or require statements.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/import/no-webpack-loader-syntax
   */
  "import/no-webpack-loader-syntax": 0,
  /**
   * @desc 警告可能被误解析为脚本而非 ES 模块的文件
   * @descEN Warn if a module could be mistakenly parsed as a script instead of as a pure ES module.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/import/unambiguous
   */
  "import/unambiguous": 0,
  // Style
  /**
   * @desc 强制类型导入的标记风格保持一致（顶级或内联）
   * @descEN Enforce consistent style for type-only import specifiers (top-level vs inline)
   * @see https://oxc.rs/docs/guide/usage/linter/rules/import/consistent-type-specifier-style
   */
  "import/consistent-type-specifier-style": [2, "prefer-top-level"],
  /**
   * @desc 要求所有导出声明位于文件底部
   * @descEN This rule enforces that all exports are declared at the bottom of the file. This rule will report any export declarations that comes before any non-export statements.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/import/exports-last
   */
  "import/exports-last": 0,
  /**
   * @desc 确保所有 import 语句在文件顶部
   * @descEN Ensure all imports are at the top of the file
   * @see https://oxc.rs/docs/guide/usage/linter/rules/import/first
   */
  "import/first": 2,
  /**
   * @desc 要求命名导出集中声明，且同一文件只做一次 CommonJS 导出赋值
   * @descEN Reports when named exports are not grouped together in a single export declaration or when multiple assignments to CommonJS module.exports or exports object are present in a single file.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/import/group-exports
   */
  "import/group-exports": 0,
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
   * @desc 禁止匿名默认导出
   * @descEN Reports if a module's default export is unnamed. This includes several types of unnamed data types; literals, object expressions, arrays, anonymous functions, arrow functions, and anonymous class declarations.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/import/no-anonymous-default-export
   */
  "import/no-anonymous-default-export": 0,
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
  /**
   * @desc 禁止命名导出
   * @descEN Prohibit named exports.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/import/no-named-export
   */
  "import/no-named-export": 0,
  /**
   * @desc 禁止使用命名空间通配符导入
   * @descEN Enforce a convention of not using namespaced (a.k.a. "wildcard" *) imports.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/import/no-namespace
   */
  "import/no-namespace": 0,
  /**
   * @desc 禁止使用 Node.js 内置模块
   * @descEN Forbid the use of Node.js builtin modules. Can be useful for client-side web projects that do not have access to those modules.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/import/no-nodejs-modules
   */
  "import/no-nodejs-modules": 0,
  /**
   * @desc 检查模块是否存在默认导出
   * @descEN Checks whether there is a default export.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/import/prefer-default-export
   */
  "import/prefer-default-export": 0,
  // Nursery
  /**
   * @desc 检查重复名称或重复默认导出等异常导出
   * @descEN Reports funny business with exports, like repeated exports of names or defaults.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/import/export
   */
  "import/export": 0,
  /**
   * @desc 校验所有命名导入都存在于目标模块的命名导出中
   * @descEN Verifies that all named imports are part of the set of named exports in the referenced module.
   * @see https://oxc.rs/docs/guide/usage/linter/rules/import/named
   */
  "import/named": 0,
};
