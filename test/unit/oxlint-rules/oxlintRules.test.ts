import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import { pawoverOxlint } from "@pawover/kit-oxlint-rules";
import type { PawoverOxlintOptions } from "@pawover/kit-oxlint-rules";
import { describe, expect, it } from "vitest";
import javascriptCoreRules from "../../../packages/eslint-rules/src/core.javascript.ts";
import importsCoreRules from "../../../packages/eslint-rules/src/core.imports.ts";
import stylisticCoreRules from "../../../packages/eslint-rules/src/core.stylistic.ts";
import typescriptCoreRules from "../../../packages/eslint-rules/src/core.typescript.ts";
import vueCoreRules from "../../../packages/eslint-rules/src/core.vue.ts";
import { importsRules } from "../../../packages/oxlint-rules/src/core.imports.ts";
import { javascriptRules } from "../../../packages/oxlint-rules/src/core.javascript.ts";
import { stylisticRules } from "../../../packages/oxlint-rules/src/core.stylistic.ts";
import { typescriptRules } from "../../../packages/oxlint-rules/src/core.typescript.ts";
import { vueRules } from "../../../packages/oxlint-rules/src/core.vue.ts";
import { unsupportedRules } from "../../../packages/oxlint-rules/src/unsupported.ts";
import { alignment } from "./alignment.ts";

const cli = resolve("packages/oxlint-rules/src/cli.ts");

const NATIVE_PLUGINS = ["eslint", "oxc", "typescript", "import", "react", "vue"];
const NATIVE_RULE_PREFIXES = ["eslint/", "oxc/", "typescript/", "import/", "react/", "vue/"];

const coreRules = {
  javascript: javascriptCoreRules as Record<string, unknown>,
  typescript: typescriptCoreRules as Record<string, unknown>,
  stylistic: stylisticCoreRules as Record<string, unknown>,
  imports: importsCoreRules as Record<string, unknown>,
  vue: vueCoreRules as Record<string, unknown>,
};

const ruleTables = {
  javascript: javascriptRules,
  typescript: typescriptRules,
  stylistic: stylisticRules,
  imports: importsRules,
  vue: vueRules,
};

describe("pawoverOxlint", () => {
  it("returns a JSON-serializable config with base native plugins", () => {
    const config = pawoverOxlint();

    expect(config.plugins).toEqual(["eslint", "oxc"]);
    expect(config.categories).toEqual({ correctness: "error" });
    expect(Object.keys(config.rules ?? {}).length).toBeGreaterThan(0);
    expect(JSON.parse(JSON.stringify(config))).toEqual(config);
  });

  it("does not generate jsPlugins", () => {
    const config = pawoverOxlint({ typescript: true, imports: true, react: true, vue: true });

    expect("jsPlugins" in config).toBe(false);
  });

  it("adds native plugins for enabled groups", () => {
    const config = pawoverOxlint({ typescript: true, imports: true, react: true, vue: true });

    expect(config.plugins).toEqual(["eslint", "oxc", "typescript", "import", "react", "vue"]);
  });

  it("keeps optional groups off by default", () => {
    const config = pawoverOxlint();

    expect(config.plugins).not.toContain("typescript");
    expect(config.plugins).not.toContain("import");
    expect(config.plugins).not.toContain("react");
    expect(config.plugins).not.toContain("vue");
    expect(config.rules).not.toHaveProperty("typescript/no-explicit-any");
    expect(config.rules).not.toHaveProperty("import/no-duplicates");
    expect(config.rules).not.toHaveProperty("vue/no-arrow-functions-in-watch");
  });

  it("only emits native plugins and native rule ids", () => {
    const options: PawoverOxlintOptions = {
      typescript: true,
      stylistic: true,
      imports: true,
      react: true,
      vue: true,
    };
    const config = pawoverOxlint(options);

    for (const plugin of config.plugins ?? []) {
      expect(NATIVE_PLUGINS).toContain(plugin);
    }
    for (const ruleId of Object.keys(config.rules ?? {})) {
      expect(NATIVE_RULE_PREFIXES.some(prefix => ruleId.startsWith(prefix))).toBe(true);
    }
  });

  it("enables group rules when the group is on", () => {
    const config = pawoverOxlint({ typescript: true, imports: true, vue: true });

    expect(config.rules).toMatchObject({
      "eslint/no-debugger": 2,
      "typescript/no-explicit-any": [2, { fixToUnknown: true, ignoreRestArgs: true }],
      "import/no-duplicates": 2,
      "vue/no-arrow-functions-in-watch": 2,
    });
  });

  it("keeps stylistic group without a native preset while accepting overrides", () => {
    const base = pawoverOxlint();
    const config = pawoverOxlint({
      stylistic: { overrides: { "eslint/no-debugger": "warn" } },
    });

    expect(config.plugins).toEqual(["eslint", "oxc"]);
    expect(config.rules).toEqual({ ...base.rules, "eslint/no-debugger": "warn" });
    expect(stylisticRules).toEqual({});
  });

  it("applies group overrides after every preset", () => {
    const config = pawoverOxlint({
      javascript: { overrides: { "eslint/no-debugger": 0 } },
      typescript: { overrides: { "eslint/eqeqeq": "warn" } },
      imports: { overrides: { "import/no-duplicates": "warn" } },
    });

    expect(config.rules?.["eslint/no-debugger"]).toBe(0);
    expect(config.rules?.["eslint/eqeqeq"]).toBe("warn");
    expect(config.rules?.["import/no-duplicates"]).toBe("warn");
  });

  it("writes typeAware by default and omits it when disabled", () => {
    expect(pawoverOxlint({ typescript: true }).options).toEqual({ typeAware: true });
    expect(pawoverOxlint({ typescript: {} }).options).toEqual({ typeAware: true });
    expect(pawoverOxlint({ typescript: { typeAware: true } }).options).toEqual({ typeAware: true });
    expect(pawoverOxlint({ typescript: { typeAware: false } }).options).toBeUndefined();
    expect(pawoverOxlint({ typescript: false }).options).toBeUndefined();
    expect(pawoverOxlint().options).toBeUndefined();
  });

  it("does not expose removed option fields", () => {
    const config = pawoverOxlint({ typescript: true });

    expect("mode" in config).toBe(false);
    expect("native" in config).toBe(false);
    expect("jsPlugins" in config).toBe(false);
  });
});

