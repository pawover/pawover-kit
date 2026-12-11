[**@pawover/kit-eslint-rules**](../index.md)

***

[@pawover/kit-eslint-rules](../index.md) / PawoverESLintJavaScriptOptions

# Interface: PawoverESLintJavaScriptOptions

Defined in: [config.ts:241](https://github.com/pawover/pawover-kit/blob/41fc50c29491277084c2836fdf4d987f425a6be7/packages/eslint-rules/src/config.ts#L241)

javascript 规则组选项

基础 parser 层独立于规则层：默认常驻，仅在 `parser: false` 时关闭；
`rules` 默认 `true`，传 `false` 时只保留 parser 层。

## Example

```ts
const options: PawoverESLintJavaScriptOptions = {
  rules: true,
  parserOptions: { ecmaFeatures: { jsx: true } },
};
```

## Extends

- [`PawoverESLintRulesOverrideOptions`](PawoverESLintRulesOverrideOptions.md)

## Properties

### overrides?

> `optional` **overrides?**: `Partial`\<`RulesConfig`\>

Defined in: [config.ts:224](https://github.com/pawover/pawover-kit/blob/41fc50c29491277084c2836fdf4d987f425a6be7/packages/eslint-rules/src/config.ts#L224)

覆盖该规则组的规则（与预设规则表浅合并，同名规则以本参数为准）

#### Inherited from

[`PawoverESLintRulesOverrideOptions`](PawoverESLintRulesOverrideOptions.md).[`overrides`](PawoverESLintRulesOverrideOptions.md#overrides)

***

### parser?

> `optional` **parser?**: `boolean`

Defined in: [config.ts:247](https://github.com/pawover/pawover-kit/blob/41fc50c29491277084c2836fdf4d987f425a6be7/packages/eslint-rules/src/config.ts#L247)

是否启用基础 javascript parser 层

#### Default

```ts
true
```

***

### parserOptions?

> `optional` **parserOptions?**: `Record`\<`string`, `unknown`\>

Defined in: [config.ts:249](https://github.com/pawover/pawover-kit/blob/41fc50c29491277084c2836fdf4d987f425a6be7/packages/eslint-rules/src/config.ts#L249)

透传给基础 parser 的解析选项；与默认 `{ ecmaFeatures: { jsx: true } }` 浅合并，同名键以本参数为准

***

### rules?

> `optional` **rules?**: `boolean`

Defined in: [config.ts:222](https://github.com/pawover/pawover-kit/blob/41fc50c29491277084c2836fdf4d987f425a6be7/packages/eslint-rules/src/config.ts#L222)

是否写入该规则组的规则层，默认 `true`

传 `false` 时只保留 parser / setup 层；typescript / react 的 type-aware 层一并跳过。

#### Default

```ts
true
```

#### Inherited from

[`PawoverESLintRulesOverrideOptions`](PawoverESLintRulesOverrideOptions.md).[`rules`](PawoverESLintRulesOverrideOptions.md#rules)
