/**
 * 非发版同步入口（`pnpm sync:main`，feature → main 非发布内容同步）：
 * 与 `releaseMerge` 共享 releasePrepareCore 的 Git/API/审查记录基础能力；
 * 不剥离 prerelease、不检查版本是否已发布——版本号还原为 `origin/main` 侧，
 * 保证 main 版本不变、不触发正式版发布；人工合并闸门保留。
 *
 * 用法：
 *   pnpm sync:main
 */

import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { recordReviewOutcomes } from "./intentReview.ts";
import { PACKAGE_FILES } from "./packages.ts";
import {
  BOT_IDENTITY,
  findOpenPullRequest,
  getGhToken,
  gitOrThrow,
  gitTrim,
  runGit,
  upsertPullRequest
} from "./releasePrepareCore.ts";

const HEAD_BRANCH = "sync-main";
const SYNC_REVIEW_REASON
  = "main 同步：剔除 .changeset/pre 归档并将版本号还原为 origin/main 侧，仅发布元数据与 typedoc 生成文档变更，"
    + "无源码实现、skill 或 planning 记录变动。";

function isAncestor (ancestor: string, descendant: string): boolean {
  return runGit(["merge-base", "--is-ancestor", ancestor, descendant]).status === 0;
}

function hasMergeInProgress (): boolean {
  return runGit(["rev-parse", "--verify", "--quiet", "MERGE_HEAD"]).status === 0;
}

function pendingChangesets (): string[] {
  if (!existsSync(".changeset")) {
    return [];
  }

  return readdirSync(".changeset").filter((file) => file.endsWith(".md") && file !== "README.md");
}

function cleanup (): void {
  gitOrThrow(["switch", "feature"]);
  const removed = runGit(["branch", "-D", HEAD_BRANCH]);
  console.log(
    removed.status === 0
      ? `   ✔ 已切回 feature 并删除本地 ${HEAD_BRANCH}（远端保留至 PR 合并后自动删除）`
      : "   ✔ 已切回 feature（本地 sync-main 删除失败，可手动清理）",
  );
}

