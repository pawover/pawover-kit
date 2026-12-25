/**
 * 发布计划前置检查（感知 git 历史）：
 * 在 CI 的 push 与 pull_request 事件上运行：
 *  1. 始终校验 `.changeset/*.md` frontmatter 不引用根包 `@pawover/kit`（原
 *     `checkChangesets.ts` 合并到此，`--frontmatter-only` 供 `test:ci` / pre-push 快速调用）；
 *  2. `main` 上出现待消费 changeset 直接失败（正式版只接受 feature 经 release PR 合并，
 *     提示改走 feature 版本 PR，D5）；
 *  3. 存在待消费 changeset → `changeset status` 校验必须成功，任何失败（内容或环境）
 *     都阻断（D6 fail-closed，不再静默降级跳过）；
 *  4. 无待消费 changeset 时检查「子包源码变更 ⇒ 必须有 changeset」：
 *     - 仅版本文件变更 / release-main 正式版 PR 直接放行（已删除「已发布 tag 豁免」，D6）；
 *     - 其余源码变更只有在 merge-base..HEAD 区间存在真正的 version bump 提交（删除根
 *       `.changeset/<id>.md` 且该提交所有变更均为发版元数据）时才视为「changeset 已被
 *       消费」；`.changeset/pre/**` 归档与 `.changeset/README.md` 不作为消费证据；
 *       version bump 提交之后仍出现的无 changeset 源码改动一律拦截。
 *
 * 基准选择：M1 稳态（main 为 merge commit 历史）使用 `git merge-base`；仅当处于首次切换
 * merge commit 前的「并行 squash 过渡态」（main 树与 feature 某 first-parent 祖先树除
 * review-state 外完全相同）时才改用 main 树对比，避免把已发布的旧周期改动误当本轮变更。
 *
 * 用法：
 *   node scripts/verifyReleasePlan.ts                  # CI：完整检查
 *   node scripts/verifyReleasePlan.ts --frontmatter-only  # test:ci / pre-push：只查 frontmatter
 *
 * 退出码：
 *   0 发布计划合法
 *   1 校验失败（frontmatter 引用根包 / main 出现 pending changeset / changeset status 失败 /
 *     源码变更无 changeset）
 */

import { execFileSync, execSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { PACKAGE_FILES, SUB_PACKAGES, VERSION_FILES } from "./packages.ts";

const GIT_MAX_BUFFER = 64 * 1024 * 1024;

function gitText (args: string[]): string {
  return execFileSync("git", args, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
    maxBuffer: GIT_MAX_BUFFER,
  });
}

function gitSucceeds (args: string[]): boolean {
  try {
    execFileSync("git", args, { stdio: "ignore", maxBuffer: GIT_MAX_BUFFER });

    return true;
  } catch {
    return false;
  }
}

function refExists (ref: string): boolean {
  return gitSucceeds(["rev-parse", "--verify", "--quiet", `${ref}^{commit}`]);
}

function isAncestorOfHead (ref: string): boolean {
  return gitSucceeds(["merge-base", "--is-ancestor", ref, "HEAD"]);
}

function mergeBaseMain (): string {
  for (const ref of ["main", "refs/remotes/origin/main"]) {
    if (!refExists(ref)) {
      continue;
    }
    try {
      return gitText(["merge-base", ref, "HEAD"]).trim();
    } catch {
      continue;
    }
  }
  throw new Error("无法解析 main 基准：本地 main 与 refs/remotes/origin/main 均不可用");
}

/**
 * 并行 squash 过渡态检测：main 不是 HEAD 祖先，且 main 树与 HEAD 的某个 first-parent
 * 祖先树除 `.intent/review-state.json` 外完全相同（main 只是旧 feature 树的 squash
 * 快照、没有独立内容）。返回该 main ref 或 null。
 */
export function findParallelSquashBase (): string | null {
  for (const ref of ["main", "refs/remotes/origin/main"]) {
    if (!refExists(ref) || isAncestorOfHead(ref)) {
      continue;
    }
    let ancestors: string[];
    try {
      ancestors = gitText(["rev-list", "--first-parent", "--max-count=200", "HEAD"]).split(/\r?\n/).filter(Boolean);
    } catch {
      continue;
    }
    for (const ancestor of ancestors) {
      if (gitSucceeds([
        "diff",
        "--quiet",
        ref,
        ancestor,
        "--",
        ".",
        ":(exclude).intent/review-state.json",
      ])) {
        return ref;
      }
    }
  }

  return null;
}

