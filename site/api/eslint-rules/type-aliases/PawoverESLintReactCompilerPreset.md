[**@pawover/kit-eslint-rules**](../index.md)

***

[@pawover/kit-eslint-rules](../index.md) / PawoverESLintReactCompilerPreset

# Type Alias: PawoverESLintReactCompilerPreset

> **PawoverESLintReactCompilerPreset** = `"recommended"` \| `"latest"`

Defined in: `packages/eslint-rules/src/reactCompiler.ts`

React Compiler 规则预设

- `"recommended"`：eslint-plugin-react-hooks 官方稳定预设
- `"latest"`：官方实验预设，额外包含 `react-hooks/void-use-memo`

## Example

```ts
const preset: PawoverESLintReactCompilerPreset = "latest";
```
