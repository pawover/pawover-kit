/**
 * 正式版发布自动准备 + 非发布同步（sync-main）的共享核心。
 *
 * 正式版准备（`prepare-stable` / `refresh-stable-pr` 与本地调试 CLI 共用）流程：
 *  1. 以 `baseRef`（默认 origin/main）解析 main 与 `sourceSha`（已发布 alpha 提交）：
 *     - 常规：临时 `release-main` = main + merge source；
 *     - `sourceSha` 已是 main 祖先（sync-main 等已把 feature 内容推进到 main）：不得再
 *       merge（no-op）；若 source 剥离后的目标稳定版都 <= main → PR 已过时（自动关闭
 *       open PR + 删除远端 release-main 分支）；否则在 main 之上只对齐版本号与账本；
 *  2. merge 冲突确定性处理：PACKAGE_FILES 取 feature；`.changeset/pre/**` 取 feature
 *     或删除（随后整体删除）；`.intent/review-state.json` 先取 feature 占位后重算；
 *     其它路径冲突 fail-closed（过渡态并行 squash 时按全局树相等前提取 feature 侧）；
 *  3. 清理 `.changeset/pre/`，剥离 PACKAGE_FILES 的 prerelease 后缀，校验版本不倒退；
 *     仅对「本轮实际变化的包」（稳定目标版本 > main 版本）做 npm view 撞车检查；
 *  4. 并集/重算 `.intent/review-state.json`（hash 匹配 + `recordReviewOutcomes` 白名单
 *     记录 + 孤儿清理），再做两视角 0 pending / main-guard / feature-diff-guard 校验；
 *  5. 提交、`--force-with-lease` 推送（`--no-verify`），用 App token 创建/更新 PR 并
 *     开启 auto-merge（mergeMethod = MERGE）；人工唯一操作 = 审核并 Approve。
 */

import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { RELEASE_METADATA_PATHS, readReviewReport, recordReviewOutcomes } from "./intentReview.ts";
import {
  assertCompatibleBaselines,
  auditReviewSnapshots,
  createWorktreeHashResolver,
  findMissingMainRecords,
  mergeReviewStates,
  parseReviewState,
  pruneOrphanSourceItems,
  readReviewStateFile,
  REVIEW_STATE_PATH,
  serializeReviewState,
  type ActualHashResolver,
  type MergeReviewStatesStats,
  type ReviewState
} from "./releaseReviewState.ts";
import { PACKAGE_FILES } from "./packages.ts";

export const RELEASE_PREP_REASON
  = "正式版发布准备：自动合并 feature、清理 .changeset/pre 归档、剥离 prerelease 版本号并重算发版元数据审查状态，"
    + "无源码实现、skill 或 planning 记录变动。";

export const MAIN_SYNC_REASON
  = "main 同步：清理 .changeset/pre 归档并把版本号还原为 origin/main 侧，仅发布元数据与 typedoc 生成文档变更，"
    + "无源码实现、skill 或 planning 记录变动。";

export const BOT_IDENTITY = [
  "-c",
  "user.name=github-actions[bot]",
  "-c",
  "user.email=41898282+github-actions[bot]@users.noreply.github.com",
];

const GIT_MAX_BUFFER = 64 * 1024 * 1024;

export interface GitResult {
  status: number;
  stdout: string;
  stderr: string;
}

export function runGit (
  args: string[],
  options: { cwd?: string; env?: Record<string, string> } = {},
): GitResult {
  const result = spawnSync("git", args, {
    cwd: options.cwd,
    encoding: "utf8",
    stdio: "pipe",
    maxBuffer: GIT_MAX_BUFFER,
    ...(options.env
      ? {
        env: {
          ...process.env,
          ...options.env,
        },
      }
      : {}),
  });

  return {
    status: result.status ?? 1,
    stdout: result.stdout ?? "",
    stderr: result.stderr ?? "",
  };
}

export function gitOrThrow (args: string[], options: { cwd?: string; env?: Record<string, string> } = {}): string {
  const result = runGit(args, options);
  if (result.status !== 0) {
    throw new Error(`git ${args.join(" ")} failed (${result.status}): ${result.stderr.trim() || result.stdout.trim()}`);
  }

  return result.stdout;
}

