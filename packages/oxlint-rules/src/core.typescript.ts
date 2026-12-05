import type { PawoverOxlintRuleMap } from "./config.ts";

/**
 * `typescript` 组原生规则预设
 *
 * 规则值在编写期参考 `@pawover/kit-eslint-rules` 的 `core.typescript.ts`。
 * 扩展规则在 Oxlint 中由 `eslint/*` 承载，其余由 `typescript/*` 承载。
 * 无原生实现的启用规则见 `unsupported.ts`。
 */
export const typescriptRules: PawoverOxlintRuleMap = {
  "typescript/adjacent-overload-signatures": 2,
  "typescript/array-type": 2,
  "typescript/class-literal-property-style": [2, "fields"],
  "typescript/consistent-type-assertions": 2,
  "typescript/consistent-type-definitions": [2, "interface"],
  "typescript/consistent-type-exports": 2,
  "typescript/consistent-type-imports": [
    2,
    { fixStyle: "inline-type-imports" },
  ],
  "eslint/default-param-last": 2,
  "typescript/method-signature-style": 2,
  "eslint/no-array-constructor": 2,
  "typescript/no-array-delete": 2,
  "typescript/no-confusing-void-expression": [
    2,
    { ignoreArrowShorthand: true, ignoreVoidOperator: false },
  ],
  "eslint/no-dupe-class-members": 2,
  "typescript/no-duplicate-enum-values": 2,
  "typescript/no-empty-object-type": [
    2,
    { allowInterfaces: "with-single-extends" },
  ],
  "typescript/no-explicit-any": [
    2,
    { fixToUnknown: true, ignoreRestArgs: true },
  ],
  "typescript/no-implied-eval": 2,
  "typescript/no-import-type-side-effects": 2,
  "typescript/no-inferrable-types": [
    2,
    { ignoreParameters: true, ignoreProperties: true },
  ],
  "typescript/no-invalid-void-type": 2,
  "typescript/no-misused-promises": [
    2,
    { checksVoidReturn: false },
  ],
  "typescript/no-misused-spread": 2,
  "typescript/no-namespace": [
    2,
    { allowDeclarations: true, allowDefinitionFiles: true },
  ],
  "typescript/no-non-null-asserted-nullish-coalescing": 2,
  "typescript/no-non-null-asserted-optional-chain": 2,
  "eslint/no-redeclare": 2,
  "typescript/no-require-imports": 2,
  "typescript/no-this-alias": [
    2,
    { allowDestructuring: true },
  ],
  "typescript/no-unnecessary-template-expression": 2,
  "typescript/no-unnecessary-type-constraint": 2,
  "typescript/no-unsafe-enum-assignment": 2,
  "typescript/no-unsafe-function-type": 2,
  "typescript/no-unsafe-unary-minus": 2,
  "eslint/no-unused-expressions": [
    1,
    { ignoreDirectives: true, allowShortCircuit: true },
  ],
  "eslint/no-unused-private-class-members": 1,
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
  "eslint/no-use-before-define": [
    2,
    { functions: false, classes: false, variables: false, allowNamedExports: false },
  ],
  "typescript/no-wrapper-object-types": 2,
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
  "typescript/prefer-find": 2,
  "typescript/prefer-function-type": 2,
  "typescript/prefer-namespace-keyword": 2,
  "typescript/related-getter-setter-pairs": 2,
  "typescript/triple-slash-reference": [
    2,
    { path: "never", types: "always", lib: "always" },
  ],
};
