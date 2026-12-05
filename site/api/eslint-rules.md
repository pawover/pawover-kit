# @pawover/kit-eslint-rules

自包含 ESLint flat config 预设：8 个规则组（`vue` 行合计 script 与模板两层，`vueTemplate` 单独控制模板层）、824 条规则（按配置层累加），全部上游插件随包精确锁定并自动注册。只需安装本包即可使用，无需另行安装或注册插件。

## 规则组

| 规则组 | 规则数 | 启用方式 |
| :--- | :--- | :--- |
| `javascript` | 199 | 常开 |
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
| 类型 | `PawoverESLintOptions` / `PawoverESLintConfigNames` / `PawoverESLintConfigLayer` / `PawoverESLintUserConfig` / `PawoverESLintRuleMap` / `PawoverESLintRulesOverrideOptions` / `PawoverESLintTypeScriptOptions` / `PawoverESLintReactOptions` / `PawoverESLintReactCompilerPreset` / `PawoverESLintVueOptions` / `PawoverESLintVueNamingCasing` / `PawoverESLintStylisticOptions` / `PawoverESLintStylisticQuotes` / `PawoverESLintSeverity` 族 / `PawoverESLintRuleConfig` |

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

## vue / vueTemplate

`vue` 控制 script 规则并挂载 `vue/vue` processor；`vueTemplate` 控制模板规则层（`pawover/vue/template-rules`）。`vueTemplate` 未显式传入时跟随 `vue`。

- `vue: false, vueTemplate: true`：只检查模板。
- `vue: true, vueTemplate: false`：只检查 script；Extension Rules 实测 34 条在 script 层、6 条在 template 层，script 层规则仍可能处理模板表达式。
- `vue.overrides` 按规则归属分区：模板规则键路由到模板层，`vueTemplate: false` 时不生效。
- `vueTemplate.overrides` 不做规则归属过滤，应只传模板规则。

## 与 Oxlint 预设的关系

[@pawover/kit-oxlint-rules](oxlint-rules) 是独立维护的纯原生 Oxlint 预设，本包不被其运行时依赖；两者在编写期参考对齐，不承诺跨版本行为一致。

## 完整参考

- [全部导出（自动生成）](eslint-rules/) —— 工厂签名与类型定义
- [配置实战](/examples/eslint-config) —— 完整 flat config 示例
