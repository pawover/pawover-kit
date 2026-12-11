import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { oxlintRulesCatalog } from "../../../packages/oxlint-rules/src/catalog.ts";
import type { PawoverOxlintRuleConfig, PawoverOxlintRuleMap } from "../../../packages/oxlint-rules/src/config.ts";
import { importRules } from "../../../packages/oxlint-rules/src/core.import.ts";
import { javascriptRules } from "../../../packages/oxlint-rules/src/core.javascript.ts";
import { jestRules } from "../../../packages/oxlint-rules/src/core.jest.ts";
import { jsdocRules } from "../../../packages/oxlint-rules/src/core.jsdoc.ts";
import { jsxA11yRules } from "../../../packages/oxlint-rules/src/core.jsxA11y.ts";
import { nextjsRules } from "../../../packages/oxlint-rules/src/core.nextjs.ts";
import { nodeRules } from "../../../packages/oxlint-rules/src/core.node.ts";
import { promiseRules } from "../../../packages/oxlint-rules/src/core.promise.ts";
import { reactRules } from "../../../packages/oxlint-rules/src/core.react.ts";
import { reactPerfRules } from "../../../packages/oxlint-rules/src/core.reactPerf.ts";
import { typescriptRules } from "../../../packages/oxlint-rules/src/core.typescript.ts";
import { unicornRules } from "../../../packages/oxlint-rules/src/core.unicorn.ts";
import { vitestRules } from "../../../packages/oxlint-rules/src/core.vitest.ts";
import { vueRules } from "../../../packages/oxlint-rules/src/core.vue.ts";
import type { PawoverOxlintRuleGroup, PawoverOxlintRuleTable } from "../../../packages/oxlint-rules/src/ruleTable.ts";
import {
    allRuleTables,
    diffRuleTables,
    groupRuleTables,
    summarizeRuleTables,
} from "../../../packages/oxlint-rules/src/ruleTable.ts";

interface GroupFixture {
  group: PawoverOxlintRuleGroup;
  catalogGroup: string;
  file: string;
  rules: PawoverOxlintRuleMap;
  rows: number;
  effective: number;
  zero: number;
}

const GROUPS: GroupFixture[] = [
  { group: "javascript", catalogGroup: "javascript", file: "core.javascript.ts", rules: javascriptRules, rows: 214, effective: 131, zero: 83 },
  { group: "typescript", catalogGroup: "typescript", file: "core.typescript.ts", rules: typescriptRules, rows: 121, effective: 44, zero: 77 },
  { group: "import", catalogGroup: "import", file: "core.import.ts", rules: importRules, rows: 33, effective: 11, zero: 22 },
  { group: "react", catalogGroup: "react", file: "core.react.ts", rules: reactRules, rows: 85, effective: 45, zero: 40 },
  { group: "vue", catalogGroup: "vue", file: "core.vue.ts", rules: vueRules, rows: 51, effective: 42, zero: 9 },
  { group: "jest", catalogGroup: "jest", file: "core.jest.ts", rules: jestRules, rows: 66, effective: 12, zero: 54 },
  { group: "vitest", catalogGroup: "vitest", file: "core.vitest.ts", rules: vitestRules, rows: 79, effective: 17, zero: 62 },
  { group: "unicorn", catalogGroup: "unicorn", file: "core.unicorn.ts", rules: unicornRules, rows: 138, effective: 13, zero: 125 },
  { group: "jsxA11y", catalogGroup: "jsx-a11y", file: "core.jsxA11y.ts", rules: jsxA11yRules, rows: 36, effective: 35, zero: 1 },
  { group: "jsdoc", catalogGroup: "jsdoc", file: "core.jsdoc.ts", rules: jsdocRules, rows: 24, effective: 9, zero: 15 },
  { group: "nextjs", catalogGroup: "nextjs", file: "core.nextjs.ts", rules: nextjsRules, rows: 21, effective: 21, zero: 0 },
  { group: "node", catalogGroup: "node", file: "core.node.ts", rules: nodeRules, rows: 11, effective: 0, zero: 11 },
  { group: "promise", catalogGroup: "promise", file: "core.promise.ts", rules: promiseRules, rows: 16, effective: 3, zero: 13 },
  { group: "reactPerf", catalogGroup: "react-perf", file: "core.reactPerf.ts", rules: reactPerfRules, rows: 4, effective: 0, zero: 4 },
];

