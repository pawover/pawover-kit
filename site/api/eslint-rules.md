# @pawover/kit-eslint-rules

自包含 ESLint flat config 预设：8 个规则组（`vue` 行合计 script 与模板两层，`vueTemplate` 单独控制模板层）、824 条规则（按配置层累加），全部上游插件随包精确锁定并自动注册。只需安装本包即可使用，无需另行安装或注册插件。

## 规则组

| 规则组 | 规则数 | 启用方式 |
| :--- | :--- | :--- |
| `javascript` | 199 | `javascript: true`（基础 parser 层常驻） |
| `typescript` | 155 | `typescript: true` |
| `vue` | 252 | `vue: true`（script 113 + 模板 139；`vueTemplate` 单独控制模板层） |
| `react` | 106 | `react: true`（含 `reactHooks`，默认开启 Compiler 规则切换） |
| `stylistic` | 89 | `stylistic: true` |
| `antfu` | 12 | `antfu: true` |
| `import` | 9 | `import: true` |
| `importSort` | 2 | `importSort: true` |

## 导出

| 导出 | 说明 |
| :--- | :--- |
| 命名导出 `pawoverESLint(options?, ...userConfigs)` | flat config 工厂：返回 `FlatConfigComposer`（继承 Promise，可直接导出，也可链式 `append` / `override` / `renamePlugins`）；每组建 `setup`（插件注册，无 `files`）/ `rules`（规则 + 文件范围）/ `parser` / `type-aware` 层（`javascript` 拆 `parser` + `rules`）。**不提供默认导出** |
| `GLOB_EXCLUDE` | 全局忽略目录 glob 集合（`pawover/ignores` 层的 `ignores` 值） |
| `GLOB_SOURCE` / `GLOB_TYPESCRIPT` / `GLOB_VUE` / `GLOB_JSX` | 各规则组使用的文件 glob 常量 |
| 类型 | `PawoverESLintOptions` / `PawoverESLintJavaScriptOptions` / `PawoverESLintConfigNames` / `PawoverESLintConfigLayer` / `PawoverESLintUserConfig` / `PawoverESLintRuleMap` / `PawoverESLintRulesOverrideOptions` / `PawoverESLintTypeScriptOptions` / `PawoverESLintReactOptions` / `PawoverESLintReactCompilerPreset` / `PawoverESLintVueOptions` / `PawoverESLintVueNamingCasing` / `PawoverESLintVueNamingOptions` / `PawoverESLintVueTemplateOptions` / `PawoverESLintStylisticOptions` / `PawoverESLintStylisticQuotes` / `PawoverESLintSeverity` 族 / `PawoverESLintRuleConfig` |

旧类型名（`PawoverOptions`、`RuleMap`、`ConfigLayer` 等）已删除，不保留别名；CJS 侧使用 `require("@pawover/kit/eslint-rules").pawoverESLint`。

## 迁移表

| 旧写法 / 旧名 | 新写法 / 新名 |
| :--- | :--- |
| `import pawover from "@pawover/kit/eslint-rules"` | `import { pawoverESLint } from "@pawover/kit/eslint-rules"` |
| `pawover(...)` | `pawoverESLint(...)` |
| `require("@pawover/kit/eslint-rules")`（取默认导出） | `require("@pawover/kit/eslint-rules").pawoverESLint` |
| `PawoverOptions` | `PawoverESLintOptions` |
| `RuleMap` | `PawoverESLintRuleMap` |
| `ConfigLayer` / `ConfigNames` | `PawoverESLintConfigLayer` / `PawoverESLintConfigNames` |
| `PawoverUserConfig` | `PawoverESLintUserConfig` |
| `RulesOverrideOptions` | `PawoverESLintRulesOverrideOptions` |
| `TypeScriptOptions` / `ReactOptions` / `VueOptions` / `StylisticOptions` | `PawoverESLintTypeScriptOptions` / `PawoverESLintReactOptions` / `PawoverESLintVueOptions` / `PawoverESLintStylisticOptions` |
| `ReactCompilerPreset` / `VueNamingCasing` / `StylisticQuotes` | `PawoverESLintReactCompilerPreset` / `PawoverESLintVueNamingCasing` / `PawoverESLintStylisticQuotes` |
| `Severity` / `SeverityLevel` / `SeverityName` / `RuleConfig` | `PawoverESLintSeverity` / `PawoverESLintSeverityLevel` / `PawoverESLintSeverityName` / `PawoverESLintRuleConfig` |

Oxlint 侧没有历史默认导出：`import { pawoverOxlint, generateOxlintConfig } from "@pawover/kit/oxlint-rules"`，公共类型统一 `PawoverOxlint*` 前缀（`PawoverOxlintOptions`、`PawoverOxlintConfig`、`PawoverOxlintRuleMap` 等）。

## 用法

```ts
import { pawoverESLint } from "@pawover/kit/eslint-rules";

export default pawoverESLint({
  javascript: true,
  typescript: {
    overrides: { "typescript/strict-void-return": [1, { allowReturnAny: true }] },
  },
  react: true,
});
```

按层名称精确定位覆盖：

```ts
export default pawoverESLint({ typescript: true })
  .override("pawover/typescript/rules", {
    rules: { "typescript/consistent-type-definitions": ["error", "interface"] },
  });
```

## javascript 与 rules 开关

所有规则组默认关闭。`javascript` 的基础 parser 层独立常驻，`javascript: true` 只启用规则层：

