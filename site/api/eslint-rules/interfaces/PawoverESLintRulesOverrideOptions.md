[**@pawover/kit-eslint-rules**](../index.md)

***

[@pawover/kit-eslint-rules](../index.md) / PawoverESLintRulesOverrideOptions

# Interface: PawoverESLintRulesOverrideOptions

Defined in: [config.ts:208](https://github.com/pawover/pawover-kit/blob/3cf47e10b7989ca2e9d61ef0fff870f6d9d0c39b/packages/eslint-rules/src/config.ts#L208)

规则组覆盖选项

覆盖规则会与预设规则表合并，同名规则以 `overrides` 为准。

## Example

```ts
const options: PawoverESLintRulesOverrideOptions = {
  overrides: { "typescript/consistent-type-definitions": ["error", "interface"] },
};
```

## Extended by

- [`PawoverESLintReactOptions`](PawoverESLintReactOptions.md)
- [`PawoverESLintStylisticOptions`](PawoverESLintStylisticOptions.md)
- [`PawoverESLintTypeScriptOptions`](PawoverESLintTypeScriptOptions.md)
- [`PawoverESLintVueOptions`](PawoverESLintVueOptions.md)

## Properties

### overrides?

> `optional` **overrides?**: `Partial`\<`RulesConfig`\>

Defined in: [config.ts:210](https://github.com/pawover/pawover-kit/blob/3cf47e10b7989ca2e9d61ef0fff870f6d9d0c39b/packages/eslint-rules/src/config.ts#L210)

覆盖该规则组的规则（与预设规则表浅合并，同名规则以本参数为准）
