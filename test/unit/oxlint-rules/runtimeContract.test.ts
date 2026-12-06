import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pawoverOxlint } from "@pawover/kit-oxlint-rules";
import type { PawoverOxlintOptions, PawoverOxlintRuleMap } from "@pawover/kit-oxlint-rules";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { javascriptRules } from "../../../packages/oxlint-rules/src/core.javascript.ts";
import { typescriptRules } from "../../../packages/oxlint-rules/src/core.typescript.ts";

interface ContractRow {
  label: string;
  options: PawoverOxlintOptions;
  plugins: string[];
  keys: number;
  effective: number;
}

const ALL_GROUPS_ON: PawoverOxlintOptions = {
  javascript: true,
  typescript: true,
  import: true,
  react: true,
  vue: true,
  jest: true,
  vitest: true,
  unicorn: true,
  jsxA11y: true,
  jsdoc: true,
  nextjs: true,
  node: true,
  promise: true,
  reactPerf: true,
};

const CONTRACT_ROWS: ContractRow[] = [
  { label: "no groups", options: {}, plugins: ["eslint", "oxc"], keys: 214, effective: 0 },
  { label: "javascript", options: { javascript: true }, plugins: ["eslint", "oxc"], keys: 214, effective: 131 },
  { label: "typescript", options: { typescript: true }, plugins: ["eslint", "oxc", "typescript"], keys: 327, effective: 44 },
  { label: "import", options: { import: true }, plugins: ["eslint", "oxc", "import"], keys: 247, effective: 11 },
  { label: "react", options: { react: true }, plugins: ["eslint", "oxc", "react"], keys: 299, effective: 45 },
  { label: "vue", options: { vue: true }, plugins: ["eslint", "oxc", "vue"], keys: 260, effective: 42 },
  { label: "jest", options: { jest: true }, plugins: ["eslint", "oxc", "jest"], keys: 280, effective: 12 },
  { label: "vitest", options: { vitest: true }, plugins: ["eslint", "oxc", "vitest"], keys: 293, effective: 17 },
  { label: "unicorn", options: { unicorn: true }, plugins: ["eslint", "oxc", "unicorn"], keys: 352, effective: 13 },
  { label: "jsxA11y", options: { jsxA11y: true }, plugins: ["eslint", "oxc", "jsx-a11y"], keys: 250, effective: 35 },
  { label: "jsdoc", options: { jsdoc: true }, plugins: ["eslint", "oxc", "jsdoc"], keys: 238, effective: 9 },
  { label: "nextjs", options: { nextjs: true }, plugins: ["eslint", "oxc", "nextjs"], keys: 235, effective: 21 },
  { label: "node", options: { node: true }, plugins: ["eslint", "oxc", "node"], keys: 225, effective: 0 },
  { label: "promise", options: { promise: true }, plugins: ["eslint", "oxc", "promise"], keys: 230, effective: 3 },
  { label: "reactPerf", options: { reactPerf: true }, plugins: ["eslint", "oxc", "react-perf"], keys: 218, effective: 0 },
  {
    label: "all groups",
    options: ALL_GROUPS_ON,
    plugins: [
      "eslint",
      "oxc",
      "typescript",
      "import",
      "react",
      "vue",
      "jest",
      "vitest",
      "unicorn",
      "jsx-a11y",
      "jsdoc",
      "nextjs",
      "node",
      "promise",
      "react-perf",
    ],
    keys: 886,
    effective: 370,
  },
];

const CROSS_GROUP_IDS = [
  "eslint/no-dupe-class-members",
  "eslint/no-unused-private-class-members",
  "eslint/no-unused-vars",
  "eslint/no-unused-expressions",
  "eslint/no-array-constructor",
  "eslint/no-redeclare",
  "eslint/no-use-before-define",
  "eslint/default-param-last",
  "eslint/no-empty-pattern",
  "eslint/no-loss-of-precision",
  "eslint/no-sparse-arrays",
  "eslint/eqeqeq",
  "eslint/no-implicit-coercion",
];

