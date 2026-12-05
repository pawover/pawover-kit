import type { PawoverOxlintRuleMap } from "./config.ts";

/**
 * Oxlint 无原生实现的规则记录
 *
 * 记录 `@pawover/kit-eslint-rules` 中启用、但 Oxlint 无原生对应的规则，用于人工复核差异；不参与配置生成。
 * `type-aware` 表示该规则依赖类型信息，Oxlint 无原生实现且不通过 JS 插件补齐。
 *
 * @example
 * ```ts
 * import type { PawoverOxlintUnsupportedRule } from "@pawover/kit-oxlint-rules";
 *
 * const rule: PawoverOxlintUnsupportedRule = {
 *   rule: "no-dupe-args",
 *   value: 2,
 *   reason: "no-native-rule",
 * };
 * ```
 */
export interface PawoverOxlintUnsupportedRule {
  /** `eslint-rules` 中的规则名 */
  rule: string;
  /** `eslint-rules` 中的规则值 */
  value: PawoverOxlintRuleMap[string];
  /** 未覆盖原因 */
  reason: "no-native-rule" | "type-aware";
}

/**
 * 未覆盖规则清单
 *
 * 按 `javascript` / `typescript` / `stylistic` / `import` / `vue` / `react` 六组列出未覆盖记录，只用于人工复核，不参与配置生成。
 *
 * @example
 * ```ts
 * import { pawoverOxlintUnsupportedRules } from "@pawover/kit-oxlint-rules";
 *
 * const typeAwareRules = pawoverOxlintUnsupportedRules.react.filter(rule => rule.reason === "type-aware");
 * ```
 */
