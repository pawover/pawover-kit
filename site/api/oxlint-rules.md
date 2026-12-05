# @pawover/kit-oxlint-rules

纯原生 Oxlint 预设：只启用 Oxlint 内置规则与原生插件，不加载任何 ESLint JS 插件。规则值在编写期参考 `@pawover/kit-eslint-rules`，未覆盖项在本文声明；用户通过各组 `overrides` 覆盖预设值。两个包各自维护规则预设，不承诺跨版本行为一致。

实测基准：oxlint `1.96.0`；本地人工验证使用 tsrs `7.1.0-beta.tsrs9`，消费端可自选后端与版本。

## 导出

| 导出 | 说明 |
| :--- | :--- |
| `pawoverOxlint(options?)` | 返回纯 JSON 可序列化的 `PawoverOxlintConfig`，供 `oxlint.config.ts` 的 `extends` 使用；无默认导出 |
| `generateOxlintConfig(options?)` | 返回带 `$schema` 的 JSON 文本，可写入 `.oxlintrc.json` |
| `pawoverOxlintUnsupportedRules` | 六组未覆盖规则清单，单条记录类型为 `PawoverOxlintUnsupportedRule`；只用于人工复核 |
| `PawoverOxlintOptions` 等类型 | 全部公共类型使用 `PawoverOxlint*` 前缀 |
| CLI `pawover-oxlint` | `--out <path>` 写入文件、`--check` 校验生成的配置、`--javascript` 启用 javascript 组、`-h` / `--help` |

## 选项与六组

```ts
import { pawoverOxlint } from "@pawover/kit-oxlint-rules";

export default {
  extends: [
    pawoverOxlint({
      javascript: true,
      typescript: { typeAware: true },
      import: { overrides: { "import/no-cycle": "error" } },
      react: true,
      vue: true,
    }),
  ],
};
```

| 组 | 规则数 | 启用方式 | 说明 |
| :--- | :--- | :--- | :--- |
| `javascript` | 117 | `javascript: true` | `{ rules: false }` 同时关闭规则与 `categories` |
| `typescript` | 44 | `typescript: true` | 默认 `typeAware: true` |
| `stylistic` | 0 | `stylistic: true` | 原生无 stylistic 插件，空表；保留组开关是为了参数形状对齐 |
| `import` | 6 | `import: true` | `import/*` 原生插件 |
| `react` | 38 | `react: true` | 含 hooks 规则；`react-hooks/*` 诊断 |
| `vue` | 42 | `vue: true` | 仅 `<script>`，不含模板规则 |

每组接受 `{ rules?, overrides? }`（`PawoverOxlintRulesOverrideOptions`），与 ESLint 的同名基类一致；`javascript` 另以 `PawoverOxlintJavaScriptOptions` 表达。优先级：分组 `overrides` > 预设值 > Oxlint 默认（`categories`）。`rules: false` 只跳过该组的规则合并（`overrides` 一并跳过），该组的原生插件仍会注册；javascript 同时不写 `categories`。severity 直接使用 `0 | 1 | 2`（Oxlint schema 同时接受 `"off" | "warn" | "error"`）。

`javascript` 默认关闭：不合并 `javascriptRules`，也不写 `categories`。`javascript: true` 启用规则并写 `categories: { correctness: "error" }`；`javascript: { rules: false }` 等价关闭两者。`plugins: ["eslint", "oxc"]` 始终保留，供其他组规则使用。

```ts
pawoverOxlint(); // rules: {}，无 categories
pawoverOxlint({ javascript: true }); // javascriptRules + categories
pawoverOxlint({ javascript: { rules: false } }); // 两者都不写
pawoverOxlint({ typescript: { rules: false } }); // 插件注册，规则与 overrides 跳过
```

`typescript: { rules: false }` 只保留 typescript 插件，不合并类型感知规则，也不写 `options.typeAware`；需要类型感知检查时至少保持 `rules` 默认开启。

不提供：`mode`、`native`、顶层 `rules`、`jsPlugins`、`react.tier`、`react.compiler`、`vue.naming`、`antfu`、`importSort`。

## 与 ESLint 组选项对照

两个包尽量保持同名同义：

| 能力 | ESLint | Oxlint |
| :--- | :--- | :--- |
| 组规则开关 | `rules?: boolean`（`PawoverESLintRulesOverrideOptions`） | `rules?: boolean`（`PawoverOxlintRulesOverrideOptions`） |
| 组规则覆盖 | `overrides?: PawoverESLintRuleMap` | `overrides?: PawoverOxlintRuleMap` |
| `rules: false` | 跳过该组 rules 层（typescript / react 的 type-aware 层一并跳过），parser / setup 保留 | 跳过该组规则合并与 `overrides`，原生插件注册保留 |
| javascript 开关 | `boolean \| PawoverESLintJavaScriptOptions`，默认 `false`；基础 parser 独立常驻 | `boolean \| PawoverOxlintJavaScriptOptions`，默认 `false`；`categories` 随规则启用 |
| 专属字段 | `parser` / `overridesTypeAware` / `filesTypeAware` / `compiler` / `naming` | `typescript.typeAware` |

