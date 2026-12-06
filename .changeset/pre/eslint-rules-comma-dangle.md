---
"@pawover/kit-eslint-rules": minor
---

`stylistic` 组的 `stylistic/comma-dangle` 由统一 `"always-multiline"` 改为按语法位置分别配置：

- 数组、对象、函数参数、`enum`、元组保持 `always-multiline`。
- `imports` / `exports` / `importAttributes` / `dynamicImports` / `generics` 改为 `never`。

升级提示：多行 `import` / `export` 语句中尾随逗号将由不报错变为报错，升级后需移除这些位置的尾随逗号；其余位置的写法不变。需要在项目内保留旧行为时，可通过 `stylistic.overrides` 覆盖 `stylistic/comma-dangle`。
