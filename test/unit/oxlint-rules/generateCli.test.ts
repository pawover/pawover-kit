import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { delimiter, dirname, join, resolve } from "node:path";
import { generateOxlintConfig, pawoverOxlint } from "@pawover/kit-oxlint-rules";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

const cli = resolve("packages/oxlint-rules/src/cli.ts");
const binDir = resolve("node_modules/.bin");
const schema = "./node_modules/oxlint/configuration_schema.json";

function buildEnv (pathValue: string): NodeJS.ProcessEnv {
  const env = { ...process.env };

  for (const key of Object.keys(env)) {
    if (key.toLowerCase() === "path") {
      delete env[key];
    }
  }
  env.PATH = pathValue;

  return env;
}

function runCli (args: string[], options: { cwd?: string; pathValue?: string } = {}) {
  return spawnSync(process.execPath, [cli, ...args], {
    cwd: options.cwd ?? resolve("."),
    encoding: "utf8",
    env: buildEnv(options.pathValue ?? `${binDir}${delimiter}${process.env.PATH ?? ""}`),
  });
}

describe("generateOxlintConfig", () => {
  it("returns JSON text with the schema and native fields only", () => {
    const text = generateOxlintConfig({ javascript: true, typescript: true, import: true, react: true, vue: true });
    const config = JSON.parse(text) as Record<string, unknown>;

    expect(config.$schema).toBe(schema);
    expect(Object.keys(config).sort()).toEqual(["$schema", "options", "plugins", "rules"]);
    expect(config).not.toHaveProperty("jsPlugins");
    expect(config.plugins).toEqual(["eslint", "oxc", "typescript", "import", "react", "vue"]);
    expect(config).not.toHaveProperty("categories");
    expect(config.options).toEqual({ typeAware: true });
  });

  it("turns the resident rules off by default", () => {
    const config = JSON.parse(generateOxlintConfig()) as Record<string, unknown>;
    const rules = config.rules as Record<string, unknown>;

    expect(config.categories).toBeUndefined();
    expect(Object.keys(rules)).toHaveLength(214);
    expect(Object.values(rules).every(value => value === 0)).toBe(true);
  });

  it("embeds the object preset returned by pawoverOxlint", () => {
    const config = JSON.parse(generateOxlintConfig({ react: true })) as Record<string, unknown>;
    const { $schema: schemaValue, ...preset } = config;

    expect(schemaValue).toBe(schema);
    expect(preset).toEqual(pawoverOxlint({ react: true }));
  });

  it("omits options when type-aware rules are disabled", () => {
    const config = JSON.parse(generateOxlintConfig({ typescript: { typeAware: false } })) as Record<string, unknown>;

    expect(config.options).toBeUndefined();
    expect(config.plugins).toEqual(["eslint", "oxc", "typescript"]);
  });

  it("serializes with two-space indentation", () => {
    const lines = generateOxlintConfig().split("\n");

    expect(lines[0]).toBe("{");
    expect(lines[1]).toMatch(/^ {2}"\$schema":/);
  });
});

