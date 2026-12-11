import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { diffUpgrade } from "../../../packages/oxlint-rules/scripts/generate-catalog.mts";
import type {
  CatalogRuleRow,
  CoreRuleRef,
} from "../../../packages/oxlint-rules/scripts/generate-catalog.mts";

const ROOT = resolve(import.meta.dirname, "../../..");

function row (overrides: Partial<CatalogRuleRow> & Pick<CatalogRuleRow, "id">): CatalogRuleRow {
  return {
    group: "javascript",
    scope: "eslint",
    name: overrides.id.slice(overrides.id.indexOf("/") + 1),
    category: "correctness",
    typeAware: false,
    defaultEnabled: false,
    docsUrl: `https://example.test/${overrides.id}`,
    ...overrides,
  };
}

const PREVIOUS: CatalogRuleRow[] = [
  row({ id: "eslint/stable" }),
  row({ id: "eslint/recategorized" }),
  row({ id: "eslint/removed", category: "style" }),
];

const UPSTREAM: CatalogRuleRow[] = [
  row({ id: "eslint/stable" }),
  row({ id: "eslint/recategorized", category: "pedantic" }),
  row({ id: "eslint/added", category: "perf" }),
];

const CORE: CoreRuleRef[] = PREVIOUS.map(({ group, id }) => ({ group, id }));

describe("upgrade diff", () => {
  it("reports added, removed and recategorized rows once each", () => {
    const diff = diffUpgrade(PREVIOUS, UPSTREAM, CORE);

    expect(diff.added).toEqual(["javascript:eslint/added"]);
    expect(diff.removed).toEqual(["javascript:eslint/removed"]);
    expect(diff.categoryChanged).toEqual([
      { key: "javascript:eslint/recategorized", from: "correctness", to: "pedantic" },
    ]);
    expect(diff.renamed).toEqual([]);
    expect(diff.typeAwareChanged).toEqual([]);
    expect(diff.defaultChanged).toEqual([]);
    expect(diff.coreMissing).toEqual(["javascript:eslint/added"]);
    expect(diff.coreExtra).toEqual(["javascript:eslint/removed"]);
  });

  it("reports nothing when the snapshot, upstream and core agree", () => {
    expect(diffUpgrade(PREVIOUS, PREVIOUS, CORE)).toEqual({
      added: [],
      removed: [],
      renamed: [],
      categoryChanged: [],
      typeAwareChanged: [],
      defaultChanged: [],
      coreMissing: [],
      coreExtra: [],
    });
  });

  it("pairs a rename by docs url instead of reporting add and remove", () => {
    const before = [row({ id: "eslint/old-name", docsUrl: "https://example.test/same-page" })];
    const after = [row({ id: "eslint/new-name", docsUrl: "https://example.test/same-page" })];

    expect(diffUpgrade(before, after, [])).toMatchObject({
      added: [],
      removed: [],
      renamed: [{ from: "javascript:eslint/old-name", to: "javascript:eslint/new-name" }],
    });
  });

  it("reports type-aware and default value changes", () => {
    const before = [row({ id: "eslint/flags" })];
    const after = [row({ id: "eslint/flags", typeAware: true, defaultEnabled: true })];

    expect(diffUpgrade(before, after, [{ group: "javascript", id: "eslint/flags" }])).toMatchObject({
      typeAwareChanged: [{ key: "javascript:eslint/flags", from: false, to: true }],
      defaultChanged: [{ key: "javascript:eslint/flags", from: false, to: true }],
    });
  });

  it("normalizes catalog group aliases against rule table groups", () => {
    const previous = [row({ group: "jsx-a11y", id: "jsx-a11y/alt-text" })];
    const core: CoreRuleRef[] = [{ group: "jsxA11y", id: "jsx-a11y/alt-text" }];

    expect(diffUpgrade(previous, previous, core)).toMatchObject({
      coreMissing: [],
      coreExtra: [],
    });
  });
});

describe("one-way generation guards", () => {
  const packageJson = JSON.parse(
    readFileSync(resolve(ROOT, "packages/oxlint-rules/package.json"), "utf8"),
  ) as { scripts: Record<string, string> };
  const turbo = JSON.parse(readFileSync(resolve(ROOT, "turbo.json"), "utf8")) as {
    tasks: Record<string, unknown>;
  };

  it("keeps catalog and scaffold scripts out of package scripts and turbo tasks", () => {
    const scriptValues = Object.values(packageJson.scripts).join("\n");

    expect(scriptValues).not.toMatch(/generate-catalog|scaffold-core/);
    expect(Object.keys(turbo.tasks).join("\n")).not.toMatch(/generate-catalog|scaffold-core/);
    expect(JSON.stringify(turbo.tasks)).not.toMatch(/generate-catalog|scaffold-core/);
  });

  it("keeps CI from rewriting the core rule tables", () => {
    const workflowDir = resolve(ROOT, ".github/workflows");
    const workflows = readdirSync(workflowDir).filter(file => /\.ya?ml$/.test(file));

    expect(workflows.length).toBeGreaterThan(0);
    for (const file of workflows) {
      const source = readFileSync(resolve(workflowDir, file), "utf8");

      expect(source, file).not.toMatch(/generate-catalog|scaffold-core/);
    }
  });
});
