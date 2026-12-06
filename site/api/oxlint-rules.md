# @pawover/kit-oxlint-rules

纯原生 Oxlint 预设：只启用 Oxlint 内置规则与原生插件，不加载任何 ESLint JS 插件。14 个正式组全部默认关闭，`false` / 缺省不注册插件、不输出规则；组开启时注册插件并合并组表，组 `rules: false` 时插件保留、该组独占规则写 `0`，13 条跨组规则由其它规则开启的组按并集决定；规则值来自包内手写的全量表，不依赖 Oxlint 默认值。用户通过各组 `overrides` 覆盖预设值。与 `@pawover/kit-eslint-rules` 各自维护规则预设，不承诺跨版本行为一致。

实测基准：oxlint `1.96.0`；本地人工验证使用 tsrs `7.1.0-beta.tsrs9`，消费端可自选后端与版本。

## 导出

| 导出 | 说明 |
| :--- | :--- |
| `pawoverOxlint(options?)` | 返回纯 JSON 可序列化的 `PawoverOxlintConfig`，供 `oxlint.config.ts` 的 `extends` 使用；无默认导出 |
| `generateOxlintConfig(options?)` | 返回带 `$schema` 的 JSON 文本，可写入 `.oxlintrc.json` |
| `PawoverOxlintOptions` 等类型 | 全部公共类型使用 `PawoverOxlint*` 前缀 |
| CLI `pawover-oxlint` | `--out <path>` 写入文件、`--check` 校验生成的配置、`--javascript` 启用 javascript 组、`-h` / `--help` |

## 选项与十四组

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

| 组 | 行数（行计） | 生效（行计） | 零值（行计） | 说明 |
| :--- | ---: | ---: | ---: | :--- |
| `javascript` | 214 | 131 | 83 | 聚合 `eslint` + `oxc`；关闭时落到关闭基线（214 条 `0` 起点），跨组规则由其它规则开启的组决定 |
| `typescript` | 121 | 44 | 77 | 默认 `typeAware: true` |
| `import` | 33 | 11 | 22 | `import/*` 原生插件 |
| `react` | 85 | 45 | 40 | 含 hooks 规则；`react-hooks/*` 诊断 |
| `vue` | 51 | 42 | 9 | 仅 `<script>`，不含模板规则 |
| `jest` | 66 | 12 | 54 | `jest/*` 原生插件 |
| `vitest` | 79 | 17 | 62 | `vitest/*` 原生插件 |
| `unicorn` | 138 | 13 | 125 | `unicorn/*` 原生插件 |
| `jsxA11y` | 36 | 35 | 1 | `jsx-a11y` 原生插件 |
| `jsdoc` | 24 | 9 | 15 | `jsdoc/*` 原生插件 |
| `nextjs` | 21 | 21 | 0 | `nextjs/*` 原生插件 |
| `node` | 11 | 0 | 11 | 无 correctness 规则，打开后生效数为 0 |
| `promise` | 16 | 3 | 13 | `promise/*` 原生插件 |
| `reactPerf` | 4 | 0 | 4 | 无 correctness 规则，打开后生效数为 0 |

表中行数、生效、零值均按组行计：`生效` 列合计 383 行，其中 13 行属跨组规则（8 条 `javascript` ↔ `typescript`、5 条 `javascript` ↔ `vue`，同名同值）被重复计数。按规则 id 去重后 14 组全开为 886 个规则键 / 370 生效 / 516 零值。每组接受 `{ rules?, overrides? }`（`PawoverOxlintRulesOverrideOptions`），与 ESLint 的同名基类一致；`javascript` 另以 `PawoverOxlintJavaScriptOptions`、`typescript` 以 `PawoverOxlintTypeScriptOptions` 表达。severity 直接使用 `0 | 1 | 2`（Oxlint schema 同时接受 `"off" | "warn" | "error"`）。

所有组默认关闭，`false` 与缺省等价。`config.ts` 始终先写入常驻 `eslint` + `oxc` 的 214 条 `0` 关闭基线，因此：

```ts
pawoverOxlint(); // { plugins: ["eslint", "oxc"], rules: 214 条全 0 }
pawoverOxlint({ javascript: false }); // 与无组相同
pawoverOxlint({ javascript: true }); // 合并 javascriptRules，214 条中 131 条生效
pawoverOxlint({ javascript: { rules: false } }); // 插件保留，214 条保持 0
pawoverOxlint({ typescript: { rules: false } }); // typescript 插件注册，独占规则写 0
```

