import { spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import type { PawoverOxlintCategory, PawoverOxlintRuleConfig, PawoverOxlintRuleMap } from "../src/config.ts";
import { importRules } from "../src/core.imports.ts";
import { javascriptRules } from "../src/core.javascript.ts";
import { jestRules } from "../src/core.jest.ts";
import { jsdocRules } from "../src/core.jsdoc.ts";
import { jsxA11yRules } from "../src/core.jsxA11y.ts";
import { nextjsRules } from "../src/core.nextjs.ts";
import { nodeRules } from "../src/core.node.ts";
import { promiseRules } from "../src/core.promise.ts";
import { reactRules } from "../src/core.react.ts";
import { reactPerfRules } from "../src/core.reactPerf.ts";
import { typescriptRules } from "../src/core.typescript.ts";
import { unicornRules } from "../src/core.unicorn.ts";
import { vitestRules } from "../src/core.vitest.ts";
import { vueRules } from "../src/core.vue.ts";

type CatalogGroup =
  | "javascript"
  | "typescript"
  | "import"
  | "vue"
  | "react"
  | "jest"
  | "vitest"
  | "unicorn"
  | "jsx-a11y"
  | "jsdoc"
  | "nextjs"
  | "node"
  | "promise"
  | "react-perf";

type EslintGroup = "javascript" | "typescript" | "import" | "vue" | "react";

interface RuleMetadata {
  scope: string;
  value: string;
  category: PawoverOxlintCategory;
  type_aware: boolean;
  default: boolean;
  docs_url: string;
  [field: string]: unknown;
}

interface EslintMapping {
  group: EslintGroup;
  rule: string;
  value: PawoverOxlintRuleConfig;
}

interface EslintTables {
  javascript: Record<string, unknown>;
  typescript: Record<string, unknown>;
  import: Record<string, unknown>;
  vue: Record<string, unknown>;
  react: Record<string, unknown>;
}

interface CatalogEntry {
  group: CatalogGroup;
  id: string;
  scope: string;
  plugin: string;
  name: string;
  category: PawoverOxlintCategory;
  typeAware: boolean;
  defaultEnabled: boolean;
  defaultLevel: "warn" | null;
  eslint: EslintMapping | null;
  deprecated: false;
  docsUrl: string;
}

/**
 * 升级差异比对所需的目录行
 *
 * 只保留与上游对比的字段，`catalog.ts` 的条目结构兼容。
 *
 * @example
 * ```ts
 * const row: CatalogRuleRow = {
 *   group: "javascript",
 *   id: "eslint/no-debugger",
 *   scope: "eslint",
 *   name: "no-debugger",
 *   category: "correctness",
 *   typeAware: false,
 *   defaultEnabled: true,
 *   docsUrl: "https://oxc.rs/docs/guide/usage/linter/rules/eslint/no-debugger.html",
 * };
 * ```
 */
export interface CatalogRuleRow {
  /** 目录中的组名 */
  group: string;
  /** 含插件前缀的规则 id */
  id: string;
  /** 上游插件 scope */
  scope: string;
  /** 去掉 scope 的规则名 */
  name: string;
  /** 上游类别 */
  category: PawoverOxlintCategory;
  /** 是否 type-aware */
  typeAware: boolean;
  /** 上游默认是否开启 */
  defaultEnabled: boolean;
  /** 上游文档地址 */
  docsUrl: string;
}

/**
 * 规则表中的规则引用
 *
 * `group` 接受目录组名或规则表组名，比对前统一为目录组名。
 *
 * @example
 * ```ts
 * const ref: CoreRuleRef = { group: "jsxA11y", id: "jsx-a11y/alt-text" };
 * ```
 */
export interface CoreRuleRef {
  /** 目录组名或规则表组名 */
  group: string;
  /** 含插件前缀的规则 id */
  id: string;
}

/**
 * 字段值变化
 *
 * @example
 * ```ts
 * const change: UpgradeFieldChange<string> = { key: "javascript:eslint/foo", from: "style", to: "perf" };
 * ```
 */
export interface UpgradeFieldChange<T> {
  /** 规则键，格式为 `group:id` */
  key: string;
  /** 快照中的值 */
  from: T;
  /** 上游最新值 */
  to: T;
}

/**
 * 升级差异
 *
 * 键格式为 `group:id`；`added` / `removed` 已排除按文档地址配对的改名项。
 *
 * @example
 * ```ts
 * const diff = diffUpgrade(oxlintRulesCatalog, snapshotRows, [{ group: "javascript", id: "eslint/no-debugger" }]);
 * ```
 */
export interface OxlintUpgradeDiff {
  /** 上游有、快照缺失的键 */
  added: string[];
  /** 快照有、上游缺失的键 */
  removed: string[];
  /** 文档地址相同但 id 变化的改名对 */
  renamed: Array<{ from: string; to: string }>;
  /** 类别变化 */
  categoryChanged: Array<UpgradeFieldChange<PawoverOxlintCategory>>;
  /** type-aware 变化 */
  typeAwareChanged: Array<UpgradeFieldChange<boolean>>;
  /** 默认开启状态变化 */
  defaultChanged: Array<UpgradeFieldChange<boolean>>;
  /** 上游有、规则表缺失的键 */
  coreMissing: string[];
  /** 规则表有、上游缺失的键 */
  coreExtra: string[];
}

const scriptDir = import.meta.dirname;
const outputPath = resolve(scriptDir, "../src/catalog.ts");
const command = "node packages/oxlint-rules/scripts/generate-catalog.mts";

const GROUP_ORDER: CatalogGroup[] = [
  "javascript",
  "typescript",
  "import",
  "vue",
  "react",
  "jest",
  "jsdoc",
  "jsx-a11y",
  "nextjs",
  "node",
  "promise",
  "react-perf",
  "unicorn",
  "vitest",
];

const GROUP_ALIASES: Readonly<Record<string, string>> = {
  jsxA11y: "jsx-a11y",
  reactPerf: "react-perf",
};

const SCOPE_GROUP: Record<string, CatalogGroup> = {
  eslint: "javascript",
  oxc: "javascript",
  typescript: "typescript",
  import: "import",
  vue: "vue",
  react: "react",
  jest: "jest",
  vitest: "vitest",
  unicorn: "unicorn",
  jsx_a11y: "jsx-a11y",
  jsdoc: "jsdoc",
  nextjs: "nextjs",
  node: "node",
  promise: "promise",
  react_perf: "react-perf",
};

const CORE_TABLES: Readonly<Record<CatalogGroup, PawoverOxlintRuleMap>> = {
  javascript: javascriptRules,
  typescript: typescriptRules,
  import: importRules,
  vue: vueRules,
  react: reactRules,
  jest: jestRules,
  vitest: vitestRules,
  unicorn: unicornRules,
  "jsx-a11y": jsxA11yRules,
  jsdoc: jsdocRules,
  nextjs: nextjsRules,
  node: nodeRules,
  promise: promiseRules,
  "react-perf": reactPerfRules,
};

const REACT_ESLINT_KEYS: Record<string, string> = {
  "react/no-children-prop": "react/jsx-no-children-prop",
  "react/void-use-memo": "react-hooks/void-use-memo",
};

/**
 * 比对已提交快照、实时上游与规则表的差异
 *
 * 改名按「同组 + 同文档地址」配对，配对成功的不再计入新增与删除。
 *
 * @param previous 已提交的目录行，通常来自 `catalog.ts`
 * @param upstream 实时上游生成的目录行
 * @param core 14 个规则表的规则引用
 * @returns 各类差异，全部按键排序
 *
 * @example
 * ```ts
 * const diff = diffUpgrade(previousRows, upstreamRows, [{ group: "jsxA11y", id: "jsx-a11y/alt-text" }]);
 * ```
 */
export function diffUpgrade (
  previous: readonly CatalogRuleRow[],
  upstream: readonly CatalogRuleRow[],
  core: readonly CoreRuleRef[],
): OxlintUpgradeDiff {
  const previousByKey = new Map(previous.map(row => [catalogKey(row), row]));
  const upstreamByKey = new Map(upstream.map(row => [catalogKey(row), row]));

  const removed = [...previousByKey.keys()].filter(key => !upstreamByKey.has(key)).sort();
  const added = [...upstreamByKey.keys()].filter(key => !previousByKey.has(key)).sort();

  const renamed: Array<{ from: string; to: string }> = [];
  const matchedAdded = new Set<string>();
  const matchedRemoved = new Set<string>();

  for (const removedKey of removed) {
    const before = previousByKey.get(removedKey);
    if (before === undefined) {
      continue;
    }
    const match = added.find((key) => {
      if (matchedAdded.has(key)) {
        return false;
      }
      const after = upstreamByKey.get(key);
      return after !== undefined
        && normalizeGroup(after.group) === normalizeGroup(before.group)
        && after.docsUrl === before.docsUrl;
    });
    if (match === undefined) {
      continue;
    }

    renamed.push({ from: removedKey, to: match });
    matchedAdded.add(match);
    matchedRemoved.add(removedKey);
  }

  const categoryChanged: Array<UpgradeFieldChange<PawoverOxlintCategory>> = [];
  const typeAwareChanged: Array<UpgradeFieldChange<boolean>> = [];
  const defaultChanged: Array<UpgradeFieldChange<boolean>> = [];

  for (const [key, before] of previousByKey) {
    const after = upstreamByKey.get(key);
    if (after === undefined) {
      continue;
    }
    if (after.category !== before.category) {
      categoryChanged.push({ key, from: before.category, to: after.category });
    }
    if (after.typeAware !== before.typeAware) {
      typeAwareChanged.push({ key, from: before.typeAware, to: after.typeAware });
    }
    if (after.defaultEnabled !== before.defaultEnabled) {
      defaultChanged.push({ key, from: before.defaultEnabled, to: after.defaultEnabled });
    }
  }

  const coreKeys = new Set(core.map(ref => catalogKey(ref)));

  return {
    added: added.filter(key => !matchedAdded.has(key)),
    removed: removed.filter(key => !matchedRemoved.has(key)),
    renamed: renamed.sort((left, right) => compareKeys(left.from, right.from)),
    categoryChanged: categoryChanged.sort((left, right) => compareKeys(left.key, right.key)),
    typeAwareChanged: typeAwareChanged.sort((left, right) => compareKeys(left.key, right.key)),
    defaultChanged: defaultChanged.sort((left, right) => compareKeys(left.key, right.key)),
    coreMissing: [...upstreamByKey.keys()].filter(key => !coreKeys.has(key)).sort(),
    coreExtra: [...coreKeys].filter(key => !upstreamByKey.has(key)).sort(),
  };
}

/**
 * 生成 `catalog.ts`
 *
 * 读取安装的 oxlint 版本与 `--rules` 输出，按组展开后覆盖写入。
 *
 * @returns 写入完成后的行数
 *
 * @example
 * ```ts
 * await runGenerate();
 * ```
 */
export async function runGenerate (): Promise<number> {
  const { version, rules } = readUpstreamRules();
  const eslintTables = await loadEslintTables();
  const entries = buildEntries(rules, eslintTables);

  writeFileSync(outputPath, renderCatalog(entries, rules.length, version), "utf8");

  const scopeCounts = countBy(entries, entry => entry.scope);

  console.log(`OXLINT_VERSION=${version}`);
  console.log(`UNIQUE_RULES=${new Set(entries.map(entry => entry.id)).size}`);
  console.log(`ROW_COUNT=${entries.length}`);
  console.log(`DEFAULT_ENABLED=${rules.filter(rule => rule.default).length}`);
  console.log(`TYPE_AWARE=${rules.filter(rule => rule.type_aware).length}`);
  console.log(`SCOPES=${Object.keys(scopeCounts).length}`);
  console.log(`SCOPE_COUNTS=${JSON.stringify(scopeCounts)}`);

  return entries.length;
}

/**
 * 输出升级差异报告
 *
 * 不写任何源文件；与 `catalog.ts`、实时上游和 14 个规则表比对。
 *
 * @returns 差异对象
 *
 * @example
 * ```ts
 * const diff = await runDiff();
 * ```
 */
export async function runDiff (): Promise<OxlintUpgradeDiff> {
  const { version, rules } = readUpstreamRules();
  const eslintTables = await loadEslintTables();
  const previous = (await import("../src/catalog.ts")).oxlintRulesCatalog;
  const upstream = buildEntries(rules, eslintTables);
  const core: CoreRuleRef[] = Object.entries(CORE_TABLES).flatMap(([group, table]) =>
    Object.keys(table).map(id => ({ group, id })),
  );
  const diff = diffUpgrade(previous, upstream, core);

  console.log(renderDiffReport(diff, version));

  return diff;
}

function readUpstreamRules (): { version: string; rules: RuleMetadata[] } {
  const require = createRequire(import.meta.url);
  const oxlintPackagePath = require.resolve("oxlint/package.json");
  const oxlintPackage = JSON.parse(readFileSync(oxlintPackagePath, "utf8")) as { version: string };
  const oxlintBin = resolve(dirname(oxlintPackagePath), "bin/oxlint");
  const result = spawnSync(process.execPath, [oxlintBin, "--rules", "--format=json"], {
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });

  if (result.status !== 0) {
    throw new Error(`oxlint --rules 执行失败：${result.stderr || result.stdout}`);
  }

  const rules = JSON.parse(result.stdout) as RuleMetadata[];

  for (const rule of rules) {
    if ("deprecated" in rule) {
      throw new Error(
        `oxlint ${oxlintPackage.version} 的 --rules 输出新增 deprecated 字段；先更新 Spec #107 的 deprecated 口径再重新生成。`,
      );
    }
  }

  return { version: oxlintPackage.version, rules };
}

// eslint 规则表在包外，静态导入会触发包 tsconfig 的 rootDir 边界（TS6059），故按运行时 URL 动态加载。
async function loadEslintTables (): Promise<EslintTables> {
  const eslintCoreBase = new URL("../../eslint-rules/src/", import.meta.url);

  return {
    javascript: await loadEslintRules("core.javascript.ts", eslintCoreBase),
    typescript: await loadEslintRules("core.typescript.ts", eslintCoreBase),
    import: await loadEslintRules("core.imports.ts", eslintCoreBase),
    vue: await loadEslintRules("core.vue.ts", eslintCoreBase),
    react: {
      ...(await loadEslintRules("core.react.ts", eslintCoreBase)),
      ...(await loadEslintRules("core.reactHooks.ts", eslintCoreBase)),
    },
  };
}

async function loadEslintRules (file: string, base: URL): Promise<Record<string, unknown>> {
  const imported = await import(new URL(file, base).href) as { default?: Record<string, unknown> };
  if (!imported.default) {
    throw new Error(`eslint-rules/${file} 未导出默认规则表`);
  }
  return imported.default;
}

function buildEntries (rules: readonly RuleMetadata[], eslintTables: EslintTables): CatalogEntry[] {
  const entries = rules.flatMap(rule => groupsForRule(rule).map(group => createEntry(rule, group, eslintTables)));

  return entries.sort(
    (left, right) => groupIndex(left.group) - groupIndex(right.group) || compareKeys(left.id, right.id),
  );
}

function groupsForRule (rule: RuleMetadata): CatalogGroup[] {
  const id = ruleId(rule);
  const natural = naturalGroupOf(rule);

  return GROUP_ORDER.filter(group => group === natural || Object.hasOwn(CORE_TABLES[group], id));
}

function normalizePlugin (scope: string): string {
  if (scope === "jsx_a11y") {
    return "jsx-a11y";
  }
  if (scope === "react_perf") {
    return "react-perf";
  }
  if (scope === "eslint" || scope === "oxc" || GROUP_ORDER.includes(scope as CatalogGroup)) {
    return scope;
  }
  throw new Error(`未知的 oxlint scope：${scope}`);
}

function surveyEslintMapping (rule: RuleMetadata, tables: EslintTables): EslintMapping | null {
  const { scope, value: name } = rule;
  if (scope === "eslint" || scope === "oxc") {
    return lookupEslint("javascript", name, tables);
  }
  if (scope === "typescript") {
    return lookupEslint("typescript", `typescript/${name}`, tables) ?? lookupEslint("typescript", name, tables);
  }
  if (scope === "import") {
    return lookupEslint("import", `import/${name}`, tables);
  }
  if (scope === "vue") {
    return lookupEslint("vue", `vue/${name}`, tables);
  }
  if (scope === "react") {
    return lookupEslint("react", REACT_ESLINT_KEYS[`react/${name}`] ?? `react/${name}`, tables);
  }
  return null;
}

function lookupEslint (group: EslintGroup, key: string, tables: EslintTables): EslintMapping | null {
  const value = tables[group][key];
  if (value === undefined) {
    return null;
  }
  return {
    group,
    rule: key,
    value: value as PawoverOxlintRuleConfig,
  };
}

function naturalGroupOf (rule: RuleMetadata): CatalogGroup {
  const group = SCOPE_GROUP[rule.scope];
  if (!group) {
    throw new Error(`未知的 oxlint scope：${rule.scope}`);
  }
  return group;
}

function createEntry (rule: RuleMetadata, group: CatalogGroup, tables: EslintTables): CatalogEntry {
  return {
    group,
    id: ruleId(rule),
    scope: rule.scope,
    plugin: normalizePlugin(rule.scope),
    name: rule.value,
    category: rule.category,
    typeAware: rule.type_aware,
    defaultEnabled: rule.default,
    defaultLevel: rule.default ? "warn" : null,
    eslint: surveyEslintMapping(rule, tables),
    deprecated: false,
    docsUrl: rule.docs_url,
  };
}

function ruleId (rule: { scope: string; value: string }): string {
  return `${rule.scope}/${rule.value}`;
}

function catalogKey (row: { group: string; id: string }): string {
  return `${normalizeGroup(row.group)}:${row.id}`;
}

function normalizeGroup (group: string): string {
  return GROUP_ALIASES[group] ?? group;
}

function compareKeys (left: string, right: string): number {
  return left < right ? -1 : left > right ? 1 : 0;
}

function groupIndex (group: CatalogGroup): number {
  const index = GROUP_ORDER.indexOf(group);
  return index === -1 ? GROUP_ORDER.length : index;
}

function countBy<T> (items: readonly T[], pick: (item: T) => string): Record<string, number> {
  return items.reduce<Record<string, number>>((counts, item) => {
    const key = pick(item);
    counts[key] = (counts[key] ?? 0) + 1;
    return counts;
  }, {});
}

function renderCatalog (rows: CatalogEntry[], upstreamCount: number, version: string): string {
  const header = [
    "/**",
    ` * Oxlint 全量规则目录（oxlint ${version}）`,
    " *",
    ` * ${upstreamCount} 条唯一规则，按「组 + 规则 id」展开 ${rows.length} 行。`,
    " * 此文件由生成脚本产出，请勿手工修改。",
    ` * 生成命令：${command}`,
    " */",
  ].join("\n");

  const body = rows.map(renderEntry).join("\n");

  return `${header}
import type { PawoverOxlintCategory, PawoverOxlintRuleConfig } from "./config.ts";

export const OXLINT_VERSION = ${JSON.stringify(version)};
export const UNIQUE_RULES = ${upstreamCount};
export const ROW_COUNT = ${rows.length};
export const GENERATED_COMMAND = ${JSON.stringify(command)};

export interface OxlintCatalogEntry {
  group: string;
  id: string;
  scope: string;
  plugin: string;
  name: string;
  category: PawoverOxlintCategory;
  typeAware: boolean;
  defaultEnabled: boolean;
  defaultLevel: "warn" | null;
  eslint: { group: string; rule: string; value: PawoverOxlintRuleConfig } | null;
  deprecated: false;
  docsUrl: string;
}

export const oxlintRulesCatalog: readonly OxlintCatalogEntry[] = [
${body}
];
`;
}

function renderEntry (entry: CatalogEntry): string {
  const fields = [
    `    group: ${JSON.stringify(entry.group)},`,
    `    id: ${JSON.stringify(entry.id)},`,
    `    scope: ${JSON.stringify(entry.scope)},`,
    `    plugin: ${JSON.stringify(entry.plugin)},`,
    `    name: ${JSON.stringify(entry.name)},`,
    `    category: ${JSON.stringify(entry.category)},`,
    `    typeAware: ${entry.typeAware},`,
    `    defaultEnabled: ${entry.defaultEnabled},`,
    `    defaultLevel: ${entry.defaultLevel === null ? "null" : JSON.stringify(entry.defaultLevel)},`,
    renderEslint(entry.eslint),
    `    deprecated: false,`,
    `    docsUrl: ${JSON.stringify(entry.docsUrl)},`,
  ];

  return `  {\n${fields.join("\n")}\n  },`;
}

function renderEslint (mapping: EslintMapping | null): string {
  if (mapping === null) {
    return "    eslint: null,";
  }
  const inline = `    eslint: { group: ${JSON.stringify(mapping.group)}, rule: ${JSON.stringify(mapping.rule)}, value: ${stringifyRuleValue(mapping.value)} },`;
  // 嵌套对象/数组内联会触发 antfu/reasonable-newline，改为多行。
  if (!hasNestedRuleValue(mapping.value) && inline.length <= 120) {
    return inline;
  }
  return [
    "    eslint: {",
    `      group: ${JSON.stringify(mapping.group)},`,
    `      rule: ${JSON.stringify(mapping.rule)},`,
    `      value: ${renderRuleValueBlock(mapping.value, "      ")},`,
    "    },",
  ].join("\n");
}

function renderRuleValueBlock (value: unknown, indent: string): string {
  if (Array.isArray(value)) {
    if (value.length === 0) {
      return "[]";
    }
    const items = value.map(item => `${indent}  ${renderRuleValueBlock(item, `${indent}  `)},`);
    return `[\n${items.join("\n")}\n${indent}]`;
  }
  if (typeof value === "object" && value !== null) {
    const properties = Object.entries(value);
    if (properties.length === 0) {
      return "{}";
    }
    const rendered = properties.map(([key, item]) => {
      const renderedKey = /^[A-Z_$][\w$]*$/i.test(key) ? key : JSON.stringify(key);
      return `${indent}  ${renderedKey}: ${renderRuleValueBlock(item, `${indent}  `)},`;
    });
    return `{\n${rendered.join("\n")}\n${indent}}`;
  }
  return JSON.stringify(value);
}

function hasNestedRuleValue (value: unknown): boolean {
  return typeof value === "object" && value !== null;
}

function stringifyRuleValue (value: unknown): string {
  if (Array.isArray(value)) {
    return `[${value.map(item => stringifyRuleValue(item)).join(", ")}]`;
  }
  if (typeof value === "object" && value !== null) {
    const properties = Object.entries(value).map(([key, item]) => {
      const renderedKey = /^[A-Z_$][\w$]*$/i.test(key) ? key : JSON.stringify(key);
      return `${renderedKey}: ${stringifyRuleValue(item)}`;
    });
    return `{ ${properties.join(", ")} }`;
  }
  return JSON.stringify(value);
}

function renderDiffReport (diff: OxlintUpgradeDiff, version: string): string {
  const lines = [
    `OXLINT_VERSION=${version}`,
    `ADDED=${diff.added.length}`,
    `REMOVED=${diff.removed.length}`,
    `RENAMED=${diff.renamed.length}`,
    `CATEGORY_CHANGED=${diff.categoryChanged.length}`,
    `TYPE_AWARE_CHANGED=${diff.typeAwareChanged.length}`,
    `DEFAULT_CHANGED=${diff.defaultChanged.length}`,
    `CORE_MISSING=${diff.coreMissing.length}`,
    `CORE_EXTRA=${diff.coreExtra.length}`,
  ];

  for (const key of diff.added) {
    lines.push(`+ ${key}`);
  }
  for (const key of diff.removed) {
    lines.push(`- ${key}`);
  }
  for (const { from, to } of diff.renamed) {
    lines.push(`~ ${from} -> ${to}`);
  }
  for (const { key, from, to } of diff.categoryChanged) {
    lines.push(`C ${key}: ${from} -> ${to}`);
  }
  for (const { key, from, to } of diff.typeAwareChanged) {
    lines.push(`T ${key}: ${from} -> ${to}`);
  }
  for (const { key, from, to } of diff.defaultChanged) {
    lines.push(`D ${key}: ${from} -> ${to}`);
  }
  for (const key of diff.coreMissing) {
    lines.push(`M ${key}`);
  }
  for (const key of diff.coreExtra) {
    lines.push(`X ${key}`);
  }

  return lines.join("\n");
}

if (import.meta.main) {
  if (process.argv.includes("--diff")) {
    await runDiff();
  } else {
    await runGenerate();
  }
}
