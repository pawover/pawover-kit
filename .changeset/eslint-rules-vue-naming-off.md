---
"@pawover/kit-eslint-rules": minor
---

`vue` 组命名快捷项改为 `naming` 单字段（字符串总开关或 `{ template?, attribute?, event? }` 对象，保留 `"off"`），并新增 `vueTemplate.stylistic` 模板样式规则开关。

### Breaking Changes

移除旧扁平命名字段 `templateNaming` / `attributeNaming` / `eventNaming`（无别名/兼容桥），改用 `naming` 对象的三键：

| 旧写法（0.2.0-alpha.3 起） | 新写法 |
| --- | --- |
| `naming: "kebab-case"` | 不变（三槽同值） |
| `naming: "off"` | 不变（三槽全 `0`） |
| `naming: "kebab-case", attributeNaming: "off"` | `naming: { template: "kebab-case", attribute: "off", event: "kebab-case" }` |
| `naming: "kebab-case", templateNaming: "PascalCase"` | `naming: { template: "PascalCase", attribute: "kebab-case", event: "kebab-case" }` |
| `templateNaming: "PascalCase"` | `naming: { template: "PascalCase" }` |
| `attributeNaming: "off"` | `naming: { attribute: "off" }` |
| `eventNaming: "kebab-case"` | `naming: { event: "kebab-case" }` |

> 迁移注意：旧字符串 `naming` 是「三槽同值」。混用旧扁平单项时，等价迁移需把字符串效果展开到对象其余两键，否则未传键会回到规则映射默认值（如属性/事件默认 `"never"`）。

### 新能力

- `PawoverESLintVueNamingCasing` 保留 `"PascalCase" | "camelCase" | "kebab-case" | "off"`；新增导出 `PawoverESLintVueNamingOptions`（`template?` / `attribute?` / `event?`）。
- `naming` 为字符串时三槽同值；为对象时各槽独立，未传字段不产生覆写（保持默认，不是 `"off"`）；`"off"` 编译为规则值 `0`（不带选项），不走连字符转换，可被 `vue.overrides` 模板键或 `vueTemplate.overrides` 覆盖恢复。
- 优先级：`vueTemplate.overrides` > `vue.overrides` 模板键 > `naming` 快捷项（字符串或对象字段）> 规则映射默认值。
- 命名快捷项依赖模板层：`vueTemplate: false`、`vueTemplate: { rules: false }` 或 `vue.parser: false` 时无落点；`vue: { rules: false, naming: ... }` 时模板层仍生成。
- 新增导出 `PawoverESLintVueTemplateOptions extends PawoverESLintRulesOverrideOptions`，含 `stylistic?: boolean`（默认 `true`）。`vueTemplate: { stylistic: false }` 将模板层 19 条 `meta.type === "layout"` 规则（15 条启用 + 4 条默认 `0`）显式编译为 `0`（不带选项），不纳入脚本层 28 条 layout 扩展规则与 `suggestion` 规则；`stylistic` 省略或 `true` 不产生覆写，默认装配不变；可被 `vue.overrides` 模板键或 `vueTemplate.overrides` 覆盖恢复。
- 未传命名快捷项与 `vue: true` 的装配结果不变。
