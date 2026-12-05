[**@pawover/kit-eslint-rules**](../index.md)

***

[@pawover/kit-eslint-rules](../index.md) / PawoverESLintRuleConfig

# Type Alias: PawoverESLintRuleConfig\<RuleOptions\>

> **PawoverESLintRuleConfig**\<`RuleOptions`\> = [`PawoverESLintSeverity`](PawoverESLintSeverity.md) \| \[[`PawoverESLintSeverity`](PawoverESLintSeverity.md), `...Partial<RuleOptions>`\]

Defined in: [index.ts:79](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/eslint-rules/src/index.ts#L79)

规则配置

支持纯严重级别，或 `[严重级别, ...规则选项]` 的元组形式，规则选项按 ESLint 规则声明顺序传入。

## Type Parameters

### RuleOptions

`RuleOptions` *extends* `unknown`[] = `unknown`[]

规则选项参数元组

## Example

```ts
import type { PawoverESLintRuleConfig } from "@pawover/kit-eslint-rules";

const a: PawoverESLintRuleConfig = "error";
const b: PawoverESLintRuleConfig<[boolean]> = [2, true];
```
