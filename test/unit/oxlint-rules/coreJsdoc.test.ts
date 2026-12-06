import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { OXLINT_VERSION, oxlintRulesCatalog } from "../../../packages/oxlint-rules/src/catalog.ts";

interface CoreFile {
  file: string;
  group: string;
  rows: number;
}

interface ParsedEntry {
  file: string;
  group: string;
  id: string;
  tags: string[];
}

const CORE_FILES: CoreFile[] = [
  { file: "core.javascript.ts", group: "javascript", rows: 214 },
  { file: "core.typescript.ts", group: "typescript", rows: 121 },
  { file: "core.imports.ts", group: "import", rows: 33 },
  { file: "core.react.ts", group: "react", rows: 85 },
  { file: "core.vue.ts", group: "vue", rows: 51 },
  { file: "core.jest.ts", group: "jest", rows: 66 },
  { file: "core.vitest.ts", group: "vitest", rows: 79 },
  { file: "core.unicorn.ts", group: "unicorn", rows: 138 },
  { file: "core.jsxA11y.ts", group: "jsx-a11y", rows: 36 },
  { file: "core.jsdoc.ts", group: "jsdoc", rows: 24 },
  { file: "core.nextjs.ts", group: "nextjs", rows: 21 },
  { file: "core.node.ts", group: "node", rows: 11 },
  { file: "core.promise.ts", group: "promise", rows: 16 },
  { file: "core.reactPerf.ts", group: "react-perf", rows: 4 },
];

const DOCS_BY_KEY = new Map(
  oxlintRulesCatalog.map(entry => [`${entry.group}:${entry.id}`, entry.docsUrl.replace(/\.html$/, "")]),
);

const CJK = /\p{Script=Han}/u;
const KEY_LINE = /^\s+"([^"]+)":/;

describe("core 表 JSDoc", () => {
  const entries = CORE_FILES.flatMap(entry => parseCoreFile(entry));

  it("covers every key line of all 14 core tables", () => {
    expect(entries).toHaveLength(899);
    for (const core of CORE_FILES) {
      const actual = entries.filter(entry => entry.file === core.file);
      expect(actual, core.file).toHaveLength(core.rows);
    }
  });

  it("keeps three JSDoc tags adjacent to each key", () => {
    for (const entry of entries) {
      expect(entry.tags, label(entry)).toHaveLength(3);
      expect(entry.tags.map(tag => tag.split(" ")[0]), label(entry)).toEqual(["@desc", "@descEN", "@see"]);
    }
  });

  it("writes a Chinese @desc without TODO placeholder", () => {
    for (const entry of entries) {
      const desc = entry.tags[0]?.slice("@desc ".length) ?? "";
      expect(desc.trim(), label(entry)).not.toBe("");
      expect(desc, label(entry)).toMatch(CJK);
      expect(desc, label(entry)).not.toMatch(/TODO/);
    }
  });

  it("writes a non-empty English @descEN", () => {
    for (const entry of entries) {
      const descEN = entry.tags[1]?.slice("@descEN ".length) ?? "";
      expect(descEN.trim(), label(entry)).not.toBe("");
      expect(descEN, label(entry)).toMatch(/[A-Za-z]/);
      expect(descEN, label(entry)).not.toBe("TODO");
    }
  });

  it("ends each English @descEN without a colon", () => {
    for (const entry of entries) {
      const descEN = entry.tags[1]?.slice("@descEN ".length) ?? "";
      expect(descEN, label(entry)).not.toMatch(/[:：]$/);
    }
  });

  it("points @see at the catalog docsUrl without .html", () => {
    for (const entry of entries) {
      const expected = DOCS_BY_KEY.get(`${entry.group}:${entry.id}`);
      expect(expected, label(entry)).toBeDefined();
      expect(entry.tags[2], label(entry)).toBe(`@see ${expected}`);
    }
  });
});

function label (entry: ParsedEntry): string {
  return `${entry.file}:${entry.id}`;
}

describe("generator scripts", () => {
  const SCRIPT_DIR = "packages/oxlint-rules/scripts";
  const SCRIPTS = ["descriptions.mts", "scaffold-core.mts"];

  function scriptSource (file: string): string {
    return readFileSync(resolve(SCRIPT_DIR, file), "utf8");
  }

  it("guards the entry point behind import.meta.main", () => {
    for (const file of SCRIPTS) {
      expect(scriptSource(file), file).toContain("if (import.meta.main) {");
    }
  });

  it("keeps the catalog scope unwrapped by a no-op ternary", () => {
    expect(scriptSource("descriptions.mts")).not.toMatch(/scope === "jsx_a11y" \? "jsx_a11y"/);
  });

  it("imports both scripts without touching the network or the cache directory", async () => {
    mkdirSync(".cache", { recursive: true });
    const cacheDir = mkdtempSync(join(".cache", "oxlint-descriptions-"));
    const cachePath = join(cacheDir, `${OXLINT_VERSION}.json`);
    const coreFiles = CORE_FILES.map(core => resolve("packages/oxlint-rules/src", core.file));
    const before = coreFiles.map(file => readFileSync(file, "utf8"));
    const fetchMock = vi.fn(() => Promise.reject(new Error("network disabled")));
    vi.stubGlobal("fetch", fetchMock);
    vi.stubEnv("OXLINT_DESCRIPTIONS_CACHE_DIR", cacheDir);
    try {
      await import("../../../packages/oxlint-rules/scripts/descriptions.mts");
      await import("../../../packages/oxlint-rules/scripts/scaffold-core.mts");

      expect(fetchMock).not.toHaveBeenCalled();
      expect(existsSync(cachePath)).toBe(false);
      expect(coreFiles.map(file => readFileSync(file, "utf8"))).toEqual(before);
    } finally {
      vi.unstubAllGlobals();
      vi.unstubAllEnvs();
      rmSync(cacheDir, { force: true, recursive: true });
    }
  });
});

function parseCoreFile (core: CoreFile): ParsedEntry[] {
  const source = readFileSync(resolve("packages/oxlint-rules/src", core.file), "utf8");
  const lines = source.split("\n");
  const entries: ParsedEntry[] = [];

  for (const [index, line] of lines.entries()) {
    const key = KEY_LINE.exec(line);
    if (!key) {
      continue;
    }
    const closeIndex = index - 1;
    expect(lines[closeIndex]?.trim(), `${core.file}:${key[1]}`).toBe("*/");
    let openIndex = closeIndex - 1;
    while (openIndex >= 0 && lines[openIndex]?.trim() !== "/**") {
      openIndex--;
    }
    expect(openIndex, `${core.file}:${key[1]}`).toBeGreaterThanOrEqual(0);

    const tags = lines
      .slice(openIndex + 1, closeIndex)
      .map(inner => inner.replace(/^\s*\* ?/, "").trim())
      .filter(inner => inner !== "");

    entries.push({ file: core.file, group: core.group, id: key[1] ?? "", tags });
  }

  return entries;
}
