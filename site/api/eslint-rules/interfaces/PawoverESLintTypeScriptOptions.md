[**@pawover/kit-eslint-rules**](../index.md)

***

[@pawover/kit-eslint-rules](../index.md) / PawoverESLintTypeScriptOptions

# Interface: PawoverESLintTypeScriptOptions

Defined in: `packages/eslint-rules/src/config.ts`

TypeScript 规则组选项

## Example

```ts
const options: PawoverESLintTypeScriptOptions = {
  overrides: { "ts/consistent-type-definitions": ["error", "interface"] },
  overridesTypeAware: { "ts/no-unsafe-assignment": "warn" },
  parserOptions: { tsconfigRootDir: import.meta.dirname },
};
```

## Extends

- [`PawoverESLintRulesOverrideOptions`](PawoverESLintRulesOverrideOptions.md)

## Properties

### filesTypeAware?

> `optional` **filesTypeAware?**: `string`[]

Defined in: `packages/eslint-rules/src/config.ts`

类型感知规则的文件范围；默认 [GLOB\_TYPESCRIPT](../variables/GLOB_TYPESCRIPT.md)

***

### overrides?

> `optional` **overrides?**: [`PawoverESLintRuleMap`](../type-aliases/PawoverESLintRuleMap.md)

Defined in: `packages/eslint-rules/src/config.ts`

覆盖该规则组的规则（与预设规则表浅合并，同名规则以本参数为准）

#### Inherited from

[`PawoverESLintRulesOverrideOptions`](PawoverESLintRulesOverrideOptions.md).[`overrides`](PawoverESLintRulesOverrideOptions.md#overrides)

***

### overridesTypeAware?

> `optional` **overridesTypeAware?**: [`PawoverESLintRuleMap`](../type-aliases/PawoverESLintRuleMap.md)

Defined in: `packages/eslint-rules/src/config.ts`

仅覆盖类型感知规则（作用于 `filesTypeAware` 限定的文件）

***

### parserOptions?

> `optional` **parserOptions?**: `Record`\<`string`, `unknown`\>

Defined in: `packages/eslint-rules/src/config.ts`

透传给 TypeScript parser 的解析选项；与默认值浅合并，同名键以本参数为准

`extraFileExtensions` 例外：启用 `vue` 时会自动并入 `.vue`，本参数中的同名数组与之去重合并；
未启用 `vue` 时按原值透传（不裁剪、不改写）。
