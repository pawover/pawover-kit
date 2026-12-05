[**@pawover/kit-eslint-rules**](../index.md)

***

[@pawover/kit-eslint-rules](../index.md) / PawoverESLintTypeScriptOptions

# Interface: PawoverESLintTypeScriptOptions

Defined in: [config.ts:262](https://github.com/pawover/pawover-kit/blob/3cf47e10b7989ca2e9d61ef0fff870f6d9d0c39b/packages/eslint-rules/src/config.ts#L262)

TypeScript 规则组选项

## Example

```ts
const options: PawoverESLintTypeScriptOptions = {
  overrides: { "typescript/consistent-type-definitions": ["error", "interface"] },
  overridesTypeAware: { "typescript/no-unsafe-assignment": "warn" },
  parserOptions: { tsconfigRootDir: import.meta.dirname },
};
```

## Extends

- [`PawoverESLintRulesOverrideOptions`](PawoverESLintRulesOverrideOptions.md)

## Properties

### filesTypeAware?

> `optional` **filesTypeAware?**: `string`[]

Defined in: [config.ts:266](https://github.com/pawover/pawover-kit/blob/3cf47e10b7989ca2e9d61ef0fff870f6d9d0c39b/packages/eslint-rules/src/config.ts#L266)

类型感知规则的文件范围；默认 [GLOB\_TYPESCRIPT](../variables/GLOB_TYPESCRIPT.md)

***

### overrides?

> `optional` **overrides?**: `Partial`\<`RulesConfig`\>

Defined in: [config.ts:210](https://github.com/pawover/pawover-kit/blob/3cf47e10b7989ca2e9d61ef0fff870f6d9d0c39b/packages/eslint-rules/src/config.ts#L210)

覆盖该规则组的规则（与预设规则表浅合并，同名规则以本参数为准）

#### Inherited from

[`PawoverESLintRulesOverrideOptions`](PawoverESLintRulesOverrideOptions.md).[`overrides`](PawoverESLintRulesOverrideOptions.md#overrides)

***

### overridesTypeAware?

> `optional` **overridesTypeAware?**: `Partial`\<`RulesConfig`\>

Defined in: [config.ts:264](https://github.com/pawover/pawover-kit/blob/3cf47e10b7989ca2e9d61ef0fff870f6d9d0c39b/packages/eslint-rules/src/config.ts#L264)

仅覆盖类型感知规则（作用于 `filesTypeAware` 限定的文件）

***

### parserOptions?

> `optional` **parserOptions?**: `Record`\<`string`, `unknown`\>

Defined in: [config.ts:273](https://github.com/pawover/pawover-kit/blob/3cf47e10b7989ca2e9d61ef0fff870f6d9d0c39b/packages/eslint-rules/src/config.ts#L273)

透传给 TypeScript parser 的解析选项；与默认值浅合并，同名键以本参数为准

`extraFileExtensions` 例外：启用 `vue` 时会自动并入 `.vue`，本参数中的同名数组与之去重合并；
未启用 `vue` 时按原值透传（不裁剪、不改写）。
