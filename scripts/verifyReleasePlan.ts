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
 *     - 仅版本文件变更 / `.changeset` 已消费的版本提交 / release-main 正式版 PR 放行；
 *     - 其余存在源码变更的子包没有 changeset 即拦截（已删除「已发布 tag 豁免」，D6）。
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

function mergeBase () {
  try {
    return execSync("git merge-base main HEAD", { encoding: "utf8" }).trim();
  } catch {
    return execSync("git merge-base refs/remotes/origin/main HEAD", { encoding: "utf8" }).trim();
  }
}

function isAncestor (ref: string): boolean {
  try {
    execFileSync("git", ["rev-parse", "--verify", "--quiet", `${ref}^{commit}`], { stdio: "ignore" });
    execFileSync("git", ["merge-base", "--is-ancestor", ref, "HEAD"], { stdio: "ignore" });

    return true;
  } catch {
    return false;
  }
}

/**
 * 差分基准：正常 merge commit 流程下 main 是 HEAD 祖先，使用 merge-base（即 main）；
 * 首次切换到 merge commit 前（main 仍是旧 feature 树的 squash 快照、不是 feature 祖先）
 * 时，`merge-base` 会落到更早的旧发布点，把已发布的旧周期改动误当成本轮变更。
 * 此时退回 `origin/main`（或 main）的树对比，只比较当前树相对 main 的净差异。
 */
function comparisonBase () {
  let fallback: string | undefined;
  for (const ref of ["main", "refs/remotes/origin/main"]) {
    try {
      execFileSync("git", ["rev-parse", "--verify", "--quiet", `${ref}^{commit}`], { stdio: "ignore" });
    } catch {
      continue;
    }
    if (isAncestor(ref)) {
      return ref;
    }
    fallback ??= ref;
  }

  return fallback ?? mergeBase();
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
    process.stdout.write(execSync(command, { encoding: "utf8" }));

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
  const changedFiles = execSync(`git diff --name-only ${base} HEAD`, { encoding: "utf8" })
    .split("\n")
    .map((file) => file.trim())
    .filter(Boolean);

  const changedSubs = SUB_PACKAGES.filter(([dir]) => {
    return changedFiles.some(
      (file) => file.startsWith(`packages/${dir}/`) && !VERSION_FILES.has(file),
    );
  });

  // 版本发布流程产物指纹：changeset 已被消费（新增 .changeset/pre/ 归档
  // 或删除 .changeset/*.md）或 .changeset 目录有删除。版本号递增提交（含此前
  // 已配 changeset 的源码变更）是版本发布流程的合法产物，必须放行——
  // 否则递增提交合并后 CI 被拦红、publish 永远无法触发（死锁）。
  const changedStatuses = execSync(`git diff --name-status ${base} HEAD`, { encoding: "utf8" })
    .split("\n")
    .filter(Boolean);
  const changesetConsumed = changedStatuses.some((line) => {
    const [status, file] = line.split("\t");
    if (!file || !file.startsWith(".changeset/")) {
      return false;
    }

    return status?.startsWith("D") || file?.startsWith(".changeset/pre/");
  });

  // 无子包源码变更 → 放行。覆盖三类提交：
  //  - 版本发布流程的版本号递增提交（仅 package.json / CHANGELOG / .changeset）；
  //  - 正式版发布准备提交（版本文件 + .changeset/pre 清理 + review-state）；
  //  - 根目录 / scripts / CI 配置等非子包改动（不触发子包发版，无需 changeset）。
  // changeset 已被消费（版本发布流程产物）→ 源码变更随版本号递增一起放行。
  if (changedSubs.length === 0 || changesetConsumed) {
    console.log(
      changedSubs.length === 0
        ? "✔ 发布计划校验通过（无子包源码变更，直接放行）"
        : "✔ 发布计划校验通过（changeset 已被版本发布流程消费，版本号递增提交放行）",
    );
    process.exit(0);
  }

  const packageVersions: string[] = PACKAGE_FILES.map(
    (file) => JSON.parse(readFileSync(file, "utf8")).version,
  );
  if (isReleaseMergePr(process.env, packageVersions)) {
    console.log("✔ 发布计划校验通过（release-main 正式版发布 PR，版本已剥离 prerelease 后缀，放行）");
    process.exit(0);
  }

  console.error("❌ 发布计划校验失败：");
  console.error("   以下子包存在源码变更但没有待消费 changeset：");
  for (const [dir] of changedSubs) {
    console.error(`   - packages/${dir}`);
  }
  console.error("   请运行 pnpm changeset add 添加 changeset（或 changeset add --empty 声明无需发版）。");
  process.exit(1);
}

const isEntryPoint = process.argv[1] !== undefined
  && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);

if (isEntryPoint) {
  main();
}