/** 差分基准：M1 稳态用 merge-base；仅并行 squash 过渡态退回 main 树对比。 */
export function comparisonBase (): string {
  return findParallelSquashBase() ?? mergeBaseMain();
}

/**
 * 根目录待消费 changeset（排除 pre/ 归档与说明文件）。
 * v3.0.0 的 pre 模式 version 会把消费的 changeset 移动到 .changeset/pre/，
 * 这些归档不应被当作待消费 changeset，否则 status 结果会被归档撑起、前置检查失效。
 */
export function pendingChangesets (dir = ".changeset"): string[] {
  if (!existsSync(dir)) {
    return [];
  }

  return readdirSync(dir).filter((file) => file.endsWith(".md") && file !== "README.md");
}

/**
 * release-main 正式版发布 PR 判定。
 *
 * feature 通道的 alpha 版本经 `prepareReleasePr` 剥离 prerelease 后缀后合并 main，
 * 源码变更已随 alpha 发布验证，由 release 工作流直接 publish，不要求新 changeset。
 * 版本后缀校验不可省略：仅凭分支名放行会让仍带 prerelease 的分支绕过 changeset 检查。
 * base 与 head 仓库同样必须校验：release-main 合向非 main 分支、或 fork 复用同名分支
 * 把版本改成正式版，都不属于本仓库的正式版发布流程。
 *
 * @param env 进程环境，读取 `GITHUB_HEAD_REF`、`GITHUB_BASE_REF`、`PR_HEAD_REPO`、`GITHUB_REPOSITORY`
 * @param versions 各 `package.json` 的 `version` 集合
 * @returns 四项条件同时成立时返回 `true`；任一环境变量缺失或为空、版本集合为空时返回 `false`
 */
export function isReleaseMergePr (
  env: Record<string, string | undefined>,
  versions: readonly string[],
): boolean {
  const headRepo = env["PR_HEAD_REPO"];

  if (
    env["GITHUB_HEAD_REF"] !== "release-main"
    || env["GITHUB_BASE_REF"] !== "main"
    || !headRepo
    || headRepo !== env["GITHUB_REPOSITORY"]
    || versions.length === 0
  ) {
    return false;
  }

  return versions.every((version) => !version.includes("-"));
}

/** 当前事件是否以 main 为目标分支（push main 或 PR base=main）。 */
export function isMainTarget (env: Record<string, string | undefined>): boolean {
  return env["GITHUB_REF_NAME"] === "main" || env["GITHUB_BASE_REF"] === "main";
}

