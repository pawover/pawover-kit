# Preset options and layers

This reference lists the generated layers, the option shapes, and the glob
constants. Use it when a layer name or option boundary is not obvious from the
main skill.

## Generated layer names

The factory emits layers in this order when the corresponding group is enabled:

| Layer name                             | Contents                                                                                                                                                                                                                              |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pawover/ignores`                      | The `GLOB_EXCLUDE` ignore list.                                                                                                                                                                                                       |
| `pawover/javascript/parser`            | JavaScript parser settings (`ecmaVersion: "latest"`, `sourceType: "module"`, JSX enabled); exists unless `javascript.parser: false`.                                                                                                  |
| `pawover/javascript/rules`             | JavaScript rule map and `javascript.overrides`; exists only when `javascript: true` or an options object with `rules` not `false`.                                                                                                    |
| `pawover/typescript/setup`             | Registers the `typescript` plugin.                                                                                                                                                                                                    |
| `pawover/typescript/parser`            | TypeScript parser with `projectService: true`, `typescript.parserOptions`, and the preset-merged `extraFileExtensions` (`.vue` appended and de-duplicated only when the Vue parser is enabled; user value passed through unchanged otherwise). |
| `pawover/typescript/rules`             | TypeScript rule map and `typescript.overrides`; omitted when `typescript.rules: false`.                                                                                                                                                |
| `pawover/typescript/type-aware`        | `typescript.overridesTypeAware` on `filesTypeAware`; omitted when `typescript.rules: false`.                                                                                                                                          |
| `pawover/stylistic/setup` / `rules`    | Registers the `stylistic` plugin and applies its rules. `stylistic.overrides` is merged last; style shortcut keys (`quotes` / `semi`) compile into rule overrides between the rule map default and `overrides`.                       |
| `pawover/antfu/setup` / `rules`        | Registers the `antfu` plugin and applies its rules.                                                                                                                                                                                   |
| `pawover/import/setup` / `rules`       | Registers the `import` plugin and applies its rules.                                                                                                                                                                                  |
| `pawover/import-sort/setup` / `rules`  | Registers the `import-sort` plugin and applies its rules.                                                                                                                                                                             |
| `pawover/react/setup`                  | Registers `react` and `react-hooks` (or the no-op `react` implementation without TypeScript).                                                                                                                                         |
| `pawover/react/rules`                  | React base rules, hooks rules, compiler switch, and `react.overrides`.                                                                                                                                                                |
| `pawover/react/type-aware`             | React type-aware rules and `react.overridesTypeAware`.                                                                                                                                                                                |
| `pawover/vue/setup`                    | Registers the `vue` plugin; exists only when the Vue parser is enabled.                                                                                                                                                              |
| `pawover/vue/parser`                   | `vue-eslint-parser` with the `vue/vue` processor (consumes `vue/comment-directive` `clear` messages; without it each `clear` surfaces as an error), optionally delegating `<script>` to the TypeScript parser; skipped when `vue.parser: false`. |
| `pawover/vue/rules`                    | Vue script rule map and `vue.overrides` script keys; omitted when `vue.rules: false`. Naming shortcuts are compiled into `pawover/vue/template-rules`, not this layer; they need the template layer, so `vueTemplate: false` produces none. |
| `pawover/vue/template-rules`           | Vue template rule map, compiled `naming` shortcut (string or `{ template?, attribute?, event? }`, including `"off"` → `0`), `vueTemplate.stylistic: false` (19 layout rules → `0`), `vue.overrides` template keys, and `vueTemplate.overrides` (not filtered by rule ownership; pass template rules only). The layer exists only when `vueTemplate` is enabled, its `rules` is not `false`, and the Vue parser is enabled. |

Group names in layer names use kebab-case: `importSort` becomes
`import-sort`. Every `rules` / `type-aware` layer is skipped when that group's
`rules: false`; setup and parser layers remain.

## Option shapes

```ts
import type { PawoverESLintOptions } from "@pawover/kit-eslint-rules";

