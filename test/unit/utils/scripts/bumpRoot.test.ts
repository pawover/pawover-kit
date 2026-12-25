import { describe, expect, it } from "vitest";
import {
  applyBump,
  bumpType,
  computeRootVersion,
  getPreCount,
  isSnapshotFresh,
  parseTriple,
  readBaselineSnapshot,
  resolveOldVersion,
  resolveStableBase,
} from "../../../../scripts/bumpRoot.ts";
import type { BumpType } from "../../../../scripts/bumpRoot.ts";
import type { BaselineSnapshot } from "../../../../scripts/alignBaseline.ts";

const MAIN_BASE = "1.4.0";

function rootVersion (currentRoot: string, bump: BumpType, preTag: string | null = "alpha"): string {
  return computeRootVersion({ mainBase: MAIN_BASE, currentRoot, bump, preTag });
}

describe("computeRootVersion", () => {
  it("bumps the main baseline for the first minor of a cycle", () => {
    expect(rootVersion("1.4.0", "minor")).toBe("1.5.0-alpha.0");
  });

  it("keeps the base for the second consecutive minor and increments the count", () => {
    expect(rootVersion("1.5.0-alpha.0", "minor")).toBe("1.5.0-alpha.1");
  });

  it("keeps the base for the third consecutive minor and increments the count", () => {
    expect(rootVersion("1.5.0-alpha.1", "minor")).toBe("1.5.0-alpha.2");
  });

  it("resets the count when a minor raises the base after a patch", () => {
    expect(rootVersion("1.4.1-alpha.1", "minor")).toBe("1.5.0-alpha.0");
  });

  it("resets the count when a minor raises the main baseline", () => {
    expect(computeRootVersion({
      mainBase: "1.7.0",
      currentRoot: "1.7.0-alpha.8",
      bump: "minor",
      preTag: "alpha",
    })).toBe("1.8.0-alpha.0");
  });

  it("keeps the raised base when a patch follows a minor", () => {
    expect(rootVersion("1.5.0-alpha.2", "patch")).toBe("1.5.0-alpha.3");
  });

  it("resets the count when a major raises the base", () => {
    expect(rootVersion("1.5.0-alpha.3", "major")).toBe("2.0.0-alpha.0");
  });

  it("resets the count when a major raises the base from alpha.0", () => {
    expect(rootVersion("1.5.0-alpha.0", "major")).toBe("2.0.0-alpha.0");
  });

  it("resets the count when the pre tag changes", () => {
    expect(rootVersion("1.5.0-alpha.4", "patch", "beta")).toBe("1.5.0-beta.0");
  });

  it("keeps an already over-bumped base without raising it again", () => {
    expect(rootVersion("1.6.0-alpha.5", "minor")).toBe("1.6.0-alpha.6");
  });

  it("strips the prerelease for a stable release after a patch", () => {
    expect(rootVersion("1.4.1-alpha.1", "patch", null)).toBe("1.4.1");
  });

  it("keeps the raised base for a stable release after a minor", () => {
    expect(rootVersion("1.5.0-alpha.2", "minor", null)).toBe("1.5.0");
  });

  it("strips the prerelease for graduation without applying the bump", () => {
    expect(computeRootVersion({
      mainBase: "1.5.0",
      currentRoot: "1.5.0-alpha.5",
      bump: "patch",
      preTag: null,
    })).toBe("1.5.0");
  });

  it("strips the prerelease for graduation even with a minor changeset", () => {
    expect(computeRootVersion({
      mainBase: "1.5.0",
      currentRoot: "1.5.0-alpha.5",
      bump: "minor",
      preTag: null,
    })).toBe("1.5.0");
  });

  it("bumps a stable version normally when it is already graduated", () => {
    expect(computeRootVersion({
      mainBase: "1.5.0",
      currentRoot: "1.5.0",
      bump: "patch",
      preTag: null,
    })).toBe("1.5.1");
  });

  it("keeps graduation at or above the main baseline when the feature is behind", () => {
    expect(computeRootVersion({
      mainBase: "1.6.0",
      currentRoot: "1.5.0-alpha.5",
      bump: "patch",
      preTag: null,
    })).toBe("1.6.0");
  });

  it("starts at alpha.0 when the main baseline is already in sync", () => {
    expect(rootVersion("1.4.0", "minor")).toBe("1.5.0-alpha.0");
  });

  it("bumps a patch from the main baseline for a new cycle", () => {
    expect(computeRootVersion({ mainBase: "1.4.1", currentRoot: "1.4.1", bump: "patch", preTag: "alpha" })).toBe("1.4.2-alpha.0");
  });

  it("returns the current version unchanged when no subpackage bumped", () => {
    expect(rootVersion("1.5.0-alpha.2", "none")).toBe("1.5.0-alpha.2");
  });

  it("strips a prerelease main baseline and resets when the base rises", () => {
    expect(computeRootVersion({ mainBase: "1.4.0-alpha.2", currentRoot: "1.4.0-alpha.2", bump: "minor", preTag: "alpha" })).toBe("1.5.0-alpha.0");
  });

  it("keeps three successive minors inside one minor of the main baseline", () => {
    const first = rootVersion("1.4.0", "minor");
    const second = rootVersion(first, "minor");
    const third = rootVersion(second, "minor");

    expect([first, second, third]).toEqual(["1.5.0-alpha.0", "1.5.0-alpha.1", "1.5.0-alpha.2"]);
  });

  it("replays patch, patch, minor, patch, patch, minor resetting the count per base", () => {
    const bumps: BumpType[] = ["patch", "patch", "minor", "patch", "patch", "minor"];
    let current = "1.4.0";

    for (const bump of bumps) {
      current = rootVersion(current, bump);
    }

    expect(current).toBe("1.5.0-alpha.3");
    expect(rootVersion(current, "minor", null)).toBe("1.5.0");
  });
});

