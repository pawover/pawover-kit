import type { PawoverOxlintRuleConfig } from "../src/config.ts";

type EslintGroup = "javascript" | "typescript" | "import" | "vue" | "react";

export interface EslintMapping {
  group: EslintGroup;
  rule: string;
  value: PawoverOxlintRuleConfig;
}

export type EslintTables = Record<EslintGroup, Record<string, unknown>>;

export const REACT_ESLINT_KEYS: Readonly<Record<string, string>> = {
  "react/no-children-prop": "react/jsx-no-children-prop",
  "react/void-use-memo": "react-hooks/void-use-memo",
};

export function surveyEslintMapping (
  rule: { scope: string; value: string },
  tables: EslintTables,
): EslintMapping | null {
  const { scope, value: name } = rule;

  if (scope === "eslint" || scope === "oxc") {
    return lookupEslint("javascript", name, tables);
  }
  if (scope === "typescript") {
    return lookupEslint("typescript", `typescript/${name}`, tables) ?? lookupEslint("typescript", name, tables);
  }
  if (scope === "import") {
    return lookupEslint("import", `import/${name}`, tables);
  }
  if (scope === "vue") {
    return lookupEslint("vue", `vue/${name}`, tables);
  }
  if (scope === "react") {
    return lookupEslint("react", REACT_ESLINT_KEYS[`react/${name}`] ?? `react/${name}`, tables);
  }

  return null;
}

function lookupEslint (group: EslintGroup, key: string, tables: EslintTables): EslintMapping | null {
  const value = tables[group][key];

  if (value === undefined) {
    return null;
  }

  return { group, rule: key, value: value as PawoverOxlintRuleConfig };
}
