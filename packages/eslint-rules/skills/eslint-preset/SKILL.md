---
name: eslint-preset
description: >-
  Use when configuring ESLint flat config with @pawover/kit-eslint-rules,
  including enabling TypeScript, React, Vue, stylistic, antfu, import, or
  importSort groups; turning off a group's rules while keeping its parser
  (rules: false), controlling the Vue parser, overriding rules per group or per
  layer, handling React Compiler rules, applying stylistic (quotes / semi)
  quick switches, using the Vue naming switch as a string or
  { template, attribute, event } object (with "off"), and turning off the Vue
  template layout rules with vueTemplate.stylistic: false.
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
`vue/attribute-hyphenation`, and `vue/v-on-event-hyphenation`. Pass a string
(`"PascalCase" | "camelCase" | "kebab-case" | "off"`) to set all three slots to
the same value, or an object `{ template?, attribute?, event? }` to set slots
independently. Omitted object fields produce no override (the rule map default
stays — they do not mean `"off"`).

The legacy flat fields `templateNaming`, `attributeNaming`, and `eventNaming`
were removed. Migrate them to `naming.template`, `naming.attribute`, and
`naming.event`; when migrating a config that mixed the old string `naming` with
a flat field, expand the string into the other two object slots (omitted slots
fall back to rule map defaults).

The string form and all three object fields (`template`, `attribute`, `event`)
accept `"off"` (lowercase, case-sensitive): it compiles to rule severity `0`
with no options, overwriting the rule map default instead of omitting the key.
It disables only the matching template rule(s) — other Vue rules, the parser,
and the processor stay unchanged.

```ts
pawoverESLint({
  vue: {
    naming: { template: "off", attribute: "kebab-case", event: "off" },
  },
  // component-name-in-template-casing = 0, attribute-hyphenation = "always",
  // v-on-event-hyphenation = 0
});
```

Precedence (highest first): `vueTemplate.overrides` > `vue.overrides` (template
keys) > `naming` shortcut (string or object field) > rule map default. `"off"` is
a shortcut value, not a hard disable: `vue.overrides` (template keys) and
`vueTemplate.overrides` still win and can re-enable the rule. Both shortcut sets
remain fully compatible with the existing `{ overrides }` shape.

### Split Vue script and template rules

`vue` controls the script rules and mounts the `vue/vue` processor; `vueTemplate`
controls the template rule layer (`pawover/vue/template-rules`). When
`vueTemplate` is omitted it follows `vue`.

```ts
pawoverESLint({ vue: true }); // script + template
pawoverESLint({ vue: true, vueTemplate: false }); // script only
pawoverESLint({ vue: false, vueTemplate: true }); // template only
pawoverESLint({ vue: false, vueTemplate: { stylistic: false } }); // template only, layout rules off
```

`vueTemplate` accepts an object `{ rules?, overrides?, stylistic? }`.
`stylistic` defaults to `true`: omitting it or passing `true` adds no overrides.
`stylistic: false` sets the template layer's 19 `meta.type === "layout"` rules
(15 enabled + 4 already `0`) to severity `0` with no options, leaving naming
rules, `suggestion` rules, script-layer layout rules, and the top-level
`stylistic` group untouched.

```ts
pawoverESLint({
  vueTemplate: {
    stylistic: false,
    overrides: { "vue/singleline-html-element-content-newline": "warn" },
  },
  // the overridden rule is "warn"; the other 18 template layout rules are 0
});
```

- `vue.overrides` is split by rule ownership: template rule keys route to the
  template layer and do nothing when `vueTemplate: false`.
- `vueTemplate.overrides` is not filtered; pass template rules only. It wins
  over `vue.overrides` template keys, which win over `vueTemplate.stylistic`
  and `naming`.
- `vueTemplate.stylistic` belongs on `vueTemplate`; `vue: { stylistic: false }`
  is a type error. With `vueTemplate: false`, `vueTemplate: { rules: false }`,
  or `vue.parser: false` there is no template layer, so `stylistic: false` has
  no effect.
- `vue.parser` defaults to `true` and controls both `vue-eslint-parser` and the
  `vue/vue` processor. `vue: { parser: false }` removes `.vue` from the shared
  file ranges and disables script and template rules; `vue: false,
  vueTemplate: true` turns the parser back on for template-only checks.
- Extension Rules are measured at 34 script / 6 template; script-layer rules
  can still touch template expressions when `vueTemplate: false`.
- The `naming` shortcuts (string or object, including `"off"`) need the template
  layer: `vueTemplate: false` or `vueTemplate: { rules: false }` (and
  `vue.parser: false`) produce no naming overrides and `"off"` has no effect.
  `vue: { rules: false, naming: "off" }` only skips the script layer, so the
  template layer still exists and the three rules are `0`.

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

### Using the removed flat Vue naming fields

`templateNaming`, `attributeNaming`, and `eventNaming` are no longer accepted by
TypeScript and are ignored at runtime. Move them under `naming`, and expand the
old string form into the other slots when migrating mixed configs:

```ts
// Removed
pawoverESLint({ vue: { naming: "kebab-case", attributeNaming: "off" } });
// Migrated
pawoverESLint({
  vue: { naming: { template: "kebab-case", attribute: "off", event: "kebab-case" } },
});
```

### Expecting `vue.naming: "off"` to work without the template layer

`"off"` (string or object field) is compiled in the template layer only. With
`vueTemplate: false`, `vueTemplate: { rules: false }`, or `vue.parser: false` it
produces no override. It is also not a hard disable: template-key
`vue.overrides` and `vueTemplate.overrides` can re-enable the rule.

```ts
pawoverESLint({ vue: { naming: "off" }, vueTemplate: false }); // no naming rules to turn off
pawoverESLint({ vue: { naming: "off" } }); // template layer follows vue; all three rules are 0
```

### Expecting `vueTemplate.stylistic` to cover non-layout rules

`vueTemplate.stylistic: false` only turns off the 19 template `meta.type === "layout"`
rules. It does not disable naming rules, `suggestion` rules, the 28 script-layer
layout rules, or the top-level `stylistic` group. `vue: { stylistic: false }` is
not a valid option — put `stylistic` on `vueTemplate`.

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
