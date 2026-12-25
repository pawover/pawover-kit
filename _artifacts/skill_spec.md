# @pawover/kit skill spec

`@pawover/kit` is a TypeScript utility monorepo. Five published packages cover
type utilities, static utilities, React/Alova hooks, an ESLint flat config
preset, and Zod schemas; the root package re-exports the core utilities. The
skills in this batch teach package selection, common API usage, and the
non-obvious failure modes that are not visible from the type signatures alone.

## Domains

| Domain     | Description                                                    | Skills                       |
| ---------- | -------------------------------------------------------------- | ---------------------------- |
| `overview` | Package selection, subpaths, optional peers                    | `kit`                        |
| `types`    | Type-level utilities and ambient entries                       | `types`                      |
| `utils`    | Static utility classes and domain helpers                      | `utils`                      |
| `hooks`    | React lifecycle/responsive/title hooks and Alova request hooks | `react-hooks`, `alova-hooks` |
| `eslint`   | Flat config preset, groups, overrides, compiler switch         | `eslint-preset`              |
| `zod`      | Prebuilt Zod v4 schemas                                        | `zod-schemas`                |

## Skill inventory

| Skill           | Type      | Package                     | What it covers                                                                                                                                                                                                       | Failure modes |
| --------------- | --------- | --------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------- |
| `kit`           | lifecycle | `@pawover/kit`              | Root vs subpackage imports, subpath map, optional peers, global type entries, ESM/CJS                                                                                                                                | 4             |
| `types`         | core      | `@pawover/kit-types`        | `AnyObject`, `PlainObject`, `TreeLike` with children shapes, `TreeChildrenShape`, `WithoutKey`, function types, `AdvancedRecord`, `ApiNameCheck`, React props, global entries                                                                | 4             |
| `utils`         | core      | `@pawover/kit-utils`        | `ArrayUtil`, `StringUtil`, `ObjectUtil`, `TreeUtil`, `TypeUtil`, `ValidateUtil`, specialized classes                                                                                                                 | 10            |
| `react-hooks`   | framework | `@pawover/kit-hooks`        | `useMount`, `useUnmount`, `useLatest`, `useResponsive`, `useTitle`                                                                                                                                                   | 4             |
| `alova-hooks`   | framework | `@pawover/kit-hooks`        | React `/alova-react` and Vue `/alova-vue` hooks, built-in request generations, explicit sharing, `track` / `ctx`, forked generation-aware pagination, `/alova-generation` primitives and the `/alova-generation/vue` helper, options timing, no `abortLast` | 9             |
| `eslint-preset` | core      | `@pawover/kit-eslint-rules` | Factory, group options, `rules: false` switches, Vue parser switch, group/layer overrides, React Compiler switch, globs, style quick switches (`resolveStylisticShortcuts` / `resolveVueNamingShortcuts` / `resolveVueTemplateStylisticShortcuts` / `mergeGroupOverrides` in `src/config.ts`): Vue `naming` string or `{ template, attribute, event }` object with `"off"` (flat fields removed), `vueTemplate.stylistic` 19 template layout rules | 9             |
| `zod-schemas`   | core      | `@pawover/kit-zod`          | Ids, scalar schemas, safe-int `int*` schemas, nullable variants, object records                                                                                                                                        | 4             |

## Failure mode inventory

| Skill           | Count | Highest-priority examples                                                                                                                                    |
| --------------- | ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `kit`           | 4     | Empty hooks root; root entry only re-exports utils; `MathUtil`/`ViteUtil` subpaths; missing peers                                                            |
| `types`         | 4     | Runtime import of a type-only package; `TreeLike` shape misuse (optional vs nullable); global entries imported instead of configured; callback ref with `PropsWithRef`         |
| `utils`         | 10    | `merge` matcher append assumption; rejected tree parent; `map` / `filter` result treated as a required tree; `find` mutation; `isChineseID` checksum assumption; `MathUtil` subpath; static class instantiation; `MathUtil.toBignumber` treated as strict  |
| `react-hooks`   | 4     | Async `useMount` cleanup; SSR `useResponsive`; `useLatest` re-render assumption; multiple `useTitle` instances                                               |
| `alova-hooks`   | 9     | Assuming default sharing; nesting inheriting a generation; calling `send` inside `track`; treating `ctx` as a transaction; expecting the raw `send` response or exposure callbacks; using `/alova-react` in Vue / Svelte / Solid; importing the internal middleware helper; passing `abortLast`; replacing Vue options per render |
| `eslint-preset` | 9     | JavaScript rules default off; `rules: false` does not remove parsers; factory `ignores`/`renamePlugins`; manual upstream plugins; React type-aware without TypeScript; quick switch precedence vs `overrides`; Vue naming `"off"` needs the template layer and is not a hard disable; removed flat Vue naming fields; `vueTemplate.stylistic: false` scope and template-layer boundary |
| `zod-schemas`   | 4     | `AllowEmpty` naming; `id` domain; `empty` meaning; safe-int bound (`int*`)                                                                                   |

