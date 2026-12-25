<div align="center">
  <img src="site/public/logo.svg" width="64" alt="pawover-kit logo">
  <h1>pawover-kit</h1>
  <p><b>简体中文</b> | <a href="README.en.md">English</a></p>

  [![npm version](https://img.shields.io/npm/v/@pawover/kit.svg)](https://www.npmjs.com/package/@pawover/kit)
  [![Node version](https://img.shields.io/badge/node-%3E%3D24.22.2-brightgreen.svg)](https://nodejs.org)
  [![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
  [![Docs](https://img.shields.io/badge/docs-pawover--kit--docs-3B82F6.svg)](https://pawover.github.io/pawover-kit/)
</div>

> 一个基于 TypeScript 的开源工具包合集：类型工具、静态工具类、React / Alova Hooks、ESLint / Oxlint 规则集、Vite 插件与 Zod Schema，开箱即用、类型完备。

pawover-kit 是一个 pnpm 单体仓库（monorepo），由 7 个独立可发布的子包组成。根包 `@pawover/kit` 聚合重新导出所有子包，也可以按需单独安装使用。

> 📚 **技术文档**：[https://pawover.github.io/pawover-kit/](https://pawover.github.io/pawover-kit/) —— 完整的 API 参考、指南与实战示例见文档站；本文档只保留最简介绍。

## 特性

- ESM / CJS 双格式产物，附带完整类型声明
- `exports` 仅指向 `dist` 产物，任意工具链（node / vite / vitest / webpack 等）均可正常解析

## 子包

| 包 | 说明 | 最新版本 | 下载量 |
| :-- | :-- | :-- | :-- |
| `@pawover/kit` | 聚合根包，重新导出所有子包 | [![npm version](https://img.shields.io/npm/v/@pawover/kit.svg)](https://www.npmjs.com/package/@pawover/kit) | [![npm downloads](https://img.shields.io/npm/dm/@pawover/kit.svg)](https://www.npmjs.com/package/@pawover/kit) |
| `@pawover/kit-types` | 纯类型工具包（无运行时代码） | [![npm version](https://img.shields.io/npm/v/@pawover/kit-types.svg)](https://www.npmjs.com/package/@pawover/kit-types) | [![npm downloads](https://img.shields.io/npm/dm/@pawover/kit-types.svg)](https://www.npmjs.com/package/@pawover/kit-types) |
| `@pawover/kit-utils` | 15+ 个静态工具类 | [![npm version](https://img.shields.io/npm/v/@pawover/kit-utils.svg)](https://www.npmjs.com/package/@pawover/kit-utils) | [![npm downloads](https://img.shields.io/npm/dm/@pawover/kit-utils.svg)](https://www.npmjs.com/package/@pawover/kit-utils) |
| `@pawover/kit-hooks` | React + Alova Hooks | [![npm version](https://img.shields.io/npm/v/@pawover/kit-hooks.svg)](https://www.npmjs.com/package/@pawover/kit-hooks) | [![npm downloads](https://img.shields.io/npm/dm/@pawover/kit-hooks.svg)](https://www.npmjs.com/package/@pawover/kit-hooks) |
| `@pawover/kit-eslint-rules` | ESLint 规则集（flat config） | [![npm version](https://img.shields.io/npm/v/@pawover/kit-eslint-rules.svg)](https://www.npmjs.com/package/@pawover/kit-eslint-rules) | [![npm downloads](https://img.shields.io/npm/dm/@pawover/kit-eslint-rules.svg)](https://www.npmjs.com/package/@pawover/kit-eslint-rules) |
| `@pawover/kit-oxlint-rules` | Oxlint 纯原生预设（不加载 ESLint JS 插件） | [![npm version](https://img.shields.io/npm/v/@pawover/kit-oxlint-rules.svg)](https://www.npmjs.com/package/@pawover/kit-oxlint-rules) | [![npm downloads](https://img.shields.io/npm/dm/@pawover/kit-oxlint-rules.svg)](https://www.npmjs.com/package/@pawover/kit-oxlint-rules) |
| `@pawover/kit-vite-plugins` | Vite 插件：层序注入与资源类型生成、Naive UI 样式分层 | [![npm version](https://img.shields.io/npm/v/@pawover/kit-vite-plugins.svg)](https://www.npmjs.com/package/@pawover/kit-vite-plugins) | [![npm downloads](https://img.shields.io/npm/dm/@pawover/kit-vite-plugins.svg)](https://www.npmjs.com/package/@pawover/kit-vite-plugins) |
| `@pawover/kit-zod` | Zod v4 校验器 | [![npm version](https://img.shields.io/npm/v/@pawover/kit-zod.svg)](https://www.npmjs.com/package/@pawover/kit-zod) | [![npm downloads](https://img.shields.io/npm/dm/@pawover/kit-zod.svg)](https://www.npmjs.com/package/@pawover/kit-zod) |

<blockquote style="background: rgba(9, 105, 218, 0.05); border-left: 4px solid #0969da; border-radius: 6px; padding: 12px 16px;">
  <b>📝 注意</b>：<code>@pawover/kit-hooks</code> 的根导出为空，请始终从 <code>@pawover/kit/hooks/react</code>、<code>@pawover/kit/hooks/alova-react</code>（React）、<code>@pawover/kit/hooks/alova-vue</code>（Vue）、<code>@pawover/kit/hooks/alova-generation</code>（请求代次原语）或 <code>@pawover/kit/hooks/alova-generation/vue</code>（Vue 代次 helper）子路径导入。
</blockquote>

## 安装

使用根包聚合导入：

```bash
pnpm add @pawover/kit
```

或按需安装单个子包：

```bash
pnpm add @pawover/kit-types
pnpm add @pawover/kit-utils
pnpm add @pawover/kit-hooks
pnpm add @pawover/kit-eslint-rules
pnpm add @pawover/kit-oxlint-rules
pnpm add @pawover/kit-vite-plugins
pnpm add @pawover/kit-zod
```

<blockquote style="background: rgba(191, 135, 16, 0.05); border-left: 4px solid #bf870f; border-radius: 6px; padding: 12px 16px;">
  <b>⚠️ 警告</b>：<code>alova</code>、<code>mathjs</code>、<code>react</code>、<code>vue</code>、<code>vite</code>、<code>zod</code> 为可选 peer 依赖：使用对应功能前需自行安装（如 <code>@pawover/kit/hooks/alova-react</code> 需要 <code>alova</code> 与 <code>react</code>，<code>@pawover/kit/hooks/alova-vue</code> 需要 <code>alova</code> 与 <code>vue</code>；<code>@pawover/kit/hooks/alova-generation</code> 不依赖框架）。
</blockquote>

## 快速开始

```ts
import { TypeUtil } from "@pawover/kit/utils";
import { useMount } from "@pawover/kit/hooks/react";
import { useAlovaRequest } from "@pawover/kit/hooks/alova-react";
import type { AnyObject } from "@pawover/kit/types";
import { pawoverESLint } from "@pawover/kit/eslint-rules";
import { generateOxlintConfig } from "@pawover/kit/oxlint-rules";
import { createPluginCssLayerOrder } from "@pawover/kit/vite-plugins";
import { installNaiveUiCssLayer } from "@pawover/kit/vite-plugins/naive-ui-css-layer";
import { id } from "@pawover/kit/zod";

// 类型工具
const obj: AnyObject = { a: 1, b: "2" };

// 静态工具类
TypeUtil.isString("hello"); // true

// React Hook
useMount(() => {
  console.log("mounted");
});

// ESLint flat config 预设（自包含）
export default pawoverESLint({ javascript: true, typescript: true });

// Oxlint 纯原生预设（生成带 $schema 的 .oxlintrc.json）
generateOxlintConfig({ javascript: true, typescript: true });

// Vite 插件：把层序声明内联进 HTML head
createPluginCssLayerOrder({ cssFile: "src/styles/index.css", requiredLayers: ["vendor", "utilities"] });

// 样式分层运行时（浏览器侧，从子路径导入）
installNaiveUiCssLayer({ layerName: "vendor" });

// Zod Schema
id.parse("abc"); // "abc"
```

> Oxlint 预设与 ESLint 预设的差异、14 组选项与关闭语义见 [site/api/oxlint-rules.md](site/api/oxlint-rules.md)；type-aware 检查需安装 `tsrs` 或 `oxlint-tsgolint`，见 [type-aware 后端说明](site/api/oxlint-rules.md)。

## 环境要求

- Node.js >= 24.22.2
- pnpm >= 11

## 开发

```bash
git clone https://github.com/pawover/pawover-kit.git
cd pawover-kit
pnpm install
```

常用命令：

| 命令 | 说明 |
| :--- | :--- |
| `pnpm test` | vitest 全量运行（1340 条测试 / 43 个文件，node + jsdom 双环境） |
| `pnpm test:types` | 测试文件的类型检查 |
| `pnpm test:ci` | 完整 CI 流程：类型检查 → 测试 → 构建 → 冒烟 → pack 检查 |
| `pnpm build` | turbo 构建全部子包（tsdown 生成 ESM/CJS 双格式与类型声明） |
| `pnpm check` | 并行运行 types / eslint / format 检查 |
| `pnpm docs:dev` | 本地预览文档站（VitePress，源码见 `site/`） |
| `pnpm docs:gen` | 从源码 JSDoc 重新生成 API 参考页（改源码注释后需重新生成） |

## 发布

由 Changesets v3 + GitHub Actions 驱动的**双通道发布模型**（完整细节见 [.changeset/README.md](./.changeset/README.md)）：

- **feature = alpha 预发布通道**：push feature 全自动——CI 前置检查（`verifyReleasePlan.ts`）→ select-mode（决定发布动作）→ version PR（`ci:version` 先 `alignBaseline` 对齐 main 稳定版基线并清旧 pre 归档）→ version job 等 CI 绿后合并 → dispatch 触发 publish，发布 `alpha` dist-tag
- **main = 正式版通道**：alpha 发布成功后 CI 自动运行 `prepare-stable`，创建/更新 `release-main → main` 正式版 PR（合并 feature、冲突确定性处理、清 `.changeset/pre/`、剥离 prerelease 版本、重算并记录 intent 审查账本）并启用 **auto-merge（merge commit）**；main 推进时 `refresh-stable-pr` 自动刷新该 PR
- **唯一人工操作**：审核并 **Approve** 正式版 PR——批准后 GitHub auto-merge 以 **merge commit** 自动合并（不要手动 Squash/Rebase），main push 自动发布 `latest`；下一次 alpha 的 `ci:version` 自动对齐基线，无需手工回推
- **核心设计**：任何自动化都不会越过人工确认节点；正式版人工只做审核批准，其余全自动

常用命令：

| 操作 | 命令 |
| :--- | :--- |
| 写变更说明 | `pnpm changeset` |
| 发布 alpha（自动） | `git push origin feature` |
| 发布正式版（唯一人工操作） | 等待 alpha 发布后 CI 自动创建/刷新 `release-main → main` PR → **审核并 Approve**（auto-merge 以 merge commit 合并） |
| 本地调试正式版准备 | `pnpm release:merge`（默认 dry-run 仅校验；`--apply` 才推送并创建/更新 PR）；正常流程不需要 |
| 非发布内容同步到 main | `pnpm sync:main` → 人工合并 PR（版本保持 main 侧，不触发发布） |
| 稳定版基线同步 | 自动：下一次 alpha 的 `ci:version` 内 `scripts/alignBaseline.ts` 对齐 main 稳定版基线并清旧 `.changeset/pre/`（无手工 `syncBaseline.ts`） |
| 应急手动发布 | `pnpm pre:enter-alpha && pnpm build && pnpm changeset publish` |

> Trusted Publishing / OIDC：全程无需 npm token；分支保护、检查明细、FAQ 见 `.changeset/README.md`。

## 测试

- **单元测试**：vitest 双项目（node 环境覆盖 utils / zod / eslint-rules，jsdom 环境覆盖 hooks）
- **类型测试**：`test/types/` 下以 `.test.type.ts` 结尾的类型级 API 测试，由 `test:types` 全量检查
- **冒烟测试**：构建后验证所有 dist 产物可正常导入

## 构建流水线

```text
tsdown (build:source) → metadata 提取 (build:metadata) → turbo build
```

- **tsdown** 负责打包与类型声明生成
- **syncEntry.ts**（根 postbuild）读取 utils / hooks 的 dist 导出名，生成 `entry/metadata.json` 与 `entry/hooks-metadata.json`（五键 `{alovaReact, alovaVue, alovaGeneration, alovaGenerationVue, react}`）
- 仓库内测试（`test:types` / vitest）经 tsconfig `paths` 与 `resolve.alias` 直查源码，改源码无需先构建