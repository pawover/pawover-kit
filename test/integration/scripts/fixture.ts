import { execFileSync, spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { PACKAGE_FILES, SUB_PACKAGES } from "../../../scripts/packages.ts";
import {
  reviewFingerprint,
  sha256,
  type ReviewRecord,
  type ReviewSnapshot,
  type ReviewState
} from "../../../scripts/releaseReviewState.ts";
import type { GithubTransport } from "../../../scripts/releasePrepareCore.ts";

export const REPO_ROOT = path.resolve(import.meta.dirname, "../../..");
export const INTENT_CLI = path.join(REPO_ROOT, "node_modules/@tanstack/intent/dist/cli.mjs");
export const SCRIPT_DIR = path.join(REPO_ROOT, "scripts");

export const DEFAULT_STABLE_VERSIONS: Record<string, string> = {
  "package.json": "1.8.0",
  "packages/eslint-rules/package.json": "0.4.0",
  "packages/hooks/package.json": "0.3.0",
  "packages/oxlint-rules/package.json": "0.1.0",
  "packages/types/package.json": "0.3.0",
  "packages/utils/package.json": "1.3.0",
  "packages/vite-plugins/package.json": "0.1.0",
  "packages/zod/package.json": "0.2.0",
};

const ROOT_PACKAGE_NAME = "@pawover/kit";

function packageNameOf (file: string): string {
  if (file === "package.json") {
    return ROOT_PACKAGE_NAME;
  }
  const dir = file.replace(/^packages\//, "").replace(/\/package\.json$/, "");
  const found = SUB_PACKAGES.find(([subDir]) => subDir === dir);

  return found?.[1] ?? `@pawover/kit-${dir}`;
}

export function packageJson (name: string, version: string): string {
  return `${JSON.stringify({ name, version }, null, 2)}\n`;
}

export interface Fixture {
  dir: string;
  originDir?: string;
  git: (...args: string[]) => string;
  head: () => string;
  write: (rel: string, content: string) => void;
  read: (rel: string) => string;
  readJson: <T = Record<string, unknown>>(rel: string) => T;
  remove: (rel: string) => void;
  commit: (message: string) => string;
  cleanup: () => void;
}

export function createFixture (options: {
  versions?: Record<string, string>;
  originBare?: boolean;
} = {}): Fixture {
  const dir = mkdtempSync(path.join(tmpdir(), "pawover-kit-fixture-"));
  const versions = {
    ...DEFAULT_STABLE_VERSIONS,
    ...options.versions,
  };
  let originDir: string | undefined;

  const git = (...args: string[]): string => execFileSync("git", args, {
    cwd: dir,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  }).trim();

  const write = (rel: string, content: string): void => {
    const full = path.join(dir, rel);
    mkdirSync(path.dirname(full), { recursive: true });
    writeFileSync(full, content);
  };

  mkdirSync(dir, { recursive: true });
  git("init", "-q", "-b", "main");
  git("config", "user.name", "fixture");
  git("config", "user.email", "fixture@example.com");
  git("config", "commit.gpgsign", "false");

  if (options.originBare) {
    originDir = `${dir}-origin.git`;
    execFileSync("git", ["init", "-q", "--bare", originDir], { encoding: "utf8" });
  }

  // 包清单与最小源码文件
  for (const file of PACKAGE_FILES) {
    write(file, packageJson(packageNameOf(file), versions[file] ?? "0.1.0"));
  }
  for (const [subDir] of SUB_PACKAGES) {
    write(`packages/${subDir}/src/index.ts`, `export const ${subDir.replace(/-([a-z])/g, (_, ch: string) => ch.toUpperCase())}Value = "${subDir}";\n`);
    write(`packages/${subDir}/src/helper.ts`, `export const helperOf${subDir.length} = 1;\n`);
    write(`packages/${subDir}/CHANGELOG.md`, `# @pawover/kit-${subDir}\n`);
  }

  // intent skill 与 planning 记录（供 intent CLI review 使用）
  write(
    "skills/kit/SKILL.md",
    [
      "---",
      "name: kit",
      "description: Use when working with @pawover/kit fixture packages.",
      "sources:",
      "  - package.json",
      "---",
      "",
      "# kit",
      "",
      "Fixture skill guidance.",
      "",
    ].join("\n"),
  );
  write("_artifacts/domain_map.yaml", "skills:\n  - slug: kit\n    domain: fixture\n    tasks:\n      - fixture task\n");
  write("_artifacts/skill_tree.yaml", "skills:\n  - name: kit\n    path: skills/kit/SKILL.md\n");
  write("_artifacts/skill_spec.md", "# fixture spec\n\nFixture planning record.\n");

  write(".changeset/README.md", "# Changesets\n\nFixture changeset readme.\n");
  write(".gitignore", "node_modules\n.cache\n");
  write("README.md", "# fixture\n");

  git("add", "-A");
  git("commit", "-q", "-m", "chore: fixture base");

  // node_modules 以 junction/符号链接指向真实仓库（只读复用 intent CLI）
  const nodeModulesTarget = path.join(REPO_ROOT, "node_modules");
  try {
    symlinkSync(nodeModulesTarget, path.join(dir, "node_modules"), process.platform === "win32"
      ? "junction"
      : "dir");
  } catch {
    // 已存在/无权限时忽略（若失败 intent CLI 会给出明确错误）
  }

  // 初始 review-state 记录（baseline = 初始 main 提交），使 main 与 feature 两侧账本 baseline 一致。
  // 直接用纯函数写状态（等价 intent maintainer review 的记录格式），避免测试夹具反复启动 CLI。
  const initialBase = git("rev-parse", "HEAD");
  writeReviewStateDirect(dir, initialBase, {
    base: initialBase,
    reason: "fixture initial review record",
  });
  git("add", "-A");
  git("commit", "-q", "-m", "chore: record initial fixture review state");

  if (originDir) {
    git("remote", "add", "origin", originDir);
    git("push", "-q", "-u", "origin", "main");
  } else {
    git("remote", "add", "origin", "https://github.com/pawover/kit-fixture.git");
  }

  const head = (): string => git("rev-parse", "HEAD");
  const commit = (message: string): string => {
    git("add", "-A");
    git("commit", "-q", "-m", message);

    return head();
  };

  return {
    dir,
    ...(originDir
      ? { originDir }
      : {}),
    git,
    head,
    write,
    read: (rel) => readFileSync(path.join(dir, rel), "utf8"),
    readJson: <T = Record<string, unknown>>(rel: string) => JSON.parse(readFileSync(path.join(dir, rel), "utf8")) as T,
    remove: (rel) => rmSync(path.join(dir, rel), { recursive: true, force: true }),
    commit,
    cleanup: () => {
      rmSync(dir, { recursive: true, force: true });
      if (originDir) {
        rmSync(originDir, { recursive: true, force: true });
      }
    },
  };
}

/** 在 fixture 仓库内执行 intent CLI。 */
export function runIntent (fx: Fixture, args: string[]): { status: number; stdout: string; stderr: string } {
  const result = spawnSync(process.execPath, [INTENT_CLI, ...args], {
    cwd: fx.dir,
    encoding: "utf8",
  });

  return {
    status: result.status ?? 1,
    stdout: result.stdout ?? "",
    stderr: result.stderr ?? "",
  };
}

function hashFile (dir: string, rel: string): string | null {
  try {
    return sha256(readFileSync(path.join(dir, rel)));
  } catch {
    return null;
  }
}

function isIgnoredSourcePath (rel: string): boolean {
  return rel === "package.json"
    || rel.endsWith("/package.json")
    || rel.startsWith(".intent/")
    || rel === "pnpm-lock.yaml"
    || rel.startsWith("node_modules/")
    || rel.startsWith(".cache/");
}

function writeReviewStateDirect (dir: string, head: string, options: { base?: string; reason?: string }): void {
  const stateFile = path.join(dir, ".intent/review-state.json");
  const existing = existsSync(stateFile)
    ? JSON.parse(readFileSync(stateFile, "utf8")) as ReviewState
    : null;
  const baseCommit = options.base
    ? execFileSync("git", ["rev-parse", "--verify", `${options.base}^{commit}`], { cwd: dir, encoding: "utf8" }).trim()
    : existing?.baseline ?? head;
  const reason = options.reason ?? "fixture direct review record";
  const items: Record<string, ReviewRecord> = {
    ...(existing?.items ?? {}),
  };

  const setItem = (id: string, snapshot: ReviewSnapshot): void => {
    items[id] = {
      fingerprint: reviewFingerprint(id, snapshot),
      snapshot,
      head,
      outcome: "no-change",
      reason,
      evidence: [`fixture direct review record at ${head}`],
    };
  };

  // 与 intent createReview 对齐：根 skill + planning 的固定快照
  setItem("skill:skills/kit/SKILL.md", {
    "package.json": hashFile(dir, "package.json"),
    "skills/kit/SKILL.md": hashFile(dir, "skills/kit/SKILL.md"),
  });
  setItem("planning:_artifacts", {
    "_artifacts/domain_map.yaml": hashFile(dir, "_artifacts/domain_map.yaml"),
    "_artifacts/skill_spec.md": hashFile(dir, "_artifacts/skill_spec.md"),
    "_artifacts/skill_tree.yaml": hashFile(dir, "_artifacts/skill_tree.yaml"),
    "package.json": hashFile(dir, "package.json"),
    "skills/kit/SKILL.md": hashFile(dir, "skills/kit/SKILL.md"),
  });

  const changed = execFileSync("git", ["diff", "--name-only", "-z", baseCommit], {
    cwd: dir,
    encoding: "utf8",
  }).split("\0").filter(Boolean);
  const untracked = execFileSync("git", ["ls-files", "--others", "--exclude-standard", "-z"], {
    cwd: dir,
    encoding: "utf8",
  }).split("\0").filter(Boolean);
  for (const rel of new Set([
    ...changed,
    ...untracked,
  ])) {
    if (isIgnoredSourcePath(rel)) {
      continue;
    }
    setItem(`source:${rel}`, {
      [rel]: hashFile(dir, rel),
    });
  }

  const state: ReviewState = {
    schemaVersion: 1,
    baseline: existing?.baseline ?? baseCommit,
    items,
  };
  mkdirSync(path.dirname(stateFile), { recursive: true });
  writeFileSync(stateFile, `${JSON.stringify(state, null, 2)}\n`);
}

/** 以当前工作树为对象记录待审项（直接写合法 review-state，等价 intent review --unchanged）；返回更新条数。 */
export function recordReview (fx: Fixture, options: { base?: string; reason?: string } = {}): number {
  const before = existsSync(path.join(fx.dir, ".intent/review-state.json"))
    ? (JSON.parse(readFileSync(path.join(fx.dir, ".intent/review-state.json"), "utf8")) as ReviewState).items
    : {};
  writeReviewStateDirect(fx.dir, fx.head(), options);
  const after = (JSON.parse(readFileSync(path.join(fx.dir, ".intent/review-state.json"), "utf8")) as ReviewState).items;

  return Object.keys(after).filter((id) => JSON.stringify(before[id]) !== JSON.stringify(after[id])).length;
}


export function pendingCount (fx: Fixture, options: { base?: string } = {}): number {
  const result = runIntent(fx, [
    "maintainer",
    "review",
    "--json",
    ...(options.base
      ? ["--base", options.base]
      : []),
  ]);
  if (result.status !== 0) {
    throw new Error(`intent review failed: ${result.stderr || result.stdout}`);
  }

  return (JSON.parse(result.stdout) as { items: unknown[] }).items.length;
}

/** 在 fixture 仓库内运行 scripts/*.ts CLI（通过 node 直跑 TS）。env 覆盖大小写不敏感合并。 */
export function runScript (
  fx: Fixture,
  script: string,
  args: string[] = [],
  env: Record<string, string | undefined> = {},
): { status: number; stdout: string; stderr: string } {
  const merged: Record<string, string | undefined> = { ...process.env };
  for (const [key, value] of Object.entries(env)) {
    for (const existing of Object.keys(merged)) {
      if (existing.toLowerCase() === key.toLowerCase()) {
        delete merged[existing];
      }
    }
    merged[key] = value;
  }
  const result = spawnSync(process.execPath, [
    path.join(SCRIPT_DIR, script),
    ...args,
  ], {
    cwd: fx.dir,
    encoding: "utf8",
    env: merged,
  });

  return {
    status: result.status ?? 1,
    stdout: result.stdout ?? "",
    stderr: result.stderr ?? "",
  };
}

export interface TransportCall {
  kind: "request" | "graphql";
  method?: string;
  url?: string;
  body?: unknown;
  query?: string;
  variables?: Record<string, unknown>;
}

export interface MockGraphqlResult {
  errors?: { message: string }[];
  data?: unknown;
}

export interface MockTransport extends GithubTransport {
  calls: TransportCall[];
  openPrs: {
    number: number;
    html_url: string;
    title: string;
    body: string;
    head: { sha: string };
    headBranch: string;
    base: string;
    node_id?: string;
    auto_merge?: { merge_method: string } | null;
  }[];
  autoMergeErrors?: string[];
  /** 模拟 DELETE 远端分支返回指定 HTTP 状态（如 404 表示分支不存在；500 表示删除失败）。 */
  deleteBranchStatus?: number;
  /** 测试注入 GraphQL 行为（如模拟 already enabled 竞态同时改写 REST 状态）；返回 undefined 走默认成功路径。 */
  onGraphqlCall?: (
    transport: MockTransport,
    query: string,
    variables: Record<string, unknown>,
  ) => MockGraphqlResult | undefined;
  updatedBodies: string[];
  createdPrs: number;
  closedPrs: number[];
  deletedBranches: string[];
}

/**
 * 内存 Mock GitHub transport（不访问网络）：支持 pulls 列表查询（按 head/base 过滤）、
 * 创建/更新 PR、关闭 PR、删除分支、auto-merge 详情与 enablePullRequestAutoMerge 变更。
 * 注意：REST `auto_merge.merge_method` 使用真实 API 的小写枚举 `merge | squash | rebase`；
 * GraphQL 成功响应的 `mergeMethod` 为大写枚举 `MERGE`。
 */
export function createMockTransport (options: {
  openPr?: Partial<MockTransport["openPrs"][number]>;
  onGraphqlCall?: MockTransport["onGraphqlCall"];
  deleteBranchStatus?: number;
} = {}): MockTransport {
  const state: MockTransport = {
    calls: [],
    openPrs: [],
    updatedBodies: [],
    createdPrs: 0,
    closedPrs: [],
    deletedBranches: [],
    ...(options.onGraphqlCall
      ? { onGraphqlCall: options.onGraphqlCall }
      : {}),
    ...(options.deleteBranchStatus !== undefined
      ? { deleteBranchStatus: options.deleteBranchStatus }
      : {}),
    async request<T> (method: string, url: string, body?: unknown): Promise<T> {
      state.calls.push({ kind: "request", method, url, body });
      const urlObj = new URL(`https://api.github.com${url}`);
      const pathname = urlObj.pathname;
      if (method === "GET" && /\/pulls$/.test(pathname)) {
        const headParam = urlObj.searchParams.get("head") ?? "";
        const headBranch = headParam.includes(":")
          ? headParam.slice(headParam.lastIndexOf(":") + 1)
          : headParam;
        const baseParam = urlObj.searchParams.get("base") ?? "";
        const matched = state.openPrs.filter((entry) => (headBranch === "" || entry.headBranch === headBranch)
          && (baseParam === "" || entry.base === baseParam));

        return matched as unknown as T;
      }
      if (method === "POST" && /\/pulls$/.test(pathname)) {
        state.createdPrs += 1;
        const input = body as { title: string; body: string; head: string; base: string };
        const pr = {
          number: 100 + state.createdPrs,
          html_url: `https://github.com/pawover/kit-fixture/pull/${100 + state.createdPrs}`,
          title: input.title,
          body: input.body,
          head: {
            sha: "0".repeat(40),
          },
          headBranch: input.head,
          base: input.base,
          node_id: `PR_node_${100 + state.createdPrs}`,
          auto_merge: null as { merge_method: string } | null,
        };
        state.openPrs.push(pr);

        return pr as unknown as T;
      }
      const prMatch = /\/pulls\/(\d+)$/.exec(pathname);
      if (prMatch && method === "PATCH") {
        const number = Number(prMatch[1]);
        const pr = state.openPrs.find((entry) => entry.number === number);
        const patch = body as { title?: string; body?: string; state?: string };
        if (pr) {
          if (patch.title !== undefined) {
            pr.title = patch.title;
          }
          if (patch.body !== undefined) {
            pr.body = patch.body;
            state.updatedBodies.push(patch.body);
          }
          if (patch.state === "closed") {
            state.closedPrs.push(number);
            state.openPrs = state.openPrs.filter((entry) => entry.number !== number);
          }
        }

        return pr as unknown as T;
      }
      if (prMatch && method === "GET") {
        const number = Number(prMatch[1]);
        const pr = state.openPrs.find((entry) => entry.number === number);
        if (!pr) {
          throw new Error(`GitHub API GET ${url} -> 404: not found`);
        }

        return pr as unknown as T;
      }
      const deleteMatch = /\/git\/refs\/heads\/(.+)$/.exec(pathname);
      if (deleteMatch && method === "DELETE") {
        const branch = decodeURIComponent(deleteMatch[1] ?? "");
        if (state.deleteBranchStatus !== undefined && state.deleteBranchStatus !== 204) {
          throw new Error(`GitHub API DELETE ${url} -> ${state.deleteBranchStatus}: simulated delete failure`);
        }
        state.deletedBranches.push(branch);

        return null as T;
      }
      throw new Error(`MockTransport 未处理 ${method} ${url}`);
    },
    async graphql<T> (query: string, variables: Record<string, unknown>): Promise<T> {
      state.calls.push({ kind: "graphql", query, variables });
      const custom = state.onGraphqlCall?.(state, query, variables);
      if (custom !== undefined) {
        return custom as T;
      }
      if (state.autoMergeErrors && state.autoMergeErrors.length > 0) {
        return {
          errors: state.autoMergeErrors.map((message) => ({ message })),
        } as T;
      }
      const pr = state.openPrs.find((entry) => entry.node_id === variables["pullRequestId"]);
      if (!pr) {
        return {
          errors: [
            { message: "Could not resolve to a PullRequest" },
          ],
        } as T;
      }
      // REST auto_merge.merge_method 为小写 `merge`（真实 GitHub API 枚举）
      pr.auto_merge = { merge_method: "merge" };

      return {
        data: {
          enablePullRequestAutoMerge: {
            pullRequest: {
              autoMergeRequest: { mergeMethod: "MERGE" },
            },
          },
        },
      } as T;
    },
  };

  if (options.openPr) {
    const base = {
      number: 42,
      html_url: "https://github.com/pawover/kit-fixture/pull/42",
      title: "chore: Release merge from feature 1.8.0",
      body: "",
      head: {
        sha: "0".repeat(40),
      },
      headBranch: "release-main",
      base: "main",
      node_id: "PR_node_42",
      auto_merge: null as { merge_method: string } | null,
      ...options.openPr,
    };
    state.openPrs.push(base);
  }

  return state;
}