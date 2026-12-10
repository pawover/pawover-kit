# 简介

> 一个基于 TypeScript 的开源工具包合集：类型工具、静态工具类、React / Alova Hooks、ESLint / Oxlint 规则集与 Zod Schema，开箱即用、类型完备。

pawover-kit 是一个 pnpm 单体仓库（monorepo），由 7 个独立可发布的子包组成。根包 `@pawover/kit` 聚合重新导出所有子包，也可以按需单独安装使用。

## 特性

- **纯类型工具** `@pawover/kit-types`：无运行时代码，提供 `AnyObject`、`TreeLike`、`AnyFunction` 族、`AdvancedRecord`、`ApiNameCheck` 等常用类型
- **静态工具类** `@pawover/kit-utils`：数组、字符串、对象、树、货币、日期、数学等 15 个工具类、144 个静态方法
- **React / Alova Hooks** `@pawover/kit-hooks`：`useMount`、`useUnmount`、`useLatest`、`useResponsive`、`useTitle` 与 Alova 请求系列 Hooks
- **ESLint flat config 预设** `@pawover/kit-eslint-rules`：自包含（上游插件随包精确锁定并自动注册，同时依赖同仓库 `@pawover/kit-utils` 作为装配期共享工具），8 大规则组（javascript / typescript / react / vue / stylistic / antfu / import / importSort；`reactHooks` 已并入 `react`）按开关启用，`vue` 与 `vueTemplate` 分 script / 模板两层，`stylistic` / `vue` 组额外提供风格与命名快捷开关
- **Oxlint 纯原生预设** `@pawover/kit-oxlint-rules`：只启用 Oxlint 内置规则与原生插件，零 ESLint JS 插件；14 个正式组（javascript / typescript / import / react / vue / jest / vitest / unicorn / jsxA11y / jsdoc / nextjs / node / promise / reactPerf，`javascript` 聚合 eslint 与 oxc）按开关启用、全部默认关闭，`typescript` 默认开启 type-aware 检查，需消费端显式安装 `tsrs` 或 `oxlint-tsgolint` 之一；同时提供 `pawover-oxlint` 生成器输出带 `$schema` 的 `.oxlintrc.json`
- 两套 lint 预设的 `javascript` 规则均默认关闭，需要时显式开启；ESLint 的基础 parser 层默认常驻，可用 `javascript: { parser: false }` 关闭
- **Vite 插件** `@pawover/kit-vite-plugins`：层序注入与资源类型生成，`./naive-ui-css-layer` 子路径提供 Naive UI 样式分层运行时
- **Zod v4 Schema** `@pawover/kit-zod`：id、string、number、boolean、bigint 等 30 个常用校验器
- 附带完整类型声明；除 eslint-rules、oxlint-rules（单 ESM，CJS 经 `require(esm)` 可达）外的包均为 ESM / CJS 双格式产物
- `exports` 仅指向 `dist` 产物，任意工具链（node / vite / vitest / webpack 等）均可正常解析

## 包结构

| 包                          | 说明                         | 导入路径                                                          |
| :-------------------------- | :--------------------------- | :---------------------------------------------------------------- |
| `@pawover/kit-types`        | 纯类型工具包（无运行时代码） | `@pawover/kit/types`，react 相关类型见 `@pawover/kit/types/react` |
| `@pawover/kit-utils`        | 静态工具类                   | `@pawover/kit/utils`（另有 `./math`、`./vite` 子路径）            |
| `@pawover/kit-hooks`        | React Hooks + Alova Hooks（React / Vue）+ 请求代次 | `@pawover/kit/hooks/react`、`@pawover/kit/hooks/alova-react`、`@pawover/kit/hooks/alova-vue`、`@pawover/kit/hooks/alova-generation`、`@pawover/kit/hooks/alova-generation/vue` |
| `@pawover/kit-eslint-rules` | ESLint 规则集                | `@pawover/kit/eslint-rules`                                       |
| `@pawover/kit-oxlint-rules` | Oxlint 纯原生预设            | `@pawover/kit/oxlint-rules`                                       |
| `@pawover/kit-vite-plugins` | Vite 插件                    | `@pawover/kit/vite-plugins`（另有 `./vite-plugins/naive-ui-css-layer`） |
| `@pawover/kit-zod`          | Zod v4 Schema                | `@pawover/kit/zod`                                                |

> [!NOTE]
> `@pawover/kit-hooks` 的根导出为空，请始终从 `@pawover/kit/hooks/react`、`@pawover/kit/hooks/alova-react`（React）、`@pawover/kit/hooks/alova-vue`（Vue）、`@pawover/kit/hooks/alova-generation`（请求代次原语）或 `@pawover/kit/hooks/alova-generation/vue`（Vue 代次 helper）子路径导入。

## 环境要求

- Node.js >= 24.22.2
- pnpm >= 11（开发与发布）

## 下一步

- [安装](installation) —— 安装根包或按需安装子包
- [快速开始](quick-start) —— 5 分钟跑通每个包的典型用法
- [API 参考](/api/import-map) —— 全部导出与签名
