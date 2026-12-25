# 项目事实文件（pawover 套件）

本文件是 pawover 套件在本仓库的唯一项目事实来源，供 manager 派单与各角色引用。流程规则本身见规则库 `conventions.md`，本文件只记录项目事实。每条事实的来源列给出文件路径或命令、或标注「manager 裁定」；仓库中未找到依据或经裁定为已知问题的字段，在文末「已知问题」列出并说明处理方式。

## 1. 项目概览

| 事实 | 内容 | 来源 |
| :--- | :--- | :--- |
| 仓库形态 | pnpm 单体仓库，`packageManager` 为 `pnpm@12.16.1`；Turborepo 构建 | `package.json:11`、`turbo.json`、`AGENTS.md:16` |
| Node 基准 | 24.22.2；`engines.node` 为 `>=24.22.2`，`devEngines.runtime` 为 `24.22.2`，CI 的 setup-node 为 `24.22.2` | `package.json:12-20`、`.github/workflows/ci.yml:37-41`、`AGENTS.md:86` |
| 包数 | 7 个发布包 + 1 个内部包，位于 `packages/*`；根包 `@pawover/kit` 重新导出各子包 | `AGENTS.md:16,46-55`、`package.json:247-255`、`scripts/packages.ts:13-20` |
| 发布模型 | Changesets v3 + GitHub Actions 双通道：feature = alpha 预发布，main = 正式版（人工闸门）；流程以 `AGENTS.md` 命令表与 `.changeset/config.json` 为准 | `AGENTS.md:40-42`、`package.json:190-195`、`.changeset/config.json`；manager 裁定（第 2 轮） |

包清单与职责：

| 包 | 目录 | 职责 | 来源 |
| :--- | :--- | :--- | :--- |
| `@pawover/kit-types` | `packages/types/` | 纯类型工具包（无运行时代码），含 `AnyObject` / `PlainObject` / `TreeLike` 等与全局类型入口 | `AGENTS.md:46` |
| `@pawover/kit-utils` | `packages/utils/` | 静态类工具集：`ArrayUtil` / `StringUtil` / `TypeUtil` / `ObjectUtil` 等 | `AGENTS.md:47` |
| `@pawover/kit-hooks` | `packages/hooks/` | React hooks（`src/react/`）与 Alova hooks（共享实现 `src/alova/`、React 入口 `src/alova-react/`、Vue 入口 `src/alova-vue/`）；根导出为空 | `AGENTS.md:48` |
| `@pawover/kit-eslint-rules` | `packages/eslint-rules/` | 自包含 ESLint flat config 预设工厂 `pawoverESLint(...)`（命名导出） | `AGENTS.md:49` |
| `@pawover/kit-oxlint-rules` | `packages/oxlint-rules/` | 纯原生 Oxlint 预设：`pawoverOxlint` / `generateOxlintConfig` + `pawover-oxlint` CLI | `AGENTS.md:51` |
| `@pawover/kit-zod` | `packages/zod/` | Zod v4 schema：id / string / number / boolean / bigint 等 | `AGENTS.md:50` |
| `@pawover/kit-vite-plugins` | `packages/vite-plugins/` | Vite 插件双入口：主入口层序注入 / 资源类型生成，子路径 `./naive-ui-css-layer` 样式分层运行时 | `AGENTS.md:52`、`packages/vite-plugins/package.json:31-51` |
| `@pawover/kit-internal` | `packages/internal/` | 内部工具包（private，不发布，仅构建期使用），供各包 `tsdown.config.ts` 导入 | `AGENTS.md:53` |

## 2. 常用命令

命令原文均可直接复制。执行方一列中，「子 agent」指实现/修复轮自验，「终验」指任务流最终验收派发的 `tester`；门禁派发时点见 `conventions.md`，不在本文件展开。

