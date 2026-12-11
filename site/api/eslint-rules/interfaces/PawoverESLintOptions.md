[**@pawover/kit-eslint-rules**](../index.md)

***

[@pawover/kit-eslint-rules](../index.md) / PawoverESLintOptions

# Interface: PawoverESLintOptions

Defined in: [config.ts:431](https://github.com/pawover/pawover-kit/blob/41fc50c29491277084c2836fdf4d987f425a6be7/packages/eslint-rules/src/config.ts#L431)

预设工厂选项

所有规则组默认关闭，通过对应字段显式开启；javascript 的基础 parser 层常驻，
可用 `javascript.parser: false` 单独关闭。
每个规则组都接受 `{ overrides }` 形式，在预设内部完成规则覆盖，避免后置配置层与 flat config 插件作用域的问题。

## Examples

```ts
const options: PawoverESLintOptions = {
  javascript: true,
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

Defined in: [config.ts:446](https://github.com/pawover/pawover-kit/blob/41fc50c29491277084c2836fdf4d987f425a6be7/packages/eslint-rules/src/config.ts#L446)

启用 `antfu` 规则组

***

### import?

> `optional` **import?**: `boolean` \| [`PawoverESLintRulesOverrideOptions`](PawoverESLintRulesOverrideOptions.md)

Defined in: [config.ts:448](https://github.com/pawover/pawover-kit/blob/41fc50c29491277084c2836fdf4d987f425a6be7/packages/eslint-rules/src/config.ts#L448)

启用 `import` 规则组（eslint-plugin-import-lite）

***

### importSort?

> `optional` **importSort?**: `boolean` \| [`PawoverESLintRulesOverrideOptions`](PawoverESLintRulesOverrideOptions.md)

Defined in: [config.ts:450](https://github.com/pawover/pawover-kit/blob/41fc50c29491277084c2836fdf4d987f425a6be7/packages/eslint-rules/src/config.ts#L450)

启用 `importSort` 规则组（eslint-plugin-simple-import-sort）

***

### javascript?

> `optional` **javascript?**: `boolean` \| [`PawoverESLintJavaScriptOptions`](PawoverESLintJavaScriptOptions.md)

Defined in: [config.ts:440](https://github.com/pawover/pawover-kit/blob/41fc50c29491277084c2836fdf4d987f425a6be7/packages/eslint-rules/src/config.ts#L440)

javascript 规则组开关或选项，默认 `false`

基础 parser 层不受该开关影响，默认常驻；`{ parser: false }` 可单独关闭 parser。
`javascript: true` 启用规则层，`{ rules: false }` 只保留 parser 层。

#### Default

```ts
false
```

***

### react?

> `optional` **react?**: `boolean` \| [`PawoverESLintReactOptions`](PawoverESLintReactOptions.md)

Defined in: [config.ts:452](https://github.com/pawover/pawover-kit/blob/41fc50c29491277084c2836fdf4d987f425a6be7/packages/eslint-rules/src/config.ts#L452)

启用 `react` 规则组（注册 `@eslint-react` 与 `eslint-plugin-react-hooks` 两个插件，默认开启 React Compiler 规则切换）；与 `typescript` 同开时，依赖类型信息的规则作用于 ts/tsx/jsx

***

### stylistic?

> `optional` **stylistic?**: `boolean` \| [`PawoverESLintStylisticOptions`](PawoverESLintStylisticOptions.md)

Defined in: [config.ts:444](https://github.com/pawover/pawover-kit/blob/41fc50c29491277084c2836fdf4d987f425a6be7/packages/eslint-rules/src/config.ts#L444)

启用 `stylistic` 规则组（支持 `quotes` / `semi` 风格快捷项）

***

### typescript?

> `optional` **typescript?**: `boolean` \| [`PawoverESLintTypeScriptOptions`](PawoverESLintTypeScriptOptions.md)

Defined in: [config.ts:442](https://github.com/pawover/pawover-kit/blob/41fc50c29491277084c2836fdf4d987f425a6be7/packages/eslint-rules/src/config.ts#L442)

启用 `typescript` 规则组（ts / tsx 文件；同时注册 TypeScript parser，默认启用 type-aware 解析）

***

### vue?

> `optional` **vue?**: `boolean` \| [`PawoverESLintVueOptions`](PawoverESLintVueOptions.md)

Defined in: [config.ts:462](https://github.com/pawover/pawover-kit/blob/41fc50c29491277084c2836fdf4d987f425a6be7/packages/eslint-rules/src/config.ts#L462)

启用 `vue` 规则组的 script 规则（vue / vue+ts 单文件组件；同时接入 vue-eslint-parser，
与 `typescript` 同开时自动为 TypeScript parser 放行 `.vue` 扩展名；支持 `naming` 命名快捷项）

`parser: false` 关闭 vue-eslint-parser 与 `vue/vue` processor，`.vue` 不进入文件范围，
script / template 规则均不生效；`rules: false` 只关闭 script 规则层，parser / processor 保留。

模板规则由 `vueTemplate` 控制，默认跟随本开关启用。

***

### vueTemplate?

> `optional` **vueTemplate?**: `boolean` \| [`PawoverESLintRulesOverrideOptions`](PawoverESLintRulesOverrideOptions.md)

Defined in: [config.ts:477](https://github.com/pawover/pawover-kit/blob/41fc50c29491277084c2836fdf4d987f425a6be7/packages/eslint-rules/src/config.ts#L477)

启用 `vue` 规则组的模板规则

未显式传入时跟随 `vue`：`vue: true` 默认启用，`vue: false` 默认关闭。
可独立开启（`vue: false, vueTemplate: true`），此时只检查模板；`vueTemplate: false` 时只检查 script，
且 `vue` 的 `naming` 命名快捷项无落点。

`vue.parser: false` 时即使本开关为 `true` 也不挂载 parser，模板规则不生效；
`rules: false` 只关闭模板规则层，parser 保留。

规则表包含同时作用于 script 与 template 的混合规则。

#### Default

跟随 `vue`