const PACKAGE_KEY = /^\s*(?:-\s*)?(["']?)([^"'\s:]+)\1\s*:/;

/** 提取 changeset frontmatter 中声明的包名（用于禁止引用根包 `@pawover/kit`）。 */
export function frontmatterPackageNames (content: string): string[] {
  const lines = content.replace(/^\uFEFF/, "").split(/\r?\n/);
  const start = lines.findIndex((line) => line.trim() !== "");
  if (start === -1 || lines[start]?.trim() !== "---") {
    return [];
  }
  const end = lines.findIndex((line, index) => index > start && line.trim() === "---");
  if (end === -1) {
    return [];
  }

  return lines.slice(start + 1, end).flatMap((line) => PACKAGE_KEY.exec(line)?.[2] ?? []);
}

export interface ChangesetFile {
  name: string;
  content: string;
}

/** 返回 frontmatter 引用了指定根包名的 changeset 文件名（纯函数，供单测）。 */
export function findRootPackageChangesets (files: readonly ChangesetFile[], rootPackageName: string): string[] {
  return files
    .filter((file) => frontmatterPackageNames(file.content).includes(rootPackageName))
    .map((file) => file.name);
}

/** 根目录 changeset（不含 README 与 pre/ 归档）：只有它们被删除才可能是 version 消费。 */
export function isRootChangesetFile (filePath: string): boolean {
  return /^\.changeset\/[^/]+\.md$/.test(filePath) && filePath !== ".changeset/README.md";
}

/**
 * 判定根 changeset 是否为「空 changeset」（`changeset add --empty` 产物：frontmatter 无包条目）。
 * changesets v3 对空 releases 写出 `---\n{}\n---\n\n<summary>`（或空 frontmatter）；
 * 非空 changeset 的 frontmatter 为 `"<pkg>": patch|minor|major`（或 list 形式）。
 */
export function isEmptyChangeset (content: string): boolean {
  const lines = content.replace(/^\uFEFF/, "").split(/\r?\n/);
  const start = lines.findIndex((line) => line.trim() !== "");
  if (start === -1 || lines[start]?.trim() !== "---") {
    return false;
  }
  const end = lines.findIndex((line, index) => index > start && line.trim() === "---");
  if (end === -1) {
    return false;
  }
  const frontmatter = lines
    .slice(start + 1, end)
    .map((line) => line.replace(/#.*$/, "").trim())
    .filter((line) => line.length > 0)
    .join("\n")
    .trim();

  return frontmatter === "" || frontmatter === "{}";
}

/** 真正的 version bump 提交只允许包含发版元数据文件（版本文件 / .changeset / review-state）。 */
export function isVersionCommitFile (filePath: string): boolean {
  return VERSION_FILES.has(filePath)
    || filePath.startsWith(".changeset/")
    || filePath === ".intent/review-state.json";
}

export interface CommitChange {
  status: string;
  file: string;
}

export interface RangeCommit {
  sha: string;
  changes: CommitChange[];
  /** 该提交相对第一父提交，是否至少有一个 `PACKAGE_FILES` 的 `version` 值发生变化（version bump 必要条件）。 */
  packageVersionChanged?: boolean;
  /**
   * 该提交删除的根 `.changeset/<id>.md` 是否全部为空 changeset（`changeset add --empty`，
   * frontmatter 无包条目）。为空 changeset 时 version 提交合法地不产生版本号变化。
   */
  deletedRootChangesetsAllEmpty?: boolean;
}

function hasPackageVersionChange (sha: string, changes: readonly CommitChange[]): boolean {
  const packageChanges = changes.filter(
    (change) => PACKAGE_FILES.includes(change.file) && !change.status.startsWith("D"),
  );
  if (packageChanges.length === 0) {
    return false;
  }
  for (const change of packageChanges) {
    try {
      const before = JSON.parse(gitText(["show", `${sha}^:${change.file}`])) as { version?: unknown };
      const after = JSON.parse(gitText(["show", `${sha}:${change.file}`])) as { version?: unknown };
      if (
        typeof before.version === "string"
        && typeof after.version === "string"
        && before.version !== after.version
      ) {
        return true;
      }
    } catch {
      // 无父提交（root commit）或文件在父提交不存在：无法确认版本号变化，视为不满足
      continue;
    }
  }

  return false;
}

function deletedRootChangesetsAllEmpty (sha: string, changes: readonly CommitChange[]): boolean {
  const deleted = changes.filter((change) => change.status.startsWith("D") && isRootChangesetFile(change.file));
  if (deleted.length === 0) {
    return false;
  }

  return deleted.every((change) => {
    try {
      return isEmptyChangeset(gitText(["show", `${sha}^:${change.file}`]));
    } catch {
      // 无法读取父提交中的 changeset 内容：按非空处理（fail-closed，需版本号实际变化）
      return false;
    }
  });
}

/** 列出 base..HEAD 的提交（按时间正序）及每个提交的变更（合并提交取第一父差异）。 */
export function collectRangeCommits (base: string): RangeCommit[] {
  const shas = gitText(["rev-list", "--reverse", `${base}..HEAD`])
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  return shas.map((sha) => {
    const output = gitText([
      "diff-tree",
      "--no-commit-id",
      "--name-status",
      "-r",
      "-m",
      "--first-parent",
      "--no-renames",
      sha,
    ]);
    const changes = output.split(/\r?\n/).filter(Boolean).map((line) => {
      const parts = line.split("\t");
      const status = (parts[0] ?? "").trim();

      return {
        status: status.split(/\s+/)[0] ?? status,
        file: (parts[1] ?? "").trim(),
      };
    }).filter((change) => change.file.length > 0);

    return {
      sha,
      changes,
      packageVersionChanged: hasPackageVersionChange(sha, changes),
      deletedRootChangesetsAllEmpty: deletedRootChangesetsAllEmpty(sha, changes),
    };
  });
}

export interface ConsumedChangesetsVerdict {
  /** 区间内被识别为 version bump 提交的 sha 列表（按时间正序）。 */
  versionCommitShas: string[];
  /** 在最后一次 version bump 提交之后仍有未覆盖源码改动的子包目录。 */
  uncoveredDirs: string[];
}

/**
 * 判定「子包源码变更是否被 version bump 提交消费」：
 *  - version 提交 = 删除根 `.changeset/<id>.md`（非 README）且所有变更均为发版元数据
 *    （`VERSION_FILES` / `.changeset/**` / `.intent/review-state.json`），并满足以下之一：
 *      a) 至少一个 `PACKAGE_FILES` 的 `version` 相对其父实际变化（正常非空 changeset）；
 *      b) 被删除的根 changeset 全部为空 changeset（`changeset add --empty` 产物，
 *         frontmatter 无包条目）：空 changeset 只声明无需发版，不产生版本号变化。
 *    删除的 changeset 含非空 changeset 且无版本变化 → 不算消费（拦截伪 version 提交）；
 *  - `.changeset/pre/**` 的任何增删改与 `.changeset/README.md` 删除都不算消费证据；
 *  - 只有出现在最后一次 version 提交之前/之中的源码变更视为已覆盖；之后仍有源码
 *    变更的子包目录列入 uncoveredDirs（拦截）。
 */
export function analyzeConsumedChangesets (
  commits: readonly RangeCommit[],
  subDirs: readonly string[],
): ConsumedChangesetsVerdict {
  let lastVersionIndex = -1;
  const versionCommitShas: string[] = [];
  commits.forEach((commit, index) => {
    if (commit.changes.length === 0) {
      return;
    }
    const deletesRootChangeset = commit.changes.some(
      (change) => change.status.startsWith("D") && isRootChangesetFile(change.file),
    );
    const onlyVersionFiles = commit.changes.every((change) => isVersionCommitFile(change.file));
    const versionEffect = commit.packageVersionChanged === true
      || commit.deletedRootChangesetsAllEmpty === true;
    if (deletesRootChangeset && onlyVersionFiles && versionEffect) {
      lastVersionIndex = index;
      versionCommitShas.push(commit.sha);
    }
  });

  if (lastVersionIndex === -1) {
    return {
      versionCommitShas: [],
      uncoveredDirs: [...subDirs],
    };
  }

  const uncovered = new Set<string>();
  for (let index = lastVersionIndex + 1; index < commits.length; index += 1) {
    for (const change of commits[index]?.changes ?? []) {
      for (const dir of subDirs) {
        if (change.file.startsWith(`packages/${dir}/`) && !VERSION_FILES.has(change.file)) {
          uncovered.add(dir);
        }
      }
    }
  }

  return {
    versionCommitShas,
    uncoveredDirs: subDirs.filter((dir) => uncovered.has(dir)),
  };
}

function validateFrontmatter (): boolean {
  const changesetDir = ".changeset";
  const rootPackageName = String(JSON.parse(readFileSync("package.json", "utf8")).name);
  const files = pendingChangesets(changesetDir).map((file) => ({
    name: file,
    content: readFileSync(path.join(changesetDir, file), "utf8"),
  }));
  const offenders = findRootPackageChangesets(files, rootPackageName);

  if (offenders.length === 0) {
    console.log(`✔ changeset frontmatter 校验通过（无引用根包 ${rootPackageName} 的 changeset）`);

    return true;
  }

  console.error(`❌ changeset frontmatter 引用了根包 ${rootPackageName}：`);
  for (const file of offenders) {
    console.error(`   - .changeset/${file}`);
  }
  console.error("   根包不在 changesets 的 workspace 包列表中，changeset status / version 会直接失败。");
  console.error("   请引用 packages/* 下的子包，根包版本由 scripts/bumpRoot.ts 同步。");

  return false;
}

function runChangesetStatus (): { ok: true } | { ok: false; detail: string } {
  const command = "pnpm changeset status --output=.changeset/status.json";
  try {
    process.stdout.write(execSync(command, { encoding: "utf8", maxBuffer: GIT_MAX_BUFFER }));

    return { ok: true };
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
    ].join("\n").trim();

    return { ok: false, detail };
  }
}

function printFailureDetail (detail: string) {
  for (const line of detail.split(/\r?\n/)) {
    if (line.trim() !== "") {
      console.error(`   ${line}`);
    }
  }
}

function main () {
  const frontmatterOnly = process.argv.includes("--frontmatter-only");

  if (!validateFrontmatter()) {
    process.exit(1);
  }
  if (frontmatterOnly) {
    return;
  }

  const pending = pendingChangesets();
  if (pending.length > 0) {
    if (isMainTarget(process.env)) {
      console.error("❌ main 上存在待消费 changeset，main 不允许生成版本 PR：");
      for (const file of pending) {
        console.error(`   - .changeset/${file}`);
      }
      console.error("   请在 feature 分支提交 changeset 并走自动 alpha 发布，再合并正式版 PR（D5）。");
      process.exit(1);
    }
    const status = runChangesetStatus();
    if (!status.ok) {
      console.error("❌ 发布计划校验失败：changeset status 失败（内容或环境错误均阻断，不再静默跳过）。");
      printFailureDetail(status.detail);
      process.exit(1);
    }
    console.log("✔ 发布计划校验通过（存在待消费 changeset）");
    process.exit(0);
  }

  console.log("✔ 无需 changeset，跳过 status 校验（无待消费 changeset，已忽略 .changeset/pre/ 归档）");

  const base = comparisonBase();
  const changedFiles = gitText(["diff", "--name-only", base, "HEAD"])
    .split(/\r?\n/)
    .map((file) => file.trim())
    .filter(Boolean);

  const changedSubs = SUB_PACKAGES.filter(([dir]) => {
    return changedFiles.some(
      (file) => file.startsWith(`packages/${dir}/`) && !VERSION_FILES.has(file),
    );
  });

  // 无子包源码变更 → 放行。覆盖：
  //  - 版本发布流程的版本号递增提交（仅 package.json / CHANGELOG / .changeset）；
  //  - 正式版发布准备提交（版本文件 + .changeset/pre 清理 + review-state）；
  //  - 根目录 / scripts / CI 配置等非子包改动（不触发子包发版，无需 changeset）。
  if (changedSubs.length === 0) {
    console.log("✔ 发布计划校验通过（无子包源码变更，直接放行）");
    process.exit(0);
  }

  const packageVersions: string[] = PACKAGE_FILES.map(
    (file) => JSON.parse(readFileSync(file, "utf8")).version,
  );
  if (isReleaseMergePr(process.env, packageVersions)) {
    console.log("✔ 发布计划校验通过（release-main 正式版发布 PR，版本已剥离 prerelease 后缀，放行）");
    process.exit(0);
  }

  // 源码变更 + 无待消费 changeset：只接受「区间内存在真正的 version bump 提交消费了
  // 根 changeset，且其后没有新的未覆盖源码改动」。`.changeset/pre/**` 归档与
  // `.changeset/README.md` 不作为消费证据。
  const subDirs = changedSubs.map(([dir]) => dir);
  const verdict = analyzeConsumedChangesets(collectRangeCommits(base), subDirs);
  const covered = verdict.versionCommitShas.length > 0 && verdict.uncoveredDirs.length === 0;
  if (covered) {
    console.log(
      `✔ 发布计划校验通过（changeset 已被 version bump 提交消费：${verdict.versionCommitShas.map((sha) => sha.slice(0, 7)).join(", ")}）`,
    );
    process.exit(0);
  }

  console.error("❌ 发布计划校验失败：");
  console.error("   以下子包存在源码变更但没有待消费 changeset：");
  for (const dir of verdict.uncoveredDirs.length > 0
    ? verdict.uncoveredDirs
    : subDirs) {
    console.error(`   - packages/${dir}`);
  }
  if (verdict.versionCommitShas.length === 0) {
    console.error(
      "   （未在区间内找到有效的 version bump 提交：非空 changeset 需相对父提交实际改变至少一个 PACKAGE_FILES 版本号；"
      + "空 changeset（add --empty）需被删除的根 changeset 全部为空；.changeset/pre/** 与 .changeset/README.md 不算消费证据）",
    );
  } else {
    console.error(
      `   （最后一次 version bump 提交 ${verdict.versionCommitShas[verdict.versionCommitShas.length - 1]?.slice(0, 7) ?? "?"} 之后仍有未配 changeset 的源码改动）`,
    );
  }
  console.error("   请运行 pnpm changeset add 添加 changeset（或 changeset add --empty 声明无需发版）。");
  process.exit(1);
}

const isEntryPoint = process.argv[1] !== undefined
  && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isEntryPoint) {
  main();
}
