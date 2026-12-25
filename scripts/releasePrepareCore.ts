/**
 * 正式版发布自动准备的核心逻辑（共享给 CI 的 `prepare-stable` / `refresh-stable-pr`
 * 与本地调试 CLI `prepareReleasePr.ts` / `releaseMerge.ts`）。
 *
 * 流程固定为：
 *  1. 从 `baseRef`（默认 origin/main）创建临时 `release-main` 或 `sync-main` 分支；
 *  2. merge 已发布/指定源提交，按确定性规则自动解决冲突：
 *     - `PACKAGE_FILES`：取 feature 侧；随后统一剥离 prerelease 版本号；
 *     - `.changeset/pre/**`：feature 侧存在则取 feature 侧，否则删除；最终整体删除；
 *     - `.intent/review-state.json`：先取 feature 侧占位，随后按内容 hash 并集重算；
 *     - 其它路径冲突：fail-closed（不自动选边，回滚本地分支并抛出）；
 *  3. 清理 `.changeset/pre/`，剥离 `PACKAGE_FILES` 的 prerelease 后缀，校验版本不倒退且未发布；
 *  4. 合并/重算 `.intent/review-state.json`（并集 + hash 匹配 + `recordReviewOutcomes`
 *     白名单记录 + 孤儿清理），再做两视角 0 pending / main-guard / feature-diff-guard 校验；
 *  5. 提交、`--force-with-lease` 推送（`--no-verify`），用 App token 创建或更新 PR；
 *     合并方式由 PR 文案与流程要求为 Create a merge commit（人工唯一操作）。
 */

import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { RELEASE_METADATA_PATHS, readReviewReport, recordReviewOutcomes } from "./intentReview.ts";
import {
  assertCompatibleBaselines,
  auditReviewSnapshots,
  createWorktreeHashResolver,
  findMissingMainRecords,
  mergeReviewStates,
  normalizeDeletedSourceRecords,
  parseReviewState,
  pruneOrphanSourceItems,
  readReviewStateFile,
  REVIEW_STATE_PATH,
  serializeReviewState
} from "./releaseReviewState.ts";
import { PACKAGE_FILES } from "./packages.ts";

export const RELEASE_PREP_REASON
  = "正式版发布准备：自动合并 feature、清理 .changeset/pre 归档、剥离 prerelease 版本号并重算发版元数据审查状态，"
    + "无源码实现、skill 或 planning 记录变动。";

export const BOT_IDENTITY = [
  "-c",
  "user.name=github-actions[bot]",
  "-c",
  "user.email=41898282+github-actions[bot]@users.noreply.github.com",
];

export interface GitResult {
  status: number;
  stdout: string;
  stderr: string;
}

export function runGit (args: string[], options: { cwd?: string; stdio?: "pipe" | "inherit" } = {}): GitResult {
  const result = spawnSync("git", args, {
    cwd: options.cwd,
    encoding: "utf8",
    stdio: "pipe",
  });

  return {
    status: result.status ?? 1,
    stdout: result.stdout ?? "",
    stderr: result.stderr ?? "",
  };
}

export function gitOrThrow (args: string[], options: { cwd?: string } = {}): string {
  const result = runGit(args, options);
  if (result.status !== 0) {
    throw new Error(`git ${args.join(" ")} failed (${result.status}): ${result.stderr.trim() || result.stdout.trim()}`);
  }

  return result.stdout;
}

export function gitTrim (args: string[], options: { cwd?: string } = {}): string {
  return gitOrThrow(args, options).trim();
}

function gitSucceeds (args: string[]): boolean {
  return runGit(args).status === 0;
}

function splitNul (value: string): string[] {
  return value.split("\0").filter((entry) => entry.length > 0);
}

export type ConflictClass = "package-version" | "pre-archive" | "review-state" | "unexpected";

export function classifyReleaseConflict (filePath: string): ConflictClass {
  if (PACKAGE_FILES.includes(filePath)) {
    return "package-version";
  }
  if (filePath.startsWith(".changeset/pre/")) {
    return "pre-archive";
  }
  if (filePath === REVIEW_STATE_PATH) {
    return "review-state";
  }

  return "unexpected";
}

export type ConflictAction = "write-feature" | "remove" | "defer-review-state" | "abort";