const options: PawoverESLintOptions = {
  javascript: {
    rules: true,
    parser: true,
    parserOptions: { ecmaFeatures: { jsx: true } },
    overrides: { "no-console": "error" },
  },
  typescript: {
    rules: true,
    overrides: { "typescript/consistent-type-definitions": ["error", "interface"] },
    overridesTypeAware: { "typescript/no-unsafe-assignment": "warn" },
    filesTypeAware: ["**/*.{ts,tsx}"],
    parserOptions: { tsconfigRootDir: "/repo" },
  },
  stylistic: { rules: true, quotes: "single", semi: false },
  antfu: true,
  import: true,
  importSort: true,
  react: {
    rules: true,
    compiler: "latest",
    overrides: { "react/no-implicit-key": "warn" },
    overridesTypeAware: { "react/no-unused-props": "off" },
  },
  vue: {
    rules: true,
    parser: true,
    naming: {
      template: "PascalCase",
      attribute: "off",
      event: "kebab-case",
    },
    overrides: { "vue/multi-word-component-names": "off" },
  },
  vueTemplate: {
    rules: true,
    stylistic: false,
    overrides: { "vue/html-self-closing": "error" },
  },
};
```

`javascript` rules are opt-in; its parser layer is on by default and can be
disabled with `parser: false`. Every group accepts `rules: false` to skip only
its rules layer (and `typescript` / `react` type-aware layers), keeping setup and
parser layers. Each group's `overrides` is merged into that group's rule map at
generation time. `vueTemplate` follows `vue` when omitted;
`vue: false, vueTemplate: true` checks templates only.

## Style quick switches

`stylistic`, `vue`, and `vueTemplate` options accept shortcut keys that compile
into rule overrides at assembly time. The precedence is `overrides` > per-item /
layer shortcut > group shortcut > rule map default (see Vue details below).

**`PawoverESLintStylisticOptions`**:

- `quotes?: "single" | "double"` — toggles `stylistic/quotes` and
  `stylistic/jsx-quotes` in tandem (`single` → `prefer-single`,
  `double` → `prefer-double`). Does not inject `allowTemplateLiterals`.
- `semi?: boolean` — toggles `stylistic/semi`; when `false`, additionally
  rewrites `stylistic/member-delimiter-style` (multiline:
  `delimiter: "none"`, `requireLast: false`; singleline:
  `delimiter: "comma"`).

The two keys only affect the rules they explicitly own. Rules that are **not**
touched: `semi-spacing`, `semi-style`, `no-extra-semi`, `quote-props`, and
`vue/html-quotes` (HTML attribute quotes stay at `double` regardless of the
switch).

**`PawoverESLintVueOptions`**:

- `naming?: PawoverESLintVueNamingCasing | PawoverESLintVueNamingOptions` —
  either a `"PascalCase" | "camelCase" | "kebab-case" | "off"` string (all three
  slots same value) or an object `{ template?, attribute?, event? }` with each
  value from the same four-value union.
  - `template` → `vue/component-name-in-template-casing`
  - `attribute` → `vue/attribute-hyphenation`
  - `event` → `vue/v-on-event-hyphenation`
- `templateNaming` / `attributeNaming` / `eventNaming` were **removed** with no
  alias. Migrate to `naming.template` / `naming.attribute` / `naming.event`;
  when an old config mixed string `naming` with a flat field, expand the string
  into the other two object slots (omitted fields fall back to rule map
  defaults, e.g. `"never"` for attribute/event).

Vue naming object and `"off"` semantics:

- Omitted fields in a `naming` object produce **no override** — the rule map
  default stays; they do not mean `"off"`. `{}` is valid and adds nothing.
- Lowercase exact value `"off"` (case-sensitive; `"OFF"` / `"Off"` are invalid
  and rejected by TypeScript).
- Compiles to rule severity `0` with no rule options, overwriting the preset
  rule map default — it is not the same as omitting the key or passing
  `undefined`.
- Disables only the matching rule(s): string `naming` affects all three; object
  `template` / `attribute` / `event` each affect only their own rule. Other Vue
  rules, the parser, and the processor are unaffected.
- Priority: `vueTemplate.overrides` > `vue.overrides` (template keys) >
  `naming` shortcut (string or object field) > rule map default. `"off"` is not
  a hard disable; `vue.overrides` template keys and `vueTemplate.overrides` can
  re-enable the rule.
- Boundary: naming shortcuts only compile into `pawover/vue/template-rules`.
  With `vueTemplate: false`, `vueTemplate: { rules: false }`, or
  `vue.parser: false`, they have no effect. `vue: { rules: false, naming: "off" }`
  only skips the script layer; the template layer still exists with all three
  rules set to `0`. `vue: false, vueTemplate: true` does not read `vue` naming.

**`PawoverESLintVueTemplateOptions`**:

- Extends `{ rules?, overrides? }` with `stylistic?: boolean` (default `true`).
- Omitting `stylistic` or passing `true` adds no overrides — the template
  layer equals the rule map defaults.
- `stylistic: false` sets all 19 template-layer `meta.type === "layout"` rules
  to severity `0` with no options (15 enabled become `0`, 4 that are already
  `0` stay `0`). It does not touch naming rules, `suggestion` rules, the 28
  script-layer layout rules, or the top-level `stylistic` group.
- Priority: `vueTemplate.overrides` > `vue.overrides` template keys >
  `vueTemplate.stylistic` > rule map default, so either override map can
  re-enable a single layout rule.
- Boundary: `stylistic` belongs on `vueTemplate` (`vue: { stylistic: false }` is
  a type error). `vueTemplate: false`, `vueTemplate: { rules: false }`, or
  `vue.parser: false` leave no template layer, so `stylistic: false` has no
  effect. `vue: false, vueTemplate: { stylistic: false }` does work because the
  option belongs to `vueTemplate`.

Both shortcut sets remain fully compatible with the existing `{ overrides }`
shape.

## Glob constants

| Constant          | Value                              | Meaning                                                                                     |
| ----------------- | ---------------------------------- | ------------------------------------------------------------------------------------------- |
| `GLOB_SOURCE`     | `["**/*.{js,cjs,mjs,jsx,ts,tsx}"]` | All source files. Append `GLOB_VUE` when customizing Vue sources.                           |
| `GLOB_TYPESCRIPT` | `["**/*.{ts,tsx}"]`                | TypeScript files; default for type-aware layers.                                            |
| `GLOB_JSX`        | `"**/*.jsx"`                       | JSX files; added to React's type-aware range.                                               |
| `GLOB_VUE`        | `"**/*.vue"`                       | Vue single-file components.                                                                 |
| `GLOB_EXCLUDE`    | Array of ignore globs              | Dependencies, build outputs, lockfiles, caches, editor directories, generated declarations. |

## React Compiler switch

The switch covers ten rules that exist in both `@eslint-react` and
`eslint-plugin-react-hooks`:

`error-boundaries`, `globals`, `immutability`, `purity`, `refs`,
`set-state-in-effect`, `set-state-in-render`, `static-components`,
`unsupported-syntax`, `use-memo`.

When enabled, the `@eslint-react` equivalents are set to `0` and the
`react-hooks` implementations are enabled at the level from the official
`recommended` preset. It also disables `react/no-unstable-context-value`.
`compiler: "latest"` adds the experimental `react-hooks/void-use-memo`.

`compiler: false` turns off the ten `react-hooks` compiler rules and leaves the
`@eslint-react` implementations in place. The official-only rules (`config`,
`gating`, `incompatible-library`, `preserve-manual-memoization`) remain from
`react-hooks` in all modes.

## Composer operations

The returned value is a `FlatConfigComposer` and inherits `Promise`. Useful
methods:

```ts
import { pawoverESLint } from "@pawover/kit-eslint-rules";