describe("resolveStableBase", () => {
  it("prefers the remote main ref", () => {
    expect(resolveStableBase({ remoteMain: "1.6.0", localMain: "1.5.0", currentRoot: "1.6.0-alpha.2" })).toEqual({
      version: "1.6.0",
      source: "remote-main",
    });
  });

  it("falls back to the local main ref when remote main is missing", () => {
    expect(resolveStableBase({ localMain: "1.6.0", currentRoot: "1.6.0-alpha.2" })).toEqual({
      version: "1.6.0",
      source: "local-main",
    });
  });

  it("falls back to the current base when neither main ref exists", () => {
    expect(resolveStableBase({ currentRoot: "1.6.0-alpha.2" })).toEqual({
      version: "1.6.0",
      source: "current",
    });
  });
});

describe("bumpType", () => {
  it("reports major, minor or patch from the leading numbers", () => {
    expect(bumpType("1.4.0", "2.0.0")).toBe("major");
    expect(bumpType("1.4.0", "1.5.0")).toBe("minor");
    expect(bumpType("1.4.0", "1.4.1")).toBe("patch");
  });

  it("reports patch when only the pre count changes", () => {
    expect(bumpType("1.5.0-alpha.2", "1.5.0-alpha.3")).toBe("patch");
  });

  it("reports none when the version is unchanged", () => {
    expect(bumpType("1.5.0-alpha.2", "1.5.0-alpha.2")).toBe("none");
  });
});

describe("version helpers", () => {
  it("exposes the pure helpers as functions", () => {
    expect(parseTriple).toBeTypeOf("function");
    expect(getPreCount).toBeTypeOf("function");
    expect(applyBump).toBeTypeOf("function");
    expect(computeRootVersion).toBeTypeOf("function");
    expect(resolveStableBase).toBeTypeOf("function");
    expect(bumpType).toBeTypeOf("function");
  });

  it("parses the triple and the pre count", () => {
    expect(parseTriple("1.4.0-alpha.2")).toEqual([1, 4, 0]);
    expect(getPreCount("1.4.0-alpha.2")).toBe(2);
    expect(getPreCount("1.4.0")).toBeNull();
  });

  it("applies each bump type to the stripped base", () => {
    expect(applyBump("1.4.0", "major")).toBe("2.0.0");
    expect(applyBump("1.4.0", "minor")).toBe("1.5.0");
    expect(applyBump("1.4.0", "patch")).toBe("1.4.1");
  });
});

