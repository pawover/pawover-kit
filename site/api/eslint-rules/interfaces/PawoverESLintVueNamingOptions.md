[**@pawover/kit-eslint-rules**](../index.md)

***

[@pawover/kit-eslint-rules](../index.md) / PawoverESLintVueNamingOptions

# Interface: PawoverESLintVueNamingOptions

Defined in: [config.ts:381](https://github.com/pawover/pawover-kit/blob/d8ea37f60b51be5f75af7abca49e1d858d44d4dc/packages/eslint-rules/src/config.ts#L381)

Vue 命名分项设置

分别设置模板标签（`template`）、组件属性（`attribute`）与自定义事件（`event`）的命名检查。
未设置的项沿用预设默认行为（不会关闭检查）；传 `"off"` 可单独关闭对应检查。`{}` 合法，等同不设置。

## Example

```ts
const naming: PawoverESLintVueNamingOptions = {
  template: "PascalCase",
  attribute: "off",
  event: "kebab-case",
};
```

## Properties

### attribute?

> `optional` **attribute?**: [`PawoverESLintVueNamingCasing`](../type-aliases/PawoverESLintVueNamingCasing.md)

Defined in: [config.ts:385](https://github.com/pawover/pawover-kit/blob/d8ea37f60b51be5f75af7abca49e1d858d44d4dc/packages/eslint-rules/src/config.ts#L385)

组件属性命名风格：`"kebab-case"` 要求连字符属性名，其余风格不强制；预设默认不强制；传 `"off"` 关闭该检查

***

### event?

> `optional` **event?**: [`PawoverESLintVueNamingCasing`](../type-aliases/PawoverESLintVueNamingCasing.md)

Defined in: [config.ts:387](https://github.com/pawover/pawover-kit/blob/d8ea37f60b51be5f75af7abca49e1d858d44d4dc/packages/eslint-rules/src/config.ts#L387)

自定义事件命名风格：`"kebab-case"` 要求连字符事件名，其余风格不强制；预设默认不强制；传 `"off"` 关闭该检查

***

### template?

> `optional` **template?**: [`PawoverESLintVueNamingCasing`](../type-aliases/PawoverESLintVueNamingCasing.md)

Defined in: [config.ts:383](https://github.com/pawover/pawover-kit/blob/d8ea37f60b51be5f75af7abca49e1d858d44d4dc/packages/eslint-rules/src/config.ts#L383)

模板标签命名风格；预设默认 `"PascalCase"`；传 `"off"` 关闭该检查
