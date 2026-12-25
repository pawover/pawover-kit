[**@pawover/kit-eslint-rules**](../index.md)

***

[@pawover/kit-eslint-rules](../index.md) / PawoverESLintRuleMap

# Type Alias: PawoverESLintRuleMap

> **PawoverESLintRuleMap** = `NonNullable`\<`Linter.Config`\[`"rules"`\]\>

Defined in: [config.ts:29](https://github.com/pawover/pawover-kit/blob/d8ea37f60b51be5f75af7abca49e1d858d44d4dc/packages/eslint-rules/src/config.ts#L29)

ESLint flat config 规则表类型

## Example

```ts
import type { PawoverESLintRuleMap } from "@pawover/kit-eslint-rules";

const rules: PawoverESLintRuleMap = { "no-console": "error" };
```
