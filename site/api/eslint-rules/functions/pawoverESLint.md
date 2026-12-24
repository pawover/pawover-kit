[**@pawover/kit-eslint-rules**](../index.md)

***

[@pawover/kit-eslint-rules](../index.md) / pawoverESLint

# Function: pawoverESLint()

> **pawoverESLint**(`options?`, ...`userConfigs`): `FlatConfigComposer`\<[`PawoverESLintConfigLayer`](../type-aliases/PawoverESLintConfigLayer.md), `"pawover/ignores"` \| `"pawover/javascript/parser"` \| `"pawover/javascript/rules"` \| `"pawover/typescript/setup"` \| `"pawover/typescript/parser"` \| `"pawover/typescript/rules"` \| `"pawover/typescript/type-aware"` \| `"pawover/stylistic/setup"` \| `"pawover/stylistic/rules"` \| `"pawover/antfu/setup"` \| `"pawover/antfu/rules"` \| `"pawover/import/setup"` \| `"pawover/import/rules"` \| `"pawover/import-sort/setup"` \| `"pawover/import-sort/rules"` \| `"pawover/react/setup"` \| `"pawover/react/rules"` \| `"pawover/react/type-aware"` \| `"pawover/vue/setup"` \| `"pawover/vue/parser"` \| `"pawover/vue/rules"` \| `"pawover/vue/template-rules"`\>

Defined in: [config.ts:858](https://github.com/pawover/pawover-kit/blob/d8ea37f60b51be5f75af7abca49e1d858d44d4dc/packages/eslint-rules/src/config.ts#L858)

创建 ESLint flat config 预设

返回 composer（继承 Promise，可直接用于 `eslint.config.js` 的默认导出），也可链式调用
`append` / `prepend` / `override` / `renamePlugins` 等能力继续组合。

各规则组以具名配置层产出（如 `pawover/typescript/rules`、`pawover/vue/template-rules`），
可配合 `override(name, config)` 精确调整；后置配置可以直接使用预设已注册的插件规则，
若需注册自定义插件，在自己的配置层中挂载即可。

## Parameters

### options?

[`PawoverESLintOptions`](../interfaces/PawoverESLintOptions.md) = `{}`

预设选项；缺省时返回忽略层与常驻的 javascript parser 层，规则组均需显式开启

### userConfigs

...[`PawoverESLintUserConfig`](../type-aliases/PawoverESLintUserConfig.md)[]

追加在预设之后的 flat config（单个对象、数组、composer 或 Promise）

## Returns

`FlatConfigComposer`\<[`PawoverESLintConfigLayer`](../type-aliases/PawoverESLintConfigLayer.md), `"pawover/ignores"` \| `"pawover/javascript/parser"` \| `"pawover/javascript/rules"` \| `"pawover/typescript/setup"` \| `"pawover/typescript/parser"` \| `"pawover/typescript/rules"` \| `"pawover/typescript/type-aware"` \| `"pawover/stylistic/setup"` \| `"pawover/stylistic/rules"` \| `"pawover/antfu/setup"` \| `"pawover/antfu/rules"` \| `"pawover/import/setup"` \| `"pawover/import/rules"` \| `"pawover/import-sort/setup"` \| `"pawover/import-sort/rules"` \| `"pawover/react/setup"` \| `"pawover/react/rules"` \| `"pawover/react/type-aware"` \| `"pawover/vue/setup"` \| `"pawover/vue/parser"` \| `"pawover/vue/rules"` \| `"pawover/vue/template-rules"`\>

可直接导出或继续链式组合的 flat config composer

## Examples

```ts
// TypeScript + React 项目，使用按组 overrides 覆盖规则
import { pawoverESLint } from "@pawover/kit-eslint-rules";

export default pawoverESLint({
  javascript: true,
  typescript: {
    overrides: { "typescript/strict-void-return": [1, { allowReturnAny: true }] },
  },
  react: true,
});
```

```ts
// 追加自定义配置层
import { pawoverESLint } from "@pawover/kit-eslint-rules";

export default pawoverESLint(
  { typescript: true },
  { rules: { "no-console": "error" } },
);
```

```ts
// 按层名称覆盖
import { pawoverESLint } from "@pawover/kit-eslint-rules";

export default pawoverESLint({ typescript: true })
  .override("pawover/typescript/rules", {
    rules: { "typescript/consistent-type-definitions": ["error", "interface"] },
  });
```