describe("pawover-oxlint cli generation", () => {
  let workDir: string;

  beforeAll(() => {
    mkdirSync(".cache", { recursive: true });
    workDir = mkdtempSync(join(".cache", "pawover-oxlint-"));
  });

  afterAll(() => {
    rmSync(workDir, { force: true, recursive: true });
  });

  it("prints the generated JSON by default", () => {
    const result = runCli([]);
    const config = JSON.parse(result.stdout) as Record<string, unknown>;

    expect(result.status).toBe(0);
    expect(config.$schema).toBe(schema);
    expect(config).not.toHaveProperty("jsPlugins");
    expect(config.categories).toBeUndefined();
    expect(result.stderr).toBe("");
  });

  it("enables javascript rules with --javascript", () => {
    const result = runCli(["--javascript"]);
    const config = JSON.parse(result.stdout) as Record<string, unknown>;

    expect(result.status).toBe(0);
    expect(config.categories).toBeUndefined();
    expect(config.rules).toMatchObject({ "eslint/no-debugger": 2 });
  });

  it("mentions --javascript in --help", () => {
    const result = runCli(["--help"]);

    expect(result.status).toBe(0);
    expect(result.stdout).toContain("--javascript");
  });

  it("writes the generated JSON with --out", () => {
    const target = join(workDir, "nested", ".oxlintrc.json");
    mkdirSync(dirname(target), { recursive: true });

    const result = runCli(["--out", target]);
    const written = JSON.parse(readFileSync(target, "utf8")) as Record<string, unknown>;
    const expected = JSON.parse(generateOxlintConfig()) as Record<string, unknown>;

    expect(result.status).toBe(0);
    expect(written).toEqual(expected);
    expect(result.stdout).toBe("");
  });

  it("exits with 1 when the output directory is missing", () => {
    const result = runCli(["--out", join(workDir, "missing", ".oxlintrc.json")]);

    expect(result.status).toBe(1);
    expect(result.stderr.length).toBeGreaterThan(0);
  });

  it("checks the generated config with --check", () => {
    const result = runCli(["--check"]);

    expect(result.status).toBe(0);
    expect((JSON.parse(result.stdout) as Record<string, unknown>).$schema).toBe(schema);
  });

  it("loads the fully enabled config through oxlint --print-config", () => {
    const configPath = join(workDir, "full.oxlintrc.json");
    writeFileSync(configPath, generateOxlintConfig({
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
    }));

    const result = spawnSync(
      process.execPath,
      [resolve("node_modules/oxlint/bin/oxlint"), "-c", configPath, "--print-config"],
      { encoding: "utf8" },
    );

    expect(result.status).toBe(0);
  });

  it("writes and checks the same file with --out and --check", () => {
    const target = join(workDir, "checked files", ".oxlintrc.json");
    mkdirSync(dirname(target), { recursive: true });

    const result = runCli(["--out", target, "--check"]);

    expect(result.status).toBe(0);
    expect(existsSync(target)).toBe(true);
  });

  it("exits with 1 when oxlint cannot be started during --check", () => {
    const result = runCli(["--check"], { pathValue: "" });

    expect(result.status).toBe(1);
    expect(result.stderr.length).toBeGreaterThan(0);
  });
});

describe("pawover-oxlint cli CommonJS guard", () => {
  let workDir: string;

  beforeAll(() => {
    mkdirSync(".cache", { recursive: true });
    workDir = mkdtempSync(join(".cache", "pawover-oxlint-cjs-"));
  });

  afterAll(() => {
    rmSync(workDir, { force: true, recursive: true });
  });

  it("warns but still writes oxlint.config.ts in a CommonJS project", () => {
    const project = join(workDir, "cjs");
    mkdirSync(project, { recursive: true });
    writeFileSync(join(project, "package.json"), JSON.stringify({ name: "cjs-fixture", private: true }));
    const target = resolve(project, "oxlint.config.ts");

    const result = runCli(["--out", target], { cwd: project });

    expect(result.status).toBe(0);
    expect(result.stderr).toContain("警告");
    expect(result.stderr).toContain("ESM");
    expect(result.stderr).toContain("CommonJS");
    expect(existsSync(target)).toBe(true);
    expect(JSON.parse(readFileSync(target, "utf8"))).toMatchObject({ $schema: schema });
  });

  it("writes a JSON config in a CommonJS project without warning", () => {
    const project = join(workDir, "cjs-json");
    mkdirSync(project, { recursive: true });
    writeFileSync(join(project, "package.json"), JSON.stringify({ name: "cjs-json", private: true }));
    const target = resolve(project, ".oxlintrc.json");

    const result = runCli(["--out", target], { cwd: project });

    expect(result.status).toBe(0);
    expect(result.stderr).not.toContain("警告");
    expect(existsSync(target)).toBe(true);
  });

  it("writes oxlint.config.ts in an ESM project without warning", () => {
    const project = join(workDir, "esm");
    mkdirSync(project, { recursive: true });
    writeFileSync(join(project, "package.json"), JSON.stringify({ name: "esm-fixture", private: true, type: "module" }));
    const target = resolve(project, "oxlint.config.ts");

    const result = runCli(["--out", target], { cwd: project });

    expect(result.status).toBe(0);
    expect(result.stderr).not.toContain("警告");
    expect(existsSync(target)).toBe(true);
  });
});
