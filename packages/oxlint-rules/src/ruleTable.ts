import { importRules } from "./core.imports.ts";
import { javascriptRules } from "./core.javascript.ts";
import { jsdocRules } from "./core.jsdoc.ts";
import { jsxA11yRules } from "./core.jsxA11y.ts";
import { jestRules } from "./core.jest.ts";
import { nextjsRules } from "./core.nextjs.ts";
import { nodeRules } from "./core.node.ts";
import { promiseRules } from "./core.promise.ts";
import { reactRules } from "./core.react.ts";
import { reactPerfRules } from "./core.reactPerf.ts";
import { typescriptRules } from "./core.typescript.ts";
import { unicornRules } from "./core.unicorn.ts";
import { vitestRules } from "./core.vitest.ts";
import { vueRules } from "./core.vue.ts";
import type { PawoverOxlintRuleConfig, PawoverOxlintRuleMap, PawoverOxlintSeverity } from "./config.ts";

/**
 * 规则组标识
 *
 * `javascript` 聚合 `eslint` 与 `oxc`，其余组与 Oxlint 插件一一对应。
 *
 * @example
 * ```ts
 * const group: PawoverOxlintRuleGroup = "jsxA11y";
 * ```
 */
export type PawoverOxlintRuleGroup =
  | "javascript"
  | "typescript"
  | "import"
  | "react"
  | "vue"
  | "jest"
  | "vitest"
  | "unicorn"
  | "jsxA11y"
  | "jsdoc"
  | "nextjs"
  | "node"
  | "promise"
  | "reactPerf";

/**
 * 单个组的规则表
 *
 * @example
 * ```ts
 * const table: PawoverOxlintRuleTable = { group: "import", rules: importRules };
 * ```
 */
export interface PawoverOxlintRuleTable {
  /** 组标识 */
  group: PawoverOxlintRuleGroup;
  /** 该组的全部规则值 */
  rules: PawoverOxlintRuleMap;
}

/**
 * 规则表汇总统计
 *
 * `uniqueCount` 按规则 id 去重，跨组行只计一次。
 *
 * @example
 * ```ts
 * const stats: PawoverOxlintRuleTableStats = { rowCount: 899, uniqueCount: 886, zeroCount: 519, effectiveCount: 367 };
 * ```
 */
export interface PawoverOxlintRuleTableStats {
  /** 组视图行数，跨组行重复计数 */
  rowCount: number;
  /** 去重后的规则 id 数 */
  uniqueCount: number;
  /** 去重后取值为 0 的规则数 */
  zeroCount: number;
  /** 去重后取值为非 0 的规则数 */
  effectiveCount: number;
}

/**
 * 上游规则引用
 *
 * `group` 接受目录中的组名，`jsx-a11y` / `react-perf` 会映射到规则表组名。
 *
 * @example
 * ```ts
 * const ref: PawoverOxlintRuleRef = { group: "javascript", id: "eslint/no-debugger" };
 * ```
 */
export interface PawoverOxlintRuleRef {
  /** 上游目录中的组名 */
  group: string;
  /** 含插件前缀的规则 id */
  id: string;
}

/**
 * 规则表升级差异
 *
 * 键格式为 `group:id`，`added` 表示上游有而规则表缺失，`removed` 表示规则表多出。
 *
 * @example
 * ```ts
 * const diff: PawoverOxlintRuleTableDiff = { added: ["vitest/vitest-rule"], removed: [] };
 * ```
 */
export interface PawoverOxlintRuleTableDiff {
  /** 上游存在、规则表缺失的键 */
  added: string[];
  /** 规则表存在、上游缺失的键 */
  removed: string[];
}

const GROUP_ORDER: readonly PawoverOxlintRuleGroup[] = [
  "javascript",
  "typescript",
  "import",
  "react",
  "vue",
  "jest",
  "vitest",
  "unicorn",
  "jsxA11y",
  "jsdoc",
  "nextjs",
  "node",
  "promise",
  "reactPerf",
];