## Tensions and cross-references

- **Aggregate vs standalone**: the aggregate package is convenient, but its
  root entry only exposes utils. Applications use root subpaths; libraries may
  depend on one standalone package.
- **Nullable vs empty-string**: `stringAllowEmpty` is about `null`/`undefined`;
  `stringEmpty` is the literal empty string.
- **Root vs package-owned skills**: `kit` is a repository-level discovery skill;
  every API skill lives beside its owning package so it ships with that package.

## Coverage and batch history

### 2026-11-06 — Initial batch (all published packages)

- Scope: all five published packages plus the root aggregate package. Seven
  skills authored, no planned or retired skills.
- Placement: `skills/kit` at the repository root; `packages/<pkg>/skills/<name>`
  for the five packages. `_artifacts/` remains the single shared planning
  record.
- Distribution: package-only (default). No Claude/Cursor plugin manifests or
  marketplace entries were selected. Consumers discover the skills through
  their installed packages.
- Language: activation descriptions and bodies are written in English so the
  guidance is usable by agents outside this Chinese-first repository; API names
  and source evidence remain unchanged.
- Dense API surfaces: `utils` uses three references instead of one large
  `SKILL.md`; `types` uses one reference for the ambient global entries;
  `eslint-preset` uses one reference for the full option and layer table.
- Version claims: root `1.3.0-alpha.1`; `types` `0.1.0`; `utils` `1.0.1`;
  `hooks` `0.1.1` (changeset target `0.2.0`); `eslint-rules` `0.2.0-alpha.1`; `zod` `0.0.4`.
- Source evidence: package source, package manifests, `entry/`, `site/guide/`,
  `site/examples/`, unit tests under `test/unit/`, and type tests under
  `test/types/`.
- Consequential decisions:
  - Split hooks into `react-hooks` and `alova-hooks` because they have different
    peers, APIs, and developer tasks. `alova-hooks` now has framework entries
    (`/alova-react` for React, `/alova-vue` for Vue 3), a framework-agnostic
    `/alova-generation` primitive entry, and a `/alova-generation/vue` helper
    entry; Svelte and Solid are not supported.
  - Keep one `utils` skill instead of one per class; the classes are commonly
    used together and share static-class and nullish conventions.
  - Document `onBeforeRequest` as the public hook option and the middleware
    helper as internal; the package entry does not export the helper.
  - Document pagination with `update({ page })` because there is no
    `onPageChange`; the hook is a generation-aware fork of Alova 3.5.5.
  - Treat `isChineseID` as a format/birthday check, not a checksum proof.
  - Document `useResponsive` as client-only because it reads `window.innerWidth`
    during render.
- Checks run during authoring:
  - `pnpm exec intent validate` — passed for all 7 skills after the final
    version-label correction.
  - `pnpm exec intent maintainer sync` — synchronized six package manifests and
    the skill tree.
  - `pnpm test` — 33 test files and 910 tests passed.
  - `pnpm test:types` — passed.
  - `pnpm check:types` — passed for the root project and all six package
    projects.
  - `pnpm test:ci` — passed end to end: type checks, 910 tests, build, smoke
    imports, global-type consumer checks, and pack checks. The packed tarballs
    include each package's `skills/` directory.
  - `pnpm check:format` — all JSON files unchanged.
  - `intent maintainer review --record` — initial eight items and the follow-up
    documentation corrections were recorded; `intent maintainer check` reports
    0 pending review items.
- Checks not yet run or not available:
  - No isolated fresh-consumer session was run. Consumer activation is therefore
    unverified; the structural validation and existing unit/type tests are the
    current evidence.

### 2026-11-23 — `CurrencyUtil` formatting helpers (T1 phase 1)

- Scope: `CurrencyUtil` gains `numberFormat`, `moneyFormat`, `resolveSymbol`,
  and `compactNumberFormat`; no other class or package changed.
- Guidance: `packages/utils/skills/utils/references/specialized.md` now covers
  the four methods, the `locale` / `emptyText` options (including
  `resolveSymbol(currency, locale?)` and the `CURRENCY_ENUM` / `en-US`
  fallback), the `Intl`-only
  dependency, `moneyFormat`'s `signPlacement` minus-sign behavior, and the
  `compactNumberFormat` naming caveat (fraction trimming, not compact notation).
  `_artifacts/domain_map.yaml` records the new coverage and two user-facing
  failure modes (locale does not localize the symbol; compact naming).
- Source evidence: `packages/utils/src/currency/currencyUtil.ts`,
  `packages/utils/src/currency/index.type.ts`,
  `test/unit/utils/currencyUtil.test.ts`,
  `test/types/utils/utilsApi.test.type.ts`.
- Maintainer decision: `MathUtil.round` is not part of this batch, so G11
  rounding stays with the CRM consumer and the skill documents no rounding
  helper.