const config = pawoverESLint({ typescript: true })
  .append({ rules: { "no-console": "error" } })
  .prepend({ files: ["**/*.ts"], rules: { "no-console": "warn" } })
  .override("pawover/typescript/rules", {
    rules: { "typescript/consistent-type-definitions": ["error", "interface"] },
  })
  .renamePlugins({ typescript: "ts" });
```

`append` and `prepend` accept a config, an array, a composer, or a Promise of an
array. `override` targets a layer by its generated name. `renamePlugins` renames
matching plugin keys and rule prefixes across all configurations in the
composer.

## Common option mistakes

- JavaScript rules are not on by default; pass `javascript: true`. Use
  `javascript: { rules: false }` to keep the parser without rules, and
  `vue: { parser: false }` to remove `.vue` parsing entirely.
- `filesTypeAware` only accepts `string[]`; a single glob string is invalid.
- `parserOptions` is shallow-merged, so nested objects are replaced rather than
  deep-merged — except `extraFileExtensions`, which is de-duplicated and merged
  with the preset's required entries (`.vue` when `vue` is enabled) instead of
  being overwritten. Without `vue`, the user value is passed through unchanged.
  De-duplication uses strict string equality: `.Vue` and `.vue` are treated as
  distinct entries — normalize casing yourself before passing the array.
- `ignores` and `renamePlugins` are composer concerns, not factory options.
- `react.compiler` accepts `true`, `false`, `"recommended"`, or `"latest"`.
- The flat Vue naming fields `templateNaming` / `attributeNaming` /
  `eventNaming` are removed; use `naming.template` / `naming.attribute` /
  `naming.event` instead.
- Vue naming `"off"` and `vueTemplate.stylistic: false` only take effect when
  the template layer exists; both are overridable by `vue.overrides` (template
  keys) and `vueTemplate.overrides`.
- `vueTemplate.stylistic: false` covers only the 19 template `meta.type === "layout"`
  rules; put `stylistic` on `vueTemplate`, not on `vue`.
- A custom plugin layer must register the plugin before using its rules; the
  preset's setup layers only cover the preset's own plugins.
