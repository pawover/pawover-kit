/**
 * 本地正式版准备入口（`pnpm release:merge`）——设计 §3.3.3 的本地调试/应急 CLI。
 *
 * 正式流程中由 CI 的 `prepare-stable` / `refresh-stable-pr` 自动准备
 * `release-main → main` PR 并开启 auto-merge；人工唯一操作 = 审核并 Approve。
 * 本 CLI **默认 dry-run**：只做本地准备与校验（不推送、不开 PR）；
 * 显式传 `--apply` 才推送 release-main 并创建/更新 PR（开启 auto-merge）。
 *
 * 用法：
 *   pnpm release:merge                                  # 默认 dry-run（本地准备+校验）
 *   pnpm release:merge --skip-npm-check                 # dry-run 且跳过 npm view（离线调试）
 *   pnpm release:merge --apply                          # 推送 release-main + 创建/更新 PR
 *   pnpm release:merge --apply --skip-npm-check         # 不允许：--skip-npm-check 与 --apply 互斥
 */

import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  assertFeatureBranchReady,
  assertFeatureInSyncWithOrigin,
  assertNoPendingChangesets,
  gitOrThrow,
  runStableReleasePrepare
} from "./releasePrepareCore.ts";

export const RELEASE_MERGE_USAGE = `用法:
  pnpm release:merge [--apply] [--skip-npm-check]

说明:
  默认 dry-run：只在本地完成合并/冲突处理/版本剥离/账本重算与校验，不推送、不开 PR。
  --apply            推送 release-main 并创建/更新正式版 PR（开启 auto-merge = merge commit）
  --skip-npm-check   跳过 npm view 撞车检查（仅限 dry-run 离线调试）
  正常发布流程不需要手动运行本命令：alpha 发布成功后 CI 自动准备/刷新正式版 PR。`;

export async function runReleaseMergeCli (argv: string[]): Promise<void> {
  if (argv.includes("--help") || argv.includes("-h")) {
    console.log(RELEASE_MERGE_USAGE);

    return;
  }
  const apply = argv.includes("--apply");
  if (argv.includes("--dry-run") && apply) {
    throw new Error(`--apply 与 --dry-run 不能同时使用（dry-run 不推送/不开 PR，请二选一）\n\n${RELEASE_MERGE_USAGE}`);
  }
  const dryRun = !apply;
  const skipNpmCheck = argv.includes("--skip-npm-check");
  const unknown = argv.filter((arg) => !["--apply", "--dry-run", "--skip-npm-check"].includes(arg));
  if (unknown.length > 0) {
    throw new Error(`未知参数：${unknown.join(" ")}\n\n${RELEASE_MERGE_USAGE}`);
  }

  assertFeatureBranchReady();
  try {
    gitOrThrow(["fetch", "--no-tags", "origin"]);
  } catch (error) {
    const message = error instanceof Error
      ? error.message
      : String(error);
    throw new Error(`git fetch origin 失败，无法确认远端 feature 状态；请检查网络/权限后重试：${message}`, { cause: error });
  }
  const sync = assertFeatureInSyncWithOrigin();
  if (sync.ahead) {
    console.warn(
      `⚠ 本地 feature（${sync.localHead.slice(0, 7)}）领先 origin/feature（${sync.remoteHead.slice(0, 7)}），`
      + "放行（领先提交将进入正式版准备）",
    );
  }
  assertNoPendingChangesets("正式版准备前必须消费（走 feature alpha 版本流程）或删除");

  const result = await runStableReleasePrepare({
    sourceSha: "HEAD",
    baseRef: "origin/main",
    branch: "release-main",
    push: apply,
    createPr: apply,
    dryRun,
    skipNpmCheck,
    fetch: false,
  });

  if (result.outcome === "stale") {
    console.log("✔ 正式版准备：无更高稳定版目标版本（PR 已过时 / 无需发布）。");

    return;
  }
  if (result.pr) {
    console.log(`✔ 正式版发布 PR #${result.pr.number}：${result.pr.html_url}（auto-merge: ${result.pr.autoMerge ?? "-"}）`);
    console.log("→ 请人工审核并 Approve（auto-merge 会以 merge commit 合并；不要手动 Squash/Rebase）；合并后自动发布 latest。");
  } else {
    console.log("→ dry-run 完成：未推送、未创建 PR（使用 --apply 才会推送并创建/更新 PR）。");
  }
}

const isEntryPoint = process.argv[1] !== undefined
  && resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isEntryPoint) {
  runReleaseMergeCli(process.argv.slice(2)).catch((error) => {
    const message = error instanceof Error
      ? error.message
      : String(error);
    console.error(`\n❌ 正式版准备失败：${message}`);
    process.exit(1);
  });
}