| 用途 | 可直接复制的命令 | 来源 | 执行方 |
| :--- | :--- | :--- | :--- |
| 安装依赖 | `pnpm install` | CI 用 `pnpm install --frozen-lockfile`（`.github/workflows/ci.yml:52`）；`packageManager` 见 `package.json:11` | 环境准备 |
| 单测 | `pnpm test` | `package.json:173`、`AGENTS.md:22`；双项目 node + jsdom 见 `vitest.config.ts:93-115` | 子 agent / 终验 |
| 类型检查（源码与根配置） | `pnpm check:types` | `package.json:201`、`AGENTS.md:29` | 子 agent / 终验 |
| 类型检查（测试文件） | `pnpm test:types` | `package.json:178`、`AGENTS.md:23` | 子 agent / 终验 |
| 类型检查（逐包项目） | `pnpm check:types:packages` | `package.json:202`、`AGENTS.md:30` | 子 agent / 终验 |
| 只读 lint（本票文件，不带 `--fix`） | `pnpm exec eslint <本票文件路径...> --no-fix --cache --cache-location=.cache/eslint.cache.json` | manager 裁定（第 2 轮）；`--no-fix`、`--cache-location` 经 `pnpm exec eslint --help` 与 `pnpm exec eslint --no-fix --version` 核对可用 | 子 agent |
| 全量验证 | `pnpm test:ci` | `package.json:181`、`AGENTS.md:26`；CI 执行见 `.github/workflows/ci.yml:55` | 终验统一执行，子 agent 中间轮不跑 |
| 构建 | `pnpm build` | `package.json:183`、`AGENTS.md:27`；流水线见 `AGENTS.md:59-65` | 终验 / 需要产物时 |
| 格式化（仅 HTML/JSON） | `pnpm check:format` | `package.json:204`、`AGENTS.md:32` | manager 验收后统一执行 |
| 带修正的 lint | `pnpm check:eslint` | `package.json:203`、`AGENTS.md:31` | manager 验收后统一执行 |
| 生成 Oxlint 配置 | `pnpm exec pawover-oxlint --out .oxlintrc.json`（`--check` 用 PATH 中的 `oxlint` 校验） | `packages/oxlint-rules/src/cli.ts`、`node_modules/.bin/pawover-oxlint` | 需要时 |
| 生成变更说明 | `pnpm changeset` | `package.json:190`、`AGENTS.md:34` | 发布变更时 |

manager 验收后统一执行的两项：`pnpm check:format` 与带 `--fix` 的 `pnpm check:eslint`；子 agent 只跑上表「只读 lint」，不因此要求返工（`conventions.md` accept 分支）。子 agent 中间轮自验限本轮改动范围，不跑全量（同上 verify 分支）；只读 lint 只传本票文件路径，不传全仓 glob（manager 裁定，第 2 轮）。

## 3. 目录与文件

