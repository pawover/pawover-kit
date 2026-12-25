<!-- intent-maintainer:start -->
## Library Skill Maintenance

Use the repository’s installed Intent. If it is unavailable, report the missing dependency instead of downloading a replacement.
Before substantial library source, documentation, examples, tests, or skill work, run `pnpm exec intent maintainer meta generate-skill` and follow the packaged maintainer procedure.
Use the current request and repository evidence. For initial skills, propose a useful batch and reuse any scope already agreed with the maintainer.
Before handing off a skill batch or library change, run `pnpm exec intent maintainer review --json`. Follow the maintainer procedure to update affected guidance, run task checks, and record completed review outcomes. Report an evidence-backed no-op or missing evidence explicitly.
Create and incrementally maintain domain_map.yaml, skill_spec.md, and skill_tree.yaml in the established artifact location for every skill batch. Preserve prior tasks, maintainer decisions, and remaining work.
Keep maintainer decisions and changes in the repository; do not require the user to repeat the procedure in later sessions.
Use intent maintainer setup to initialize missing records, maintainer add to register skills, maintainer status to identify work, and maintainer sync to update generated metadata. Finish with intent maintainer check.
<!-- intent-maintainer:end -->

# pawover-kit

pnpm 单体仓库 (pnpm 12 / Node ≥24.22.2)。Turborepo 构建。7 个发布包 + 1 个内部包在 `packages/*` 下。

## 命令

| 命令                                     | 说明                                                                                                                           |
| :--------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------- |
| `pnpm test`                              | `vitest run` — 双项目 (node + jsdom)                                                                                           |
| `pnpm test:types`                        | `tsc -p test/tsconfig.json --noEmit` — 仅类型检查测试文件                                                                      |
| `pnpm test:coverage`                     | 全量运行 + v8 覆盖率（阈值见 vitest.config.ts）                                                                                |
| `pnpm test:global-types`                 | `node test/scripts/globalTypes.ts` — 全局类型入口消费校验（tsconfig types，需先 build）                                        |
| `pnpm test:ci`                           | `check:changesets && check:skills && test:types && check:types:packages && test && build && test:smoke && test:global-types && check:pack` (串行失败则停止；changeset frontmatter → skills 门禁前置) |
| `pnpm build`                             | `turbo build` — tsdown (build:source) → metadata (build:metadata) → build                                                      |
| `pnpm check`                             | 并行运行 `check:types & check:eslint & check:format`（用 `&` 不是 `&&`）                                                       |
| `pnpm check:types`                       | `tsc --noEmit` + `check:types:packages`（根 tsconfig 聚合检查：packages src + tsdown 配置 + scripts + 根配置文件；含各包项目） |
| `pnpm check:types:packages`              | 逐包 `tsc -p packages/*/tsconfig.json` — 各包 tsconfig 项目（IDE 归属项目）的类型检查                                          |
| `pnpm check:eslint`                      | eslint 带 `--fix` 和缓存                                                                                                       |
| `pnpm check:format`                      | prettier（仅 HTML/JSON）带缓存                                                                                                 |
| `pnpm check:skills`                      | `intent maintainer check` — 校验 intent skill 与源改动审查账本（需已记录 review 结论）                                         |
| `pnpm changeset`                         | 交互式生成 changeset 变更说明（`.changeset/*.md`，随 PR 提交）                                                                 |
| `pnpm ci:version`                        | 消费 changeset 并记录版本 PR 审查结论：`alignBaseline && changeset version && bumpRoot && pnpm install && recordVersionReview`（CI 用） |
| `pnpm check:changesets`                  | `node scripts/verifyReleasePlan.ts --frontmatter-only` — 拦截 frontmatter 引用根包 `@pawover/kit` 的 changeset（根包不在 workspace 包列表，会使 `changeset status` / `version` 直接抛错） |
| `pnpm pre:enter-alpha` / `pnpm pre:exit` | 进出 alpha pre 模式（`pnpm changeset pre enter/exit alpha`）                                                                   |
| `pnpm release:merge`                     | 本地正式版准备调试/应急入口（共享 `prepareReleasePr` 核心；**默认 dry-run** 只本地校验不推送/不开 PR，`--apply` 才推送并创建/更新 PR 且开启 auto-merge）；正常流程由 CI 的 `prepare-stable` 自动准备，唯一人工操作 = 审核并 **Approve** 正式版 PR（auto-merge 以 merge commit 合并） |
| `pnpm prune:releases`                    | 清理旧 GitHub Release 与 git tag（保留集合仅取自非 draft 已发布 Release：每包保留最新稳定 + 最新预发布；其余已知包 Release 含 draft 与不在保留集合的已知包 tag 含孤儿 tag 一并删除；默认 dry-run，`--apply` 才删除，404/明确 422 幂等、限流/5xx 有界重试；`--repo owner/name` 可选；不影响 npm 已发布版本）。发布成功后 `prune-releases` job 自动 `--apply` |
| `pnpm sync:main`                         | 非发布内容同步到 main：建 sync-main PR（版本保持 main 侧，不触发正式版发布；人工合并，不启用 auto-merge；`--dry-run` 只本地校验）；前置校验必须在 feature 分支、工作区干净、与 origin/feature 同步（领先放行/落后或分叉拒绝）、无未消费 changeset |

