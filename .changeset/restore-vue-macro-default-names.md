---
"@pawover/kit-eslint-rules": patch
---

fix(eslint-rules): `vue/require-macro-variable-name` 恢复插件默认宏变量名

此前该规则显式传入 `defineProps: "props"`、`defineEmits: "emits"`、`defineSlots: "slots"`、`useSlots: "slots"`、`useAttrs: "attrs"`。其中 `defineEmits` 的 `"emits"` 与 `eslint-plugin-vue` 的默认值 `"emit"` 不一致，等于对消费端额外加了一条命名约束。本次移除自定义选项，恢复插件默认值，避免预设替消费端做无依据的命名决定。

**消费端可见影响**：

- `const emits = defineEmits()` 将新增 `vue/require-macro-variable-name` 报错，需改为 `const emit = defineEmits()`。
- 其余四个宏的默认变量名与原先显式配置一致（`defineProps` → `props`、`defineSlots` / `useSlots` → `slots`、`useAttrs` → `attrs`），行为不变。

**恢复方式**：若项目沿用 `emits` 命名，可在预设配置中通过 `vue: { overrides: { "vue/require-macro-variable-name": [2, { defineEmits: "emits" }] } }` 改回。