const oxlintBin = resolve("node_modules/oxlint/bin/oxlint");

interface Diagnostic {
  code: string;
  severity: string;
}

function isOff (value: unknown): boolean {
  const severity = Array.isArray(value)
    ? value[0]
    : value;

  return severity === 0 || severity === "off";
}

function effectiveIds (rules: PawoverOxlintRuleMap): string[] {
  return Object.entries(rules)
    .filter(([, value]) => !isOff(value))
    .map(([id]) => id);
}

function rulesOf (options: PawoverOxlintOptions): PawoverOxlintRuleMap {
  return pawoverOxlint(options).rules ?? {};
}

function normalizeCode (code: string): string {
  const match = /^([\w-]+)\((.+)\)$/.exec(code);

  return match ? `${match[1]}/${match[2]}` : code;
}

let workDir: string;

beforeAll(() => {
  mkdirSync(".cache", { recursive: true });
  workDir = mkdtempSync(join(".cache", "oxlint-runtime-"));
});

afterAll(() => {
  rmSync(workDir, { force: true, recursive: true });
});

function runOxlint (options: PawoverOxlintOptions, filename: string, code: string): Diagnostic[] {
  const filePath = join(workDir, filename);
  const configPath = join(workDir, `${filename}.json`);
  writeFileSync(filePath, code);
  writeFileSync(configPath, JSON.stringify(pawoverOxlint(options), null, 2));

  const result = spawnSync(process.execPath, [oxlintBin, "-c", configPath, "--format", "json", filePath], {
    encoding: "utf8",
  });
  const output = JSON.parse(result.stdout) as { diagnostics: Diagnostic[] };

  return output.diagnostics;
}

function runOxlintDefault (filename: string, code: string): Diagnostic[] {
  const filePath = join(workDir, filename);
  writeFileSync(filePath, code);

  const result = spawnSync(process.execPath, [oxlintBin, "--format", "json", filePath], { encoding: "utf8" });
  const output = JSON.parse(result.stdout) as { diagnostics: Diagnostic[] };

  return output.diagnostics;
}

interface PrintedConfig {
  rules: Record<string, unknown>;
}

function runPrintConfig (options: PawoverOxlintOptions, name: string): PrintedConfig {
  const configPath = join(workDir, `${name}.print.json`);
  writeFileSync(configPath, JSON.stringify(pawoverOxlint(options), null, 2));

  const result = spawnSync(process.execPath, [oxlintBin, "-c", configPath, "--print-config"], { encoding: "utf8" });

  expect(result.status).toBe(0);

  return JSON.parse(result.stdout) as PrintedConfig;
}

function printedRule (config: PrintedConfig, id: string): unknown {
  if (id in config.rules) {
    return config.rules[id];
  }
  if (id.startsWith("eslint/")) {
    return config.rules[id.slice("eslint/".length)];
  }

  return undefined;
}

function runOxlintBare (filename: string, code: string): Diagnostic[] {
  const filePath = join(workDir, filename);
  const configPath = join(workDir, `${filename}.bare.json`);
  writeFileSync(filePath, code);
  writeFileSync(configPath, JSON.stringify({ plugins: ["eslint", "oxc"] }));

  const result = spawnSync(process.execPath, [oxlintBin, "-c", configPath, "--format", "json", filePath], {
    encoding: "utf8",
  });
  const output = JSON.parse(result.stdout) as { diagnostics: Diagnostic[] };

  return output.diagnostics;
}

