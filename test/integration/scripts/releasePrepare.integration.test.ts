import { describe, expect, it, vi } from "vitest";
import { DEFAULT_STABLE_VERSIONS, createFixture, createMockTransport, INTENT_CLI, pendingCount, recordReview } from "./fixture.ts";
import type { Fixture } from "./fixture.ts";
import {
  classifyReleaseConflict,
  ensureAutoMerge,
  findOpenPullRequest,
  runMainSyncPrepare,
  runStableReleasePrepare,
} from "../../../scripts/releasePrepareCore.ts";
import { runPrepareCli } from "../../../scripts/prepareReleasePr.ts";
import { runReleaseMergeCli } from "../../../scripts/releaseMerge.ts";
import { PACKAGE_FILES } from "../../../scripts/packages.ts";

const noopLog = (): void => {};

vi.setConfig({ testTimeout: 120_000, hookTimeout: 120_000 });

async function withFixture<T> (
  options: Parameters<typeof createFixture>[0],
  fn: (fx: Fixture) => Promise<T> | T,
): Promise<T> {
  const fx = createFixture(options);
  const previous = process.cwd();
  process.chdir(fx.dir);
  try {
    return await fn(fx);
  } finally {
    process.chdir(previous);
    fx.cleanup();
  }
}

function setVersion (fx: Fixture, file: string, version: string): void {
  const pkg = fx.readJson<{ name: string; version: string }>(file);
  pkg.version = version;
  fx.write(file, `${JSON.stringify(pkg, null, 2)}\n`);
}

function npmMock (published: ReadonlySet<string>) {
  const calls: string[] = [];
  const npmView = (spec: string): string => {
    calls.push(spec);
    if (published.has(spec)) {
      return `published:${spec}`;
    }
    const error = new Error(`npm view ${spec} failed: E404 Not Found`) as Error & { code?: string };
    error.code = "E404";
    throw error;
  };

  return { calls, npmView };
}

function defaultPublished (): Set<string> {
  const names: Record<string, string> = {
    "package.json": "@pawover/kit",
    "packages/eslint-rules/package.json": "@pawover/kit-eslint-rules",
    "packages/hooks/package.json": "@pawover/kit-hooks",
    "packages/oxlint-rules/package.json": "@pawover/kit-oxlint-rules",
    "packages/types/package.json": "@pawover/kit-types",
    "packages/utils/package.json": "@pawover/kit-utils",
    "packages/vite-plugins/package.json": "@pawover/kit-vite-plugins",
    "packages/zod/package.json": "@pawover/kit-zod",
  };
  const published = new Set<string>();
  for (const file of PACKAGE_FILES) {
    published.add(`${names[file]}@${DEFAULT_STABLE_VERSIONS[file]}`);
  }

  return published;
}

const TARGET_STABLE_VERSIONS: Record<string, string> = {
  ...DEFAULT_STABLE_VERSIONS,
  "package.json": "1.8.1",
  "packages/utils/package.json": "1.3.1",
};

function makeAlphaCycle (fx: Fixture): { sourceSha: string; versionSha: string } {
  fx.git("checkout", "-b", "feature");
  fx.write("packages/utils/src/index.ts", "export const utilsValue = \"changed\";\n");
  fx.write(".changeset/utils-change.md", "---\n\"@pawover/kit-utils\": patch\n---\n\nfixture change\n");
  recordReview(fx, { base: "main", reason: "fixture: source change with changeset" });
  fx.commit("feat(kit-utils): fixture alpha change");
  const sourceSha = fx.head();

  setVersion(fx, "package.json", "1.8.1-alpha.0");
  setVersion(fx, "packages/utils/package.json", "1.3.1-alpha.0");
  fx.write("packages/utils/CHANGELOG.md", "# @pawover/kit-utils\n\n## 1.3.1-alpha.0\n\n- fixture change\n");
  fx.remove(".changeset/utils-change.md");
  fx.write(".changeset/pre/utils-change.md", "---\n\"@pawover/kit-utils\": patch\n---\n\nfixture change\n");
  recordReview(fx, { base: sourceSha, reason: "fixture: version bump" });
  const versionSha = fx.commit("chore: version packages (alpha)");

  return { sourceSha, versionSha };
}

/** 模拟 sync-main：main 以 merge commit 包含已发布 alpha 提交，并把版本还原/对齐为指定稳定版。 */
function simulateMainContainsSource (
  fx: Fixture,
  versionSha: string,
  stableVersions: Record<string, string>,
): string {
  fx.git("checkout", "main");
  fx.git("merge", "--no-ff", "--no-commit", versionSha);
  for (const file of PACKAGE_FILES) {
    setVersion(fx, file, stableVersions[file] ?? DEFAULT_STABLE_VERSIONS[file] ?? "0.0.0");
  }
  fx.remove(".changeset/pre");
  recordReview(fx, { reason: "fixture: sync main restore versions" });

  return fx.commit("chore: sync feature content to main");
}

