[**@pawover/kit-eslint-rules**](../index.md)

***

[@pawover/kit-eslint-rules](../index.md) / PawoverESLintTypeScriptOptions

# Interface: PawoverESLintTypeScriptOptions

Defined in: [config.ts:301](https://github.com/pawover/pawover-kit/blob/41fc50c29491277084c2836fdf4d987f425a6be7/packages/eslint-rules/src/config.ts#L301)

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

Defined in: [config.ts:305](https://github.com/pawover/pawover-kit/blob/41fc50c29491277084c2836fdf4d987f425a6be7/packages/eslint-rules/src/config.ts#L305)

类型感知规则的文件范围；默认 [GLOB\_TYPESCRIPT](../variables/GLOB_TYPESCRIPT.md)

***

### overrides?

> `optional` **overrides?**: `Partial`\<`RulesConfig`\>

Defined in: [config.ts:224](https://github.com/pawover/pawover-kit/blob/41fc50c29491277084c2836fdf4d987f425a6be7/packages/eslint-rules/src/config.ts#L224)

覆盖该规则组的规则（与预设规则表浅合并，同名规则以本参数为准）

#### Inherited from

[`PawoverESLintRulesOverrideOptions`](PawoverESLintRulesOverrideOptions.md).[`overrides`](PawoverESLintRulesOverrideOptions.md#overrides)

***

### overridesTypeAware?

> `optional` **overridesTypeAware?**: `Partial`\<`RulesConfig`\>

Defined in: [config.ts:303](https://github.com/pawover/pawover-kit/blob/41fc50c29491277084c2836fdf4d987f425a6be7/packages/eslint-rules/src/config.ts#L303)

仅覆盖类型感知规则（作用于 `filesTypeAware` 限定的文件）

***

### parserOptions?

> `optional` **parserOptions?**: `Record`\<`string`, `unknown`\>

Defined in: [config.ts:312](https://github.com/pawover/pawover-kit/blob/41fc50c29491277084c2836fdf4d987f425a6be7/packages/eslint-rules/src/config.ts#L312)

透传给 TypeScript parser 的解析选项；与默认值浅合并，同名键以本参数为准

`extraFileExtensions` 例外：启用 `vue` 时会自动并入 `.vue`，本参数中的同名数组与之去重合并；
未启用 `vue` 时按原值透传（不裁剪、不改写）。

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
