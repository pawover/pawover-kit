[**@pawover/kit-eslint-rules**](../index.md)

***

[@pawover/kit-eslint-rules](../index.md) / PawoverESLintStylisticOptions

# Interface: PawoverESLintStylisticOptions

Defined in: [config.ts:243](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/eslint-rules/src/config.ts#L243)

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

Defined in: [config.ts:210](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/eslint-rules/src/config.ts#L210)

覆盖该规则组的规则（与预设规则表浅合并，同名规则以本参数为准）

#### Inherited from

[`PawoverESLintRulesOverrideOptions`](PawoverESLintRulesOverrideOptions.md).[`overrides`](PawoverESLintRulesOverrideOptions.md#overrides)

***

### quotes?

> `optional` **quotes?**: [`PawoverESLintStylisticQuotes`](../type-aliases/PawoverESLintStylisticQuotes.md)

Defined in: [config.ts:245](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/eslint-rules/src/config.ts#L245)

引号风格：同时切换 `stylistic/quotes` 与 `stylistic/jsx-quotes`（不传则不产生覆写）

***

### semi?

> `optional` **semi?**: `boolean`

Defined in: [config.ts:247](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/eslint-rules/src/config.ts#L247)

是否保留语句分号；传 `false` 时自动联动 `stylistic/member-delimiter-style`（不传则不产生覆写）
