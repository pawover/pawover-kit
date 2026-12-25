/**
 * 非发版同步入口（`pnpm sync:main`，feature → main 非发布内容同步）。
 *
 * 与正式版准备共享 releasePrepareCore：冲突分类/确定性处理、`.changeset/pre/` 清理、
 * 版本号还原为 main 侧、review-state 重算、两视角 0 pending、main-guard、
 * feature-diff-guard、推送与 PR API。人工合并闸门保留（不开启 auto-merge）。
 * 正式版准备由 CI 自动完成；本命令仅用于非发布内容同步。
 *
 * 用法：
 *   pnpm sync:main            # 推送 sync-main 并创建/更新 PR（人工合并）
 *   pnpm sync:main --dry-run  # 本地准备与校验，不推送/不开 PR
 */

import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { runMainSyncPrepare } from "./releasePrepareCore.ts";

export async function runSyncMainCli (argv: string[]): Promise<void> {
  if (argv.includes("--help") || argv.includes("-h")) {
    console.log("用法：pnpm sync:main [--dry-run]\n\n非发布内容同步到 main：创建 sync-main → main PR（版本保持 main 侧，不触发正式版发布；人工合并）。");

    return;
  }
  const dryRun = argv.includes("--dry-run");
  const unknown = argv.filter((arg) => arg !== "--dry-run");
  if (unknown.length > 0) {
    throw new Error(`未知参数：${unknown.join(" ")}`);
  }


  const result = await runMainSyncPrepare({
    sourceSha: "HEAD",
    baseRef: "origin/main",
    branch: "sync-main",
    push: !dryRun,
    createPr: !dryRun,
    dryRun,
  });

  if (result.pr) {
    console.log(`✔ 同步 PR #${result.pr.number}：${result.pr.html_url}`);
    console.log("→ 请人工审查后合并（合并不触发版本发布；不改 auto-merge）。");
  } else if (dryRun) {
    console.log("→ dry-run 完成：未推送、未创建 PR。");
  } else {
    console.log("✔ 同步准备完成（未创建 PR）。");
  }
}

const isEntryPoint = process.argv[1] !== undefined
  && resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isEntryPoint) {
  runSyncMainCli(process.argv.slice(2)).catch((error) => {
    const message = error instanceof Error
      ? error.message
      : String(error);
    console.error(`\n❌ main 同步失败：${message}`);
    process.exit(1);
  });
}
