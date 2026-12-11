# @pawover/kit-oxlint-rules

## 0.1.0-alpha.5

### Minor Changes

- 58cc5da: `import` 组显式启用 `import/no-empty-named-blocks`、`import/no-self-import`、`import/no-cycle`（severity `2`）：import 组生效规则由 8 条增至 11 条，14 组按 id 去重后为 370 生效 / 516 零值。

## 0.1.0-alpha.4

### Minor Changes

- e6b9408: 规则表改为 14 组手写全量表，组关闭即 off，catalog 降级为上游快照：

  - 14 个正式组：`javascript`（聚合 `eslint` + `oxc`）、`typescript`、`import`、`react`、`vue`、`jest`、`vitest`、`unicorn`、`jsxA11y`、`jsdoc`、`nextjs`、`node`、`promise`、`reactPerf`，全部默认关闭；新增 9 个组选项，删除 `stylistic` 选项。
  - 手写 `core.*.ts` 覆盖 oxlint `1.96.0` 的 886 条唯一规则 / 899 行（367 生效 / 519 零值），每条带 `@desc` / `@descEN` / `@see` JSDoc；`src/catalog.ts` 收敛为 12 字段上游快照，新增 `generate-catalog --diff`；脚本单向，CI 不再回写核心表；包级 `tsdown` 开 `minify`。
  - 迁移点：
    - 默认 `rules` 非空且全 `0`：`pawoverOxlint()` 先写入常驻 `eslint` + `oxc` 的 214 条关闭基线，表达「显式关闭」而非「默认开启」。
    - 组关闭即 off：组关闭与无组都落到关闭基线，常驻 correctness 规则不再隐式以 `warn` 生效；依赖旧行为需显式打开 `javascript` 组。
    - `categories` 移除：生成器不再输出 `categories`，`PawoverOxlintConfig.categories` 类型保留供调用方自行合并。
    - `stylistic` 选项删除：传该字段在 TypeScript 报多余属性、运行时忽略，使用方需移除。
    - `pawoverOxlintUnsupportedRules` 与 `PawoverOxlintUnsupportedRule` 导出删除。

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
