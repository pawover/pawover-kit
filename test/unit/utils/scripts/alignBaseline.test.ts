import { describe, expect, it } from "vitest";
import { isVersionAhead, patchPackageVersion } from "../../../../scripts/alignBaseline.ts";

const PACKAGE_CONTENT = [
  "{",
  '  "name": "@pawover/kit-utils",',
  '  "version": "1.1.1-alpha.0",',
  '  "scripts": {',
  '    "build": "tsdown"',
  "  },",
  '  "devDependencies": {',
  '    "@pawover/kit-internal": "workspace:*"',
  "  }",
  "}",
  "",
].join("\n");

describe("isVersionAhead", () => {
  it("compares major, minor and patch bases while ignoring prerelease", () => {
    expect(isVersionAhead("1.1.1-alpha.0", "1.1.1")).toBe(false);
    expect(isVersionAhead("1.2.0-alpha.0", "1.1.1")).toBe(true);
    expect(isVersionAhead("1.0.0", "1.1.1")).toBe(false);
    expect(isVersionAhead("2.0.0", "1.9.9")).toBe(true);
  });

  it("returns false for invalid current versions", () => {
    expect(isVersionAhead(undefined, "1.0.0")).toBe(false);
    expect(isVersionAhead("abc", "1.0.0")).toBe(false);
  });
});

describe("patchPackageVersion", () => {
  it("should only replace version and keep key order and other fields", () => {
    const result = patchPackageVersion(PACKAGE_CONTENT, "1.1.1");

    expect(result.status).toBe("patched");
    if (result.status !== "patched") {
      return;
    }

    const parsed = JSON.parse(result.content);

    expect(Object.keys(parsed)).toEqual(["name", "version", "scripts", "devDependencies"]);
    expect(parsed.version).toBe("1.1.1");
    expect(parsed.scripts).toEqual({ build: "tsdown" });
    expect(parsed.devDependencies).toEqual({ "@pawover/kit-internal": "workspace:*" });
    expect(result.name).toBe("@pawover/kit-utils");
    expect(result.version).toBe("1.1.1");
  });

  it("should serialize with two-space indentation and a trailing newline", () => {
    const compact = JSON.stringify({ name: "x", version: "1.0.0-alpha.0" });
    const result = patchPackageVersion(compact, "1.0.0");

    expect(result.status).toBe("patched");
    if (result.status !== "patched") {
      return;
    }

    expect(result.content).toBe(`${JSON.stringify({ name: "x", version: "1.0.0" }, null, 2)}\n`);
  });

  it("should report unchanged when versions match", () => {
    expect(patchPackageVersion(PACKAGE_CONTENT, "1.1.1-alpha.0")).toEqual({ status: "unchanged" });
  });

  it("should skip when the main version is not a non-empty string", () => {
    expect(patchPackageVersion(PACKAGE_CONTENT, undefined).status).toBe("skipped");
    expect(patchPackageVersion(PACKAGE_CONTENT, 1).status).toBe("skipped");
    expect(patchPackageVersion(PACKAGE_CONTENT, "").status).toBe("skipped");
  });

  it("should skip when the main version is not a valid version", () => {
    for (const invalid of ["abc", " ", "1.0", "v1.0.0", "1.0.0abc"]) {
      expect(patchPackageVersion(PACKAGE_CONTENT, invalid).status).toBe("skipped");
    }
  });

  it("should skip when the feature version base is ahead of main", () => {
    expect(patchPackageVersion(PACKAGE_CONTENT, "1.0.0").status).toBe("skipped");
    expect(patchPackageVersion(PACKAGE_CONTENT, "1.1.0").status).toBe("skipped");
  });

  it("should patch when the feature version base is at or below main", () => {
    expect(patchPackageVersion(PACKAGE_CONTENT, "1.1.1").status).toBe("patched");
    expect(patchPackageVersion(PACKAGE_CONTENT, "2.0.0").status).toBe("patched");
  });

  it("replays the 1.7.0 stale baseline: 0.3.0-alpha.10 aligns to 0.4.0", () => {
    const stale = {
      name: "@pawover/kit-eslint-rules",
      version: "0.3.0-alpha.10",
    };
    const result = patchPackageVersion(JSON.stringify(stale), "0.4.0");

    expect(result.status).toBe("patched");
    if (result.status === "patched") {
      expect(JSON.parse(result.content).version).toBe("0.4.0");
    }
  });

  it("aligns a same-base prerelease cycle back to the stable base", () => {
    const result = patchPackageVersion(PACKAGE_CONTENT, "1.1.1");

    expect(result.status).toBe("patched");
    if (result.status === "patched") {
      expect(JSON.parse(result.content).version).toBe("1.1.1");
    }
  });
});
