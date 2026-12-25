import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import {
  analyzeConsumedChangesets,
  findRootPackageChangesets,
  frontmatterPackageNames,
  isEmptyChangeset,
  isMainTarget,
  isReleaseMergePr,
  isRootChangesetFile,
  isVersionCommitFile,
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

describe("version commit / changeset consumption", () => {
  const change = (status: string, file: string) => ({ status, file });

  it("recognizes only root non-README changeset files and version metadata files", () => {
    expect(isRootChangesetFile(".changeset/foo.md")).toBe(true);
    expect(isRootChangesetFile(".changeset/README.md")).toBe(false);
    expect(isRootChangesetFile(".changeset/pre/foo.md")).toBe(false);
    expect(isVersionCommitFile("package.json")).toBe(true);
    expect(isVersionCommitFile("packages/utils/CHANGELOG.md")).toBe(true);
    expect(isVersionCommitFile(".changeset/pre/foo.md")).toBe(true);
    expect(isVersionCommitFile(".intent/review-state.json")).toBe(true);
    expect(isVersionCommitFile("packages/utils/src/index.ts")).toBe(false);
    expect(isVersionCommitFile("site/api/utils/index.md")).toBe(false);
  });

  it("detects empty changesets (add --empty) only when frontmatter has no package entries", () => {
    expect(isEmptyChangeset("---\n{}\n---\n\n")).toBe(true);
    expect(isEmptyChangeset("---\n{}\n---\n\nNo release needed\n")).toBe(true);
    expect(isEmptyChangeset("---\n---\n\n")).toBe(true);
    expect(isEmptyChangeset("---\n# comment\n{}\n---\n")).toBe(true);
    // 非空 changeset（对象键 / list 形式 / 生产 frontmatter）
    expect(isEmptyChangeset("---\n\"@pawover/kit-utils\": patch\n---\n\nchange\n")).toBe(false);
    expect(isEmptyChangeset("---\n- \"@pawover/kit-types\": minor\n---\n\nchange\n")).toBe(false);
    // 非 frontmatter / 未闭合 frontmatter 保守视为非空
    expect(isEmptyChangeset("no frontmatter")).toBe(false);
    expect(isEmptyChangeset("---\n{}\n")).toBe(false);
  });

  it("treats a version bump commit as consumed only when root changesets are deleted in a metadata-only commit", () => {
    const commits = [
      { sha: "s1", changes: [change("A", "packages/utils/src/index.ts"), change("A", ".changeset/feat.md")] },
      {
        sha: "v1",
        packageVersionChanged: true,
        changes: [
          change("M", "packages/utils/package.json"),
          change("M", "packages/utils/CHANGELOG.md"),
          change("D", ".changeset/feat.md"),
          change("A", ".changeset/pre/feat.md"),
        ],
      },
    ];

    expect(analyzeConsumedChangesets(commits, ["utils"])).toEqual({
      versionCommitShas: ["v1"],
      uncoveredDirs: [],
    });
  });

  it("rejects a metadata-only commit that deletes root changesets without changing any package version", () => {
    const commits = [
      { sha: "s1", changes: [change("A", "packages/utils/src/index.ts"), change("A", ".changeset/feat.md")] },
      {
        sha: "fake",
        packageVersionChanged: false,
        changes: [
          change("D", ".changeset/feat.md"),
          change("M", ".changeset/README.md"),
          change("A", ".changeset/pre/feat.md"),
        ],
      },
    ];

    expect(analyzeConsumedChangesets(commits, ["utils"])).toEqual({
      versionCommitShas: [],
      uncoveredDirs: ["utils"],
    });
  });

  it("accepts a version commit deleting only empty changesets (changeset add --empty) without version changes", () => {
    const commits = [
      { sha: "s1", changes: [change("M", "packages/utils/src/index.ts"), change("A", ".changeset/empty.md")] },
      {
        sha: "v-empty",
        packageVersionChanged: false,
        deletedRootChangesetsAllEmpty: true,
        changes: [
          change("D", ".changeset/empty.md"),
          change("A", ".changeset/pre/empty.md"),
          change("M", ".intent/review-state.json"),
        ],
      },
    ];

    expect(analyzeConsumedChangesets(commits, ["utils"])).toEqual({
      versionCommitShas: ["v-empty"],
      uncoveredDirs: [],
    });
  });

  it("still rejects a non-empty changeset deleted without version change, and mixed empty+non-empty deletions", () => {
    const nonEmptyWithoutVersion = [
      { sha: "s1", changes: [change("M", "packages/utils/src/index.ts"), change("A", ".changeset/feat.md")] },
      {
        sha: "fake",
        packageVersionChanged: false,
        deletedRootChangesetsAllEmpty: false,
        changes: [change("D", ".changeset/feat.md"), change("A", ".changeset/pre/feat.md")],
      },
    ];
    const mixed = [
      { sha: "s1", changes: [change("M", "packages/utils/src/index.ts")] },
      {
        sha: "fake-mixed",
        packageVersionChanged: false,
        deletedRootChangesetsAllEmpty: false,
        changes: [
          change("D", ".changeset/empty.md"),
          change("D", ".changeset/feat.md"),
          change("A", ".changeset/pre/empty.md"),
          change("A", ".changeset/pre/feat.md"),
        ],
      },
    ];

    expect(analyzeConsumedChangesets(nonEmptyWithoutVersion, ["utils"])).toEqual({
      versionCommitShas: [],
      uncoveredDirs: ["utils"],
    });
    expect(analyzeConsumedChangesets(mixed, ["utils"])).toEqual({
      versionCommitShas: [],
      uncoveredDirs: ["utils"],
    });
  });

  it("blocks source changes added after an empty-changeset version commit", () => {
    const commits = [
      { sha: "s1", changes: [change("M", "packages/utils/src/index.ts")] },
      {
        sha: "v-empty",
        packageVersionChanged: false,
        deletedRootChangesetsAllEmpty: true,
        changes: [change("D", ".changeset/empty.md"), change("M", ".intent/review-state.json")],
      },
      { sha: "late", changes: [change("M", "packages/utils/src/array.ts")] },
    ];

    expect(analyzeConsumedChangesets(commits, ["utils"])).toEqual({
      versionCommitShas: ["v-empty"],
      uncoveredDirs: ["utils"],
    });
  });

  it("does not accept .changeset/pre/** additions or README deletion as consumption evidence", () => {
    const preOnly = [
      { sha: "s1", changes: [change("A", "packages/utils/src/index.ts"), change("A", ".changeset/pre/demo.md")] },
    ];
    const readmeDeleted = [
      { sha: "s1", changes: [change("D", ".changeset/README.md"), change("A", "packages/utils/src/index.ts")] },
    ];

    expect(analyzeConsumedChangesets(preOnly, ["utils"])).toEqual({ versionCommitShas: [], uncoveredDirs: ["utils"] });
    expect(analyzeConsumedChangesets(readmeDeleted, ["utils"])).toEqual({ versionCommitShas: [], uncoveredDirs: ["utils"] });
  });

  it("rejects source changes that appear after the last version bump commit", () => {
    const commits = [
      { sha: "s1", changes: [change("A", "packages/utils/src/index.ts"), change("A", ".changeset/feat.md")] },
      {
        sha: "v1",
        packageVersionChanged: true,
        changes: [
          change("M", "package.json"),
          change("D", ".changeset/feat.md"),
          change("A", ".changeset/pre/feat.md"),
        ],
      },
      { sha: "s2", changes: [change("M", "packages/utils/src/array.ts")] },
    ];

    expect(analyzeConsumedChangesets(commits, ["utils"])).toEqual({
      versionCommitShas: ["v1"],
      uncoveredDirs: ["utils"],
    });
  });

  it("ignores a commit that also touches non-metadata files as a version commit", () => {
    const commits = [
      {
        sha: "mixed",
        changes: [change("D", ".changeset/feat.md"), change("M", "packages/utils/src/index.ts")],
      },
    ];

    expect(analyzeConsumedChangesets(commits, ["utils"])).toEqual({ versionCommitShas: [], uncoveredDirs: ["utils"] });
  });
});
