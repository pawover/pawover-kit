# ESLint 配置实战

`@pawover/kit-eslint-rules` 是**自包含**的 flat config 预设：全部上游插件已作为包依赖精确锁定并自动注册，同时依赖同仓库的 `@pawover/kit-utils` 作为装配期共享工具；只需安装本包，无需手动安装或注册插件。

预设工厂返回 [`eslint-flat-config-utils`](https://github.com/antfu/eslint-flat-config-utils) 的 `FlatConfigComposer`（继承 Promise），可以直接作为 `eslint.config.js` 的默认导出，也可以继续链式组合。

## 最小配置

```ts
// eslint.config.js
import { pawoverESLint } from "@pawover/kit-eslint-rules";

export default pawoverESLint();
```

默认返回两层：全局忽略（`GLOB_EXCLUDE`）与常驻的 `javascript` parser 层；所有规则组（含 `javascript`）通过选项显式开启：

| 选项          | 启用内容                                                               | 适用文件                                     |
| :------------ | :--------------------------------------------------------------------- | :------------------------------------------- |
| `javascript`  | `javascript` 规则组（基础 parser 层默认常驻，`{ parser: false }` 关闭） | 全部源文件                                   |
| `typescript`  | `typescript` 规则组 + TypeScript parser（默认 `projectService`）       | `**/*.{ts,tsx}`（开启 `vue` 时并入 `*.vue`） |
| `stylistic`   | `stylistic` 规则组                                                     | 全部源文件                                   |
| `antfu`       | `antfu` 规则组                                                         | 全部源文件                                   |
| `import`      | `import` 规则组（eslint-plugin-import-lite）                           | 全部源文件                                   |
| `importSort`  | `importSort` 规则组（eslint-plugin-simple-import-sort）                | 全部源文件                                   |
| `react`       | `react` + `react-hooks` 两个插件与规则组（默认开启 Compiler 规则切换） | `**/*.{js,cjs,mjs,jsx,ts,tsx}`               |
| `vue`         | `vue` script 规则组 + vue-eslint-parser                               | `**/*.vue`                                   |
| `vueTemplate` | `vue` 模板规则组（默认跟随 `vue`，可独立开关）                        | `**/*.vue`                                   |

## javascript 与 rules 开关

`javascript` 默认关闭，基础 parser 层不受影响；需要核心 JS 规则时显式开启：

```ts
export default pawoverESLint({ javascript: true });
```

- `javascript: { rules: false }`：保留 parser，关闭规则层。
- `javascript: { parser: false }`：关闭 parser 层，规则层仍按 `rules` 默认开启。
- `javascript: { parserOptions }`：与默认 `{ ecmaFeatures: { jsx: true } }` 浅合并。
- 所有规则组都接受 `rules: false`：只跳过对应规则层（typescript / react 的 type-aware 层一并跳过），parser / setup 保留。

```ts
export default pawoverESLint({
  javascript: { parser: false },
  typescript: { rules: false },
  react: { rules: false },
});
```

## TypeScript 项目

```ts
// eslint.config.js
import { pawoverESLint } from "@pawover/kit-eslint-rules";

export default pawoverESLint({
  typescript: {
    parserOptions: { tsconfigRootDir: import.meta.dirname },
  },
});
```

`typescript.parserOptions` 会透传给 TypeScript parser，与默认值浅合并（默认 `{ projectService: true }`，同名键以传入值为准）。

## React 项目

```ts
export default pawoverESLint({
  javascript: true,
  typescript: true,
  stylistic: true,
  antfu: true,
  import: true,
  react: true,
});
```

`react` 组包含依赖类型信息的规则（如 `no-implicit-key`）：与 `typescript` 一同开启时这些规则作用于 `typescript.filesTypeAware` 限定的文件（默认 `ts/tsx`）并额外并入 `*.jsx`——`.jsx` 的类型可用性交由项目 tsconfig 的 `include`/`allowJs` 决定（未被项目覆盖的 `.jsx` 会按「不在项目内」报错）；未开启 `typescript` 时（纯 JS React 项目）工厂自动关闭它们——且以无操作实现注册，后置覆盖强制开启也不会报错，react 组其余规则照常可用。

`react` 组默认开启 React Compiler 规则切换（`react.compiler: true`）：10 条与 `@eslint-react` 重叠的 Compiler 规则改用 `eslint-plugin-react-hooks` 官方实现，并关闭 `@eslint-react` 等价规则，避免重复诊断；同时关闭 `react/no-unstable-context-value`（React Compiler 会自动记忆化 Context value）；这 10 条规则的严重级别与官方 `recommended` 预设一致（如 `react-hooks/unsupported-syntax` 为 `warn`）。需要回退到 `@eslint-react` 实现时传 `compiler: false`，此时只回退这 10 条重叠规则（含 `react-hooks/globals`），官方独有的 `config` / `gating` / `incompatible-library` / `preserve-manual-memoization` 仍由 `react-hooks` 提供；`compiler: "latest"` 额外启用实验规则 `react-hooks/void-use-memo`：

```ts
export default pawoverESLint({
  typescript: true,
  react: { compiler: "latest" },
});
```

`react.overrides` 始终最后合并，可用于逐条覆盖切换后的级别（例如把 `react-hooks/unsupported-syntax` 提升为 `error`）。

## Vue 项目

```ts
export default pawoverESLint({ typescript: true, vue: true });
```

单文件组件内 `<script lang="ts">` 自动交由 TypeScript parser 解析。

`vue` 与 `vueTemplate` 分别控制 script 与模板规则：`vueTemplate` 未显式传入时跟随 `vue`（`vue: true` 默认两层都启用），也可独立开启（`vue: false, vueTemplate: true` 只检查模板）或只检查 script（`vue: true, vueTemplate: false`）。

`vue.parser`（默认 `true`）独立控制 `vue-eslint-parser` 与 `vue/vue` processor。`vue: { rules: false }` 保留 parser / processor；`vue: { parser: false }` 时 `.vue` 不进入文件范围与 `extraFileExtensions`，script 与 template 规则都不生效（即使 `vueTemplate: true`）。`vue: false, vueTemplate: true` 会自动启用 parser。

```ts
export default pawoverESLint({
  typescript: true,
  vue: { overrides: { "vue/multi-word-component-names": "off" } },
  vueTemplate: { overrides: { "vue/html-self-closing": "error" } },
});
```

- `vue.overrides` 按规则归属分区：模板规则键路由到模板层，`vueTemplate: false` 时不生效。
- `vueTemplate.overrides` 不做规则归属过滤，应只传模板规则。
- Extension Rules 实测为 34 条 script / 6 条 template；`vueTemplate: false` 时 script 层规则仍可能处理模板表达式。
- `vueTemplate` 也可传对象 `{ rules?, overrides?, stylistic? }`（`PawoverESLintVueTemplateOptions`）：`stylistic` 默认 `true`，省略或 `true` 不产生任何覆写；传 `false` 关闭模板层 19 条格式（排版）规则（换行、缩进、引号、属性换行等，15 条默认启用 + 4 条默认关闭），不带规则选项，可通过 `vueTemplate.overrides` 或 `vue.overrides` 模板键重新开启单条。它不影响命名检查、顶层 `stylistic` 组或 `.vue` 的 script 规则（脚本层 28 条 layout 扩展规则不纳入）；`vue: false, vueTemplate: { stylistic: false }` 仍生效，`vueTemplate: false`、`vueTemplate: { rules: false }` 或 `vue.parser: false` 时无模板层、不生效；`stylistic` 只能放在 `vueTemplate`（`vue: { stylistic: false }` 是类型错误）。

```ts
export default pawoverESLint({
  vueTemplate: {
    stylistic: false, // 关闭模板层 19 条格式规则
    overrides: { "vue/singleline-html-element-content-newline": "warn" }, // 可重新开启单条
  },
});
```

## 换行规则与 Prettier 对齐

`antfu` 组启用 `antfu/reasonable-newline`，发布包默认行宽阈值为 120，与常规 `printWidth` 对齐：

```ts
export default pawoverESLint({ antfu: true });
```

更宽的行宽属于消费端个性化配置。例如本仓库在根 `eslint.config.js` 中把 `*.type.ts` / `*.test.ts` 提高到 240，与 `prettier.config.js` 的 overrides 对齐：

```ts
export default pawoverESLint({ antfu: true }).append({
  files: ["**/*.type.ts", "**/*.test.ts"],
  rules: {
    "antfu/reasonable-newline": [
      2,
      {
        minObjectProperties: 4,
        objectLineLength: 240,
        minArrayItems: 4,
        arrayLineLength: 240,
      },
    ],
  },
});
```

超过阈值或包含复杂子项（调用、函数、嵌套对象/数组）的对象/数组会强制拆行；复杂三元表达式会在 `?` / `:` 前换行。复杂子项检查比 Prettier 更严格，属于该规则的既有设计。

## 自定义覆盖

### 按规则组覆盖（推荐）

每个规则组都接受 `{ overrides }`，覆盖在预设内部合并，自动获得正确的文件范围与插件：

```ts
export default pawoverESLint({
  typescript: {
    overrides: {
      "typescript/consistent-type-definitions": ["error", "interface"],
    },
  },
  react: {
    overrides: {
      "react/no-implicit-key": "warn",
    },
  },
});
```

### 风格快捷开关

`stylistic` 组提供 `quotes` / `semi` 两个常用风格快捷项，`vue` 组提供 `naming` 命名快捷项，`vueTemplate` 提供 `stylistic` 模板样式开关——它们在装配阶段被编译为对应的规则覆写，省去手写规则元组（新类型 `PawoverESLintVueNamingOptions`、`PawoverESLintVueTemplateOptions` 随包导出）：

```ts
export default pawoverESLint({
  stylistic: { quotes: "single", semi: false },
  vue: {
    naming: { template: "PascalCase", attribute: "off", event: "kebab-case" },
  },
  vueTemplate: { stylistic: false },
});
```

- `stylistic.quotes` 同时切换 `stylistic/quotes` 与 `stylistic/jsx-quotes`（`"single"` → `prefer-single`，`"double"` → `prefer-double`），不注入 `allowTemplateLiterals`。
- `stylistic.semi: false` 除关闭 `stylistic/semi` 外，还会联动 `stylistic/member-delimiter-style`（多行 `delimiter: "none"` + `requireLast: false`、单行 `delimiter: "comma"`）。
- `vue.naming` 有两种写法：字符串 `"PascalCase" | "camelCase" | "kebab-case" | "off"`（`template` / `attribute` / `event` 三槽同值）或对象 `{ template?, attribute?, event? }`（分别设置；三键均可省略，`{}` 合法且不产生覆写；未传字段保持预设默认，不等价 `"off"`）。槽位与规则对应：`template` → `vue/component-name-in-template-casing`，`attribute` → `vue/attribute-hyphenation`，`event` → `vue/v-on-event-hyphenation`。
- 旧扁平字段 `templateNaming` / `attributeNaming` / `eventNaming` 已移除（无别名；JS 配置运行时也会被忽略），改用 `naming.template` / `naming.attribute` / `naming.event`。旧配置混用字符串 `naming` 与扁平单项时，需把字符串效果展开到其余两键，否则未传键会回到默认值（例如属性/事件默认不强制连字符）。
- `"off"`（小写精确匹配、大小写敏感）编译为对应模板规则的严重级别数值 `0`（不带规则选项），覆盖预设规则映射默认值而不是省略或回退默认；字符串 `"off"` 关闭三条命名规则，对象槽位 `"off"` 只关闭对应的一条；可被 `vueTemplate.overrides` 或 `vue.overrides` 模板键覆盖恢复，不影响 `vue` 组其它规则、parser 与 processor；`stylistic.quotes` / `semi` 不提供 `"off"`。
- 命名快捷项依赖模板层：`vueTemplate: false`、`vueTemplate: { rules: false }`、`vue.parser: false` 时不产生覆写（无落点）；`vue: { rules: false, naming: ... }` 中 `rules: false` 仅跳过 script 规则层，模板层仍生成并应用命名设置；`vue: false, vueTemplate: true` 不读取 `vue` 的命名快捷项。
- `vueTemplate.stylistic`（默认 `true`）省略或 `true` 不产生覆写；传 `false` 关闭模板层 19 条格式（排版）规则（换行、缩进、引号、属性换行等，15 条默认启用 + 4 条默认关闭），不带选项；可被 `vueTemplate.overrides` 或 `vue.overrides` 模板键重新开启单条；不影响命名检查、顶层 `stylistic` 组或 `.vue` 的 script 规则（脚本层 28 条 layout 扩展规则不纳入）；`vueTemplate: false`、`vueTemplate: { rules: false }`、`vue.parser: false` 时无模板层、不生效，`vue: false, vueTemplate: { stylistic: false }` 仍生效；`stylistic` 只能放在 `vueTemplate`（`vue: { stylistic: false }` 是类型错误）。

```ts
export default pawoverESLint({
  vue: {
    naming: "off", // 三条命名规则均为 0
    overrides: { "vue/attribute-hyphenation": "error" }, // overrides 可覆盖 off 恢复该条
  },
});
```

旧写法（B1 迁移对照）：

| 旧写法（已移除的扁平字段） | 新写法 |
| --- | --- |
| `naming: "kebab-case"` | 不变（三槽同值） |
| `naming: "off"` | 不变（三条命名规则均为 `0`） |
| `templateNaming: "PascalCase"` | `naming: { template: "PascalCase" }` |
| `attributeNaming: "off"` | `naming: { attribute: "off" }` |
| `eventNaming: "kebab-case"` | `naming: { event: "kebab-case" }` |
| `naming: "kebab-case", attributeNaming: "off"` | `naming: { template: "kebab-case", attribute: "off", event: "kebab-case" }` |
| `vue: { naming: "kebab-case", templateNaming: "PascalCase" }` | `vue: { naming: { template: "PascalCase", attribute: "kebab-case", event: "kebab-case" } }` |

优先级（高到低）：`stylistic` 组 `overrides` > 快捷项 > 预设默认值；`vue` 命名快捷项：`vueTemplate.overrides` > `vue.overrides` 模板键 > `naming` 快捷项（字符串或对象字段）> 规则映射默认值；`vueTemplate.stylistic`：`vueTemplate.overrides` > `vue.overrides` 模板键 > `vueTemplate.stylistic` > 规则映射默认值。显式不联动：`stylistic/semi-spacing`、`semi-style`、`no-extra-semi`、`quote-props` 保持预设默认；`vue/html-quotes`（HTML 属性引号恒为 double）不与 `stylistic.quotes` 联动，但归 `vueTemplate.stylistic` 管理。

快捷项也可与 `{ overrides }` 共存——同一规则在两边都出现时，`overrides` 优先：

```ts
export default pawoverESLint({
  stylistic: {
    quotes: "single",
    overrides: { "stylistic/quotes": 0 }, // 最终关闭 stylistic/quotes
  },
  vue: {
    naming: "kebab-case",
    overrides: { "vue/attribute-hyphenation": "error" }, // overrides 优先于命名快捷项
  },
});
```

类型感知规则使用 `overridesTypeAware`，它只作用于 `filesTypeAware` 限定的文件（默认 `GLOB_TYPESCRIPT`）；react 的 type-aware 层会在该范围上额外并入 `GLOB_JSX`：

```ts
import { GLOB_TYPESCRIPT, pawoverESLint } from "@pawover/kit-eslint-rules";

export default pawoverESLint({
  typescript: {
    filesTypeAware: GLOB_TYPESCRIPT,
    overridesTypeAware: {
      "typescript/no-unsafe-assignment": "warn",
    },
  },
});
```

### 追加配置层

工厂第二个参数起是任意 flat config（单个对象、数组、composer 或 Promise）：

```ts
export default pawoverESLint({ typescript: true }, { rules: { "no-console": "error" } });
```

### 按层名称覆盖

每层配置都有唯一 `name`（`pawover/<规则组>/<setup|parser|rules|type-aware>`，组名使用 kebab-case，如 `importSort` → `import-sort`；全局忽略层为 `pawover/ignores`），可用 composer 的 `override` 精确定位：

```ts
export default pawoverESLint({ typescript: true }).override("pawover/typescript/rules", {
  rules: {
    "typescript/consistent-type-definitions": ["error", "interface"],
  },
});
```

### 插件注册机制

各规则组拆成两类层：

- `setup` 层：只注册插件，不带 `files`，对所有文件生效；
- `rules` / `parser` / `type-aware` 层：只放规则、parser 或文件范围。

因此后置配置可以直接使用预设已注册的插件规则，不需要重复挂载插件。如果需要注册**预设之外**的插件（例如 `eslint-plugin-react-refresh`），在自己的配置层中挂载即可。Compiler 相关规则已由 `react-hooks` 提供，这里用非 Compiler 插件示例，避免重复诊断：

> 工厂不接受 `ignores` / `renamePlugins` 选项：全局忽略通过追加配置层或 `override("pawover/ignores", ...)` 自定义，插件重命名使用 composer 的 `.renamePlugins()`。

```ts
import reactRefresh from "eslint-plugin-react-refresh";

export default pawoverESLint(
  { typescript: true, react: true },
  {
    files: ["**/*.tsx"],
    plugins: { "react-refresh": reactRefresh },
    rules: { "react-refresh/only-export-components": "warn" },
  },
);
```

## GLOB 常量

命名导出供手工组装配置或后置覆盖使用：

```ts
import { GLOB_EXCLUDE, GLOB_JSX, GLOB_SOURCE, GLOB_TYPESCRIPT, GLOB_VUE } from "@pawover/kit-eslint-rules";
```

`GLOB_EXCLUDE` 覆盖依赖目录、构建产物、锁文件、编辑器目录、缓存、自动生成文件等（`node_modules`、`dist`、`pnpm-lock.yaml`、`.changeset`、`.vitepress/cache`、`auto-imports.d.ts`…）。

## 严重级别类型

```ts
import type { PawoverESLintRuleConfig, PawoverESLintSeverity, PawoverESLintSeverityLevel, PawoverESLintSeverityName } from "@pawover/kit-eslint-rules";

const level: PawoverESLintSeverityLevel = 2; // 数字形式
const name: PawoverESLintSeverityName = "error"; // 名称形式
const severity: PawoverESLintSeverity = "warn"; // 两者皆可

const config: PawoverESLintRuleConfig<[boolean]> = [2, true];
const plain: PawoverESLintRuleConfig = "off";
```

## 在 monorepo 中复用

根包 `@pawover/kit` 已把预设聚合，`import { pawoverESLint } from "@pawover/kit/eslint-rules"` 与直引 `@pawover/kit-eslint-rules` 等价。本仓库自身的 `eslint.config.js` 即为其真实使用案例。
