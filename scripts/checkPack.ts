/**
 * 发布物类型解析检查（check:pack）。
 * 参考 Nuxt 的 scripts/test-attw.ts：绕开 atw `--pack` 内部调用 `npm pack` 的坑
 * （npm 读不懂 pnpm 的 workspace: 协议，在 monorepo 中不稳定），改为：
 * `pnpm pack`（pnpm 原生处理 workspace 协议）→ atw 直查生成的 tgz → 清理临时目录。
 * 覆盖根包 + 6 个子包；额外校验：exports 声明的每个目标文件必须存在于 tgz 内
 * （防止指向未打包的 src / 失效的 metadata.json 等）；attw（node16 profile）
 * 对全部 tarball 逐一检查类型解析。
 * 用法：pnpm check:pack
 */

import { execSync } from "node:child_process";
import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { SUB_PACKAGE_DIRS } from "./packages.ts";

const root = resolve(import.meta.dirname, "..");

/**
 * attw 规则忽略表（按包名）。
 * - eslint-rules：单 ESM 产物（依赖链含 ESM-only 插件），require 条件经 Node 的 require(esm)（>= 22.12）可达；
 *   attw 的 cjs-resolves-to-esm 判定与 Node 实际行为不符，故忽略（依据见 ADR-0008）。
 * - oxlint-rules：同为单 ESM 产物，require 条件经 require(esm) 可达，忽略原因同上。
 * - kit / kit-types：`./types/global`（及 `./global`、`./react/global`）为 type-only 子路径（仅 types 条件、
 *   无运行时产物）；attw 在 CJS 模式会把 types 条件的类型解析视作 runtime 解析、误报 cjs-resolves-to-esm。
 *   真实 CJS require 该路径因无匹配条件而失败属预期设计，类型消费经 tsconfig types 不经此解析（见 ADR-0009）。
 */
const ATTW_IGNORED_RULES: Record<string, string[]> = {
  "@pawover/kit-eslint-rules": ["cjs-resolves-to-esm"],
  "@pawover/kit-oxlint-rules": ["cjs-resolves-to-esm"],
  "@pawover/kit": ["cjs-resolves-to-esm"],
  "@pawover/kit-types": ["cjs-resolves-to-esm"],
};

function collectTargets (node: unknown, targets: string[]): void {
  if (typeof node === "string") {
    if (node.startsWith("./")) {
      targets.push(node);
    }

    return;
  }
  if (node !== null && typeof node === "object") {
    for (const value of Object.values(node)) {
      collectTargets(value, targets);
    }
  }
}

function validateExportsTargets (packDir: string, tarball: string): string {
  const packed: Record<"exports" | "name", unknown> = JSON.parse(
    execSync(`tar -xOf "${tarball}" package/package.json`, { encoding: "utf8", cwd: packDir }),
  );
  const files = new Set<string>(
    execSync(`tar -tf "${tarball}"`, { encoding: "utf8", cwd: packDir })
      .split("\n")
      .map((f) => f.replace(/\r$/, "").replace(/^package\//, ""))
      .filter(Boolean),
  );
  const targets: string[] = [];
  collectTargets(packed.exports, targets);
  const missing = targets.filter((t) => !t.includes("*") && !files.has(t.replace(/^\.\//, "")));
  if (missing.length > 0) {
    console.error(`[check-pack] ${packed.name} exports 引用了包内不存在的文件：\n  ${missing.join("\n  ")}`);
    process.exit(1);
  }

  return String(packed.name);
}

const packDir = mkdtempSync(join(tmpdir(), "pawover-kit-attw-"));
try {
  for (const dir of ["", ...SUB_PACKAGE_DIRS]) {
    execSync(`pnpm pack --pack-destination ${packDir}`, {
      stdio: "inherit",
      cwd: join(root, dir),
    });
  }
  const tarballs = readdirSync(packDir).filter((f) => f.endsWith(".tgz"));
  const expected = 1 + SUB_PACKAGE_DIRS.length;
  if (tarballs.length !== expected) {
    console.error(`[check-pack] 预期生成 ${expected} 个 tarball，实际 ${tarballs.length} 个`);
    process.exit(1);
  }
  for (const tarball of tarballs) {
    const name = validateExportsTargets(packDir, tarball);
    const ignoredRules = ATTW_IGNORED_RULES[name] ?? [];
    const ignoreFlag = ignoredRules.length > 0
      ? ` --ignore-rules ${ignoredRules.join(" ")}`
      : "";
    const tarballPath = join(packDir, tarball);
    try {
      execSync(`pnpm exec attw ${tarballPath} --profile node16 --quiet${ignoreFlag}`);
    } catch {
      console.error(`[check-pack] ${tarball} 类型解析失败，完整报告：`);
      try {
        execSync(`pnpm exec attw ${tarballPath} --profile node16${ignoreFlag}`, { stdio: "inherit" });
      } catch {
        // 报告已在 stderr 输出，继续以失败退出
      }
      process.exit(1);
    }
    console.log(`✔ ${tarball} 类型解析通过`);
  }
} finally {
  rmSync(packDir, { recursive: true, force: true });
}
