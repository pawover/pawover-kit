---
name: eslint-preset
description: >-
  Use when configuring ESLint flat config with @pawover/kit-eslint-rules,
  including enabling TypeScript, React, Vue, stylistic, antfu, import, or
  importSort groups; turning off a group's rules while keeping its parser
  (rules: false), controlling the Vue parser, overriding rules per group or per
  layer, handling React Compiler rules, and applying stylistic (quotes / semi)
  or vue (naming / templateNaming / attributeNaming / eventNaming) quick
  switches.
metadata:
  purpose: >-
    Configure ESLint flat config with the self-contained
    @pawover/kit-eslint-rules preset, including style quick switches and
    the documented precedence over explicit overrides.
  type: core
  library: "@pawover/kit-eslint-rules"
  library_version: "0.2.0-alpha.1"
sources:
  - src/index.ts
  - src/config.ts
  - src/globs.ts
  - src/globExclude.ts
  - src/reactCompiler.ts
  - src/core.javascript.ts
  - src/core.typescript.ts
  - src/core.stylistic.ts
  - src/core.react.ts
  - src/core.vue.ts
---

# Configure `@pawover/kit-eslint-rules`

The package is a self-contained ESLint flat config preset. Every upstream plugin
it uses is a dependency and is registered by the factory; do not install or
register the preset's plugins manually. It also depends on
`@pawover/kit-utils` (shared internal utilities, used at assembly time for
array de-duplication when merging parser options).

`pawoverESLint(options?, ...userConfigs)` is a named export; the package has no
default export. It returns an `eslint-flat-config-utils` `FlatConfigComposer`,
which extends `Promise` and can be exported directly from `eslint.config.js`.

## Setup

```ts
// eslint.config.js
import { pawoverESLint } from "@pawover/kit-eslint-rules";

export default pawoverESLint();
```

With no options, the preset returns the global ignore layer and the always-on
JavaScript parser layer. Every rule group — including `javascript` — is opt-in.
Pass `javascript: true` to add the JavaScript rule map; pass
`javascript: { parser: false }` to drop the parser layer entirely.

```ts
// eslint.config.js
import { pawoverESLint } from "@pawover/kit-eslint-rules";

const fullConfig = pawoverESLint({
  javascript: true,
  typescript: true,
  stylistic: true,
  antfu: true,
  import: true,
  importSort: true,
  react: true,
});
```

## Core patterns

### Enable the groups the project needs

| Option        | Enables                                       | Files                                                                                                                   |
| ------------- | --------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `javascript`  | JavaScript core rules (parser is on by default) | source files; `{ parser: false }` removes the parser layer                                                              |
| `typescript`  | TypeScript plugin, parser, and rules          | `**/*.{ts,tsx}`; adds `*.vue` when the Vue parser is enabled                                                            |
| `stylistic`   | Stylistic rules                               | source files                                                                                                            |
| `antfu`       | `eslint-plugin-antfu` rules                   | source files                                                                                                            |
| `import`      | `eslint-plugin-import-lite` rules             | source files                                                                                                            |
| `importSort`  | `eslint-plugin-simple-import-sort` rules      | source files                                                                                                            |
| `react`       | `@eslint-react` + `eslint-plugin-react-hooks` | source files; type-aware rules also cover `*.jsx`                                                                       |
| `vue`         | Vue parser, `vue/vue` processor, and script rules | `**/*.vue`; when `typescript` is also enabled, the TypeScript parser's `extraFileExtensions` additionally admits `.vue` |
| `vueTemplate` | Vue template rules                            | `**/*.vue`; follows `vue` by default (`vue: false, vueTemplate: true` is allowed)                                       |

`typescript` defaults the parser to `projectService: true`. Pass parser options
to match the project:

```ts
// eslint.config.js
import { pawoverESLint } from "@pawover/kit-eslint-rules";

const parserConfig = pawoverESLint({
  typescript: {
    parserOptions: { tsconfigRootDir: process.cwd() },
  },
});
```

The passed `parserOptions` are shallow-merged over the defaults; a same-named key
wins, with one exception: `extraFileExtensions` is de-duplicated and merged with
the preset's required entries (`.vue` when `vue` is enabled) instead of being
overwritten. When `vue` is not enabled, the user's `extraFileExtensions` is
passed through unchanged — the preset neither trims nor rewrites it.
Use `filesTypeAware` to narrow the type-aware file range; the default is
`GLOB_TYPESCRIPT` (`**/*.{ts,tsx}`).

### Turn off rules without removing parsers

Every group accepts `rules: false`. For ESLint that drops only the rules layer
(and the `typescript` / `react` type-aware layer); setup and parser layers stay.
For Vue, `vue: { rules: false }` keeps the parser/processor and the template
layer.

```ts
pawoverESLint({
  javascript: { rules: false }, // parser only
  typescript: { rules: false }, // plugin + parser only
  vue: { rules: false }, // parser + processor, template still follows vue
  vueTemplate: { rules: false },
});
```

