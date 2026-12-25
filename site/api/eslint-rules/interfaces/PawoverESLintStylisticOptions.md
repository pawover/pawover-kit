[**@pawover/kit-eslint-rules**](../index.md)

***

[@pawover/kit-eslint-rules](../index.md) / PawoverESLintStylisticOptions

# Interface: PawoverESLintStylisticOptions

Defined in: [config.ts:281](https://github.com/pawover/pawover-kit/blob/d8ea37f60b51be5f75af7abca49e1d858d44d4dc/packages/eslint-rules/src/config.ts#L281)

stylistic 规则组选项

除通用 `overrides` 外提供常用风格设置；`overrides` 优先级最高，可覆盖这里的风格设置。

## Examples

```ts
// 单引号 + 不写分号（自动联动 JSX 引号与 TypeScript 成员分隔符）
const options: PawoverESLintStylisticOptions = { quotes: "single", semi: false };
```

```ts
// 保留原有 `{ overrides }` 用法
const legacy: PawoverESLintStylisticOptions = { overrides: { "stylistic/quotes": 0 } };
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

### quotes?

> `optional` **quotes?**: [`PawoverESLintStylisticQuotes`](../type-aliases/PawoverESLintStylisticQuotes.md)

Defined in: [config.ts:283](https://github.com/pawover/pawover-kit/blob/d8ea37f60b51be5f75af7abca49e1d858d44d4dc/packages/eslint-rules/src/config.ts#L283)

引号风格：同时切换 `stylistic/quotes` 与 `stylistic/jsx-quotes`（不传则不产生覆写）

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

### semi?

> `optional` **semi?**: `boolean`

Defined in: [config.ts:285](https://github.com/pawover/pawover-kit/blob/d8ea37f60b51be5f75af7abca49e1d858d44d4dc/packages/eslint-rules/src/config.ts#L285)

是否保留语句分号；传 `false` 时自动联动 `stylistic/member-delimiter-style`（不传则不产生覆写）
