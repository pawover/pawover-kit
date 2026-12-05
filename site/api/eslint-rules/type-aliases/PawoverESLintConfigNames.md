[**@pawover/kit-eslint-rules**](../index.md)

***

[@pawover/kit-eslint-rules](../index.md) / PawoverESLintConfigNames

# Type Alias: PawoverESLintConfigNames

> **PawoverESLintConfigNames** = `DeepValue`\<*typeof* `LAYER_NAMES`\>

Defined in: [config.ts:107](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/eslint-rules/src/config.ts#L107)

各配置层名称

每层配置都带唯一 `name`，可配合 composer 的 `override(name, config)` 精确定位并覆盖。

## Example

```ts
import type { PawoverESLintConfigNames } from "@pawover/kit-eslint-rules";

const name: PawoverESLintConfigNames = "pawover/typescript/rules";
```
