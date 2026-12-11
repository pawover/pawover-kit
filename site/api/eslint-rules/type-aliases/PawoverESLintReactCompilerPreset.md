[**@pawover/kit-eslint-rules**](../index.md)

***

[@pawover/kit-eslint-rules](../index.md) / PawoverESLintReactCompilerPreset

# Type Alias: PawoverESLintReactCompilerPreset

> **PawoverESLintReactCompilerPreset** = `"recommended"` \| `"latest"`

Defined in: [reactCompiler.ts:16](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/eslint-rules/src/reactCompiler.ts#L16)

React Compiler 规则预设

- `"recommended"`：eslint-plugin-react-hooks 官方稳定预设
- `"latest"`：官方实验预设，额外包含 `react-hooks/void-use-memo`

## Example

```ts
const preset: PawoverESLintReactCompilerPreset = "latest";
```