export function resolveConflictAction (
  filePath: string,
  featureSideExists: boolean,
  allowParallelSquashFeatureSide = false,
): ConflictAction {
  switch (classifyReleaseConflict(filePath)) {
    case "package-version":
      return "write-feature";
    case "review-state":
      return "defer-review-state";
    case "pre-archive":
      return featureSideExists ? "write-feature" : "remove";

    default:
      // 首次切换到 merge commit 前的过渡态：main 可能仍是旧 feature 树的 squash 快照
      // （base 树 == source 历史某祖先树，除 review-state 外无差异）。此时冲突只是
      // 并行历史造成，main 没有独立内容，取 feature 侧安全且不丢内容。
      if (allowParallelSquashFeatureSide) {
        return featureSideExists ? "write-feature" : "remove";
      }

      return "abort";
  }
}

/** 正式版准备允许的发布元数据路径（main-guard / feature-diff-guard 共用）。 */
export function isReleaseMetadataPath (filePath: string): boolean {
  return filePath === ".changeset/pre.json"
    || filePath.startsWith(".changeset/pre/")
    || classifyReleaseConflict(filePath) === "package-version"
    || filePath === REVIEW_STATE_PATH;
}

export function normalizeVersionBase (version: string): string {
  const match = /^(\d+\.\d+\.\d+)(?:[-+].*)?$/.exec(version);
  if (!match?.[1]) {
    throw new Error(`非法版本号：${JSON.stringify(version)}`);
  }

  return match[1];
}

export interface StripPackageResult {
  status: "stripped" | "unchanged";
  content: string;
  name: string;
  oldVersion: string;
  version: string;
}

export function stripPackagePrerelease (content: string): StripPackageResult {
  const pkg = JSON.parse(content);
  if (typeof pkg.name !== "string" || typeof pkg.version !== "string") {
    throw new Error("package.json 缺少字符串 name/version");
  }
  const oldVersion = pkg.version;
  const version = normalizeVersionBase(oldVersion);
  if (version === oldVersion) {
    return { status: "unchanged", content, name: pkg.name, oldVersion, version };
  }
  pkg.version = version;

  return {
    status: "stripped",
    content: `${JSON.stringify(pkg, null, 2)}\n`,
    name: pkg.name,
    oldVersion,
    version,
  };
}

export function compareVersionTriples (left: string, right: string): number {
  const toTriple = (version: string): [number, number, number] => {
    const match = /^(\d+)\.(\d+)\.(\d+)(?:[-+].*)?$/.exec(version);
    if (!match) {
      throw new Error(`非法版本号：${JSON.stringify(version)}`);
    }

    return [
      Number(match[1]),
      Number(match[2]),
      Number(match[3]),
    ];
  };
  const a = toTriple(left);
  const b = toTriple(right);
  for (let index = 0; index < 3; index += 1) {
    if (a[index] !== b[index]) {
      return (a[index] ?? 0) - (b[index] ?? 0);
    }
  }

  return 0;
}

export interface PrBodyInput {
  sourceSha: string;
  versions: { name: string; version: string }[];
}

export function buildReleasePrBody (input: PrBodyInput): string {
  const versionLines = input.versions.map(({ name, version }) => `- \`${name}@${version}\``).join("\n");

  return [
    "正式版发布 PR（由 CI 的 `prepare-stable` 根据已发布的 alpha 提交自动准备）。",
    "",
    `Tested-Source-SHA: ${input.sourceSha}`,
    "",
    "本次将包含以下稳定版版本：",
    versionLines,
    "",
    "**合并要求：必须选择 Create a merge commit（不要使用 Squash / Rebase merge）。**",
    "",
    "合并后 main push 会自动触发正式版 publish（latest）；这是正式版链路唯一的人工操作（审核并合并本 PR）。",
    "如需更新，请等待下一次 alpha 发布自动刷新本 PR，不要手工修改版本号、归档或审查账本。",
  ].join("\n");
}

export function parseSourceShaFromPrBody (body: string): string | null {
  const match = /Tested-Source-SHA:\s*([a-f0-9]{40,64})/i.exec(body);

  return match?.[1] ?? null;
}

