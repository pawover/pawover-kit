[**@pawover/kit-eslint-rules**](../index.md)

***

[@pawover/kit-eslint-rules](../index.md) / PawoverESLintStylisticOptions

# Interface: PawoverESLintStylisticOptions

Defined in: [config.ts:282](https://github.com/pawover/pawover-kit/blob/41fc50c29491277084c2836fdf4d987f425a6be7/packages/eslint-rules/src/config.ts#L282)

stylistic 规则组选项

除通用 `overrides` 外提供常用风格快捷项；快捷项在装配阶段编译为规则配置，
优先级低于 `overrides`、高于规则映射默认值。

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

Defined in: [config.ts:224](https://github.com/pawover/pawover-kit/blob/41fc50c29491277084c2836fdf4d987f425a6be7/packages/eslint-rules/src/config.ts#L224)

覆盖该规则组的规则（与预设规则表浅合并，同名规则以本参数为准）

#### Inherited from

[`PawoverESLintRulesOverrideOptions`](PawoverESLintRulesOverrideOptions.md).[`overrides`](PawoverESLintRulesOverrideOptions.md#overrides)

***

### quotes?

> `optional` **quotes?**: [`PawoverESLintStylisticQuotes`](../type-aliases/PawoverESLintStylisticQuotes.md)

Defined in: [config.ts:284](https://github.com/pawover/pawover-kit/blob/41fc50c29491277084c2836fdf4d987f425a6be7/packages/eslint-rules/src/config.ts#L284)

引号风格：同时切换 `stylistic/quotes` 与 `stylistic/jsx-quotes`（不传则不产生覆写）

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

***

### semi?

> `optional` **semi?**: `boolean`

Defined in: [config.ts:286](https://github.com/pawover/pawover-kit/blob/41fc50c29491277084c2836fdf4d987f425a6be7/packages/eslint-rules/src/config.ts#L286)

是否保留语句分号；传 `false` 时自动联动 `stylistic/member-delimiter-style`（不传则不产生覆写）