- **`false` / 缺省（组关闭）**：不注册该组插件、不输出该组规则，等价 off；`eslint` / `oxc` 由关闭基线写 214 条 `0`，不再出现 correctness 规则隐式以 `warn` 生效。
- **`rules: false`**：只跳过该组规则合并与 `overrides`，原生插件仍注册；该组独占规则写 `0`，13 条跨组规则由其它规则开启的组按并集决定。
- **跨组并集**：13 条 `eslint/*` 同时归属两个组，运行时按 `group + id` 取并集，任一组规则开启即可激活；关闭单组不影响其它规则开启的组提供的同一规则。
- **不输出 `categories`**：14 组规则已全部显式，`PawoverOxlintConfig.categories` 类型保留，供调用方自行合并。
- **`typescript` 组**默认 `typeAware: true`，规则启用时写入 `options.typeAware: true`；`rules: false` 只保留插件，不写 `options.typeAware`。

不提供：`mode`、`native`、顶层 `rules`、`jsPlugins`、`react.tier`、`react.compiler`、`vue.naming`、`antfu`、`importSort`。

## 与 ESLint 组选项对照

两个包尽量保持同名同义：

| 能力 | ESLint | Oxlint |
| :--- | :--- | :--- |
| 组规则开关 | `rules?: boolean`（`PawoverESLintRulesOverrideOptions`） | `rules?: boolean`（`PawoverOxlintRulesOverrideOptions`） |
| 组规则覆盖 | `overrides?: PawoverESLintRuleMap` | `overrides?: PawoverOxlintRuleMap` |
| `rules: false` | 跳过该组 rules 层（typescript / react 的 type-aware 层一并跳过），parser / setup 保留 | 跳过该组规则合并与 `overrides`，原生插件注册保留，独占规则写 `0` |
| javascript 开关 | `boolean \| PawoverESLintJavaScriptOptions`，默认 `false`；基础 parser 独立常驻 | `boolean \| PawoverOxlintJavaScriptOptions`，默认 `false`；关闭时由 214 条关闭基线写 `0` |
| 专属字段 | `parser` / `overridesTypeAware` / `filesTypeAware` / `compiler` / `naming` | `typescript.typeAware` |

Oxlint 没有 parser 层，`rules: false` 不会影响文件范围或插件注册。

## 纯原生边界

- 不加载 ESLint JS 插件，不生成、不解析 `jsPlugins`；返回值是纯数据，不注册插件对象。
- 不迁移 eslint-rules 的 `.override(name, config)` 链式能力。
- 与 eslint-rules 无运行时依赖：不 import 对方、不共享数据模块、不读其构建产物。
- Oxlint 独有规则的额外诊断属预期，不算与 ESLint 不一致。

## 迁移点

从旧版预设升级时需注意：

1. **默认 `rules` 非空且全 `0`**：`pawoverOxlint()` 的 `rules` 从空对象变为 214 条 `0`，表达「常驻插件规则全部显式关闭」，不是「默认开启」；配置体积随之增大。
2. **组关闭即 off**：无组或组 `false` / 缺省不输出该组规则，`eslint` / `oxc` 落到 214 条 `0` 基线，correctness 规则不再隐式生效；组 `rules: false` 时插件保留、独占规则写 `0`，13 条跨组规则由其它规则开启的组按并集决定。依赖旧行为时需显式打开 `javascript` 组。
3. **`categories` 移除**：生成器不再输出 `categories`，避免把预设的 `correctness: error` 跨切到用户自行追加的插件。
4. **`stylistic` 选项删除**：`pawoverOxlint({ stylistic: true })` 在 TypeScript 报多余属性、运行时忽略未知字段；使用方需移除该字段，需要 stylistic 检查时组合 `@pawover/kit-eslint-rules`。
5. **`pawoverOxlintUnsupportedRules` 导出删除**：连同记录类型 `PawoverOxlintUnsupportedRule` 一并移除，未覆盖项不再由包导出。
6. **新增 9 个组**：`jest` / `vitest` / `unicorn` / `jsxA11y` / `jsdoc` / `nextjs` / `node` / `promise` / `reactPerf` 成为正式组，打开后注册插件并合并组表；`rules: false` 语义为「插件保留、规则写 `0`」。

## 全量规则目录

`src/catalog.ts` 是 oxlint `1.96.0` 的上游快照，由脚本生成、静态提交，不手工编辑，不进入 `dist`。每条记录固定 12 个字段：`group` / `id` / `scope` / `plugin` / `name` / `category` / `typeAware` / `defaultEnabled` / `defaultLevel` / `eslint` / `deprecated` / `docsUrl`；只存上游元数据，不存运行时值。

| 统计项 | 数值 |
| :--- | ---: |
| 唯一规则 | 886 |
| 组视图行 | 899 |
| 插件 scope | 15 |
| 默认启用 | 111 |
| type-aware | 62 |
| `deprecated` | 0 |

主键是「组 + 规则 id」。886 条唯一规则按组展开为 899 行，多出的 13 行是跨组归属：8 个 javascript ↔ typescript、5 个 javascript ↔ vue，同名同值。运行时值在 14 个手写 `core.*.ts` 中，全表覆盖 886 条唯一规则 / 899 行。

各文件的职责：

