---
"@pawover/kit-oxlint-rules": minor
---

`javascript` 组改为默认关闭：

- `PawoverOxlintRulesOverrideOptions` 增加 `rules?: boolean`（默认 `true`），与 ESLint 基类同名同义；所有组 `rules: false` 只跳过规则合并与 `overrides`，原生插件注册保留。
- `PawoverOxlintOptions.javascript` 改为 `boolean | PawoverOxlintJavaScriptOptions`，默认 `false`；`PawoverOxlintJavaScriptOptions` 继承 `rules` / `overrides`，不再重复声明。
- 默认不合并 `javascriptRules`，也不写 `categories`；`javascript: true` 才启用规则并写 `categories: { correctness: "error" }`，`{ rules: false }` 两者都不写。
- CLI 新增 `--javascript`，默认不启用。

升级提示：`javascript` 规则不再默认启用，升级后需显式传入 `javascript: true`（或 CLI `--javascript`）才会写入规则与 `categories`。