- Version claims: root `1.4.0`; `utils` `1.1.0` (stable baseline restored before
  the `1.4.1-alpha.0` republish).
- Checks: unit and type tests plus `pnpm check:skills`; see the T1 phase 1
  delivery record for exact results.

### 2026-11-23 — `CurrencyUtil` phase 2 (integer, percent, trailing-zero, percent conversion)

- Scope: `CurrencyUtil.integerFormat` / `percentFormat` / `trailingZeroTrim`,
  `MathUtil.toPercent` / `fromPercent`, and `TypeUtil.isFiniteNumber`; the
  phase-1 formatters and `resolveSymbol(currency, locale?)` are unchanged.
  `trailingZeroTrim` was later folded into `numberFormat` in phase 3.
- Guidance: `references/specialized.md` documents the phase-2 helpers and the
  percent conversions (fixed precision, `0`–`20` clamp, nullish → `null`),
  `integerFormat`'s `Math.round` semantics with negative zero formatted as
  zero, and `percentFormat`'s locale-driven sign and spacing. `SKILL.md` adds
  `TypeUtil.isFiniteNumber` as the guard before numeric formatting or
  arithmetic.
- Source evidence: `packages/utils/src/currency/currencyUtil.ts`,
  `packages/utils/src/math/mathUtil.ts`,
  `packages/utils/src/type/typeUtil.ts`,
  `test/unit/utils/{currencyUtil,mathUtil,typeUtil}.test.ts`.
- Shared constant: `MAX_FRACTION_DIGITS` (`currencyUtil.ts`) and
  `MAX_PRECISION` (`mathUtil.ts`) both clamp to `20`; their comments
  cross-reference each other to prevent drift.
- Checks: `pnpm vitest run` on the three unit files — 324 passed; `pnpm
  check:skills` after recording.

### 2026-11-23 — `CurrencyUtil` phase 3 (merged helpers, `percentText`, `moneyFormat` signs)

- Scope: `compactNumberFormat` and `trailingZeroTrim` were folded into
  `numberFormat` fraction options and removed as separate entries; `percentText`
  added; `moneyFormat` gains `signDisplay` and `minusSign` (G9). Six public
  format entries remain: `numberFormat`, `moneyFormat`, `resolveSymbol`,
  `integerFormat`, `percentFormat`, `percentText`.
- Guidance: `references/specialized.md` lists the six entries, gives the
  `numberFormat` equivalents for compact and trailing-zero output,
  `percentText`'s positive-by-default and zero-sign behavior, and the
  signed-delta shape (`signDisplay: "always"`, `minusSign: "−"`,
  `signPlacement: "beforeSymbol"`, `spacing: "none"`).
- Source evidence: `packages/utils/src/currency/currencyUtil.ts`,
  `packages/utils/src/currency/index.type.ts`,
  `test/unit/utils/currencyUtil.test.ts`,
  `test/types/utils/utilsApi.test.type.ts`.
- Checks: `pnpm vitest run test/unit/utils/currencyUtil.test.ts — passed`;
  `pnpm check:skills` after recording.

### 2026-11-23 — utils fixes (scientific notation, percent grouping)

- Scope: `MathUtil.toBignumber` keeps scientific-notation values exact (numbers
  and numeric strings go straight to `bignumber`; dirty text such as
  `$1,234.56` still goes through `StringUtil.toNumber`), and `percentFormat` /
  `percentText` accept `useGrouping` (default `true`).
- Guidance: `references/specialized.md` documents both behaviors with examples
  (`toBignumber(math, "1e-7")` stays `1e-7`;
  `percentFormat(..., { useGrouping: false })` drops separators).
- Source evidence: `packages/utils/src/math/mathUtil.ts`,
  `packages/utils/src/currency/currencyUtil.ts`,
  `packages/utils/src/currency/index.type.ts`,
  `test/unit/utils/{mathUtil,currencyUtil}.test.ts`.
- Checks: `pnpm vitest run` on the two unit files — 131 passed;
  `pnpm check:skills` after recording.

### 2026-12-13 — `MathUtil.toBignumberOrNull` strict parsing

- Scope: `MathUtil.toBignumberOrNull(math, value)` added; `toBignumber`,
  `toDecimal`, and `toEvaluate` are unchanged, as is every existing caller.
- Guidance: `references/specialized.md` documents the strict variant: finite
  numbers and numeric strings that still match after trimming return a
  `BigNumber` (`0` / `"0"` / `"0.0"` / `"00"` / `"-0"` are real zeros), and
  everything else returns `null` (`null`, `undefined`, `""`, `" "`, `"false"`,
  `"NaN"`, `"Infinity"`, `NaN`, `±Infinity`, symbols, booleans, `BigNumber`
  instances, objects). Dirty text is never extracted, so `"$1,234.56"`,
  `"abc-123"`, `"1,2"`, and `"0x10"` return `null`. `domain_map.yaml` records
  the `toBignumber`-as-strict-parser mistake with both patterns.
