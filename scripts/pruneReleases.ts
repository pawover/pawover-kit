/**
 * 发布后清理旧 GitHub Release 与 git tag（每包保留最新稳定 + 最新预发布）。
 *
 * 策略：对每个已知发布包（`scripts/packages.ts` 的 SUB_PACKAGES 包名，另兼容根包
 * `@pawover/kit`），在全部 tag 中保留稳定版（不含 `-`）semver 最大者 1 个与预发布版
 * （含 `-`）semver 最大者 1 个；其余属于已知包的 Release（DELETE release id）与
 * git tag ref（DELETE git ref）一并删除。无法解析或非已知包名的 Release / tag 原样保留。
 *
 * 用法：
 *   node scripts/pruneReleases.ts [--dry-run | --apply] [--repo owner/name]
 *   pnpm prune:releases            # 默认 dry-run，只打印计划，不发起写请求
 *   pnpm prune:releases --apply    # 实际删除 Release 与 tag（404 幂等忽略）
 *
 * 凭据：`GH_TOKEN`（CI 用 `github.token`），本地缺失时回退 `gh auth token`。
 * 仓库：`--repo` > `GITHUB_REPOSITORY` > `git remote origin` 推断。
 */

import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SUB_PACKAGE_NAMES } from "./packages.ts";

/** 仓库根包名：不产生 Release/tag，但若出现其 tag 也按同一策略管理。 */
export const ROOT_PACKAGE_NAME = "@pawover/kit";

/** 可被清理的已知发布包（顺序即摘要输出顺序）。 */
export const MANAGED_PACKAGES: readonly string[] = [
  ...SUB_PACKAGE_NAMES,
  ROOT_PACKAGE_NAME,
];

export const MANAGED_PACKAGE_SET: ReadonlySet<string> = new Set(MANAGED_PACKAGES);

const PER_PAGE = 100;

// ---------------------------------------------------------------------------
// semver 解析与比较（semver 2.0 优先级；忽略 build metadata）
// ---------------------------------------------------------------------------

/** semver 2.0 官方正则（捕获 major / minor / patch / prerelease / build）。 */
const SEMVER_PATTERN
  = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-((?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*)(?:\.(?:0|[1-9]\d*|\d*[a-zA-Z-][0-9a-zA-Z-]*))*))?(?:\+([0-9a-zA-Z-]+(?:\.[0-9a-zA-Z-]+)*))?$/;

export interface SemverParts {
  /** 数字标识保留字符串形式，按长度+字典序比较以避免大整数精度问题。 */
  major: string;
  minor: string;
  patch: string;
  prerelease: readonly string[];
  build: string | null;
}

/** 解析 semver；非法返回 null。build metadata 允许但不参与比较。 */
export function parseSemver (version: string): SemverParts | null {
  const match = SEMVER_PATTERN.exec(version);
  if (!match?.[1] || !match[2] || !match[3]) {
    return null;
  }

  return {
    major: match[1],
    minor: match[2],
    patch: match[3],
    prerelease: match[4]
      ? match[4].split(".")
      : [],
    build: match[5] ?? null,
  };
}

const NUMERIC_IDENTIFIER = /^\d+$/;

function compareNumericIdentifiers (left: string, right: string): number {
  if (left.length !== right.length) {
    return left.length - right.length;
  }

  return left < right
    ? -1
    : left > right
      ? 1
      : 0;
}

function compareIdentifier (left: string, right: string): number {
  const leftNumeric = NUMERIC_IDENTIFIER.test(left);
  const rightNumeric = NUMERIC_IDENTIFIER.test(right);
  if (leftNumeric && rightNumeric) {
    return compareNumericIdentifiers(left, right);
  }
  if (leftNumeric) {
    // 数字标识 < 字母标识
    return -1;
  }
  if (rightNumeric) {
    return 1;
  }

  return left < right
    ? -1
    : left > right
      ? 1
      : 0;
}

/**
 * 按 semver 2.0 优先级比较两个版本号（build metadata 忽略）。
 *
 * @returns 负数表示 left < right，0 表示相等，正数表示 left > right。
 * @throws version 不是合法 semver 时抛出
 */