| 类别 | 位置 | 来源 |
| :--- | :--- | :--- |
| 源码 | `packages/*/src/`；各包入口 `packages/*/src/index.ts`（7 个均已核对存在） | `AGENTS.md:46-52`、`package.json:39-168` |
| 源码子路径 | `packages/utils/src/math/`、`packages/utils/src/vite/`、`packages/hooks/src/react/`、`packages/hooks/src/alova/`、`packages/hooks/src/alova-react/`、`packages/hooks/src/alova-vue/`、`packages/types/src/react.ts`、`packages/vite-plugins/src/naive-ui-css-layer/` 等 | `package.json:60-156`、`vitest.config.ts:12-75` |
| 测试 | `test/`（普通目录，非 workspace 包），按 `test/unit/` + `test/integration/` 组织 | `AGENTS.md:69`、`vitest.config.ts:93-115` |
| 类型测试位置 | `test/types/**`（全反向断言约定，见第 8 节）；参考 `test/types/utils/utilsApi.test.type.ts`、`test/types/types/typesApi.test.type.ts` | `AGENTS.md:77`、`docs/agents/type-tests.md:3` |
| 测试脚本与初始化 | `test/scripts/smoke.ts`、`test/scripts/globalTypes.ts`、`test/setup/vitest.setup.ts` | `package.json:179-180`、`vitest.config.ts:80` |
| 文档 | `docs/agents/*.md`、`docs/adr/*.md`、根 `CONTEXT-MAP.md` 与各 `packages/*/CONTEXT.md`、`site/`（VitePress） | `AGENTS.md:55,109-121`、`package.json:196-198` |
| 构建产物 | 各包 `dist/`（tsdown 产物，含声明文件） | `turbo.json:4-18`、`AGENTS.md:63-65` |
| 已提交 metadata | `entry/metadata.json`（数组形状）、`entry/hooks-metadata.json`（`{alovaReact, alovaVue, alovaGeneration, alovaGenerationVue, react}` 五键形状），gitignore 例外，干净检出可直接 pack | `AGENTS.md:65`、`package.json:120,167` |
| entry 目录 | `entry/index.*`、`entry/math.*`、`entry/vite.*`、`entry/types.*`、`entry/types-react.*`、`entry/types-global.d.ts`、`entry/types-react-global.d.ts`、`entry/hooks-react.*`、`entry/hooks-alova-react.*`、`entry/hooks-alova-vue.*`、`entry/hooks-alova-generation.*`、`entry/hooks-alova-generation-vue.*`、`entry/eslint-rules.*`、`entry/oxlint-rules.*`、`entry/vite-plugins.*`、`entry/vite-plugins-naive-ui-css-layer.*`、`entry/zod.*` | `entry/` 目录、`package.json:39-168` |
| 构建流水线 | `tsdown (build:source) → turbo build → postbuild scripts/syncEntry.ts` | `package.json:182-183`、`turbo.json:4-18`、`AGENTS.md:57-65` |

## 4. 任务产物位置

形态：Spec、ticket 以 GitHub Issue 承载；progress 不新建专用 issue，承载于 Spec issue body 的 `## Progress` 段（manager 裁定，第 2 轮，见下文）。所有操作通过 `gh` CLI（`AGENTS.md:113`、`docs/agents/issue-tracker.md:3`）。仓库信息从 `git remote -v` 推断，克隆内 `gh` 自动完成（同上第 14 行）。

可直接复制的 `gh` 命令（下表前 7 项出自 `docs/agents/issue-tracker.md:7-14,38-45`；末项为 manager 裁定，第 2 轮）：

| 操作 | 命令原文 |
| :--- | :--- |
| 创建 Spec / ticket issue（不新建 progress 专用 issue） | `gh issue create --title "..." --body "..."`（多行 body 用 heredoc） |
| 读取（含评论） | `gh issue view <number> --comments` |
| 列出 | `gh issue list --state open --json number,title,body,labels,comments --jq '[.[] | {number, title, body, labels: [.labels[].name], comments: [.comments[].body]}]'` |
| 追加进度 / 裁定 / 验证记录 | `gh issue comment <number> --body "..."` |
| 改写 Spec issue 正文（`## Progress` 段） | `gh issue edit <number> --body-file -`（从标准输入读入新正文；manager 裁定，第 2 轮；本仓库允许用于改写 Spec issue 正文，不改 `issue-tracker.md`） |
| 打标签 / 去标签 | `gh issue edit <number> --add-label "..."` / `gh issue edit <number> --remove-label "..."` |
| 认领 | `gh issue edit <number> --add-assignee @me` |
| 关闭 | `gh issue close <number> --comment "..."` |

三类产物的承载与字段：