describe("stable release prepare (integration)", () => {
  it("checks npm only for changed packages when only part of the packages bumped (P0)", async () => {
    await withFixture({}, async (fx) => {
      const { versionSha } = makeAlphaCycle(fx);
      fx.git("checkout", "feature");
      const npm = npmMock(defaultPublished());
      const logs: string[] = [];

      const result = await runStableReleasePrepare({
        sourceSha: versionSha,
        baseRef: "main",
        dryRun: true,
        fetch: false,
        npmView: npm.npmView,
        log: (message) => logs.push(message),
      });

      expect(result.outcome).toBe("prepared");
      expect(result.versions).toEqual([
        { name: "@pawover/kit", version: "1.8.1" },
        { name: "@pawover/kit-utils", version: "1.3.1" },
      ]);
      expect(result.targets.filter((target) => target.changed).map((target) => target.file)).toEqual([
        "package.json",
        "packages/utils/package.json",
      ]);
      expect(npm.calls.sort()).toEqual([
        "@pawover/kit-utils@1.3.1",
        "@pawover/kit@1.8.1",
      ].sort());
      expect(npm.calls).not.toContain("@pawover/kit-oxlint-rules@0.1.0");
      expect(logs.join("\n")).toContain("仅检查本轮变化的 2 个包");
      expect(fx.git("status", "--porcelain")).toBe("");
      expect(fx.git("branch", "--list", "release-main")).toBe("");
    });
  });

  it("fails closed when a changed package target version is already published on npm", async () => {
    await withFixture({}, async (fx) => {
      const { versionSha } = makeAlphaCycle(fx);
      fx.git("checkout", "feature");
      const published = defaultPublished();
      published.add("@pawover/kit@1.8.1");
      const npm = npmMock(published);

      await expect(runStableReleasePrepare({
        sourceSha: versionSha,
        baseRef: "main",
        dryRun: true,
        fetch: false,
        npmView: npm.npmView,
        log: noopLog,
      })).rejects.toThrow(/版本已发布：@pawover\/kit@1\.8\.1/);
      expect(fx.git("status", "--porcelain")).toBe("");
      expect(fx.git("branch", "--list", "release-main")).toBe("");
    });
  });

  it("fails closed on an unexpected merge conflict (main-only source change on the same file)", async () => {
    await withFixture({}, async (fx) => {
      const { versionSha } = makeAlphaCycle(fx);
      fx.git("checkout", "main");
      fx.write("packages/utils/src/index.ts", "export const utilsValue = \"main hotfix\";\n");
      fx.commit("fix: main hotfix on utils index");
      fx.git("checkout", "feature");

      await expect(runStableReleasePrepare({
        sourceSha: versionSha,
        baseRef: "main",
        dryRun: true,
        fetch: false,
        npmView: npmMock(defaultPublished()).npmView,
        log: noopLog,
      })).rejects.toThrow(/未预期冲突：packages\/utils\/src\/index\.ts/);
      expect(fx.git("status", "--porcelain")).toBe("");
      expect(fx.git("branch", "--list", "release-main")).toBe("");
    });
  });

  it("fails closed when main has an unrecorded non-conflicting change (whitelist guard)", async () => {
    await withFixture({}, async (fx) => {
      const { versionSha } = makeAlphaCycle(fx);
      fx.git("checkout", "main");
      fx.write("packages/utils/src/helper.ts", "export const mainOnlyHotfix = true;\n");
      fx.commit("fix: main-only helper hotfix without review record");
      fx.git("checkout", "feature");

      await expect(runStableReleasePrepare({
        sourceSha: versionSha,
        baseRef: "main",
        dryRun: true,
        fetch: false,
        npmView: npmMock(defaultPublished()).npmView,
        log: noopLog,
      })).rejects.toThrow(/发版元数据之外的待审改动[\s\S]*packages\/utils\/src\/helper\.ts/);
      expect(fx.git("status", "--porcelain")).toBe("");
      expect(fx.git("branch", "--list", "release-main")).toBe("");
    });
  });

  it("rejects a version regression against main", async () => {
    await withFixture({}, async (fx) => {
      const { versionSha } = makeAlphaCycle(fx);
      fx.git("checkout", "main");
      setVersion(fx, "package.json", "2.0.0");
      recordReview(fx, { reason: "fixture: main bump" });
      fx.commit("chore: main 2.0.0");
      fx.git("checkout", "feature");

      await expect(runStableReleasePrepare({
        sourceSha: versionSha,
        baseRef: "main",
        dryRun: true,
        fetch: false,
        npmView: npmMock(defaultPublished()).npmView,
        log: noopLog,
      })).rejects.toThrow(/版本倒退：package\.json 准备发布 1\.8\.1 低于 main 的 2\.0\.0/);
    });
  });

  it("handles source already contained in main: prepares from main when target version is higher (B2)", async () => {
    await withFixture({}, async (fx) => {
      const { versionSha } = makeAlphaCycle(fx);
      simulateMainContainsSource(fx, versionSha, DEFAULT_STABLE_VERSIONS);
      const npm = npmMock(defaultPublished());
      const logs: string[] = [];

      // main 包含 source 且版本已还原为 1.8.0/1.3.0；目标稳定版 1.8.1/1.3.1 > main → 在 main 上对齐版本
      const result = await runStableReleasePrepare({
        sourceSha: versionSha,
        baseRef: "main",
        dryRun: true,
        fetch: false,
        npmView: npm.npmView,
        log: (message) => logs.push(message),
      });

      expect(result.outcome).toBe("prepared");
      expect(result.mergeBase).toBe(versionSha);
      expect(result.versions).toEqual([
        { name: "@pawover/kit", version: "1.8.1" },
        { name: "@pawover/kit-utils", version: "1.3.1" },
      ]);
      expect(npm.calls.sort()).toEqual([
        "@pawover/kit-utils@1.3.1",
        "@pawover/kit@1.8.1",
      ].sort());
      expect(logs.join("\n")).toContain("仅对齐稳定版版本与账本");
      expect(fx.git("status", "--porcelain")).toBe("");
      expect(fx.git("branch", "--list", "release-main")).toBe("");
    });
  });

  it("closes the stale open PR and deletes the remote branch when source is already in main and no version raises (B2)", async () => {
    await withFixture({ originBare: true }, async (fx) => {
      const { versionSha } = makeAlphaCycle(fx);
      simulateMainContainsSource(fx, versionSha, TARGET_STABLE_VERSIONS);
      fx.git("checkout", "feature");
      const transport = createMockTransport({
        openPr: {
          number: 42,
          body: `Tested-Source-SHA: ${versionSha}`,
        },
      });
      const logs: string[] = [];

      const result = await runStableReleasePrepare({
        sourceSha: versionSha,
        baseRef: "main",
        push: true,
        createPr: true,
        fetch: false,
        npmView: npmMock(defaultPublished()).npmView,
        log: (message) => logs.push(message),
        transport,
      });

      expect(result.outcome).toBe("stale");
      expect(result.versions).toEqual([]);
      expect(result.pushed).toBe(false);
      expect(result.staleClosed).toMatchObject({ number: 42 });
      expect(result.staleBranchDeleted).toBe(true);
      expect(transport.closedPrs).toEqual([42]);
      expect(transport.deletedBranches).toEqual(["release-main"]);
      expect(transport.calls.some((call) => call.kind === "graphql")).toBe(false);
      expect(logs.join("\n")).toContain("正式版 PR 已过时");
      expect(fx.git("status", "--porcelain")).toBe("");
      expect(fx.git("branch", "--list", "release-main")).toBe("");
    });
  });

  it("does not touch PR/remote on stale in dry-run mode", async () => {
    await withFixture({}, async (fx) => {
      const { versionSha } = makeAlphaCycle(fx);
      simulateMainContainsSource(fx, versionSha, TARGET_STABLE_VERSIONS);
      fx.git("checkout", "feature");
      const logs: string[] = [];

      const result = await runStableReleasePrepare({
        sourceSha: versionSha,
        baseRef: "main",
        dryRun: true,
        fetch: false,
        npmView: npmMock(defaultPublished()).npmView,
        log: (message) => logs.push(message),
      });

      expect(result.outcome).toBe("stale");
      expect(result.staleClosed).toBeUndefined();
      expect(logs.join("\n")).toContain("dry-run：不关闭 PR");
    });
  });

  it("pushes release-main, creates the PR with Tested-Source-SHA and enables auto-merge (MERGE), idempotently", async () => {
    await withFixture({ originBare: true }, async (fx) => {
      const { versionSha } = makeAlphaCycle(fx);
      fx.git("checkout", "feature");
      const transport = createMockTransport();

      const first = await runStableReleasePrepare({
        sourceSha: versionSha,
        baseRef: "origin/main",
        push: true,
        createPr: true,
        fetch: false,
        npmView: npmMock(defaultPublished()).npmView,
        log: noopLog,
        transport,
      });

      expect(first.outcome).toBe("prepared");
      expect(first.pushed).toBe(true);
      expect(first.pr).toMatchObject({ number: 101, updated: false, autoMerge: "enabled" });
      expect(transport.openPrs).toHaveLength(1);
      const body = transport.openPrs[0]?.body ?? "";
      expect(body).toContain(`Tested-Source-SHA: ${versionSha}`);
      expect(body).toContain("auto-merge");
      expect(body).toContain("Approve");
      expect(body).toContain("请勿手动点击 Squash / Rebase merge");
      const graphqlCalls = transport.calls.filter((call) => call.kind === "graphql");
      expect(graphqlCalls).toHaveLength(1);
      expect(graphqlCalls[0]?.query).toContain("enablePullRequestAutoMerge");
      expect(graphqlCalls[0]?.query).toContain("mergeMethod: MERGE");
      expect(graphqlCalls[0]?.variables?.["pullRequestId"]).toBe("PR_node_101");
      expect(fx.git("ls-remote", "--heads", "origin", "refs/heads/release-main")).not.toBe("");
      expect(fx.git("status", "--porcelain")).toBe("");
      expect(fx.git("branch", "--list", "release-main")).toBe("");

      // 幂等重跑：同树跳过推送、PATCH 更新 PR、auto-merge 仍保持已开启
      const second = await runStableReleasePrepare({
        sourceSha: versionSha,
        baseRef: "origin/main",
        push: true,
        createPr: true,
        fetch: false,
        npmView: npmMock(defaultPublished()).npmView,
        log: noopLog,
        transport,
      });

      expect(second.outcome).toBe("prepared");
      expect(second.pushed).toBe(false);
      expect(second.pr).toMatchObject({ number: 101, updated: true, autoMerge: "already-enabled" });
      expect(transport.calls.filter((call) => call.kind === "graphql")).toHaveLength(1);
      expect(transport.updatedBodies).toHaveLength(1);
    });
  });

  it("fails closed when auto-merge cannot be enabled", async () => {
    await withFixture({ originBare: true }, async (fx) => {
      const { versionSha } = makeAlphaCycle(fx);
      fx.git("checkout", "feature");
      const transport = createMockTransport();
      transport.autoMergeErrors = ["boom: insufficient permissions"];

      await expect(runStableReleasePrepare({
        sourceSha: versionSha,
        baseRef: "origin/main",
        push: true,
        createPr: true,
        fetch: false,
        npmView: npmMock(defaultPublished()).npmView,
        log: noopLog,
        transport,
      })).rejects.toThrow(/开启 auto-merge 失败（GraphQL）：boom: insufficient permissions/);
      // PR 已创建但 auto-merge 未开启；job 会以失败暴露，不会静默成功
      expect(transport.openPrs).toHaveLength(1);
      expect(fx.git("status", "--porcelain")).toBe("");
    });
  });

  it("rejects a PR whose auto-merge is enabled with a non-merge method (REST lowercase enum) and accepts lowercase merge idempotently", async () => {
    await withFixture({}, async (fx) => {
      const squashTransport = createMockTransport({
        openPr: {
          number: 42,
          auto_merge: { merge_method: "squash" },
        },
      });
      const pr = await findOpenPullRequest(squashTransport, "release-main", "main");
      expect(pr?.number).toBe(42);

      await expect(ensureAutoMerge(squashTransport, 42))
        .rejects.toThrow(/已以 squash 方式开启 auto-merge，非 merge commit/);
      expect(squashTransport.calls.some((call) => call.kind === "graphql")).toBe(false);

      // 真实 GitHub REST 返回小写 `merge`：直接幂等返回，不调用 GraphQL
      const mergeTransport = createMockTransport({
        openPr: {
          number: 42,
          auto_merge: { merge_method: "merge" },
        },
      });
      await expect(ensureAutoMerge(mergeTransport, 42)).resolves.toBe("already-enabled");
      expect(mergeTransport.calls.some((call) => call.kind === "graphql")).toBe(false);
    });
  });

  it("re-verifies mergeMethod from REST after an 'already enabled' GraphQL error (race fail-closed)", async () => {
    await withFixture({}, async (fx) => {
      // 竞态成功：GraphQL 返回 already enabled，但重新 GET 显示以 merge 开启 → already-enabled
      const raceOk = createMockTransport({
        openPr: { number: 42 },
        onGraphqlCall: (transport) => {
          const pr = transport.openPrs[0];
          if (pr) {
            pr.auto_merge = { merge_method: "merge" };
          }

          return { errors: [{ message: "Pull request already has auto-merge enabled" }] };
        },
      });
      await expect(ensureAutoMerge(raceOk, 42)).resolves.toBe("already-enabled");
      expect(raceOk.calls.filter((call) => call.kind === "graphql")).toHaveLength(1);

      // 竞态但不合规：重新 GET 显示以 squash 开启 → fail-closed
      const raceBad = createMockTransport({
        openPr: { number: 43 },
        onGraphqlCall: (transport) => {
          const pr = transport.openPrs[0];
          if (pr) {
            pr.auto_merge = { merge_method: "squash" };
          }

          return { errors: [{ message: "Pull request already has auto-merge enabled" }] };
        },
      });
      await expect(ensureAutoMerge(raceBad, 43))
        .rejects.toThrow(/已以 squash 方式开启 auto-merge，非 merge commit/);

      // already 错误但重新 GET 仍无 auto_merge → fail-closed（不能确认 mergeMethod）
      const raceUnknown = createMockTransport({
        openPr: { number: 44 },
        onGraphqlCall: () => ({ errors: [{ message: "Pull request already has auto-merge enabled" }] }),
      });
      await expect(ensureAutoMerge(raceUnknown, 44))
        .rejects.toThrow(/未发现 auto_merge；无法确认 mergeMethod 为 merge/);
    });
  });

  it("fails closed when GraphQL succeeds but does not confirm mergeMethod=merge", async () => {
    await withFixture({}, async (fx) => {
      const transport = createMockTransport({
        openPr: { number: 45 },
        onGraphqlCall: (state) => {
          const pr = state.openPrs[0];
          if (pr) {
            pr.auto_merge = { merge_method: "squash" };
          }

          return {
            data: {
              enablePullRequestAutoMerge: {
                pullRequest: { autoMergeRequest: { mergeMethod: "SQUASH" } },
              },
            },
          };
        },
      });

      await expect(ensureAutoMerge(transport, 45))
        .rejects.toThrow(/开启 auto-merge 失败：GraphQL 未确认 mergeMethod=merge（返回：squash）/);
    });
  });

  it("fails closed when an already-reviewed file is deleted without a review record (B1)", async () => {
    await withFixture({}, async (fx) => {
      fx.git("checkout", "-b", "feature");
      fx.write("README.md", "# fixture documented v1\n");
      recordReview(fx, { reason: "fixture: update README" });
      fx.commit("docs: update README");
      fx.remove("README.md");
      setVersion(fx, "package.json", "1.8.1-alpha.0");
      fx.commit("docs: delete README without review record");

      await expect(runStableReleasePrepare({
        sourceSha: "HEAD",
        baseRef: "main",
        dryRun: true,
        fetch: false,
        npmView: npmMock(defaultPublished()).npmView,
        log: noopLog,
      })).rejects.toThrow(/发版元数据之外的待审改动[\s\S]*README\.md/);
      expect(fx.git("status", "--porcelain")).toBe("");
      expect(fx.git("branch", "--list", "release-main")).toBe("");
    });
  });

  it("treats non-ancestor sources with no higher stable target version as stale/no-op instead of creating an empty PR (N5)", async () => {
    await withFixture({ originBare: true }, async (fx) => {
      fx.git("checkout", "-b", "feature");
      fx.write("docs/note.md", "documented\n");
      recordReview(fx, { reason: "fixture: docs only change (no version bump)" });
      const sourceNoBump = fx.commit("docs: note without version bump");

      const dryLogs: string[] = [];
      const dry = await runStableReleasePrepare({
        sourceSha: sourceNoBump,
        baseRef: "main",
        dryRun: true,
        fetch: false,
        npmView: npmMock(defaultPublished()).npmView,
        log: (message) => dryLogs.push(message),
      });
      expect(dry.outcome).toBe("stale");
      expect(dry.versions).toEqual([]);
      expect(dry.pushed).toBe(false);
      expect(dryLogs.join("\n")).toContain("无稳定版本可发布");
      expect(dryLogs.join("\n")).toContain("dry-run：不关闭 PR、不删除远端分支");

      // doPr：关闭过时的 open PR 并清理远端分支（非祖先路径同样按 stale 处理）
      const transport = createMockTransport({ openPr: { number: 42, body: "old" } });
      const stale = await runStableReleasePrepare({
        sourceSha: sourceNoBump,
        baseRef: "main",
        push: true,
        createPr: true,
        fetch: false,
        npmView: npmMock(defaultPublished()).npmView,
        log: noopLog,
        transport,
      });
      expect(stale.outcome).toBe("stale");
      expect(transport.closedPrs).toEqual([42]);
      expect(transport.deletedBranches).toEqual(["release-main"]);
      expect(transport.calls.some((call) => call.kind === "graphql")).toBe(false);
      expect(fx.git("status", "--porcelain")).toBe("");
    });
  });

  it("treats missing remote branch on stale cleanup as already cleaned (404)", async () => {
    await withFixture({}, async (fx) => {
      const { versionSha } = makeAlphaCycle(fx);
      simulateMainContainsSource(fx, versionSha, TARGET_STABLE_VERSIONS);
      fx.git("checkout", "feature");
      const transport = createMockTransport({ deleteBranchStatus: 404 });
      const logs: string[] = [];

      const result = await runStableReleasePrepare({
        sourceSha: versionSha,
        baseRef: "main",
        push: true,
        createPr: true,
        fetch: false,
        npmView: npmMock(defaultPublished()).npmView,
        log: (message) => logs.push(message),
        transport,
      });

      expect(result.outcome).toBe("stale");
      expect(result.staleBranchDeleted).toBe(false);
      expect(result.staleClosed).toBeUndefined();
      expect(logs.join("\n")).toContain("远端分支 release-main 不存在（无需删除）");
    });
  });

  it("fails visibly when stale cleanup cannot delete the remote branch (HTTP 500)", async () => {
    await withFixture({}, async (fx) => {
      const { versionSha } = makeAlphaCycle(fx);
      simulateMainContainsSource(fx, versionSha, TARGET_STABLE_VERSIONS);
      fx.git("checkout", "feature");
      const transport = createMockTransport({ deleteBranchStatus: 500 });

      await expect(runStableReleasePrepare({
        sourceSha: versionSha,
        baseRef: "main",
        push: true,
        createPr: true,
        fetch: false,
        npmView: npmMock(defaultPublished()).npmView,
        log: noopLog,
        transport,
      })).rejects.toThrow(/GitHub API DELETE .* -> 500: simulated delete failure/);
    });
  });

  it("handles the parallel-squash transitional state: non-metadata conflicts take feature side", async () => {
    await withFixture({}, async (fx) => {
      // 旧 main 快照分支：R0 -> M（M 树 == feature 祖先 A 树）
      fx.git("checkout", "-b", "feature");
      fx.write("README.md", "# fixture A\n");
      recordReview(fx, { reason: "fixture: A state" });
      fx.commit("docs: alpha base A");
      const ancestorA = fx.head();

      fx.git("checkout", "main");
      fx.git("checkout", ancestorA, "--", ".");
      fx.commit("chore: squash snapshot of A on main (parallel)");

      fx.git("checkout", "feature");
      fx.write("README.md", "# fixture B (next alpha)\n");
      setVersion(fx, "package.json", "1.8.1-alpha.0");
      fx.write(".changeset/doc-change.md", "---\n\"@pawover/kit-utils\": patch\n---\n\ndocs\n");
      recordReview(fx, { reason: "fixture: B docs change" });
      const sourceB = fx.commit("docs: alpha B");

      const result = await runStableReleasePrepare({
        sourceSha: sourceB,
        baseRef: "main",
        dryRun: true,
        fetch: false,
        npmView: npmMock(defaultPublished()).npmView,
        log: noopLog,
      });

      expect(result.outcome).toBe("prepared");
      expect(result.versions).toEqual([{ name: "@pawover/kit", version: "1.8.1" }]);
      expect(fx.git("status", "--porcelain")).toBe("");
    });
  });
});

