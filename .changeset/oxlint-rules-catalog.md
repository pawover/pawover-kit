---
"@pawover/kit-oxlint-rules": minor
---

规则表改为 14 组手写全量表，组关闭即 off，catalog 降级为上游快照：

- 14 个正式组：`javascript`（聚合 `eslint` + `oxc`）、`typescript`、`import`、`react`、`vue`、`jest`、`vitest`、`unicorn`、`jsxA11y`、`jsdoc`、`nextjs`、`node`、`promise`、`reactPerf`，全部默认关闭；新增 9 个组选项，删除 `stylistic` 选项。
- 手写 `core.*.ts` 覆盖 oxlint `1.96.0` 的 886 条唯一规则 / 899 行（367 生效 / 519 零值），每条带 `@desc` / `@descEN` / `@see` JSDoc；`src/catalog.ts` 收敛为 12 字段上游快照，新增 `generate-catalog --diff`；脚本单向，CI 不再回写核心表；包级 `tsdown` 开 `minify`。
- 迁移点：
  - 默认 `rules` 非空且全 `0`：`pawoverOxlint()` 先写入常驻 `eslint` + `oxc` 的 214 条关闭基线，表达「显式关闭」而非「默认开启」。
  - 组关闭即 off：组关闭与无组都落到关闭基线，常驻 correctness 规则不再隐式以 `warn` 生效；依赖旧行为需显式打开 `javascript` 组。
  - `categories` 移除：生成器不再输出 `categories`，`PawoverOxlintConfig.categories` 类型保留供调用方自行合并。
  - `stylistic` 选项删除：传该字段在 TypeScript 报多余属性、运行时忽略，使用方需移除。
  - `pawoverOxlintUnsupportedRules` 与 `PawoverOxlintUnsupportedRule` 导出删除。