- Spec：GitHub Issue，标题 `[spec] <主题>`；该 issue 即本任务流的跟踪 issue，body 承载 Spec 内容（前七段模板 + 验收标准 / 影响面 / 测试 Seam / 建议任务拆解 / 裁定副本 / 待确认问题 / 阻塞项），progress 以同一 issue body 的 `## Progress` 段承载，裁定以 `## Progress` 段为准。依据：manager 裁定（第 2 轮）、`AGENTS.md:113`、`docs/agents/issue-tracker.md:28-30`、`conventions.md` accept 交接协议表。
- ticket：GitHub Issue；内部 ticket 以 wayfinder child 通过 sub-issue 链接到 map（`gh api` 的 sub-issues endpoint，未启用时 child body 顶部写 `Part of #<map>`），字段为标题 / What to build / 验收项 / Blocked by / Status；阻塞关系优先用 GitHub 原生 issue dependencies：`gh api --method POST repos/<owner>/<repo>/issues/<child>/dependencies/blocked_by -F issue_id=<blocker-db-id>`（`<blocker-db-id>` 由 `gh api repos/<owner>/<repo>/issues/<n> --jq .id` 取得，不是 `#number`），不可用时回退到 body 顶部 `Blocked by: #<n>, #<n>` 行。依据：`docs/agents/issue-tracker.md:38-43`、`conventions.md` accept 交接协议表。
- progress：不新建 progress 专用 issue、不新增标签；Spec issue 即跟踪 issue（标题 `[spec] <主题>`）。progress 以该 issue body 的 `## Progress` 段承载，每轮用 `gh issue edit <number> --body-file -` 改写该段；本轮门禁证据、缺陷关闭表、裁定记录写在同一 `## Progress` 段内，不把关键裁定只写在评论里。依据：manager 裁定（第 2 轮）、`AGENTS.md:113`、`docs/agents/issue-tracker.md:7-14`。`## Progress` 段按下列必备字段组织：
  - 批次状态表：批次 / 状态 / 承接 / 会话 ID / 已过门证据（`conventions.md` flow 台账与批次进度段）；
  - 基线：候选提交号（标注候选基线或收尾）、或基线 diff / 工作区标识（同上 accept 分支）；
  - 门禁证据：每门填会话 ID，或「跳过:<门名>：<理由>」/「延后:<门名>：<理由>」记录（同上 flow 分支）；
  - 缺陷关闭表：缺陷 ID / 严重度 / 位置 / 状态 / 关闭依据（同上 accept 分支）；
  - 裁定记录：裁定的唯一持久基线，产生即写、批次收尾补全；Spec 的裁定章节只是副本，冲突以 progress 为准（同上 accept 分支）；
  - 涉及共享层时另写冻结范围与接入边界（同上 flow 分支）。

标签取用：triage 五标签 `needs-triage` / `needs-info` / `ready-for-agent` / `ready-for-human` / `wontfix`（`docs/agents/triage-labels.md:5-11`、`AGENTS.md:115-117`）；wayfinder 标签 `wayfinder:map` 与 `wayfinder:<type>`（`research` / `prototype` / `grilling` / `task`）（`docs/agents/issue-tracker.md:40-41`）；to-tickets 产出的内部 ticket 与 Spec 跟踪 issue 均沿用 `ready-for-agent`，不新增 progress 专用标签；内部 ticket 在 manager 验收通过后由 `ready-for-agent` 改为 `done`（manager 裁定，第 2 轮；`conventions.md` flow、accept 分支），外部 triage issue 不使用 `done`。

## 5. 共享层与共享契约文件清单

下列路径均属共享层或共享契约。改动这些文件的任务必须串行、不得并行；跨包改动同样串行（`conventions.md` delegate 分支「共享契约文件不得并行」）。并行派单前须逐票比对文件清单，任一路径重叠即串行（同上）。