`pnpm check:skills` 与 `pnpm test:ci` 的第二步是同一门禁（第一步为 `pnpm check:changesets` 校验 changeset frontmatter），本地通过即等价于 CI 该步通过。

## 发布

由 Changesets v3 + GitHub Actions 驱动的**双通道分支模型**：feature = alpha 预发布通道（push 后全自动发布，无需人工干预）；main = 正式版通道（唯一人工操作 = 审核并 **Approve** CI 自动准备好的正式版 PR；CI 已启用 auto-merge（Merge method = MERGE），批准后自动以 merge commit 合并，不要手动 Squash/Rebase）。正式版准备（基线合并、冲突确定性处理、`.changeset/pre/` 清理、版本剥离、review-state 重算、PR 创建/更新与 auto-merge 开启）全部由 `release.yml` 的 `prepare-stable` / `refresh-stable-pr` 自动完成；稳定版基线对齐由 alpha 的 `ci:version`（`scripts/alignBaseline.ts`）自动完成，不再有 `sync-baseline` job。`workflow_dispatch` 与 gate 放行保持现状（人工担责发布）。改发布流程后需在 CI 中跑 `pnpm test:ci` 验证。全解见 `.changeset/README.md`。

## 架构

- **`@pawover/kit-types`** (`packages/types/`) — 纯类型工具包（无运行时代码）：`AnyObject`、`PlainObject`、`TreeLike`（含 `required` / `optional` / `nullable` 子节点形态参数）、`TreeChildrenShape`、`WithoutKey`、`RequiredNullable`、`AnyFunction` 族、`Primitive`、`AdvancedRecord`、`ApiNameCheck` 等。入口：`src/index.ts`，子路径：`.`（核心）、`./react`（`Props` / `PropsWithChildren` / `PropsWithRef`）、`./global` 与 `./react/global`（全局类型入口，tsconfig `types` 消费；见 ADR-0009）。测试见 `test/types/types/typesApi.test.type.ts`。
- **`@pawover/kit-utils`** (`packages/utils/`) — 静态类工具集：`ArrayUtil`、`StringUtil`、`TypeUtil`、`ObjectUtil` 等。入口：`src/index.ts`。子路径：`.`（核心）、`./math`、`./vite`。
- **`@pawover/kit-hooks`** (`packages/hooks/`) — React hooks（`src/react/`：5 个）+ Alova hooks：共享实现 `src/alova/`（`generation/`、`pagination/`、`hookOptions.ts`、`createBeforeRequestMiddleware.ts`、`types.ts`，无公共入口）、React 入口 `src/alova-react/`、Vue 入口 `src/alova-vue/`。四个公共入口：`alova-react`、`alova-vue`、`alova-generation`（原语，不依赖 `vue`）、`alova-generation/vue`（仅 `useRequestGeneration`）；`alova-vue` 不再导出 `useRequestGeneration`；旧入口 `/alova`、`/generation`、`/generation/vue` 已删除。Alova hooks 内置请求代次：默认每 hook 独立，显式传同一个 `generation` 才共享；`send()` 返回 `GenerationResult`。**根导出为空**（`export {}`）。需从 `@pawover/kit/hooks/react`、`@pawover/kit/hooks/alova-react`、`@pawover/kit/hooks/alova-vue`、`@pawover/kit/hooks/alova-generation` 或 `@pawover/kit/hooks/alova-generation/vue` 导入。
- **`@pawover/kit-eslint-rules`** (`packages/eslint-rules/`) — 自包含 ESLint flat config 预设（命名导出工厂 `pawoverESLint(options?, ...userConfigs)`，无默认导出，返回 `FlatConfigComposer`）：所有规则组默认关闭；javascript 的基础 parser 层常驻（`javascript: { parser: false }` 关闭），`javascript: true` 启用规则，各组 `{ rules: false }` 只关闭规则层并保留 parser / setup；typescript / stylistic / antfu / import / importSort / react / vue / vueTemplate 显式开关；`vue` 与 `vueTemplate` 分别控制 script 与模板规则，`vueTemplate` 默认跟随 `vue`（`vue: false, vueTemplate: true` 合法）；`vue.parser: false` 关闭 vue-eslint-parser 与 `vue/vue` processor，`.vue` 不进入文件范围与 `extraFileExtensions`；每组拆 `setup`（无 `files` 注册插件）/ `rules`（规则 + 文件范围）/ `parser` / `type-aware` 层（`javascript` 拆 `parser` + `rules`，无插件可注册的组不产生 `setup`），每层带唯一 `name` 供 `composer.override(name)` 定位；每组接受 `{ overrides }`，typescript / react 另支持 `overridesTypeAware`，`typescript.filesTypeAware` 同时收窄 react type-aware 层（react 额外并入 `GLOB_JSX`）；`stylistic` 组额外接受 `{ quotes?: "single" | "double"; semi?: boolean }` 风格快捷开关（`quotes` 联动 `stylistic/jsx-quotes`，`semi: false` 联动 `stylistic/member-delimiter-style`）；`vue` 组额外接受 `naming?: PawoverESLintVueNamingCasing | PawoverESLintVueNamingOptions` 命名快捷开关（字符串 `PascalCase | camelCase | kebab-case | off` 三槽同值，或对象 `{ template?, attribute?, event? }` 分别设置、未传键不覆写；旧扁平字段 `templateNaming` / `attributeNaming` / `eventNaming` 已删除且无别名，迁移到 `naming.{template,attribute,event}`；`off` 小写精确匹配，编译为对应模板规则严重级别 `0` 且不带选项）；`vueTemplate` 对象额外接受 `stylistic?: boolean`（默认 `true`，省略或 `true` 不产生覆写；`false` 将模板层 19 条 `meta.type === "layout"` 规则显式编译为 `0`，可被 `vueTemplate.overrides` 或 `vue.overrides` 模板键重新开启单条，不纳入脚本层 28 条 layout 扩展规则、`suggestion` 规则与顶层 `stylistic` 组；`stylistic` 只能放在 `vueTemplate`，`vue: { stylistic: false }` 类型错误）；优先级：`stylistic` 组 `overrides` > 快捷项 > 预设默认值，`vue` 命名快捷项 `vueTemplate.overrides` > `vue.overrides` 模板键 > `naming` 快捷项（字符串或对象字段）> 规则映射默认值，`vueTemplate.stylistic` 同理位于模板 `overrides` 之后；命名快捷项与 `vueTemplate.stylistic` 依赖模板层（`vueTemplate: false` / `vueTemplate: { rules: false }` / `vue.parser: false` 下无落点；`vue: { rules: false, naming: ... }` 仅跳过 script 规则层，模板层仍生成并应用；`vue: false, vueTemplate: true` 不读取 `vue` 命名快捷项；`vue: false, vueTemplate: { stylistic: false }` 仍生效）；显式不联动：`stylistic/semi-spacing`、`semi-style`、`no-extra-semi`、`quote-props` 保持预设默认，`vue/html-quotes`（HTML 属性引号恒为 double）不与 `stylistic.quotes` 联动但归 `vueTemplate.stylistic` 管理，`quotes` 不注入 `allowTemplateLiterals`；`react` 组默认启用 React Compiler 规则切换（`react.compiler`：`false` 回退到 `@eslint-react` 实现，`"latest"` 额外启用实验规则）；`vue` 组为 `.vue` 挂载 `vue/vue` processor（消费 `vue/comment-directive` 的 `clear` 消息），与 `typescript` 同开时自动为 TS parser 补 `extraFileExtensions: [".vue"]`；`vue.overrides` 按规则归属分区（模板键路由到模板层），`vueTemplate.overrides` 不过滤；Extension Rules 实测为 34 条 script / 6 条 template，script 层规则在 `vueTemplate: false` 时仍可能处理模板表达式。9 个上游插件（含 vue-eslint-parser）作为**精确锁定的 dependencies** 由工厂自动注册，用户只需安装本包。依赖 `eslint-flat-config-utils` 提供链式 `append` / `prepend` / `override` / `renamePlugins`。依赖同仓库的 `@pawover/kit-utils`（装配阶段用 `ArrayUtil.merge` 做扩展名去重合并等内部共享工具）。`antfu` 组启用 `antfu/reasonable-newline`，发布包默认行宽 120；`*.type.ts` / `*.test.ts` 的宽版 240 属消费端个性化配置（本仓库在根 `eslint.config.js` 覆盖，与 `prettier.config.js` 对齐），不随包发布。导出 `GLOB_EXCLUDE` + `GLOB_SOURCE` / `GLOB_TYPESCRIPT` / `GLOB_VUE` / `GLOB_JSX` + `PawoverESLintOptions` / `PawoverESLintJavaScriptOptions` / `PawoverESLintRuleMap` / `PawoverESLintConfigLayer` / `PawoverESLintConfigNames` / `PawoverESLintUserConfig` / `PawoverESLintRulesOverrideOptions` / `PawoverESLintTypeScriptOptions` / `PawoverESLintReactOptions` / `PawoverESLintReactCompilerPreset` / `PawoverESLintVueOptions` / `PawoverESLintVueNamingCasing` / `PawoverESLintVueNamingOptions` / `PawoverESLintVueTemplateOptions` / `PawoverESLintStylisticOptions` / `PawoverESLintStylisticQuotes` / `PawoverESLintRuleConfig` / `PawoverESLintSeverity` 族类型（旧类型名已删除）；无子路径（仅主入口）；单 ESM 产物（`require` 条件经 Node `require(esm)` 可达，见 ADR-0008）。规则映射（`core.*.ts`）与 `preset.ts` 均为内部模块。**仓库自身 eslint.config.js 由 Node 直跑本包源码（相对导入用显式 `.ts` 扩展名），改源码后无需构建即可跑 `check:eslint`/lint-staged**。
- **`@pawover/kit-zod`** (`packages/zod/`) — Zod v4 schema：id、string、number、boolean、bigint 等。仅根导出。
- **`@pawover/kit-oxlint-rules`** (`packages/oxlint-rules/`) — 纯原生 Oxlint 预设：仅启用 Oxlint 内置规则与原生插件，不加载 ESLint JS 插件、不生成 `jsPlugins`。命名导出 `pawoverOxlint(options?)`（返回纯 JSON 可序列化配置）与 `generateOxlintConfig(options?)`（带 `$schema` 的 JSON 文本），`bin: pawover-oxlint`（`--out` / `--check` / `--javascript`）；类型统一 `PawoverOxlint*` 前缀。14 个正式组：`javascript`（聚合 `eslint` + `oxc`）、`typescript`、`import`、`react`、`vue`（仅 script）、`jest`、`vitest`、`unicorn`、`jsxA11y`、`jsdoc`、`nextjs`、`node`、`promise`、`reactPerf`；全部默认关闭。**组关闭即 off**：`config.ts` 先写入常驻 `eslint` + `oxc` 的 214 条 `0` 关闭基线，无组 / 组关闭 / `rules: false` 都落到该基线（`rules: false` 仍注册插件，该组独占规则写 `0`）；开启组注册插件并合并组表，跨组重叠（13 条）按 `group + id` 取并集，任一开启组即可激活。不设 `stylistic` 组；不输出 `categories`（14 组规则已全显式，`PawoverOxlintConfig.categories` 类型保留供调用方自行合并）。`typescript` 默认 `typeAware: true`，消费端需显式安装 `tsrs` 或 `oxlint-tsgolint` 之一，`typeAware: false` 为逃生阀；`rules: false` 只保留插件且不写 `options.typeAware`。无 `mode` / `native` / 顶层 `rules` / `jsPlugins` / `antfu` / `importSort` 选项。`src/` 为根级 14 个手写 `core.*.ts`（全量表，覆盖 886 条唯一规则 / 899 行，每条固定 `@desc` / `@descEN` / `@see` JSDoc）+ `ruleTable.ts`（统计与升级 diff 纯函数，内部模块）+ `config.ts` + `index.ts` + `cli.ts`。`src/catalog.ts` 是 `oxlint --rules` 生成的上游快照（12 字段，不存运行时值），锁定 oxlint `1.96.0`；**脚本单向**：`generate-catalog` 重建快照并按 `--diff` 输出升级差异，`scaffold-core` / `descriptions` 仅手动调用补全 JSDoc 初稿，CI 只做完整性校验、永不重写 `core.*.ts`；升级 oxlint 后重跑脚本并人工复核 diff。本包 `tsdown.config.ts` 开 `minify: true`，`config-*.js` 约 31,568 B；`catalog.ts` 不进入 `dist`。与 eslint-rules 各自维护规则预设，编写期参考对齐，不承诺跨版本一致。
- **`@pawover/kit-vite-plugins`** (`packages/vite-plugins/`) — Vite 插件双入口。主入口（根子路径 `@pawover/kit/vite-plugins`）导出层序注入 `createPluginCssLayerOrder` 与纯函数 `validateCssLayerStatement` / `readCssLayerStatement`，资源类型生成 `createPluginAutoAssets` / `syncAssetsTypes` / `scanAssetFiles` / `generateAssetTypes` / `writeFileIfChanged` / `isUsableAssetPath` / `isSupportedAssetFile`，以及 `DEFAULT_*` 常量（`DEFAULT_CSS_LAYER_ORDER_ATTRIBUTE = "data-css-layer-order"`、`DEFAULT_AUTO_ASSETS_DIR = "src/assets"`、`DEFAULT_AUTO_ASSETS_DTS = "src/types/auto-assets.d.ts"`、`DEFAULT_AUTO_ASSETS_VIRTUAL_ID = "virtual:assets"`、`DEFAULT_ASSET_TYPE_NAME = "AssetsPath"`、`DEFAULT_ASSET_EXTENSIONS`）。子入口（根子路径 `@pawover/kit/vite-plugins/naive-ui-css-layer`）导出样式分层运行时 `installNaiveUiCssLayer` / `createNaiveUiCssLayerPlugin` 与 `UserPluginLike`，不进主入口。运行时子入口模块顶层不访问 DOM、非 DOM 环境 `install` 为 no-op、不引用 `vue` 类型；开发期自检由 `dev` 选项控制，默认关闭。`vite` 为可选 peer（`^7 || ^8`）。
- **`@pawover/kit-internal`** (`packages/internal/`) — 内部工具包（`private`，不发布，不聚合进根包）：`tsdownVisualizerPlugins`（`VISUALIZER=1` 时启用 rollup-plugin-visualizer 构建分析）。**纯源码包**：`exports` 直接指向 `./src/index.ts`（Node 24 type stripping 直跑，无需构建产物）。各包 `tsdown.config.ts` 经包名导入；子包 tsconfig 开 `preserveSymlinks: true` 使 IDE/tsc 以 node_modules 路径直查其源码（**改其源码后类型即时反馈，无需先 `pnpm build`**，且不触发 rootDir 边界检查）。**其 `tsconfig.json` 为自包含配置（不 extends 根 build.json）**——否则 symlink 镜像项目（如 `packages/utils/node_modules/@pawover/kit-internal/tsconfig.json`）的 `extends` 相对路径错位导致配置退化（TS5083）；改 base/build.json 严格项时需同步此文件。**约定：内部包代码不允许出现在消费端**——仅构建期使用，禁止从发布包 `src` 导入 internal（详见 ADR-0004）。未来内部工具统一收进此包。

