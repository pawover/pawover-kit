---
"@pawover/kit-oxlint-rules": minor
---

`pawoverOxlintUnsupportedRules` 中记录的 ESLint 规则名由 `ts/*` 同步为 `typescript/*`（`ts/member-ordering`、`ts/typedef`），与 ESLint 预设命名空间统一；Oxlint 原生规则 id 不变。Oxlint 选项键与 `pawoverOxlintUnsupportedRules` 分组键 `imports` 同步统一为 `import`，未覆盖规则条目不变。
