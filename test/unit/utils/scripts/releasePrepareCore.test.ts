import { describe, expect, it } from "vitest";
import {
  buildReleasePrBody,
  classifyReleaseConflict,
  compareVersionTriples,
  isReleaseMetadataPath,
  isWhitelistedReleasePath,
  normalizeVersionBase,
  parseSourceShaFromPrBody,
  resolveConflictAction,
  stripPackagePrerelease,
} from "../../../../scripts/releasePrepareCore.ts";

const SOURCE_SHA = "a".repeat(40);

describe("conflict classification", () => {
  it("classifies package manifests, pre archive and review-state", () => {
    expect(classifyReleaseConflict("package.json")).toBe("package-version");
    expect(classifyReleaseConflict("packages/utils/package.json")).toBe("package-version");
    expect(classifyReleaseConflict(".changeset/pre/foo.md")).toBe("pre-archive");
    expect(classifyReleaseConflict(".intent/review-state.json")).toBe("review-state");
    expect(classifyReleaseConflict("packages/utils/src/index.ts")).toBe("unexpected");
    expect(classifyReleaseConflict("CHANGELOG.md")).toBe("unexpected");
  });

  it("maps conflicts to deterministic actions", () => {
    expect(resolveConflictAction("package.json", false)).toBe("write-feature");
    expect(resolveConflictAction(".changeset/pre/foo.md", true)).toBe("write-feature");
    expect(resolveConflictAction(".changeset/pre/foo.md", false)).toBe("remove");
    expect(resolveConflictAction(".intent/review-state.json", true)).toBe("defer-review-state");
    expect(resolveConflictAction("packages/utils/src/index.ts", true)).toBe("abort");
    expect(resolveConflictAction("CHANGELOG.md", true)).toBe("abort");
    expect(resolveConflictAction(".changeset/README.md", true, true)).toBe("write-feature");
    expect(resolveConflictAction("scripts/removed.ts", false, true)).toBe("remove");
    expect(resolveConflictAction("packages/utils/src/index.ts", true, false)).toBe("abort");
  });

  it("allows only release metadata in main/feature diff guards", () => {
    expect(isReleaseMetadataPath("package.json")).toBe(true);
    expect(isReleaseMetadataPath("packages/types/package.json")).toBe(true);
    expect(isReleaseMetadataPath(".changeset/pre/a.md")).toBe(true);
    expect(isReleaseMetadataPath(".intent/review-state.json")).toBe(true);
    expect(isReleaseMetadataPath("packages/types/CHANGELOG.md")).toBe(false);
    expect(isReleaseMetadataPath("site/api/utils/index.md")).toBe(false);
    expect(isReleaseMetadataPath("scripts/releasePrepareCore.ts")).toBe(false);
  });

  it("shares the intent whitelist for release metadata", () => {
    expect(isWhitelistedReleasePath("package.json")).toBe(true);
    expect(isWhitelistedReleasePath("packages/utils/CHANGELOG.md")).toBe(true);
    expect(isWhitelistedReleasePath("site/api/utils/index.md")).toBe(true);
    expect(isWhitelistedReleasePath("packages/utils/src/index.ts")).toBe(false);
  });
});

describe("version stripping and comparison", () => {
  it("strips prerelease suffixes and preserves other fields", () => {
    const source = `${JSON.stringify({ name: "@pawover/kit-hooks", version: "0.3.0-alpha.7", exports: { ".": "./entry.js" } }, null, 2)}\n`;
    const result = stripPackagePrerelease(source);

    expect(result.status).toBe("stripped");
    expect(result.oldVersion).toBe("0.3.0-alpha.7");
    expect(result.version).toBe("0.3.0");
    expect(JSON.parse(result.content)).toEqual({ name: "@pawover/kit-hooks", version: "0.3.0", exports: { ".": "./entry.js" } });
    expect(result.content.endsWith("\n")).toBe(true);
  });

  it("reports unchanged for stable versions and rejects malformed versions", () => {
    const stable = `${JSON.stringify({ name: "@pawover/kit", version: "1.8.0" }, null, 2)}\n`;

    expect(stripPackagePrerelease(stable)).toMatchObject({ status: "unchanged", version: "1.8.0" });
    expect(() => stripPackagePrerelease(JSON.stringify({ name: "x", version: "1.8" }))).toThrow(/非法版本号/);
    expect(() => normalizeVersionBase("v1.8.0")).toThrow(/非法版本号/);
  });

  it("compares triples and ignores prerelease suffixes", () => {
    expect(compareVersionTriples("1.8.0", "1.8.0-alpha.1")).toBe(0);
    expect(compareVersionTriples("1.8.1-alpha.0", "1.8.0")).toBe(1);
    expect(compareVersionTriples("1.7.9", "1.8.0-alpha.1")).toBe(-1);
  });
});

describe("stable PR body", () => {
  it("embeds the tested source SHA and version list for deterministic refresh", () => {
    const body = buildReleasePrBody({
      sourceSha: SOURCE_SHA,
      versions: [
        { name: "@pawover/kit", version: "1.8.0" },
        { name: "@pawover/kit-utils", version: "1.3.0" },
      ],
    });

    expect(parseSourceShaFromPrBody(body)).toBe(SOURCE_SHA);
    expect(body).toContain("auto-merge");
    expect(body).toContain("Approve");
    expect(body).toContain("请勿手动点击 Squash / Rebase merge");
    expect(body).toContain("@pawover/kit@1.8.0");
    expect(body).toContain("@pawover/kit-utils@1.3.0");
  });

  it("returns null when PR body has no tested SHA", () => {
    expect(parseSourceShaFromPrBody("nothing")).toBeNull();
    expect(parseSourceShaFromPrBody("Tested-Source-SHA: not-a-sha")).toBeNull();
  });
});