根包 `@pawover/kit` 通过 `package.json#exports` 重新导出所有子包。导入路径：`from '@pawover/kit/utils'`、`from '@pawover/kit/hooks/react'`、`from '@pawover/kit/hooks/alova-react'`、`from '@pawover/kit/hooks/alova-vue'`、`from '@pawover/kit/hooks/alova-generation'`、`from '@pawover/kit/hooks/alova-generation/vue'`、`from '@pawover/kit/types'`、`from '@pawover/kit/eslint-rules'`、`from '@pawover/kit/oxlint-rules'`、`from '@pawover/kit/vite-plugins'`、`from '@pawover/kit/vite-plugins/naive-ui-css-layer'`、`from '@pawover/kit/zod'`。

架构决策（薄 re-export、子包 exports 策略、直查源码方案）见 `docs/agents/architecture.md`。

## 构建流水线

```text
tsdown (build:source) → build (turbo) → 根 postbuild（scripts/syncEntry.ts 生成 entry metadata）
```

- **tsdown** 打包每个包（配置在每个包目录下，如 `packages/utils/tsdown.config.ts`）
- **tsc** 仅用于类型检查。tsdown 的 `dts: true` 负责生成声明文件。
- **syncEntry.ts**（根 postbuild）读取 utils/hooks 的 dist 导出名，生成 `entry/metadata.json`（数组形状）与 `entry/hooks-metadata.json`（`{alovaReact, alovaVue, alovaGeneration, alovaGenerationVue, react}` 五键形状）；源缺失即抛错。两文件已提交（gitignore 例外），干净检出可直接 pack。

