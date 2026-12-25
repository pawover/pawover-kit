import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  findRootPackageChangesets,
  frontmatterPackageNames,
  isMainTarget,
  isReleaseMergePr,
  pendingChangesets,
} from "../../../../scripts/verifyReleasePlan.ts";

const STABLE_VERSIONS = ["1.7.0", "0.3.0", "0.2.0", "0.1.0", "0.2.0", "1.2.0", "0.1.0", "0.2.0"];

const RELEASE_MERGE_ENV = {
  GITHUB_HEAD_REF: "release-main",
  GITHUB_BASE_REF: "main",
  PR_HEAD_REPO: "pawover/pawover-kit",
  GITHUB_REPOSITORY: "pawover/pawover-kit",
};

describe("isReleaseMergePr", () => {
  it("allows a release-main PR into main from this repository with stable versions", () => {
    expect(isReleaseMergePr(RELEASE_MERGE_ENV, STABLE_VERSIONS)).toBe(true);
  });

  it("rejects a release-main PR that still carries a prerelease version", () => {
    expect(isReleaseMergePr(RELEASE_MERGE_ENV, ["1.7.0", "0.3.0-alpha.1"])).toBe(false);
  });

  it("rejects other head branches even when every version is stable", () => {
    expect(isReleaseMergePr({ ...RELEASE_MERGE_ENV, GITHUB_HEAD_REF: "feature" }, STABLE_VERSIONS)).toBe(false);
  });

  it("rejects a release-main PR targeting a base other than main", () => {
    expect(isReleaseMergePr({ ...RELEASE_MERGE_ENV, GITHUB_BASE_REF: "feature" }, STABLE_VERSIONS)).toBe(false);
  });

  it("rejects when the pull request head repository is missing", () => {
    expect(isReleaseMergePr({ ...RELEASE_MERGE_ENV, PR_HEAD_REPO: "" }, STABLE_VERSIONS)).toBe(false);
  });

  it("rejects a pull request from a fork that reuses the release-main branch name", () => {
    expect(isReleaseMergePr({ ...RELEASE_MERGE_ENV, PR_HEAD_REPO: "someone/pawover-kit" }, STABLE_VERSIONS)).toBe(false);
  });

  it("rejects when the release merge environment is missing", () => {
    expect(isReleaseMergePr({}, STABLE_VERSIONS)).toBe(false);
  });

  it("rejects an empty version list instead of treating it as stable", () => {
    expect(isReleaseMergePr(RELEASE_MERGE_ENV, [])).toBe(false);
  });
});

describe("frontmatter root-package guard", () => {
  it("extracts package names from standard changeset frontmatter", () => {
    const content = [
      "---",
      '"@pawover/kit-utils": patch',
      '"@pawover/kit-hooks": minor',
      "---",
      "",
      "描述",
    ].join("\n");

    expect(frontmatterPackageNames(content)).toEqual(["@pawover/kit-utils", "@pawover/kit-hooks"]);
  });

  it("supports list-style release frontmatter and ignores body text", () => {
    const content = [
      "---",
      "- \"@pawover/kit-types\": patch",
      "- '@pawover/kit-zod': minor",
      "---",
      '"@pawover/kit": major',
    ].join("\n");

    expect(frontmatterPackageNames(content)).toEqual(["@pawover/kit-types", "@pawover/kit-zod"]);
  });

  it("returns no names when frontmatter is missing or malformed", () => {
    expect(frontmatterPackageNames("# no frontmatter\n\"@pawover/kit\": patch")).toEqual([]);
    expect(frontmatterPackageNames("---\n\"@pawover/kit\": patch\n")).toEqual([]);
  });

  it("finds changesets that reference the root package and ignores valid ones", () => {
    const files = [
      { name: "good.md", content: "---\n\"@pawover/kit-utils\": patch\n---\n" },
      { name: "bad.md", content: "---\n\"@pawover/kit\": minor\n---\n" },
      { name: "bad-list.md", content: "---\n- '@pawover/kit': minor\n---\n" },
    ];

    expect(findRootPackageChangesets(files, "@pawover/kit")).toEqual(["bad.md", "bad-list.md"]);
  });

  it("lists only root markdown changesets, excluding README and pre archive", () => {
    const dir = mkdtempSync(join(tmpdir(), "release-plan-"));
    try {
      writeFileSync(join(dir, "a.md"), "---\n\"@pawover/kit-utils\": patch\n---\n");
      writeFileSync(join(dir, "README.md"), "说明");
      writeFileSync(join(dir, "notes.txt"), "x");
      expect(pendingChangesets(dir)).toEqual(["a.md"]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe("isMainTarget", () => {
  it("detects push on main and pull requests targeting main", () => {
    expect(isMainTarget({ GITHUB_REF_NAME: "main" })).toBe(true);
    expect(isMainTarget({ GITHUB_BASE_REF: "main" })).toBe(true);
    expect(isMainTarget({ GITHUB_REF_NAME: "feature", GITHUB_BASE_REF: "feature" })).toBe(false);
    expect(isMainTarget({})).toBe(false);
  });
});
