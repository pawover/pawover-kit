[**@pawover/kit-eslint-rules**](../index.md)

***

[@pawover/kit-eslint-rules](../index.md) / PawoverESLintConfigNames

# Type Alias: PawoverESLintConfigNames

> **PawoverESLintConfigNames** = `DeepValue`\<*typeof* `LAYER_NAMES`\>

Defined in: [config.ts:107](https://github.com/pawover/pawover-kit/blob/d8ea37f60b51be5f75af7abca49e1d858d44d4dc/packages/eslint-rules/src/config.ts#L107)

各配置层名称

每层配置都带唯一 `name`，可配合 composer 的 `override(name, config)` 精确定位并覆盖。

## Example

```ts
import type { PawoverESLintConfigNames } from "@pawover/kit-eslint-rules";

const name: PawoverESLintConfigNames = "pawover/typescript/rules";
```
