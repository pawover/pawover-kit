import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { oxlintRulesCatalog } from "../../../packages/oxlint-rules/src/catalog.ts";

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