export function compareSemver (left: string, right: string): number {
  const a = parseSemver(left);
  if (!a) {
    throw new Error(`非法 semver：${JSON.stringify(left)}`);
  }
  const b = parseSemver(right);
  if (!b) {
    throw new Error(`非法 semver：${JSON.stringify(right)}`);
  }

  const coreComparisons = [
    compareNumericIdentifiers(a.major, b.major),
    compareNumericIdentifiers(a.minor, b.minor),
    compareNumericIdentifiers(a.patch, b.patch),
  ];
  for (const comparison of coreComparisons) {
    if (comparison !== 0) {
      return comparison;
    }
  }

  if (a.prerelease.length === 0 && b.prerelease.length === 0) {
    return 0;
  }
  // 无 prerelease 的正式版 > 有 prerelease 的预发布版
  if (a.prerelease.length === 0) {
    return 1;
  }
  if (b.prerelease.length === 0) {
    return -1;
  }

  const length = Math.min(a.prerelease.length, b.prerelease.length);
  for (let index = 0; index < length; index += 1) {
    const comparison = compareIdentifier(a.prerelease[index] ?? "", b.prerelease[index] ?? "");
    if (comparison !== 0) {
      return comparison;
    }
  }

  // 前缀相同时标识少者在前
  return a.prerelease.length - b.prerelease.length;
}

// ---------------------------------------------------------------------------
// tag 解析与保留集合
// ---------------------------------------------------------------------------

export interface ParsedTag {
  packageName: string;
  version: string;
  prerelease: boolean;
  /** 原始 tag 名（`<包名>@<version>`）。 */
  raw: string;
}

/**
 * 解析 `<包名>@<version>` 形式的 tag；非已知包名或非法 semver 返回 null。
 *
 * 作用域包名自身含 `@`（如 `@pawover/kit-utils`），因此以最后一个 `@` 切分。
 */
export function parseTag (
  tag: string,
  knownPackages: ReadonlySet<string> = MANAGED_PACKAGE_SET,
): ParsedTag | null {
  const separator = tag.lastIndexOf("@");
  if (separator <= 0) {
    return null;
  }
  const packageName = tag.slice(0, separator);
  const version = tag.slice(separator + 1);
  if (!knownPackages.has(packageName)) {
    return null;
  }
  const parsed = parseSemver(version);
  if (!parsed) {
    return null;
  }

  return {
    packageName,
    version,
    prerelease: parsed.prerelease.length > 0,
    raw: tag,
  };
}

export interface PackageRetention {
  packageName: string;
  /** 保留的最新稳定版 tag（完整 tag 名）；不存在为 null。 */
  stable: string | null;
  /** 保留的最新预发布 tag（完整 tag 名）；不存在为 null。 */
  prerelease: string | null;
}

export interface RetentionResult {
  perPackage: PackageRetention[];
  keptTags: Set<string>;
}

function compareStrings (left: string, right: string): number {
  return left < right
    ? -1
    : left > right
      ? 1
      : 0;
}

/**
 * 计算每个已知包应保留的 tag 集合：稳定版与预发布版各自 semver 最大者。
 *
 * 输入顺序不影响结果；semver 优先级相同（仅 build metadata 不同）时按 tag 字典序取较小者。
 */
export function computeRetention (
  tags: Iterable<string>,
  knownPackages: ReadonlySet<string> = MANAGED_PACKAGE_SET,
): RetentionResult {
  interface Best {
    stable: { tag: string; version: string } | null;
    prerelease: { tag: string; version: string } | null;
  }

  const bestByPackage = new Map<string, Best>();
  const sortedTags = [
    ...new Set(tags),
  ].sort(compareStrings);
  for (const raw of sortedTags) {
    const parsed = parseTag(raw, knownPackages);
    if (!parsed) {
      continue;
    }
    const best = bestByPackage.get(parsed.packageName) ?? { stable: null, prerelease: null };
    const key = parsed.prerelease
      ? "prerelease"
      : "stable";
    const current = best[key];
    const comparison = current
      ? compareSemver(parsed.version, current.version)
      : 1;
    // semver 优先级相同（仅 build metadata 不同）时按 tag 字典序取较小者，保证确定性
    const wins = !current
      || comparison > 0
      || (comparison === 0 && compareStrings(parsed.raw, current.tag) < 0);
    if (wins) {
      best[key] = { tag: parsed.raw, version: parsed.version };
    }
    bestByPackage.set(parsed.packageName, best);
  }

  const perPackage: PackageRetention[] = [];
  const keptTags = new Set<string>();
  for (const packageName of [...knownPackages].sort(compareStrings)) {
    const best = bestByPackage.get(packageName);
    const stable = best?.stable?.tag ?? null;
    const prerelease = best?.prerelease?.tag ?? null;
    if (stable) {
      keptTags.add(stable);
    }
    if (prerelease) {
      keptTags.add(prerelease);
    }
    if (stable || prerelease) {
      perPackage.push({ packageName, stable, prerelease });
    }
  }

  return { perPackage, keptTags };
}

