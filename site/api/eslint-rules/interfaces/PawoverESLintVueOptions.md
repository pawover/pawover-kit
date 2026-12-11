[**@pawover/kit-eslint-rules**](../index.md)

***

[@pawover/kit-eslint-rules](../index.md) / PawoverESLintVueOptions

# Interface: PawoverESLintVueOptions

Defined in: [config.ts:384](https://github.com/pawover/pawover-kit/blob/41fc50c29491277084c2836fdf4d987f425a6be7/packages/eslint-rules/src/config.ts#L384)

vue 规则组选项

命名快捷项分别映射到模板标签、组件属性与自定义事件三条模板规则：单项优先于总开关 `naming`，
`overrides` 优先于全部快捷项。

命名快捷项依赖 `vueTemplate` 规则层（默认随 `vue` 启用）；`vueTemplate: false` 时不产生任何覆写。

## Examples

```ts
// 属性与事件使用 kebab-case，仅模板标签保留 PascalCase
const options: PawoverESLintVueOptions = { naming: "kebab-case", templateNaming: "PascalCase" };
```

```ts
// 保留原有 `{ overrides }` 用法
const legacy: PawoverESLintVueOptions = { overrides: { "vue/attribute-hyphenation": "off" } };
```

## Extends

- [`PawoverESLintRulesOverrideOptions`](PawoverESLintRulesOverrideOptions.md)

## Properties

### attributeNaming?

> `optional` **attributeNaming?**: [`PawoverESLintVueNamingCasing`](../type-aliases/PawoverESLintVueNamingCasing.md)

Defined in: [config.ts:399](https://github.com/pawover/pawover-kit/blob/41fc50c29491277084c2836fdf4d987f425a6be7/packages/eslint-rules/src/config.ts#L399)

组件属性命名（`vue/attribute-hyphenation`），优先于 `naming`

***

### eventNaming?

> `optional` **eventNaming?**: [`PawoverESLintVueNamingCasing`](../type-aliases/PawoverESLintVueNamingCasing.md)

Defined in: [config.ts:401](https://github.com/pawover/pawover-kit/blob/41fc50c29491277084c2836fdf4d987f425a6be7/packages/eslint-rules/src/config.ts#L401)

自定义事件命名（`vue/v-on-event-hyphenation`），优先于 `naming`

***

### naming?

> `optional` **naming?**: [`PawoverESLintVueNamingCasing`](../type-aliases/PawoverESLintVueNamingCasing.md)

Defined in: [config.ts:395](https://github.com/pawover/pawover-kit/blob/41fc50c29491277084c2836fdf4d987f425a6be7/packages/eslint-rules/src/config.ts#L395)

命名总开关：一次设定模板标签 / 组件属性 / 自定义事件三条规则

***

### overrides?

> `optional` **overrides?**: `Partial`\<`RulesConfig`\>

Defined in: [config.ts:224](https://github.com/pawover/pawover-kit/blob/41fc50c29491277084c2836fdf4d987f425a6be7/packages/eslint-rules/src/config.ts#L224)

覆盖该规则组的规则（与预设规则表浅合并，同名规则以本参数为准）

#### Inherited from

[`PawoverESLintRulesOverrideOptions`](PawoverESLintRulesOverrideOptions.md).[`overrides`](PawoverESLintRulesOverrideOptions.md#overrides)

***

### parser?

> `optional` **parser?**: `boolean`

Defined in: [config.ts:393](https://github.com/pawover/pawover-kit/blob/41fc50c29491277084c2836fdf4d987f425a6be7/packages/eslint-rules/src/config.ts#L393)

是否启用 vue-eslint-parser 与 `vue/vue` processor，默认 `true`

传 `false` 时 `.vue` 不进入文件范围与 `extraFileExtensions`，script / template 规则均不生效；
即使 `vueTemplate: true` 也不挂载 parser。`rules: false` 只关闭 script 规则层，不影响本开关。

#### Default

```ts
true
```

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

### templateNaming?

> `optional` **templateNaming?**: [`PawoverESLintVueNamingCasing`](../type-aliases/PawoverESLintVueNamingCasing.md)

Defined in: [config.ts:397](https://github.com/pawover/pawover-kit/blob/41fc50c29491277084c2836fdf4d987f425a6be7/packages/eslint-rules/src/config.ts#L397)

模板标签命名（`vue/component-name-in-template-casing`），优先于 `naming`