describe("prepareReleasePr CLI refresh flows (integration)", () => {
  it("returns null with a log when refresh finds no open PR", async () => {
    await withFixture({}, async (fx) => {
      makeAlphaCycle(fx);
      fx.git("checkout", "feature");
      const transport = createMockTransport();
      const logs: string[] = [];
      const original = console.log;
      console.log = (message?: unknown) => {
        logs.push(String(message));
      };
      try {
        const result = await runPrepareCli(["--refresh", "--dry-run", "--no-fetch"], { transport });

        expect(result).toBeNull();
      } finally {
        console.log = original;
      }
      expect(logs.join("\n")).toContain("跳过刷新");
    });
  });

  it("fails when the open PR body has no Tested-Source-SHA", async () => {
    await withFixture({}, async (fx) => {
      makeAlphaCycle(fx);
      fx.git("checkout", "feature");
      const transport = createMockTransport({ openPr: { number: 42, body: "no sha here" } });

      await expect(runPrepareCli(["--refresh", "--dry-run", "--no-fetch"], { transport }))
        .rejects.toThrow(/PR #42 的 body 中找不到 Tested-Source-SHA/);
    });
  });

  it("explains when --refresh cannot create a GitHub transport (missing token) (N7)", async () => {
    await withFixture({}, async (fx) => {
      makeAlphaCycle(fx);
      fx.git("checkout", "feature");

      await expect(runPrepareCli(["--refresh", "--dry-run", "--no-fetch"], {
        transportFactory: () => {
          throw new Error("git credential 未返回 password，请设置 GH_TOKEN 环境变量");
        },
      })).rejects.toThrow(/--refresh 需要查询 open 的 release-main → main PR[\s\S]*请设置 GH_TOKEN[\s\S]*git credential 未返回 password/);
    });
  });

  it("refreshes an open PR using its Tested-Source-SHA and keeps auto-merge enabled", async () => {
    await withFixture({ originBare: true }, async (fx) => {
      const { versionSha } = makeAlphaCycle(fx);
      simulateMainContainsSource(fx, versionSha, DEFAULT_STABLE_VERSIONS);
      fx.git("checkout", "feature");
      const transport = createMockTransport({
        openPr: {
          number: 42,
          body: `Tested-Source-SHA: ${versionSha}`,
        },
      });
      const original = console.log;
      console.log = noopLog;
      try {
        const result = await runPrepareCli(["--refresh", "--no-fetch", "--base", "origin/main", "--push", "--pr"], {
          transport,
        });

        expect(result?.outcome).toBe("prepared");
        expect(result?.versions).toEqual([
          { name: "@pawover/kit", version: "1.8.1" },
          { name: "@pawover/kit-utils", version: "1.3.1" },
        ]);
        expect(result?.pr).toMatchObject({ number: 42, updated: true, autoMerge: "enabled" });
        expect(transport.updatedBodies).toHaveLength(1);
        expect(transport.updatedBodies[0]).toContain(`Tested-Source-SHA: ${versionSha}`);
      } finally {
        console.log = original;
      }
    });
  });
});

describe("sync:main prepare (integration)", () => {
  it("merges feature into main, restores main versions and passes guards (dry-run)", async () => {
    await withFixture({ originBare: true }, async (fx) => {
      const { versionSha } = makeAlphaCycle(fx);
      fx.git("checkout", "feature");
      fx.git("push", "-q", "-u", "origin", "feature");
      const logs: string[] = [];

      const result = await runMainSyncPrepare({
        sourceSha: versionSha,
        baseRef: "main",
        dryRun: true,
        fetch: false,
        log: (message) => logs.push(message),
      });

      expect(result.branch).toBe("sync-main");
      expect(result.changedFiles).toContain("package.json");
      expect(result.changedFiles).toContain("packages/utils/package.json");
      expect(result.commitSha).not.toBeNull();
      const commitSha = result.commitSha as string;
      expect(fx.git("ls-tree", "-r", "--name-only", commitSha, ".changeset/pre")).toBe("");
      expect(JSON.parse(fx.git("show", `${commitSha}:package.json`)).version).toBe("1.8.0");
      expect(JSON.parse(fx.git("show", `${commitSha}:packages/utils/package.json`)).version).toBe("1.3.0");
      expect(logs.join("\n")).toContain("还原为 1.8.0");
      expect(fx.git("status", "--porcelain")).toBe("");
      expect(fx.git("branch", "--list", "sync-main")).toBe("");
      // 当前分支仍为 feature，且版本未被改动（临时分支已清理）
      expect(fx.git("rev-parse", "--abbrev-ref", "HEAD")).toBe("feature");
      expect(fx.readJson<{ version: string }>("package.json").version).toBe("1.8.1-alpha.0");
    });
  });

  it("reports the open stable PR interaction and creates a manual-merge sync PR", async () => {
    await withFixture({ originBare: true }, async (fx) => {
      const { versionSha } = makeAlphaCycle(fx);
      fx.git("checkout", "feature");
      fx.git("push", "-q", "-u", "origin", "feature");
      const transport = createMockTransport({
        openPr: {
          number: 77,
          headBranch: "release-main",
          base: "main",
          body: "Tested-Source-SHA: " + "a".repeat(40),
        },
      });
      const logs: string[] = [];

      const result = await runMainSyncPrepare({
        sourceSha: versionSha,
        baseRef: "origin/main",
        push: true,
        createPr: true,
        fetch: false,
        log: (message) => logs.push(message),
        transport,
      });

      expect(result.pr).toMatchObject({ number: 101, updated: false });
      expect(logs.join("\n")).toContain("存在 open 正式版发布 PR #77");
      const created = transport.openPrs.find((pr) => pr.number === 101);
      expect(created?.body).toContain("不启用 auto-merge");
      expect(transport.calls.some((call) => call.kind === "graphql")).toBe(false);
    });
  });

  it("rejects non-feature branches (N2)", async () => {
    await withFixture({ originBare: true }, async (fx) => {
      fx.git("checkout", "main");

      await expect(runMainSyncPrepare({
        dryRun: true,
        fetch: false,
        log: noopLog,
      })).rejects.toThrow(/必须在 feature 分支运行（当前：main）/);
    });
  });

  it("rejects pending changesets before creating a sync PR (N2)", async () => {
    await withFixture({ originBare: true }, async (fx) => {
      fx.git("checkout", "-b", "feature");
      fx.write(".changeset/extra.md", "---\n\"@pawover/kit-utils\": patch\n---\n\nextra\n");
      fx.commit("feat: changeset pending");
      fx.git("push", "-q", "-u", "origin", "feature");

      await expect(runMainSyncPrepare({
        dryRun: true,
        fetch: false,
        log: noopLog,
      })).rejects.toThrow(/存在未消费 changeset：extra\.md/);
    });
  });

  it("rejects a local feature behind origin/feature (N2)", async () => {
    await withFixture({ originBare: true }, async (fx) => {
      fx.git("checkout", "-b", "feature");
      fx.write("docs/note.md", "v1\n");
      recordReview(fx, { reason: "fixture: note v1" });
      fx.commit("docs: note v1");
      fx.git("push", "-q", "-u", "origin", "feature");
      fx.write("docs/note.md", "v2\n");
      recordReview(fx, { reason: "fixture: note v2" });
      fx.commit("docs: note v2");
      fx.git("push", "-q", "origin", "feature");
      fx.git("reset", "--hard", "HEAD~1");

      await expect(runMainSyncPrepare({
        dryRun: true,
        fetch: false,
        log: noopLog,
      })).rejects.toThrow(/落后于 origin\/feature/);
    });
  });

  it("rejects a local feature diverged from origin/feature (N2)", async () => {
    await withFixture({ originBare: true }, async (fx) => {
      fx.git("checkout", "-b", "feature");
      fx.write("docs/note.md", "base\n");
      recordReview(fx, { reason: "fixture: note base" });
      const baseSha = fx.commit("docs: note base");
      fx.git("push", "-q", "-u", "origin", "feature");

      // 远端推进一个提交（R）
      fx.write("docs/note.md", "remote\n");
      recordReview(fx, { reason: "fixture: note remote" });
      fx.commit("docs: remote change");
      fx.git("push", "-q", "--force", "origin", "feature");

      // 本地回到 base 后做一个分叉提交（L）
      fx.git("reset", "--hard", baseSha);
      fx.write("docs/note.md", "local\n");
      recordReview(fx, { reason: "fixture: note local" });
      fx.commit("docs: local change");

      await expect(runMainSyncPrepare({
        dryRun: true,
        fetch: false,
        log: noopLog,
      })).rejects.toThrow(/已分叉/);
    });
  });

  it("allows a local feature ahead of origin/feature with a warning", async () => {
    await withFixture({ originBare: true }, async (fx) => {
      fx.git("checkout", "-b", "feature");
      fx.write("docs/note.md", "v1\n");
      recordReview(fx, { reason: "fixture: note v1" });
      fx.commit("docs: note v1");
      fx.git("push", "-q", "-u", "origin", "feature");
      fx.write("docs/note.md", "v2 (local ahead)\n");
      recordReview(fx, { reason: "fixture: note v2" });
      fx.commit("docs: note v2");
      const logs: string[] = [];

      const result = await runMainSyncPrepare({
        dryRun: true,
        fetch: false,
        log: (message) => logs.push(message),
      });

      expect(result.branch).toBe("sync-main");
      expect(logs.join("\n")).toContain("领先 origin/feature");
      expect(fx.git("status", "--porcelain")).toBe("");
    });
  });
});

describe("release:merge CLI argument safety (N4)", () => {
  it("rejects --apply combined with --dry-run instead of silently pushing", async () => {
    await expect(runReleaseMergeCli(["--apply", "--dry-run"])).rejects.toThrow(/--apply 与 --dry-run 不能同时使用/);
  });

  it("prints usage for --help", async () => {
    const logs: string[] = [];
    const original = console.log;
    console.log = (message?: unknown) => {
      logs.push(String(message));
    };
    try {
      await runReleaseMergeCli(["--help"]);
    } finally {
      console.log = original;
    }
    expect(logs.join("\n")).toContain("--apply");
  });
});

describe("fixture sanity", () => {
  it("has intent CLI available and clean baseline state", () => {
    expect(INTENT_CLI).toContain("intent");
    const fx = createFixture();
    try {
      expect(pendingCount(fx)).toBe(0);
      expect(pendingCount(fx, { base: "main" })).toBe(0);
      fx.write("docs/note.md", "note\n");
      fx.commit("docs: add note");
      expect(pendingCount(fx)).toBe(1);
      expect(recordReview(fx)).toBeGreaterThanOrEqual(1);
      fx.commit("chore: record note review");
      expect(pendingCount(fx)).toBe(0);
    } finally {
      fx.cleanup();
    }
  });

  it("classifies the controlled conflict set", () => {
    expect(classifyReleaseConflict("package.json")).toBe("package-version");
    expect(classifyReleaseConflict(".changeset/pre/a.md")).toBe("pre-archive");
    expect(classifyReleaseConflict(".intent/review-state.json")).toBe("review-state");
    expect(classifyReleaseConflict("README.md")).toBe("unexpected");
  });
});
