/**
 * alpha 版本生成前的稳定版基线对齐（`pnpm ci:version` 第一步）：
 * 把 feature 的 `PACKAGE_FILES` 中落后/停留在旧周期的版本号对齐到 `origin/main`
 * 的稳定版，并在 main 没有预发布归档时清理旧 `.changeset/pre/`；同时把「对齐后、
 * `changeset version` 之前」的版本快照写入 `.cache/align-baseline.json`，供
 * `scripts/bumpRoot.ts` 判断本轮真实 bump 类型，避免把基线跃迁误判为 minor。
 *
 * 本脚本只修改工作区文件，不提交、不推送；随后由同一 `ci:version` 链路里的
 * `changeset version`、`bumpRoot.ts`、`recordVersionReview.ts` 完成版本提交与
 * intent 审查记录（随 version PR 自动完成）。
 *
 * 用法：
 *   node scripts/alignBaseline.ts [--base origin/main] [--snapshot .cache/align-baseline.json]
 */

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { PACKAGE_FILES } from "./packages.ts";

export const DEFAULT_BASELINE_SNAPSHOT = ".cache/align-baseline.json";
const PRE_ARCHIVE_DIR = ".changeset/pre";

export type PackageVersionPatch =
  | { status: "patched"; content: string; name: string; version: string }
  | { status: "unchanged" }
  | { status: "skipped"; reason: string };

export interface BaselineSnapshot {
  /** 对齐时 `origin/main`（或 --base）解析出的 commit sha。 */
  base: string;
  /** 写入快照时的 HEAD（bumpRoot 用它拒绝残留快照）。 */
  head: string;
  versions: Record<string, string>;
}

function git (args: string[], options: { encoding?: "utf8"; stdio?: "pipe" | "ignore" } = {}): string {
  return execFileSync("git", args, {
    encoding: options.encoding ?? "utf8",
    stdio: options.stdio ?? ["ignore", "pipe", "pipe"],
  }).trim();
}

function gitSucceeds (args: string[]): boolean {
  try {
    execFileSync("git", args, { stdio: "ignore" });

    return true;
  } catch {
    return false;
  }
}

function parseVersion (version: unknown): [number, number, number] | null {
  if (typeof version !== "string") {
    return null;
  }

  const match = /^(\d+)\.(\d+)\.(\d+)(?:[-+].*)?$/.exec(version);

  if (!match) {
    return null;
  }

  return [
    Number(match[1]),
    Number(match[2]),
    Number(match[3]),
  ];
}

/** feature 的版本基数高于 main 稳定版时回退会造成 alpha 版本号重复。 */
export function isVersionAhead (currentVersion: unknown, mainVersion: string): boolean {
  const current = parseVersion(currentVersion);
  const main = parseVersion(mainVersion);

  if (!current || !main) {
    return false;
  }

  const [currentMajor, currentMinor, currentPatch] = current;
  const [mainMajor, mainMinor, mainPatch] = main;

  if (currentMajor !== mainMajor) {
    return currentMajor > mainMajor;
  }
  if (currentMinor !== mainMinor) {
    return currentMinor > mainMinor;
  }

  return currentPatch > mainPatch;
}

/**
 * 只改写 `version`，保留其余字段与键序，输出统一为 `JSON.stringify(2)` + 换行。
 * main 的 version 不是非空字符串或不是合法版本号、或 feature 版本已领先时返回
 * skipped，由调用方跳过该文件；feature 基版本与 main 相等或落后时对齐为 main 值。
 */
export function patchPackageVersion (content: string, mainVersion: unknown): PackageVersionPatch {
  if (typeof mainVersion !== "string" || mainVersion.length === 0) {
    return { status: "skipped", reason: "origin/main 的 version 不是非空字符串" };
  }
  if (parseVersion(mainVersion) === null) {
    return { status: "skipped", reason: `origin/main 的 version ${mainVersion} 不是合法版本号` };
  }

  const pkg = JSON.parse(content);

  if (pkg.version === mainVersion) {
    return { status: "unchanged" };
  }

  if (isVersionAhead(pkg.version, mainVersion)) {
    return {
      status: "skipped",
      reason: `feature 版本 ${pkg.version} 高于 main 的 ${mainVersion}，跳过以避免回退版本`,
    };
  }

  pkg.version = mainVersion;

  return {
    status: "patched",
    content: `${JSON.stringify(pkg, null, 2)}\n`,
    name: pkg.name,
    version: mainVersion,
  };
}

