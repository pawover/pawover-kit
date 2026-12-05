import { spawnSync } from "node:child_process";
import { resolve } from "node:path";
import { pawoverOxlint } from "@pawover/kit-oxlint-rules";
import { describe, expect, it } from "vitest";

const cli = resolve("packages/oxlint-rules/src/cli.ts");

describe("pawoverOxlint", () => {
  it("returns a JSON-serializable config with base native plugins", () => {
    const config = pawoverOxlint();

    expect(config.plugins).toEqual(["eslint", "oxc"]);
    expect(config.rules).toEqual({});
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
