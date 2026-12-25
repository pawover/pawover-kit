/**
 * 正式版发布准备 CLI（CI 自动准备入口与本地调试入口共用）。
 *
 * 正常流程：`.github/workflows/release.yml` 的 `prepare-stable` job 在 alpha 发布成功后
 * 自动调用（无人工触发）：
 *   node scripts/prepareReleasePr.ts --source-sha <已发布 alpha commit> --base origin/main --push --pr
 * main 推进时 `refresh-stable-pr` job 调用：
 *   node scripts/prepareReleasePr.ts --refresh --base origin/main --push --pr
 * 本地调试（不推送/不开 PR）：
 *   node scripts/prepareReleasePr.ts --source-sha HEAD --dry-run --skip-npm-check
 *
 * 用法：
 *   node scripts/prepareReleasePr.ts --source-sha <sha> [--base origin/main] [--branch release-main]
 *        [--push] [--pr] [--dry-run] [--skip-npm-check] [--no-fetch]
 *   node scripts/prepareReleasePr.ts --refresh [--base origin/main] [--branch release-main]
 *        [--push] [--pr] [--dry-run] [--skip-npm-check] [--no-fetch]
 */

import { findOpenPullRequest, parseSourceShaFromPrBody, runGit, runStableReleasePrepare } from "./releasePrepareCore.ts";

interface CliOptions {
  sourceSha?: string;
  baseRef: string;
  branch: string;
  push: boolean;
  createPr: boolean;
  dryRun: boolean;
  skipNpmCheck: boolean;
  fetch: boolean;
  refresh: boolean;
  help: boolean;
}

const USAGE = `用法:
  node scripts/prepareReleasePr.ts --source-sha <sha> [--base origin/main] [--branch release-main]
       [--push] [--pr] [--dry-run] [--skip-npm-check] [--no-fetch]
  node scripts/prepareReleasePr.ts --refresh [--base origin/main] [--branch release-main]
       [--push] [--pr] [--dry-run] [--skip-npm-check] [--no-fetch]

说明:
  --source-sha      已发布 alpha 的源提交（自动正式版准备的输入；不传则在非 --refresh 时报错）
  --base            稳定版基线 ref（默认 origin/main）
  --branch          生成的发布分支（默认 release-main）
  --push            推送 release-main（默认不推送；--dry-run 时即使传了也跳过）
  --pr              创建/更新正式版 PR（需要 GH_TOKEN 或 git credential；--dry-run 时跳过）
  --dry-run         只做本地准备与校验，不推送、不开 PR
  --skip-npm-check  跳过 npm view 撞车检查（仅限 dry-run/测试；与 --push 互斥）
  --refresh         查询 open 的 release-main → main PR，读取其中的 Tested-Source-SHA 后刷新该 PR
  --no-fetch        不执行 git fetch origin
  --help            显示本帮助`;

function parseArgs (argv: string[]): CliOptions {
  const options: CliOptions = {
    baseRef: "origin/main",
    branch: "release-main",
    push: false,
    createPr: false,
    dryRun: false,
    skipNpmCheck: false,
    fetch: true,
    refresh: false,
    help: false,
  };

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    const next = argv[index + 1];
    switch (arg) {
      case "--source-sha": {
        if (next === undefined) {
          throw new Error(`--source-sha 缺少参数值\n\n${USAGE}`);
        }
        options.sourceSha = next;
        index += 1;
        break;
      }
      case "--base": {
        if (next === undefined) {
          throw new Error(`--base 缺少参数值\n\n${USAGE}`);
        }
        options.baseRef = next;
        index += 1;
        break;
      }
      case "--branch": {
        if (next === undefined) {
          throw new Error(`--branch 缺少参数值\n\n${USAGE}`);
        }
        options.branch = next;
        index += 1;
        break;
      }
      case "--push": {
        options.push = true;
        break;
      }
      case "--pr": {
        options.createPr = true;
        break;
      }
      case "--dry-run": {
        options.dryRun = true;
        break;
      }
      case "--skip-npm-check": {
        options.skipNpmCheck = true;
        break;
      }
      case "--refresh": {
        options.refresh = true;
        break;
      }
      case "--no-fetch": {
        options.fetch = false;
        break;
      }
      case "--help":
      case "-h": {
        options.help = true;
        break;
      }

      default: {
        if (arg !== undefined) {
          throw new Error(`未知参数：${arg}\n\n${USAGE}`);
        }
      }
    }
  }

  return options;
}

async function resolveRefreshSourceSha (options: CliOptions): Promise<string | null> {
  const pr = await findOpenPullRequest(options.branch, "main");
  if (!pr) {
    console.log(`✔ 当前没有 open 的 ${options.branch} → main PR，跳过刷新`);

    return null;
  }
  const sourceSha = parseSourceShaFromPrBody(pr.body ?? "");
  if (!sourceSha) {
    throw new Error(`PR #${pr.number} 的 body 中找不到 Tested-Source-SHA，无法自动刷新`);
  }
  if (runGit(["cat-file", "-e", `${sourceSha}^{commit}`]).status !== 0) {
    runGit(["fetch", "--no-tags", "origin", "+refs/heads/feature:refs/remotes/origin/feature"]);
    if (runGit(["cat-file", "-e", `${sourceSha}^{commit}`]).status !== 0) {
      throw new Error(`刷新 PR #${pr.number} 需要的源提交 ${sourceSha} 不在本地对象库中`);
    }
  }

  return sourceSha;
}

async function main () {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    console.log(USAGE);

    return;
  }

  let sourceSha = options.sourceSha;
  if (options.refresh) {
    sourceSha = await resolveRefreshSourceSha(options) ?? undefined;
    if (!sourceSha) {
      return;
    }
  }
  if (!sourceSha) {
    throw new Error(`缺少 --source-sha（或 --refresh）\n\n${USAGE}`);
  }
  if (options.dryRun && options.skipNpmCheck !== true) {
    // dry-run 默认允许跳过 npm 检查由调用方显式指定 --skip-npm-check，保持真实校验优先
  }

  const result = await runStableReleasePrepare({
    sourceSha,
    baseRef: options.baseRef,
    branch: options.branch,
    push: options.push,
    createPr: options.createPr,
    dryRun: options.dryRun,
    skipNpmCheck: options.skipNpmCheck,
    fetch: options.fetch,
  });

  console.log(
    `✔ 正式版准备${options.dryRun ? "（dry-run）" : ""}完成：branch=${result.branch}，`
    + `merge-base=${result.mergeBase.slice(0, 7)}，pushed=${result.pushed}，`
    + `pr=${result.pr
      ? `#${result.pr.number} ${result.pr.html_url}`
      : "未创建"}`,
  );
  console.log(`  版本：${result.versions.map((item) => `${item.name}@${item.version}`).join(", ")}`);
  if (result.pr) {
    console.log("  ⚠ 正式版唯一人工操作：审核并 Merge 本 PR，必须选择 Create a merge commit。");
  }
  if (!options.dryRun && !options.push) {
    console.log(`  本地准备分支 ${result.branch} 已生成（未推送；本轮结束已清理本地临时分支，可使用 --push --pr 生成远端分支/PR）`);
  }
}

main().catch((error) => {
  const message = error instanceof Error
    ? error.message
    : String(error);
  console.error(`\n❌ 正式版准备失败：${message}`);

  process.exit(1);
});
