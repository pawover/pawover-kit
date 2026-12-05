---
"@pawover/kit-eslint-rules": minor
---

破坏性 API 变更：配置工厂改为命名导出 `pawoverESLint`，删除默认导出（CJS 改用 `require("@pawover/kit/eslint-rules").pawoverESLint`）；全部公共类型统一 `PawoverESLint` 前缀，旧类型名（`PawoverOptions`、`RuleMap`、`ConfigLayer`、`ConfigNames`、`PawoverUserConfig`、`RulesOverrideOptions`、`TypeScriptOptions`、`ReactOptions`、`ReactCompilerPreset`、`Severity` 族等）删除且不保留别名。新增 `vueTemplate` 选项，把原 `vue` 组拆为 script / 模板两层：`vueTemplate` 默认跟随 `vue`，允许 `vue: false, vueTemplate: true`；`vue.overrides` 按规则归属分区，`vueTemplate.overrides` 不过滤。同步仓库自身 `eslint.config.js`、测试、文档与 skills。
