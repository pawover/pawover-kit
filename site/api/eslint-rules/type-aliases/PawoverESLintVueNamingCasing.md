[**@pawover/kit-eslint-rules**](../index.md)

***

[@pawover/kit-eslint-rules](../index.md) / PawoverESLintVueNamingCasing

# Type Alias: PawoverESLintVueNamingCasing

> **PawoverESLintVueNamingCasing** = `"PascalCase"` \| `"camelCase"` \| `"kebab-case"` \| `"off"`

Defined in: [config.ts:364](https://github.com/pawover/pawover-kit/blob/d8ea37f60b51be5f75af7abca49e1d858d44d4dc/packages/eslint-rules/src/config.ts#L364)

Vue 组件命名风格或关闭选项

用于模板标签、组件属性与自定义事件的命名检查：`"PascalCase"` / `"camelCase"` / `"kebab-case"`
选择命名风格，`"off"` 关闭对应检查。`"off"` 区分大小写，仅小写形式有效；关闭的检查可在
`overrides` 中重新开启。

## Example

```ts
const casing: PawoverESLintVueNamingCasing = "kebab-case";
const off: PawoverESLintVueNamingCasing = "off";
```