export function gitTrim (args: string[], options: { cwd?: string; env?: Record<string, string> } = {}): string {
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
      return featureSideExists
        ? "write-feature"
        : "remove";

    default:
      // 首次切换到 merge commit 前的过渡态：main 可能仍是旧 feature 树的 squash 快照
      // （base 树 == source 历史某祖先树，除 review-state 外无差异）。此时冲突只是
      // 并行历史造成，main 没有独立内容，取 feature 侧安全且不丢内容。
      if (allowParallelSquashFeatureSide) {
        return featureSideExists
          ? "write-feature"
          : "remove";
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

/** 只改写 `version` 字段，保留其余字段与键序（2 空格 + 末尾换行）。 */
export function setPackageVersion (content: string, version: string): string {
  const pkg = JSON.parse(content);
  pkg.version = version;

  return `${JSON.stringify(pkg, null, 2)}\n`;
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
    "正式版发布 PR（由 CI 的 `prepare-stable` / `refresh-stable-pr` 根据已发布的 alpha 提交自动准备）。",
    "",
    `Tested-Source-SHA: ${input.sourceSha}`,
    "",
    "本次将包含以下稳定版版本：",
    versionLines,
    "",
    "**本 PR 已开启 auto-merge（mergeMethod = MERGE）：审核后点击 Approve 即自动以 merge commit 合并；"
    + "请勿手动点击 Squash / Rebase merge，否则会重新造成 main 与 feature 历史分叉。**",
    "",
    "合并后 main push 会自动触发正式版 publish（latest）；这是正式版链路唯一的人工操作（审核并 Approve 本 PR）。",
    "如需更新，请等待下一次 alpha 发布自动刷新本 PR，不要手工修改版本号、归档或审查账本；"
    + "若 PR 已批准后又被刷新，dismiss_stale_reviews 会撤销旧批准，需重新审核批准。",
  ].join("\n");
}

export function parseSourceShaFromPrBody (body: string): string | null {
  const match = /Tested-Source-SHA:\s*([a-f0-9]{40,64})/i.exec(body);

  return match?.[1] ?? null;
}

// ---------------------------------------------------------------------------
// GitHub transport & API helpers
// ---------------------------------------------------------------------------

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

export interface GithubTransport {
  request: <T = unknown>(method: string, urlPath: string, body?: unknown) => Promise<T>;
  graphql: <T = unknown>(query: string, variables: Record<string, unknown>) => Promise<T>;
}

export function createGithubTransport (token = getGhToken()): GithubTransport {
  const headers = {
    "Authorization": `Bearer ${token}`,
    "Accept": "application/vnd.github+json",
    "User-Agent": "pawover-kit-release-prepare",
    "Content-Type": "application/json",
  };

  return {
    async request<T> (method: string, urlPath: string, body?: unknown): Promise<T> {
      const response = await fetch(`https://api.github.com${urlPath}`, {
        method,
        headers,
        ...(body !== undefined
          ? {
            body: JSON.stringify(body),
          }
          : {}),
      });
      const text = await response.text();
      if (!response.ok) {
        throw new Error(`GitHub API ${method} ${urlPath} -> ${response.status}: ${text.slice(0, 300)}`);
      }

      return (text
        ? JSON.parse(text)
        : null) as T;
    },
    async graphql<T> (query: string, variables: Record<string, unknown>): Promise<T> {
      const response = await fetch("https://api.github.com/graphql", {
        method: "POST",
        headers,
        body: JSON.stringify({ query, variables }),
      });
      const text = await response.text();
      if (!response.ok) {
        throw new Error(`GitHub GraphQL -> ${response.status}: ${text.slice(0, 300)}`);
      }

      return JSON.parse(text) as T;
    },
  };
}

export function repoOf (): string {
  const url = gitTrim(["config", "--get", "remote.origin.url"]);

  return url.replace(/\.git$/, "").replace(/^.*github\.com[:/]/, "");
}

export interface PullRequestInfo {
  number: number;
  html_url: string;
  title: string;
  body: string | null;
  head: { sha: string };
}

export interface PullRequestDetail extends PullRequestInfo {
  node_id: string;
  auto_merge: { merge_method: string } | null;
}

export async function findOpenPullRequest (
  transport: GithubTransport,
  branch: string,
  base = "main",
): Promise<PullRequestInfo | null> {
  const repo = repoOf();
  const owner = repo.split("/")[0] ?? "";
  const existing = await transport.request<PullRequestInfo[]>(
    "GET",
    `/repos/${repo}/pulls?state=open&head=${owner}:${branch}&base=${base}`,
  );

  return existing[0] ?? null;
}

export async function upsertPullRequest (transport: GithubTransport, options: {
  branch: string;
  base?: string;
  title: string;
  body: string;
}): Promise<{ number: number; html_url: string; updated: boolean }> {
  const repo = repoOf();
  const existing = await findOpenPullRequest(transport, options.branch, options.base ?? "main");
  if (existing) {
    await transport.request(
      "PATCH",
      `/repos/${repo}/pulls/${existing.number}`,
      { title: options.title, body: options.body },
    );

    return { number: existing.number, html_url: existing.html_url, updated: true };
  }

  const created = await transport.request<{ number: number; html_url: string }>(
    "POST",
    `/repos/${repo}/pulls`,
    {
      title: options.title,
      head: options.branch,
      base: options.base ?? "main",
      body: options.body,
    },
  );

  return { number: created.number, html_url: created.html_url, updated: false };
}

export async function closePullRequest (transport: GithubTransport, number: number): Promise<void> {
  const repo = repoOf();
  await transport.request("PATCH", `/repos/${repo}/pulls/${number}`, { state: "closed" });
}

/** 删除远端分支；分支不存在（404/422）视为已清理。 */
export async function deleteRemoteBranch (transport: GithubTransport, branch: string): Promise<boolean> {
  const repo = repoOf();
  try {
    await transport.request("DELETE", `/repos/${repo}/git/refs/heads/${encodeURIComponent(branch)}`);

    return true;
  } catch (error) {
    const message = error instanceof Error
      ? error.message
      : String(error);
    if (/-> (404|422)\b/.test(message)) {
      return false;
    }
    throw error;
  }
}

const ENABLE_AUTO_MERGE_MUTATION = `mutation EnableAutoMerge($pullRequestId: ID!) {
  enablePullRequestAutoMerge(input: { pullRequestId: $pullRequestId, mergeMethod: MERGE }) {
    pullRequest {
      autoMergeRequest {
        enabledAt
        mergeMethod
      }
    }
  }
}`;

// REST `auto_merge.merge_method`（Pull Request schema）为小写枚举 `merge | squash | rebase`；
// GraphQL 返回枚举为大写 `MERGE`。统一归一为小写再比较。
function normalizeMergeMethod (value: string | null | undefined): string | null {
  if (typeof value !== "string" || value.length === 0) {
    return null;
  }

  return value.toLowerCase();
}

function isAlreadyEnabledAutoMergeMessage (message: string): boolean {
  return /already[^\n]*(auto-merge|enabled)/i.test(message);
}

async function fetchPullRequestDetail (transport: GithubTransport, number: number): Promise<PullRequestDetail> {
  const repo = repoOf();

  return transport.request<PullRequestDetail>("GET", `/repos/${repo}/pulls/${number}`);
}

function assertMergeMethodIsMerge (detail: PullRequestDetail, number: number): "already-enabled" {
  if (detail.auto_merge === null || detail.auto_merge === undefined) {
    throw new Error(`PR #${number} 的 auto-merge 状态无法确认（REST 未返回 auto_merge）；请重试或人工检查`);
  }
  const method = normalizeMergeMethod(detail.auto_merge.merge_method);
  if (method === "merge") {
    return "already-enabled";
  }
  throw new Error(
    `PR #${number} 已以 ${method ?? "未知"} 方式开启 auto-merge，非 merge commit；`
    + "请先关闭该 auto-merge 后重试（不允许 squash/rebase 合并正式版）",
  );
}

async function verifyAlreadyEnabledAutoMerge (
  transport: GithubTransport,
  number: number,
  sourceMessage: string,
): Promise<"already-enabled"> {
  const detail = await fetchPullRequestDetail(transport, number);
  if (detail.auto_merge === null || detail.auto_merge === undefined) {
    throw new Error(
      `PR #${number} 开启 auto-merge 返回已开启（${sourceMessage}），`
      + "但重新读取 PR 未发现 auto_merge；无法确认 mergeMethod 为 merge，请重试或人工检查",
    );
  }

  return assertMergeMethodIsMerge(detail, number);
}

interface EnableAutoMergeResponse {
  errors?: { message?: string }[];
  data?: {
    enablePullRequestAutoMerge?: {
      pullRequest?: {
        autoMergeRequest?: { mergeMethod?: string } | null;
      };
    };
  };
}

/**
 * 确保正式版 PR 已开启 auto-merge（mergeMethod = MERGE）。幂等：
 *  - 已以 merge 开启（REST 小写 / GraphQL 大写均归一）→ 直接返回 already-enabled；
 *  - 已以其他方式（squash/rebase）开启 → fail-closed（避免误用 squash/rebase）；
 *  - 未开启 → GraphQL `enablePullRequestAutoMerge(input:{pullRequestId, mergeMethod: MERGE})`；
 *    失败 / GraphQL errors 一律抛出（不静默成功）；命中「already enabled」类错误时重新 GET
 *    复核实际 mergeMethod 后再返回或抛错（避免竞态放过 squash/rebase）。
 */
export async function ensureAutoMerge (
  transport: GithubTransport,
  number: number,
): Promise<"enabled" | "already-enabled"> {
  const detail = await fetchPullRequestDetail(transport, number);
  if (typeof detail.node_id !== "string" || detail.node_id.length === 0) {
    throw new Error(`PR #${number} 缺少 node_id，无法开启 auto-merge`);
  }
  if (detail.auto_merge !== null && detail.auto_merge !== undefined) {
    return assertMergeMethodIsMerge(detail, number);
  }

  let response: EnableAutoMergeResponse;
  try {
    response = await transport.graphql<EnableAutoMergeResponse>(ENABLE_AUTO_MERGE_MUTATION, {
      pullRequestId: detail.node_id,
    });
  } catch (error) {
    const message = error instanceof Error
      ? error.message
      : String(error);
    if (isAlreadyEnabledAutoMergeMessage(message)) {
      return verifyAlreadyEnabledAutoMerge(transport, number, message);
    }
    throw new Error(`PR #${number} 开启 auto-merge 失败：${message}`, { cause: error });
  }
  const errors = response.errors ?? [];
  if (errors.length > 0) {
    const message = errors.map((entry) => entry.message ?? "").join("; ");
    if (isAlreadyEnabledAutoMergeMessage(message)) {
      return verifyAlreadyEnabledAutoMerge(transport, number, message);
    }
    throw new Error(`PR #${number} 开启 auto-merge 失败（GraphQL）：${message}`);
  }
  const returnedMethod = normalizeMergeMethod(
    response.data?.enablePullRequestAutoMerge?.pullRequest?.autoMergeRequest?.mergeMethod,
  );
  if (returnedMethod !== "merge") {
    throw new Error(
      `PR #${number} 开启 auto-merge 失败：GraphQL 未确认 mergeMethod=merge（返回：${returnedMethod ?? "无"}）`,
    );
  }

  return "enabled";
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

export interface ReleaseTarget {
  file: string;
  name: string;
  mainVersion: string;
  targetVersion: string;
  /** 本轮实际变化（稳定目标版本 > main 版本）：只有这些包参与 npm view 撞车检查。 */
  changed: boolean;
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
  /** 测试注入的 GitHub 传输层（默认用 GH_TOKEN 调真实 API）。 */
  transport?: GithubTransport;
}

export interface StablePrepareResult {
  outcome: "prepared" | "stale";
  branch: string;
  baseSha: string;
  sourceSha: string;
  mergeBase: string;
  /** 本轮发布（实际变化）的稳定版版本列表。 */
  versions: { name: string; version: string }[];
  targets: ReleaseTarget[];
  pr?: { number: number; html_url: string; updated: boolean; autoMerge?: "enabled" | "already-enabled" };
  pushed: boolean;
  /** stale 场景：自动关闭的过时 PR / 是否删除了远端 release-main 分支。 */
  staleClosed?: { number: number; html_url: string };
  staleBranchDeleted?: boolean;
  reviewStateSummary: {
    totalItems: number;
    prunedOrphans: string[];
    rootSkillFingerprint?: string;
    planningFingerprint?: string;
  };
}

/**
 * 识别「过渡态并行 squash」：main 仍停在旧 feature 树的 squash 快照（base 树与 source
 * 某 first-parent 祖先树除 review-state 外完全相同），此时 base 不是 source 祖先，
 * 并行历史造成的冲突不含 main 独立内容，可安全取 feature 侧。
 */
export function findParallelSquashAncestor (baseSha: string, sourceSha: string): string | null {
  if (runGit(["merge-base", "--is-ancestor", baseSha, sourceSha]).status === 0) {
    return null;
  }
  const ancestors = gitTrim(["rev-list", "--first-parent", "--max-count=500", sourceSha])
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

/** 根目录待消费 changeset（排除 `.changeset/pre/` 归档目录与说明文件）。 */
export function listPendingChangesets (): string[] {
  if (!existsSync(".changeset")) {
    return [];
  }

  return readdirSync(".changeset").filter((file) => file.endsWith(".md") && file !== "README.md");
}

/** 本地发布/同步入口共用前置校验：当前在 feature 分支、工作区干净、无未完成合并。 */
export function assertFeatureBranchReady (): void {
  const branch = resolveExistingBranch();
  if (branch !== "feature") {
    throw new Error(`必须在 feature 分支运行（当前：${branch ?? "detached HEAD"}）`);
  }
  if (gitTrim(["status", "--porcelain"]) !== "") {
    throw new Error(`工作区不干净，请先提交或暂存改动：\n${gitTrim(["status", "--porcelain"])}`);
  }
  if (gitSucceeds(["rev-parse", "--verify", "--quiet", "MERGE_HEAD"])) {
    throw new Error("检测到未完成的合并，请先 git merge --continue 或 git merge --abort 后重跑");
  }
}

/** 拒绝未消费 changeset（上下文文案由调用方给出）。 */
export function assertNoPendingChangesets (contextMessage: string): void {
  const pending = listPendingChangesets();
  if (pending.length > 0) {
    throw new Error(`存在未消费 changeset：${pending.join(", ")}。${contextMessage}`);
  }
}

/**
 * 校验本地 feature 与 `origin/feature` 的祖先关系：
 *  - 本地领先（远端是本地祖先）→ 返回 `ahead: true`（调用方打印放行提示）；
 *  - 本地落后 → 抛错要求先 `git pull --rebase origin feature`；
 *  - 已分叉 → 抛错要求先同步；
 *  - `origin/feature` 不存在或 ls-remote 失败 → fail-closed 抛错。
 */
export function assertFeatureInSyncWithOrigin (): { localHead: string; remoteHead: string; ahead: boolean } {
  const localHead = gitTrim(["rev-parse", "HEAD"]);
  const ls = runGit(["ls-remote", "--heads", "origin", "refs/heads/feature"]);
  if (ls.status !== 0) {
    throw new Error(`无法读取 origin/feature（git ls-remote 失败）：${ls.stderr.trim() || ls.stdout.trim() || ls.status}`);
  }
  const remoteHead = ls.stdout.trim().split(/\s+/)[0] ?? "";
  if (remoteHead === "") {
    throw new Error("origin/feature 不存在或不可读，无法确认本地 feature 与远端同步");
  }
  if (localHead === remoteHead) {
    return { localHead, remoteHead, ahead: false };
  }
  if (gitSucceeds(["merge-base", "--is-ancestor", remoteHead, localHead])) {
    return { localHead, remoteHead, ahead: true };
  }
  if (gitSucceeds(["merge-base", "--is-ancestor", localHead, remoteHead])) {
    throw new Error(
      `本地 feature（${localHead.slice(0, 7)}）落后于 origin/feature（${remoteHead.slice(0, 7)}），`
      + "请先 git pull --rebase origin feature 后重跑",
    );
  }
  throw new Error(
    `本地 feature（${localHead.slice(0, 7)}）与 origin/feature（${remoteHead.slice(0, 7)}）已分叉，`
    + "请先 git pull --rebase origin feature 后重跑",
  );
}

function safeCleanup (originalBranch: string | null, originalSha: string, branch: string): void {
  if (gitSucceeds(["rev-parse", "--verify", "MERGE_HEAD"])) {
    runGit(["merge", "--abort"]);
  }
  const headIsDetachedOrOther = originalBranch === null;
  runGit(["reset", "--hard", "HEAD"]);
  if (originalBranch && originalBranch !== branch) {
    const switched = runGit(["switch", originalBranch]);
    if (switched.status === 0) {
      runGit(["branch", "-D", branch]);
    }
  } else if (headIsDetachedOrOther) {
    runGit(["switch", "--detach", originalSha]);
    runGit(["branch", "-D", branch]);
  }
}

function readCommitFile (sha: string, file: string): string {
  return gitOrThrow(["show", `${sha}:${file}`]);
}

function worktreeFileExists (filePath: string): boolean {
  if (filePath.includes("..") || filePath.startsWith("/") || filePath.includes("\\")) {
    return false;
  }
  try {
    return statSync(path.resolve(process.cwd(), filePath)).isFile();
  } catch {
    return false;
  }
}

export interface ReconcileResult {
  state: ReviewState;
  pruned: string[];
  stats: MergeReviewStatesStats;
  actualHash: ActualHashResolver;
}

/**
 * ⑥+⑦：合并/重算 review-state、记录白名单元数据、清理孤儿、两视角 0 pending、
 * main-guard、feature-diff-guard（正式版准备与 sync-main 共用）。
 */
export function reconcileAndVerify (options: {
  baseSha: string;
  sourceSha: string;
  mergeBase: string;
  reason: string;
  log: (message: string) => void;
}): ReconcileResult {
  const { baseSha, sourceSha, mergeBase, reason, log } = options;
  log("⑥ 确定性合并/重算 .intent/review-state.json");
  const actualHash = createWorktreeHashResolver(process.cwd());
  const mainState = parseReviewState(readCommitFile(baseSha, REVIEW_STATE_PATH));
  const featureState = parseReviewState(readCommitFile(sourceSha, REVIEW_STATE_PATH));
  assertCompatibleBaselines(featureState, mainState);

  const merged = mergeReviewStates({ featureState, mainState, actualHash });
  writeFileSync(REVIEW_STATE_PATH, serializeReviewState(merged.state));
  log(
    `  ✔ 账本 scaffold 合并：feature ${merged.stats.fromFeature} 项，main ${merged.stats.fromMain} 项，`
    + `both=${merged.stats.bothMatched}，neither=${merged.stats.neitherMatched}`,
  );

  recordReviewOutcomes({ base: mergeBase, reason });

  let finalState = parseReviewState(readFileSync(REVIEW_STATE_PATH, "utf8"));
  const missingMain = findMissingMainRecords(mainState, finalState, actualHash);
  if (missingMain.length > 0) {
    throw new Error(`main 侧有效 review 记录丢失：${missingMain.slice(0, 20).join(", ")}`);
  }
  const baselineSha = finalState.baseline;
  const pruned = pruneOrphanSourceItems(finalState, {
    existsFinal: worktreeFileExists,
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
      if (mainHasFile && !worktreeFileExists(filePath)) {
        throw new Error(`main-guard 失败：main 侧文件 ${filePath} 在最终发布树中被删除`);
      }
    }
  }
  const featureDelta = splitNul(gitOrThrow(["diff", "--name-only", "-z", sourceSha, "--"]));
  const allowedDiff = new Set<string>(mainNonRelease);
  const unexpectedDiff = featureDelta.filter(
    (filePath) => !isReleaseMetadataPath(filePath) && !allowedDiff.has(filePath),
  );
  if (unexpectedDiff.length > 0) {
    throw new Error(`feature-diff-guard 失败：发布树相对已发布 feature 出现非发版元数据差异：${unexpectedDiff.join(", ")}`);
  }
  log("  ✔ 账本结构、两视角 0 pending、main-guard、feature-diff-guard 全部通过");

  return { state: finalState, pruned: pruned.removed, stats: merged.stats, actualHash };
}

function deterministicEnv (sourceSha: string): Record<string, string> {
  const date = gitTrim(["show", "-s", "--format=%cI", sourceSha]);

  return {
    GIT_AUTHOR_DATE: date,
    GIT_COMMITTER_DATE: date,
  };
}

function commitMerge (message: string | null, sourceSha: string): void {
  const args = [...BOT_IDENTITY, "commit", "--no-edit"];
  if (message !== null) {
    args.push("-m", message);
  }
  gitOrThrow(args, {
    env: deterministicEnv(sourceSha),
  });
}

function commitPrepare (message: string, sourceSha: string): void {
  gitOrThrow([...BOT_IDENTITY, "commit", "-m", message], {
    env: deterministicEnv(sourceSha),
  });
}

function applyConflictResolution (
  conflicts: string[],
  options: { allowParallelSquash: boolean; log: (message: string) => void },
): void {
  for (const conflictPath of conflicts) {
    const featureSide = runGit(["cat-file", "-e", `:3:${conflictPath}`]).status === 0;
    const action = resolveConflictAction(conflictPath, featureSide, options.allowParallelSquash);
    options.log(`  解决冲突：${conflictPath}（${classifyReleaseConflict(conflictPath)} -> ${action}）`);
    if (action === "abort") {
      throw new Error(
        `检测到未预期冲突：${conflictPath}。main 上可能存在绕过 feature 的独立源码/文档改动；`
        + "自动准备已中止（未推送任何内容），请先按 hotfix→feature 流程同步后再重试。",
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
}

function removePreArchive (log: (message: string) => void): void {
  runGit(["rm", "-r", "-q", "--ignore-unmatch", "--", ".changeset/pre"]);
  rmSync(".changeset/pre", { recursive: true, force: true });
  if (gitTrim(["ls-files", ".changeset/pre"]) !== "") {
    throw new Error(".changeset/pre 仍存在已跟踪文件，清理失败");
  }
  if (gitSucceeds(["ls-files", "--error-unmatch", ".changeset/pre.json"])) {
    throw new Error(".changeset/pre.json 不应被 Git 跟踪（.gitignore:38）");
  }
  log("  ✔ 已清理 .changeset/pre/（如存在）");
}

async function pushBranch (branch: string, log: (message: string) => void): Promise<boolean> {
  log(`⑨ 推送 ${branch}（--force-with-lease --no-verify）`);
  const remoteRef = `refs/heads/${branch}`;
  const remoteLine = gitTrim(["ls-remote", "--heads", "origin", remoteRef]);
  const oldSha = remoteLine.split(/\s+/)[0] ?? "";
  const headSha = gitTrim(["rev-parse", "HEAD"]);
  if (oldSha && gitSucceeds(["rev-parse", "--verify", `${oldSha}^{commit}`])
    && gitTrim(["rev-parse", `${oldSha}^{tree}`]) === gitTrim(["rev-parse", "HEAD^{tree}"])) {
    log("  ✔ 远端分支树已与本次结果一致，跳过推送");

    return false;
  }
  const pushArgs = ["push", "--no-verify"];
  if (oldSha) {
    pushArgs.push(`--force-with-lease=${remoteRef}:${oldSha}`);
  }
  pushArgs.push("origin", `HEAD:${remoteRef}`);
  gitOrThrow(pushArgs);
  log(`  ✔ 已推送 ${branch} @ ${headSha.slice(0, 7)}`);

  return true;
}

export async function runStableReleasePrepare (options: StablePrepareOptions): Promise<StablePrepareResult> {
  const log = options.log ?? console.log;
  const baseRef = options.baseRef ?? "origin/main";
  const branch = options.branch ?? "release-main";
  const doPush = Boolean(options.push) && !options.dryRun;
  const doPr = Boolean(options.createPr) && !options.dryRun;
  const reason = options.reason ?? RELEASE_PREP_REASON;
  const npmView = options.npmView ?? defaultNpmView;
  const transport = options.transport ?? (doPr
    ? createGithubTransport()
    : undefined);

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
    gitOrThrow(["fetch", "--no-tags", "origin"]);
  }

  const baseSha = gitTrim(["rev-parse", "--verify", `${baseRef}^{commit}`]);
  const sourceSha = gitTrim(["rev-parse", "--verify", `${options.sourceSha}^{commit}`]);
  const sourceIsAncestorOfBase = runGit(["merge-base", "--is-ancestor", sourceSha, baseSha]).status === 0;
  const mergeBase = sourceIsAncestorOfBase
    ? sourceSha
    : gitTrim(["merge-base", baseSha, sourceSha]);
  const parallelSquashAncestor = sourceIsAncestorOfBase
    ? null
    : findParallelSquashAncestor(baseSha, sourceSha);
  if (parallelSquashAncestor) {
    log(
      `⚠ 检测到过渡态并行 squash：main(${baseSha.slice(0, 7)}) 树与 feature 祖先`
      + `${parallelSquashAncestor.slice(0, 7)} 相同（忽略 review-state）；非元数据冲突将取 feature 侧`,
    );
  }

  log(`② 读取 main/feature 审查账本（merge-base=${mergeBase.slice(0, 7)}）`);
  const mainState = parseReviewState(readCommitFile(baseSha, REVIEW_STATE_PATH));
  const featureState = parseReviewState(readCommitFile(sourceSha, REVIEW_STATE_PATH));
  assertCompatibleBaselines(featureState, mainState);

  // N5：先按 source 稳定目标版本与 main 比较。所有包目标版本都不高于 main（无稳定版本可发布）
  // 时，祖先/非祖先路径统一按「已过时/no-op」处理：不 merge、不提交、不推送；doPr 时关闭
  // open 正式版 PR 并删除远端 release-main 分支（dry-run 仅日志）。
  const desiredTargets: ReleaseTarget[] = PACKAGE_FILES.map((file) => {
    const mainPkg = JSON.parse(readCommitFile(baseSha, file)) as { name: string; version: string };
    const sourcePkg = JSON.parse(readCommitFile(sourceSha, file)) as { version: string };
    const targetVersion = normalizeVersionBase(sourcePkg.version);
    const cmp = compareVersionTriples(targetVersion, mainPkg.version);

    return {
      file,
      name: mainPkg.name,
      mainVersion: mainPkg.version,
      targetVersion: cmp > 0
        ? targetVersion
        : mainPkg.version,
      changed: cmp > 0,
    };
  });
  if (!desiredTargets.some((target) => target.changed)) {
    const detail = sourceIsAncestorOfBase
      ? "source 已在 main 中且没有更高的稳定版目标版本（全部 <= main）"
      : `source ${sourceSha.slice(0, 7)} 的所有稳定版目标版本均不高于 main 对应版本（全部 <= main），无稳定版本可发布`;
    log(`ℹ 正式版 PR 已过时：${detail}`);
    let staleClosed: StablePrepareResult["staleClosed"];
    let staleBranchDeleted: boolean | undefined;
    if (doPr && transport) {
      const open = await findOpenPullRequest(transport, branch, "main");
      if (open) {
        await closePullRequest(transport, open.number);
        log(`  ✔ 已关闭过时 PR #${open.number}：${open.html_url}`);
        staleClosed = { number: open.number, html_url: open.html_url };
      } else {
        log("  ✔ 没有 open 的正式版 PR，无需关闭");
      }
      staleBranchDeleted = await deleteRemoteBranch(transport, branch);
      log(staleBranchDeleted
        ? `  ✔ 已删除远端分支 ${branch}`
        : `  ✔ 远端分支 ${branch} 不存在（无需删除）`);
    } else {
      log("  （dry-run：不关闭 PR、不删除远端分支）");
    }

    return {
      outcome: "stale",
      branch,
      baseSha,
      sourceSha,
      mergeBase,
      versions: [],
      targets: desiredTargets,
      pushed: false,
      ...(staleClosed
        ? { staleClosed }
        : {}),
      ...(staleBranchDeleted !== undefined
        ? { staleBranchDeleted }
        : {}),
      reviewStateSummary: { totalItems: 0, prunedOrphans: [] },
    };
  }

  try {
    gitOrThrow(["switch", "-C", branch, baseSha]);
    let targets: ReleaseTarget[];

    if (sourceIsAncestorOfBase) {
      log(`③ ${branch} 起点即 ${baseRef}(${baseSha.slice(0, 7)})，已包含 source ${sourceSha.slice(0, 7)}；仅对齐稳定版版本与账本`);
      targets = desiredTargets.map((target) => {
        if (!target.changed) {
          log(`  ℹ ${target.file}: source 目标版本不高于 main ${target.mainVersion}，保持 main 值 ${target.mainVersion}`);

          return target;
        }
        writeFileSync(target.file, setPackageVersion(readFileSync(target.file, "utf8"), target.targetVersion));
        log(`  ✔ ${target.file}: ${target.mainVersion} -> ${target.targetVersion}`);

        return target;
      });
    } else {
      log(`③ 准备 ${branch} = ${baseRef}(${baseSha.slice(0, 7)}) + merge ${sourceSha.slice(0, 7)}`);
      const merge = runGit(["merge", "--no-commit", "--no-ff", sourceSha]);
      const conflicts = splitNul(gitOrThrow(["diff", "--name-only", "--diff-filter=U", "-z"]));
      if (merge.status !== 0 && conflicts.length === 0) {
        throw new Error(`git merge 失败：${merge.stderr.trim() || merge.stdout.trim()}`);
      }
      applyConflictResolution(conflicts, {
        allowParallelSquash: parallelSquashAncestor !== null,
        log,
      });
      const remaining = splitNul(gitOrThrow(["diff", "--name-only", "--diff-filter=U", "-z"]));
      if (remaining.length > 0) {
        throw new Error(`仍有未解决冲突：${remaining.join(", ")}`);
      }
      commitMerge(null, sourceSha);

      log("④ 清理 .changeset/pre 归档并剥离 prerelease 版本号");
      targets = PACKAGE_FILES.map((file) => {
        const content = readFileSync(file, "utf8");
        const result = stripPackagePrerelease(content);
        if (result.status === "stripped") {
          writeFileSync(file, result.content);
          log(`  ✔ ${file}: ${result.oldVersion} -> ${result.version}`);
        }
        const mainVersion = JSON.parse(readCommitFile(baseSha, file)).version as string;
        if (compareVersionTriples(result.version, mainVersion) < 0) {
          throw new Error(`版本倒退：${file} 准备发布 ${result.version} 低于 main 的 ${mainVersion}`);
        }

        return {
          file,
          name: result.name,
          mainVersion,
          targetVersion: result.version,
          changed: compareVersionTriples(result.version, mainVersion) > 0,
        };
      });
      if (!targets.some((target) => target.changed)) {
        throw new Error(`无稳定版本可发布：source ${sourceSha.slice(0, 7)} 的稳定目标版本均不高于 main（不应到达此处）`);
      }
    }

    removePreArchive(log);
    if (!existsSync(REVIEW_STATE_PATH)) {
      throw new Error("review-state 文件缺失");
    }

    const changedTargets = targets.filter((target) => target.changed);
    log(`⑤ 检查稳定版版本是否已发布（npm view 撞车兜底，仅检查本轮变化的 ${changedTargets.length} 个包）`);
    if (options.skipNpmCheck) {
      log("  ⚠ 已跳过 npm view 检查（仅限 dry-run/测试）");
    } else {
      for (const { name, targetVersion } of changedTargets) {
        if (versionExistsOnNpm(`${name}@${targetVersion}`, npmView)) {
          throw new Error(
            `版本已发布：${name}@${targetVersion} 在 npm 上已存在。请先完成新一轮 alpha 版本并确认基线已对齐后重试`,
          );
        }
      }
      log(`  ✔ 本轮变化的 ${changedTargets.length} 个包目标版本均未发布`);
    }

    const reconciled = reconcileAndVerify({ baseSha, sourceSha, mergeBase, reason, log });

    log("⑧ 提交正式版准备");
    gitOrThrow(["add", "-A"]);
    const staged = gitTrim(["diff", "--cached", "--name-only"]);
    if (staged !== "") {
      commitPrepare(`chore: prepare stable release from ${sourceSha.slice(0, 7)}`, sourceSha);
    } else {
      log("  ✔ 无额外准备变更（树与现有的准备结果一致）");
    }

    let pushed = false;
    if (doPush) {
      pushed = await pushBranch(branch, log);
    } else if (options.dryRun) {
      log("⑨ dry-run：跳过推送");
    }

    const versions = changedTargets.map(({ name, targetVersion }) => ({ name, version: targetVersion }));
    let pr: StablePrepareResult["pr"];
    if (doPr && transport) {
      log("⑩ 创建/更新正式版 PR 并开启 auto-merge（mergeMethod = MERGE）");
      const title = `chore: Release merge from feature ${versions.find((item) => item.name === "@pawover/kit")?.version ?? versions[0]?.version ?? ""}`;
      const body = buildReleasePrBody({ sourceSha, versions });
      const upserted = await upsertPullRequest(transport, { branch, title, body });
      const autoMerge = await ensureAutoMerge(transport, upserted.number);
      pr = { ...upserted, autoMerge };
      log(
        `  ✔ PR #${pr.number} ${pr.updated
          ? "已更新"
          : "已创建"}：${pr.html_url}（auto-merge: ${autoMerge}）`,
      );
    }

    const rootSkill = reconciled.state.items["skill:skills/kit/SKILL.md"];
    const planning = reconciled.state.items["planning:_artifacts"];

    return {
      outcome: "prepared",
      branch,
      baseSha,
      sourceSha,
      mergeBase,
      versions,
      targets,
      ...(pr
        ? { pr }
        : {}),
      pushed,
      reviewStateSummary: {
        totalItems: Object.keys(reconciled.state.items).length,
        prunedOrphans: reconciled.pruned,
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

// ---------------------------------------------------------------------------
// Non-release sync flow（sync:main）
// ---------------------------------------------------------------------------

export interface MainSyncPrepareOptions {
  sourceSha?: string;
  baseRef?: string;
  branch?: string;
  push?: boolean;
  createPr?: boolean;
  dryRun?: boolean;
  fetch?: boolean;
  log?: (message: string) => void;
  transport?: GithubTransport;
}

export interface MainSyncPrepareResult {
  branch: string;
  baseSha: string;
  sourceSha: string;
  mergeBase: string;
  changedFiles: string[];
  commitSha: string | null;
  pr?: { number: number; html_url: string; updated: boolean };
  pushed: boolean;
}

/**
 * 非发布同步（`pnpm sync:main`）：把 feature 内容合入 main，版本号还原为 main 侧，
 * 清理 `.changeset/pre/`，复用共享的冲突分类 / review-state 重算 / main-guard /
 * feature-diff-guard；人工合并闸门保留（不启用 auto-merge）。
 */
export async function runMainSyncPrepare (options: MainSyncPrepareOptions = {}): Promise<MainSyncPrepareResult> {
  const log = options.log ?? console.log;
  const baseRef = options.baseRef ?? "origin/main";
  const branch = options.branch ?? "sync-main";
  const doPush = Boolean(options.push) && !options.dryRun;
  const doPr = Boolean(options.createPr) && !options.dryRun;
  const transport = options.transport ?? (doPr
    ? createGithubTransport()
    : undefined);

  assertFeatureBranchReady();
  const originalBranch = resolveExistingBranch();
  const originalSha = gitTrim(["rev-parse", "HEAD"]);

  if (options.fetch !== false) {
    gitOrThrow(["fetch", "--no-tags", "origin"]);
  }
  const sync = assertFeatureInSyncWithOrigin();
  if (sync.ahead) {
    log(
      `⚠ 本地 feature（${sync.localHead.slice(0, 7)}）领先 origin/feature（${sync.remoteHead.slice(0, 7)}），`
      + "放行（领先提交将进入 sync-main）",
    );
  }
  assertNoPendingChangesets("同步前必须消费（走 version 通道）或删除，否则会污染 main 的 changeset 判定与 D5 校验");

  const baseSha = gitTrim(["rev-parse", "--verify", `${baseRef}^{commit}`]);
  const sourceSha = gitTrim(["rev-parse", "--verify", `${options.sourceSha ?? "HEAD"}^{commit}`]);
  const sourceIsAncestorOfBase = runGit(["merge-base", "--is-ancestor", sourceSha, baseSha]).status === 0;
  const mergeBase = sourceIsAncestorOfBase
    ? sourceSha
    : gitTrim(["merge-base", baseSha, sourceSha]);
  const parallelSquashAncestor = sourceIsAncestorOfBase
    ? null
    : findParallelSquashAncestor(baseSha, sourceSha);

  try {
    if (transport) {
      const existingReleasePr = await findOpenPullRequest(transport, "release-main", "main");
      if (existingReleasePr) {
        log(
          `⚠ 存在 open 正式版发布 PR #${existingReleasePr.number}：${existingReleasePr.html_url}；`
          + "sync-main 合入后 main 前进会自动触发 refresh-stable-pr 刷新该 PR（版本对齐/账本重算），无需人工解冲突。",
        );
      }
    }

    log(`① 准备 ${branch} = ${baseRef}(${baseSha.slice(0, 7)}) + merge ${sourceSha.slice(0, 7)}`);
    gitOrThrow(["switch", "-C", branch, baseSha]);
    if (sourceIsAncestorOfBase) {
      log("  ✔ feature 已包含于 main，无需 merge");
    } else {
      const merge = runGit(["merge", "--no-commit", "--no-ff", sourceSha]);
      const conflicts = splitNul(gitOrThrow(["diff", "--name-only", "--diff-filter=U", "-z"]));
      if (merge.status !== 0 && conflicts.length === 0) {
        throw new Error(`git merge 失败：${merge.stderr.trim() || merge.stdout.trim()}`);
      }
      applyConflictResolution(conflicts, {
        allowParallelSquash: parallelSquashAncestor !== null,
        log,
      });
      const remaining = splitNul(gitOrThrow(["diff", "--name-only", "--diff-filter=U", "-z"]));
      if (remaining.length > 0) {
        throw new Error(`仍有未解决冲突：${remaining.join(", ")}`);
      }
      commitMerge(null, sourceSha);
    }

    log("② 清理预发布归档并把版本号还原为 main 侧");
    removePreArchive(log);
    const restored: { name: string; version: string }[] = [];
    for (const file of PACKAGE_FILES) {
      const mainVersion = JSON.parse(readCommitFile(baseSha, file)).version as string;
      const pkg = JSON.parse(readFileSync(file, "utf8"));
      if (pkg.version !== mainVersion) {
        writeFileSync(file, setPackageVersion(readFileSync(file, "utf8"), mainVersion));
        restored.push({ name: pkg.name, version: mainVersion });
      }
    }
    for (const { name, version } of restored) {
      log(`  ✔ ${name}: 还原为 ${version}`);
    }
    if (restored.length === 0) {
      log("  ✔ 版本号与 main 一致，无需还原");
    }

    reconcileAndVerify({ baseSha, sourceSha, mergeBase, reason: MAIN_SYNC_REASON, log });

    log("③ 提交 sync-main");
    gitOrThrow(["add", "-A"]);
    const changedFiles = splitNul(gitOrThrow(["diff", "--cached", "--name-only", "-z"]));
    let commitSha: string | null = gitTrim(["rev-parse", "HEAD"]);
    if (changedFiles.length > 0) {
      commitPrepare("chore: 同步 feature 内容至 main", sourceSha);
      commitSha = gitTrim(["rev-parse", "HEAD"]);
      log(`  ✔ 已提交 ${changedFiles.length} 个文件变更`);
    } else {
      commitSha = null;
      log("  ✔ 无变更可提交（feature 与 main 内容一致）");
    }

    let pushed = false;
    if (doPush) {
      pushed = await pushBranch(branch, log);
    } else if (options.dryRun) {
      log("④ dry-run：跳过推送");
    }

    let pr: MainSyncPrepareResult["pr"];
    if (doPr && transport) {
      log("④ 创建/更新同步 PR，等待人工合并");
      const existing = await findOpenPullRequest(transport, branch, "main");
      pr = await upsertPullRequest(transport, {
        branch,
        base: "main",
        title: "chore: Sync feature content to main",
        body:
          "非发版同步 PR：将 feature 的文档等非发布内容合入 main（版本号保持 main 侧，不触发正式版发布）。\n\n"
          + "**此 PR 不启用 auto-merge，需人工审查后手动合并。**",
      });
      log(existing
        ? `  ✔ 已更新 open 同步 PR #${pr.number}：${pr.html_url}`
        : `  ✔ PR #${pr.number} 已创建：${pr.html_url}`);
      log("  → 请人工审查后合并（合并不触发版本发布）");
    }

    return {
      branch,
      baseSha,
      sourceSha,
      mergeBase,
      changedFiles,
      commitSha,
      ...(pr
        ? { pr }
        : {}),
      pushed,
    };
  } finally {
    safeCleanup(originalBranch, originalSha, branch);
  }
}

/** 供单测/文档校验使用的白名单路径判断（复用 intentReview 白名单）。 */
export function isWhitelistedReleasePath (filePath: string): boolean {
  return RELEASE_METADATA_PATHS.some((pattern) => pattern.test(filePath));
}