`vue: { parser: false }` is stronger: `.vue` leaves `sourceFiles` and
`extraFileExtensions`, the parser/processor is not mounted, and neither script
nor template rules run even when `vueTemplate: true`.

### Override rules at the group level

Every group accepts `{ overrides }`. The override is merged into the preset's
rule map at generation time, so it inherits the group's file range and plugin
registration. This avoids the flat-config plugin-scope problem that occurs when
a later config layer uses a rule without registering its plugin.

```ts
// eslint.config.js
import { pawoverESLint } from "@pawover/kit-eslint-rules";

const overrideConfig = pawoverESLint({
  typescript: {
    overrides: {
      "typescript/consistent-type-definitions": ["error", "interface"],
    },
  },
  react: {
    overrides: {
      "react/no-implicit-key": "warn",
    },
  },
});
```

Type-aware rules use `overridesTypeAware`. They only apply inside
`filesTypeAware`; React's type-aware layer also includes `GLOB_JSX`:

```ts
import { GLOB_TYPESCRIPT, pawoverESLint } from "@pawover/kit-eslint-rules";

const typeAwareConfig = pawoverESLint({
  typescript: {
    filesTypeAware: GLOB_TYPESCRIPT,
    overridesTypeAware: {
      "typescript/no-unsafe-assignment": "warn",
    },
  },
});
```

### Use style quick switches

`stylistic` and `vue` accept ergonomic shortcut options that compile into rule
overrides at assembly time. They sit between the rule map defaults and
`overrides`:

```ts
import { pawoverESLint } from "@pawover/kit-eslint-rules";

const config = pawoverESLint({
  stylistic: { quotes: "single", semi: false },
  vue: { naming: "kebab-case" },
});
```

`stylistic.quotes` switches `stylistic/quotes` and `stylistic/jsx-quotes` in
tandem (`"single"` → `"prefer-single"`, `"double"` → `"prefer-double"`).
`stylistic.semi: false` additionally rewrites
`stylistic/member-delimiter-style` (multiline: `delimiter: "none"`,
`requireLast: false`; singleline: `delimiter: "comma"`). The two options are
independent and only affect rules they explicitly own — `semi-spacing`,
`semi-style`, `no-extra-semi`, `quote-props`, and `vue/html-quotes` are
left untouched, and `quotes` does not inject `allowTemplateLiterals`. HTML
attribute quotes stay at `double` regardless of the switch.

`vue.naming` sets `vue/component-name-in-template-casing`,
`vue/attribute-hyphenation`, and `vue/v-on-event-hyphenation` in one go.
Override any of them individually with `templateNaming`, `attributeNaming`, or
`eventNaming` — the per-item option wins over the group-wide `naming`.

Precedence (highest first): `overrides` > per-item shortcut > group shortcut >
rule map default. Both shortcut sets remain fully compatible with the existing
`{ overrides }` shape.

### Split Vue script and template rules

`vue` controls the script rules and mounts the `vue/vue` processor; `vueTemplate`
controls the template rule layer (`pawover/vue/template-rules`). When
`vueTemplate` is omitted it follows `vue`.

```ts
pawoverESLint({ vue: true }); // script + template
pawoverESLint({ vue: true, vueTemplate: false }); // script only
pawoverESLint({ vue: false, vueTemplate: true }); // template only
```

- `vue.overrides` is split by rule ownership: template rule keys route to the
  template layer and do nothing when `vueTemplate: false`.
- `vueTemplate.overrides` is not filtered; pass template rules only.
- `vue.parser` defaults to `true` and controls both `vue-eslint-parser` and the
  `vue/vue` processor. `vue: { parser: false }` removes `.vue` from the shared
  file ranges and disables script and template rules; `vue: false,
  vueTemplate: true` turns the parser back on for template-only checks.
- Extension Rules are measured at 34 script / 6 template; script-layer rules
  can still touch template expressions when `vueTemplate: false`.
- The `naming` shortcuts need the template layer; `vueTemplate: false` produces no
  naming overrides.

### Control React Compiler rules

When `react` is enabled, the preset switches ten overlapping rules from
`@eslint-react` to the official `eslint-plugin-react-hooks` implementations and
turns off the `@eslint-react` equivalents. This avoids duplicate diagnostics and
also disables `react/no-unstable-context-value` because React Compiler memoizes
context values.

```ts
// Default: official recommended Compiler rules
const recommendedConfig = pawoverESLint({ typescript: true, react: true });

// Keep the @eslint-react implementations instead
const legacyConfig = pawoverESLint({ typescript: true, react: { compiler: false } });

// Add the experimental void-use-memo rule
const latestConfig = pawoverESLint({ typescript: true, react: { compiler: "latest" } });
```

