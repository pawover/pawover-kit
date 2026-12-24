[**@pawover/kit-eslint-rules**](../index.md)

***

[@pawover/kit-eslint-rules](../index.md) / PawoverESLintOptions

# Interface: PawoverESLintOptions

Defined in: [config.ts:506](https://github.com/pawover/pawover-kit/blob/d8ea37f60b51be5f75af7abca49e1d858d44d4dc/packages/eslint-rules/src/config.ts#L506)

预设工厂选项

所有规则组默认关闭，通过对应字段显式开启；javascript 的基础 parser 层常驻，
可用 `javascript.parser: false` 单独关闭。
每个规则组都接受 `{ overrides }` 形式，同名规则以 `overrides` 为准。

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

Defined in: [config.ts:521](https://github.com/pawover/pawover-kit/blob/d8ea37f60b51be5f75af7abca49e1d858d44d4dc/packages/eslint-rules/src/config.ts#L521)

启用 `antfu` 规则组

***

### import?

> `optional` **import?**: `boolean` \| [`PawoverESLintRulesOverrideOptions`](PawoverESLintRulesOverrideOptions.md)

Defined in: [config.ts:523](https://github.com/pawover/pawover-kit/blob/d8ea37f60b51be5f75af7abca49e1d858d44d4dc/packages/eslint-rules/src/config.ts#L523)

启用 `import` 规则组（eslint-plugin-import-lite）

***

### importSort?

> `optional` **importSort?**: `boolean` \| [`PawoverESLintRulesOverrideOptions`](PawoverESLintRulesOverrideOptions.md)

Defined in: [config.ts:525](https://github.com/pawover/pawover-kit/blob/d8ea37f60b51be5f75af7abca49e1d858d44d4dc/packages/eslint-rules/src/config.ts#L525)

启用 `importSort` 规则组（eslint-plugin-simple-import-sort）

***

### javascript?

> `optional` **javascript?**: `boolean` \| [`PawoverESLintJavaScriptOptions`](PawoverESLintJavaScriptOptions.md)

Defined in: [config.ts:515](https://github.com/pawover/pawover-kit/blob/d8ea37f60b51be5f75af7abca49e1d858d44d4dc/packages/eslint-rules/src/config.ts#L515)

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

Defined in: [config.ts:527](https://github.com/pawover/pawover-kit/blob/d8ea37f60b51be5f75af7abca49e1d858d44d4dc/packages/eslint-rules/src/config.ts#L527)

启用 `react` 规则组（注册 `@eslint-react` 与 `eslint-plugin-react-hooks` 两个插件，默认开启 React Compiler 规则切换）；与 `typescript` 同开时，依赖类型信息的规则作用于 ts/tsx/jsx

***

### stylistic?

> `optional` **stylistic?**: `boolean` \| [`PawoverESLintStylisticOptions`](PawoverESLintStylisticOptions.md)

Defined in: [config.ts:519](https://github.com/pawover/pawover-kit/blob/d8ea37f60b51be5f75af7abca49e1d858d44d4dc/packages/eslint-rules/src/config.ts#L519)

启用 `stylistic` 规则组（支持 `quotes` / `semi` 风格快捷项）

***

### typescript?

> `optional` **typescript?**: `boolean` \| [`PawoverESLintTypeScriptOptions`](PawoverESLintTypeScriptOptions.md)

Defined in: [config.ts:517](https://github.com/pawover/pawover-kit/blob/d8ea37f60b51be5f75af7abca49e1d858d44d4dc/packages/eslint-rules/src/config.ts#L517)

启用 `typescript` 规则组（ts / tsx 文件；同时注册 TypeScript parser，默认启用 type-aware 解析）

***

### vue?

> `optional` **vue?**: `boolean` \| [`PawoverESLintVueOptions`](PawoverESLintVueOptions.md)

Defined in: [config.ts:540](https://github.com/pawover/pawover-kit/blob/d8ea37f60b51be5f75af7abca49e1d858d44d4dc/packages/eslint-rules/src/config.ts#L540)

启用 `vue` 规则组（Vue 单文件组件的 script 与模板检查；同时接入 vue-eslint-parser，
与 `typescript` 同开时自动支持 `.vue` 扩展名）

支持 `naming` 命名设置：可传字符串统一设置模板标签/组件属性/自定义事件命名，或传
`{ template?, attribute?, event? }` 分别设置；取值含 `"off"`（关闭对应检查）。

`parser: false` 关闭 vue-eslint-parser 与 `vue/vue` processor，`.vue` 不进入文件范围，
script / template 规则均不生效；`rules: false` 只关闭 script 规则层，parser / processor 保留。

模板规则由 `vueTemplate` 控制，默认跟随本开关启用。

***

### vueTemplate?

> `optional` **vueTemplate?**: `boolean` \| [`PawoverESLintVueTemplateOptions`](PawoverESLintVueTemplateOptions.md)

Defined in: [config.ts:558](https://github.com/pawover/pawover-kit/blob/d8ea37f60b51be5f75af7abca49e1d858d44d4dc/packages/eslint-rules/src/config.ts#L558)

启用 `vue` 规则组的模板规则

未显式传入时跟随 `vue`：`vue: true` 默认启用，`vue: false` 默认关闭。
可独立开启（`vue: false, vueTemplate: true`），此时只检查模板；`vueTemplate: false` 时只检查 script，
且 `vue` 的 `naming` 设置（含 `"off"`）不生效。

传对象可设置 `rules`、`overrides` 与 `stylistic`：`stylistic` 默认 `true`；传 `false` 关闭预设的
Vue 模板格式检查，可被 `overrides` 重新开启；不影响命名检查与顶层 `stylistic` 组。

`vue.parser: false` 时即使本开关为 `true` 也不挂载 parser，模板规则不生效；
`rules: false` 只关闭模板规则层，parser 保留。

规则表包含同时作用于 script 与 template 的混合规则。

#### Default

跟随 `vue`