Oxlint 没有 parser 层，`rules: false` 不会影响文件范围或插件注册。

## 纯原生边界

- 不加载 ESLint JS 插件，不生成、不解析 `jsPlugins`；返回值是纯数据，不注册插件对象。
- 不迁移 eslint-rules 的 `.override(name, config)` 链式能力。
- 与 eslint-rules 无运行时依赖：不 import 对方、不共享数据模块、不读其构建产物。
- Oxlint 独有规则的额外诊断属预期，不算与 ESLint 不一致。

## 未覆盖项

eslint-rules 中启用、但 Oxlint 无原生实现的规则记录在 `src/unsupported.ts`，并通过包入口导出为 `pawoverOxlintUnsupportedRules`（单条记录类型 `PawoverOxlintUnsupportedRule`），只用于人工复核，不参与配置生成。

| 组 | 未覆盖数 | 代表项 |
| :--- | :--- | :--- |
| `javascript` | 5 | `no-dupe-args`、`require-atomic-updates`、`no-octal`、`no-undef-init`、`strict` |
| `typescript` | 2 | `typescript/member-ordering`、`typescript/typedef` |
| `stylistic` | 62 | 原生无 stylistic 插件；62 条 `stylistic/*` 启用项无对应（另 1 条 `jsx-pascal-case` 归 react 组） |
| `import` | 0 | 全部对齐 |
| `vue` | 32 | script 中无原生对应的 Vue 规则（如 `vue/order-in-components`、`vue/define-macros-order`） |
| `react` | 50 | 46 条无原生对应 + 4 条 type-aware |

react 的 4 条 type-aware 启用项不写入配置：`no-implicit-key`、`no-implicit-ref`、`no-leaked-conditional-rendering`、`no-unused-props`。

## TypeScript / type-aware 后端

`typescript: true` 默认写入 `options.typeAware: true`。类型感知检查需要消费端显式安装 Oxlint 支持的后端之一，本包不捆绑、也不锁定后端：

```bash
pnpm add -D tsrs@latest
# 或
pnpm add -D oxlint-tsgolint@latest
```

pnpm 不会把传递依赖的 bin 暴露到消费端根 `node_modules/.bin`，因此本包不通过 `dependencies` 代为安装——只装本包后 `oxlint --type-aware` 仍会报找不到 type-aware 可执行文件。后端缺失由 `oxlint` 自身报错并提示安装 `tsrs` 或 `oxlint-tsgolint`。不需要类型信息时用逃生阀关闭：

```ts
pawoverOxlint({ typescript: { typeAware: false } });
```

## react 差异

- hooks 诊断的 scope 是 `react-hooks/*`，而配置键是 `react/*`；升级 oxlint 时需复核该映射。
- 5 条同名规则的选项不兼容，按 Oxlint 的选项能力写入，未传 ESLint 侧选项：`exhaustive-deps`、`rules-of-hooks`、`jsx-no-useless-fragment`、`dom-no-unknown-property`、`dom-no-unsafe-target-blank`。
- 改名同义示例：`dom-no-dangerously-set-innerhtml` → `react/no-danger`、`dom-no-void-elements-with-children` → `react/void-dom-elements-no-children`。

## vue 边界

本包只覆盖 `<script>`，不检查模板（Oxlint 尚无模板 linting）。需要模板规则时自行组合 `@pawover/kit-eslint-rules` + ESLint；本包不做运行时联动。

## 生成器与 CLI

```bash
pnpm exec pawover-oxlint --out .oxlintrc.json
pnpm exec pawover-oxlint --javascript --out .oxlintrc.json
pnpm exec pawover-oxlint --check
```

- 默认不启用 javascript；`--javascript` 通过 `generateOxlintConfig({ javascript: true })` 生成规则与 `categories`。
- 输出仅原生字段：`$schema`、`plugins`、`rules`、`options.typeAware`，以及启用 javascript 时的 `categories`；不输出 `jsPlugins`。
- `$schema` 固定为相对路径 `./node_modules/oxlint/configuration_schema.json`；`--out` 写入子目录时，该路径可能不指向实际 schema。
- `--check` 调用 PATH 中的 `oxlint -c <path> --print-config`，需要已安装 `oxlint`。
- CommonJS 项目仅警告不拒绝：写入 `.ts` / `.mts` / `.cts` 目标后提示 `oxlint.config.ts` 需要 ESM；不改变退出码，`.ts` 内容仍是 JSON 文本而非 `export default`。
- 不改写用户 `oxlint.config.ts`，只打印或写出片段。

## 抽样验证记录

- 对齐抽样表：`test/unit/oxlint-rules/alignment.ts`（每组 1–3 条代表规则，回看 eslint-rules 原始值）。
- 抽样双跑：`test/integration/oxlint-rules/sampleParity.test.ts`（javascript / typescript / import / react / vue 各取代表规则，断言诊断存在性一致）。
- 版本记录以 `node_modules/oxlint/package.json` 的 `1.96.0` 为准；本地人工验证另用 tsrs `7.1.0-beta.tsrs9`，消费端自选后端与版本。升级 oxlint 后需人工抽样复核，不设自动漂移守卫。
