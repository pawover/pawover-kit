/**
 * 补全 `core.*.ts` 的三标签 JSDoc
 *
 * 手动运行：`node packages/oxlint-rules/scripts/scaffold-core.mts`
 *
 * 读取 `descriptions.mts` 产出的英文描述缓存与人工中文映射（默认同目录 `zh.json`；缓存目录可用
 * `OXLINT_DESCRIPTIONS_CACHE_DIR` 覆盖），
 * 为每条规则补齐 `@desc` / `@descEN` / `@see`；`@see` 取自 `catalog.docsUrl` 并去掉 `.html`。
 * 已有中文不重写，规则值不改动，仅在手动调用时写 src；`--check` 只报告未补齐项并以非零码退出。
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { OXLINT_VERSION, oxlintRulesCatalog } from "../src/catalog.ts";

interface DescriptionCache {
  version: string;
  rules: Record<string, { en: string; needsManual: boolean }>;
}

interface TranslationCache {
  version: string;
  rules: Record<string, string>;
}

interface CoreFile {
  file: string;
  group: string;
}

interface DocTags {
  desc: string;
  descEN: string;
  see: string;
}

interface Summary {
  filled: number;
  kept: number;
  normalized: number;
  missing: string[];
  changedFiles: string[];
}

interface ScaffoldContext {
  docsByKey: Map<string, string>;
  descriptions: DescriptionCache;
  translations: TranslationCache | null;
  summary: Summary;
}

const CORE_FILES: CoreFile[] = [
  { file: "core.javascript.ts", group: "javascript" },
  { file: "core.typescript.ts", group: "typescript" },
  { file: "core.imports.ts", group: "import" },
  { file: "core.react.ts", group: "react" },
  { file: "core.vue.ts", group: "vue" },
  { file: "core.jest.ts", group: "jest" },
  { file: "core.vitest.ts", group: "vitest" },
  { file: "core.unicorn.ts", group: "unicorn" },
  { file: "core.jsxA11y.ts", group: "jsx-a11y" },
  { file: "core.jsdoc.ts", group: "jsdoc" },
  { file: "core.nextjs.ts", group: "nextjs" },
  { file: "core.node.ts", group: "node" },
  { file: "core.promise.ts", group: "promise" },
  { file: "core.reactPerf.ts", group: "react-perf" },
];

const KEY_LINE = /^(\s*)"([^"]+)":/;
const TAG_LINE = /^\s*\* ?@(desc|descEN|see) (.*)$/;

const scriptDir = import.meta.dirname;
const srcDir = resolve(scriptDir, "../src");
const cacheDir = process.env["OXLINT_DESCRIPTIONS_CACHE_DIR"]
  || resolve(scriptDir, "../../../node_modules/.cache/oxlint-descriptions");

if (import.meta.main) {
  main();
}

function main (): void {
  const args = parseArgs(process.argv.slice(2));
  const descriptions = readJson<DescriptionCache>(resolve(cacheDir, `${OXLINT_VERSION}.json`), "英文描述缓存");
  const translations = args.translations
    ? readJson<TranslationCache>(args.translations, "中文映射")
    : readOptionalJson<TranslationCache>(resolve(cacheDir, "zh.json"));

  if (descriptions.version !== OXLINT_VERSION) {
    throw new Error(`描述缓存版本 ${descriptions.version} 与 catalog 版本 ${OXLINT_VERSION} 不一致`);
  }
  if (translations !== null && translations.version !== OXLINT_VERSION) {
    throw new Error(`中文映射版本 ${translations.version} 与 catalog 版本 ${OXLINT_VERSION} 不一致`);
  }

  const docsByKey = new Map(
    oxlintRulesCatalog.map(entry => [`${entry.group}:${entry.id}`, entry.docsUrl.replace(/\.html$/, "")]),
  );

  const summary: Summary = {
    filled: 0,
    kept: 0,
    normalized: 0,
    missing: [],
    changedFiles: [],
  };
  const context: ScaffoldContext = { docsByKey, descriptions, translations, summary };

  for (const core of CORE_FILES) {
    const path = resolve(srcDir, core.file);
    const source = readFileSync(path, "utf8");
    const output = scaffold(source, core, context);
    if (output !== source) {
      summary.changedFiles.push(core.file);
      if (!args.check) {
        writeFileSync(path, output, "utf8");
      }
    }
  }

  console.log(`FILLED=${summary.filled}`);
  console.log(`KEPT=${summary.kept}`);
  console.log(`SEE_NORMALIZED=${summary.normalized}`);
  console.log(`MISSING=${summary.missing.length}`);
  for (const item of summary.missing) {
    console.log(`  ${item}`);
  }
  console.log(`CHANGED_FILES=${summary.changedFiles.length}${summary.changedFiles.length === 0 ? "" : ` (${summary.changedFiles.join(", ")})`}`);

  if (args.check && (summary.missing.length > 0 || summary.changedFiles.length > 0)) {
    process.exitCode = 1;
  }
}

function scaffold (source: string, core: CoreFile, context: ScaffoldContext): string {
  const lines = source.split("\n");
  const output: string[] = [];
  let index = 0;

  while (index < lines.length) {
    const line = lines[index] ?? "";
    const key = KEY_LINE.exec(line);
    if (!key) {
      output.push(line);
      index++;
      continue;
    }

    const indent = key[1] ?? "  ";
    const id = key[2] ?? "";
    const keyLabel = `${core.file}:${id}`;
    const docsUrl = context.docsByKey.get(`${core.group}:${id}`);
    if (!docsUrl) {
      throw new Error(`${keyLabel} 在 catalog 中缺少 docsUrl`);
    }

    const block = /^\s*\*\/$/.test(output.at(-1) ?? "") ? takeBlock(output, keyLabel) : null;
    const current = block === null ? null : block.tags;
    if (current !== null && current.see !== docsUrl) {
      context.summary.normalized++;
    }
    const next: DocTags = {
      desc: resolveDesc(current?.desc, id, keyLabel, context),
      descEN: resolveDescEN(current?.descEN, context.descriptions.rules[id]?.en, keyLabel, context.summary),
      see: docsUrl,
    };
    const rendered = renderTags(indent, next);

    if (block !== null) {
      output.splice(output.length - block.length, block.length);
    }
    output.push(...rendered, line);
    index++;
  }

  return output.join("\n");
}

function takeBlock (pending: string[], keyLabel: string): { tags: DocTags; length: number } {
  let openIndex = pending.length - 1;
  while (openIndex >= 0 && !/^\s*\/\*\*$/.test(pending[openIndex] ?? "")) {
    if (!/^\s*\*/.test(pending[openIndex] ?? "")) {
      break;
    }
    openIndex--;
  }
  if (openIndex < 0 || !/^\s*\/\*\*$/.test(pending[openIndex] ?? "")) {
    throw new Error(`${keyLabel} 上方的 JSDoc 块结构不完整`);
  }

  const tags = { desc: "", descEN: "", see: "" };
  for (const inner of pending.slice(openIndex + 1)) {
    if (/^\s*\*\/$/.test(inner)) {
      continue;
    }
    const match = TAG_LINE.exec(inner);
    if (match === null) {
      continue;
    }
    const [, tag, value] = match;
    if (tag === "desc") {
      tags.desc = value ?? "";
    } else if (tag === "descEN") {
      tags.descEN = value ?? "";
    } else if (tag === "see") {
      tags.see = value ?? "";
    }
  }

  if (tags.see !== "" && !tags.see.startsWith("https://")) {
    throw new Error(`${keyLabel} 的 @see 不是 URL：${tags.see}`);
  }

  return { tags, length: pending.length - openIndex };
}