export function extractTagName (ref: string): string | null {
  const prefix = "refs/tags/";
  if (!ref.startsWith(prefix) || ref.length === prefix.length) {
    return null;
  }

  return ref.slice(prefix.length);
}

// ---------------------------------------------------------------------------
// 清理计划（纯函数）
// ---------------------------------------------------------------------------

export interface ReleaseLike {
  id: number;
  tag_name: string;
  prerelease?: boolean;
  draft?: boolean;
}

export interface TagRefLike {
  ref: string;
}

export interface PrunePlan {
  perPackage: PackageRetention[];
  keptTags: string[];
  deleteReleases: ReleaseLike[];
  deleteTags: string[];
  ignoredReleases: { id: number; tagName: string }[];
  ignoredTags: string[];
}

export interface PlanPruneInput {
  releases: readonly ReleaseLike[];
  /** tag 名（不含 `refs/tags/` 前缀）。 */
  tags: readonly string[];
  knownPackages?: ReadonlySet<string>;
}

/**
 * 计算清理计划：保留集合取 Release 与 tag 的并集；属于已知包且不在保留集合的
 * Release 与 tag 进入删除清单；无法解析或未知包名的项进入忽略清单（原样保留）。
 */
export function planPrune (input: PlanPruneInput): PrunePlan {
  const knownPackages = input.knownPackages ?? MANAGED_PACKAGE_SET;
  const tagNames = [
    ...new Set(input.tags),
  ];
  const releaseTagNames = input.releases.map((release) => release.tag_name);
  const retention = computeRetention([
    ...tagNames,
    ...releaseTagNames,
  ], knownPackages);

  const deleteReleases = input.releases
    .filter((release) => parseTag(release.tag_name, knownPackages) !== null
      && !retention.keptTags.has(release.tag_name))
    .sort((left, right) => compareStrings(left.tag_name, right.tag_name) || left.id - right.id);

  const ignoredReleases = input.releases
    .filter((release) => parseTag(release.tag_name, knownPackages) === null)
    .map((release) => ({ id: release.id, tagName: release.tag_name }))
    .sort((left, right) => compareStrings(left.tagName, right.tagName) || left.id - right.id);

  const deleteTags = tagNames
    .filter((tag) => parseTag(tag, knownPackages) !== null && !retention.keptTags.has(tag))
    .sort(compareStrings);

  const ignoredTags = tagNames
    .filter((tag) => parseTag(tag, knownPackages) === null)
    .sort(compareStrings);

  return {
    perPackage: retention.perPackage,
    keptTags: [...retention.keptTags].sort(compareStrings),
    deleteReleases,
    deleteTags,
    ignoredReleases,
    ignoredTags,
  };
}

// ---------------------------------------------------------------------------
// GitHub API transport 与路径
// ---------------------------------------------------------------------------

export interface PruneResponse<T = unknown> {
  status: number;
  data: T;
  /** 响应 `Link` 头（分页 next 链接）。 */
  link: string | null;
}

export interface PruneTransport {
  request: <T = unknown>(method: string, urlPath: string) => Promise<PruneResponse<T>>;
}

