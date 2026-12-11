[**@pawover/kit-eslint-rules**](../index.md)

***

[@pawover/kit-eslint-rules](../index.md) / PawoverESLintSeverity

# Type Alias: PawoverESLintSeverity

> **PawoverESLintSeverity** = [`PawoverESLintSeverityName`](PawoverESLintSeverityName.md) \| [`PawoverESLintSeverityLevel`](PawoverESLintSeverityLevel.md)

Defined in: [index.ts:62](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/eslint-rules/src/index.ts#L62)

规则严重级别

数字与名称两种形式均可，等价于 ESLint 原生 `Linter.RuleLevel`。

## Example

```ts
import type { PawoverESLintSeverity } from "@pawover/kit-eslint-rules";

const a: PawoverESLintSeverity = 1;
const b: PawoverESLintSeverity = "off";
```
