import { pawoverOxlint } from "@pawover/kit-oxlint-rules";
import type { PawoverOxlintOptions, PawoverOxlintRuleMap } from "@pawover/kit-oxlint-rules";
import { describe, expect, it } from "vitest";
import antfuCoreRules from "../../../packages/eslint-rules/src/core.antfu.ts";
import importCoreRules from "../../../packages/eslint-rules/src/core.imports.ts";
import importsSortCoreRules from "../../../packages/eslint-rules/src/core.importsSort.ts";
import javascriptCoreRules from "../../../packages/eslint-rules/src/core.javascript.ts";
import reactCoreRules from "../../../packages/eslint-rules/src/core.react.ts";
import reactHooksCoreRules from "../../../packages/eslint-rules/src/core.reactHooks.ts";
import stylisticCoreRules from "../../../packages/eslint-rules/src/core.stylistic.ts";
import typescriptCoreRules from "../../../packages/eslint-rules/src/core.typescript.ts";
import vueCoreRules from "../../../packages/eslint-rules/src/core.vue.ts";
import vueTemplateCoreRules from "../../../packages/eslint-rules/src/core.vueTemplate.ts";
import { oxlintRulesCatalog } from "../../../packages/oxlint-rules/src/catalog.ts";
import { importRules } from "../../../packages/oxlint-rules/src/core.imports.ts";
import { javascriptRules } from "../../../packages/oxlint-rules/src/core.javascript.ts";
import { reactRules } from "../../../packages/oxlint-rules/src/core.react.ts";
import { typescriptRules } from "../../../packages/oxlint-rules/src/core.typescript.ts";
import { vueRules } from "../../../packages/oxlint-rules/src/core.vue.ts";

type CatalogEntry = (typeof oxlintRulesCatalog)[number];
type Group = "javascript" | "typescript" | "import" | "vue" | "react";

const GROUPS: Group[] = ["javascript", "typescript", "import", "vue", "react"];

const OFF_COUNTS: Record<Group, number> = { javascript: 70, typescript: 73, import: 3, vue: 7, react: 2 };

const CORE_RULES: Record<Group, PawoverOxlintRuleMap> = {
  javascript: javascriptRules,
  typescript: typescriptRules,
  import: importRules,
  react: reactRules,
  vue: vueRules,
};

const ESLINT_RULE_TABLES: Record<Group, Record<string, unknown>> = {
  javascript: javascriptCoreRules,
  typescript: typescriptCoreRules,
  import: importCoreRules,
  vue: vueCoreRules,
  react: { ...reactCoreRules, ...reactHooksCoreRules },
};

// stylistic / antfu / importSort / vueTemplate 无 oxlint 原生对应，生成脚本不消费其关闭项。
const ESLINT_ONLY_TABLES: Record<"stylistic" | "antfu" | "importSort" | "vueTemplate", Record<string, unknown>> = {
  stylistic: stylisticCoreRules,
  antfu: antfuCoreRules,
  importSort: importsSortCoreRules,
  vueTemplate: vueTemplateCoreRules,
};

const REACT_ESLINT_KEYS: Record<string, string> = {
  "react/no-children-prop": "react/jsx-no-children-prop",
  "react/void-use-memo": "react-hooks/void-use-memo",
};