function resolveDesc (current: string | undefined, id: string, keyLabel: string, context: ScaffoldContext): string {
  if (current !== undefined && current.trim() !== "" && !current.includes("TODO")) {
    context.summary.kept++;
    return current;
  }
  const translated = context.translations?.rules[id]?.trim();
  if (translated !== undefined && translated !== "") {
    context.summary.filled++;
    return translated;
  }
  context.summary.missing.push(`${keyLabel} 缺少中文 @desc`);
  return "TODO";
}

function resolveDescEN (current: string | undefined, fetched: string | undefined, keyLabel: string, summary: Summary): string {
  if (current !== undefined && current.trim() !== "" && !current.includes("TODO")) {
    return current;
  }
  const english = fetched?.replace(/\s+/g, " ").trim();
  if (english !== undefined && english !== "") {
    return english;
  }
  summary.missing.push(`${keyLabel} 缺少英文 @descEN`);
  return "TODO";
}

function renderTags (indent: string, tags: DocTags): string[] {
  return [
    `${indent}/**`,
    `${indent} * @desc ${tags.desc}`,
    `${indent} * @descEN ${tags.descEN}`,
    `${indent} * @see ${tags.see}`,
    `${indent} */`,
  ];
}

function readJson<T> (path: string, label: string): T {
  if (!existsSync(path)) {
    throw new Error(`缺少${label}：${path}；先运行 descriptions.mts 或提供 --translations`);
  }
  return JSON.parse(readFileSync(path, "utf8")) as T;
}

function readOptionalJson<T> (path: string): T | null {
  return existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) as T : null;
}

function parseArgs (argv: string[]): { check: boolean; translations?: string } {
  const parsed: { check: boolean; translations?: string } = { check: false };
  for (const arg of argv) {
    if (arg === "--check") {
      parsed.check = true;
      continue;
    }
    const match = /^--translations=(.+)$/.exec(arg);
    if (match?.[1] !== undefined) {
      parsed.translations = match[1];
      continue;
    }
    throw new Error(`未知参数：${arg}`);
  }
  return parsed;
}
