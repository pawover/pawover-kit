import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { pawoverOxlint } from "@pawover/kit-oxlint-rules";
import type { PawoverOxlintOptions } from "@pawover/kit-oxlint-rules";
import { describe, expect, it } from "vitest";
import javascriptCoreRules from "../../../packages/eslint-rules/src/core.javascript.ts";
import importCoreRules from "../../../packages/eslint-rules/src/core.imports.ts";
import reactCoreRules from "../../../packages/eslint-rules/src/core.react.ts";
import reactHooksCoreRules from "../../../packages/eslint-rules/src/core.reactHooks.ts";
import stylisticCoreRules from "../../../packages/eslint-rules/src/core.stylistic.ts";
import typescriptCoreRules from "../../../packages/eslint-rules/src/core.typescript.ts";
import vueCoreRules from "../../../packages/eslint-rules/src/core.vue.ts";
import vueTemplateCoreRules from "../../../packages/eslint-rules/src/core.vueTemplate.ts";
import { importRules } from "../../../packages/oxlint-rules/src/core.imports.ts";
import { javascriptRules } from "../../../packages/oxlint-rules/src/core.javascript.ts";
import { reactRules } from "../../../packages/oxlint-rules/src/core.react.ts";
import { stylisticRules } from "../../../packages/oxlint-rules/src/core.stylistic.ts";
import { typescriptRules } from "../../../packages/oxlint-rules/src/core.typescript.ts";
import { vueRules } from "../../../packages/oxlint-rules/src/core.vue.ts";
import { pawoverOxlintUnsupportedRules } from "../../../packages/oxlint-rules/src/unsupported.ts";
import { alignment } from "./alignment.ts";

const cli = resolve("packages/oxlint-rules/src/cli.ts");

const NATIVE_PLUGINS = ["eslint", "oxc", "typescript", "import", "react", "vue"];
const NATIVE_RULE_PREFIXES = ["eslint/", "oxc/", "typescript/", "import/", "react/", "vue/"];

const coreRules = {
  javascript: javascriptCoreRules as Record<string, unknown>,
  typescript: typescriptCoreRules as Record<string, unknown>,
  stylistic: stylisticCoreRules as Record<string, unknown>,
  import: importCoreRules as Record<string, unknown>,
  vue: vueCoreRules as Record<string, unknown>,
  react: { ...reactCoreRules, ...reactHooksCoreRules } as Record<string, unknown>,
};

const ruleTables = {
  javascript: javascriptRules,
  typescript: typescriptRules,
  stylistic: stylisticRules,
  import: importRules,
  vue: vueRules,
  react: reactRules,
};

