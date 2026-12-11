/**
 * 抓取 oxlint 规则的英文描述
 *
 * 手动运行：`node packages/oxlint-rules/scripts/descriptions.mts`
 *
 * 先取官方文档 `docsUrl` 页面 “What it does” 段的首个段落；页面缺失、锚点缺失或文本不像句子时，
 * 回退 `oxlint_v1.96.0` tag 的 Rust 源码 `declare_oxc_lint!` 文档注释。结果按 `oxlint 版本 + 规则 id`
 * 缓存在根 `node_modules/.cache/oxlint-descriptions/`（可用 `OXLINT_DESCRIPTIONS_CACHE_DIR` 覆盖），不进入版本库；
 * 抓取失败与需人工补的规则在结束时列出。
 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { OXLINT_VERSION, oxlintRulesCatalog } from "../src/catalog.ts";

type DescriptionSource = "docs" | "rust";

type DescriptionBody = Omit<DescriptionEntry, "url">;

interface DescriptionEntry {
  url: string;
  en: string;
  source: DescriptionSource | null;
  needsManual: boolean;
  reason?: string;
  note?: string;
}

interface DescriptionCache {
  version: string;
  rules: Record<string, DescriptionEntry>;
}

const scriptDir = import.meta.dirname;
const cacheDir = process.env["OXLINT_DESCRIPTIONS_CACHE_DIR"]
  || resolve(scriptDir, "../../../node_modules/.cache/oxlint-descriptions");
const cachePath = resolve(cacheDir, `${OXLINT_VERSION}.json`);
const rustTag = `oxlint_v${OXLINT_VERSION}`;
const rustBase = `https://raw.githubusercontent.com/oxc-project/oxc/${rustTag}/crates/oxc_linter/src/rules`;

if (import.meta.main) {
  await main();
}

async function main (): Promise<void> {
  const args = parseArgs(process.argv.slice(2));
  const concurrency = args.concurrency ?? 8;

  const uniqueRules = new Map<string, { docsUrl: string; scope: string; name: string }>();
  for (const entry of oxlintRulesCatalog) {
    if (!uniqueRules.has(entry.id)) {
      uniqueRules.set(entry.id, { docsUrl: entry.docsUrl, scope: entry.scope, name: entry.name });
    }
  }

  const existing = readCache();
  const rules: Record<string, DescriptionEntry> = args.force ? {} : { ...existing.rules };
  const pending = [...uniqueRules.entries()].filter(([id, rule]) => !isSettled(rules[id], rule.docsUrl));

  const results = await mapLimit(pending, concurrency, async ([id, rule]) => {
    const docs = await describeFromDocs(rule.docsUrl);
    if (docs.entry) {
      return [id, { ...docs.entry, url: rule.docsUrl }] as const;
    }
    const rustEntry = await describeFromRust(rule.scope, rule.name);
    if (rustEntry) {
      return [id, { ...rustEntry, url: rule.docsUrl, note: `docs ${docs.issue}` }] as const;
    }
    return [id, {
      url: rule.docsUrl,
      en: "",
      source: null,
      needsManual: true,
      reason: `docs ${docs.issue}，Rust 源码未取到可用描述`,
    } satisfies DescriptionEntry] as const;
  });

  for (const [id, entry] of results) {
    rules[id] = entry;
  }

  const cache: DescriptionCache = { version: OXLINT_VERSION, rules: sortRecord(rules) };
  mkdirSync(cacheDir, { recursive: true });
  writeFileSync(cachePath, `${JSON.stringify(cache, null, 2)}\n`, "utf8");
  report(cache, uniqueRules.size);
}

async function describeFromDocs (docsUrl: string): Promise<{ entry: DescriptionBody | null; issue: string }> {
  const html = await fetchText(docsUrl);
  if (html === null) {
    return { entry: null, issue: "页面抓取失败" };
  }
  const description = extractDescription(html);
  if (description === null) {
    return { entry: null, issue: "缺少 What it does 段落" };
  }
  const issue = qualityIssue(description);
  if (issue !== null) {
    return { entry: null, issue };
  }
  return { entry: { en: description, source: "docs", needsManual: false }, issue: "" };
}

async function describeFromRust (scope: string, name: string): Promise<DescriptionBody | null> {
  const snake = name.replaceAll("-", "_");
  for (const candidate of [`${snake}.rs`, `${snake}/mod.rs`]) {
    const source = await fetchText(`${rustBase}/${scope}/${candidate}`);
    if (source === null) {
      continue;
    }
    const description = extractRustDescription(source);
    if (description === null) {
      continue;
    }
    const issue = qualityIssue(description);
    return {
      en: description,
      source: "rust",
      needsManual: issue !== null,
      ...(issue === null ? {} : { reason: `Rust 注释${issue}` }),
    };
  }
  return null;
}

function extractDescription (html: string): string | null {
  const anchor = html.indexOf('<h3 id="what-it-does"');
  if (anchor === -1) {
    return null;
  }
  const section = html.slice(anchor);
  const boundary = section.slice(1).search(/<h[23][\s>]/);
  const body = boundary === -1 ? section : section.slice(0, boundary + 1);
  const paragraph = /<p(?:\s[^>]*)?>([\s\S]*?)<\/p>/.exec(body);
  return paragraph === null ? null : toText(paragraph[1] ?? "");
}

function extractRustDescription (source: string): string | null {
  const marker = "### What it does";
  const at = source.indexOf(marker);
  if (at === -1) {
    return null;
  }
  const lines: string[] = [];
  for (const raw of source.slice(at).split("\n").slice(1)) {
    const trimmed = raw.trimStart();
    if (!trimmed.startsWith("///")) {
      break;
    }
    const content = trimmed.slice(3).trim();
    if (content.startsWith("#")) {
      break;
    }
    if (content === "") {
      if (lines.length > 0) {
        break;
      }
      continue;
    }
    if (/^https?:\/\/\S+$/.test(content)) {
      continue;
    }
    lines.push(content);
  }
  return lines.length === 0 ? null : lines.join(" ");
}

function toText (html: string): string {
  return decodeEntities(
    html
      .replace(/<!--[\s\S]*?-->/g, "")
      .replace(/<br\s*\/?>/gi, " ")
      .replace(/<[^>]*>/g, ""),
  )
    .replace(/\s+/g, " ")
    .trim();
}

function decodeEntities (text: string): string {
  return text
    .replaceAll("&quot;", "\"")
    .replaceAll("&#39;", "'")
    .replaceAll("&apos;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&nbsp;", " ")
    .replaceAll("&mdash;", "—")
    .replaceAll("&ndash;", "–")
    .replaceAll("&hellip;", "…")
    .replace(/&#(\d+);/g, (_, code: string) => String.fromCodePoint(Number(code)))
    .replace(/&#x([\da-f]+);/gi, (_, code: string) => String.fromCodePoint(Number.parseInt(code, 16)))
    .replaceAll("&amp;", "&");
}

function qualityIssue (text: string): string | null {
  if (text === "") {
    return "为空";
  }
  if (/^https?:\/\/\S+$/.test(text)) {
    return "是纯 URL";
  }
  const words = text.split(" ").filter(word => /[A-Za-z]{2,}/.test(word));
  if (words.length < 3) {
    return "不像完整句子";
  }
  return null;
}

async function fetchText (url: string): Promise<string | null> {
  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await fetch(url, { signal: AbortSignal.timeout(20_000) });
      if (response.ok) {
        return await response.text();
      }
      if (response.status < 500) {
        return null;
      }
    } catch {
      // 网络错误与超时按同一路径重试一次。
    }
  }
  return null;
}

async function mapLimit<T, R> (
  items: readonly T[],
  limit: number,
  task: (item: T) => Promise<R>,
): Promise<R[]> {
  const results: R[] = Array.from({ length: items.length });
  let cursor = 0;
  const workers = Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (cursor < items.length) {
      const index = cursor++;
      const item = items[index];
      if (item === undefined) {
        continue;
      }
      results[index] = await task(item);
    }
  });
  await Promise.all(workers);
  return results;
}

function readCache (): DescriptionCache {
  try {
    return JSON.parse(readFileSync(cachePath, "utf8")) as DescriptionCache;
  } catch {
    return { version: OXLINT_VERSION, rules: {} };
  }
}

function isSettled (entry: DescriptionEntry | undefined, docsUrl: string): boolean {
  return entry !== undefined && entry.url === docsUrl && entry.en !== "" && !entry.needsManual;
}

function sortRecord (record: Record<string, DescriptionEntry>): Record<string, DescriptionEntry> {
  return Object.fromEntries(
    Object.entries(record).sort(([left], [right]) => (left < right ? -1 : left > right ? 1 : 0)),
  );
}

function parseArgs (argv: string[]): { force: boolean; concurrency?: number } {
  const parsed: { force: boolean; concurrency?: number } = { force: false };
  for (const arg of argv) {
    if (arg === "--force") {
      parsed.force = true;
      continue;
    }
    const match = /^--concurrency=(\d+)$/.exec(arg);
    if (match?.[1] !== undefined) {
      parsed.concurrency = Number(match[1]);
      continue;
    }
    throw new Error(`未知参数：${arg}`);
  }
  return parsed;
}

function report (cache: DescriptionCache, total: number): void {
  const bySource = { docs: 0, rust: 0, none: 0 };
  const manual: string[] = [];
  const fallback: string[] = [];
  for (const [id, entry] of Object.entries(cache.rules)) {
    bySource[entry.source ?? "none"]++;
    if (entry.source === "rust") {
      fallback.push(`${id}（${entry.note ?? "docs 不可用"}）`);
    }
    if (entry.needsManual) {
      manual.push(`${id}（${entry.reason ?? "未说明"}）`);
    }
  }
  console.log(`OXLINT_VERSION=${cache.version}`);
  console.log(`DESCRIBED=${Object.keys(cache.rules).length}/${total}`);
  console.log(`FROM_DOCS=${bySource.docs}`);
  console.log(`FROM_RUST=${bySource.rust}`);
  console.log(`MISSING=${bySource.none}`);
  console.log(`NEEDS_MANUAL=${manual.length}`);
  for (const item of manual) {
    console.log(`  ${item}`);
  }
  for (const item of fallback) {
    console.log(`  FALLBACK ${item}`);
  }
  console.log(`CACHE=${cachePath}`);
}
