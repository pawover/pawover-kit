# @pawover/kit-oxlint-rules

## 0.1.0-alpha.3

### Minor Changes

- 1383d1b: `javascript` 组改为默认关闭：

  - `PawoverOxlintRulesOverrideOptions` 增加 `rules?: boolean`（默认 `true`），与 ESLint 基类同名同义；所有组 `rules: false` 只跳过规则合并与 `overrides`，原生插件注册保留。
  - `PawoverOxlintOptions.javascript` 改为 `boolean | PawoverOxlintJavaScriptOptions`，默认 `false`；`PawoverOxlintJavaScriptOptions` 继承 `rules` / `overrides`，不再重复声明。
  - 默认不合并 `javascriptRules`，也不写 `categories`；`javascript: true` 才启用规则并写 `categories: { correctness: "error" }`，`{ rules: false }` 两者都不写。
  - CLI 新增 `--javascript`，默认不启用。

  升级提示：`javascript` 规则不再默认启用，升级后需显式传入 `javascript: true`（或 CLI `--javascript`）才会写入规则与 `categories`。

- f65af2c: type-aware 后端改为消费端自备：移除 `dependencies.tsrs`，`tsrs` 仅作为本仓库的 `devDependencies` 测试依赖。pnpm 不会把传递依赖的 bin 暴露到消费端根 `node_modules/.bin`，安装本包后 `oxlint --type-aware` 仍需消费端显式安装 `tsrs` 或 `oxlint-tsgolint` 之一；`typescript: { typeAware: false }` 仍是逃生阀。

## 0.1.0-alpha.2

### Minor Changes

- c18e389: `pawoverOxlintUnsupportedRules` 中记录的 ESLint 规则名由 `ts/*` 同步为 `typescript/*`（`ts/member-ordering`、`ts/typedef`），与 ESLint 预设命名空间统一；Oxlint 原生规则 id 不变。Oxlint 选项键与 `pawoverOxlintUnsupportedRules` 分组键 `imports` 同步统一为 `import`，未覆盖规则条目不变。

## 0.1.0-alpha.1

### Minor Changes

- 3cf47e1: 导出未覆盖规则清单 `pawoverOxlintUnsupportedRules` 与记录类型 `PawoverOxlintUnsupportedRule`，供消费端读取 Oxlint 未覆盖项。

## 0.1.0-alpha.0

### Minor Changes

- cd6ea3d: 新增 `@pawover/kit-oxlint-rules` 包脚手架：纯原生 Oxlint 预设入口 `pawoverOxlint`、根子路径 `@pawover/kit/oxlint-rules` 与 `pawover-oxlint` CLI 入口。规则表与配置生成由后续版本填充。
