[**@pawover/kit-eslint-rules**](../index.md)

***

[@pawover/kit-eslint-rules](../index.md) / PawoverESLintSeverityLevel

# Type Alias: PawoverESLintSeverityLevel

> **PawoverESLintSeverityLevel** = `0` \| `1` \| `2`

Defined in: [index.ts:36](https://github.com/pawover/pawover-kit/blob/d8ea37f60b51be5f75af7abca49e1d858d44d4dc/packages/eslint-rules/src/index.ts#L36)

规则严重级别（数字形式）

ESLint 规则严重级别的数字表示：`0` 关闭、`1` 警告、`2` 错误。

## Example

```ts
import type { PawoverESLintSeverityLevel } from "@pawover/kit-eslint-rules";

const level: PawoverESLintSeverityLevel = 2; // error
```