```ts
pawoverESLint(); // 忽略层 + javascript parser 层
pawoverESLint({ javascript: true }); // 追加 javascript 规则层
pawoverESLint({ javascript: { rules: false } }); // 保留 parser，关闭规则层
pawoverESLint({ javascript: { parser: false } }); // 关闭 parser 层，规则层仍默认开启
pawoverESLint({ javascript: { parserOptions: { ecmaFeatures: { jsx: false } } } });
```

`parserOptions` 与默认 `{ ecmaFeatures: { jsx: true } }` 浅合并，同名键以传入值为准。传入对象即视为启用 javascript（`{ overrides }` 同样会启用规则层）。

各组都接受 `rules: false`：只跳过该组规则层，setup / parser 保留；typescript 与 react 的 type-aware 层一并跳过。`vue` 与 `vueTemplate` 分别控制 script 与模板规则层。Oxlint 侧同名同义（只跳过规则合并、保留插件注册），对照见 [oxlint-rules](oxlint-rules#与-eslint-组选项对照)。

```ts
pawoverESLint({
  typescript: { rules: false },
  react: { rules: false },
  vue: { rules: false },
  vueTemplate: { rules: false },
});
```

## vue / vueTemplate

`vue` 控制 script 规则并挂载 `vue/vue` processor；`vueTemplate` 控制模板规则层（`pawover/vue/template-rules`）。`vueTemplate` 未显式传入时跟随 `vue`。

- `vue.parser`（默认 `true`）独立控制 `vue-eslint-parser` 与 `vue/vue` processor；`vue: { parser: false }` 时 `.vue` 不进入 `sourceFiles` / TypeScript files / `extraFileExtensions`，script 与 template 规则均不生效（即使 `vueTemplate: true` 也不挂载 parser，静默忽略）。
- `vue: { rules: false }` 保留 parser / processor，只关闭 script 规则层。
- `vue: false, vueTemplate: true`：只检查模板，并自动启用 parser（模板规则需要）。
- `vue: true, vueTemplate: false`：只检查 script；Extension Rules 实测 34 条在 script 层、6 条在 template 层，script 层规则仍可能处理模板表达式。
- `vue.overrides` 按规则归属分区：模板规则键路由到模板层，`vueTemplate: false` 时不生效。
- `vueTemplate.overrides` 不做规则归属过滤，应只传模板规则。

### Vue 命名与模板样式开关

- `vue.naming` 接受字符串 `"PascalCase" | "camelCase" | "kebab-case" | "off"`（模板标签、组件属性、自定义事件三槽同值）或对象 `PawoverESLintVueNamingOptions` `{ template?, attribute?, event? }`（各槽独立；未传键不产生覆写、保持预设默认，不等价 `"off"`；`{}` 合法且不产生覆写）。`"off"` 小写精确匹配、大小写敏感，编译为对应模板规则严重级别 `0` 且不带选项，可被 `vue.overrides` 模板键或 `vueTemplate.overrides` 重新开启。
- 旧扁平字段 `templateNaming` / `attributeNaming` / `eventNaming` 已移除且无别名（JS 配置运行时也会被忽略）；迁移到 `naming.template` / `naming.attribute` / `naming.event`。旧配置混用字符串 `naming` 与扁平单项时，需把字符串效果展开到其余两键，否则未传键会回到预设默认值。
- `vueTemplate.stylistic?: boolean`（`PawoverESLintVueTemplateOptions`，默认 `true`）：省略或 `true` 不产生覆写；`false` 将模板层 19 条 `meta.type === "layout"` 格式规则（换行、缩进、引号、属性换行等；15 条默认启用 + 4 条默认关闭）显式编译为 `0`（不带选项），可被 `vueTemplate.overrides` 或 `vue.overrides` 模板键重新开启单条。不纳入脚本层 28 条 layout 扩展规则、`suggestion` 规则与顶层 `stylistic` 组，不影响命名检查；`stylistic` 只能放在 `vueTemplate`（`vue: { stylistic: false }` 类型错误）。
- 命名快捷项与 `vueTemplate.stylistic` 依赖模板层：`vueTemplate: false`、`vueTemplate: { rules: false }`、`vue.parser: false` 时不生效；`vue: { rules: false, naming: ... }` 仅跳过 script 规则层，模板层仍生成并应用；`vue: false, vueTemplate: { stylistic: false }` 仍生效。
- 优先级：`vueTemplate.overrides` > `vue.overrides` 模板键 > `naming` 快捷项（字符串或对象字段）/ `vueTemplate.stylistic` > 规则映射默认值。

| 旧写法（已移除的扁平字段） | 新写法（B1） |
| --- | --- |
| `naming: "kebab-case"` | 不变（三槽同值） |
| `naming: "off"` | 不变（三条命名规则均为 `0`） |
| `templateNaming: "PascalCase"` | `naming: { template: "PascalCase" }` |
| `attributeNaming: "off"` | `naming: { attribute: "off" }` |
| `eventNaming: "kebab-case"` | `naming: { event: "kebab-case" }` |
| `naming: "kebab-case", attributeNaming: "off"` | `naming: { template: "kebab-case", attribute: "off", event: "kebab-case" }` |
| `vue: { naming: "kebab-case", templateNaming: "PascalCase" }` | `vue: { naming: { template: "PascalCase", attribute: "kebab-case", event: "kebab-case" } }` |

## 与 Oxlint 预设的关系

[@pawover/kit-oxlint-rules](oxlint-rules) 是独立维护的纯原生 Oxlint 预设，本包不被其运行时依赖；两者在编写期参考对齐，不承诺跨版本行为一致。两者默认都不启用 javascript 规则，同时使用时无需显式关闭其中一方。

## 完整参考

- [全部导出（自动生成）](eslint-rules/) —— 工厂签名与类型定义
- [配置实战](/examples/eslint-config) —— 完整 flat config 示例