## 测试注意事项

- `test/` 是普通目录（不是 workspace 包）。测试按 `unit/` + `integration/` 组织。
- **vitest 双项目**：`node` 环境用于 utils+zod，`jsdom` 环境用于 hooks。
- `clearMocks: true` — mock 在测试间自动清除。
- vitest.config.ts 中的 resolve alias 将 `@pawover/kit/*` 与 `@pawover/kit-*`（含子路径）直接映射到源码 `.ts` 文件（具体形式排前面，防止前缀误匹配）。
- 类型检查测试：`test:types` 用 `test/tsconfig.json`（继承 `tsconfig.build.json` 但放宽了 `noUncheckedIndexedAccess: false`、`erasableSyntaxOnly: false` 等）。`check:types` 走根 tsconfig（继承 `tsconfig.base.json` 全严格，覆盖 packages src + scripts + 根配置文件）——两者互补：**测试文件以 `test:types` 为准，包源码以 `check:types` 为准**。
- **根 scripts**：`scripts/**/*.ts`（含 `syncEntry.ts`）由根 tsconfig 的 `include` 覆盖（继承 `types: ["node"]`，全严格），随 `check:types` 检查。
- **源码直查**：根 tsconfig 与 `test/tsconfig.json` 的 `paths` 都把 `@pawover/kit-*`（含子路径）直接映射到**源码 `.ts`**（slash 形式 `@pawover/kit/utils` 先经根包 entry/*.d.ts 静态 re-export，再命中 paths）。因此**改源码后无需先 `pnpm build` 即可跑 `test:types` / `check:types`**；`dist` 过期不再是误导性错误的来源。vitest 运行时走 `resolve.alias`（根形式 + 子包直引），同样直查源码。注意 `packages/*/tsconfig.json` 无 paths，包间导入经包开发态 `exports.types` 直查源码（5 个发布包），或源码直出（internal / eslint-rules / oxlint-rules）。
- 覆盖率：v8 provider，`packages/**/src/**/*.{ts,tsx}`。阈值：lines:90 / branches:90 / functions:90 / statements:90。
- **`test/types/**` 类型测试约定（全反向断言）**：所有断言必须为 `@ts-expect-error` 反向断言，禁止正向写法。规则与陷阱见 `docs/agents/type-tests.md`。
- **包级 tsconfig（IDE 归属项目）**：各包已显式 `"exclude": ["**/node_modules", "**/dist"]`——继承的 exclude 相对源配置目录解析、对子包无效，曾致 dist 产物（含 `declare global`）被 IDE 项目收录引发重复报错；`check:types:packages`（`test:ci` 一环）逐包 `tsc -p` 检查（见 ADR-0009）。

