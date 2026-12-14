---
"@pawover/kit-eslint-rules": minor
---

`vueTemplate` 组的 `vue/no-literals-in-template` 由警告 `1` 改为关闭 `0`。

- 变化面：`v-bind`（`:`）绑定值中的对象、数组、函数与箭头函数字面量不再触发告警，例如 `:data="{...}"`、`:items="[1, 2]"`、`:on-change="() => {}"`。依据 `eslint-plugin-vue@10.12.1` 的 `dist/rules/no-literals-in-template.js`：规则只遍历带表达式的 `v-bind` 属性。
- 不变面：插值 `{{ ... }}`、`class` / `style` 绑定、`ignores` 选项命中的属性名，以及引用了上层模板变量的表达式，上游实现本就不检查，因此不受本次变更影响。
- 升级影响：开启 `vueTemplate`（或 `vue`，`vueTemplate` 默认跟随 `vue`）的项目，上述 `v-bind` 写法从「告警」变为「不检查」，不影响构建与已通过 CI 的项目。
- 仍需该检查时，用 `vueTemplate.overrides` 或 `vue.overrides` 显式配置 `"vue/no-literals-in-template": 1` 即可恢复警告。
