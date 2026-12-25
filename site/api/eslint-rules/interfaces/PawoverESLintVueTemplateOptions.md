[**@pawover/kit-eslint-rules**](../index.md)

***

[@pawover/kit-eslint-rules](../index.md) / PawoverESLintVueTemplateOptions

# Interface: PawoverESLintVueTemplateOptions

Defined in: [config.ts:465](https://github.com/pawover/pawover-kit/blob/d8ea37f60b51be5f75af7abca49e1d858d44d4dc/packages/eslint-rules/src/config.ts#L465)

`vueTemplate` 模板选项

支持通用 `rules` / `overrides`，另提供 `stylistic` 开关控制预设的 Vue 模板格式（排版）检查。
`stylistic` 默认 `true`（保持预设行为）；传 `false` 关闭这些格式检查，不影响命名检查、顶层
`stylistic` 组或 `.vue` 的 script 规则；可通过 `vueTemplate.overrides` 或 `vue.overrides` 重新开启单条规则。

## Example

```ts
const options: PawoverESLintVueTemplateOptions = {
  stylistic: false,
  overrides: { "vue/singleline-html-element-content-newline": "warn" },
};
```

## Extends

- [`PawoverESLintRulesOverrideOptions`](PawoverESLintRulesOverrideOptions.md)

## Properties

### overrides?

> `optional` **overrides?**: `Partial`\<`RulesConfig`\>

Defined in: [config.ts:224](https://github.com/pawover/pawover-kit/blob/d8ea37f60b51be5f75af7abca49e1d858d44d4dc/packages/eslint-rules/src/config.ts#L224)

覆盖该规则组的规则（与预设规则表浅合并，同名规则以本参数为准）

#### Inherited from

[`PawoverESLintRulesOverrideOptions`](PawoverESLintRulesOverrideOptions.md).[`overrides`](PawoverESLintRulesOverrideOptions.md#overrides)

***

### rules?

> `optional` **rules?**: `boolean`

Defined in: [config.ts:222](https://github.com/pawover/pawover-kit/blob/d8ea37f60b51be5f75af7abca49e1d858d44d4dc/packages/eslint-rules/src/config.ts#L222)

是否写入该规则组的规则层，默认 `true`

传 `false` 时只保留 parser / setup 层；typescript / react 的 type-aware 层一并跳过。

#### Default

```ts
true
```

#### Inherited from

[`PawoverESLintRulesOverrideOptions`](PawoverESLintRulesOverrideOptions.md).[`rules`](PawoverESLintRulesOverrideOptions.md#rules)

***

### stylistic?

> `optional` **stylistic?**: `boolean`

Defined in: [config.ts:476](https://github.com/pawover/pawover-kit/blob/d8ea37f60b51be5f75af7abca49e1d858d44d4dc/packages/eslint-rules/src/config.ts#L476)

是否启用预设的 Vue 模板格式（排版）检查，默认 `true`

省略或 `true` 保持预设行为（不额外调整任何规则）；传 `false` 关闭预设的模板格式检查
（换行、缩进、引号、属性换行等），可在 `vueTemplate.overrides` 或 `vue.overrides` 中重新开启单条规则。
不影响 Vue 命名检查、顶层 `stylistic` 组或 `.vue` 的 script 规则；无模板可检查时（`vueTemplate: false`、
`vueTemplate: { rules: false }` 或 `vue.parser: false`）设置不生效。

#### Default

```ts
true
```
