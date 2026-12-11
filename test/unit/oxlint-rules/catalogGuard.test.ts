import type { PawoverOxlintOptions, PawoverOxlintRuleMap } from "@pawover/kit-oxlint-rules";
import { pawoverOxlint } from "@pawover/kit-oxlint-rules";
import { describe, expect, it } from "vitest";
import { importRules as importCoreRules } from "../../../packages/eslint-rules/src/core.import.ts";
import { javascriptRules as javascriptCoreRules } from "../../../packages/eslint-rules/src/core.javascript.ts";
import { reactRules as reactCoreRules } from "../../../packages/eslint-rules/src/core.react.ts";
import { reactHooksRules as reactHooksCoreRules } from "../../../packages/eslint-rules/src/core.reactHooks.ts";
import { typescriptRules as typescriptCoreRules } from "../../../packages/eslint-rules/src/core.typescript.ts";
import { vueRules as vueCoreRules } from "../../../packages/eslint-rules/src/core.vue.ts";
import { assertNoDeprecatedRules } from "../../../packages/oxlint-rules/scripts/deprecatedGuard.mts";
import type { EslintMapping, EslintTables } from "../../../packages/oxlint-rules/scripts/ruleMappings.mts";
import { REACT_ESLINT_KEYS, surveyEslintMapping } from "../../../packages/oxlint-rules/scripts/ruleMappings.mts";
import { oxlintRulesCatalog } from "../../../packages/oxlint-rules/src/catalog.ts";
import { importRules } from "../../../packages/oxlint-rules/src/core.import.ts";
import { javascriptRules } from "../../../packages/oxlint-rules/src/core.javascript.ts";
import { reactRules } from "../../../packages/oxlint-rules/src/core.react.ts";
import { typescriptRules } from "../../../packages/oxlint-rules/src/core.typescript.ts";
import { vueRules } from "../../../packages/oxlint-rules/src/core.vue.ts";

type CatalogEntry = (typeof oxlintRulesCatalog)[number];
type Group = "javascript" | "typescript" | "import" | "vue" | "react";

const GROUPS: Group[] = ["javascript", "typescript", "import", "vue", "react"];

// 外部契约期望：关闭项在 5 个组的分组计数（合计 155 条），不从生成脚本的 SCOPE_COUNTS 派生。
const OFF_COUNTS: Record<Group, number> = { javascript: 70, typescript: 73, import: 3, vue: 7, react: 2 };

const CORE_RULES: Record<Group, PawoverOxlintRuleMap> = {
  javascript: javascriptRules,
  typescript: typescriptRules,
  import: importRules,
  react: reactRules,
  vue: vueRules,
};

const ESLINT_RULE_TABLES: EslintTables = {
  javascript: javascriptCoreRules,
  typescript: typescriptCoreRules,
  import: importCoreRules,
  vue: vueCoreRules,
  react: { ...reactCoreRules, ...reactHooksCoreRules },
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

function surveyEslint (id: string): EslintMapping | null {
  const separator = id.indexOf("/");
  if (separator === -1) {
    return null;
  }

  return surveyEslintMapping(
    { scope: id.slice(0, separator), value: id.slice(separator + 1) },
    ESLINT_RULE_TABLES,
  );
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

  it("matches every catalog eslint mapping to the eslint core tables", () => {
    for (const entry of oxlintRulesCatalog) {
      expect(entry.eslint, entry.id).toEqual(
        surveyEslintMapping({ scope: entry.scope, value: entry.name }, ESLINT_RULE_TABLES),
      );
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
    expect(zeroKeys({ import: true })).toHaveLength(236);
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

describe("upstream deprecated guard", () => {
  const deprecatedRule = { scope: "eslint", value: "no-debugger", deprecated: false };

  it("throws for a rule carrying the deprecated field", () => {
    expect(() => assertNoDeprecatedRules([deprecatedRule], "1.96.0")).toThrow(/oxlint 1\.96\.0/);
    expect(() => assertNoDeprecatedRules([deprecatedRule], "1.96.0")).toThrow(/eslint\/no-debugger/);
  });

  it("points at the current spec in the guard message", () => {
    expect(() => assertNoDeprecatedRules([deprecatedRule], "1.96.0")).toThrow(
      "oxlint 1.96.0 的 --rules 输出新增 deprecated 字段（eslint/no-debugger）；先更新 Spec #113 / T4 的 deprecated 口径再重新生成。",
    );
  });

  it("accepts rules without the deprecated field", () => {
    expect(() => assertNoDeprecatedRules([{ scope: "eslint", value: "no-debugger" }], "1.96.0")).not.toThrow();
  });
});