export const pawoverOxlintUnsupportedRules: {
  javascript: readonly PawoverOxlintUnsupportedRule[];
  typescript: readonly PawoverOxlintUnsupportedRule[];
  stylistic: readonly PawoverOxlintUnsupportedRule[];
  import: readonly PawoverOxlintUnsupportedRule[];
  vue: readonly PawoverOxlintUnsupportedRule[];
  react: readonly PawoverOxlintUnsupportedRule[];
} = {
  javascript: [
    {
      rule: "no-dupe-args",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "require-atomic-updates",
      value: [
        2,
        { allowProperties: true },
      ],
      reason: "no-native-rule",
    },
    {
      rule: "no-octal",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "no-undef-init",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "strict",
      value: 2,
      reason: "no-native-rule",
    },
  ],
  typescript: [
    {
      rule: "typescript/member-ordering",
      value: [
        2,
        {
          default: [
            "signature",
            "call-signature",
            "static-field",
            "static-initialization",
            "#private-instance-field",
            "private-instance-field",
            "protected-instance-field",
            "public-instance-field",
            "instance-field",
            "#private-field",
            "private-field",
            "protected-field",
            "public-field",
            "field",
            "private-constructor",
            "protected-constructor",
            "public-constructor",
            "#private-static-get",
            "#private-static-set",
            "private-static-get",
            "private-static-set",
            "protected-static-get",
            "protected-static-set",
            "public-static-get",
            "public-static-set",
            "static-get",
            "static-set",
            "protected-abstract-get",
            "protected-abstract-set",
            "public-abstract-get",
            "public-abstract-set",
            "abstract-get",
            "abstract-set",
            "#private-instance-get",
            "#private-instance-set",
            "private-instance-get",
            "private-instance-set",
            "protected-instance-get",
            "protected-instance-set",
            "public-instance-get",
            "public-instance-set",
            "instance-get",
            "instance-set",
            "private-decorated-get",
            "private-decorated-set",
            "protected-decorated-get",
            "protected-decorated-set",
            "public-decorated-get",
            "public-decorated-set",
            "decorated-get",
            "decorated-set",
            "#private-get",
            "#private-set",
            "private-get",
            "private-set",
            "protected-get",
            "protected-set",
            "public-get",
            "public-set",
            "get",
            "set",
            "#private-static-method",
            "private-static-method",
            "protected-static-method",
            "public-static-method",
            "static-method",
            "#private-instance-method",
            "private-instance-method",
            "protected-instance-method",
            "public-instance-method",
            "instance-method",
            "private-method",
            "protected-method",
            "public-method",
            "#private-method",
            "method",
          ],
        },
      ],
      reason: "no-native-rule",
    },
    {
      rule: "typescript/typedef",
      value: [
        2,
        {
          arrayDestructuring: false,
          arrowParameter: false,
          memberVariableDeclaration: false,
          objectDestructuring: false,
          parameter: false,
          propertyDeclaration: true,
          variableDeclaration: false,
        },
      ],
      reason: "no-native-rule",
    },
  ],
  stylistic: [
    {
      rule: "stylistic/list-style",
      value: [
        2,
        {
          empty: "never",
          singleLine: { spacing: "never", maxItems: null },
          multiLine: { minItems: 0 },
          overrides: {
            "{}": {
              singleLine: {
                spacing: "always",
              },
            },
          },
        },
      ],
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/arrow-parens",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/arrow-spacing",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/block-spacing",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/brace-style",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/comma-dangle",
      value: [2, "always-multiline"],
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/comma-spacing",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/computed-property-spacing",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/curly-newline",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/function-call-spacing",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/generator-star-spacing",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/implicit-arrow-linebreak",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/indent",
      value: [2, 2],
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/indent-binary-ops",
      value: [2, 2],
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/jsx-closing-bracket-location",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/jsx-closing-tag-location",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/jsx-curly-newline",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/jsx-curly-spacing",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/jsx-equals-spacing",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/jsx-first-prop-new-line",
      value: [2, "multiprop"],
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/jsx-function-call-newline",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/jsx-indent-props",
      value: [2, 2],
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/jsx-max-props-per-line",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/jsx-one-expression-per-line",
      value: [
        2,
        { allow: "single-child" },
      ],
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/jsx-quotes",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/jsx-self-closing-comp",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/jsx-shorthand-fragment",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/jsx-tag-spacing",
      value: [
        2,
        { beforeClosing: "never" },
      ],
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/jsx-wrap-multilines",
      value: [
        2,
        {
          declaration: "parens-new-line",
          assignment: "parens-new-line",
          return: "parens-new-line",
          arrow: "parens-new-line",
          condition: "parens-new-line",
          logical: "parens-new-line",
          prop: "ignore",
          propertyValue: "parens-new-line",
        },
      ],
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/key-spacing",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/keyword-spacing",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/member-delimiter-style",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/multiline-ternary",
      value: [2, "always-multiline"],
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/new-parens",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/no-extra-semi",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/no-floating-decimal",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/no-mixed-spaces-and-tabs",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/no-multi-spaces",
      value: [
        2,
        {
          exceptions: {
            Property: false,
            ImportAttribute: false,
          },
        },
      ],
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/no-multiple-empty-lines",
      value: [
        2,
        { max: 2, maxEOF: 1, maxBOF: 0 },
      ],
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/no-trailing-spaces",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/no-whitespace-before-property",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/operator-linebreak",
      value: [2, "before"],
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/padding-line-between-statements",
      value: [
        2,
        { blankLine: "always", prev: "*", next: "return" },
        { blankLine: "always", prev: "*", next: "default" },
        { blankLine: "always", prev: "directive", next: "*" },
        { blankLine: "any", prev: "directive", next: "directive" },
      ],
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/quote-props",
      value: [2, "consistent-as-needed"],
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/quotes",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/rest-spread-spacing",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/semi",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/semi-spacing",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/semi-style",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/space-before-blocks",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/space-before-function-paren",
      value: [
        2,
        { anonymous: "always", named: "always", asyncArrow: "always", catch: "always" },
      ],
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/space-in-parens",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/space-infix-ops",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/space-unary-ops",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/spaced-comment",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/switch-colon-spacing",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/template-curly-spacing",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/template-tag-spacing",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/type-annotation-spacing",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/type-generic-spacing",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/type-named-tuple-spacing",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "stylistic/wrap-iife",
      value: 2,
      reason: "no-native-rule",
    },
  ],
  import: [
  ],
  vue: [
    {
      rule: "vue/jsx-uses-vars",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "vue/no-ref-as-operand",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "vue/require-valid-default-prop",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "vue/one-component-per-file",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "vue/order-in-components",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "vue/component-api-style",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "vue/component-options-name-casing",
      value: [2, "PascalCase"],
      reason: "no-native-rule",
    },
    {
      rule: "vue/define-macros-order",
      value: [
        2,
        {
          order: ["defineOptions", "defineProps", "defineModel", "defineEmits", "defineSlots"],
          defineExposeLast: true,
        },
      ],
      reason: "no-native-rule",
    },
    {
      rule: "vue/html-comment-content-newline",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "vue/html-comment-content-spacing",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "vue/html-comment-indent",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "vue/match-component-import-name",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "vue/no-define-model-default",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "vue/no-props-shadow",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "vue/prefer-define-options",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "vue/prefer-prop-type-boolean-first",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "vue/require-expose",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "vue/require-macro-variable-name",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "vue/arrow-spacing",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "vue/block-spacing",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "vue/brace-style",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "vue/comma-dangle",
      value: [2, "always-multiline"],
      reason: "no-native-rule",
    },
    {
      rule: "vue/comma-spacing",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "vue/func-call-spacing",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "vue/key-spacing",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "vue/keyword-spacing",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "vue/multiline-ternary",
      value: [2, "always-multiline"],
      reason: "no-native-rule",
    },
    {
      rule: "vue/operator-linebreak",
      value: [
        2,
        "before",
        {
          overrides: {
            "?": "ignore",
            ":": "ignore",
          },
        },
      ],
      reason: "no-native-rule",
    },
    {
      rule: "vue/space-in-parens",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "vue/space-infix-ops",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "vue/space-unary-ops",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "vue/template-curly-spacing",
      value: 2,
      reason: "no-native-rule",
    },
  ],
  react: [
    {
      rule: "react/no-access-state-in-setstate",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "react/no-children-count",
      value: 1,
      reason: "no-native-rule",
    },
    {
      rule: "react/no-children-for-each",
      value: 1,
      reason: "no-native-rule",
    },
    {
      rule: "react/no-children-map",
      value: 1,
      reason: "no-native-rule",
    },
    {
      rule: "react/no-children-only",
      value: 1,
      reason: "no-native-rule",
    },
    {
      rule: "react/no-children-to-array",
      value: 1,
      reason: "no-native-rule",
    },
    {
      rule: "react/no-class-component",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "react/no-component-will-mount",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "react/no-component-will-receive-props",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "react/no-component-will-update",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "react/no-context-provider",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "react/no-create-ref",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "react/no-duplicate-key",
      value: 1,
      reason: "no-native-rule",
    },
    {
      rule: "react/no-forward-ref",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "react/no-implicit-key",
      value: 1,
      reason: "type-aware",
    },
    {
      rule: "react/no-implicit-ref",
      value: 1,
      reason: "type-aware",
    },
    {
      rule: "react/no-leaked-conditional-rendering",
      value: 2,
      reason: "type-aware",
    },
    {
      rule: "react/no-missing-component-display-name",
      value: 1,
      reason: "no-native-rule",
    },
    {
      rule: "react/no-missing-context-display-name",
      value: 1,
      reason: "no-native-rule",
    },
    {
      rule: "react/no-misused-capture-owner-stack",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "react/no-nested-component-definitions",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "react/no-nested-lazy-component-declarations",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "react/no-unnecessary-use-prefix",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "react/no-unsafe-component-will-mount",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "react/no-unsafe-component-will-receive-props",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "react/no-unsafe-component-will-update",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "react/no-unused-class-component-members",
      value: 1,
      reason: "no-native-rule",
    },
    {
      rule: "react/no-unused-props",
      value: 1,
      reason: "type-aware",
    },
    {
      rule: "react/no-use-context",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "react/use-state",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "react/jsx-no-children-prop-with-children",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "react/jsx-no-key-after-spread",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "react/jsx-no-leaked-dollar",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "react/jsx-no-leaked-semicolon",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "react/dom-no-flush-sync",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "react/dom-no-hydrate",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "react/dom-no-render",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "react/dom-no-unsafe-iframe-sandbox",
      value: 1,
      reason: "no-native-rule",
    },
    {
      rule: "react/dom-no-use-form-state",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "react/web-api-no-leaked-event-listener",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "react/web-api-no-leaked-fetch",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "react/web-api-no-leaked-interval",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "react/web-api-no-leaked-resize-observer",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "react/web-api-no-leaked-timeout",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "react/web-api-no-leaked-intersection-observer",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "react/naming-convention-context-name",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "react/naming-convention-id-name",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "react/naming-convention-ref-name",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "react-hooks/config",
      value: 2,
      reason: "no-native-rule",
    },
    {
      rule: "react-hooks/gating",
      value: 2,
      reason: "no-native-rule",
    },
  ],
};