const CATALOG_GROUP_ALIASES: Readonly<Record<string, PawoverOxlintRuleGroup>> = {
  "jsx-a11y": "jsxA11y",
  "react-perf": "reactPerf",
};

/**
 * 14 个组的规则表
 *
 * @example
 * ```ts
 * const rules = groupRuleTables.unicorn;
 * ```
 */
export const groupRuleTables: Readonly<Record<PawoverOxlintRuleGroup, PawoverOxlintRuleMap>> = {
  javascript: javascriptRules,
  typescript: typescriptRules,
  import: importRules,
  react: reactRules,
  vue: vueRules,
  jest: jestRules,
  vitest: vitestRules,
  unicorn: unicornRules,
  jsxA11y: jsxA11yRules,
  jsdoc: jsdocRules,
  nextjs: nextjsRules,
  node: nodeRules,
  promise: promiseRules,
  reactPerf: reactPerfRules,
};

/**
 * 按组展开的规则表列表
 *
 * @example
 * ```ts
 * const groupNames = allRuleTables.map(table => table.group);
 * ```
 */
export const allRuleTables: readonly PawoverOxlintRuleTable[] = GROUP_ORDER.map((group) => ({
  group,
  rules: groupRuleTables[group],
}));

/**
 * 汇总规则表的行数与取值分布
 *
 * @param tables 待统计的规则表，默认全部 14 组
 * @returns 行数、唯一数、零值与生效数
 *
 * @example
 * ```ts
 * const stats = summarizeRuleTables();
 * // { rowCount: 899, uniqueCount: 886, zeroCount: 519, effectiveCount: 367 }
 * ```
 */
export function summarizeRuleTables (
  tables: readonly PawoverOxlintRuleTable[] = allRuleTables,
): PawoverOxlintRuleTableStats {
  const unique = new Map<string, PawoverOxlintRuleConfig>();
  let rowCount = 0;

  for (const { rules } of tables) {
    for (const [id, value] of Object.entries(rules)) {
      rowCount += 1;
      if (!unique.has(id)) {
        unique.set(id, value);
      }
    }
  }

  let effectiveCount = 0;
  for (const value of unique.values()) {
    if (!isOffValue(value)) {
      effectiveCount += 1;
    }
  }

  return {
    rowCount,
    uniqueCount: unique.size,
    zeroCount: unique.size - effectiveCount,
    effectiveCount,
  };
}

/**
 * 对比上游规则与规则表的键集合
 *
 * @param upstream 上游规则引用，通常来自 `catalog.ts`
 * @param tables 待对比的规则表，默认全部 14 组
 * @returns 缺失与多出的 `group:id` 键，按字典序排序
 *
 * @example
 * ```ts
 * const diff = diffRuleTables([{ group: "javascript", id: "eslint/no-debugger" }]);
 * // removed 包含其余 898 个 `group:id` 键
 * ```
 */
export function diffRuleTables (
  upstream: readonly PawoverOxlintRuleRef[],
  tables: readonly PawoverOxlintRuleTable[] = allRuleTables,
): PawoverOxlintRuleTableDiff {
  const upstreamKeys = new Set(upstream.map((entry) => `${normalizeGroup(entry.group)}:${entry.id}`));
  const tableKeys = new Set(
    tables.flatMap(({ group, rules }) => Object.keys(rules).map((id) => `${group}:${id}`)),
  );

  return {
    added: [...upstreamKeys].filter((key) => !tableKeys.has(key)).sort(),
    removed: [...tableKeys].filter((key) => !upstreamKeys.has(key)).sort(),
  };
}

function normalizeGroup (group: string): string {
  return CATALOG_GROUP_ALIASES[group] ?? group;
}

function severityOf (value: PawoverOxlintRuleConfig): PawoverOxlintSeverity {
  return Array.isArray(value)
    ? value[0]
    : value;
}

function isOffValue (value: PawoverOxlintRuleConfig): boolean {
  const severity = severityOf(value);

  return severity === 0 || severity === "off";
}