const CROSS_GROUP_IDS: Record<string, [Group, Group]> = {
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

const ALL_GROUPS_ON: PawoverOxlintOptions = { javascript: true, typescript: true, import: true, vue: true, react: true };

function catalogOffKeys (): string[] {
  return oxlintRulesCatalog
    .filter(entry => entry.eslint !== null && isOffSeverity(entry.eslint.value))
    .map(entry => `${entry.group}:${entry.id}`);
}

function coreKeys (): string[] {
  return Object.entries(CORE_RULES).flatMap(([group, rules]) => Object.keys(rules).map(id => `${group}:${id}`));
}

function rulesOf (options: PawoverOxlintOptions): PawoverOxlintRuleMap {
  return pawoverOxlint(options).rules ?? {};
}

function zeroKeys (options: PawoverOxlintOptions): string[] {
  return Object.entries(rulesOf(options)).filter(([, value]) => value === 0).map(([id]) => id);
}

function isOffSeverity (value: unknown): boolean {
  const severity = Array.isArray(value) ? value[0] : value;
  return severity === 0 || severity === "off";
}

function lookupEslint (group: Group, key: string): { group: Group; rule: string; value: unknown } | null {
  const value = ESLINT_RULE_TABLES[group][key];
  return value === undefined ? null : { group, rule: key, value };
}

function surveyEslint (id: string): { group: Group; rule: string; value: unknown } | null {
  const separator = id.indexOf("/");
  if (separator === -1) {
    return null;
  }
  const scope = id.slice(0, separator);
  const name = id.slice(separator + 1);

  if (scope === "eslint" || scope === "oxc") {
    return lookupEslint("javascript", name);
  }
  if (scope === "typescript") {
    return lookupEslint("typescript", `typescript/${name}`) ?? lookupEslint("typescript", name);
  }
  if (scope === "import") {
    return lookupEslint("import", `import/${name}`);
  }
  if (scope === "vue") {
    return lookupEslint("vue", `vue/${name}`);
  }
  if (scope === "react") {
    return lookupEslint("react", REACT_ESLINT_KEYS[`react/${name}`] ?? `react/${name}`);
  }
  return null;
}

function derivedOffKeys (): string[] {
  return oxlintRulesCatalog
    .filter((entry) => {
      const mapping = surveyEslint(entry.id);
      return mapping !== null && isOffSeverity(mapping.value);
    })
    .map(entry => `${entry.group}:${entry.id}`);
}

function coreOffKeys (): string[] {
  return GROUPS.flatMap(group =>
    Object.entries(CORE_RULES[group])
      .filter(([id, value]) => isOffSeverity(value) && isOffSeverity(surveyEslint(id)?.value))
      .map(([id]) => `${group}:${id}`));
}

describe("oxlint catalog guards", () => {
  it("writes every catalog off row as zero in the core tables", () => {
    const offKeys = catalogOffKeys();

    expect(offKeys).toHaveLength(155);
    for (const key of offKeys) {
      const separator = key.indexOf(":");
      const group = key.slice(0, separator) as Group;
      const id = key.slice(separator + 1);

      expect(CORE_RULES[group][id], key).toBe(0);
    }
  });

  it("derives the off set independently from the eslint rule tables", () => {
    const derived = derivedOffKeys().sort();
    const counts = derived.reduce<Record<string, number>>((result, key) => {
      const group = key.slice(0, key.indexOf(":"));
      result[group] = (result[group] ?? 0) + 1;
      return result;
    }, {});

    expect(derived).toEqual(catalogOffKeys().sort());
    expect(derived).toHaveLength(155);
    expect(counts).toEqual(OFF_COUNTS);
  });

  it("derives the same off set from the core tables", () => {
    expect(coreOffKeys().sort()).toEqual(catalogOffKeys().sort());
  });

  it("does not derive off rows from eslint-only tables", () => {
    const derived = new Set(derivedOffKeys());
    const eslintOnlyKeys = Object.entries(ESLINT_ONLY_TABLES).flatMap(([group, rules]) =>
      Object.keys(rules).map(rule => `${group}:${rule}`),
    );

    for (const key of eslintOnlyKeys) {
      expect(derived.has(key), key).toBe(false);
    }
  });

  it("maps the two react rules through cross-table eslint keys with off severity", () => {
    for (const [id, eslintKey] of Object.entries(REACT_ESLINT_KEYS)) {
      const entry = oxlintRulesCatalog.find(row => row.group === "react" && row.id === id);

      expect(entry?.eslint?.group).toBe("react");
      expect(entry?.eslint?.rule).toBe(eslintKey);
      expect(isOffSeverity(entry?.eslint?.value)).toBe(true);
      expect(isOffSeverity(ESLINT_RULE_TABLES.react[eslintKey])).toBe(true);
    }
  });

  it("keeps the per-group off counts at 70 / 73 / 3 / 7 / 2", () => {
    const counts = Object.fromEntries(
      GROUPS.map(group => [group, catalogOffKeys().filter(key => key.startsWith(`${group}:`)).length]),
    );

    expect(counts).toEqual(OFF_COUNTS);
  });

  it("matches the core tables to every catalog row of the five groups", () => {
    const catalogFiveGroups = oxlintRulesCatalog
      .filter(entry => GROUPS.includes(entry.group as Group))
      .map(entry => `${entry.group}:${entry.id}`)
      .sort();

    expect(coreKeys().sort()).toEqual(catalogFiveGroups);
    expect(coreKeys()).toHaveLength(504);
  });

  it("expands each cross-group rule to two identical rows without duplicate keys", () => {
    const keys = oxlintRulesCatalog.map(entry => `${entry.group}:${entry.id}`);

    expect(new Set(keys).size).toBe(keys.length);

    for (const [id, groups] of Object.entries(CROSS_GROUP_IDS)) {
      const rows = oxlintRulesCatalog.filter(entry => entry.id === id);

      expect(rows.map(row => row.group).sort(), id).toEqual([...groups].sort());
      const [{ group: firstGroup, ...firstRest }, { group: secondGroup, ...secondRest }] = rows as [CatalogEntry, CatalogEntry];
      expect(firstGroup).not.toBe(secondGroup);
      expect(firstRest).toEqual(secondRest);
    }
  });

  it("keeps the import and vue groups at their contract key and zero counts", () => {
    expect(Object.keys(rulesOf({ import: true }))).toHaveLength(247);
    expect(zeroKeys({ import: true })).toHaveLength(239);
    expect(Object.keys(rulesOf({ vue: true }))).toHaveLength(260);
    expect(zeroKeys({ vue: true })).toHaveLength(218);
  });

  it("writes all 155 derived off keys as 0 when the five groups are on", () => {
    const rules = rulesOf(ALL_GROUPS_ON);
    const offKeys = catalogOffKeys();

    expect(offKeys).toHaveLength(155);
    for (const key of offKeys) {
      const id = key.slice(key.indexOf(":") + 1);
      expect(rules[id], id).toBe(0);
    }
  });
});
