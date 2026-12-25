/**
 * 本地正式版准备入口（`pnpm release:merge`）。
 *
 * 正式流程中改由 CI 的 `prepare-stable` 自动准备 `release-main → main` PR，本 CLI
 * 仅保留本地调试/应急语义：调用共享的 `releasePrepareCore` 完成与 CI 完全相同的
 * 合并、确定性冲突处理、归档清理、版本剥离、review-state 重算与校验，再推送
 * `release-main` 并创建/更新正式版 PR（不自动合并，人工审核并 Merge 是唯一人工操作）。
 *
 * 用法：
 *   pnpm release:merge                      # 完整准备：推送 release-main + 创建/更新 PR
 *   pnpm release:merge --dry-run            # 只本地准备与校验，不推送、不开 PR
 *   pnpm release:merge --dry-run --skip-npm-check
 */

import { existsSync, readdirSync } from "node:fs";
import { gitTrim, runGit, runStableReleasePrepare } from "./releasePrepareCore.ts";

function isAncestor (ancestor: string, descendant: string): boolean {
  return runGit(["merge-base", "--is-ancestor", ancestor, descendant]).status === 0;
}

function hasMergeInProgress (): boolean {
  return runGit(["rev-parse", "--verify", "--quiet", "MERGE_HEAD"]).status === 0;
}

function hasPendingChangesets (): string[] {
  if (!existsSync(".changeset")) {
    return [];
  }

  return readdirSync(".changeset").filter((file) => file.endsWith(".md") && file !== "README.md");
}

async function main () {
  const args = process.argv.slice(2);
  const dryRun = args.includes("--dry-run");
  const skipNpmCheck = args.includes("--skip-npm-check");

  if (gitTrim(["rev-parse", "--abbrev-ref", "HEAD"]) !== "feature") {
    throw new Error(`必须在 feature 分支运行（当前：${gitTrim(["rev-parse", "--abbrev-ref", "HEAD"])}）`);
  }
  if (gitTrim(["status", "--porcelain"]) !== "") {
    throw new Error(`工作区不干净，请先提交或暂存改动：\n${gitTrim(["status", "--porcelain"])}`);
  }
  if (hasMergeInProgress()) {
    throw new Error("检测到未完成的合并，请先 git merge --continue 或 git merge --abort 后重跑");
  }

  runGit(["fetch", "--no-tags", "origin"]);
  const localHead = gitTrim(["rev-parse", "HEAD"]);
  const remoteHead = gitTrim(["ls-remote", "--heads", "origin", "refs/heads/feature"]).split(/\s+/)[0] ?? "";
  if (localHead !== remoteHead) {
    if (isAncestor(remoteHead, localHead)) {
      console.warn(`⚠ 本地 feature（${localHead.slice(0, 7)}）领先 origin/feature（${remoteHead.slice(0, 7)}），放行（领先提交将进入正式版准备）`);
    } else if (isAncestor(localHead, remoteHead)) {
      throw new Error(`本地 feature（${localHead.slice(0, 7)}）落后于 origin/feature（${remoteHead.slice(0, 7)}），请先 git pull --rebase origin feature 后重跑`);
    } else {
      throw new Error(`本地 feature（${localHead.slice(0, 7)}）与 origin/feature（${remoteHead.slice(0, 7)}）已分叉，请先同步后再运行`);
    }
  }

  const pending = hasPendingChangesets();
  if (pending.length > 0) {
    throw new Error(`存在未消费 changeset：${pending.join(", ")}。正式版准备前必须消费（走 feature alpha 版本流程）或删除`);
  }

  const result = await runStableReleasePrepare({
    sourceSha: "HEAD",
    baseRef: "origin/main",
    branch: "release-main",
    push: !dryRun,
    createPr: !dryRun,
    dryRun,
    skipNpmCheck,
    fetch: false,
  });

  if (result.pr) {
    console.log(`✔ 正式版发布 PR #${result.pr.number}：${result.pr.html_url}`);
    console.log("→ 请人工审核并 Merge（必须选择 Create a merge commit）；合并后自动发布 latest。");
  } else if (dryRun) {
    console.log("→ dry-run 完成：未推送、未创建 PR。");
  }
}

main().catch((error) => {
  const message = error instanceof Error
    ? error.message
    : String(error);
  console.error(`\n❌ 正式版准备失败：${message}`);
  process.exit(1);
});