export function getGhToken (): string {
  if (process.env["GH_TOKEN"]) {
    return process.env["GH_TOKEN"];
  }
  const result = spawnSync("git", ["credential", "fill"], {
    encoding: "utf8",
    input: "protocol=https\nhost=github.com\n\n",
    stdio: ["pipe", "pipe", "pipe"],
  });
  const out = result.stdout ?? "";
  const match = out.match(/^password=(.+)$/m);
  if (!match?.[1]) {
    throw new Error("git credential 未返回 password，请设置 GH_TOKEN 环境变量");
  }

  return match[1].trim();
}

export function repoOf (): string {
  const url = gitTrim(["config", "--get", "remote.origin.url"]);

  return url.replace(/\.git$/, "").replace(/^.*github\.com[:/]/, "");
}

export async function githubApi<T = unknown> (
  method: string,
  url: string,
  body?: unknown,
  token = getGhToken(),
): Promise<T> {
  const response = await fetch(`https://api.github.com${url}`, {
    method,
    headers: {
      "Authorization": `Bearer ${token}`,
      "Accept": "application/vnd.github+json",
      "User-Agent": "pawover-kit-release-prepare",
      "Content-Type": "application/json",
    },
    ...(body !== undefined
      ? {
        body: JSON.stringify(body),
      }
      : {}),
  });
  const text = await response.text();
  if (!response.ok) {
    throw new Error(`GitHub API ${method} ${url} -> ${response.status}: ${text.slice(0, 300)}`);
  }

  return text
    ? JSON.parse(text)
    : null as T;
}

export interface PullRequestInfo {
  number: number;
  html_url: string;
  title: string;
  body: string | null;
  head: { sha: string };
}

export async function findOpenPullRequest (
  branch: string,
  base = "main",
  token = getGhToken(),
): Promise<PullRequestInfo | null> {
  const repo = repoOf();
  const owner = repo.split("/")[0] ?? "";
  const existing = await githubApi<PullRequestInfo[]>(
    "GET",
    `/repos/${repo}/pulls?state=open&head=${owner}:${branch}&base=${base}`,
    undefined,
    token,
  );

  return existing[0] ?? null;
}

export async function upsertPullRequest (options: {
  branch: string;
  base?: string;
  title: string;
  body: string;
  token?: string;
}): Promise<{ number: number; html_url: string; updated: boolean }> {
  const token = options.token ?? getGhToken();
  const repo = repoOf();
  const existing = await findOpenPullRequest(options.branch, options.base ?? "main", token);
  if (existing) {
    await githubApi(
      "PATCH",
      `/repos/${repo}/pulls/${existing.number}`,
      { title: options.title, body: options.body },
      token,
    );

    return { number: existing.number, html_url: existing.html_url, updated: true };
  }

  const created = await githubApi<{ number: number; html_url: string }>(
    "POST",
    `/repos/${repo}/pulls`,
    {
      title: options.title,
      head: options.branch,
      base: options.base ?? "main",
      body: options.body,
    },
    token,
  );

  return { number: created.number, html_url: created.html_url, updated: false };
}

// ---------------------------------------------------------------------------
// Stable prepare flow
// ---------------------------------------------------------------------------

function defaultNpmView (spec: string): string {
  try {
    return execFileSync("npm", ["view", spec, "version"], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    }).trim();
  } catch (error) {
    const record = typeof error === "object" && error !== null
      ? error as { stderr?: unknown; stdout?: unknown; message?: unknown }
      : {};
    const detail = [
      typeof record.stderr === "string"
        ? record.stderr
        : "",
      typeof record.stdout === "string"
        ? record.stdout
        : "",
      typeof record.message === "string"
        ? record.message
        : "",
    ].join("\n");
    const notFound = new Error(`npm view ${spec} failed: ${detail.trim().slice(0, 300)}`);
    if (/E404|is not in this registry/i.test(detail)) {
      (notFound as Error & { code?: string }).code = "E404";
    }
    throw notFound;
  }
}

function versionExistsOnNpm (spec: string, npmView: (spec: string) => string): boolean {
  try {
    const output = npmView(spec).trim();

    return output !== "";
  } catch (error) {
    const detail = error instanceof Error
      ? `${(error as Error & { code?: string }).code ?? ""} ${error.message}`
      : String(error);
    if (/E404|is not in this registry/i.test(detail)) {
      return false;
    }
    throw error;
  }
}