`react.overrides` is applied last, so it can override any switched rule. The
official-only `config`, `gating`, `incompatible-library`, and
`preserve-manual-memoization` rules are always provided by `react-hooks`.

Without `typescript`, the React group disables the type-aware rules and registers
a no-op plugin implementation. A later override that forces one of those rules
on will not throw "requires type information". With `typescript` enabled, the
type-aware rules apply to `filesTypeAware` plus `*.jsx`; the `.jsx` type
availability still depends on the project's `tsconfig` `include` / `allowJs`.

### Override a specific generated layer

Each layer has a unique name. Use the composer's `override(name, config)` to
target it precisely:

```ts
import { pawoverESLint } from "@pawover/kit-eslint-rules";

const layerConfig = pawoverESLint({ typescript: true }).override("pawover/typescript/rules", {
  rules: {
    "typescript/consistent-type-definitions": ["error", "interface"],
  },
});
```

Layer names are `pawover/<group>/<setup|parser|rules|type-aware>`; the Vue
template layer is `pawover/vue/template-rules`. Group names use kebab-case
(`importSort` → `import-sort`). The global ignore layer is `pawover/ignores`.
See [the options reference](references/options.md) for the complete layer list.

### Append or prepend your own config

The second and later arguments are appended as flat configs. They can be a
single object, an array, a composer, or a Promise of an array. You can also use
the composer methods directly.

```ts
import { pawoverESLint } from "@pawover/kit-eslint-rules";

const appendedConfig = pawoverESLint({ typescript: true }, { rules: { "no-console": "error" } });

// Equivalent composition style
const composerConfig = pawoverESLint({ typescript: true }).append({
  rules: { "no-console": "error" },
});
```

### Use the exported glob constants

`GLOB_SOURCE`, `GLOB_TYPESCRIPT`, `GLOB_JSX`, `GLOB_VUE`, and `GLOB_EXCLUDE` are
available for custom layers and overrides.

```ts
import { GLOB_JSX, GLOB_TYPESCRIPT, pawoverESLint } from "@pawover/kit-eslint-rules";

const globConfig = pawoverESLint({ typescript: true }).append({
  files: [...GLOB_TYPESCRIPT, GLOB_JSX],
  rules: {
    "no-console": "warn",
  },
});
```

`GLOB_EXCLUDE` already covers dependency directories, build outputs, lockfiles,
editor directories, caches, and generated declaration files. Extend ignores by
appending a layer or overriding `pawover/ignores`; the factory does not accept an
`ignores` option.

## Common mistakes

### Expecting JavaScript rules by default

`javascript` rules are opt-in. The parser layer exists without the option; pass
`javascript: true` to add the rule map, or `{ rules: false }` to keep only the
parser:

```ts
pawoverESLint(); // ignores + javascript parser
pawoverESLint({ javascript: true }); // rules enabled
pawoverESLint({ javascript: { rules: false } }); // parser only
```

### Passing `ignores` or `renamePlugins` to the factory

The factory does not accept these options. Append a config layer for ignores, or
use the composer's `.renamePlugins()`:

```ts no-check
pawoverESLint({ ignores: ["dist/**"] });
pawoverESLint({ renamePlugins: { typescript: "ts" } });
```

Use:

```ts
import { pawoverESLint } from "@pawover/kit-eslint-rules";

const customConfig = pawoverESLint({ typescript: true })
  .append({ ignores: ["dist/**"] })
  .renamePlugins({ typescript: "ts" });
```

### Installing the preset's plugins manually

The preset is self-contained. Installing `@eslint-react`, `typescript-eslint`,
`eslint-plugin-vue`, and the rest separately can produce a second copy or a
different version than the one the preset registers. Install only
`@pawover/kit-eslint-rules` (plus ESLint itself), then add custom plugins in your
own config layer when needed.

### Enabling React type-aware rules without TypeScript

The React group only enables type-aware rules when `typescript` is also enabled.
Without it, the preset registers no-op implementations so forced rules do not
throw. If the project needs those checks, enable `typescript` and ensure the
files are covered by the project's `tsconfig`.

### Assuming `.jsx` is type-aware in a TS project

React's type-aware range adds `*.jsx`, but TypeScript only has type information
for those files when the project's `tsconfig` includes them and `allowJs` allows
them. Files outside the project are reported as "not in the project".

## Completion

- The package exposes `pawoverESLint` as a named export; `eslint.config.js` re-exports it (there is no default export).
- Only the needed groups are enabled; `javascript` rules are opted into explicitly.
- Groups that must keep parsing but not lint use `rules: false`; `vue.parser: false` is only for removing Vue parsing entirely.
- Group overrides use `overrides` / `overridesTypeAware`, not a separate layer
  that lacks plugin registration.
- Layer overrides use the exact generated layer name.
- The project does not install the preset's upstream plugins separately.
- The config runs with the project's package manager and the ESLint version the
  preset supports.