| 类别 | 路径 | 来源 |
| :--- | :--- | :--- |
| entry 产物 | `entry/*`（含 `entry/index.*`、`entry/types.*`、`entry/hooks-*.*`、`entry/eslint-rules.*`、`entry/oxlint-rules.*`、`entry/vite-plugins.*`、`entry/vite-plugins-naive-ui-css-layer.*`、`entry/zod.*`、`entry/metadata.json`、`entry/hooks-metadata.json` 等） | `entry/` 目录、`package.json:35-38,39-168`、`AGENTS.md:67` |
| 根包导出契约 | 根 `package.json` 的 `exports` | `package.json:39-168`、`AGENTS.md:55` |
| 包入口契约 | `packages/*/src/index.ts`（types / utils / hooks / eslint-rules / oxlint-rules / vite-plugins / zod / internal，8 个均已核对存在） | `packages/*/src/index.ts`、`AGENTS.md:46-53` |
| 依赖清单 | 根 `package.json` 的 `dependencies` / `devDependencies` / `peerDependencies`；`pnpm-lock.yaml` | `package.json:247-324`、`pnpm-lock.yaml`、`.github/workflows/ci.yml:47,52` |
| tsconfig 配置 | 根 `tsconfig.json`、`test/tsconfig.json`、`packages/*/tsconfig.json`、`packages/internal/tsconfig.base.json`（`AGENTS.md:73,82` 为陈旧引用，实际严格项在 `packages/internal/tsconfig.base.json`；待单独修订 `AGENTS.md`，不阻塞派单，见「已知问题」1） | `tsconfig.json`、`test/tsconfig.json`、`packages/internal/tsconfig.base.json`、`AGENTS.md:73,78,82,86`；manager 裁定（第 2 轮） |
| ESLint 配置 | `eslint.config.js`（仓库自身由 Node 直跑 eslint-rules 包源码） | `eslint.config.js`、`AGENTS.md:49,88` |
| 构建配置 | `turbo.json`、`vitest.config.ts` | `turbo.json`、`vitest.config.ts` |
| 构建脚本 | `scripts/syncEntry.ts`、`scripts/checkPackageTypes.ts`、`scripts/verifyReleasePlan.ts`、`scripts/checkPack.ts`、`scripts/alignBaseline.ts`、`scripts/prepareReleasePr.ts` 及 `scripts/*.ts` 其余脚本 | `scripts/` 目录、`package.json` scripts、`.changeset/README.md` |

## 6. 中间返工阈值（manager 裁定，照录）

| 项 | 阈值 / 条件 |
| :--- | :--- |
| 定向返工 | 改动文件数 ≤ 5 且未命中全量条件 |
| 全量条件 | 触及共享层或共享契约文件（第 5 节清单）、删除导出 / 改导出签名、依赖清单改动、跨包改动、影响面任一维命中 |
| 兜底 | 不确定即全量 |

来源：本轮派单给出的 manager 裁定。改动文件数由 diff 判定（`conventions.md` report 分支）。本文件不复述自验强度与派发时点，见 `conventions.md` verify / cost 分支。

## 7. 影响面 6 维对照

维度名沿用 `conventions.md` verify 分支的 6 维；下表给出本仓库的落点，判定方式与阈值见该文件 verify 分支与第 6 节。

| 维度 | 本仓库对照 | 来源 |
| :--- | :--- | :--- |
| 共享层 | `packages/internal/`（内部包，仅构建期使用）、`entry/*`、根配置 `tsconfig.json` / `eslint.config.js` / `turbo.json` / `vitest.config.ts` / 根 `package.json`、`scripts/` | `AGENTS.md:51,57-65`、`turbo.json`、`scripts/` |
| 跨模块 | `packages/*` 之间的引用；根包经 `workspace:*` 依赖 7 个发布包 | `package.json:247-255`、`AGENTS.md:55` |
| 契约 | 根 `package.json#exports`、`packages/*/src/index.ts`、`entry/*.d.ts` / `entry/*.d.cts` | `package.json:39-168`、`AGENTS.md:53` |
| 共享类型与生成物 | `packages/types/`、`packages/types/src/global.d.ts` 与 `react-global.d.ts`、`entry/types*.d.ts`、`entry/metadata.json`、`entry/hooks-metadata.json`（构建生成物） | `AGENTS.md:46,65`、`package.json:151-156,167` |
| i18n | 不适用：本仓库为库项目，`AGENTS.md` 与 `vitest.config.ts` 均无 i18n 文案 / 资源目录或检查项；若后续引入，须同步补写本维度 | `AGENTS.md:14-132`、`vitest.config.ts` |
| 共享 composable 与 hook | `packages/hooks/src/react/`、`packages/hooks/src/alova/`（共享实现）、`packages/hooks/src/alova-react/`、`packages/hooks/src/alova-vue/`；根导出为空，须走子路径导入 | `AGENTS.md:48`、`vitest.config.ts:24-31`、`package.json:100-119` |

