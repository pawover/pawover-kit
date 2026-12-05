[**@pawover/kit-eslint-rules**](../index.md)

***

[@pawover/kit-eslint-rules](../index.md) / PawoverESLintOptions

# Interface: PawoverESLintOptions

Defined in: `packages/eslint-rules/src/config.ts`

预设工厂选项

除 `javascript` 规则组常开外，其余规则组均通过对应字段显式开启。
每个规则组都接受 `{ overrides }` 形式，在预设内部完成规则覆盖，避免后置配置层与 flat config 插件作用域的问题。

## Examples

```ts
const options: PawoverESLintOptions = {
  typescript: {
    overrides: { "ts/strict-void-return": [1, { allowReturnAny: true }] },
  },
  react: true,
};
```

```ts
// 风格快捷开关
const options: PawoverESLintOptions = {
  stylistic: { quotes: "single", semi: false },
  vue: { naming: "kebab-case" },
};
```

```ts
// vue 与 vueTemplate 分别控制 script 与模板层
const options: PawoverESLintOptions = {
  vue: true,
  vueTemplate: { overrides: { "vue/html-self-closing": "error" } },
};
```

## Properties

### antfu?

> `optional` **antfu?**: `boolean` \| [`PawoverESLintRulesOverrideOptions`](PawoverESLintRulesOverrideOptions.md)

Defined in: `packages/eslint-rules/src/config.ts`

启用 `antfu` 规则组

***

### imports?

> `optional` **imports?**: `boolean` \| [`PawoverESLintRulesOverrideOptions`](PawoverESLintRulesOverrideOptions.md)

Defined in: `packages/eslint-rules/src/config.ts`

启用 `imports` 规则组（eslint-plugin-import-lite）

***

### importsSort?

> `optional` **importsSort?**: `boolean` \| [`PawoverESLintRulesOverrideOptions`](PawoverESLintRulesOverrideOptions.md)

Defined in: `packages/eslint-rules/src/config.ts`

启用 `importsSort` 规则组（eslint-plugin-simple-import-sort）

***

### javascript?

> `optional` **javascript?**: [`PawoverESLintRulesOverrideOptions`](PawoverESLintRulesOverrideOptions.md)

Defined in: `packages/eslint-rules/src/config.ts`

javascript 规则组覆盖选项（该组常开）

***

### react?

> `optional` **react?**: `boolean` \| [`PawoverESLintReactOptions`](PawoverESLintReactOptions.md)

Defined in: `packages/eslint-rules/src/config.ts`

启用 `react` 规则组（注册 `@eslint-react` 与 `eslint-plugin-react-hooks` 两个插件，默认开启 React Compiler 规则切换）；与 `typescript` 同开时，依赖类型信息的规则作用于 ts/tsx/jsx

***

### stylistic?

> `optional` **stylistic?**: `boolean` \| [`PawoverESLintStylisticOptions`](PawoverESLintStylisticOptions.md)

Defined in: `packages/eslint-rules/src/config.ts`

启用 `stylistic` 规则组（支持 `quotes` / `semi` 风格快捷项）

***

### typescript?

> `optional` **typescript?**: `boolean` \| [`PawoverESLintTypeScriptOptions`](PawoverESLintTypeScriptOptions.md)

Defined in: `packages/eslint-rules/src/config.ts`

启用 `typescript` 规则组（ts / tsx 文件；同时注册 TypeScript parser，默认启用 type-aware 解析）

***

### vue?

> `optional` **vue?**: `boolean` \| [`PawoverESLintVueOptions`](PawoverESLintVueOptions.md)

Defined in: `packages/eslint-rules/src/config.ts`

启用 `vue` 规则组的 script 规则（vue / vue+ts 单文件组件；同时接入 vue-eslint-parser，与 `typescript` 同开时自动为 TypeScript parser 放行 `.vue` 扩展名；支持 `naming` 命名快捷项）

***

### vueTemplate?

> `optional` **vueTemplate?**: `boolean` \| [`PawoverESLintRulesOverrideOptions`](PawoverESLintRulesOverrideOptions.md)

Defined in: `packages/eslint-rules/src/config.ts`

启用 `vue` 规则组的模板规则；未传入时跟随 `vue`（`vue: true` 默认启用，`vue: false` 默认关闭）。`vue: false, vueTemplate: true` 只检查模板；`vueTemplate: false` 时只检查 script，但 script 层规则（含 34 条 script 侧 Extension Rules）仍可能处理模板表达式。`vueTemplate.overrides` 不做规则归属过滤。