export function getGhToken (): string {
  if (process.env["GH_TOKEN"]) {
    return process.env["GH_TOKEN"];
  }
  if (process.env["GITHUB_TOKEN"]) {
    return process.env["GITHUB_TOKEN"];
  }
  const result = spawnSync("gh", ["auth", "token"], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
  const token = result.stdout?.trim();
  if (result.status === 0 && token) {
    return token;
  }
  throw new Error(
    "缺少 GitHub token：请设置 GH_TOKEN（CI 使用 github.token），"
    + "或先执行 gh auth login 以便通过 `gh auth token` 读取（未能从 gh 获取 token）",
  );
}

function inferRepoFromGitRemote (): string | null {
  const result = spawnSync("git", ["config", "--get", "remote.origin.url"], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
  if (result.status !== 0) {
    return null;
  }
  const url = result.stdout.trim();
  const match = /github\.com[:/]([^/\s]+)\/([^/\s]+?)(?:\.git)?\/?$/.exec(url);
  if (!match?.[1] || !match[2]) {
    return null;
  }

  return `${match[1]}/${match[2]}`;
}

export function resolveRepository (explicit?: string): string {
  const candidate = explicit ?? process.env["GITHUB_REPOSITORY"] ?? inferRepoFromGitRemote() ?? "";
  if (!/^[^/\s]+\/[^/\s]+$/.test(candidate)) {
    throw new Error(
      `无法确定仓库（owner/name）：请传 --repo owner/name、设置 GITHUB_REPOSITORY 或配置 git remote origin；当前值：${JSON.stringify(candidate)}`,
    );
  }

  return candidate;
}

export function createPruneTransport (
  token: string,
  apiBase = (process.env["GITHUB_API_URL"] || "https://api.github.com").replace(/\/+$/, ""),
): PruneTransport {
  return {
    async request<T> (method: string, urlPath: string): Promise<PruneResponse<T>> {
      let response: Response;
      try {
        response = await fetch(`${apiBase}${urlPath}`, {
          method,
          headers: {
            "Authorization": `Bearer ${token}`,
            "Accept": "application/vnd.github+json",
            "User-Agent": "pawover-kit-prune-releases",
            "X-GitHub-Api-Version": "2022-11-28",
          },
        });
      } catch (error) {
        const message = error instanceof Error
          ? error.message
          : String(error);
        throw new Error(`GitHub API ${method} ${urlPath} 网络请求失败：${message}`, { cause: error });
      }
      const text = await response.text();
      let data: unknown = null;
      if (text.length > 0) {
        try {
          data = JSON.parse(text);
        } catch {
          data = text;
        }
      }

      return {
        status: response.status,
        data: data as T,
        link: response.headers.get("link"),
      };
    },
  };
}

function nextLinkPath (link: string | null): string | null {
  if (!link) {
    return null;
  }
  for (const part of link.split(",")) {
    const match = /<([^>]+)>\s*;\s*rel="next"/.exec(part.trim());
    if (match?.[1]) {
      try {
        const url = new URL(match[1]);

        return `${url.pathname}${url.search}`;
      } catch {
        return match[1];
      }
    }
  }

  return null;
}

function describeBody (data: unknown): string {
  if (typeof data === "string") {
    return data.slice(0, 300);
  }
  if (data === null || data === undefined) {
    return "";
  }
  try {
    return JSON.stringify(data).slice(0, 300);
  } catch {
    return String(data).slice(0, 300);
  }
}

async function fetchAllPages<T> (
  transport: PruneTransport,
  buildPath: (page: number) => string,
  describe: string,
  identify: (item: T) => string | number,
): Promise<T[]> {
  const results: T[] = [];
  const seen = new Set<string | number>();
  const visitedPaths = new Set<string>();
  let page = 1;
  let nextPath: string | null = buildPath(page);
  while (nextPath) {
    if (visitedPaths.has(nextPath)) {
      break;
    }
    visitedPaths.add(nextPath);
    const response = await transport.request<T[]>("GET", nextPath);
    if (response.status !== 200) {
      throw new Error(`获取 ${describe} 失败：GET ${nextPath} -> ${response.status} ${describeBody(response.data)}`);
    }
    if (!Array.isArray(response.data)) {
      throw new Error(`获取 ${describe} 返回格式异常：GET ${nextPath} 期望 JSON 数组，实际为 ${typeof response.data}`);
    }
    const items = response.data;
    let fresh = 0;
    for (const item of items) {
      const key = identify(item);
      if (!seen.has(key)) {
        seen.add(key);
        results.push(item);
        fresh += 1;
      }
    }
    const linked = nextLinkPath(response.link);
    if (linked) {
      nextPath = linked;
      continue;
    }
    // 无 Link 头：按每页数量推断；若下一页没有新项则停止（兼容忽略 page 参数的端点）
    if (items.length < PER_PAGE || fresh === 0) {
      break;
    }
    page += 1;
    nextPath = buildPath(page);
  }

  return results;
}

export async function fetchReleases (transport: PruneTransport, repo: string): Promise<ReleaseLike[]> {
  return fetchAllPages<ReleaseLike>(
    transport,
    (page) => `/repos/${repo}/releases?per_page=${PER_PAGE}&page=${page}`,
    "Releases",
    (release) => release.id,
  );
}

export async function fetchTagRefs (transport: PruneTransport, repo: string): Promise<TagRefLike[]> {
  return fetchAllPages<TagRefLike>(
    transport,
    (page) => `/repos/${repo}/git/matching-refs/tags?per_page=${PER_PAGE}&page=${page}`,
    "git tags",
    (tagRef) => tagRef.ref,
  );
}

/**
 * 把 tag 名编码为 `git/refs/tags/<ref>` 路径段。
 *
 * tag 名形如 `@pawover/kit-utils@1.3.0`（同时含 `@` 与 `/`）：按 `/` 拆段后逐段
 * `encodeURIComponent`（`@` → `%40`），保留路径分隔符。已用真实仓库 GET
 * `/git/ref/tags/%40pawover/kit-utils%401.3.0` 确认 GitHub 可正确解析。
 */
export function encodeTagRefPath (tagName: string): string {
  return tagName.split("/").map((segment) => encodeURIComponent(segment)).join("/");
}

export function releaseDeletePath (repo: string, releaseId: number): string {
  return `/repos/${repo}/releases/${releaseId}`;
}

export function tagRefDeletePath (repo: string, tagName: string): string {
  return `/repos/${repo}/git/refs/tags/${encodeTagRefPath(tagName)}`;
}

// ---------------------------------------------------------------------------
// 执行（可注入 transport）
// ---------------------------------------------------------------------------

export interface PruneSummary {
  dryRun: boolean;
  repo: string;
  perPackage: PackageRetention[];
  keptTags: string[];
  deleteReleases: { id: number; tagName: string }[];
  deleteTags: string[];
  ignoredReleases: { id: number; tagName: string }[];
  ignoredTags: string[];
  /** apply 模式下的实际结果（dry-run 恒为空数组）。 */
  deletedReleases: string[];
  alreadyAbsentReleases: string[];
  deletedTags: string[];
  alreadyAbsentTags: string[];
}

export interface RunPruneOptions {
  repo: string;
  apply: boolean;
  transport: PruneTransport;
  knownPackages?: ReadonlySet<string>;
}

function isSuccessStatus (status: number): boolean {
  return status >= 200 && status < 300;
}

/**
 * 列出全部 Release / tag，计算计划；`apply=false` 时不发起任何写请求。
 * `apply=true` 时先删 Release 再删 tag，404 视为已不存在并幂等跳过；
 * 其它非 2xx 立即抛错中止（fail-closed）。
 */
export async function runPrune (options: RunPruneOptions): Promise<PruneSummary> {
  const { repo, apply, transport, knownPackages } = options;
  const releases = await fetchReleases(transport, repo);
  const tagRefs = await fetchTagRefs(transport, repo);
  const tagNames = tagRefs
    .map((tagRef) => extractTagName(tagRef.ref))
    .filter((name): name is string => name !== null);
  const plan = planPrune({
    releases,
    tags: [
      ...new Set(tagNames),
    ],
    ...(knownPackages
      ? { knownPackages }
      : {}),
  });
  const summary: PruneSummary = {
    dryRun: !apply,
    repo,
    perPackage: plan.perPackage,
    keptTags: plan.keptTags,
    deleteReleases: plan.deleteReleases.map((release) => ({ id: release.id, tagName: release.tag_name })),
    deleteTags: plan.deleteTags,
    ignoredReleases: plan.ignoredReleases,
    ignoredTags: plan.ignoredTags,
    deletedReleases: [],
    alreadyAbsentReleases: [],
    deletedTags: [],
    alreadyAbsentTags: [],
  };
  if (!apply) {
    return summary;
  }

  for (const release of summary.deleteReleases) {
    const urlPath = releaseDeletePath(repo, release.id);
    const response = await transport.request("DELETE", urlPath);
    if (response.status === 404) {
      summary.alreadyAbsentReleases.push(release.tagName);
      continue;
    }
    if (!isSuccessStatus(response.status)) {
      throw new Error(
        `删除 Release 失败（已中止，后续不再删除）：DELETE ${urlPath} -> ${response.status} `
        + `${describeBody(response.data)}；tag=${release.tagName} id=${release.id}`,
      );
    }
    summary.deletedReleases.push(release.tagName);
  }

  for (const tagName of summary.deleteTags) {
    const urlPath = tagRefDeletePath(repo, tagName);
    const response = await transport.request("DELETE", urlPath);
    if (response.status === 404) {
      summary.alreadyAbsentTags.push(tagName);
      continue;
    }
    if (!isSuccessStatus(response.status)) {
      throw new Error(
        `删除 git tag 失败（已中止，后续不再删除）：DELETE ${urlPath} -> ${response.status} `
        + `${describeBody(response.data)}；tag=${tagName}`,
      );
    }
    summary.deletedTags.push(tagName);
  }

  return summary;
}

// ---------------------------------------------------------------------------
// 摘要输出与 CLI
// ---------------------------------------------------------------------------

const SAMPLE_LIMIT = 10;

function sampleList (items: readonly string[]): string {
  if (items.length <= SAMPLE_LIMIT) {
    return items.join(", ");
  }

  return `${items.slice(0, SAMPLE_LIMIT).join(", ")} ...（仅列前 ${SAMPLE_LIMIT} 条，共 ${items.length} 条）`;
}

export function formatSummary (summary: PruneSummary): string {
  const lines: string[] = [];
  lines.push(
    summary.dryRun
      ? `GitHub Release/Tag 清理计划（dry-run，未发起任何写请求）：repo=${summary.repo}`
      : `GitHub Release/Tag 清理完成（--apply）：repo=${summary.repo}`,
  );
  lines.push("每包保留（最新稳定 + 最新预发布）：");
  if (summary.perPackage.length === 0) {
    lines.push("  （无匹配的已知包 Release/tag）");
  }
  for (const item of summary.perPackage) {
    lines.push(`  - ${item.packageName}: stable=${item.stable ?? "无"}, prerelease=${item.prerelease ?? "无"}`);
  }
  const keptStable = summary.perPackage.filter((item) => item.stable !== null).length;
  const keptPrerelease = summary.perPackage.filter((item) => item.prerelease !== null).length;
  lines.push(`保留 tag 共 ${summary.keptTags.length} 个（稳定版 ${keptStable} + 预发布 ${keptPrerelease}）：${summary.keptTags.join(", ")}`);

  if (summary.dryRun) {
    lines.push(`将删除 Release ${summary.deleteReleases.length} 条：${sampleList(summary.deleteReleases.map((item) => `${item.tagName}(id=${item.id})`))}`);
    lines.push(`将删除 git tag ${summary.deleteTags.length} 个：${sampleList(summary.deleteTags)}`);
  } else {
    lines.push(
      `Release：已删除 ${summary.deletedReleases.length} 条，已不存在(404) ${summary.alreadyAbsentReleases.length} 条，`
      + `计划删除 ${summary.deleteReleases.length} 条`,
    );
    lines.push(
      `git tag：已删除 ${summary.deletedTags.length} 个，已不存在(404) ${summary.alreadyAbsentTags.length} 个，`
      + `计划删除 ${summary.deleteTags.length} 个`,
    );
    if (summary.deletedReleases.length > 0) {
      lines.push(`  已删除 Release：${sampleList(summary.deletedReleases)}`);
    }
    if (summary.deletedTags.length > 0) {
      lines.push(`  已删除 tag：${sampleList(summary.deletedTags)}`);
    }
  }

  if (summary.ignoredReleases.length > 0 || summary.ignoredTags.length > 0) {
    lines.push(
      `⚠ 忽略并保留（无法解析或非已知包名）：Release ${summary.ignoredReleases.length} 条，`
      + `tag ${summary.ignoredTags.length} 个`,
    );
    if (summary.ignoredReleases.length > 0) {
      lines.push(`  忽略的 Release：${sampleList(summary.ignoredReleases.map((item) => `${item.tagName}(id=${item.id})`))}`);
    }
    if (summary.ignoredTags.length > 0) {
      lines.push(`  忽略的 tag：${sampleList(summary.ignoredTags)}`);
    }
  } else {
    lines.push("忽略项：无（全部 Release/tag 均可解析且属于已知包）");
  }

  return lines.join("\n");
}

export interface PruneCliOptions {
  apply: boolean;
  repo?: string;
  help: boolean;
}

export const USAGE = `用法:
  node scripts/pruneReleases.ts [--dry-run | --apply] [--repo owner/name]

说明:
  --dry-run       只列出计划（每包保留项、将删 Release/tag 数量与清单摘要），不发起任何写请求（默认）
  --apply         实际删除非保留的 Release 与 git tag（404 幂等忽略；非 2xx 立即中止）
  --repo          目标仓库 owner/name（默认取 GITHUB_REPOSITORY，再回退 git remote origin）
  --help, -h      显示本帮助

策略:
  每个已知发布包（scripts/packages.ts 的 SUB_PACKAGES 包名，另兼容根包 @pawover/kit）
  各保留最新 1 个稳定版 + 最新 1 个预发布版（semver 最大者），其余 Release + git tag 一并删除；
  无法解析或非已知包名的 Release/tag 原样保留。
  凭据：GH_TOKEN（CI 用 github.token），本地缺失时回退 gh auth token。`;

export function parseCliArgs (argv: string[]): PruneCliOptions {
  let dryRun = false;
  let apply = false;
  let repo: string | undefined;
  let help = false;

  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    switch (arg) {
      case "--dry-run": {
        dryRun = true;
        break;
      }
      case "--apply": {
        apply = true;
        break;
      }
      case "--repo": {
        const next = argv[index + 1];
        if (next === undefined || next.startsWith("--")) {
          throw new Error(`--repo 缺少参数值\n\n${USAGE}`);
        }
        repo = next;
        index += 1;
        break;
      }
      case "--help":
      case "-h": {
        help = true;
        break;
      }

      default: {
        if (arg !== undefined) {
          throw new Error(`未知参数：${arg}\n\n${USAGE}`);
        }
      }
    }
  }

  if (dryRun && apply) {
    throw new Error(`--dry-run 与 --apply 不能同时指定\n\n${USAGE}`);
  }

  return {
    apply,
    ...(repo !== undefined
      ? { repo }
      : {}),
    help,
  };
}

export interface PruneCliDeps {
  /** 测试注入的 transport；省略时按 token 创建真实 GitHub transport。 */
  transport?: PruneTransport;
  /** 测试注入的 token 读取器（默认 getGhToken）。 */
  tokenProvider?: () => string;
}

export async function runPruneCli (
  argv: string[],
  deps: PruneCliDeps = {},
): Promise<PruneSummary | null> {
  const options = parseCliArgs(argv);
  if (options.help) {
    console.log(USAGE);

    return null;
  }
  const repo = resolveRepository(options.repo);
  const transport = deps.transport
    ?? createPruneTransport((deps.tokenProvider ?? getGhToken)());
  const summary = await runPrune({
    repo,
    apply: options.apply,
    transport,
  });
  console.log(formatSummary(summary));

  return summary;
}

const isEntryPoint = process.argv[1] !== undefined
  && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isEntryPoint) {
  runPruneCli(process.argv.slice(2)).catch((error) => {
    const message = error instanceof Error
      ? error.message
      : String(error);
    console.error(`\n❌ Release/tag 清理失败：${message}`);

    process.exit(1);
  });
}