## TypeScript 严格程度

通过 `tsconfig.base.json` 极度严格：启用了 `verbatimModuleSyntax`、`erasableSyntaxOnly`、`exactOptionalPropertyTypes`、`noUncheckedIndexedAccess`、`noUnusedLocals/Parameters`、`noPropertyAccessFromIndexSignature`。TypeScript v6。

## 工具链特性

- **Node 基准**：24.22.2——`pnpm-workspace.yaml`（`nodeVersion` + `engineStrict`）、根包与 7 个发布包的 `engines`、根 `devEngines`、workflows（setup-node）多处对齐，调整基准需同步修改。
- **Prettier**：printWidth 120；`.type.ts` 和 `.test.ts` 文件为 240
- **ESLint**：测试文件中所有规则禁用（eslint.config.js）。`antfu/no-import-dist: 0`。
- **Git**：`AGENTS.md` 已纳入版本控制（随改动提交）。Husky pre-commit 运行 lint-staged；pre-push 运行 `pnpm check:changesets && pnpm check:skills` 快速门禁（全量 `test:ci` 由 CI 执行；紧急可用 `--no-verify` 跳过，脚本生成分支推送使用 `--no-verify`）。Commitizen 提交（中英双语提示）。
- **Peer 依赖**：全部可选（`alova`、`mathjs`、`react`、`typescript`、`vite`、`zod`）。

