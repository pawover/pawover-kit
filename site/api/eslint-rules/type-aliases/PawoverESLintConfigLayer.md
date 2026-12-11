[**@pawover/kit-eslint-rules**](../index.md)

***

[@pawover/kit-eslint-rules](../index.md) / PawoverESLintConfigLayer

# Type Alias: PawoverESLintConfigLayer

> **PawoverESLintConfigLayer** = `Linter.Config`

Defined in: [config.ts:46](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/eslint-rules/src/config.ts#L46)

单个 flat config 配置层

每个配置层都带唯一 `name`，可配合 composer 的 `override(name, config)` 精确定位并覆盖。

## Example

```ts
import type { PawoverESLintConfigLayer } from "@pawover/kit-eslint-rules";

const layer: PawoverESLintConfigLayer = {
  name: "custom/rules",
  rules: { "no-console": "error" },
};
```
