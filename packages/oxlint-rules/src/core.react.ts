import type { PawoverOxlintRuleMap } from "./config.ts";

/**
 * `react` 组原生规则预设
 *
 * 规则值在编写期参考 `@pawover/kit-eslint-rules` 装配后的 react / react-hooks 规则值；
 * 原生无对应与 type-aware 排除项见 `unsupported.ts`。
 * `jsx-pascal-case` 与 `jsx-curly-brace-presence` 由 react 插件提供，随本组开关生效。
 */
export const reactRules: PawoverOxlintRuleMap = {
  "react/error-boundaries": 2,
  "react/exhaustive-deps": 1,
  "react/globals": 2,
  "react/immutability": 2,
  "react/incompatible-library": 1,
  "react/preserve-manual-memoization": 2,
  "react/purity": 2,
  "react/refs": 2,
  "react/rules-of-hooks": 2,
  "react/set-state-in-effect": 2,
  "react/set-state-in-render": 2,
  "react/static-components": 2,
  "react/unsupported-syntax": 1,
  "react/use-memo": 2,

  "react/button-has-type": 1,
  "react/iframe-missing-sandbox": 1,
  "react/jsx-key": 2,
  "react/jsx-no-comment-textnodes": 1,
  "react/jsx-no-script-url": 1,
  "react/jsx-no-target-blank": 1,
  "react/jsx-no-useless-fragment": 2,
  "react/no-array-index-key": 1,
  "react/no-clone-element": 1,
  "react/no-danger": 1,
  "react/no-danger-with-children": 2,
  "react/no-did-mount-set-state": 2,
  "react/no-did-update-set-state": 2,
  "react/no-direct-mutation-state": 2,
  "react/no-find-dom-node": 2,
  "react/no-namespace": 2,
  "react/no-object-type-as-default-prop": 2,
  "react/no-render-return-value": 2,
  "react/no-unknown-property": 2,
  "react/no-will-update-set-state": 2,
  "react/style-prop-object": 2,
  "react/void-dom-elements-no-children": 2,
  "react/jsx-pascal-case": [
    2,
    { allowNamespace: true, allowAllCaps: true },
  ],
  "react/jsx-curly-brace-presence": 0,
};
