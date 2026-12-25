<div align="center">
  <img src="site/public/logo.svg" width="64" alt="pawover-kit logo">
  <h1>pawover-kit</h1>
  <p><a href="README.md">简体中文</a> | <b>English</b></p>

  [![npm version](https://img.shields.io/npm/v/@pawover/kit.svg)](https://www.npmjs.com/package/@pawover/kit)
  [![Node version](https://img.shields.io/badge/node-%3E%3D24.22.2-brightgreen.svg)](https://nodejs.org)
  [![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
  [![Docs](https://img.shields.io/badge/docs-pawover--kit--docs-3B82F6.svg)](https://pawover.github.io/pawover-kit/)
</div>

> An open-source TypeScript toolkit: type utilities, static utility classes, React / Alova hooks, ESLint / Oxlint rulesets, Vite plugins and Zod schemas, ready to use with complete type definitions.

pawover-kit is a pnpm monorepo made of 7 independently publishable packages. The root package `@pawover/kit` re-exports every subpackage, while each subpackage can also be installed and used on its own.

> 📚 **Documentation**: [https://pawover.github.io/pawover-kit/](https://pawover.github.io/pawover-kit/) — full API reference, guides and practical examples live on the docs site; this file keeps only the essentials.

## Features

- Dual ESM / CJS builds with full type declarations
- `exports` only points to `dist` outputs, resolvable by any toolchain (node / vite / vitest / webpack, etc.)

## Packages

| Package | Description | Latest version | Downloads |
| :-- | :-- | :-- | :-- |
| `@pawover/kit` | Umbrella root package re-exporting every subpackage | [![npm version](https://img.shields.io/npm/v/@pawover/kit.svg)](https://www.npmjs.com/package/@pawover/kit) | [![npm downloads](https://img.shields.io/npm/dm/@pawover/kit.svg)](https://www.npmjs.com/package/@pawover/kit) |
| `@pawover/kit-types` | Type-only utilities (no runtime code) | [![npm version](https://img.shields.io/npm/v/@pawover/kit-types.svg)](https://www.npmjs.com/package/@pawover/kit-types) | [![npm downloads](https://img.shields.io/npm/dm/@pawover/kit-types.svg)](https://www.npmjs.com/package/@pawover/kit-types) |
| `@pawover/kit-utils` | 15+ static utility classes | [![npm version](https://img.shields.io/npm/v/@pawover/kit-utils.svg)](https://www.npmjs.com/package/@pawover/kit-utils) | [![npm downloads](https://img.shields.io/npm/dm/@pawover/kit-utils.svg)](https://www.npmjs.com/package/@pawover/kit-utils) |
| `@pawover/kit-hooks` | React + Alova hooks | [![npm version](https://img.shields.io/npm/v/@pawover/kit-hooks.svg)](https://www.npmjs.com/package/@pawover/kit-hooks) | [![npm downloads](https://img.shields.io/npm/dm/@pawover/kit-hooks.svg)](https://www.npmjs.com/package/@pawover/kit-hooks) |
| `@pawover/kit-eslint-rules` | ESLint rulesets (flat config) | [![npm version](https://img.shields.io/npm/v/@pawover/kit-eslint-rules.svg)](https://www.npmjs.com/package/@pawover/kit-eslint-rules) | [![npm downloads](https://img.shields.io/npm/dm/@pawover/kit-eslint-rules.svg)](https://www.npmjs.com/package/@pawover/kit-eslint-rules) |
| `@pawover/kit-oxlint-rules` | Pure-native Oxlint preset (no ESLint JS plugins) | [![npm version](https://img.shields.io/npm/v/@pawover/kit-oxlint-rules.svg)](https://www.npmjs.com/package/@pawover/kit-oxlint-rules) | [![npm downloads](https://img.shields.io/npm/dm/@pawover/kit-oxlint-rules.svg)](https://www.npmjs.com/package/@pawover/kit-oxlint-rules) |
| `@pawover/kit-vite-plugins` | Vite plugins: layer order injection, asset type generation, Naive UI CSS layering | [![npm version](https://img.shields.io/npm/v/@pawover/kit-vite-plugins.svg)](https://www.npmjs.com/package/@pawover/kit-vite-plugins) | [![npm downloads](https://img.shields.io/npm/dm/@pawover/kit-vite-plugins.svg)](https://www.npmjs.com/package/@pawover/kit-vite-plugins) |
| `@pawover/kit-zod` | Zod v4 validators | [![npm version](https://img.shields.io/npm/v/@pawover/kit-zod.svg)](https://www.npmjs.com/package/@pawover/kit-zod) | [![npm downloads](https://img.shields.io/npm/dm/@pawover/kit-zod.svg)](https://www.npmjs.com/package/@pawover/kit-zod) |

<blockquote style="background: rgba(9, 105, 218, 0.05); border-left: 4px solid #0969da; border-radius: 6px; padding: 12px 16px;">
  <b>📝 Note</b>: The root export of <code>@pawover/kit-hooks</code> is empty. Always import from the <code>@pawover/kit/hooks/react</code>, <code>@pawover/kit/hooks/alova-react</code> (React), <code>@pawover/kit/hooks/alova-vue</code> (Vue), <code>@pawover/kit/hooks/alova-generation</code> (request generation primitives), or <code>@pawover/kit/hooks/alova-generation/vue</code> (Vue generation helper) subpaths.
</blockquote>

## Installation

Install the umbrella package:

```bash
pnpm add @pawover/kit
```

Or install individual subpackages:

```bash
pnpm add @pawover/kit-types
pnpm add @pawover/kit-utils
pnpm add @pawover/kit-hooks
pnpm add @pawover/kit-eslint-rules
pnpm add @pawover/kit-oxlint-rules
pnpm add @pawover/kit-vite-plugins
pnpm add @pawover/kit-zod
```

<blockquote style="background: rgba(191, 135, 16, 0.05); border-left: 4px solid #bf870f; border-radius: 6px; padding: 12px 16px;">
  <b>⚠️ Warning</b>: <code>alova</code>, <code>mathjs</code>, <code>react</code>, <code>vue</code>, <code>vite</code> and <code>zod</code> are optional peer dependencies: install them yourself when using the related features (for example <code>alova</code> and <code>react</code> are required for <code>@pawover/kit/hooks/alova-react</code>, and <code>alova</code> and <code>vue</code> for <code>@pawover/kit/hooks/alova-vue</code>; <code>@pawover/kit/hooks/alova-generation</code> needs neither).
</blockquote>

## Quick start

```ts
import { TypeUtil } from "@pawover/kit/utils";
import { useMount } from "@pawover/kit/hooks/react";
import { useAlovaRequest } from "@pawover/kit/hooks/alova-react";
import type { AnyObject } from "@pawover/kit/types";
import { pawoverESLint } from "@pawover/kit/eslint-rules";
import { generateOxlintConfig } from "@pawover/kit/oxlint-rules";
import { createPluginCssLayerOrder } from "@pawover/kit/vite-plugins";
import { installNaiveUiCssLayer } from "@pawover/kit/vite-plugins/naive-ui-css-layer";
import { id } from "@pawover/kit/zod";

// Type utilities
const obj: AnyObject = { a: 1, b: "2" };

// Static utility classes
TypeUtil.isString("hello"); // true

// React hooks
useMount(() => {
  console.log("mounted");
});

// ESLint flat config preset (self-contained)
export default pawoverESLint({ javascript: true, typescript: true });

// Oxlint pure-native preset (generates .oxlintrc.json with $schema)
generateOxlintConfig({ javascript: true, typescript: true });

// Vite plugins: inline the @layer statement into the HTML head
createPluginCssLayerOrder({ cssFile: "src/styles/index.css", requiredLayers: ["vendor", "utilities"] });

// Style layering runtime (browser side, imported from the subpath)
installNaiveUiCssLayer({ layerName: "vendor" });

// Zod schemas
id.parse("abc"); // "abc"
```

> Oxlint preset differences, the 14 group options and the off-on-close semantics are documented in [site/api/oxlint-rules.md](site/api/oxlint-rules.md); type-aware checks require `tsrs` or `oxlint-tsgolint`, see [type-aware backend notes](site/api/oxlint-rules.md).

## Requirements

- Node.js >= 24.22.2
- pnpm >= 11

## Development

```bash
git clone https://github.com/pawover/pawover-kit.git
cd pawover-kit
pnpm install
```

Common commands:

| Command | Description |
| :--- | :--- |
| `pnpm test` | Run all vitest suites (1340 tests / 43 files, node + jsdom environments) |
| `pnpm test:types` | Type-check the test files |
| `pnpm test:ci` | Full CI pipeline: type check → tests → build → smoke → pack check |
| `pnpm build` | Build every subpackage with turbo (tsdown emits ESM/CJS builds and type declarations) |
| `pnpm check` | Run types / eslint / format checks in parallel |
| `pnpm docs:dev` | Preview the docs site locally (VitePress, source in `site/`) |
| `pnpm docs:gen` | Regenerate API reference pages from source JSDoc (re-run after editing source comments) |

## Release

A **dual-channel release model** driven by Changesets v3 + GitHub Actions (full details in [.changeset/README.md](./.changeset/README.md)):

- **feature = alpha pre-release channel**: pushing to `feature` is fully automatic — CI guard (`verifyReleasePlan.ts`) → select-mode → version PR (`ci:version` first runs `alignBaseline` to align the main stable baseline and clean old pre archives) → version job merges once CI is green → dispatch triggers publish, releasing under the `alpha` dist-tag
- **main = stable channel**: after an alpha publish succeeds, CI runs `prepare-stable` to create/update the `release-main → main` stable PR (merges feature, resolves conflicts deterministically, removes `.changeset/pre/`, strips prerelease versions, re-computes and records the intent review ledger) and enables **auto-merge (merge commit)**; `refresh-stable-pr` refreshes that PR whenever main advances
- **The only manual step**: review and **Approve** the stable PR — GitHub auto-merge then lands it with a **merge commit** (never squash/rebase it manually), the main push publishes `latest` automatically, and the next alpha's `ci:version` aligns the baseline automatically (no manual sync-back)
- **Core design**: no automation ever bypasses the human gate; for a stable release the human only reviews and approves

Common commands:

| Action | Command |
| :--- | :--- |
| Write a changeset | `pnpm changeset` |
| Publish alpha (automatic) | `git push origin feature` |
| Publish stable (only manual step) | wait for alpha to publish → CI creates/refreshes the `release-main → main` PR → **review and Approve** (auto-merge lands with a merge commit) |
| Local debug of stable preparation | `pnpm release:merge` (dry-run by default; `--apply` pushes and creates/updates the PR) — not needed for normal releases |
| Sync non-release content to main | `pnpm sync:main` → manually merge the PR (version stays on main side, no publish) |
| Baseline sync | Automatic: `scripts/alignBaseline.ts` inside the next alpha's `ci:version` aligns to main's stable baseline and cleans old `.changeset/pre/` (no manual `syncBaseline.ts`) |
| Emergency manual release | `pnpm pre:enter-alpha && pnpm build && pnpm changeset publish` |

> Trusted Publishing / OIDC: no npm token is ever needed; branch protection, guard details and FAQ live in `.changeset/README.md`.

## Testing

- **Unit tests**: vitest with two projects (node environment for utils / zod / eslint-rules, jsdom environment for hooks)
- **Type tests**: type-level API tests ending with `.test.type.ts` under `test/types/`, fully checked by `test:types`
- **Smoke tests**: verify every dist entry is importable after the build

## Build pipeline

```text
tsdown (build:source) → metadata extraction (build:metadata) → turbo build
```

- **tsdown** produces the bundles and type declarations
- **syncEntry.ts** (root postbuild) reads the runtime exports of utils / hooks from dist and writes `entry/metadata.json` and `entry/hooks-metadata.json` (five keys `{alovaReact, alovaVue, alovaGeneration, alovaGenerationVue, react}`)
- In-repo tests (`test:types` / vitest) resolve the source directly via tsconfig `paths` and `resolve.alias` — no build needed before testing