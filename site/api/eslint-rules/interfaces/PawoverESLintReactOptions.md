[**@pawover/kit-eslint-rules**](../index.md)

***

[@pawover/kit-eslint-rules](../index.md) / PawoverESLintReactOptions

# Interface: PawoverESLintReactOptions

Defined in: [config.ts:288](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/eslint-rules/src/config.ts#L288)

React 规则组选项

## Example

```ts
const options: PawoverESLintReactOptions = {
  compiler: "latest",
  overrides: { "react/no-implicit-key": "warn" },
  overridesTypeAware: { "react/no-unused-props": "off" },
};
```

## Extends

- [`PawoverESLintRulesOverrideOptions`](PawoverESLintRulesOverrideOptions.md)

## Properties

### compiler?

> `optional` **compiler?**: `boolean` \| [`PawoverESLintReactCompilerPreset`](../type-aliases/PawoverESLintReactCompilerPreset.md)

Defined in: [config.ts:308](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/eslint-rules/src/config.ts#L308)

React Compiler 规则切换

react 组启用时默认开启（`true` 等价 `"recommended"`）：将 10 条与 `@eslint-react` 重叠的
Compiler 规则切换为 `eslint-plugin-react-hooks` 官方实现，并关闭 `@eslint-react` 等价规则；
同时关闭 `react/no-unstable-context-value`（React Compiler 会自动记忆化 Context value）；
传 `false` 回退到 `@eslint-react` 实现，传 `"latest"` 额外启用实验性 `react-hooks/void-use-memo`。

仅控制这 10 条重叠规则；官方独有的 `config` / `gating` / `incompatible-library` /
`preserve-manual-memoization` 始终由 `react-hooks` 提供。

#### Default

```ts
true
```

#### Example

```ts
const options: PawoverESLintReactOptions = { compiler: "latest" };
const legacy: PawoverESLintReactOptions = { compiler: false };
```

***

### overrides?

> `optional` **overrides?**: `Partial`\<`RulesConfig`\>

Defined in: [config.ts:210](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/eslint-rules/src/config.ts#L210)

覆盖该规则组的规则（与预设规则表浅合并，同名规则以本参数为准）

#### Inherited from

[`PawoverESLintRulesOverrideOptions`](PawoverESLintRulesOverrideOptions.md).[`overrides`](PawoverESLintRulesOverrideOptions.md#overrides)

***

### overridesTypeAware?

> `optional` **overridesTypeAware?**: `Partial`\<`RulesConfig`\>

Defined in: [config.ts:310](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/eslint-rules/src/config.ts#L310)

仅覆盖依赖类型信息的 react 规则（仅在开启 `typescript` 时生效）