## 导入风格

```ts
import { TypeUtil } from "@pawover/kit/utils"; // 核心工具
import { useMount } from "@pawover/kit/hooks/react"; // React hooks
import { useAlovaRequest } from "@pawover/kit/hooks/alova-react"; // Alova hooks（React）
import { useAlovaRequest as useAlovaRequestVue } from "@pawover/kit/hooks/alova-vue"; // Alova hooks（Vue）
import { createRequestGeneration } from "@pawover/kit/hooks/alova-generation"; // 请求代次原语
import type { AnyObject } from "@pawover/kit/types"; // 类型工具（根包子路径）
import { pawoverESLint } from "@pawover/kit/eslint-rules"; // ESLint 规则集（根包子路径）
import { pawoverOxlint } from "@pawover/kit/oxlint-rules"; // Oxlint 纯原生预设（根包子路径）
import { createPluginCssLayerOrder } from "@pawover/kit/vite-plugins"; // Vite 插件（根包子路径）
import { installNaiveUiCssLayer } from "@pawover/kit/vite-plugins/naive-ui-css-layer"; // 样式分层运行时（根包子路径）
import type { PlainObject } from "@pawover/kit-types"; // 类型工具（子包直引）
```

## 注释规范

- 所有公开 API（类 / 方法 / 类型）必须有中文 JSDoc，结构为：功能描述 → 空行 → `@param` / `@returns` / `@throws` → 空行 → `@example`（含 ` ```ts ` 代码块）。
- JSDoc 紧贴所注释的声明：之间不得有空行；新增语句不得插入 JSDoc 与其目标声明之间。
- 参考既有写法的 JSDoc，**类型重载必须逐重载补示例**：方法存在多个重载签名时，`@example` 内必须为**每个重载**提供一个标注 `// 重载 N: <语义描述>` 的使用示例；参数组合变体（如 `null` / `undefined` 组合、`options` 变体）可以并入对应重载示例，用注释行说明。