- Source evidence: `packages/utils/src/math/mathUtil.ts`,
  `test/unit/utils/mathUtil.test.ts`,
  `docs/adr/0014-strict-bignumber-parse-dual-track.md`.
- Failure mode counts for `utils` reconciled with `domain_map.yaml` (10 active
  entries); `skill_tree.yaml` needs no change because the skill's sources,
  references, description, and purpose are unaffected.
- Checks: `pnpm exec vitest run test/unit/utils/mathUtil.test.ts` — 40 passed;
  `pnpm check:types` passed; read-only ESLint clean; two mutations
  (`Number.isFinite` removed, string branch routed through `StringUtil.toNumber`)
  each turned their cases red and green again on revert; `pnpm check:skills`
  after recording.

### Existing executable evidence

The skills reuse the repository's existing tests rather than duplicating them:

| Skill           | Existing evidence                                                                                                    |
| --------------- | -------------------------------------------------------------------------------------------------------------------- |
| `kit`           | `test/integration/exports/rootExports.test.ts`                                                                       |
| `types`         | `test/types/types/typesApi.test.type.ts`, `test/types/types/globalTypes.test.type.ts`, `test/scripts/globalTypes.ts` |
| `utils`         | `test/unit/utils/*.test.ts`, `test/types/utils/utilsApi.test.type.ts`                                                |
| `react-hooks`   | `test/unit/hooks/react/*.test.tsx`, `test/types/hooks/hooksReactApi.test.type.ts`                                    |
| `alova-hooks`   | `test/unit/hooks/alova-react/*.test.ts(x)`, `test/unit/hooks/alova-vue/*.test.ts`, `test/unit/hooks/generation/*.test.ts`, `test/unit/hooks/pagination/*.test.ts` |
| `eslint-preset` | `test/unit/eslint-rules/eslintRules.test.ts`, `test/types/eslint-rules/eslintRulesApi.test.type.ts`                  |
| `zod-schemas`   | `test/unit/zod/*.test.ts`, `test/types/zod/zodApi.test.type.ts`                                                      |

## Remaining work

- Fresh-consumer discovery and task execution remain unverified. If a disposable
  consumer project is available, install a packed package and run the
  representative tasks from `SKILL.md`.
- Consider dedicated reference files for the complete `I18nUtil` locale tables
  and `MimeUtil` MIME map only if consumers need to browse them; they are
  intentionally left as source pointers to avoid duplicating generated data.
- Consider repository distribution (Claude/Cursor plugin or GitHub installer)
  only if the maintainer wants pre-install discovery; the current batch is
  package-only.

### 2026-11-25 — `NumberUtil.clamp`, `ArrayUtil.uniqueBy`, `TreeUtil` prune / orphan

- Scope: `NumberUtil.clamp(value, [lower, upper])` bounds to a closed interval,
  validates its arguments like `within` (finite value, tuple of two finite
  numbers), and throws on reversed bounds; `ArrayUtil.uniqueBy(list, keyFn)`
  keeps the first item per key (`readonly` input, element-typed result, original
  input index); `TreeUtil.find` / `TreeUtil.forEach` accept `prune(row, meta)` to
  skip a subtree while still visiting the node, and it must be pure;
  `TreeUtil.rowsToTree` accepts `orphan` (`"promote"` default, `"drop"` discards
  missing-parent rows with their subtrees); `TreeUtil.treeToRows` options exclude
  `prune`, which is also ignored at runtime.
- Guidance: `references/specialized.md` holds the quick-reference table;
  `references/array-object-string.md` adds `uniqueBy` to the selection table;
  `references/tree.md` covers `prune`, `orphan`, and the `treeToRows` option
  set; `SKILL.md` mentions all three in its core patterns. Neither `orphan` mode
  emits a parent cycle.
- Source evidence: `packages/utils/src/number/numberUtil.ts`,
  `packages/utils/src/array/arrayUtil.ts`,
  `packages/utils/src/tree/{treeUtil,find,forEach,index.type}.ts`,
  `test/unit/utils/{numberUtil,arrayUtil,treeUtil}.test.ts`,
  `test/types/utils/utilsApi.test.type.ts`.
- Checks: `pnpm test:types`, `pnpm check:types:packages`, `pnpm test`,
  `pnpm test:coverage` after implementation; `pnpm check:skills` after recording.

### 2026-11-25 — `rowsToTree` `rootParentId`

- Scope: `TreeUtil.rowsToTree` accepts `rootParentId` (a `PropertyKey`); a row
  whose `parentId` equals the sentinel (for example `"0"` or `0`) is a root,
  including in `orphan: "drop"` mode, and stays a root even when a row has that
  id. Omitting it adds no extra root marker: nullish and self-referencing parents
  are roots, and `orphan: "promote"` also promotes rows whose parent is missing.
  `treeToRows` copies `parentId` as-is, and the traversal methods never read it.
