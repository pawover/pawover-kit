/**
 * 正式版发布准备 CLI（CI 自动准备入口与本地调试入口共用）。
 *
 * 正常流程（CI，无人工触发）：
 *   `.github/workflows/release.yml` 的 `prepare-stable` job（alpha 发布成功后自动）：
 *     node scripts/prepareReleasePr.ts --source-sha <已发布 alpha commit> --base origin/main --push --pr
 *   `refresh-stable-pr` job（push main 时，若存在 open release-main PR）：
 *     node scripts/prepareReleasePr.ts --refresh --base origin/main --push --pr
 * 本地调试（不推送、不开 PR）：
 *   node scripts/prepareReleasePr.ts --source-sha HEAD --dry-run --skip-npm-check
 *
 * 用法：
 *   node scripts/prepareReleasePr.ts --source-sha <sha> [--base origin/main] [--branch release-main]
 *        [--push] [--pr] [--dry-run] [--skip-npm-check] [--no-fetch]
 *   node scripts/prepareReleasePr.ts --refresh [--base origin/main] [--branch release-main]
 *        [--push] [--pr] [--dry-run] [--skip-npm-check] [--no-fetch]
 *
 * 唯一人工操作：审核并 Approve 正式版 PR（auto-merge 以 merge commit 自动合并）。
 */

import { fileURLToPath } from "node:url";
import {
  createGithubTransport,
  findOpenPullRequest,
  parseSourceShaFromPrBody,
  runGit,
  runStableReleasePrepare,
  type GithubTransport,
  type StablePrepareResult
} from "./releasePrepareCore.ts";

export interface PrepareCliDeps {
  /** 测试注入的 GitHub 传输层；省略时使用 GH_TOKEN 调真实 API。 */
  transport?: GithubTransport;
  /** 测试注入的 transport 工厂（默认 createGithubTransport）；用于验证凭据缺失提示。 */
  transportFactory?: () => GithubTransport;
}

