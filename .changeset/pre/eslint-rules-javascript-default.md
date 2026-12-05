---
"@pawover/kit-eslint-rules": minor
---

`javascript` 组改为默认关闭并支持独立规则开关：

- `PawoverESLintOptions.javascript` 改为 `boolean | PawoverESLintJavaScriptOptions`，默认 `false`；基础 JS parser 层独立常驻，`{ parser: false }` 关闭，`parserOptions` 与默认值浅合并。
- `PawoverESLintRulesOverrideOptions` 新增 `rules?: boolean`（默认 `true`）；所有组传 `false` 时只跳过规则层（typescript / react 的 type-aware 层一并跳过），parser / setup 保留。
- `PawoverESLintVueOptions` 新增 `parser?: boolean`（默认 `true`）：`vue.parser: false` 时 `.vue` 不进入文件范围与 `extraFileExtensions`，script / template 规则均不生效；`vue: { rules: false }` 保留 parser / processor。
- 新增并导出 `PawoverESLintJavaScriptOptions`。

升级提示：`javascript` 规则不再默认启用，升级后需显式传入 `javascript: true` 才会写入核心 JS 规则；仅需解析能力时保持默认或使用 `{ rules: false }`。
