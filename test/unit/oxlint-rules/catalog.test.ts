import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { importRules as importCoreRules } from "../../../packages/eslint-rules/src/core.import.ts";
import { javascriptRules as javascriptCoreRules } from "../../../packages/eslint-rules/src/core.javascript.ts";
import { reactRules as reactCoreRules } from "../../../packages/eslint-rules/src/core.react.ts";
import { reactHooksRules as reactHooksCoreRules } from "../../../packages/eslint-rules/src/core.reactHooks.ts";
import { typescriptRules as typescriptCoreRules } from "../../../packages/eslint-rules/src/core.typescript.ts";
import { vueRules as vueCoreRules } from "../../../packages/eslint-rules/src/core.vue.ts";
import type { EslintTables } from "../../../packages/oxlint-rules/scripts/ruleMappings.mts";
import { surveyEslintMapping } from "../../../packages/oxlint-rules/scripts/ruleMappings.mts";
import { loadEslintTables } from "../../../packages/oxlint-rules/scripts/generate-catalog.mts";
import {
  OXLINT_VERSION,
  ROW_COUNT,
  UNIQUE_RULES,
  oxlintRulesCatalog,
} from "../../../packages/oxlint-rules/src/catalog.ts";

interface OxlintRuleMetadata {
  scope: string;
  value: string;
  category: string;
  type_aware: boolean;
  default: boolean;
  docs_url: string;
}

const require = createRequire(import.meta.url);
const oxlintPackagePath = require.resolve("oxlint/package.json");
const oxlintVersion = (require(oxlintPackagePath) as { version: string }).version;
const oxlintBin = resolve(dirname(oxlintPackagePath), "bin/oxlint");
const upstreamResult = spawnSync(process.execPath, [oxlintBin, "--rules", "--format=json"], {
  encoding: "utf8",
  maxBuffer: 64 * 1024 * 1024,
});

if (upstreamResult.status !== 0) {
  throw new Error(`oxlint --rules 执行失败：${upstreamResult.stderr}`);
}

const upstreamRules = JSON.parse(upstreamResult.stdout) as OxlintRuleMetadata[];
const catalogById = new Map(oxlintRulesCatalog.map(entry => [entry.id, entry]));
const ESLINT_RULE_TABLES: EslintTables = {
  javascript: javascriptCoreRules,
  typescript: typescriptCoreRules,
  import: importCoreRules,
  vue: vueCoreRules,
  react: { ...reactCoreRules, ...reactHooksCoreRules },
};

const SCOPE_COUNTS: Record<string, number> = {
  eslint: 187,
  typescript: 113,
  unicorn: 138,
  react: 85,
  vitest: 79,
  jest: 66,
  vue: 46,
  jsx_a11y: 36,
  import: 33,
  oxc: 27,
  jsdoc: 24,
  nextjs: 21,
  promise: 16,
  node: 11,
  react_perf: 4,
};

const CROSS_GROUP_IDS: Record<string, [string, string]> = {
  "eslint/no-dupe-class-members": ["javascript", "typescript"],
  "eslint/no-unused-private-class-members": ["javascript", "typescript"],
  "eslint/no-unused-vars": ["javascript", "typescript"],
  "eslint/no-unused-expressions": ["javascript", "typescript"],
  "eslint/no-array-constructor": ["javascript", "typescript"],
  "eslint/no-redeclare": ["javascript", "typescript"],
  "eslint/no-use-before-define": ["javascript", "typescript"],
  "eslint/default-param-last": ["javascript", "typescript"],
  "eslint/no-empty-pattern": ["javascript", "vue"],
  "eslint/no-loss-of-precision": ["javascript", "vue"],
  "eslint/no-sparse-arrays": ["javascript", "vue"],
  "eslint/eqeqeq": ["javascript", "vue"],
  "eslint/no-implicit-coercion": ["javascript", "vue"],
};

const ENTRY_FIELDS = [
  "category",
  "defaultEnabled",
  "defaultLevel",
  "deprecated",
  "docsUrl",
  "eslint",
  "group",
  "id",
  "name",
  "plugin",
  "scope",
  "typeAware",
];

describe("oxlint rules catalog", () => {
  it("records the generated metadata and row counts", () => {
    expect(OXLINT_VERSION).toBe(oxlintVersion);
    expect(UNIQUE_RULES).toBe(886);
    expect(ROW_COUNT).toBe(899);
    expect(oxlintRulesCatalog).toHaveLength(ROW_COUNT);
    expect(catalogById.size).toBe(UNIQUE_RULES);
  });

  it("matches the upstream rule set one by one", () => {
    expect(new Set(catalogById.keys())).toEqual(new Set(upstreamRules.map(rule => `${rule.scope}/${rule.value}`)));

    for (const rule of upstreamRules) {
      const id = `${rule.scope}/${rule.value}`;
      const entry = catalogById.get(id);

      expect(entry, id).toBeDefined();
      expect(entry).toMatchObject({
        id,
        scope: rule.scope,
        name: rule.value,
        category: rule.category,
        typeAware: rule.type_aware,
        defaultEnabled: rule.default,
        defaultLevel: rule.default ? "warn" : null,
        deprecated: false,
        docsUrl: rule.docs_url,
        eslint: surveyEslintMapping(rule, ESLINT_RULE_TABLES),
      });
    }
  });

  it("keeps 15 scope counts, 111 default-enabled rules and 62 type-aware rules", () => {
    const entries = [...catalogById.values()];
    const scopeCounts = entries.reduce<Record<string, number>>((counts, entry) => {
      counts[entry.scope] = (counts[entry.scope] ?? 0) + 1;
      return counts;
    }, {});

    expect(scopeCounts).toEqual(SCOPE_COUNTS);
    expect(Object.keys(scopeCounts)).toHaveLength(15);
    expect(entries.filter(entry => entry.defaultEnabled)).toHaveLength(111);
    expect(entries.filter(entry => entry.typeAware)).toHaveLength(62);
  });

  it("uses group:id as the unique key and expands 13 cross-group rules to two identical rows", () => {
    const keys = oxlintRulesCatalog.map(entry => `${entry.group}:${entry.id}`);

    expect(new Set(keys).size).toBe(keys.length);

    for (const [id, groups] of Object.entries(CROSS_GROUP_IDS)) {
      const rows = oxlintRulesCatalog.filter(entry => entry.id === id);

      expect(rows.map(row => row.group).sort(), id).toEqual([...groups].sort());
      const [{ group: firstGroup, ...firstRest }, { group: secondGroup, ...secondRest }] = rows as [
        (typeof oxlintRulesCatalog)[number],
        (typeof oxlintRulesCatalog)[number],
      ];
      expect(firstGroup).not.toBe(secondGroup);
      expect(firstRest).toEqual(secondRest);
    }
  });

  it("emits every field on every entry and keeps deprecated false", () => {
    for (const entry of oxlintRulesCatalog) {
      expect(Object.keys(entry).sort()).toEqual(ENTRY_FIELDS);
      expect(entry.deprecated).toBe(false);
    }
  });
});

describe("catalog generator eslint tables", () => {
  it("loads each eslint core table through its named export", async () => {
    const tables = await loadEslintTables();

    for (const [group, table] of Object.entries(tables)) {
      expect(Object.keys(table).length, group).toBeGreaterThan(0);
    }
    expect(tables).toEqual(ESLINT_RULE_TABLES);
  });
});