| 文件 | 角色 |
| :--- | :--- |
| `src/core.*.ts` | 14 个手写全量表，运行时值唯一事实源；每条带 `@desc` / `@descEN` / `@see` JSDoc |
| `src/ruleTable.ts` | 14 表聚合、统计与升级 diff 纯函数，内部模块 |
| `src/catalog.ts` | 上游快照，生成后静态提交，不进入构建产物 |
| `config.ts` | 关闭基线 + 并集合并 + 14 组装配；运行时 import 14 个 `core.*.ts` |

脚本单向：`generate-catalog` 重建快照并按 `--diff` 输出升级差异，`scaffold-core` / `descriptions` 只在手动调用时补全 JSDoc 初稿；CI 只用测试做完整性校验，永不重写 `core.*.ts`。

```bash
# 重建上游快照
node packages/oxlint-rules/scripts/generate-catalog.mts
# 只输出升级差异，不写文件
node packages/oxlint-rules/scripts/generate-catalog.mts --diff
```

升级 oxlint 后先重跑脚本看 diff（新增 / 删除 / 改名 / 类别 / type-aware / 默认值 / core 漏写与多写），再人工补齐 `core.*.ts`。`test/unit/oxlint-rules/` 下的 `catalog.test.ts`、`catalogGuard.test.ts`、`coreTables.test.ts`、`coreJsdoc.test.ts`、`runtimeContract.test.ts`、`upgradeDiff.test.ts` 锁定条数、跨组同值、155 条 `0`、JSDoc 完整性与升级差异。

### deprecated 口径

oxlint `1.96.0` 的规则元数据没有 deprecated 字段，官方同版本规则文档也没有 Deprecated 分区；版本策略把改名与移除规则列为 breaking，不保留废弃别名。因此本版 886 条即未废弃全集，目录 `deprecated` 全量为 `false`，仅作未来兼容字段。

证据取自 `oxlint_v1.96.0` tag 与同版本官方文档：

- `https://github.com/oxc-project/oxc/releases/tag/oxlint_v1.96.0`
- `https://raw.githubusercontent.com/oxc-project/oxc/oxlint_v1.96.0/crates/oxc_linter/src/rule.rs`（`RuleMeta` 无 deprecated）
- `https://raw.githubusercontent.com/oxc-project/oxc/oxlint_v1.96.0/crates/oxc_macros/src/declare_oxc_lint.rs`（宏无 deprecated 参数）
- `https://raw.githubusercontent.com/oxc-project/oxc/oxlint_v1.96.0/crates/oxc_linter/src/generated/rules_enum.rs`（`#[deprecated` 出现 0 次）
- `https://oxc.rs/docs/guide/usage/linter/rules`（Total 886，无 Deprecated 分区）
- `https://oxc.rs/docs/guide/usage/linter/versioning`（改名或移除规则属 breaking）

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

- 默认不启用任何组，输出 `plugins: ["eslint", "oxc"]` 与 214 条 `0` 规则；`--javascript` 通过 `generateOxlintConfig({ javascript: true })` 启用 javascript 组。
- 输出仅原生字段：`$schema`、`plugins`、`rules`、`options.typeAware`；不输出 `categories` 与 `jsPlugins`。
- `$schema` 固定为相对路径 `./node_modules/oxlint/configuration_schema.json`；`--out` 写入子目录时，该路径可能不指向实际 schema。
- `--check` 调用 PATH 中的 `oxlint -c <path> --print-config`，需要已安装 `oxlint`。
- CommonJS 项目仅警告不拒绝：写入 `.ts` / `.mts` / `.cts` 目标后提示 `oxlint.config.ts` 需要 ESM；不改变退出码，`.ts` 内容仍是 JSON 文本而非 `export default`。
- 不改写用户 `oxlint.config.ts`，只打印或写出片段。

## 抽样验证记录

- 对齐抽样表：`test/unit/oxlint-rules/alignment.ts`（每组代表规则，回看 eslint-rules 原始值）。
- 抽样双跑：`test/integration/oxlint-rules/sampleParity.test.ts`（各组取代表规则，断言诊断存在性一致）。
- 目录与全量守卫：`test/unit/oxlint-rules/catalog.test.ts`、`catalogGuard.test.ts`、`coreTables.test.ts`、`coreJsdoc.test.ts`、`runtimeContract.test.ts`、`upgradeDiff.test.ts` 锁定 886 / 899 / 15 scope、370 生效 / 516 零值、155 条 `0`、JSDoc 完整性与升级差异；`docsStats.test.ts` 核对本页 14 组统计与 core 实算一致，`generateCli.test.ts` 覆盖 CLI 生成与校验。
- 版本记录以 `node_modules/oxlint/package.json` 的 `1.96.0` 为准；本地人工验证另用 tsrs `7.1.0-beta.tsrs9`，消费端自选后端与版本。全量表由人工维护，升级 oxlint 后重跑 `generate-catalog --diff` 并人工复核。
