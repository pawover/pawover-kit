import { describe, expect, it } from "vitest";
import { isReleaseMergePr } from "../../../../scripts/verifyReleasePlan.ts";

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