## 8. 项目专项检查

| 项 | 检查方式 | 来源 |
| :--- | :--- | :--- |
| 类型测试全反向断言 | `test/types/**` 所有断言必须为 `@ts-expect-error` 反向断言，禁止正向写法 `const x: T = api(...)`；决策见 ADR-0003（`docs/adr/0003-type-tests-reverse-assertion.md`） | `docs/agents/type-tests.md:5-11`、`AGENTS.md:77` |
| 公开 API 中文 JSDoc 与重载示例 | 结构：功能描述 → 空行 → `@param` / `@returns` / `@throws` → 空行 → `@example`（含 ` ```ts ` 代码块）；JSDoc 紧贴声明，中间不得有空行；多重载签名须逐重载补示例，标注 `// 重载 N: <语义描述>` | `AGENTS.md:103-107` |
| 提交与 CI 门禁要点 | Husky pre-commit 运行 lint-staged，pre-push 运行 `pnpm check:changesets && pnpm check:skills` 快速门禁（全量 `test:ci` 由 CI 执行）；Commitizen 提交（配置 `cz.config.cjs`）；CI 在 `pnpm install --frozen-lockfile` 后跑 `pnpm test:ci` 与 `node scripts/verifyReleasePlan.ts`；正式版 PR 由 CI 的 `prepare-stable` / `refresh-stable-pr` 自动准备并开启 auto-merge（merge commit），唯一人工操作 = 审核并 Approve PR。main 分支保护：PR + 1 批准 + required `ci`（dismiss_stale_reviews）；feature 保护关闭 allow_force_pushes | `AGENTS.md`、`package.json` scripts、`.github/workflows/{ci,release}.yml`、`.changeset/README.md`、`docs/agents/release-app.md` |

## 9. 开发服务器

不适用：本仓库为库项目（`main` / `module` / `types` 指向 `entry/*`，`files` 仅含 `entry` 与 `skills/kit`，测试命令为一次性的 `vitest run`），无长驻开发服务器；若工具要求端口检查，记「不适用：库项目，无长驻开发服务器」。`pnpm docs:dev`（`vitepress dev site`）为文档预览，不作为开发服务器，交付前无需保留。依据：`package.json:32-38,173,196`、`vitest.config.ts`。

## 已知问题

1. `AGENTS.md:73,82` 提及的根 `tsconfig.base.json` / `tsconfig.build.json` 为陈旧引用，仓库无此文件；实际严格项在 `packages/internal/tsconfig.base.json`，根 `tsconfig.json` 经 `@pawover/kit-internal/tsconfig.json` 继承。处理方式：按实际布局引用，待单独修订 `AGENTS.md`，不阻塞派单；本文件不改 `AGENTS.md`（manager 裁定，第 2 轮）。
2. 第 1 轮据默认不检索隐藏目录的 glob 结果，误判 `AGENTS.md:42` 指向的 `.changeset/README.md` 缺失；本轮核对（隐藏目录 glob 与 `Get-ChildItem -Force .changeset`）确认该文件与 `.changeset/config.json` 均存在。处理方式：发布流程以 `AGENTS.md` 命令表与 `.changeset/config.json` 为准，不按「文件不存在」表述写入；待单独修订 `AGENTS.md`，不阻塞派单（manager 裁定，第 2 轮；存在性为本轮核对结果）。
