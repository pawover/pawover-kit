[**@pawover/kit-eslint-rules**](../index.md)

***

[@pawover/kit-eslint-rules](../index.md) / PawoverESLintOptions

# Interface: PawoverESLintOptions

Defined in: [config.ts:381](https://github.com/pawover/pawover-kit/blob/3cf47e10b7989ca2e9d61ef0fff870f6d9d0c39b/packages/eslint-rules/src/config.ts#L381)

预设工厂选项

除 `javascript` 规则组常开外，其余规则组均通过对应字段显式开启。
每个规则组都接受 `{ overrides }` 形式，在预设内部完成规则覆盖，避免后置配置层与 flat config 插件作用域的问题。

## Examples

```ts
const options: PawoverESLintOptions = {
  typescript: {
    overrides: { "typescript/strict-void-return": [1, { allowReturnAny: true }] },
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

## Properties

### antfu?

> `optional` **antfu?**: `boolean` \| [`PawoverESLintRulesOverrideOptions`](PawoverESLintRulesOverrideOptions.md)

Defined in: [config.ts:389](https://github.com/pawover/pawover-kit/blob/3cf47e10b7989ca2e9d61ef0fff870f6d9d0c39b/packages/eslint-rules/src/config.ts#L389)

启用 `antfu` 规则组

***

### import?

> `optional` **import?**: `boolean` \| [`PawoverESLintRulesOverrideOptions`](PawoverESLintRulesOverrideOptions.md)

Defined in: [config.ts:391](https://github.com/pawover/pawover-kit/blob/3cf47e10b7989ca2e9d61ef0fff870f6d9d0c39b/packages/eslint-rules/src/config.ts#L391)

启用 `import` 规则组（eslint-plugin-import-lite）

***

### importSort?

> `optional` **importSort?**: `boolean` \| [`PawoverESLintRulesOverrideOptions`](PawoverESLintRulesOverrideOptions.md)

Defined in: [config.ts:393](https://github.com/pawover/pawover-kit/blob/3cf47e10b7989ca2e9d61ef0fff870f6d9d0c39b/packages/eslint-rules/src/config.ts#L393)

启用 `importSort` 规则组（eslint-plugin-simple-import-sort）

***

### javascript?

> `optional` **javascript?**: [`PawoverESLintRulesOverrideOptions`](PawoverESLintRulesOverrideOptions.md)

Defined in: [config.ts:383](https://github.com/pawover/pawover-kit/blob/3cf47e10b7989ca2e9d61ef0fff870f6d9d0c39b/packages/eslint-rules/src/config.ts#L383)

javascript 规则组覆盖选项（该组常开）

***

### react?

> `optional` **react?**: `boolean` \| [`PawoverESLintReactOptions`](PawoverESLintReactOptions.md)

Defined in: [config.ts:395](https://github.com/pawover/pawover-kit/blob/3cf47e10b7989ca2e9d61ef0fff870f6d9d0c39b/packages/eslint-rules/src/config.ts#L395)

启用 `react` 规则组（注册 `@eslint-react` 与 `eslint-plugin-react-hooks` 两个插件，默认开启 React Compiler 规则切换）；与 `typescript` 同开时，依赖类型信息的规则作用于 ts/tsx/jsx

***

### stylistic?

> `optional` **stylistic?**: `boolean` \| [`PawoverESLintStylisticOptions`](PawoverESLintStylisticOptions.md)

Defined in: [config.ts:387](https://github.com/pawover/pawover-kit/blob/3cf47e10b7989ca2e9d61ef0fff870f6d9d0c39b/packages/eslint-rules/src/config.ts#L387)

启用 `stylistic` 规则组（支持 `quotes` / `semi` 风格快捷项）

***

### typescript?

> `optional` **typescript?**: `boolean` \| [`PawoverESLintTypeScriptOptions`](PawoverESLintTypeScriptOptions.md)

Defined in: [config.ts:385](https://github.com/pawover/pawover-kit/blob/3cf47e10b7989ca2e9d61ef0fff870f6d9d0c39b/packages/eslint-rules/src/config.ts#L385)

启用 `typescript` 规则组（ts / tsx 文件；同时注册 TypeScript parser，默认启用 type-aware 解析）

***

### vue?

> `optional` **vue?**: `boolean` \| [`PawoverESLintVueOptions`](PawoverESLintVueOptions.md)

Defined in: [config.ts:402](https://github.com/pawover/pawover-kit/blob/3cf47e10b7989ca2e9d61ef0fff870f6d9d0c39b/packages/eslint-rules/src/config.ts#L402)

启用 `vue` 规则组的 script 规则（vue / vue+ts 单文件组件；同时接入 vue-eslint-parser，
与 `typescript` 同开时自动为 TypeScript parser 放行 `.vue` 扩展名；支持 `naming` 命名快捷项）

模板规则由 `vueTemplate` 控制，默认跟随本开关启用。

***

### vueTemplate?

> `optional` **vueTemplate?**: `boolean` \| [`PawoverESLintRulesOverrideOptions`](PawoverESLintRulesOverrideOptions.md)

Defined in: [config.ts:414](https://github.com/pawover/pawover-kit/blob/3cf47e10b7989ca2e9d61ef0fff870f6d9d0c39b/packages/eslint-rules/src/config.ts#L414)

启用 `vue` 规则组的模板规则

未显式传入时跟随 `vue`：`vue: true` 默认启用，`vue: false` 默认关闭。
可独立开启（`vue: false, vueTemplate: true`），此时只检查模板；`vueTemplate: false` 时只检查 script，
且 `vue` 的 `naming` 命名快捷项无落点。

规则表包含同时作用于 script 与 template 的混合规则。

#### Default

跟随 `vue`