describe("preset alignment", () => {
  it("keeps preset values equal to the recorded eslint-rules values", () => {
    for (const [group, samples] of Object.entries(alignment)) {
      for (const sample of samples) {
        expect(ruleTables[group as keyof typeof ruleTables]?.[sample.oxlint]).toEqual(sample.value);
        expect(coreRules[group as keyof typeof coreRules]?.[sample.eslint]).toEqual(sample.value);
      }
    }
  });

  it("covers every preset rule with a native namespace", () => {
    for (const rules of Object.values(ruleTables)) {
      for (const ruleId of Object.keys(rules)) {
        expect(NATIVE_RULE_PREFIXES.some(prefix => ruleId.startsWith(prefix))).toBe(true);
      }
    }
  });
});

describe("unsupported rules", () => {
  it("lists unsupported rules per group in a stable shape", () => {
    expect(Object.keys(unsupportedRules)).toEqual(["javascript", "typescript", "stylistic", "imports", "vue"]);

    const expectedCounts = { javascript: 5, typescript: 2, stylistic: 63, imports: 0, vue: 32 };
    for (const [group, rules] of Object.entries(unsupportedRules)) {
      expect(rules.length).toBe(expectedCounts[group as keyof typeof expectedCounts]);
      for (const rule of rules) {
        expect(Object.keys(rule)).toEqual(["rule", "value", "reason"]);
        expect(["no-native-rule", "react-plugin-rule"]).toContain(rule.reason);
        expect(rule.value).toBeDefined();
      }
    }
  });

  it("marks react plugin rules as owned by the react group", () => {
    const reactRules = unsupportedRules.stylistic.filter(rule => rule.reason === "react-plugin-rule");

    expect(reactRules.map(rule => rule.rule)).toEqual(["stylistic/jsx-pascal-case"]);
  });

  it("keeps every unsupported rule enabled in eslint-rules", () => {
    for (const [group, rules] of Object.entries(unsupportedRules)) {
      for (const rule of rules) {
        const source = coreRules[group as keyof typeof coreRules]?.[rule.rule];
        const severity = Array.isArray(source) ? source[0] : source;
        expect(severity).not.toBe(0);
      }
    }
  });
});

describe("pawover-oxlint cli", () => {
  it("prints usage and exits with 0 for --help", () => {
    const result = spawnSync(process.execPath, [cli, "--help"], { encoding: "utf8" });

    expect(result.status).toBe(0);
    expect(result.stdout).toContain("pawover-oxlint");
  });

  it("exits with 1 when no action is given", () => {
    const result = spawnSync(process.execPath, [cli], { encoding: "utf8" });

    expect(result.status).toBe(1);
  });
});