describe("runtime contract", () => {
  it.each(CONTRACT_ROWS)("$label writes the expected keys and effective rules", (row) => {
    const config = pawoverOxlint(row.options);
    const rules = config.rules ?? {};

    expect(config.plugins).toEqual(row.plugins);
    expect(config.categories).toBeUndefined();
    expect(Object.keys(rules)).toHaveLength(row.keys);
    expect(effectiveIds(rules)).toHaveLength(row.effective);
  });

  it("turns every resident rule off without any group", () => {
    const rules = rulesOf({});

    expect(Object.keys(rules)).toHaveLength(214);
    expect(new Set(Object.keys(rules))).toEqual(new Set(Object.keys(javascriptRules)));
    for (const [id, value] of Object.entries(rules)) {
      expect(value, id).toBe(0);
    }
  });

  it("enables the javascript table without re-registering plugins", () => {
    const config = pawoverOxlint({ javascript: true });

    expect(config.plugins).toEqual(["eslint", "oxc"]);
    expect(config.rules?.["eslint/no-debugger"]).toBe(2);
    expect(config.rules?.["oxc/missing-throw"]).toBe(2);
  });

  it("keeps the eight javascript keys on their typescript values", () => {
    const rules = rulesOf({ typescript: true });
    const typescriptIds = new Set(Object.keys(typescriptRules));

    for (const id of CROSS_GROUP_IDS.filter(crossId => typescriptIds.has(crossId))) {
      expect(rules[id], id).toEqual(typescriptRules[id]);
    }
    expect(rules["eslint/no-console"]).toBe(0);
    expect(rules["oxc/missing-throw"]).toBe(0);
  });

  it("keeps union semantics when an overlapping group turns its rules off", () => {
    const javascriptWithTypescriptOff = pawoverOxlint({ javascript: true, typescript: { rules: false } });
    const typescriptWithJavascriptOff = pawoverOxlint({ typescript: true, javascript: { rules: false } });

    expect(Object.keys(javascriptWithTypescriptOff.rules ?? {})).toHaveLength(327);
    expect(effectiveIds(javascriptWithTypescriptOff.rules ?? {})).toHaveLength(131);
    expect(Object.keys(typescriptWithJavascriptOff.rules ?? {})).toHaveLength(327);
    expect(effectiveIds(typescriptWithJavascriptOff.rules ?? {})).toHaveLength(44);

    for (const id of CROSS_GROUP_IDS) {
      const typescriptValue = typescriptRules[id];
      if (typescriptValue === undefined) {
        continue;
      }
      expect(javascriptWithTypescriptOff.rules?.[id], id).toEqual(typescriptValue);
      expect(typescriptWithJavascriptOff.rules?.[id], id).toEqual(typescriptValue);
    }
  });

  it("keeps the plugin but writes zeroes when a group turns its rules off", () => {
    const config = pawoverOxlint({ unicorn: { rules: false } });
    const rules = config.rules ?? {};

    expect(config.plugins).toEqual(["eslint", "oxc", "unicorn"]);
    expect(Object.keys(rules)).toHaveLength(352);
    expect(effectiveIds(rules)).toEqual([]);
    expect(rules["unicorn/no-invalid-remove-event-listener"]).toBe(0);
  });

  it("drops overrides for groups whose rules are off", () => {
    const rules = rulesOf({ unicorn: { rules: false, overrides: { "unicorn/no-invalid-remove-event-listener": 2 } } });

    expect(rules["unicorn/no-invalid-remove-event-listener"]).toBe(0);
  });

  it("applies overrides after every enabled group table", () => {
    const rules = rulesOf({
      javascript: true,
      typescript: { overrides: { "eslint/no-unused-vars": [1, { vars: "all" }] } },
      react: { overrides: { "react/no-danger": 0 } },
    });

    expect(rules["eslint/no-unused-vars"]).toEqual([1, { vars: "all" }]);
    expect(rules["react/no-danger"]).toBe(0);
  });

  it("registers only the resident plugins and the enabled groups", () => {
    expect(pawoverOxlint({ unicorn: true }).plugins).toEqual(["eslint", "oxc", "unicorn"]);
    expect(pawoverOxlint().plugins).toEqual(["eslint", "oxc"]);
  });
});

