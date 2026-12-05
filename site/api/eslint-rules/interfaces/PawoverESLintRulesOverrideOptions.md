[**@pawover/kit-eslint-rules**](../index.md)

***

[@pawover/kit-eslint-rules](../index.md) / PawoverESLintRulesOverrideOptions

# Interface: PawoverESLintRulesOverrideOptions

Defined in: `packages/eslint-rules/src/config.ts`

规则组覆盖选项

覆盖规则会与预设规则表合并，同名规则以 `overrides` 为准。

## Example

```ts
const options: PawoverESLintRulesOverrideOptions = {
  overrides: { "ts/consistent-type-definitions": ["error", "interface"] },
};
```

## Extended by

- [`PawoverESLintReactOptions`](PawoverESLintReactOptions.md)
- [`PawoverESLintStylisticOptions`](PawoverESLintStylisticOptions.md)
- [`PawoverESLintTypeScriptOptions`](PawoverESLintTypeScriptOptions.md)
- [`PawoverESLintVueOptions`](PawoverESLintVueOptions.md)

## Properties

### overrides?

> `optional` **overrides?**: [`PawoverESLintRuleMap`](../type-aliases/PawoverESLintRuleMap.md)

Defined in: `packages/eslint-rules/src/config.ts`

覆盖该规则组的规则（与预设规则表浅合并，同名规则以本参数为准）