export interface StablePrepareOptions {
  sourceSha: string;
  baseRef?: string;
  branch?: string;
  push?: boolean;
  createPr?: boolean;
  dryRun?: boolean;
  skipNpmCheck?: boolean;
  reason?: string;
  npmView?: (spec: string) => string;
  fetch?: boolean;
  log?: (message: string) => void;
}

export interface StablePrepareResult {
  branch: string;
  baseSha: string;
  sourceSha: string;
  mergeBase: string;
  versions: { name: string; version: string }[];
  pr?: { number: number; html_url: string; updated: boolean };
  pushed: boolean;
  reviewStateSummary: {
    totalItems: number;
    prunedOrphans: string[];
    rootSkillFingerprint?: string;
    planningFingerprint?: string;
  };
}

function findParallelSquashAncestor (baseSha: string, sourceSha: string): string | null {
  // 正常的 M1 周期 main 是 feature 祖先，无需检测；仅当 base 不是 source 祖先时检查
  // main 树是否等于 source 历史某祖先树（忽略 review-state），识别旧 squash 并行快照。
  if (runGit(["merge-base", "--is-ancestor", baseSha, sourceSha]).status === 0) {
    return null;
  }
  const ancestors = gitTrim(["rev-list", "--first-parent", "--max-count=100", sourceSha])
    .split("\n")
    .filter(Boolean);
  for (const ancestor of ancestors) {
    const diff = runGit([
      "diff",
      "--quiet",
      baseSha,
      ancestor,
      "--",
      ".",
      ":(exclude).intent/review-state.json",
    ]);
    if (diff.status === 0) {
      return ancestor;
    }
  }

  return null;
}

function resolveExistingBranch (): string | null {
  const result = runGit(["symbolic-ref", "--short", "-q", "HEAD"]);

  return result.status === 0
    ? result.stdout.trim()
    : null;
}

function safeCleanup (originalBranch: string | null, originalSha: string, branch: string): void {
  if (gitSucceeds(["rev-parse", "--verify", "MERGE_HEAD"])) {
    runGit(["merge", "--abort"]);
  }
  runGit(["reset", "--hard", "HEAD"]);
  if (originalBranch && originalBranch !== branch) {
    const switched = runGit(["switch", originalBranch]);
    if (switched.status === 0 && originalBranch !== "release-main") {
      runGit(["branch", "-D", branch]);
    }
  } else if (!originalBranch) {
    runGit(["switch", "--detach", originalSha]);
    runGit(["branch", "-D", branch]);
  }
}