describe("aligned baseline replay", () => {
  const snapshot: BaselineSnapshot = {
    base: "b".repeat(40),
    head: "c".repeat(40),
    versions: {
      "package.json": "1.8.0",
      "packages/eslint-rules/package.json": "0.4.0",
      "packages/utils/package.json": "1.3.0",
    },
  };

  it("prefers the aligned snapshot over git HEAD when resolving old versions", () => {
    expect(resolveOldVersion("package.json", snapshot, () => "1.7.0-alpha.9")).toBe("1.8.0");
    expect(resolveOldVersion("packages/hooks/package.json", snapshot, () => "0.2.0-alpha.7")).toBe("0.2.0-alpha.7");
    expect(resolveOldVersion("package.json", null, () => "1.7.0-alpha.9")).toBe("1.7.0-alpha.9");
  });

  it("returns null when the baseline snapshot is missing or malformed", () => {
    expect(readBaselineSnapshot("nonexistent/.cache/align-baseline.json")).toBeNull();
  });

  it("rejects stale snapshots by head/base and validates a fresh one", () => {
    const fresh = {
      base: "a".repeat(40),
      head: "c".repeat(40),
      versions: { "package.json": "1.8.0" },
    };

    expect(isSnapshotFresh(fresh, "c".repeat(40), () => true)).toBe(true);
    expect(isSnapshotFresh(fresh, "d".repeat(40), () => true)).toBe(false);
    expect(isSnapshotFresh(fresh, "c".repeat(40), () => false)).toBe(false);
    expect(isSnapshotFresh({ ...fresh, head: "not-a-sha" }, "c".repeat(40), () => true)).toBe(false);
    expect(isSnapshotFresh({ ...fresh, base: "not-a-sha" }, "c".repeat(40), () => true)).toBe(false);
  });

  it("replays 1.8.0 stale baseline: patch on aligned 0.4.0 is not misread as minor", () => {
    const oldVersion = resolveOldVersion("packages/eslint-rules/package.json", snapshot, () => "0.3.0-alpha.10");
    const newVersion = "0.4.1-alpha.0";

    expect(bumpType(oldVersion, newVersion)).toBe("patch");
    expect(computeRootVersion({
      mainBase: "1.8.0",
      currentRoot: "1.8.0",
      bump: "patch",
      preTag: "alpha",
    })).toBe("1.8.1-alpha.0");
  });

  it("replays 1.8.0 stale baseline: minor from 0.4.0 yields root 1.9.0-alpha.0", () => {
    const oldVersion = resolveOldVersion("packages/eslint-rules/package.json", snapshot, () => "0.3.0-alpha.10");

    expect(bumpType(oldVersion, "0.5.0-alpha.0")).toBe("minor");
    expect(computeRootVersion({
      mainBase: "1.8.0",
      currentRoot: "1.8.0",
      bump: "minor",
      preTag: "alpha",
    })).toBe("1.9.0-alpha.0");
  });

  it("keeps mid-cycle feature base ahead of main without resetting pre count regression", () => {
    const ahead: BaselineSnapshot = {
      base: "b".repeat(40),
      head: "c".repeat(40),
      versions: {
        "package.json": "1.5.0-alpha.2",
        "packages/utils/package.json": "1.5.0-alpha.2",
      },
    };

    expect(resolveOldVersion("package.json", ahead, () => "1.4.0")).toBe("1.5.0-alpha.2");
    expect(computeRootVersion({
      mainBase: "1.4.0",
      currentRoot: resolveOldVersion("package.json", ahead, () => "1.4.0"),
      bump: "minor",
      preTag: "alpha",
    })).toBe("1.5.0-alpha.3");
  });
});
