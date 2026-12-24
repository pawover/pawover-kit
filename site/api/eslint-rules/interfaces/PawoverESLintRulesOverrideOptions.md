[**@pawover/kit-eslint-rules**](../index.md)

***

[@pawover/kit-eslint-rules](../index.md) / PawoverESLintRulesOverrideOptions

# Interface: PawoverESLintRulesOverrideOptions

Defined in: [config.ts:214](https://github.com/pawover/pawover-kit/blob/d8ea37f60b51be5f75af7abca49e1d858d44d4dc/packages/eslint-rules/src/config.ts#L214)

规则组覆盖选项

覆盖规则会与预设规则表合并，同名规则以 `overrides` 为准。

## Example

```ts
const options: PawoverESLintRulesOverrideOptions = {
  overrides: { "typescript/consistent-type-definitions": ["error", "interface"] },
};
```

## Extended by

- [`PawoverESLintJavaScriptOptions`](PawoverESLintJavaScriptOptions.md)
- [`PawoverESLintReactOptions`](PawoverESLintReactOptions.md)
- [`PawoverESLintStylisticOptions`](PawoverESLintStylisticOptions.md)
- [`PawoverESLintTypeScriptOptions`](PawoverESLintTypeScriptOptions.md)
- [`PawoverESLintVueOptions`](PawoverESLintVueOptions.md)
- [`PawoverESLintVueTemplateOptions`](PawoverESLintVueTemplateOptions.md)

## Properties

### overrides?

> `optional` **overrides?**: `Partial`\<`RulesConfig`\>

Defined in: [config.ts:224](https://github.com/pawover/pawover-kit/blob/d8ea37f60b51be5f75af7abca49e1d858d44d4dc/packages/eslint-rules/src/config.ts#L224)

覆盖该规则组的规则（与预设规则表浅合并，同名规则以本参数为准）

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