export async function runStableReleasePrepare (options: StablePrepareOptions): Promise<StablePrepareResult> {
  const log = options.log ?? console.log;
  const baseRef = options.baseRef ?? "origin/main";
  const branch = options.branch ?? "release-main";
  const doPush = Boolean(options.push) && !options.dryRun;
  const doPr = Boolean(options.createPr) && !options.dryRun;
  const reason = options.reason ?? RELEASE_PREP_REASON;
  const npmView = options.npmView ?? defaultNpmView;

  if (options.skipNpmCheck && doPush) {
    throw new Error("--skip-npm-check 仅允许用于本地 dry-run/测试，不能与 --push 同用");
  }
  if (gitTrim(["status", "--porcelain"]) !== "") {
    throw new Error(`工作区不干净，请先提交或暂存改动：\n${gitTrim(["status", "--porcelain"])}`);
  }

  const originalBranch = resolveExistingBranch();
  const originalSha = gitTrim(["rev-parse", "HEAD"]);

  if (options.fetch !== false) {
    log("① 获取远端最新分支");
    runGit(["fetch", "--no-tags", "origin"]);
  }

  const baseSha = gitTrim(["rev-parse", "--verify", `${baseRef}^{commit}`]);
  const sourceSha = gitTrim(["rev-parse", "--verify", `${options.sourceSha}^{commit}`]);
  const mergeBase = gitTrim(["merge-base", baseSha, sourceSha]);
  const parallelSquashAncestor = findParallelSquashAncestor(baseSha, sourceSha);
  if (parallelSquashAncestor) {
    log(
      `⚠ 检测到过渡态并行 squash：main(${baseSha.slice(0, 7)}) 树与 feature 祖先`
      + `${parallelSquashAncestor.slice(0, 7)} 相同（忽略 review-state）；非元数据冲突将取 feature 侧`,
    );
  }

  log(`② 读取 main/feature 审查账本（merge-base=${mergeBase.slice(0, 7)}）`);
  const mainState = parseReviewState(gitOrThrow(["show", `${baseSha}:${REVIEW_STATE_PATH}`]));
  const featureState = parseReviewState(gitOrThrow(["show", `${sourceSha}:${REVIEW_STATE_PATH}`]));
  assertCompatibleBaselines(featureState, mainState);

  try {
    log(`③ 准备 ${branch} = ${baseRef}(${baseSha.slice(0, 7)}) + merge ${sourceSha.slice(0, 7)}`);
    gitOrThrow(["switch", "-C", branch, baseSha]);
    const merge = runGit(["merge", "--no-commit", "--no-ff", sourceSha]);
    const conflicts = splitNul(gitOrThrow(["diff", "--name-only", "--diff-filter=U", "-z"]));
    if (merge.status !== 0 && conflicts.length === 0) {
      throw new Error(`git merge 失败：${merge.stderr.trim() || merge.stdout.trim()}`);
    }

    for (const conflictPath of conflicts) {
      const featureSide = runGit(["cat-file", "-e", `:3:${conflictPath}`]).status === 0;
      const action = resolveConflictAction(conflictPath, featureSide, parallelSquashAncestor !== null);
      log(`  解决冲突：${conflictPath}（${classifyReleaseConflict(conflictPath)} -> ${action}）`);
      if (action === "abort") {
        throw new Error(
          `检测到未预期冲突：${conflictPath}。main 上可能存在绕过 feature 的独立源码/文档改动；`
          + "自动正式版准备已中止（未推送任何内容），请先按 hotfix→feature 流程同步后再重试。",
        );
      }
      if (action === "remove") {
        const removed = runGit(["rm", "-f", "-q", "--", conflictPath]);
        if (removed.status !== 0) {
          runGit(["rm", "--cached", "-f", "-q", "--", conflictPath]);
          rmSync(conflictPath, { force: true });
        }
        continue;
      }
      // write-feature / defer-review-state 均先取 feature 侧（stage 3）占位
      const content = gitOrThrow(["show", `:3:${conflictPath}`]);
      writeFileSync(conflictPath, content);
      gitOrThrow(["add", "--", conflictPath]);
    }

    const remaining = splitNul(gitOrThrow(["diff", "--name-only", "--diff-filter=U", "-z"]));
    if (remaining.length > 0) {
      throw new Error(`仍有未解决冲突：${remaining.join(", ")}`);
    }
    gitOrThrow([...BOT_IDENTITY, "commit", "--no-edit"]);

    log("④ 清理 .changeset/pre 归档并剥离 prerelease 版本号");
    runGit(["rm", "-r", "-q", "--ignore-unmatch", "--", ".changeset/pre"]);
    rmSync(".changeset/pre", { recursive: true, force: true });
    if (gitTrim(["ls-files", ".changeset/pre"]) !== "") {
      throw new Error(".changeset/pre 仍存在已跟踪文件，清理失败");
    }
    if (gitSucceeds(["cat-file", "-e", REVIEW_STATE_PATH]) && !existsSync(REVIEW_STATE_PATH)) {
      throw new Error("review-state 文件缺失");
    }
    if (gitSucceeds(["ls-files", "--error-unmatch", ".changeset/pre.json"])) {
      throw new Error(".changeset/pre.json 不应被 Git 跟踪（.gitignore:38）");
    }

    const versions: { name: string; version: string }[] = [];
    for (const file of PACKAGE_FILES) {
      const content = readFileSync(file, "utf8");
      const result = stripPackagePrerelease(content);
      if (result.status === "stripped") {
        writeFileSync(file, result.content);
        log(`  ✔ ${file}: ${result.oldVersion} -> ${result.version}`);
      }
      const mainVersion = JSON.parse(gitOrThrow(["show", `${baseSha}:${file}`])).version as string;
      if (compareVersionTriples(result.version, mainVersion) < 0) {
        throw new Error(`版本倒退：${file} 准备发布 ${result.version} 低于 main 的 ${mainVersion}`);
      }
      versions.push({ name: result.name, version: result.version });
    }

    log("⑤ 检查稳定版版本是否已发布（npm view 撞车兜底）");
    if (options.skipNpmCheck) {
      log("  ⚠ 已跳过 npm view 检查（仅限 dry-run/测试）");
    } else {
      for (const { name, version } of versions) {
        if (versionExistsOnNpm(`${name}@${version}`, npmView)) {
          throw new Error(
            `版本已发布：${name}@${version} 在 npm 上已存在。请先完成新一轮 alpha 版本并确认基线已对齐后重试`,
          );
        }
      }
      log("  ✔ 版本号还原后均未发布（或未检测到冲突版本）");
    }

    log("⑥ 确定性合并/重算 .intent/review-state.json");
    const actualHash = createWorktreeHashResolver(process.cwd());
    const existsInWorktree = (filePath: string): boolean => {
      if (filePath.includes("..") || filePath.startsWith("/") || filePath.includes("\\")) {
        return false;
      }
      try {
        return statSync(path.resolve(process.cwd(), filePath)).isFile();
      } catch {
        return false;
      }
    };
    const merged = mergeReviewStates({ featureState, mainState, actualHash });
    const normalized = normalizeDeletedSourceRecords(merged.state, existsInWorktree);
    writeFileSync(REVIEW_STATE_PATH, serializeReviewState(normalized));
    log(
      `  ✔ 账本 scaffold 合并：feature ${merged.stats.fromFeature} 项，main ${merged.stats.fromMain} 项，`
      + `both=${merged.stats.bothMatched}，neither=${merged.stats.neitherMatched}`,
    );

    recordReviewOutcomes({ base: mergeBase, reason });

    let finalState = parseReviewState(readFileSync(REVIEW_STATE_PATH, "utf8"));
    const mergedBeforePrune = finalState;
    const missingMain = findMissingMainRecords(mainState, mergedBeforePrune, actualHash);
    if (missingMain.length > 0) {
      throw new Error(`main 侧有效 review 记录丢失：${missingMain.slice(0, 20).join(", ")}`);
    }
    const baselineSha = finalState.baseline;
    const pruned = pruneOrphanSourceItems(finalState, {
      existsFinal: existsInWorktree,
      existsBaseline: (filePath) => gitSucceeds(["cat-file", "-e", `${baselineSha}:${filePath}`]),
      existsBase: (filePath) => gitSucceeds(["cat-file", "-e", `${baseSha}:${filePath}`]),
    });
    finalState = pruned.state;
    writeFileSync(REVIEW_STATE_PATH, serializeReviewState(finalState));
    if (pruned.removed.length > 0) {
      log(`  ✔ 清理孤儿 source 条目 ${pruned.removed.length} 项`);
    }

    log("⑦ 校验 review-state、两视角 pending、main-guard 与 feature-diff-guard");
    finalState = readReviewStateFile();
    const mismatches = auditReviewSnapshots(finalState, actualHash);
    if (mismatches.length > 0) {
      throw new Error(`review-state snapshot 与最终工作树不一致：\n${mismatches.slice(0, 20).join("\n")}`);
    }
    const defaultReport = readReviewReport();
    if (defaultReport.items.length > 0) {
      throw new Error(
        `默认增量视角仍有 ${defaultReport.items.length} 项待审：`
        + defaultReport.items.slice(0, 10).map((item) => item.id).join(", "),
      );
    }
    const baseReport = readReviewReport(baseSha);
    if (baseReport.items.length > 0) {
      throw new Error(
        `--base origin/main 净差视角仍有 ${baseReport.items.length} 项待审：`
        + baseReport.items.slice(0, 10).map((item) => item.id).join(", "),
      );
    }

    const mainDelta = splitNul(gitOrThrow(["diff", "--name-only", "-z", mergeBase, baseSha]));
    const mainNonRelease = mainDelta.filter((filePath) => !isReleaseMetadataPath(filePath));
    for (const filePath of mainNonRelease) {
      // 若 feature 未触碰该路径，最终树必须与 main 完全一致（防止 main 侧独立改动丢失）。
      const featureTouched = runGit(["diff", "--quiet", mergeBase, sourceSha, "--", filePath]).status !== 0;
      if (!featureTouched) {
        const preserved = runGit(["diff", "--quiet", baseSha, "--", filePath]);
        if (preserved.status !== 0) {
          throw new Error(`main-guard 失败：main 侧独立改动 ${filePath} 在最终发布树中被覆盖或丢失`);
        }
      } else {
        // 双方都改过该非冲突路径：Git 三方合并已同时保留两侧改动（冲突路径已被拦截），
        // 仅校验 main 存在且最终未误删该文件。
        const mainHasFile = runGit(["cat-file", "-e", `${baseSha}:${filePath}`]).status === 0;
        if (mainHasFile && !existsInWorktree(filePath)) {
          throw new Error(`main-guard 失败：main 侧文件 ${filePath} 在最终发布树中被删除`);
        }
      }
    }
    const featureDelta = splitNul(gitOrThrow(["diff", "--name-only", "-z", sourceSha, "--"]));
    const allowedDiff = new Set<string>([...mainNonRelease]);
    const unexpectedDiff = featureDelta.filter(
      (filePath) => !isReleaseMetadataPath(filePath) && !allowedDiff.has(filePath),
    );
    if (unexpectedDiff.length > 0) {
      throw new Error(`feature-diff-guard 失败：发布树相对已发布 feature 出现非发版元数据差异：${unexpectedDiff.join(", ")}`);
    }
    log("  ✔ 账本结构、两视角 0 pending、main-guard、feature-diff-guard 全部通过");

    log("⑧ 提交正式版准备");
    gitOrThrow(["add", "-A"]);
    const staged = gitTrim(["diff", "--cached", "--name-only"]);
    if (staged !== "") {
      gitOrThrow([...BOT_IDENTITY, "commit", "-m", `chore: prepare stable release from ${sourceSha.slice(0, 7)}`]);
    } else {
      log("  ✔ 无额外准备变更（树与现有的准备结果一致）");
    }

    let pushed = false;
    if (doPush) {
      log(`⑨ 推送 ${branch}（--force-with-lease --no-verify）`);
      const remoteRef = `refs/heads/${branch}`;
      const remoteLine = gitTrim(["ls-remote", "--heads", "origin", remoteRef]);
      const oldSha = remoteLine.split(/\s+/)[0] ?? "";
      const headSha = gitTrim(["rev-parse", "HEAD"]);
      if (oldSha && gitSucceeds(["rev-parse", "--verify", `${oldSha}^{commit}`])
        && gitTrim(["rev-parse", `${oldSha}^{tree}`]) === gitTrim(["rev-parse", "HEAD^{tree}"])) {
        log("  ✔ 远端分支树已与本次结果一致，跳过推送");
      } else {
        const pushArgs = ["push", "--no-verify"];
        if (oldSha) {
          pushArgs.push(`--force-with-lease=${remoteRef}:${oldSha}`);
        }
        pushArgs.push("origin", `HEAD:${remoteRef}`);
        gitOrThrow(pushArgs);
        pushed = true;
        log(`  ✔ 已推送 ${branch} @ ${headSha.slice(0, 7)}`);
      }
    } else if (options.dryRun) {
      log("⑨ dry-run：跳过推送");
    }

    let pr: StablePrepareResult["pr"];
    if (doPr) {
      log("⑩ 创建/更新正式版 PR");
      const rootVersion = versions.find((item) => item.name === "@pawover/kit")?.version ?? "";
      const title = `chore: Release merge from feature ${rootVersion}`;
      const body = buildReleasePrBody({ sourceSha, versions });
      pr = await upsertPullRequest({ branch, title, body });
      log(`  ✔ PR #${pr.number} ${pr.updated ? "已更新" : "已创建"}：${pr.html_url}`);
    }

    const rootSkill = finalState.items["skill:skills/kit/SKILL.md"];
    const planning = finalState.items["planning:_artifacts"];

    return {
      branch,
      baseSha,
      sourceSha,
      mergeBase,
      versions,
      ...(pr
        ? { pr }
        : {}),
      pushed,
      reviewStateSummary: {
        totalItems: Object.keys(finalState.items).length,
        prunedOrphans: pruned.removed,
        ...(rootSkill
          ? { rootSkillFingerprint: rootSkill.fingerprint }
          : {}),
        ...(planning
          ? { planningFingerprint: planning.fingerprint }
          : {}),
      },
    };
  } finally {
    safeCleanup(originalBranch, originalSha, branch);
  }
}

/** 供单测/文档校验使用的白名单路径判断（复用 intentReview 白名单）。 */
export function isWhitelistedReleasePath (filePath: string): boolean {
  return RELEASE_METADATA_PATHS.some((pattern) => pattern.test(filePath));
}
