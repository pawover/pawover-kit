[**@pawover/kit-eslint-rules**](../index.md)

***

[@pawover/kit-eslint-rules](../index.md) / PawoverESLintRuleMap

# Type Alias: PawoverESLintRuleMap

> **PawoverESLintRuleMap** = `NonNullable`\<`Linter.Config`\[`"rules"`\]\>

Defined in: [config.ts:29](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/eslint-rules/src/config.ts#L29)

flat config 规则表类型（规则映射统一转换的目标类型）

## Example

```ts
import type { PawoverESLintRuleMap } from "@pawover/kit-eslint-rules";

const rules: PawoverESLintRuleMap = { "no-console": "error" };
```
