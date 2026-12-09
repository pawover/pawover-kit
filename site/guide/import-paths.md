# 导入路径约定

## 根包 vs 子包直引

根包 `@pawover/kit` 是薄 re-export 结构，通过 `package.json#exports` 重新导出所有子包。两种写法等价：

```ts
// 根包子路径（推荐，统一入口）
import { TypeUtil } from "@pawover/kit/utils";
import { useMount } from "@pawover/kit/hooks/react";
import type { AnyObject } from "@pawover/kit/types";
import { pawoverESLint } from "@pawover/kit/eslint-rules";
import { generateOxlintConfig } from "@pawover/kit/oxlint-rules";
import { id } from "@pawover/kit/zod";

// 子包直引（按需安装单个子包时）
import { TypeUtil } from "@pawover/kit-utils";
import type { PlainObject } from "@pawover/kit-types";
```

## 子路径一览

| 导入路径 | 内容 |
| :--- | :--- |
| `@pawover/kit/types` | 全部类型工具（`AnyObject`、`TreeLike`、`AdvancedRecord`…） |
| `@pawover/kit/types/react` | React 相关类型（`Props`、`PropsWithChildren`、`PropsWithRef`） |
| `@pawover/kit/types/global` | 基础类型的全局入口（填 tsconfig `types`，非导入用；子包直引 `@pawover/kit-types/global`） |
| `@pawover/kit/types/react/global` | React 类型的全局入口（填 tsconfig `types`，非导入用；子包直引 `@pawover/kit-types/react/global`） |
| `@pawover/kit/utils` | 核心 13 个工具类（array / currency / dateTime / env / function / mime / number / object / string / theme / tree / type / validate） |
| `@pawover/kit/utils/math` | `MathUtil`（别名 `@pawover/kit/math`） |
| `@pawover/kit/utils/vite` | `ViteUtil`（别名 `@pawover/kit/vite`） |
| `@pawover/kit/hooks/react` | React Hooks（`useMount`、`useResponsive`…） |
| `@pawover/kit/hooks/alova` | Alova Hooks（React，`useAlovaRequest`、`useAlovaPagination`…） |
| `@pawover/kit/hooks/alova-vue` | Alova Hooks（Vue 3）与 `useRequestGeneration` |
| `@pawover/kit/hooks/generation` | 请求代次原语（`createRequestGeneration` 与 `Generation*` 类型） |
| `@pawover/kit/hooks/generation/vue` | `useRequestGeneration`（Vue 3 作用域绑定） |
| `@pawover/kit/eslint-rules` | ESLint flat config 预设（命名导出工厂 `pawoverESLint(options?, ...userConfigs)`，返回 `FlatConfigComposer`） |
| `@pawover/kit/oxlint-rules` | Oxlint 纯原生预设（命名导出 `pawoverOxlint` / `generateOxlintConfig`，无默认导出） |
| `@pawover/kit/vite-plugins` | Vite 插件：层序注入与资源类型生成（另有 `./vite-plugins/naive-ui-css-layer` 子路径） |
| `@pawover/kit/zod` | Zod v4 Schema（30 个） |

> [!WARNING]
> `@pawover/kit-hooks` 根导出为空（`export {}`）。**不要**从 `@pawover/kit/hooks` 导入任何内容。

## ESM / CJS

除 `@pawover/kit-eslint-rules`、`@pawover/kit-oxlint-rules`（单 ESM 产物）外，其余包均为双格式：

- `import` 条件 → ESM（`.js` / `.d.ts`）
- `require` 条件 → CJS（`.cjs` / `.d.cts`）

`@pawover/kit-eslint-rules` 与 `@pawover/kit-oxlint-rules` 的 `require` 条件指向 ESM 文件，CJS 消费场景经 Node 的 `require(esm)`（Node >= 22.12）加载。命名导出经 `require("@pawover/kit/eslint-rules").pawoverESLint` 取得。

## 仓库内源码直查

发布物 `exports` 仅指向 `dist` 产物（任意工具链均可正常解析），仓库内开发则直查源码：

- `test:types`（`test/tsconfig.json`）经 `paths` 将 `@pawover/kit-*` 映射到源码 `.ts`
- vitest 经 `resolve.alias` 将 `@pawover/kit/*` 与 `@pawover/kit-*` 映射到源码

因此**修改源码后无需先构建**即可运行类型检查与测试。