## Agent skills

### Issue tracker

本仓库的议题（issues）与规格（specs）统一使用 GitHub Issues 管理（通过 `gh` CLI 操作）。详见 `docs/agents/issue-tracker.md`。

### Triage labels

默认标签：`needs-triage` / `needs-info` / `ready-for-agent` / `ready-for-human` / `wontfix`。详见 `docs/agents/triage-labels.md`。

### Domain docs

采用多上下文布局：根目录 `CONTEXT-MAP.md` 指向各子包的 `CONTEXT.md`。详见 `docs/agents/domain.md`。

<!-- BEGIN:turborepo-agent-rules -->

# This is NOT the Turborepo you know

Turborepo configuration, task behavior, and CLI commands can vary between installed versions and may differ from your training data. Resolve the `turbo` package from this file's directory or relevant workspace; in monorepos, it may not be visible from the repository root. For example, run `node -p "require.resolve('turbo/package.json')"` from a workspace that depends on `turbo`.

Read `docs/README.md` inside that installed package first, then read the relevant pages from its `docs/` directory before changing Turborepo configuration or commands. Heed deprecation notices. These bundled docs match the installed package version and are available without network access.

This block is written and re-added by `turbo` before repository-scoped commands when an AI agent is detected. In the Turborepo source repository, its template is defined in `crates/turborepo-cli/src/cli/agent_guidance.rs`. Removing the managed block while updates are enabled means a later qualifying invocation will add it again. Set `"agentGuidance": false` in the root `turbo.json` or `turbo.jsonc` to opt out; this does not remove an existing block. Keep the block committed with your work to avoid an uncommitted change on the next agent invocation.
<!-- END:turborepo-agent-rules -->