- Guidance: `references/tree.md` documents the sentinel root marker and the
  traversal independence; `SKILL.md` and `references/specialized.md` carry short
  mentions.
- Source evidence: `packages/utils/src/tree/{treeUtil,index.type}.ts`,
  `test/unit/utils/treeUtil.test.ts`, `test/types/utils/utilsApi.test.type.ts`.
- Checks: `pnpm test:types`, `pnpm check:types:packages`, `pnpm test`,
  `pnpm test:coverage`; `pnpm check:skills` after recording.

### 2026-11-25 — `pick` predicate overloads, readonly tree inputs, symbol notes

- Scope: `ArrayUtil.pick` accepts a type-predicate `filter`, returning `S[]`
  or narrowing the `mapper` input to `S`; `TreeUtil.forEach` / `find` /
  `filter` / `map` accept `readonly` node arrays; the docs warn that AUD / CAD /
  SGD / NZD share `$` in their own locales and that `clamp` is always closed
  while `within` takes `includeLeft` / `includeRight`.
- Guidance: `references/array-object-string.md` (pick row and predicate example),
  `references/tree.md` (readonly input), `references/specialized.md` (currency
  symbol note, clamp row), plus JSDoc on `resolveSymbol` / `moneyFormat` /
  `clamp`.
- Source evidence: `packages/utils/src/array/arrayUtil.ts`,
  `packages/utils/src/tree/treeUtil.ts`,
  `packages/utils/src/currency/currencyUtil.ts`,
  `packages/utils/src/number/numberUtil.ts`,
  `test/types/utils/utilsApi.test.type.ts`.
- Checks: `pnpm test:types`, `pnpm check:types:packages`, `pnpm test`,
  `pnpm test:coverage`; `pnpm check:skills` after recording.

### 2026-11-25 — `resolveSymbol` object-only options

- Scope: `CurrencyUtil.resolveSymbol(currency, options?)` accepts only the object
  form `{ locale }`; the positional `locale` was removed as a breaking change
  and a runtime guard now rejects the legacy positional shapes (`string`,
  `string[]`, `Intl.Locale`) with a migration hint. The symbol lookup behavior is
  unchanged, and `moneyFormat`'s `locale` still affects number grouping only
  while its symbol comes from `currency` (`CURRENCY_ENUM` locale) or an explicit
  `symbol`.
- Guidance: `references/specialized.md` shows the object form, states that
  distinguishing AUD/CAD/SGD/NZD requires an explicit `symbol` for
  `moneyFormat`, and keeps `resolveSymbol` out of the `emptyText` formatter list;
  JSDoc documents the single object signature.
- Source evidence: `packages/utils/src/currency/{currencyUtil,index.type}.ts`,
  `test/unit/utils/currencyUtil.test.ts`,
  `test/types/utils/utilsApi.test.type.ts`.
- Checks: `pnpm test:types`, `pnpm check:types:packages`, `pnpm test`;
  `pnpm check:skills` after recording.

### 2026-12-03 — zod safe-integer and record guidance

- Scope: `zod-schemas` guidance and the `@pawover/kit-zod` package description
  only. The `z.int()` source change, tests, and `site/api/zod` pages belong to
  the preceding source ticket and are the reviewed evidence, not this batch's
  edits.
- Guidance: `SKILL.md` now labels the integer family as safe integers
  (`|n| ≤ 2^53−1`), documents record key and object-type behavior (symbol keys
  kept, numeric keys read back as strings, arrays / `Date` / `Map` / class
  instances rejected), and states that `z.infer` is the output type while
  `z.ZodInt` still infers `number`. `library_version` moved from `0.0.4` to
  `0.1.0` after re-verification against the package version.
- Package metadata: the description now lists id, string, number, integer,
  bigint, boolean, symbol, propertyKey, record, and nullable variants. The
  intent-managed frontmatter fields and `skill_tree.yaml` are untouched.
- Source evidence: `packages/zod/src/{index,server,type}.ts`,
  `test/unit/zod/{numberSchema,otherSchema}.test.ts`,
  `test/types/zod/zodApi.test.type.ts`; Spec #64 / ticket #66.
- Checks: `pnpm exec intent validate`, `pnpm check:skills`; the zod entry is
  recorded with 0 pending, unrelated pending items are reported separately.

### 2026-12-03 — `int*` rename follow-up (ticket #68)

- Scope: documentation and metadata only. The six `integer*` exports were
  renamed to `int*` by ticket #67 with no aliases kept; source, tests, and
  `site/api/zod` pages are the reviewed evidence, not this batch's edits.
- Guidance: `SKILL.md` tables, imports, `.parse` examples, the `z.infer`
  paragraph, and prose references now use `int` / `intAllowEmpty` /
  `intPositive` / `intPositiveAllowEmpty` / `intNegative` /
  `intNegativeAllowEmpty`. English prose uses of "integer(s)" as a common noun
  are kept. `@pawover/kit-zod` description lists `int` instead of `integer`.
