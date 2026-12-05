# @pawover/kit-oxlint-rules

## 0.1.0-alpha.2

### Minor Changes

- c18e389: `pawoverOxlintUnsupportedRules` 中记录的 ESLint 规则名由 `ts/*` 同步为 `typescript/*`（`ts/member-ordering`、`ts/typedef`），与 ESLint 预设命名空间统一；Oxlint 原生规则 id 不变。Oxlint 选项键与 `pawoverOxlintUnsupportedRules` 分组键 `imports` 同步统一为 `import`，未覆盖规则条目不变。

## 0.1.0-alpha.1

### Minor Changes

- 3cf47e1: 导出未覆盖规则清单 `pawoverOxlintUnsupportedRules` 与记录类型 `PawoverOxlintUnsupportedRule`，供消费端读取 Oxlint 未覆盖项。

## 0.1.0-alpha.0

### Minor Changes

- cd6ea3d: 新增 `@pawover/kit-oxlint-rules` 包脚手架：纯原生 Oxlint 预设入口 `pawoverOxlint`、根子路径 `@pawover/kit/oxlint-rules` 与 `pawover-oxlint` CLI 入口。规则表与配置生成由后续版本填充。
