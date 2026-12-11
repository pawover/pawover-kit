[**@pawover/kit-eslint-rules**](../index.md)

***

[@pawover/kit-eslint-rules](../index.md) / PawoverESLintSeverityLevel

# Type Alias: PawoverESLintSeverityLevel

> **PawoverESLintSeverityLevel** = `0` \| `1` \| `2`

Defined in: [index.ts:33](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/eslint-rules/src/index.ts#L33)

规则严重级别（数字形式）

ESLint 规则严重级别的数字表示：`0` 关闭、`1` 警告、`2` 错误。

## Example

```ts
import type { PawoverESLintSeverityLevel } from "@pawover/kit-eslint-rules";

const level: PawoverESLintSeverityLevel = 2; // error
```