const RULE_GROUP_BY_CATALOG: Record<string, PawoverOxlintRuleGroup> = Object.fromEntries(
  GROUPS.map(({ group, catalogGroup }) => [catalogGroup, group]),
);

const CROSS_GROUP_IDS: Record<string, [PawoverOxlintRuleGroup, PawoverOxlintRuleGroup]> = {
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

const DOCS_BY_KEY = new Map(oxlintRulesCatalog.map(entry => [`${entry.group}:${entry.id}`, entry.docsUrl.replace(/\.html$/, "")]));

const CATEGORY_ORDER = ["correctness", "suspicious", "perf", "pedantic", "restriction", "style", "nursery"];

const PRESET_VALUES: Record<string, PawoverOxlintRuleConfig> = {
  "javascript:eslint/accessor-pairs": [2,{"setWithoutGet":true,"getWithoutSet":false}],
  "javascript:eslint/array-callback-return": 2,
  "javascript:eslint/constructor-super": 2,
  "javascript:eslint/curly": 2,
  "javascript:eslint/default-case": 2,
  "javascript:eslint/default-param-last": 2,
  "javascript:eslint/eqeqeq": 2,
  "javascript:eslint/for-direction": 2,
  "javascript:eslint/func-name-matching": 2,
  "javascript:eslint/func-names": 1,
  "javascript:eslint/getter-return": 2,
  "javascript:eslint/grouped-accessor-pairs": [2,"getBeforeSet"],
  "javascript:eslint/guard-for-in": 2,
  "javascript:eslint/max-depth": [2,5],
  "javascript:eslint/new-cap": [2,{"capIsNew":false}],
  "javascript:eslint/no-array-constructor": 2,
  "javascript:eslint/no-async-promise-executor": 2,
  "javascript:eslint/no-caller": 2,
  "javascript:eslint/no-case-declarations": 2,
  "javascript:eslint/no-class-assign": 2,
  "javascript:eslint/no-compare-neg-zero": 2,
  "javascript:eslint/no-cond-assign": 2,
  "javascript:eslint/no-const-assign": 2,
  "javascript:eslint/no-constant-binary-expression": 2,
  "javascript:eslint/no-constant-condition": 2,
  "javascript:eslint/no-constructor-return": 2,
  "javascript:eslint/no-control-regex": 2,
  "javascript:eslint/no-debugger": 2,
  "javascript:eslint/no-delete-var": 2,
  "javascript:eslint/no-div-regex": 2,
  "javascript:eslint/no-dupe-class-members": 2,
  "javascript:eslint/no-dupe-else-if": 2,
  "javascript:eslint/no-dupe-keys": 2,
  "javascript:eslint/no-duplicate-case": 2,
  "javascript:eslint/no-duplicate-imports": 2,
  "javascript:eslint/no-empty": [2,{"allowEmptyCatch":true}],
  "javascript:eslint/no-empty-character-class": 2,
  "javascript:eslint/no-empty-pattern": 2,
  "javascript:eslint/no-empty-static-block": 2,
  "javascript:eslint/no-eq-null": 2,
  "javascript:eslint/no-eval": 2,
  "javascript:eslint/no-ex-assign": 2,
  "javascript:eslint/no-extend-native": 2,
  "javascript:eslint/no-extra-bind": 2,
  "javascript:eslint/no-extra-boolean-cast": 2,
  "javascript:eslint/no-func-assign": 2,
  "javascript:eslint/no-global-assign": 2,
  "javascript:eslint/no-implicit-coercion": [2,{"allow":["!!"]}],
  "javascript:eslint/no-implied-eval": 2,
  "javascript:eslint/no-import-assign": 2,
  "javascript:eslint/no-inner-declarations": 2,
  "javascript:eslint/no-invalid-regexp": 2,
  "javascript:eslint/no-irregular-whitespace": [2,{"skipStrings":true,"skipComments":false,"skipRegExps":true,"skipTemplates":true,"skipJSXText":true}],
  "javascript:eslint/no-iterator": 2,
  "javascript:eslint/no-label-var": 2,
  "javascript:eslint/no-labels": 2,
  "javascript:eslint/no-lone-blocks": 2,
  "javascript:eslint/no-loss-of-precision": 2,
  "javascript:eslint/no-misleading-character-class": 2,
  "javascript:eslint/no-multi-str": 2,
  "javascript:eslint/no-new": 2,
  "javascript:eslint/no-new-func": 2,
  "javascript:eslint/no-new-native-nonconstructor": 2,
  "javascript:eslint/no-new-wrappers": 2,
  "javascript:eslint/no-nonoctal-decimal-escape": 2,
  "javascript:eslint/no-obj-calls": 2,
  "javascript:eslint/no-object-constructor": 2,
  "javascript:eslint/no-param-reassign": 2,
  "javascript:eslint/no-promise-executor-return": [2,{"allowVoid":true}],
  "javascript:eslint/no-proto": 2,
  "javascript:eslint/no-prototype-builtins": 2,
  "javascript:eslint/no-redeclare": 2,
  "javascript:eslint/no-regex-spaces": 2,
  "javascript:eslint/no-return-assign": [2,"always"],
  "javascript:eslint/no-self-assign": 2,
  "javascript:eslint/no-self-compare": 2,
  "javascript:eslint/no-sequences": 2,
  "javascript:eslint/no-setter-return": 2,
  "javascript:eslint/no-shadow-restricted-names": 2,
  "javascript:eslint/no-sparse-arrays": 2,
  "javascript:eslint/no-template-curly-in-string": 2,
  "javascript:eslint/no-this-before-super": 2,
  "javascript:eslint/no-unassigned-vars": 2,
  "javascript:eslint/no-unexpected-multiline": 2,
  "javascript:eslint/no-unmodified-loop-condition": 2,
  "javascript:eslint/no-unneeded-ternary": 2,
  "javascript:eslint/no-unreachable": 2,
  "javascript:eslint/no-unreachable-loop": 2,
  "javascript:eslint/no-unsafe-finally": 2,
  "javascript:eslint/no-unsafe-negation": 2,
  "javascript:eslint/no-unsafe-optional-chaining": 2,
  "javascript:eslint/no-unused-expressions": [1,{"ignoreDirectives":true,"allowShortCircuit":true}],
  "javascript:eslint/no-unused-labels": 1,
  "javascript:eslint/no-unused-private-class-members": 1,
  "javascript:eslint/no-unused-vars": [1,{"vars":"local","args":"none","caughtErrors":"none","varsIgnorePattern":"^_","destructuredArrayIgnorePattern":"^_"}],
  "javascript:eslint/no-use-before-define": [2,{"functions":false,"classes":false,"variables":false,"allowNamedExports":false}],
  "javascript:eslint/no-useless-backreference": 2,
  "javascript:eslint/no-useless-call": 2,
  "javascript:eslint/no-useless-catch": 2,
  "javascript:eslint/no-useless-computed-key": 2,
  "javascript:eslint/no-useless-escape": 2,
  "javascript:eslint/no-useless-rename": 2,
  "javascript:eslint/no-useless-return": 2,
  "javascript:eslint/no-var": 2,
  "javascript:eslint/no-with": 2,
  "javascript:eslint/one-var": [2,"never"],
  "javascript:eslint/prefer-arrow-callback": 2,
  "javascript:eslint/prefer-const": 2,
  "javascript:eslint/prefer-numeric-literals": 2,
  "javascript:eslint/prefer-object-spread": 2,
  "javascript:eslint/preserve-caught-error": 1,
  "javascript:eslint/radix": 2,
  "javascript:eslint/require-yield": 2,
  "javascript:eslint/symbol-description": 2,
  "javascript:eslint/use-isnan": 2,
  "javascript:eslint/valid-typeof": 2,
  "javascript:eslint/yoda": [2,"never",{"onlyEquality":true}],
  "typescript:eslint/default-param-last": 2,
  "typescript:eslint/no-array-constructor": 2,
  "typescript:eslint/no-dupe-class-members": 2,
  "typescript:eslint/no-redeclare": 2,
  "typescript:eslint/no-unused-expressions": [1,{"ignoreDirectives":true,"allowShortCircuit":true}],
  "typescript:eslint/no-unused-private-class-members": 1,
  "typescript:eslint/no-unused-vars": [1,{"vars":"local","args":"none","caughtErrors":"none","varsIgnorePattern":"^_","destructuredArrayIgnorePattern":"^_"}],
  "typescript:eslint/no-use-before-define": [2,{"functions":false,"classes":false,"variables":false,"allowNamedExports":false}],
  "typescript:typescript/adjacent-overload-signatures": 2,
  "typescript:typescript/array-type": 2,
  "typescript:typescript/class-literal-property-style": [2,"fields"],
  "typescript:typescript/consistent-type-assertions": 2,
  "typescript:typescript/consistent-type-definitions": [2,"interface"],
  "typescript:typescript/consistent-type-exports": 2,
  "typescript:typescript/consistent-type-imports": [2,{"fixStyle":"inline-type-imports"}],
  "typescript:typescript/method-signature-style": 2,
  "typescript:typescript/no-array-delete": 2,
  "typescript:typescript/no-confusing-void-expression": [2,{"ignoreArrowShorthand":true,"ignoreVoidOperator":false}],
  "typescript:typescript/no-duplicate-enum-values": 2,
  "typescript:typescript/no-empty-object-type": [2,{"allowInterfaces":"with-single-extends"}],
  "typescript:typescript/no-explicit-any": [2,{"fixToUnknown":true,"ignoreRestArgs":true}],
  "typescript:typescript/no-implied-eval": 2,
  "typescript:typescript/no-import-type-side-effects": 2,
  "typescript:typescript/no-inferrable-types": [2,{"ignoreParameters":true,"ignoreProperties":true}],
  "typescript:typescript/no-invalid-void-type": 2,
  "typescript:typescript/no-misused-promises": [2,{"checksVoidReturn":false}],
  "typescript:typescript/no-misused-spread": 2,
  "typescript:typescript/no-namespace": [2,{"allowDeclarations":true,"allowDefinitionFiles":true}],
  "typescript:typescript/no-non-null-asserted-nullish-coalescing": 2,
  "typescript:typescript/no-non-null-asserted-optional-chain": 2,
  "typescript:typescript/no-require-imports": 2,
  "typescript:typescript/no-this-alias": [2,{"allowDestructuring":true}],
  "typescript:typescript/no-unnecessary-template-expression": 2,
  "typescript:typescript/no-unnecessary-type-constraint": 2,
  "typescript:typescript/no-unsafe-enum-assignment": 2,
  "typescript:typescript/no-unsafe-function-type": 2,
  "typescript:typescript/no-unsafe-unary-minus": 2,
  "typescript:typescript/no-wrapper-object-types": 2,
  "typescript:typescript/only-throw-error": [2,{"allow":[{"from":"package","package":"@tanstack/router-core","name":"Redirect"}]}],
  "typescript:typescript/prefer-find": 2,
  "typescript:typescript/prefer-function-type": 2,
  "typescript:typescript/prefer-namespace-keyword": 2,
  "typescript:typescript/related-getter-setter-pairs": 2,
  "typescript:typescript/triple-slash-reference": [2,{"path":"never","types":"always","lib":"always"}],
  "import:import/consistent-type-specifier-style": [2,"prefer-top-level"],
  "import:import/first": 2,
  "import:import/newline-after-import": [2,{"count":1}],
  "import:import/no-duplicates": 2,
  "import:import/no-mutable-exports": 2,
  "import:import/no-named-default": 2,
  "react:react/button-has-type": 1,
  "react:react/error-boundaries": 2,
  "react:react/exhaustive-deps": 1,
  "react:react/globals": 2,
  "react:react/iframe-missing-sandbox": 1,
  "react:react/immutability": 2,
  "react:react/incompatible-library": 1,
  "react:react/jsx-curly-brace-presence": 0,
  "react:react/jsx-key": 2,
  "react:react/jsx-no-comment-textnodes": 1,
  "react:react/jsx-no-script-url": 1,
  "react:react/jsx-no-target-blank": 1,
  "react:react/jsx-no-useless-fragment": 2,
  "react:react/jsx-pascal-case": [2,{"allowNamespace":true,"allowAllCaps":true}],
  "react:react/no-array-index-key": 1,
  "react:react/no-clone-element": 1,
  "react:react/no-danger": 1,
  "react:react/no-danger-with-children": 2,
  "react:react/no-did-mount-set-state": 2,
  "react:react/no-did-update-set-state": 2,
  "react:react/no-direct-mutation-state": 2,
  "react:react/no-find-dom-node": 2,
  "react:react/no-namespace": 2,
  "react:react/no-object-type-as-default-prop": 2,
  "react:react/no-render-return-value": 2,
  "react:react/no-unknown-property": 2,
  "react:react/no-will-update-set-state": 2,
  "react:react/preserve-manual-memoization": 2,
  "react:react/purity": 2,
  "react:react/refs": 2,
  "react:react/rules-of-hooks": 2,
  "react:react/set-state-in-effect": 2,
  "react:react/set-state-in-render": 2,
  "react:react/static-components": 2,
  "react:react/style-prop-object": 2,
  "react:react/unsupported-syntax": 1,
  "react:react/use-memo": 2,
  "react:react/void-dom-elements-no-children": 2,
  "vue:eslint/eqeqeq": 2,
  "vue:eslint/no-empty-pattern": 2,
  "vue:eslint/no-implicit-coercion": [2,{"allow":["!!"]}],
  "vue:eslint/no-loss-of-precision": 2,
  "vue:eslint/no-sparse-arrays": 2,
  "vue:vue/component-definition-name-casing": 2,
  "vue:vue/no-arrow-functions-in-watch": 2,
  "vue:vue/no-async-in-computed-properties": 2,
  "vue:vue/no-computed-properties-in-data": 2,
  "vue:vue/no-deprecated-data-object-declaration": 2,
  "vue:vue/no-deprecated-delete-set": 2,
  "vue:vue/no-deprecated-destroyed-lifecycle": 2,
  "vue:vue/no-deprecated-events-api": 2,
  "vue:vue/no-deprecated-model-definition": 2,
  "vue:vue/no-deprecated-props-default-this": 2,
  "vue:vue/no-deprecated-vue-config-keycodes": 2,
  "vue:vue/no-dupe-keys": 2,
  "vue:vue/no-export-in-script-setup": 2,
  "vue:vue/no-expose-after-await": 2,
  "vue:vue/no-lifecycle-after-await": 2,
  "vue:vue/no-multiple-slot-args": 2,
  "vue:vue/no-required-prop-with-default": 2,
  "vue:vue/no-reserved-component-names": 2,
  "vue:vue/no-reserved-keys": 2,
  "vue:vue/no-reserved-props": 2,
  "vue:vue/no-shared-component-data": 2,
  "vue:vue/no-side-effects-in-computed-properties": 2,
  "vue:vue/no-this-in-before-route-enter": 2,
  "vue:vue/no-watch-after-await": 2,
  "vue:vue/prefer-import-from-vue": 2,
  "vue:vue/prop-name-casing": 2,
  "vue:vue/require-direct-export": 2,
  "vue:vue/require-prop-type-constructor": 2,
  "vue:vue/require-prop-types": 2,
  "vue:vue/require-render-return": 2,
  "vue:vue/require-slots-as-functions": 2,
  "vue:vue/return-in-computed-property": 2,
  "vue:vue/return-in-emits-validator": 2,
  "vue:vue/valid-define-emits": 2,
  "vue:vue/valid-define-options": 2,
  "vue:vue/valid-define-props": 2,
  "vue:vue/valid-next-tick": 2,
};

const PRESET_GROUPS = new Set(Object.keys(PRESET_VALUES).map(key => key.slice(0, key.indexOf(":"))));

// oxlint import 组显式开启、eslint 侧无对应规则的预设偏离。
const IMPORT_ENABLED_EXTRAS: Record<string, PawoverOxlintRuleConfig> = {
  "import:import/no-empty-named-blocks": 2,
  "import:import/no-self-import": 2,
  "import:import/no-cycle": 2,
};

function coreSource (file: string): string {
  return readFileSync(resolve("packages/oxlint-rules/src", file), "utf8");
}

function tableKeys (): string[] {
  return GROUPS.flatMap(({ group, rules }) => Object.keys(rules).map(id => `${group}:${id}`));
}

function catalogKeys (): string[] {
  return GROUPS.flatMap(({ catalogGroup, rules }) => Object.keys(rules).map(id => `${catalogGroup}:${id}`));
}

function isSeverity (value: unknown): boolean {
  return value === 0 || value === 1 || value === 2;
}

function severityOf (value: PawoverOxlintRuleConfig): unknown {
  return Array.isArray(value) ? value[0] : value;
}

function presetValues (): Record<string, PawoverOxlintRuleConfig> {
  const values: Record<string, PawoverOxlintRuleConfig> = {};

  for (const [key, expected] of Object.entries(PRESET_VALUES)) {
    const group = key.slice(0, key.indexOf(":")) as PawoverOxlintRuleGroup;
    const id = key.slice(key.indexOf(":") + 1);

    expect(groupRuleTables[group][id], key).toEqual(expected);
    values[key] = groupRuleTables[group][id];
  }

  return values;
}

describe("core rule tables", () => {
  it("covers 886 unique rules with 899 group rows", () => {
    const rows = tableKeys();

    expect(allRuleTables).toHaveLength(14);
    expect(rows).toHaveLength(899);
    expect(new Set(rows.map(row => row.slice(row.indexOf(":") + 1))).size).toBe(886);

    for (const fixture of GROUPS) {
      expect(Object.keys(fixture.rules), fixture.group).toHaveLength(fixture.rows);
    }
  });

  it("keeps every group row count, effective count and zero count", () => {
    for (const fixture of GROUPS) {
      const values = Object.values(fixture.rules);
      const zeros = values.filter(value => severityOf(value) === 0).length;

      expect(values, fixture.group).toHaveLength(fixture.rows);
      expect(values.length - zeros, fixture.group).toBe(fixture.effective);
      expect(zeros, fixture.group).toBe(fixture.zero);
    }

    expect(summarizeRuleTables()).toEqual({
      rowCount: 899,
      uniqueCount: 886,
      effectiveCount: 370,
      zeroCount: 516,
    });
  });

  it("duplicates only the 13 cross-group rules with equal values", () => {
    const occurrences = new Map<string, PawoverOxlintRuleGroup[]>();

    for (const { group, rules } of GROUPS) {
      for (const id of Object.keys(rules)) {
        occurrences.set(id, [...(occurrences.get(id) ?? []), group]);
      }
    }

    const duplicated = [...occurrences].filter(([, groups]) => groups.length > 1);
    const expected = Object.entries(CROSS_GROUP_IDS).map(([id, groups]) => `${id}:${[...groups].sort().join("+")}`);

    expect(duplicated.map(([id, groups]) => `${id}:${[...groups].sort().join("+")}`).sort()).toEqual(expected.sort());

    for (const [id, [firstGroup, secondGroup]] of Object.entries(CROSS_GROUP_IDS)) {
      expect(groupRuleTables[firstGroup][id], id).toEqual(groupRuleTables[secondGroup][id]);
    }
  });

  it("writes each rule once per file with three JSDoc tags", () => {
    for (const fixture of GROUPS) {
      const source = coreSource(fixture.file);
      const keys = [...source.matchAll(/^ {2}"([^"]+)":/gm)].map(match => match[1]);
      const docs = [...source.matchAll(/^ {2}\/\*\*\n([\s\S]*?)\n\s*\*\/\n {2}"([^"]+)":/gm)];

      expect(keys, fixture.group).toHaveLength(fixture.rows);
      expect(new Set(keys).size, fixture.group).toBe(fixture.rows);
      expect(keys.sort(), fixture.group).toEqual(Object.keys(fixture.rules).sort());
      expect(docs, fixture.group).toHaveLength(fixture.rows);

      for (const [, block, id] of docs) {
        const tags = block
          .split("\n")
          .map(line => line.replace(/^\s*\* ?/, ""))
          .filter(line => line.startsWith("@"));
        const docsUrl = DOCS_BY_KEY.get(`${fixture.catalogGroup}:${id}`);

        expect(tags, `${fixture.group}:${id}`).toHaveLength(3);
        expect(tags[0], `${fixture.group}:${id}`).toMatch(/^@desc .+/);
        expect(tags[1], `${fixture.group}:${id}`).toMatch(/^@descEN .+/);
        expect(tags[2], `${fixture.group}:${id}`).toBe(`@see ${docsUrl}`);
      }
    }
  });

  it("orders each file by category and then by rule id", () => {
    for (const fixture of GROUPS) {
      const source = coreSource(fixture.file);
      const actualIds = [...source.matchAll(/^ {2}"([^"]+)":/gm)].map(match => match[1]);
      const expectedIds = oxlintRulesCatalog
        .filter(entry => entry.group === fixture.catalogGroup)
        .sort((left, right) =>
          CATEGORY_ORDER.indexOf(left.category) - CATEGORY_ORDER.indexOf(right.category)
          || (left.id < right.id ? -1 : left.id > right.id ? 1 : 0))
        .map(entry => entry.id);

      expect(actualIds, fixture.group).toEqual(expectedIds);
    }
  });

  it("holds only numeric severities and tuples starting with one", () => {
    for (const { group, rules } of GROUPS) {
      for (const [id, value] of Object.entries(rules)) {
        if (Array.isArray(value)) {
          expect(value.length, `${group}:${id}`).toBeGreaterThan(0);
          expect(isSeverity(value[0]), `${group}:${id}`).toBe(true);
        } else {
          expect(isSeverity(value), `${group}:${id}`).toBe(true);
        }
      }
    }
  });

  it("matches the catalog id set and exposes the ruleTable aggregate", () => {
    expect(new Set(catalogKeys())).toEqual(new Set(oxlintRulesCatalog.map(entry => `${entry.group}:${entry.id}`)));
    expect(new Set(tableKeys().map(row => row.slice(row.indexOf(":") + 1)))).toEqual(
      new Set(oxlintRulesCatalog.map(entry => entry.id)),
    );
    expect(new Set(Object.keys(groupRuleTables))).toEqual(new Set(GROUPS.map(fixture => fixture.group)));
    expect(allRuleTables.map(entry => entry.group)).toEqual(GROUPS.map(fixture => fixture.group));
    expect(diffRuleTables(oxlintRulesCatalog.map(entry => ({ group: entry.group, id: entry.id })))).toEqual({
      added: [],
      removed: [],
    });
  });

  it("keeps all 155 eslint-off rows at zero", () => {
    const disabledEntries = oxlintRulesCatalog.filter(
      entry => entry.eslint !== null && severityOf(entry.eslint.value) === 0,
    );

    expect(disabledEntries).toHaveLength(155);

    for (const { group, id } of disabledEntries) {
      expect(groupRuleTables[group as PawoverOxlintRuleGroup][id], `${group}:${id}`).toBe(0);
    }
  });

  it("keeps the 247 migrated preset values unchanged", () => {
    expect(Object.keys(PRESET_VALUES)).toHaveLength(247);
    expect(presetValues()).toEqual(PRESET_VALUES);
  });

  it("writes the nine category-only groups as correctness 2 and the rest 0", () => {
    const categoryOnly = oxlintRulesCatalog.filter(entry => !PRESET_GROUPS.has(entry.group));

    expect(new Set(categoryOnly.map(entry => entry.group)).size).toBe(9);
    for (const entry of categoryOnly) {
      const expected = entry.category === "correctness" ? 2 : 0;

      expect(
        groupRuleTables[RULE_GROUP_BY_CATALOG[entry.group]][entry.id],
        `${entry.group}:${entry.id}`,
      ).toBe(expected);
    }
  });

  it("derives the five preset groups from preset, import extras, eslint-off and correctness", () => {
    const presetGroups = oxlintRulesCatalog.filter(entry => PRESET_GROUPS.has(entry.group));

    expect(presetGroups).toHaveLength(504);
    for (const entry of presetGroups) {
      const key = `${entry.group}:${entry.id}`;
      const expected = Object.hasOwn(PRESET_VALUES, key)
        ? PRESET_VALUES[key]
        : Object.hasOwn(IMPORT_ENABLED_EXTRAS, key)
          ? IMPORT_ENABLED_EXTRAS[key]
          : entry.eslint !== null && severityOf(entry.eslint.value) === 0
            ? 0
            : entry.category === "correctness" ? 2 : 0;

      expect(groupRuleTables[RULE_GROUP_BY_CATALOG[entry.group]][entry.id], key).toEqual(expected);
    }
  });

  it("diffs upstream rows by group and id", () => {
    const upstream = [
      { group: "javascript", id: "eslint/no-debugger" },
      { group: "jsx-a11y", id: "jsx-a11y/alt-text" },
      { group: "javascript", id: "eslint/upstream-only" },
    ];
    const tables: PawoverOxlintRuleTable[] = [
      { group: "javascript", rules: { "eslint/no-debugger": 2, "eslint/core-only": 0 } },
      { group: "jsxA11y", rules: { "jsx-a11y/alt-text": 2 } },
    ];

    expect(diffRuleTables(upstream, tables)).toEqual({
      added: ["javascript:eslint/upstream-only"],
      removed: ["javascript:eslint/core-only"],
    });
  });

  it("keeps ruleTable.ts free of Node APIs and out of the config dependency graph", () => {
    const ruleTableSource = coreSource("ruleTable.ts");
    const configSource = coreSource("config.ts");

    expect(ruleTableSource).not.toMatch(/from\s+["']node:/);
    expect(ruleTableSource).not.toMatch(/import\(\s*["']node:/);
    expect(configSource).not.toMatch(/ruleTable/);
  });
});
