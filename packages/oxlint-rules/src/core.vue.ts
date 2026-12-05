import type { PawoverOxlintRuleMap } from "./config.ts";

/**
 * `vue` 组原生规则预设（仅 `<script>`）
 *
 * 规则值在编写期参考 `@pawover/kit-eslint-rules` 的 `core.vue.ts`；模板规则不在预设范围内。
 * 无原生实现的启用规则见 `unsupported.ts`。
 */
export const vueRules: PawoverOxlintRuleMap = {
  "vue/no-arrow-functions-in-watch": 2,
  "vue/no-async-in-computed-properties": 2,
  "vue/no-computed-properties-in-data": 2,
  "vue/no-dupe-keys": 2,
  "vue/no-export-in-script-setup": 2,
  "vue/no-reserved-component-names": 2,
  "vue/no-reserved-keys": 2,
  "vue/no-reserved-props": 2,
  "vue/no-shared-component-data": 2,
  "vue/no-side-effects-in-computed-properties": 2,
  "vue/require-prop-type-constructor": 2,
  "vue/require-render-return": 2,
  "vue/return-in-computed-property": 2,
  "vue/return-in-emits-validator": 2,
  "vue/valid-define-emits": 2,
  "vue/valid-define-props": 2,
  "vue/valid-next-tick": 2,
  "vue/no-deprecated-data-object-declaration": 2,
  "vue/no-deprecated-delete-set": 2,
  "vue/no-deprecated-destroyed-lifecycle": 2,
  "vue/no-deprecated-events-api": 2,
  "vue/no-deprecated-model-definition": 2,
  "vue/no-deprecated-props-default-this": 2,
  "vue/no-deprecated-vue-config-keycodes": 2,
  "vue/no-expose-after-await": 2,
  "vue/no-lifecycle-after-await": 2,
  "vue/no-watch-after-await": 2,
  "vue/prefer-import-from-vue": 2,
  "vue/require-slots-as-functions": 2,
  "vue/valid-define-options": 2,
  "vue/component-definition-name-casing": 2,
  "vue/prop-name-casing": 2,
  "vue/require-prop-types": 2,
  "vue/no-multiple-slot-args": 2,
  "vue/no-required-prop-with-default": 2,
  "vue/no-this-in-before-route-enter": 2,
  "vue/require-direct-export": 2,
  "eslint/eqeqeq": 2,
  "eslint/no-empty-pattern": 2,
  "eslint/no-implicit-coercion": [
    2,
    {
      allow: ["!!"],
    },
  ],
  "eslint/no-loss-of-precision": 2,
  "eslint/no-sparse-arrays": 2,
};