describe("pawoverOxlint", () => {
  it("returns a JSON-serializable config with base native plugins", () => {
    const config = pawoverOxlint();

    expect(config.plugins).toEqual(["eslint", "oxc"]);
    expect(config.categories).toBeUndefined();
    expect(config.rules).toEqual({});
    expect(JSON.parse(JSON.stringify(config))).toEqual(config);
  });

  it("enables the javascript rules and categories only when asked", () => {
    const enabled = pawoverOxlint({ javascript: true });

    expect(enabled.categories).toEqual({ correctness: "error" });
    expect(enabled.rules).toMatchObject({ "eslint/no-debugger": 2, "eslint/eqeqeq": 2 });
    expect(pawoverOxlint({ javascript: { rules: false } }).categories).toBeUndefined();
    expect(pawoverOxlint({ javascript: { rules: false } }).rules).not.toHaveProperty("eslint/no-debugger");
    expect(pawoverOxlint({ typescript: true }).categories).toBeUndefined();
  });

  it("keeps javascript overrides behind the rules switch", () => {
    const overridden = pawoverOxlint({ javascript: { overrides: { "eslint/no-debugger": 0 } } });
    const closed = pawoverOxlint({ javascript: { rules: false, overrides: { "eslint/no-debugger": 0 } } });

    expect(overridden.categories).toEqual({ correctness: "error" });
    expect(overridden.rules?.["eslint/no-debugger"]).toBe(0);
    expect(closed.categories).toBeUndefined();
    expect(closed.rules).not.toHaveProperty("eslint/no-debugger");
  });

  it("does not generate jsPlugins", () => {
    const config = pawoverOxlint({ typescript: true, import: true, react: true, vue: true });

    expect("jsPlugins" in config).toBe(false);
  });

  it("adds native plugins for enabled groups", () => {
    const config = pawoverOxlint({ typescript: true, import: true, react: true, vue: true });

    expect(config.plugins).toEqual(["eslint", "oxc", "typescript", "import", "react", "vue"]);
  });

  it("keeps optional groups off by default", () => {
    const config = pawoverOxlint();

    expect(config.plugins).not.toContain("typescript");
    expect(config.plugins).not.toContain("import");
    expect(config.plugins).not.toContain("react");
    expect(config.plugins).not.toContain("vue");
    expect(config.rules).not.toHaveProperty("eslint/no-debugger");
    expect(config.rules).not.toHaveProperty("typescript/no-explicit-any");
    expect(config.rules).not.toHaveProperty("import/no-duplicates");
    expect(config.rules).not.toHaveProperty("react/no-danger");
    expect(config.rules).not.toHaveProperty("vue/no-arrow-functions-in-watch");
  });

  it("treats null group options as absent", () => {
    const defaults = pawoverOxlint();

    expect(pawoverOxlint({ react: null as unknown as boolean })).toEqual(defaults);
    expect(pawoverOxlint({ typescript: null as unknown as boolean })).toEqual(defaults);
  });

  it("only emits native plugins and native rule ids", () => {
    const options: PawoverOxlintOptions = {
      typescript: true,
      stylistic: true,
      import: true,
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

  it("keeps template-only eslint rules out of the vue group", () => {
    const config = pawoverOxlint({ vue: true });
    const templateRuleIds = new Set(Object.keys(vueTemplateCoreRules));
    const emittedTemplateRules = Object.keys(config.rules ?? {}).filter(ruleId => templateRuleIds.has(ruleId));

    expect(emittedTemplateRules).toEqual([]);
  });

  it("enables group rules when the group is on", () => {
    const config = pawoverOxlint({ javascript: true, typescript: true, import: true, react: true, vue: true });

    expect(config.rules).toMatchObject({
      "eslint/no-debugger": 2,
      "typescript/no-explicit-any": [2, { fixToUnknown: true, ignoreRestArgs: true }],
      "import/no-duplicates": 2,
      "react/error-boundaries": 2,
      "react/no-danger": 1,
      "react/rules-of-hooks": 2,
      "vue/no-arrow-functions-in-watch": 2,
    });
  });

  it("merges the react preset without react-hooks or type-aware rules", () => {
    const config = pawoverOxlint({ react: true });
    const ruleIds = Object.keys(config.rules ?? {});

    expect(ruleIds.some(ruleId => ruleId.startsWith("react-hooks/"))).toBe(false);
    expect(ruleIds.some(ruleId => ruleId.startsWith("@eslint-react/"))).toBe(false);
    expect(config.rules).not.toHaveProperty("react/no-implicit-key");
    expect(config.rules).not.toHaveProperty("react/no-implicit-ref");
    expect(config.rules).not.toHaveProperty("react/no-leaked-conditional-rendering");
    expect(config.rules).not.toHaveProperty("react/no-unused-props");
  });

  it("routes the stylistic jsx rules through the react preset", () => {
    const config = pawoverOxlint({ react: true });

    expect(config.rules).toMatchObject({
      "react/jsx-pascal-case": [2, { allowNamespace: true, allowAllCaps: true }],
      "react/jsx-curly-brace-presence": 0,
    });
    expect(pawoverOxlint().rules).not.toHaveProperty("react/jsx-pascal-case");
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
      import: { overrides: { "import/no-duplicates": "warn" } },
      react: { overrides: { "react/no-danger": 0 } },
    });

    expect(config.rules?.["eslint/no-debugger"]).toBe(0);
    expect(config.rules?.["eslint/eqeqeq"]).toBe("warn");
    expect(config.rules?.["import/no-duplicates"]).toBe("warn");
    expect(config.rules?.["react/no-danger"]).toBe(0);
  });

  it("writes typeAware by default and omits it when disabled", () => {
    expect(pawoverOxlint({ typescript: true }).options).toEqual({ typeAware: true });
    expect(pawoverOxlint({ typescript: {} }).options).toEqual({ typeAware: true });
    expect(pawoverOxlint({ typescript: { typeAware: true } }).options).toEqual({ typeAware: true });
    expect(pawoverOxlint({ typescript: { typeAware: false } }).options).toBeUndefined();
    expect(pawoverOxlint({ typescript: false }).options).toBeUndefined();
    expect(pawoverOxlint().options).toBeUndefined();
  });

  it("skips group rules but keeps plugin registration for rules: false", () => {
    const config = pawoverOxlint({
      typescript: { rules: false },
      import: { rules: false },
      react: { rules: false },
      vue: { rules: false },
    });

    expect(config.plugins).toEqual(["eslint", "oxc", "typescript", "import", "react", "vue"]);
    expect(config.rules).toEqual({});
    expect(config.options).toBeUndefined();
    expect(pawoverOxlint({ typescript: true }).options).toEqual({ typeAware: true });
  });

  it("skips stylistic overrides when stylistic rules are disabled", () => {
    const config = pawoverOxlint({
      stylistic: { rules: false, overrides: { "eslint/no-debugger": 0 } },
    });

    expect(config.plugins).toEqual(["eslint", "oxc"]);
    expect(config.rules).toEqual({});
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

/** 未覆盖规则在 eslint-rules 中必须启用；`"off"` 与 `0` 同为关闭。 */
function isEnabledSeverity (severity: unknown): boolean {
  return severity !== 0 && severity !== "off";
}

describe("unsupported rules", () => {
  it("lists unsupported rules per group in a stable shape", () => {
    expect(Object.keys(pawoverOxlintUnsupportedRules)).toEqual(["javascript", "typescript", "stylistic", "import", "vue", "react"]);

    const expectedCounts = { javascript: 5, typescript: 2, stylistic: 62, import: 0, vue: 32, react: 50 };
    for (const [group, rules] of Object.entries(pawoverOxlintUnsupportedRules)) {
      expect(rules.length).toBe(expectedCounts[group as keyof typeof expectedCounts]);
      for (const rule of rules) {
        expect(Object.keys(rule)).toEqual(["rule", "value", "reason"]);
        expect(["no-native-rule", "type-aware"]).toContain(rule.reason);
        expect(rule.value).toBeDefined();
      }
    }
  });

  it("declares the type-aware react rules as unsupported", () => {
    const typeAwareRules = pawoverOxlintUnsupportedRules.react.filter(rule => rule.reason === "type-aware");

    expect(typeAwareRules.map(rule => rule.rule)).toEqual([
      "react/no-implicit-key",
      "react/no-implicit-ref",
      "react/no-leaked-conditional-rendering",
      "react/no-unused-props",
    ]);
  });

  it("keeps every unsupported rule enabled in eslint-rules", () => {
    for (const [group, rules] of Object.entries(pawoverOxlintUnsupportedRules)) {
      for (const rule of rules) {
        const source = coreRules[group as keyof typeof coreRules]?.[rule.rule];
        const severity = Array.isArray(source) ? source[0] : source;
        expect(isEnabledSeverity(severity)).toBe(true);
      }
    }
  });

  it("treats off as a disabled severity", () => {
    expect(isEnabledSeverity("off")).toBe(false);
    expect(isEnabledSeverity(0)).toBe(false);
    expect(isEnabledSeverity("warn")).toBe(true);
    expect(isEnabledSeverity(2)).toBe(true);
  });
});

describe("pawover-oxlint cli", () => {
  it("maps the bin to the built cli", () => {
    const manifest = JSON.parse(readFileSync(resolve("packages/oxlint-rules/package.json"), "utf8")) as {
      bin?: Record<string, string>;
    };

    expect(manifest.bin?.["pawover-oxlint"]).toBe("./dist/cli.js");
  });

  it("prints usage and exits with 0 for --help", () => {
    const result = spawnSync(process.execPath, [cli, "--help"], { encoding: "utf8" });

    expect(result.status).toBe(0);
    expect(result.stdout).toContain("pawover-oxlint");
  });

  it("prints the generated config when no action is given", () => {
    const result = spawnSync(process.execPath, [cli], { encoding: "utf8" });

    expect(result.status).toBe(0);
    expect(() => JSON.parse(result.stdout)).not.toThrow();
  });
});