async function main () {
  if (gitTrim(["rev-parse", "--abbrev-ref", "HEAD"]) !== "feature") {
    throw new Error(`必须在 feature 分支运行（当前：${gitTrim(["rev-parse", "--abbrev-ref", "HEAD"])}）`);
  }
  if (gitTrim(["status", "--porcelain"]) !== "") {
    throw new Error(`工作区不干净，请先提交或暂存改动：\n${gitTrim(["status", "--porcelain"])}`);
  }
  if (hasMergeInProgress()) {
    throw new Error("检测到未完成的合并，请先 git merge --continue 或 git merge --abort 后重跑");
  }

  gitOrThrow(["fetch", "--no-tags", "origin"]);
  const localHead = gitTrim(["rev-parse", "HEAD"]);
  const remoteHead = gitTrim(["ls-remote", "--heads", "origin", "refs/heads/feature"]).split(/\s+/)[0] ?? "";
  if (localHead !== remoteHead) {
    if (isAncestor(remoteHead, localHead)) {
      console.log(`   ⚠ 本地 feature（${localHead.slice(0, 7)}）领先 origin/feature（${remoteHead.slice(0, 7)}），放行续跑`);
    } else if (isAncestor(localHead, remoteHead)) {
      throw new Error(`本地 feature（${localHead.slice(0, 7)}）落后于 origin/feature（${remoteHead.slice(0, 7)}），请先 git pull --rebase origin feature 后重跑`);
    } else {
      throw new Error(`本地 feature（${localHead.slice(0, 7)}）与 origin/feature（${remoteHead.slice(0, 7)}）已分叉，请先同步后再运行`);
    }
  }

  const pending = pendingChangesets();
  if (pending.length > 0) {
    throw new Error(
      `存在未消费 changeset：${pending.join(", ")}。同步前必须消费（走 version 通道）或删除，否则会污染 main 的 changeset 判定`,
    );
  }

  let token: string | undefined;
  try {
    token = getGhToken();
    const existingReleasePr = await findOpenPullRequest("release-main", "main", token);

    if (existingReleasePr) {
      console.log(`   ⚠ 存在 open 正式版发布 PR #${existingReleasePr.number}：${existingReleasePr.html_url}`);
      console.log("     同步内容与正式版发布内容将同时在 main 上生效，请确认两者不冲突。");
    }
  } catch (error) {
    // 无 GitHub 凭据时仍允许本地完成分支准备；PR 创建阶段会再显式失败
    console.warn(`   ⚠ 无法检查 open 的 release-main PR：${error instanceof Error
      ? error.message
      : String(error)}`);
  }

  console.log("① 合并 main 分支，版本号以 main 侧为准");
  const merge = runGit(["merge", "origin/main", "--no-edit"]);
  if (merge.status !== 0) {
    if (hasMergeInProgress()) {
      throw new Error(
        "合并存在冲突：请手动解决（版本号可任取，第②步会还原为 main 侧），完成后 git add 全部文件并 git merge --continue，再重跑 pnpm sync:main",
      );
    }
    throw new Error(`git merge origin/main 失败：${merge.stderr.trim() || merge.stdout.trim()}`);
  }
  console.log("   ✔ 合并完成");

  console.log("② 清理预发布归档并把版本号还原为 main 侧");
  if (existsSync(".changeset/pre")) {
    runGit(["rm", "-r", "-q", "--", ".changeset/pre"]);
    rmSync(".changeset/pre", { recursive: true, force: true });
    console.log("   ✔ 已清理 .changeset/pre/ 归档");
  }
  const restored: { name: string; version: string }[] = [];
  for (const file of PACKAGE_FILES) {
    const mainVersion = JSON.parse(gitOrThrow(["show", `origin/main:${file}`])).version;
    const pkg = JSON.parse(readFileSync(file, "utf8"));
    if (pkg.version !== mainVersion) {
      pkg.version = mainVersion;
      writeFileSync(file, `${JSON.stringify(pkg, null, 2)}\n`);
      restored.push({ name: pkg.name, version: mainVersion });
    }
  }
  for (const { name, version } of restored) {
    console.log(`   ✔ ${name}: 还原为 ${version}`);
  }
  if (restored.length === 0) {
    console.log("   ✔ 版本号与 main 一致，无需还原");
  }

  console.log("③ 在 sync-main 提交同步内容");
  runGit(["branch", "-D", HEAD_BRANCH]);
  gitOrThrow(["switch", "-c", HEAD_BRANCH]);
  gitOrThrow(["add", "-A"]);
  if (gitTrim(["diff", "--cached", "--name-only"]) !== "") {
    gitOrThrow([...BOT_IDENTITY, "commit", "-m", "chore: 同步 feature 内容至 main"]);
    console.log("   ✔ 已提交到 sync-main（feature 保持原状）");
  } else {
    console.log("   ✔ 无变更可提交（feature 与 main 内容一致）");
  }

  console.log("④ 记录本次同步的审查结论");
  if (recordReviewOutcomes({ base: "origin/main", reason: SYNC_REVIEW_REASON })) {
    gitOrThrow(["add", ".intent/review-state.json"]);
    gitOrThrow([...BOT_IDENTITY, "commit", "-m", "chore(release): 记录 main 同步的审查结论"]);
    console.log("   ✔ 审查结论已提交到 sync-main");
  }

  console.log("⑤ 推送 sync-main（--force-with-lease --no-verify）");
  const remoteRef = `refs/heads/${HEAD_BRANCH}`;
  const remoteLine = gitTrim(["ls-remote", "--heads", "origin", remoteRef]);
  const oldSha = remoteLine.split(/\s+/)[0] ?? "";
  if (oldSha && runGit(["rev-parse", "--verify", `${oldSha}^{commit}`]).status === 0
    && gitTrim(["rev-parse", `${oldSha}^{tree}`]) === gitTrim(["rev-parse", "HEAD^{tree}"])) {
    console.log("   ✔ 远端 sync-main 树已与本次结果一致，跳过推送");
  } else {
    const pushArgs = ["push", "--no-verify"];
    if (oldSha) {
      pushArgs.push(`--force-with-lease=${remoteRef}:${oldSha}`);
    }
    pushArgs.push("origin", `HEAD:${remoteRef}`);
    gitOrThrow(pushArgs);
    console.log("   ✔ sync-main 已推送");
  }

  console.log("⑥ 创建/更新同步 PR，等待人工合并");
  const existing = await findOpenPullRequest(HEAD_BRANCH, "main");
  let pr: { number: number; html_url: string; updated: boolean };
  if (existing) {
    pr = { number: existing.number, html_url: existing.html_url, updated: false };
    console.log(`   ✔ 已存在 open 同步 PR #${existing.number}：${existing.html_url}`);
  } else {
    pr = await upsertPullRequest({
      branch: HEAD_BRANCH,
      base: "main",
      title: "chore: Sync feature content to main",
      body:
        "非发版同步 PR：将 feature 的文档等非发布内容合入 main（版本号保持 main 侧，不触发正式版发布）。\n\n"
        + "**此 PR 不启用 auto-merge，需人工审查后手动合并。**",
    });
    console.log(`   ✔ PR #${pr.number} 已创建：${pr.html_url}`);
  }
  console.log("   → 请人工审查后合并（合并不触发版本发布）");
  cleanup();
}

main().catch((error) => {
  const message = error instanceof Error
    ? error.message
    : String(error);
  console.error(`\n❌ main 同步失败：${message}`);
  if (gitTrim(["rev-parse", "--abbrev-ref", "HEAD"]) === HEAD_BRANCH && !hasMergeInProgress()) {
    try {
      cleanup();
    } catch {
      /* 已尽力清理 */
    }
  }
  process.exit(1);
});
