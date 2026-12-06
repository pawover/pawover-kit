import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import type { PawoverOxlintRuleConfig, PawoverOxlintSeverity } from "../../../packages/oxlint-rules/src/config.ts";
import { groupRuleTables, summarizeRuleTables } from "../../../packages/oxlint-rules/src/ruleTable.ts";

const DOC_PATH = resolve("site/api/oxlint-rules.md");
const DOC = readFileSync(DOC_PATH, "utf8");

interface GroupRow {
  group: string;
  rows: number;
  effective: number;
  zero: number;
}

function severityOf (value: PawoverOxlintRuleConfig): PawoverOxlintSeverity {
  return Array.isArray(value) ? value[0] : value;
}

function isOff (value: PawoverOxlintRuleConfig): boolean {
  const severity = severityOf(value);

  return severity === 0 || severity === "off";
}

function groupStats (group: keyof typeof groupRuleTables): GroupRow {
  const values = Object.values(groupRuleTables[group]);
  const zero = values.filter(isOff).length;
  const rows = Object.keys(groupRuleTables[group]).length;

  return { group, rows, effective: rows - zero, zero };
}

function documentedRows (): GroupRow[] {
  const pattern = /^\| `(\w+)` \| (\d+) \| (\d+) \| (\d+) \|/gm;

  return [...DOC.matchAll(pattern)].map(([, group = "", rows = "0", effective = "0", zero = "0"]) => ({
    group,
    rows: Number(rows),
    effective: Number(effective),
    zero: Number(zero),
  }));
}

describe("site oxlint-rules 分组统计", () => {
  it("每组行数、生效、零值与 core 表一致", () => {
    const documented = documentedRows();
    const expected = (Object.keys(groupRuleTables) as Array<keyof typeof groupRuleTables>).map(groupStats);

    expect(documented).toHaveLength(expected.length);

    const byGroup = new Map(documented.map(row => [row.group, row]));

    for (const row of expected) {
      expect(byGroup.get(row.group), row.group).toEqual(row);
    }
  });

  it("生效列行计合计 380、去重后 367，并在文档中标出口径", () => {
    const stats = summarizeRuleTables();
    const rowTotal = documentedRows().reduce((sum, row) => sum + row.effective, 0);

    expect(rowTotal).toBe(380);
    expect(stats.effectiveCount).toBe(367);
    expect(stats.uniqueCount).toBe(886);
    expect(stats.zeroCount).toBe(519);
    expect(DOC).toContain("`生效` 列合计 380 行");
    expect(DOC).toContain("886 个规则键 / 367 生效 / 519 零值");
  });
});