describe("printed config", () => {
  it("prints 214 allow rules without any group", () => {
    const printed = runPrintConfig({}, "none");

    expect(Object.keys(printed.rules)).toHaveLength(214);
    expect(Object.values(printed.rules).every(value => value === "allow")).toBe(true);
  });

  it("prints 327 typescript keys with allow and deny representatives", () => {
    const printed = runPrintConfig({ typescript: true }, "typescript");

    expect(Object.keys(printed.rules)).toHaveLength(327);
    expect(printedRule(printed, "eslint/no-console")).toBe("allow");
    expect(printedRule(printed, "oxc/missing-throw")).toBe("allow");
    expect(printedRule(printed, "typescript/no-explicit-any")).toEqual(["deny", { fixToUnknown: true, ignoreRestArgs: true }]);
  });

  it("prints 352 unicorn keys with the representative rule denied", () => {
    const printed = runPrintConfig({ unicorn: true }, "unicorn");

    expect(Object.keys(printed.rules)).toHaveLength(352);
    expect(printedRule(printed, "unicorn/no-invalid-remove-event-listener")).toBe("deny");
  });

  it("prints 886 keys with representative values for every group", () => {
    const printed = runPrintConfig(ALL_GROUPS_ON, "all");

    expect(Object.keys(printed.rules)).toHaveLength(886);
    expect(printedRule(printed, "eslint/no-debugger")).toBe("deny");
    expect(printedRule(printed, "oxc/missing-throw")).toBe("deny");
    expect(printedRule(printed, "typescript/no-explicit-any")).toEqual(["deny", { fixToUnknown: true, ignoreRestArgs: true }]);
    expect(printedRule(printed, "react/no-danger")).toBe("warn");
    expect(printedRule(printed, "jest/expect-expect")).toBe("deny");
  });
});

describe(`runtime behavior (oxlint 1.96.0)`, () => {
  it("reports nothing for javascript rules when no group is on", () => {
    const missingThrow = runOxlint({}, "missingthrow.js", "function f(){ new Error('x'); }\nf();\n");
    const objectComparison = runOxlint({}, "objcmp.js", "if ({} == {}) { console.log('x'); }\n");

    expect(missingThrow).toEqual([]);
    expect(objectComparison).toEqual([]);
  });

  it("reports the same samples for a bare resident plugin config", () => {
    const missingThrow = runOxlintBare("missingthrow-bare.js", "function f(){ new Error('x'); }\nf();\n");
    const objectComparison = runOxlintBare("objcmp-bare.js", "if ({} == {}) { console.log('x'); }\n");
    const missingThrowCodes = missingThrow.map(diagnostic => normalizeCode(diagnostic.code));
    const objectComparisonCodes = objectComparison.map(diagnostic => normalizeCode(diagnostic.code));

    expect(missingThrowCodes).toContain("oxc/missing-throw");
    expect(objectComparisonCodes).toContain("oxc/bad-object-literal-comparison");
    expect(missingThrow).not.toEqual([]);
    expect(objectComparison).not.toEqual([]);
  });

  it("reports no-debugger as an error for the javascript group", () => {
    const diagnostics = runOxlint({ javascript: true }, "dbg.js", "debugger;\n");

    expect(diagnostics.map(diagnostic => normalizeCode(diagnostic.code))).toContain("eslint/no-debugger");
    expect(diagnostics.find(diagnostic => normalizeCode(diagnostic.code) === "eslint/no-debugger")?.severity).toBe("error");
  });

  it("reports the same unicorn diagnostics as the default oxlint set, as errors", () => {
    const code = "window.addEventListener('resize', () => {});\nwindow.removeEventListener('resize', () => {});\n";
    const configured = runOxlint({ unicorn: true }, "uni.js", code);
    const defaults = runOxlintDefault("uni-default.js", code);
    const configuredCodes = configured.map(diagnostic => normalizeCode(diagnostic.code));
    const defaultCodes = defaults.map(diagnostic => normalizeCode(diagnostic.code));

    expect(new Set(configuredCodes)).toEqual(new Set(defaultCodes));
    expect(configuredCodes).toContain("unicorn/no-invalid-remove-event-listener");
    expect(configured.every(diagnostic => diagnostic.severity === "error")).toBe(true);
  });
});