export interface CliOptions {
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

export const USAGE = `用法:
  node scripts/prepareReleasePr.ts --source-sha <sha> [--base origin/main] [--branch release-main]
       [--push] [--pr] [--dry-run] [--skip-npm-check] [--no-fetch]
  node scripts/prepareReleasePr.ts --refresh [--base origin/main] [--branch release-main]
       [--push] [--pr] [--dry-run] [--skip-npm-check] [--no-fetch]

说明:
  --source-sha      已发布 alpha 的源提交（自动正式版准备的输入；不传则在非 --refresh 时报错）
  --base            稳定版基线 ref（默认 origin/main）
  --branch          生成的发布分支（默认 release-main）
  --push            推送 release-main（默认不推送；--dry-run 时即使传了也跳过）
  --pr              创建/更新正式版 PR 并开启 auto-merge（需要 GH_TOKEN 或 git credential；--dry-run 时跳过）
  --dry-run         只做本地准备与校验，不推送、不开 PR
  --skip-npm-check  跳过 npm view 撞车检查（仅限本地 dry-run/测试；与 --push 互斥）
  --refresh         查询 open 的 release-main → main PR，读取其中的 Tested-Source-SHA 后刷新该 PR
  --no-fetch        不执行 git fetch origin
  --help            显示本帮助

正常发布流程不依赖人工运行本脚本：alpha 发布成功后 CI 自动准备/刷新正式版 PR 并开启
auto-merge（merge commit）；唯一人工操作 = 审核并 Approve 该 PR。`;

export function parseArgs (argv: string[]): CliOptions {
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

async function resolveRefreshSourceSha (
  options: CliOptions,
  transport: GithubTransport,
): Promise<string | null> {
  const pr = await findOpenPullRequest(transport, options.branch, "main");
  if (!pr) {
    console.log(`✔ 当前没有 open 的 ${options.branch} → main PR，跳过刷新`);

    return null;
  }
  const sourceSha = parseSourceShaFromPrBody(pr.body ?? "");
  if (!sourceSha) {
    throw new Error(`PR #${pr.number} 的 body 中找不到 Tested-Source-SHA，无法自动刷新`);
  }
  if (runGit(["cat-file", "-e", `${sourceSha}^{commit}`]).status !== 0) {
    if (options.fetch !== false) {
      runGit(["fetch", "--no-tags", "origin", "+refs/heads/feature:refs/remotes/origin/feature"]);
    }
    if (runGit(["cat-file", "-e", `${sourceSha}^{commit}`]).status !== 0) {
      throw new Error(`刷新 PR #${pr.number} 需要的源提交 ${sourceSha} 不在本地对象库中`);
    }
  }

  return sourceSha;
}

export async function runPrepareCli (
  argv: string[],
  deps: PrepareCliDeps = {},
): Promise<StablePrepareResult | null> {
  const options = parseArgs(argv);
  if (options.help) {
    console.log(USAGE);

    return null;
  }

  const needsTransport = options.refresh || (options.createPr && !options.dryRun);
  let transport = deps.transport;
  if (!transport && needsTransport) {
    try {
      transport = (deps.transportFactory ?? createGithubTransport)();
    } catch (error) {
      const message = error instanceof Error
        ? error.message
        : String(error);
      if (options.refresh) {
        throw new Error(
          `--refresh 需要查询 open 的 ${options.branch} → main PR 以读取 Tested-Source-SHA：`
          + "请设置 GH_TOKEN（或可用的 git credential GitHub 凭据），或由调用方注入 transport。"
          + `原因：${message}`,
          { cause: error },
        );
      }
      throw error;
    }
  }

  let sourceSha = options.sourceSha;
  if (options.refresh) {
    sourceSha = await resolveRefreshSourceSha(options, transport!) ?? undefined;
    if (!sourceSha) {
      return null;
    }
  }
  if (!sourceSha) {
    throw new Error(`缺少 --source-sha（或 --refresh）\n\n${USAGE}`);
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
    ...(transport
      ? { transport }
      : {}),
  });

  if (result.outcome === "stale") {
    console.log(
      `✔ 正式版 PR 已过时处理完成（dry-run=${options.dryRun}）：source ${result.sourceSha.slice(0, 7)} 无更高稳定版目标版本（PR 已过时/无需发布）；`
      + `关闭 PR=${result.staleClosed
        ? `#${result.staleClosed.number}`
        : "无"}，删除远端分支=${result.staleBranchDeleted === true
        ? "是"
        : result.staleBranchDeleted === false
          ? "无远端分支"
          : "未操作"}`,
    );

    return result;
  }

  console.log(
    `✔ 正式版准备${options.dryRun
      ? "（dry-run）"
      : ""}完成：branch=${result.branch}，`
      + `merge-base=${result.mergeBase.slice(0, 7)}，pushed=${result.pushed}，`
      + `pr=${result.pr
        ? `#${result.pr.number} ${result.pr.html_url}（auto-merge: ${result.pr.autoMerge ?? "-"}）`
        : "未创建"}`,
  );
  console.log(`  本轮发布版本：${result.versions.map((item) => `${item.name}@${item.version}`).join(", ")}`);
  if (result.pr) {
    console.log("  ⚠ 正式版唯一人工操作：审核并 Approve 本 PR（已开启 auto-merge，批准后自动以 merge commit 合并；不要手动 Squash/Rebase）。");
  }
  if (!options.dryRun && !options.push) {
    console.log("  未推送（本轮结束已清理本地临时分支）；使用 --push --pr 才会生成远端分支/PR。");
  }

  return result;
}

const isEntryPoint = process.argv[1] !== undefined
  && (await import("node:path")).resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isEntryPoint) {
  runPrepareCli(process.argv.slice(2)).catch((error) => {
    const message = error instanceof Error
      ? error.message
      : String(error);
    console.error(`\n❌ 正式版准备失败：${message}`);

    process.exit(1);
  });
}