- Records: the `zod-schemas` inventory and failure-mode rows above use the new
  names; the earlier batch note is preserved as history. The review report is
  regenerated and recorded after the rename so `SKILL.md`, the three zod source
  files, the renamed `site/api/zod` pages, and both changesets have 0 pending.
- Checks: `pnpm exec intent validate`, `pnpm check:changesets`,
  `pnpm check:skills`; unrelated pending items are reported separately.

### 2026-12-09 — Alova hooks request generations (Spec #129, ticket #135)

- Scope: documentation, skill, changeset, and intent records only. The
  generation primitives, React/Vue hooks, forked pagination, and the new entries
  were delivered by tickets #130–#134 and are the reviewed source evidence.
- Guidance: `packages/hooks/skills/alova-hooks/SKILL.md` was rewritten around the
  built-in request generation: `/alova` is React-only, `/alova-vue` is Vue 3,
  `/generation` and `/generation/vue` hold the primitives; hooks are independent
  by default and share only an explicitly passed `generation`, with no nesting
  inheritance; `send()` returns `GenerationResult`; late responses skip state and
  callbacks; `track` / `ctx.set` / `ctx.commit` are write gates, not
  transactions; pagination is a generation-aware fork of Alova 3.5.5 with a
  documented upgrade diff; the not-covered list names automatic sharing,
  business error classification, prompts, snapshots, SSR, Vue 2 / Nuxt, and
  network cancellation.
- Review follow-up (D2 / D3 / D6): the skill now states React reads options
  through `useLatest` while Vue reads them once at setup (pagination included)
  with stable callbacks, documents the accepted decision to keep two runtimes
  sharing only the generation runner, records that `abortLast` is removed from
  the watcher / pagination public types and no longer aborts at runtime, and
  corrects the five-key `hooks-metadata` shape plus the React JSDoc examples.
- Records: `packages/hooks/CONTEXT.md` gained the generation glossary, and
  `packages/hooks/docs/adr/0001-alova-hooks-generation.md` records the decisions.
  `skills/kit/SKILL.md` and the README / AGENTS / site entry lists carry the four
  entries and the React/Vue split. The changeset is `@pawover/kit-hooks` minor.
- Version claims: `hooks` `0.1.1` before the changeset; target `0.2.0`. Root and
  other packages unchanged.
- Checks: `pnpm check:changesets`; `pnpm exec intent maintainer review --json`
  and `check` after recording; see the ticket delivery record for exact output.

### 2026-12-10 — Entry layout: alova-react / alova-vue / alova-generation (Spec #137, ticket #141)

- Scope: documentation, skills, site, ADR, changeset, and intent records only.
  The directory migration, four entries, five-key metadata, JSDoc rewrite, and
  generic fixes were delivered by tickets #138–#140 and are the reviewed source
  evidence.
- Entry naming (supersedes ADR-0001's entry section, recorded in
  `packages/hooks/docs/adr/0002-entry-layout-shared-alova.md`):
  `/alova` → `/alova-react`, `/alova-vue` unchanged, `/generation` →
  `/alova-generation`, `/generation/vue` → `/alova-generation/vue`. The old
  three entries are removed with no aliases. `alova-vue` no longer exports
  `useRequestGeneration`; the helper lives only in `alova-generation/vue`, and
  `alova-generation` does not import `vue`.
- Guidance: `packages/hooks/skills/alova-hooks/SKILL.md` and
  `skills/kit/SKILL.md` list the four entries, peer split (`alova-generation`
  needs neither `react` nor `vue`), and the migration path. `packages/hooks/
  CONTEXT.md` gained entry-layout and migration terms. README / README.en /
  AGENTS / `docs/agents/architecture.md` / `docs/agents/project-facts.md` and
  the site guides, examples, and API pages use the new paths; `site/api/hooks/
  alova/` was regenerated as `site/api/hooks/alova-react/` via `pnpm docs:gen`.
- Records: `entry/hooks-metadata.json` five keys
  `{alovaReact, alovaVue, alovaGeneration, alovaGenerationVue, react}`.
  Changeset `.changeset/hooks-entry-layout.md` is `@pawover/kit-hooks` minor
  (target `0.3.0-alpha.0`) and does not reference the root package.
- Version claims: `hooks` `0.2.0-alpha.0`; target `0.3.0-alpha.0`.
- Checks: `pnpm check:changesets`, `pnpm exec intent validate`, and
  `pnpm exec intent maintainer review` / `check`; old live entry references are
  cleared in the docs, skills, and site (historical ADR text and archived
  `.changeset/pre/` excluded).

### 2026-12-12 — `TreeLike` children shape parameter and optional tree results

- Scope: `TreeLike` collapses to a single type with a third `Shape` parameter
  (`"required"` default, `"optional"`, `"nullable"`). `TreeLikeOptionalChildren`
  is removed with no alias and `TreeLikeNullableChildren` is not added;
  `TreeChildrenShape` and `WithoutKey` are new public names (the latter also in
  the global entry). `TreeUtil.map` / `filter` return
  `TreeLike<..., "optional">`; runtime writes stay unchanged.
