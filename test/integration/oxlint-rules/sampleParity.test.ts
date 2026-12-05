import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { Linter } from "eslint";
import { pawoverESLint } from "@pawover/kit-eslint-rules";
import type { PawoverESLintOptions } from "@pawover/kit-eslint-rules";
import { pawoverOxlint } from "@pawover/kit-oxlint-rules";
import type { PawoverOxlintOptions } from "@pawover/kit-oxlint-rules";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const oxlintBin = resolve("node_modules/oxlint/bin/oxlint");
const oxlintVersion = (JSON.parse(readFileSync(resolve("node_modules/oxlint/package.json"), "utf8")) as { version: string }).version;

interface Sample {
  group: string;
  code: string;
  filename: string;
  eslintRules: string[];
  oxlintRules: string[];
  eslintOptions: PawoverESLintOptions;
  oxlintOptions: PawoverOxlintOptions;
}

const samples: Sample[] = [
  {
    group: "javascript",
    code: "debugger;\n",
    filename: "debug.js",
    eslintRules: ["no-debugger"],
    oxlintRules: ["eslint/no-debugger"],
    eslintOptions: { javascript: true },
    oxlintOptions: { javascript: true },
  },
  {
    group: "javascript",
    code: "if (left == right) {\n  // noop\n}\n",
    filename: "eqeqeq.js",
    eslintRules: ["eqeqeq"],
    oxlintRules: ["eslint/eqeqeq"],
    eslintOptions: { javascript: true },
    oxlintOptions: { javascript: true },
  },
  {
    group: "typescript",
    code: "export const value: any = 1;\n",
    filename: "any.ts",
    eslintRules: ["typescript/no-explicit-any"],
    oxlintRules: ["typescript/no-explicit-any"],
    eslintOptions: { typescript: true },
    oxlintOptions: { typescript: { typeAware: false } },
  },
  {
    group: "import",
    code: "import { readFileSync } from \"node:fs\";\nimport { writeFileSync } from \"node:fs\";\n\nexport const io = [readFileSync, writeFileSync];\n",
    filename: "dupes.js",
    eslintRules: ["import/no-duplicates"],
    oxlintRules: ["import/no-duplicates"],
    eslintOptions: { import: true },
    oxlintOptions: { import: true },
  },
  {
    group: "vue",
    code: "<script>\nexport default {\n  watch: {\n    value: () => {\n      this.value += 1;\n    },\n  },\n};\n</script>\n",
    filename: "watch.vue",
    eslintRules: ["vue/no-arrow-functions-in-watch"],
    oxlintRules: ["vue/no-arrow-functions-in-watch"],
    eslintOptions: { vue: true },
    oxlintOptions: { vue: true },
  },
  {
    group: "react",
    code: "import { useState } from \"react\";\n\nexport function useThing(flag) {\n  if (flag) {\n    useState(0);\n  }\n}\n",
    filename: "hooks.js",
    eslintRules: ["react/rules-of-hooks"],
    oxlintRules: ["react-hooks/rules-of-hooks"],
    eslintOptions: { react: true },
    oxlintOptions: { react: true },
  },
  {
    group: "react",
    code: "export const list = [1, 2].map(item => <li>{item}</li>);\n",
    filename: "key.jsx",
    eslintRules: ["react/no-missing-key"],
    oxlintRules: ["react/jsx-key"],
    eslintOptions: { react: true },
    oxlintOptions: { react: true },
  },
  {
    group: "react",
    code: "export const view = <div dangerouslySetInnerHTML={{ __html: \"<b>x</b>\" }} />;\n",
    filename: "danger.jsx",
    eslintRules: ["react/dom-no-dangerously-set-innerhtml"],
    oxlintRules: ["react/no-danger"],
    eslintOptions: { react: true },
    oxlintOptions: { react: true },
  },
];

function normalizeOxlintCode (code: string): string {
  const match = /^([\w-]+)\((.+)\)$/.exec(code);

  return match ? `${match[1]}/${match[2]}` : code;
}

let workDir: string;

beforeAll(() => {
  mkdirSync(".cache", { recursive: true });
  workDir = mkdtempSync(join(".cache", "oxlint-samples-"));
  writeFileSync(join(workDir, "tsconfig.json"), JSON.stringify({
    compilerOptions: { module: "esnext", strict: true, target: "esnext" },
    include: ["*.ts"],
  }, null, 2));
});

afterAll(() => {
  rmSync(workDir, { force: true, recursive: true });
});

describe(`sampled preset rules (oxlint ${oxlintVersion})`, () => {
  it.each(samples)("$group group reports $oxlintRules through both linters", async (sample) => {
    const filePath = join(workDir, sample.filename);
    const configPath = join(workDir, `${sample.group}-${sample.filename}.json`);
    writeFileSync(filePath, sample.code);
    writeFileSync(configPath, JSON.stringify(pawoverOxlint(sample.oxlintOptions), null, 2));

    const eslintOptions: PawoverESLintOptions = sample.group === "typescript"
      ? { ...sample.eslintOptions, typescript: { parserOptions: { tsconfigRootDir: resolve(workDir) } } }
      : sample.eslintOptions;
    const linter = new Linter({ configType: "flat", cwd: resolve(workDir) });
    const configs = (await pawoverESLint(eslintOptions)).filter(config => !config.ignores);
    const messages = linter.verify(sample.code, configs, { filename: sample.filename });
    const eslintRuleIds = messages.map(message => message.ruleId);

    for (const ruleId of sample.eslintRules) {
      expect(eslintRuleIds).toContain(ruleId);
    }

    const result = spawnSync(process.execPath, [oxlintBin, "-c", configPath, "--format", "json", filePath], {
      encoding: "utf8",
    });
    const output = JSON.parse(result.stdout) as { diagnostics: { code: string }[] };
    const oxlintRuleIds = output.diagnostics.map(diagnostic => normalizeOxlintCode(diagnostic.code));

    for (const ruleId of sample.oxlintRules) {
      expect(oxlintRuleIds).toContain(ruleId);
    }
  });
});
