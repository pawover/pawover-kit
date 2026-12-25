import { chmodSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { createFixture, runScript } from "./fixture.ts";
import type { Fixture } from "./fixture.ts";
import { PACKAGE_FILES } from "../../../scripts/packages.ts";
import { findParallelSquashBase } from "../../../scripts/verifyReleasePlan.ts";

vi.setConfig({ testTimeout: 120_000, hookTimeout: 120_000 });

const FEATURE_ENV = { GITHUB_REF_NAME: "feature" };

function writePnpmStub (fx: Fixture, binDir: string, options: { exitCode: number; stderr?: string }): string {
  fx.write(`${binDir}/pnpm.cmd`, `@echo off\r\necho stub pnpm changeset status\r\n${options.stderr
    ? `echo ${options.stderr} 1>&2\r\n`
    : ""}exit /b ${options.exitCode}\r\n`);
  fx.write(`${binDir}/pnpm`, `#!/bin/sh\necho "stub pnpm changeset status"\n${options.stderr
    ? `echo "${options.stderr}" >&2\n`
    : ""}exit ${options.exitCode}\n`);
  try {
    chmodSync(path.join(fx.dir, binDir, "pnpm"), 0o755);
  } catch {
    /* Windows 无执行位 */
  }

  return path.join(fx.dir, binDir);
}

function withPath (binDir: string): string {
  return `${binDir}${path.delimiter}${process.env["PATH"] ?? process.env["Path"] ?? ""}`;
}

function runVerify (fx: Fixture, args: string[] = [], env: Record<string, string | undefined> = FEATURE_ENV) {
  return runScript(fx, "verifyReleasePlan.ts", args, env);
}

function addValidChangeset (fx: Fixture, name: string, pkg = "@pawover/kit-utils"): void {
  fx.write(`.changeset/${name}.md`, `---\n"${pkg}": patch\n---\n\nfixture change\n`);
}

function recordSourceChange (fx: Fixture): void {
  fx.write("packages/utils/src/index.ts", `export const utilsValue = "changed-${Math.random().toString(36).slice(2)}";\n`);
}

describe("verifyReleasePlan (integration)", () => {
  it("blocks root-package frontmatter references in both modes", () => {
    const fx = createFixture();
    try {
      fx.git("checkout", "-b", "feature");
      fx.write(".changeset/bad.md", "---\n\"@pawover/kit\": minor\n---\n\nbad\n");
      fx.commit("chore: bad changeset");

      const fast = runVerify(fx, ["--frontmatter-only"]);
      expect(fast.status).toBe(1);
      expect(fast.stderr).toContain("引用了根包 @pawover/kit");
      expect(fast.stderr).toContain(".changeset/bad.md");

      const full = runVerify(fx);
      expect(full.status).toBe(1);
      expect(full.stderr).toContain("引用了根包 @pawover/kit");
    } finally {
      fx.cleanup();
    }
  });

  it("blocks source changes without a changeset when there is no version bump commit", () => {
    const fx = createFixture();
    try {
      fx.git("checkout", "-b", "feature");
      fx.write("packages/utils/src/index.ts", "export const utilsValue = \"changed\";\n");
      fx.commit("feat(kit-utils): change without changeset");

      const result = runVerify(fx);
      expect(result.status).toBe(1);
      expect(result.stderr).toContain("packages/utils");
      expect(result.stderr).toContain("未在区间内找到有效的 version bump 提交");

      const lintOnly = runVerify(fx, ["--frontmatter-only"]);
      expect(lintOnly.status).toBe(0);
    } finally {
      fx.cleanup();
    }
  });

  it("does not treat .changeset/pre/** additions as consumption evidence (P1)", () => {
    const fx = createFixture();
    try {
      fx.git("checkout", "-b", "feature");
      fx.write(".changeset/pre/demo.md", "---\n\"@pawover/kit-utils\": patch\n---\n\narchived\n");
      fx.write("packages/utils/src/index.ts", "export const utilsValue = \"changed\";\n");
      fx.commit("feat(kit-utils): source change with only pre archive");

      const result = runVerify(fx);
      expect(result.status).toBe(1);
      expect(result.stderr).toContain("packages/utils");
      expect(result.stderr).toContain(".changeset/pre/** 与 .changeset/README.md");
    } finally {
      fx.cleanup();
    }
  });

  it("does not treat .changeset/README.md deletion as consumption evidence", () => {
    const fx = createFixture();
    try {
      fx.git("checkout", "-b", "feature");
      fx.remove(".changeset/README.md");
      fx.write("packages/utils/src/index.ts", "export const utilsValue = \"changed\";\n");
      fx.commit("feat(kit-utils): source change while deleting changeset readme");

      const result = runVerify(fx);
      expect(result.status).toBe(1);
      expect(result.stderr).toContain("packages/utils");
    } finally {
      fx.cleanup();
    }
  });

  it("rejects pending changesets targeting main (D5) on push and pull_request", () => {
    const fx = createFixture();
    try {
      fx.git("checkout", "-b", "feature");
      addValidChangeset(fx, "feat");
      fx.commit("feat: add changeset");

      const pushMain = runVerify(fx, [], { GITHUB_REF_NAME: "main" });
      expect(pushMain.status).toBe(1);
      expect(pushMain.stderr).toContain("main 上存在待消费 changeset");

      const prToMain = runVerify(fx, [], { GITHUB_BASE_REF: "main" });
      expect(prToMain.status).toBe(1);
      expect(prToMain.stderr).toContain("main 上存在待消费 changeset");
    } finally {
      fx.cleanup();
    }
  });

  it("runs changeset status for pending changesets on feature: passes on stub success and fails closed on failure", () => {
    const fx = createFixture();
    try {
      fx.git("checkout", "-b", "feature");
      addValidChangeset(fx, "feat");
      fx.commit("feat: add changeset");

      const okBin = writePnpmStub(fx, ".stub-ok", { exitCode: 0 });
      const ok = runVerify(fx, [], { ...FEATURE_ENV, PATH: withPath(okBin) });
      expect(ok.status).toBe(0);
      expect(ok.stdout).toContain("存在待消费 changeset");

      const failBin = writePnpmStub(fx, ".stub-fail", { exitCode: 1, stderr: "invalid changeset: not in the workspace" });
      const failed = runVerify(fx, [], { ...FEATURE_ENV, PATH: withPath(failBin) });
      expect(failed.status).toBe(1);
      expect(failed.stderr).toContain("changeset status 失败（内容或环境错误均阻断");
      expect(failed.stderr).toContain("invalid changeset: not in the workspace");

      // 环境类失败（PATH 中无 pnpm）同样 fail-closed，不静默跳过
      const envFailed = runVerify(fx, [], { ...FEATURE_ENV, PATH: path.join(fx.dir, ".empty-bin") });
      expect(envFailed.status).toBe(1);
      expect(envFailed.stderr).toContain("changeset status 失败（内容或环境错误均阻断");
    } finally {
      fx.cleanup();
    }
  });

  it("accepts a version commit consuming an empty changeset (changeset add --empty) without version changes, and blocks later source changes", () => {
    const fx = createFixture();
    try {
      fx.git("checkout", "-b", "feature");
      fx.write("packages/utils/src/index.ts", "export const utilsValue = \"declared no-release change\";\n");
      fx.write(".changeset/empty-release.md", "---\n{}\n---\n\nNo package release needed for this change\n");
      fx.commit("feat(kit-utils): change declared with empty changeset");

      // changeset version 消费空 changeset：仅删除根 changeset（pre 模式下同时归档到 .changeset/pre/），无版本号变化
      fx.remove(".changeset/empty-release.md");
      fx.write(".changeset/pre/empty-release.md", "---\n{}\n---\n\nNo package release needed for this change\n");
      fx.commit("chore: version packages (alpha)");

      const accepted = runVerify(fx);
      expect(accepted.status).toBe(0);
      expect(accepted.stdout).toContain("changeset 已被 version bump 提交消费");

      fx.write("packages/utils/src/index.ts", "export const utilsValue = \"late unversioned change\";\n");
      fx.commit("feat(kit-utils): late source change without changeset");
      const late = runVerify(fx);
      expect(late.status).toBe(1);
      expect(late.stderr).toContain("packages/utils");
      expect(late.stderr).toContain("之后仍有未配 changeset 的源码改动");
    } finally {
      fx.cleanup();
    }
  });

  it("still blocks deleting a non-empty changeset without any package version change", () => {
    const fx = createFixture();
    try {
      fx.git("checkout", "-b", "feature");
      fx.write("packages/utils/src/index.ts", "export const utilsValue = \"needs version bump\";\n");
      fx.write(".changeset/feat.md", "---\n\"@pawover/kit-utils\": patch\n---\n\nfixture change\n");
      fx.commit("feat(kit-utils): change with real changeset");

      // 伪 version 提交：删除非空 changeset 归档，但未改任何 package.json 版本号
      fx.remove(".changeset/feat.md");
      fx.write(".changeset/pre/feat.md", "---\n\"@pawover/kit-utils\": patch\n---\n\nfixture change\n");
      fx.commit("chore: fake version packages without version change");

      const blocked = runVerify(fx);
      expect(blocked.status).toBe(1);
      expect(blocked.stderr).toContain("packages/utils");
      expect(blocked.stderr).toContain("未在区间内找到有效的 version bump 提交");
    } finally {
      fx.cleanup();
    }
  });

  it("accepts a real version bump commit, and blocks source changes added after it", () => {
    const fx = createFixture();
    try {
      fx.git("checkout", "-b", "feature");
      recordSourceChange(fx);
      addValidChangeset(fx, "feat");
      fx.commit("feat(kit-utils): source change with changeset");

      // version bump 提交：版本文件 + CHANGELOG + 删除根 changeset + 移入 pre 归档
      const utilsPkg = fx.readJson<{ name: string; version: string }>("packages/utils/package.json");
      utilsPkg.version = "1.3.1-alpha.0";
      fx.write("packages/utils/package.json", `${JSON.stringify(utilsPkg, null, 2)}\n`);
      fx.write("packages/utils/CHANGELOG.md", "# @pawover/kit-utils\n\n## 1.3.1-alpha.0\n\n- fixture change\n");
      fx.remove(".changeset/feat.md");
      fx.write(".changeset/pre/feat.md", "---\n\"@pawover/kit-utils\": patch\n---\n\nfixture change\n");
      fx.commit("chore: version packages (alpha)");

      const accepted = runVerify(fx);
      expect(accepted.status).toBe(0);
      expect(accepted.stdout).toContain("changeset 已被 version bump 提交消费");

      // 之后新增无 changeset 源码改动 → 必须拦截
      fx.write("packages/utils/src/index.ts", "export const utilsValue = \"late unversioned change\";\n");
      fx.commit("feat(kit-utils): late source change without changeset");
      const late = runVerify(fx);
      expect(late.status).toBe(1);
      expect(late.stderr).toContain("packages/utils");
      expect(late.stderr).toContain("之后仍有未配 changeset 的源码改动");
    } finally {
      fx.cleanup();
    }
  });

  it("uses merge-base once main is a merge-commit ancestor history (M1 steady) and blocks unversioned source changes", () => {
    const fx = createFixture();
    try {
      fx.git("checkout", "-b", "feature");
      recordSourceChange(fx);
      addValidChangeset(fx, "feat");
      fx.commit("feat(kit-utils): source change with changeset");

      const utilsPkg = fx.readJson<{ name: string; version: string }>("packages/utils/package.json");
      utilsPkg.version = "1.3.1-alpha.0";
      fx.write("packages/utils/package.json", `${JSON.stringify(utilsPkg, null, 2)}\n`);
      fx.remove(".changeset/feat.md");
      fx.write(".changeset/pre/feat.md", "---\n\"@pawover/kit-utils\": patch\n---\n\nfixture change\n");
      fx.commit("chore: version packages (alpha)");
      const versionCommit = fx.head();

      // 模拟正式版 merge commit M = merge(main, versionCommit) + 版本剥离/清 pre
      fx.git("checkout", "main");
      fx.git("merge", "--no-ff", "--no-commit", versionCommit);
      const restored = fx.readJson<{ name: string; version: string }>("packages/utils/package.json");
      restored.version = "1.3.1";
      fx.write("packages/utils/package.json", `${JSON.stringify(restored, null, 2)}\n`);
      fx.remove(".changeset/pre");
      fx.commit("chore: Release merge from feature 1.3.1");

      // 回到 feature，在已发布的 version commit 之上加无 changeset 源码改动
      fx.git("checkout", "feature");
      fx.write("packages/utils/src/index.ts", "export const utilsValue = \"next cycle unversioned source\";\n");
      fx.commit("feat(kit-utils): unversioned change after release merge");

      const blocked = runVerify(fx);
      expect(blocked.status).toBe(1);
      expect(blocked.stderr).toContain("packages/utils");

      // 在 versionCommit 本身（已合并的发布点）上校验：diff merge-base(versionCommit)..HEAD 为空 → 放行
      fx.git("checkout", "--detach", versionCommit);
      const atRelease = runVerify(fx);
      expect(atRelease.status).toBe(0);
      expect(atRelease.stdout).toContain("无子包源码变更");
    } finally {
      fx.cleanup();
    }
  });

  it("allows a release-main PR only with repo path/shape and stable versions", () => {
    const fx = createFixture();
    try {
      fx.git("checkout", "-b", "feature");
      fx.write("packages/utils/src/index.ts", "export const utilsValue = \"release content\";\n");
      fx.commit("feat(kit-utils): source released via alpha");

      const releaseEnv = {
        GITHUB_HEAD_REF: "release-main",
        GITHUB_BASE_REF: "main",
        PR_HEAD_REPO: "pawover/kit-fixture",
        GITHUB_REPOSITORY: "pawover/kit-fixture",
      };
      const allowed = runVerify(fx, [], releaseEnv);
      expect(allowed.status).toBe(0);
      expect(allowed.stdout).toContain("release-main 正式版发布 PR");

      // 版本仍带 prerelease → 不得走 release-main 放行
      for (const file of PACKAGE_FILES) {
        const pkg = fx.readJson<{ name: string; version: string }>(file);
        if (file === "package.json") {
          pkg.version = "1.8.1-alpha.0";
          fx.write(file, `${JSON.stringify(pkg, null, 2)}\n`);
        }
      }
      fx.commit("chore: prerelease root version");
      const blocked = runVerify(fx, [], releaseEnv);
      expect(blocked.status).toBe(1);

      // 同版本稳定树但 fork / 非 main base → 不放行
      const fork = runVerify(fx, [], { ...releaseEnv, PR_HEAD_REPO: "someone/kit-fixture" });
      expect(fork.status).toBe(1);
    } finally {
      fx.cleanup();
    }
  });

  it("detects a real parallel-squash base (main is an old feature snapshot, tree equal ignoring review-state, not an ancestor) and blocks unversioned source changes", () => {
    const fx = createFixture();
    const previous = process.cwd();
    try {
      fx.git("checkout", "-b", "feature");
      fx.write("README.md", "# alpha snapshot A\n");
      fx.commit("docs: alpha snapshot A");
      const snapshotA = fx.head();

      // main 侧做与某个 feature 祖先树相同（忽略 review-state）但历史分叉的 squash 快照提交
      fx.git("checkout", "main");
      fx.git("checkout", snapshotA, "--", ".");
      fx.commit("chore: squash snapshot of A on main");

      fx.git("checkout", "feature");
      fx.write("packages/utils/src/index.ts", "export const utilsValue = \"unversioned after snapshot\";\n");
      fx.commit("feat(kit-utils): source change without changeset after parallel snapshot");

      process.chdir(fx.dir);
      expect(findParallelSquashBase()).toBe("main");

      const result = runVerify(fx);
      expect(result.status).toBe(1);
      expect(result.stderr).toContain("packages/utils");
      expect(result.stderr).toContain("未在区间内找到有效的 version bump 提交");

      // 若 main 不是旧快照（main 改动了同一路径形成独立内容），则不得回退到 main 树
      fx.git("checkout", "main");
      fx.write("README.md", "# main diverged with own content\n");
      fx.commit("docs: main own change");
      fx.git("checkout", "feature");
      process.chdir(fx.dir);
      expect(findParallelSquashBase()).toBeNull();
    } finally {
      process.chdir(previous);
      fx.cleanup();
    }
  });

  it("accepts a real version bump under the parallel-squash base and blocks late source changes", () => {
    const fx = createFixture();
    const previous = process.cwd();
    try {
      fx.git("checkout", "-b", "feature");
      fx.write("README.md", "# alpha snapshot A\n");
      fx.commit("docs: alpha snapshot A");
      const snapshotA = fx.head();

      fx.git("checkout", "main");
      fx.git("checkout", snapshotA, "--", ".");
      fx.commit("chore: squash snapshot of A on main");

      fx.git("checkout", "feature");
      fx.write("packages/utils/src/index.ts", "export const utilsValue = \"versioned source change\";\n");
      addValidChangeset(fx, "feat");
      fx.commit("feat(kit-utils): source change with changeset");

      const utilsPkg = fx.readJson<{ name: string; version: string }>("packages/utils/package.json");
      utilsPkg.version = "1.3.1-alpha.0";
      fx.write("packages/utils/package.json", `${JSON.stringify(utilsPkg, null, 2)}\n`);
      fx.write("packages/utils/CHANGELOG.md", "# @pawover/kit-utils\n\n## 1.3.1-alpha.0\n\n- fixture change\n");
      fx.remove(".changeset/feat.md");
      fx.write(".changeset/pre/feat.md", "---\n\"@pawover/kit-utils\": patch\n---\n\nfixture change\n");
      fx.commit("chore: version packages (alpha)");

      process.chdir(fx.dir);
      expect(findParallelSquashBase()).toBe("main");

      const legal = runVerify(fx);
      expect(legal.status).toBe(0);
      expect(legal.stdout).toContain("changeset 已被 version bump 提交消费");

      fx.write("packages/utils/src/index.ts", "export const utilsValue = \"late unversioned source change\";\n");
      fx.commit("feat(kit-utils): late source change without changeset");
      const late = runVerify(fx);
      expect(late.status).toBe(1);
      expect(late.stderr).toContain("packages/utils");
      expect(late.stderr).toContain("之后仍有未配 changeset 的源码改动");
    } finally {
      process.chdir(previous);
      fx.cleanup();
    }
  });

  it("handles parallel squash transition: main tree equals feature ancestor tree (diff falls back to main tree)", () => {
    const fx = createFixture();
    try {
      // main 当前在初始提交 B；feature 开发 s1（源码 + changeset）与 v1（version bump）
      fx.git("checkout", "-b", "feature");
      recordSourceChange(fx);
      addValidChangeset(fx, "feat");
      fx.commit("feat(kit-utils): source change with changeset");

      const utilsPkg = fx.readJson<{ name: string; version: string }>("packages/utils/package.json");
      utilsPkg.version = "1.3.1-alpha.0";
      fx.write("packages/utils/package.json", `${JSON.stringify(utilsPkg, null, 2)}\n`);
      fx.remove(".changeset/feat.md");
      fx.write(".changeset/pre/feat.md", "---\n\"@pawover/kit-utils\": patch\n---\n\nfixture change\n");
      fx.commit("chore: version packages (alpha)");

      const legal = runVerify(fx);
      expect(legal.status).toBe(0);
      expect(legal.stdout).toContain("changeset 已被 version bump 提交消费");

      // 之后再来一个无 changeset 的源码改动
      fx.write("packages/utils/src/index.ts", "export const utilsValue = \"another source change\";\n");
      fx.commit("feat(kit-utils): another unversioned source change");
      const illegal = runVerify(fx);
      expect(illegal.status).toBe(1);
      expect(illegal.stderr).toContain("packages/utils");
    } finally {
      fx.cleanup();
    }
  });
});