- Guidance: `packages/types/skills/types/SKILL.md` and
  `references/global-entries.md` document the three shapes and the 16 base
  global types; `packages/utils/skills/utils/SKILL.md` and
  `references/tree.md` state that `map` / `filter` results carry an optional
  children key and must be guarded. `site/api/types.md`, `site/examples/tree.md`,
  `site/guide/faq.md`, and `AGENTS.md` are updated. `domain_map.yaml` gains the
  tree-shape and optional-result failure modes, and `packages/types/CONTEXT.md`
  records the children-shape term.
- Decisions: `nullable` means `T[] | null` only (`undefined` belongs to
  `optional`); `WithoutKey` distributes over unions and does not guarantee
  removal on index-signature types; the shape parameter owns the children key
  when `T` declares its own.
- Source evidence: `packages/types/src/{base.ts,global.d.ts}`,
  `packages/utils/src/tree/{treeUtil,map,filter}.ts`,
  `test/types/types/{typesApi,globalTypes}.test.type.ts`,
  `test/types/utils/utilsApi.test.type.ts`, `test/unit/utils/treeUtil.test.ts`,
  `test/scripts/globalTypes.ts`.
- Checks: `pnpm test:types`, `pnpm check:types`, `pnpm check:types:packages`,
  targeted `vitest` run for `treeUtil`, and `pnpm check:skills` after recording.

### 2026-12-14 — `RequiredNullable` shallow required-nullable mapping

- Scope: `RequiredNullable<T>` is added to `packages/types/src/base.ts` and
  projected in `src/global.d.ts`: keys lose the optional modifier, values drop
  `undefined` while keeping `null` (opposite of `NonNullable`), unions
  distribute per member, `readonly` and index signatures are preserved, and the
  mapping stays shallow. No recursive variant and no readonly switch.
- Guidance: `packages/types/skills/types/SKILL.md` and
  `references/global-entries.md` list 17 base types including
  `RequiredNullable`; `site/api/types.md` reports 20 exports / 17 global types
  with a new table row; `AGENTS.md` package inventory includes the name.
- Decisions: `RequiredNullable` is chosen over `StripUndefined` and
  `ToRequiredNullable` because it names both axes (required keys, nullable
  values); no standalone ADR because the JSDoc first line and examples cover
  the `NonNullable` confusion.
- Source evidence: `packages/types/src/base.ts`,
  `packages/types/src/global.d.ts`,
  `test/types/types/typesApi.test.type.ts`, `test/scripts/globalTypes.ts`.
- Checks: `pnpm test:types`, `pnpm check:types`, `pnpm build`,
  `pnpm test:global-types`; three mutations (`NonNullable`, missing undefined
  strip, one-level recursion) each turned their assertions red and green on
  revert; `pnpm check:skills` after recording.

### 2026-12-15 — `useAlovaPagination` same-batch send coalescing (T4)

- Scope: `createPaginationCore.ts` merges `delay <= 0` sends in one synchronous
  batch into a single microtask send that reads the final `page` / `pageSize`;
  `onDispose` clears the pending microtask. Same-batch `page` + `pageSize`
  updates (including `update`) now send once with final values in Vue and
  React; the `debounce > 0` timer path, array index mapping, and
  `generation.invalidate()` semantics are unchanged.
- Guidance: `packages/hooks/skills/alova-hooks/SKILL.md` (Pagination section)
  documents coalescing, the mixed-array reverse-order double-send boundary, and
  single positive `debounce: N` as the order-independent single-send option;
  `site/api/hooks.md`, `site/examples/alova-request.md`, `packages/hooks/CONTEXT.md`,
  and `NOTICE.md` state the same; both `useAlovaPagination` JSDoc entries are
  regenerated into `site/api/hooks/**`.
- Decisions: no auto-reset of `page` on `pageSize` change; mixed delay arrays
  (`[0, 1]`) are not coalesced in reverse order; `generation.invalidate()` still
  does not cancel the network request.
- Source evidence: `packages/hooks/src/alova/pagination/createPaginationCore.ts`,
  `packages/hooks/src/alova-vue/useAlovaPagination.ts`,
  `packages/hooks/src/alova-react/useAlovaPagination.ts`,
  `test/unit/hooks/pagination/paginationCore.test.ts`,
  `test/unit/hooks/alova-vue/useAlovaPagination.test.ts`,
  `test/unit/hooks/alova-react/useAlovaPagination.test.tsx`.
- Checks: `pnpm test` (62 files / 1620 tests), `pnpm test:types`,
  `pnpm check:types`, `pnpm build`; two mutations (removing the merge, removing
  the dispose cleanup) turned 8 / 2 tests red and green on revert;
  `pnpm check:skills` after recording.

### 2026-12-18 — `TypeUtil` guard parameters accept `unknown`

