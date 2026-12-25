import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { DEFAULT_STABLE_VERSIONS, createFixture, runScript } from "./fixture.ts";
import type { Fixture } from "./fixture.ts";
import { loadFreshBaselineSnapshot, readBaselineSnapshot } from "../../../scripts/bumpRoot.ts";

vi.setConfig({ testTimeout: 120_000, hookTimeout: 120_000 });

function setVersion (fx: Fixture, file: string, version: string): void {
  const pkg = fx.readJson<{ name: string; version: string }>(file);
  pkg.version = version;
  fx.write(file, `${JSON.stringify(pkg, null, 2)}\n`);
}

function versionOf (fx: Fixture, file: string): string {
  return fx.readJson<{ version: string }>(file).version;
}

describe("alignBaseline CLI (integration)", () => {
  it("aligns stale package versions to local main fallback, removes pre archive and writes a fresh snapshot", () => {
    const fx = createFixture();
    try {
      fx.git("checkout", "-b", "feature");
      setVersion(fx, "package.json", "1.7.0-alpha.9");
      setVersion(fx, "packages/eslint-rules/package.json", "0.3.0-alpha.10");
      setVersion(fx, "packages/utils/package.json", "1.3.0-alpha.4");
      setVersion(fx, "packages/oxlint-rules/package.json", "0.1.0-alpha.5");
      fx.write(".changeset/pre/old.md", "---\n\"@pawover/kit-utils\": patch\n---\n\nold\n");
      fx.commit("chore: stale alpha versions");

      // 不传 --base 且无 origin/main 引用 → 回退本地 main
      const result = runScript(fx, "alignBaseline.ts");
      expect(result.status).toBe(0);
      expect(result.stdout).toContain("稳定版基线对齐完成");
      expect(result.stdout).toContain("已移除 .changeset/pre/");

      for (const [file, version] of Object.entries(DEFAULT_STABLE_VERSIONS)) {
        expect(versionOf(fx, file)).toBe(version);
      }
      expect(existsSync(path.join(fx.dir, ".changeset/pre"))).toBe(false);

      const snapshot = readBaselineSnapshot(path.join(fx.dir, ".cache/align-baseline.json"));
      expect(snapshot?.base).toBe(fx.git("rev-parse", "main"));
      expect(snapshot?.head).toBe(fx.head());
      expect(snapshot?.versions["package.json"]).toBe("1.8.0");
      expect(snapshot?.versions["packages/utils/package.json"]).toBe("1.3.0");
    } finally {
      fx.cleanup();
    }
  });

  it("keeps mid-cycle versions that are ahead of main while aligning only lagging packages", () => {
    const fx = createFixture();
    try {
      fx.git("checkout", "-b", "feature");
      setVersion(fx, "package.json", "1.9.0-alpha.2");
      setVersion(fx, "packages/hooks/package.json", "0.4.0-alpha.2");
      setVersion(fx, "packages/utils/package.json", "1.3.0-alpha.4");
      fx.commit("chore: mid-cycle alpha versions");

      const result = runScript(fx, "alignBaseline.ts", ["--base", "main"]);
      expect(result.status).toBe(0);
      expect(result.stderr).toContain("高于 main");
      expect(versionOf(fx, "package.json")).toBe("1.9.0-alpha.2");
      expect(versionOf(fx, "packages/hooks/package.json")).toBe("0.4.0-alpha.2");
      expect(versionOf(fx, "packages/utils/package.json")).toBe("1.3.0");
    } finally {
      fx.cleanup();
    }
  });

  it("fails when neither origin/main nor a local main baseline can be resolved", () => {
    const fx = createFixture();
    try {
      fx.git("branch", "-m", "main", "trunk");
      fx.git("checkout", "-b", "feature");

      const result = runScript(fx, "alignBaseline.ts");
      expect(result.status).toBe(1);
      expect(result.stderr).toContain("无法解析稳定版基线 origin/main");
    } finally {
      fx.cleanup();
    }
  });
});

describe("bumpRoot with alignBaseline snapshot (integration)", () => {
  it("uses the aligned snapshot to compute a patch bump and updates the root version", () => {
    const fx = createFixture();
    try {
      fx.git("checkout", "-b", "feature");
      setVersion(fx, "package.json", "1.7.0-alpha.9");
      setVersion(fx, "packages/utils/package.json", "1.3.0-alpha.4");
      fx.commit("chore: stale versions");

      const aligned = runScript(fx, "alignBaseline.ts", ["--base", "main"]);
      expect(aligned.status).toBe(0);
      expect(versionOf(fx, "package.json")).toBe("1.8.0");
      expect(versionOf(fx, "packages/utils/package.json")).toBe("1.3.0");

      // 模拟 changeset version 仅 bump utils（root 尚未由 bumpRoot 改写）
      setVersion(fx, "packages/utils/package.json", "1.3.1-alpha.0");
      const bumped = runScript(fx, "bumpRoot.ts");
      expect(bumped.status).toBe(0);
      expect(versionOf(fx, "package.json")).toBe("1.8.1-alpha.0");
      expect(bumped.stdout).toContain("1.8.0 -> 1.8.1-alpha.0");
      expect(bumped.stdout).toContain("patch");
      expect(bumped.stderr).not.toContain("忽略无效/过期快照");
    } finally {
      fx.cleanup();
    }
  });

  it("ignores a stale snapshot whose head does not match current HEAD", () => {
    const fx = createFixture();
    try {
      fx.git("checkout", "-b", "feature");
      setVersion(fx, "packages/utils/package.json", "1.3.0-alpha.4");
      fx.commit("chore: stale utils");
      const aligned = runScript(fx, "alignBaseline.ts", ["--base", "main"]);
      expect(aligned.status).toBe(0);

      // 对齐结果提交后 HEAD 变化 → 快照过期
      fx.commit("chore: commit aligned versions");
      const previous = process.cwd();
      process.chdir(fx.dir);
      try {
        expect(readBaselineSnapshot()).not.toBeNull();
        expect(loadFreshBaselineSnapshot()).toBeNull();
      } finally {
        process.chdir(previous);
      }

      setVersion(fx, "packages/utils/package.json", "1.3.1-alpha.0");
      const bumped = runScript(fx, "bumpRoot.ts");
      expect(bumped.status).toBe(0);
      expect(bumped.stderr).toContain("忽略无效/过期快照");
      expect(versionOf(fx, "package.json")).toBe("1.8.1-alpha.0");
    } finally {
      fx.cleanup();
    }
  });
});