export interface AlignResult {
  base: string;
  changedFiles: string[];
  snapshot: BaselineSnapshot;
  archiveRemoved: boolean;
}

/**
 * 修改工作区并生成对齐快照（CLI 入口调用；测试可传入自定义 `baseSha`/路径）。
 */
export function alignBaseline (options: { base?: string; snapshotPath?: string } = {}): AlignResult {
  const requestedBase = options.base ?? "origin/main";
  let baseSha = "";
  try {
    baseSha = git(["rev-parse", "--verify", `${requestedBase}^{commit}`]);
  } catch {
    if (requestedBase === "origin/main" && gitSucceeds(["rev-parse", "--verify", "main^{commit}"])) {
      baseSha = git(["rev-parse", "--verify", "main^{commit}"]);
    } else {
      throw new Error(
        `无法解析稳定版基线 ${requestedBase}，请先执行 git fetch origin main（或通过 --base 指定可用 ref）`,
      );
    }
  }

  const versions: Record<string, string> = {};
  const changedFiles: string[] = [];

  for (const file of PACKAGE_FILES) {
    const content = readFileSync(file, "utf8");
    const currentVersion = JSON.parse(content).version;
    let mainVersion: unknown;
    let hasMainFile = true;
    try {
      mainVersion = JSON.parse(git(["show", `${baseSha}:${file}`])).version;
    } catch {
      hasMainFile = false;
    }

    if (!hasMainFile) {
      if (typeof currentVersion === "string") {
        versions[file] = currentVersion;
      }
      continue;
    }

    const result = patchPackageVersion(content, mainVersion);
    if (result.status === "skipped") {
      console.warn(`⚠ ${file}: ${result.reason}`);
      if (typeof currentVersion === "string") {
        versions[file] = currentVersion;
      }
      continue;
    }
    if (result.status === "unchanged") {
      versions[file] = JSON.parse(content).version;
      continue;
    }

    writeFileSync(file, result.content);
    versions[file] = result.version;
    changedFiles.push(file);
    console.log(`✔ ${file}: ${currentVersion} -> ${result.version}`);
  }

  let archiveRemoved = false;
  const mainHasPreArchive = gitSucceeds(["cat-file", "-e", `${baseSha}:${PRE_ARCHIVE_DIR}`]);
  if (!mainHasPreArchive && existsSync(PRE_ARCHIVE_DIR)) {
    rmSync(PRE_ARCHIVE_DIR, { recursive: true, force: true });
    archiveRemoved = true;
    console.log(`✔ 已移除 ${PRE_ARCHIVE_DIR}/（main 无预发布归档）`);
  }

  const snapshotPath = resolve(options.snapshotPath ?? DEFAULT_BASELINE_SNAPSHOT);
  mkdirSync(dirname(snapshotPath), { recursive: true });
  const snapshot: BaselineSnapshot = {
    base: baseSha,
    head: git(["rev-parse", "HEAD"]),
    versions,
  };
  writeFileSync(snapshotPath, `${JSON.stringify(snapshot, null, 2)}\n`);

  console.log(
    `✔ 稳定版基线对齐完成（base=${requestedBase}@${baseSha.slice(0, 7)}，`
    + `修改 ${changedFiles.length} 个 package.json，快照 ${options.snapshotPath ?? DEFAULT_BASELINE_SNAPSHOT}）`,
  );

  return { base: baseSha, changedFiles, snapshot, archiveRemoved };
}

function parseArgs (argv: string[]): { base?: string; snapshotPath?: string } {
  const options: { base?: string; snapshotPath?: string } = {};
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    const value = argv[i + 1];
    if (arg === "--base" && value !== undefined) {
      options.base = value;
      i += 1;
    } else if (arg === "--snapshot" && value !== undefined) {
      options.snapshotPath = value;
      i += 1;
    }
  }

  return options;
}

const isEntryPoint = process.argv[1] !== undefined
  && resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isEntryPoint) {
  try {
    alignBaseline(parseArgs(process.argv.slice(2)));
  } catch (error) {
    const message = error instanceof Error
      ? error.message
      : String(error);
    console.error(`\n❌ 稳定版基线对齐失败：${message}`);

    process.exit(1);
  }
}