- Scope: `TypeUtil.isFiniteNumber` widens its parameter from
  `number | null | undefined` to `unknown` and `TypeUtil.isEnumeration` widens
  its parameter from `PlainObject` to `unknown` to match the sibling guards.
  `isFiniteNumber` keeps the `value is number` predicate and `isEnumeration`
  narrows locally with `const record = enumeration as PlainObject`; both runtime
  checks are unchanged.
- Guidance: `packages/utils/skills/utils/SKILL.md` states that
  `isFiniteNumber` accepts `unknown` values and rejects non-number inputs
  (strings, objects) in addition to `null` / `undefined` / `NaN` / `±Infinity`,
  and that `isEnumeration` accepts `unknown` and returns `[false, false]` for
  `null`, `undefined`, primitives, and arrays.
- Decisions: parameter widening is a type-contract fix only; no runtime
  behavior change, so `domain_map.yaml` needs no new failure mode and
  `skill_tree.yaml` stays accurate.
- Source evidence: `packages/utils/src/type/typeUtil.ts`,
  `test/types/utils/utilsApi.test.type.ts`, `test/unit/utils/typeUtil.test.ts`.
- Checks: `pnpm test`, `pnpm test:types`, `pnpm check:types`, `pnpm build`;
  mutations (`value is number` → `boolean`, dropping the `enumeration === null`
  guard) turned the type tests / unit tests red and green on revert;
  `pnpm check:skills` after recording.

### 2026-12-24 — Vue naming shortcut `"off"` (T1, Spec `.scratch/eslint-vue-naming-off/spec.md`)

- Scope: `PawoverESLintVueNamingCasing` gains `"off"` (type alias, same
  four option fields, no new exports); `resolveVueNamingShortcuts` emits rule
  severity `0` with no options for `"off"` and keeps hyphenation mapping only
  for the three style values. Default assembly (`vue: true` and omitted
  shortcuts) is unchanged.
- Guidance: `packages/eslint-rules/skills/eslint-preset/SKILL.md` covers the
  `"off"` value, `0` compilation, precedence, non-hard-disable behavior, and
  template-layer boundary; `references/options.md` updates the option shapes,
  layer table, Vue quick-switch section, and common option mistakes.
  `domain_map.yaml` adds the new coverage items and a failure mode for
  expecting `"off"` without the template layer or as a hard disable.
- Source evidence: `packages/eslint-rules/src/config.ts`,
  `test/unit/eslint-rules/eslintRules.test.ts`,
  `test/types/eslint-rules/eslintRulesApi.test.type.ts`,
  `.changeset/eslint-rules-vue-naming-off.md`.
- Checks: `pnpm exec vitest run test/unit/eslint-rules/eslintRules.test.ts`,
  `pnpm test:types`, `pnpm check:types`, `pnpm check:types:packages`,
  `pnpm check:changesets`, read-only ESLint on the changed files, and
  `pnpm check:skills` after recording; mutation check on the `"off"` branch.

### 2026-12-24 — Vue naming B1 object + `vueTemplate.stylistic` (裁定 0002, T1 rework)

- Scope: `PawoverESLintVueOptions.naming` becomes
  `PawoverESLintVueNamingCasing | PawoverESLintVueNamingOptions`
  (`{ template?, attribute?, event? }`); the old flat fields `templateNaming` /
  `attributeNaming` / `eventNaming` are removed with no alias. String `naming`
  sets all three slots, object fields are independent, omitted fields produce
  no override, and `"off"` still compiles to rule severity `0` with no options.
  `PawoverESLintVueTemplateOptions` is a new exported interface extending the
  override options with `stylistic?: boolean` (default `true`); `false` compiles
  the 19 template-layer `meta.type === "layout"` rules to `0` (15 enabled + 4
  already `0`), overridable via `vueTemplate.overrides` or `vue.overrides`
  template keys. Both new types are exported from `src/index.ts`.
- Guidance: `packages/eslint-rules/skills/eslint-preset/SKILL.md` and
  `references/options.md` document the string/object naming API, migration
  from the removed flat fields, `"off"` semantics, precedence, `vueTemplate`
  options and `stylistic` scope/boundaries. `domain_map.yaml` updates the
  eslint-preset coverage/tasks and adds two failure modes (removed flat fields;
  `vueTemplate.stylistic` scope/boundary), bringing the count to 9.
- Source evidence: `packages/eslint-rules/src/config.ts`,
  `packages/eslint-rules/src/index.ts`,
  `test/unit/eslint-rules/eslintRules.test.ts`,
  `test/types/eslint-rules/eslintRulesApi.test.type.ts`,
  `.changeset/eslint-rules-vue-naming-off.md`.
- Checks: `pnpm exec vitest run test/unit/eslint-rules/eslintRules.test.ts`,
  `pnpm test:types`, `pnpm check:types`, `pnpm check:types:packages`,
  `pnpm check:changesets`, read-only ESLint on the changed files, and
  `pnpm check:skills` after recording.
