[**@pawover/kit-eslint-rules**](../index.md)

***

[@pawover/kit-eslint-rules](../index.md) / PawoverESLintUserConfig

# Type Alias: PawoverESLintUserConfig

> **PawoverESLintUserConfig** = [`PawoverESLintConfigLayer`](PawoverESLintConfigLayer.md) \| [`PawoverESLintConfigLayer`](PawoverESLintConfigLayer.md)[] \| `FlatConfigComposer`\<`any`\> \| `Promise`\<[`PawoverESLintConfigLayer`](PawoverESLintConfigLayer.md)[]\>

Defined in: `packages/eslint-rules/src/config.ts`

用户追加的 flat config

可以是单个配置对象、配置数组、composer，或配置数组的 Promise。

## Example

```ts
import type { PawoverESLintUserConfig } from "@pawover/kit-eslint-rules";

const config: PawoverESLintUserConfig = { rules: { "no-console": "error" } };
```
