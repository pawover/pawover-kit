[**@pawover/kit-eslint-rules**](../index.md)

***

[@pawover/kit-eslint-rules](../index.md) / PawoverESLintVueOptions

# Interface: PawoverESLintVueOptions

Defined in: [config.ts:430](https://github.com/pawover/pawover-kit/blob/d8ea37f60b51be5f75af7abca49e1d858d44d4dc/packages/eslint-rules/src/config.ts#L430)

vue 规则组选项

命名设置 `naming` 支持两种写法：
- 字符串：模板标签、组件属性与自定义事件使用同一命名风格（或同时关闭）。
- 对象 `{ template?, attribute?, event? }`：分别设置；未设置的项沿用预设默认行为。

取值 `"PascalCase" | "camelCase" | "kebab-case" | "off"`；`"off"` 关闭对应检查，区分大小写。
优先级：`vueTemplate.overrides` > `vue.overrides`（模板规则）> `naming` > 预设默认；
关闭的检查可在 `overrides` 中重新开启。命名设置仅对模板生效，`vueTemplate: false` 时不生效。

## Examples

```ts
// 三处使用同一命名风格
const options: PawoverESLintVueOptions = { naming: "kebab-case" };
```

```ts
// 分别设置：模板标签 PascalCase、组件属性关闭、自定义事件 kebab-case
const perSlot: PawoverESLintVueOptions = {
  naming: { template: "PascalCase", attribute: "off", event: "kebab-case" },
};
```

```ts
// 关闭全部命名检查，仅重新开启组件属性检查
const offOptions: PawoverESLintVueOptions = {
  naming: "off",
  overrides: { "vue/attribute-hyphenation": "error" },
};
```

```ts
// 保留原有 `{ overrides }` 用法
const legacy: PawoverESLintVueOptions = { overrides: { "vue/attribute-hyphenation": "off" } };
```

## Extends

- [`PawoverESLintRulesOverrideOptions`](PawoverESLintRulesOverrideOptions.md)

## Properties

### naming?

> `optional` **naming?**: [`PawoverESLintVueNamingOptions`](PawoverESLintVueNamingOptions.md) \| [`PawoverESLintVueNamingCasing`](../type-aliases/PawoverESLintVueNamingCasing.md)

Defined in: [config.ts:447](https://github.com/pawover/pawover-kit/blob/d8ea37f60b51be5f75af7abca49e1d858d44d4dc/packages/eslint-rules/src/config.ts#L447)

Vue 命名设置：三处统一风格或分别设置

可传 `"PascalCase" | "camelCase" | "kebab-case" | "off"`（模板标签、组件属性与自定义事件使用同一设置），
或 `{ template?, attribute?, event? }`（分别设置；未传的项沿用预设默认行为）。`"off"` 关闭对应命名检查，
`overrides` 可覆盖此设置。

***

### overrides?

> `optional` **overrides?**: `Partial`\<`RulesConfig`\>

Defined in: [config.ts:224](https://github.com/pawover/pawover-kit/blob/d8ea37f60b51be5f75af7abca49e1d858d44d4dc/packages/eslint-rules/src/config.ts#L224)

覆盖该规则组的规则（与预设规则表浅合并，同名规则以本参数为准）

#### Inherited from

[`PawoverESLintRulesOverrideOptions`](PawoverESLintRulesOverrideOptions.md).[`overrides`](PawoverESLintRulesOverrideOptions.md#overrides)

***

### parser?

> `optional` **parser?**: `boolean`

Defined in: [config.ts:439](https://github.com/pawover/pawover-kit/blob/d8ea37f60b51be5f75af7abca49e1d858d44d4dc/packages/eslint-rules/src/config.ts#L439)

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

Defined in: [config.ts:222](https://github.com/pawover/pawover-kit/blob/d8ea37f60b51be5f75af7abca49e1d858d44d4dc/packages/eslint-rules/src/config.ts#L222)

是否写入该规则组的规则层，默认 `true`

传 `false` 时只保留 parser / setup 层；typescript / react 的 type-aware 层一并跳过。

#### Default

```ts
true
```

#### Inherited from

[`PawoverESLintRulesOverrideOptions`](PawoverESLintRulesOverrideOptions.md).[`rules`](PawoverESLintRulesOverrideOptions.md#rules)
