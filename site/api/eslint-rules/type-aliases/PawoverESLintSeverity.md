[**@pawover/kit-eslint-rules**](../index.md)

***

[@pawover/kit-eslint-rules](../index.md) / PawoverESLintSeverity

# Type Alias: PawoverESLintSeverity

> **PawoverESLintSeverity** = [`PawoverESLintSeverityName`](PawoverESLintSeverityName.md) \| [`PawoverESLintSeverityLevel`](PawoverESLintSeverityLevel.md)

Defined in: [index.ts:65](https://github.com/pawover/pawover-kit/blob/d8ea37f60b51be5f75af7abca49e1d858d44d4dc/packages/eslint-rules/src/index.ts#L65)

规则严重级别

数字与名称两种形式均可，等价于 ESLint 原生 `Linter.RuleLevel`。

## Example

```ts
import type { PawoverESLintSeverity } from "@pawover/kit-eslint-rules";

const a: PawoverESLintSeverity = 1;
const b: PawoverESLintSeverity = "off";
```
