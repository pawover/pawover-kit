# ADR-0002: 共享实现与框架入口分层（alova-react / alova-vue / alova-generation）

`@pawover/kit-hooks` 的 Alova hooks 目录与公共入口重组为「共享实现 + 框架入口」：`src/alova` 只承载框架无关实现，React 与 Vue 分别落到 `src/alova-react` 与 `src/alova-vue`，公共入口收敛为 `alova-react`、`alova-vue`、`alova-generation`、`alova-generation/vue` 四个。旧入口 `/alova`、`/generation`、`/generation/vue` 删除，不保留兼容别名；`alova-vue` 不再导出 `useRequestGeneration`。本 ADR 取代 ADR-0001 中的入口命名部分（代次语义与 pagination fork 决策仍以 ADR-0001 为准）。

## 背景

ADR-0001 把 `/alova` 定为 React 入口、`/alova-vue` 定为 Vue 入口，并让代次原语独立为 `/generation`（框架无关）与 `/generation/vue`（Vue helper）。运行一段时间后暴露三个结构问题：

1. `src/alova` 同时是 React 公共入口与 React/Vue 共享实现目录，目录语义混在一起；代次、pagination fork 等框架无关代码散落在顶层 `src/generation`、`src/pagination`。
2. 入口命名不成体系：`alova` / `alova-vue` / `generation` / `generation/vue` 混用「框架」与「能力」两套命名，React 入口无法从名字直接看出框架归属。
3. 原语入口与 Vue helper 若合并到同一入口，纯原语消费端会被迫安装 `vue`；拆开又与 `alova-*` 命名体系不一致。

## 决策

1. **`src/alova` 只放共享实现**：`generation/`、`pagination/` 的 fork 核心与类型、`hookOptions.ts`、`createBeforeRequestMiddleware.ts`、`types.ts`。目录内不放公共入口 `index.ts`，内部模块用直接相对导入，避免出现「看起来像入口」的内部 barrel。
2. **框架入口按目录拆分**：`src/alova-react` 放 React 三个 hook、runtime、`paginationAdapter` 与 `index.ts`；`src/alova-vue` 放 Vue 三个 hook、runtime、`paginationAdapter` 与 `index.ts`。
3. **公共入口为四个**：
   - `@pawover/kit-hooks/alova-react`（根包 `@pawover/kit/hooks/alova-react`）：三个 hook 与 `BeforeRequestHandler`。
   - `@pawover/kit-hooks/alova-vue`（根包 `@pawover/kit/hooks/alova-vue`）：三个 hook 与 `BeforeRequestHandler`，不导出 `useRequestGeneration`。
   - `@pawover/kit-hooks/alova-generation`（根包 `@pawover/kit/hooks/alova-generation`）：只导出 `createRequestGeneration` 与 `Generation*` / `RequestGeneration` 类型，模块图不出现 `vue`。
   - `@pawover/kit-hooks/alova-generation/vue`（根包 `@pawover/kit/hooks/alova-generation/vue`）：只导出 `useRequestGeneration`，依赖 `vue`。
4. **删除旧入口**：`/alova`、`/generation`、`/generation/vue` 及根包对应路径删除，不保留 deprecated 别名。迁移关系为 `/alova` → `/alova-react`、`/generation` → `/alova-generation`、`/generation/vue` → `/alova-generation/vue`。
5. **Vue helper 独立**：`useRequestGeneration` 只从 `alova-generation/vue` 导出。`alova-generation` 主入口不得引用 `vue.ts`，以保证纯原语消费端零框架依赖。
6. **metadata 五键**：`entry/hooks-metadata.json` 改为 `{alovaReact, alovaVue, alovaGeneration, alovaGenerationVue, react}`，与四个入口一一对应；`alovaGeneration` 只列通用导出，`alovaGenerationVue` 列 `useRequestGeneration`。`entry/metadata.json`（utils 数组）不变。

## 替代方案

- **单入口 `alova-generation` 同时导出原语与 `useRequestGeneration`**：入口更少，但纯原语消费端被迫安装 `vue`，被否。
- **保留 `/alova`、`/generation`、`/generation/vue` 作为 deprecated 别名**：可避免 breaking，但会把旧入口长期固化，并使 metadata 出现重复键，与本次命名收敛目标冲突，被否。
- **新增 `src/alova-generation-vue/` 目录承载 `useRequestGeneration`**：与共享实现分层重复，增加无收益层级，取 `src/alova/generation/vue.ts` 单文件入口。

## 影响

- 入口删除属 breaking，按 0.x 语义以 `@pawover/kit-hooks` `minor` 发新 alpha（`0.2.0-alpha.0 → 0.3.0-alpha.0`），正文标注删除入口、新增入口、metadata 五键变化与 `refresh` / `reload` 返回类型修正。
- `entry/*` shim、根 `package.json#exports`、`tsconfig` paths、vitest alias 与 `syncEntry.ts` 同步调整，并由入口集成测试、metadata 集成测试、smoke 与 `check:pack` 兜底。
- 技能与站点文档按四入口重写；`site/api/hooks/alova/` 迁移为 `site/api/hooks/alova-react/`。

Status: accepted
