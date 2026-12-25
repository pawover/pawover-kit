/**
 * 根包版本同步脚本：
 * 在 `changeset version` 之后运行，把根包 @pawover/kit 的版本相对 main 的
 * 稳定基线推进一次，再叠加 pre 计数。
 *
 * changesets 的包列表（packages.packages）不包含根包（getPackages 将根包
 * 单独放在 rootPackage），因此根包无法通过 changeset / linked / dependents
 * 机制联动发布。若每次 bump 都叠加在「当前根包版本」上，同一预发布周期内的
 * 多个 minor 会让正式版连续跳号（1.4.0 → 1.5.0-alpha.* → 1.6.0-alpha.* →
 * 1.6.0）。本脚本改为：
 *  - 稳定基线 mainBase 按 refs/remotes/origin/main → refs/heads/main → 当前
 *    根包基版本读取，回退时打印警告但不阻断；
 *  - 目标基版本 = max(applyBump(mainBase, bump), 当前根包基版本)，只升不降；
 *  - pre 系列内计数单调 +1，基版本变化时从 0 起，正式版直接输出目标基版本；
 *  - 强制校验「子包版本变化 ⇒ 根包必变」，不一致时以退出码 1 结束；
 *  - oldVersion 优先取 `alignBaseline.ts` 写出的 `.cache/align-baseline.json` 快照
 *    （对齐后、changeset version 前），并校验快照 head == 当前 HEAD 且 base 可解析，
 *    避免手工单独运行 bumpRoot 时误用残留快照；无效/缺失时回退 git HEAD 并告警。
 *
 * 用法（在 ci:version 中，changeset version 之后）：
 *   node scripts/bumpRoot.ts
 *
 * 退出码：
 *   0 根包版本已正确同步（或无子包版本变化）
 *   1 子包版本变化但根包未同步 / 子包 pre tag 不一致
 */

import { execSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { DEFAULT_BASELINE_SNAPSHOT, type BaselineSnapshot } from "./alignBaseline.ts";
import { SUB_PACKAGE_DIRS, SUB_PACKAGE_NAMES } from "./packages.ts";

const ROOT_PACKAGE = "@pawover/kit";

export type BumpType = "major" | "minor" | "patch" | "none";

export interface RootVersionInput {
  mainBase: string;
  currentRoot: string;
  bump: BumpType;
  preTag: string | null;
}

export interface StableBaseInput {
  remoteMain?: string;
  localMain?: string;
  currentRoot: string;
}

export interface StableBase {
  version: string;
  source: "remote-main" | "local-main" | "current";
}

const BUMP_RANK: Record<BumpType, number> = {
  none: 0,
  patch: 1,
  minor: 2,
  major: 3,
};

/** 解析 `major.minor.patch`，忽略 prerelease 后缀。 */
export function parseTriple (version: string): [number, number, number] {
  const parts = (version.split("-")[0] ?? "0.0.0").split(".").map(Number);

  return [parts[0] ?? 0, parts[1] ?? 0, parts[2] ?? 0];
}

/** 读取 prerelease 计数（`alpha.3` → 3），无 prerelease 或无计数时为 null。 */
export function getPreCount (version: string): number | null {
  const pre = version.split("-")[1];
  if (!pre) {
    return null;
  }
  const count = Number(pre.split(".")[1]);

  return Number.isNaN(count)
    ? null
    : count;
}

/**
 * 比较子包 HEAD 与工作区版本得到 bump 类型。
 * 主数字不变、仅 pre 计数变化时返回 patch（changeset 在 pre 模式下的退化形态）。
 */
export function bumpType (oldVersion: string, newVersion: string): BumpType {
  const [oldMajor, oldMinor, oldPatch] = parseTriple(oldVersion);
  const [newMajor, newMinor, newPatch] = parseTriple(newVersion);
  if (newMajor > oldMajor) {
    return "major";
  }
  if (newMinor > oldMinor) {
    return "minor";
  }
  if (newPatch > oldPatch) {
    return "patch";
  }
  if (getPreCount(oldVersion) !== getPreCount(newVersion)) {
    return "patch";
  }

  return "none";
}

/** 在基版本上应用 bump 类型，返回剥离 prerelease 的版本字符串。 */
export function applyBump (base: string, type: BumpType): string {
  const [major, minor, patch] = parseTriple(base);
  if (type === "major") {
    return `${major + 1}.0.0`;
  }
  if (type === "minor") {
    return `${major}.${minor + 1}.0`;
  }
  if (type === "patch") {
    return `${major}.${minor}.${patch + 1}`;
  }

  return `${major}.${minor}.${patch}`;
}

/**
 * 相对 main 稳定基线计算根包新版本。
 *
 * - `bump` 为 none 时原样返回当前版本（调用方已提前退出）；
 * - 目标基版本取 `applyBump(mainBase, bump)` 与当前基版本的较大者，只升不降；
 * - 正式版：当前版本带 prerelease 时只剥离后缀（毕业不因 bump 再升），
 *   当前版本已稳定时才按目标基版本递增；
 * - 毕业结果与稳定版递增结果都不低于 main 基线；
 * - pre 版本在基版本与 pre tag 均未变时计数单调递增；基版本变化或换 tag 时从 0 起，
 *   使新基版本系列独立计数。
 */
export function computeRootVersion (input: RootVersionInput): string {
  const { mainBase, currentRoot, bump, preTag } = input;
  if (bump === "none") {
    return currentRoot;
  }

  const currentBase = stripPrerelease(currentRoot);

  if (preTag === null) {
    if (currentRoot !== currentBase) {
      return maxVersion(currentBase, stripPrerelease(mainBase));
    }

    return maxVersion(applyBump(stripPrerelease(mainBase), bump), currentBase);
  }

  const targetBase = maxVersion(applyBump(stripPrerelease(mainBase), bump), currentBase);

  const currentCount = getPreCount(currentRoot);
  // 基版本变化即进入新系列：计数独立从 0 起，避免旧系列计数延续到新版本号
  const sameSeries = currentCount !== null && tagOf(currentRoot) === preTag && currentBase === targetBase;

  return sameSeries
    ? `${targetBase}-${preTag}.${currentCount + 1}`
    : `${targetBase}-${preTag}.0`;
}

/**
 * 按 remote main → local main → 当前根包基版本的顺序确定稳定基线。
 * 返回值始终剥离 prerelease；`source` 供调用方决定是否打印回退警告。
 */
export function resolveStableBase (input: StableBaseInput): StableBase {
  if (input.remoteMain) {
    return {
      version: stripPrerelease(input.remoteMain),
      source: "remote-main",
    };
  }
  if (input.localMain) {
    return {
      version: stripPrerelease(input.localMain),
      source: "local-main",
    };
  }

  return {
    version: stripPrerelease(input.currentRoot),
    source: "current",
  };
}

function stripPrerelease (version: string): string {
  return version.split("-")[0] ?? version;
}

function tagOf (version: string): string | null {
  return version.split("-")[1]?.split(".")[0] ?? null;
}

function compareTriple (left: [number, number, number], right: [number, number, number]): number {
  for (let i = 0; i < 3; i += 1) {
    const a = left[i] ?? 0;
    const b = right[i] ?? 0;
    if (a !== b) {
      return a - b;
    }
  }

  return 0;
}

function compareVersion (left: string, right: string): number {
  return compareTriple(parseTriple(left), parseTriple(right));
}

function maxVersion (left: string, right: string): string {
  return compareVersion(left, right) >= 0
    ? left
    : right;
}

function getVersion (pkgPath: string): string {
  return JSON.parse(readFileSync(pkgPath, "utf8")).version;
}

/**
 * 读取 `alignBaseline.ts` 写出的「对齐后、changeset version 前」版本快照。
 * 缺省/损坏时返回 null，由调用方回退到 git HEAD 版本（兼容直接运行 bumpRoot）。
 */
export function isSnapshotFresh (
  snapshot: BaselineSnapshot,
  currentHead: string,
  isCommitKnown: (sha: string) => boolean,
): boolean {
  if (!/^[a-f0-9]{40,64}$/.test(snapshot.head) || !/^[a-f0-9]{40,64}$/.test(snapshot.base)) {
    return false;
  }
  if (snapshot.head !== currentHead) {
    return false;
  }

  return isCommitKnown(snapshot.base);
}

export function readBaselineSnapshot (snapshotPath = DEFAULT_BASELINE_SNAPSHOT): BaselineSnapshot | null {
  const file = resolve(snapshotPath);
  if (!existsSync(file)) {
    return null;
  }
  try {
    const value = JSON.parse(readFileSync(file, "utf8"));
    if (
      typeof value !== "object"
      || value === null
      || typeof value.base !== "string"
      || typeof value.head !== "string"
      || typeof value.versions !== "object"
      || value.versions === null
      || Object.values(value.versions).some((version) => typeof version !== "string")
    ) {
      return null;
    }

    return value as BaselineSnapshot;
  } catch {
    return null;
  }
}

/**
 * 读取并校验快照新鲜度（head 必须等于当前 HEAD，base 必须可解析）；无效时返回 null
 * 并打印告警，由调用方回退 git HEAD。
 */
export function loadFreshBaselineSnapshot (
  snapshotPath = DEFAULT_BASELINE_SNAPSHOT,
  currentHead = gitOrNull(["rev-parse", "HEAD"]),
): BaselineSnapshot | null {
  const snapshot = readBaselineSnapshot(snapshotPath);
  if (!snapshot) {
    return null;
  }
  if (!currentHead || !isSnapshotFresh(snapshot, currentHead, (sha) => gitSucceeds(["rev-parse", "--verify", "--quiet", `${sha}^{commit}`]))) {
    console.warn(
      `⚠ 忽略无效/过期快照 ${snapshotPath}（head=${snapshot.head.slice(0, 7)}，current=${(currentHead ?? "").slice(0, 7) || "?"}，`
      + `base=${snapshot.base.slice(0, 7)} 不可解析或不是当前 HEAD 的基线对齐结果）；回退 git HEAD 版本，请先运行 node scripts/alignBaseline.ts`,
    );

    return null;
  }

  return snapshot;
}

function gitOrNull (args: string[]): string | undefined {
  try {
    return execSync(`git ${args.map((arg) => JSON.stringify(arg)).join(" ")}`, {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim() || undefined;
  } catch {
    return undefined;
  }
}

function gitSucceeds (args: string[]): boolean {
  try {
    execSync(`git ${args.map((arg) => JSON.stringify(arg)).join(" ")}`, { stdio: "ignore" });

    return true;
  } catch {
    return false;
  }
}

/** bump 类型推断使用的 oldVersion：优先采用对齐快照，其次才回退 git HEAD。 */
export function resolveOldVersion (
  pkgPath: string,
  snapshot: BaselineSnapshot | null,
  readHead: (path: string) => string,
): string {
  const aligned = snapshot?.versions[pkgPath];
  if (typeof aligned === "string" && aligned.length > 0) {
    return aligned;
  }

  return readHead(pkgPath);
}

function readGitVersion (pkgPath: string): string {
  const out = execSync(`git show HEAD:${pkgPath}`, { encoding: "utf8" });

  return JSON.parse(out).version;
}

function readRefVersion (ref: string): string | undefined {
  try {
    execSync(`git rev-parse --verify --quiet ${ref}`, { stdio: "ignore" });
    const out = execSync(`git show ${ref}:package.json`, {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    });

    return JSON.parse(out).version;
  } catch {
    return undefined;
  }
}

function main () {
  const rootPackage = JSON.parse(readFileSync("package.json", "utf8"));
  const snapshot = loadFreshBaselineSnapshot();
  const oldVersionOf = (pkgPath: string): string => resolveOldVersion(pkgPath, snapshot, readGitVersion);
  const rootOld: string = oldVersionOf("package.json");

  let changedType: BumpType = "none";
  const preTags = new Set<string>();

  for (let i = 0; i < SUB_PACKAGE_NAMES.length; i += 1) {
    const pkgPath = `${SUB_PACKAGE_DIRS[i]}/package.json`;
    const oldVersion = oldVersionOf(pkgPath);
    const newVersion = getVersion(pkgPath);
    if (oldVersion === newVersion) {
      continue;
    }
    const type = bumpType(oldVersion, newVersion);
    if (BUMP_RANK[type] > BUMP_RANK[changedType]) {
      changedType = type;
    }
    const tag = tagOf(newVersion);
    if (tag) {
      preTags.add(tag);
    }
  }

  if (changedType === "none") {
    console.log(`✔ 无子包版本变化，根包保持 ${rootPackage.version}`);

    return;
  }

  if (preTags.size > 1) {
    console.error(`❌ 子包 pre tag 不一致：${[...preTags].join("、")}，请检查 .changeset/pre.json`);
    process.exit(1);
  }
  const preTag = [...preTags][0] ?? null;

  const remoteMain = readRefVersion("refs/remotes/origin/main");
  const localMain = readRefVersion("refs/heads/main");
  const baseInput: StableBaseInput = { currentRoot: rootOld };
  if (remoteMain !== undefined) {
    baseInput.remoteMain = remoteMain;
  }
  if (localMain !== undefined) {
    baseInput.localMain = localMain;
  }
  const stableBase = resolveStableBase(baseInput);
  const currentBase = stripPrerelease(rootOld);

  if (stableBase.source === "current") {
    console.warn(`⚠ 无法读取 main 基线（refs/remotes/origin/main 与 refs/heads/main 均不可用），回退当前根包基版本 ${stableBase.version}；请先执行 git fetch origin main`);
  } else {
    const mainRaw = stableBase.source === "remote-main"
      ? remoteMain
      : localMain;
    if (mainRaw !== undefined && mainRaw !== stableBase.version) {
      console.warn(`⚠ main 根包版本 ${mainRaw} 带 prerelease，按 ${stableBase.version} 计算`);
    }
    if (compareVersion(currentBase, stableBase.version) < 0) {
      console.warn(`⚠ 当前根包基版本 ${currentBase} 低于 main 基线 ${stableBase.version}，按 main 基线计算`);
    } else if (currentBase === stableBase.version && rootOld !== currentBase) {
      console.warn(`⚠ 当前根包 ${rootOld} 与 main 基线同基版本却仍处于预发布，请确认发布状态`);
    }
  }

  const expected = computeRootVersion({
    mainBase: stableBase.version,
    currentRoot: rootOld,
    bump: changedType,
    preTag,
  });

  if (rootPackage.version !== expected) {
    rootPackage.version = expected;
    writeFileSync("package.json", `${JSON.stringify(rootPackage, null, 2)}\n`);
    console.log(`✔ 根包版本已同步：${rootOld} -> ${expected}（子包最高 ${changedType}${preTag
      ? ` / ${preTag}`
      : ""}）`);
  } else if (rootPackage.version !== rootOld) {
    console.log(`✔ 根包版本已同步：${rootOld} -> ${rootPackage.version}`);
  } else {
    console.error("❌ 根包版本同步失败：");
    console.error(`   子包版本已变化（${changedType}${preTag
      ? ` / ${preTag}`
      : ""}），`);
    console.error(`   但根包 ${ROOT_PACKAGE} 版本仍为 ${rootPackage.version}（期望 ${expected}）。`);
    console.error("   请检查 scripts/bumpRoot.ts 或发布流程配置。");
    process.exit(1);
  }
}

const isEntryPoint = process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isEntryPoint) {
  main();
}
