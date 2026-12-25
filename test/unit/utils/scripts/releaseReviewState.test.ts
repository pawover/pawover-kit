import { describe, expect, it } from "vitest";
import {
  auditReviewSnapshots,
  findMissingMainRecords,
  mergeReviewStates,
  normalizeDeletedSourceRecords,
  normalizedSnapshot,
  parseReviewState,
  pruneOrphanSourceItems,
  reviewFingerprint,
  serializeReviewState,
  sha256,
  snapshotMatches,
} from "../../../../scripts/releaseReviewState.ts";
import type { ReviewRecord, ReviewState } from "../../../../scripts/releaseReviewState.ts";

const HEAD = "b".repeat(40);
const BASELINE = "a".repeat(40);
const HASH_A = sha256("content-a");
const HASH_B = sha256("content-b");

function record (id: string, snapshot: Record<string, string | null>, extra: Partial<ReviewRecord> = {}): ReviewRecord {
  return {
    fingerprint: reviewFingerprint(id, snapshot),
    snapshot,
    head: HEAD,
    outcome: "no-change",
    reason: "reason",
    evidence: ["evidence"],
    ...extra,
  };
}

function state (items: Record<string, ReviewRecord>, baseline = BASELINE): ReviewState {
  return { schemaVersion: 1, baseline, items };
}

describe("parseReviewState / fingerprint", () => {
  it("round-trips a valid state and computes stable fingerprints ignoring null keys", () => {
    const items = {
      "source:.changeset/pre/a.md": record("source:.changeset/pre/a.md", { ".changeset/pre/a.md": null }),
      "skill:skills/kit/SKILL.md": record("skill:skills/kit/SKILL.md", { "package.json": HASH_A }),
    };
    const parsed = parseReviewState(serializeReviewState(state(items)));

    expect(parsed).toEqual(state(items));
    expect(normalizedSnapshot({ "a.md": HASH_A, "b.md": null })).toEqual({ "a.md": HASH_A });
    expect(reviewFingerprint("x", { "a.md": HASH_A, "b.md": null }))
      .toBe(reviewFingerprint("x", { "a.md": HASH_A }));
  });

  it("rejects malformed JSON, wrong schema and fingerprint mismatches", () => {
    expect(() => parseReviewState("{")).toThrow(/not valid JSON/);
    expect(() => parseReviewState(JSON.stringify({ schemaVersion: 2, baseline: BASELINE, items: {} }))).toThrow(/schemaVersion/);
    const bad = state({
      "source:a.md": { ...record("source:a.md", { "a.md": HASH_A }), fingerprint: "c".repeat(64) },
    });
    expect(() => parseReviewState(JSON.stringify(bad))).toThrow(/Invalid review state record/);
  });

  it("rejects invalid snapshot hashes and empty evidence", () => {
    const invalidHash = state({
      "source:a.md": { ...record("source:a.md", { "a.md": HASH_A }), snapshot: { "a.md": "xyz" } },
    });
    expect(() => parseReviewState(JSON.stringify(invalidHash))).toThrow(/Invalid review state record/);

    const noEvidence = state({
      "source:a.md": { ...record("source:a.md", { "a.md": HASH_A }), evidence: [] },
    });
    expect(() => parseReviewState(JSON.stringify(noEvidence))).toThrow(/Invalid review state record/);
  });
});

describe("mergeReviewStates", () => {
  const mainOnly = record("source:only-main.ts", { "only-main.ts": HASH_A });
  const featureShared = record("skill:skills/kit/SKILL.md", { "package.json": HASH_A }, { reason: "feature" });
  const mainSharedStale = record("skill:skills/kit/SKILL.md", { "package.json": HASH_B }, { reason: "main" });
  const featureStale = record("source:stale.ts", { "stale.ts": HASH_A }, { reason: "feature-stale" });
  const mainStale = record("source:stale.ts", { "stale.ts": HASH_B }, { reason: "main-stale" });

  const hash = (filePath: string): string | null => {
    if (filePath === "package.json" || filePath === "only-main.ts") {
      return HASH_A;
    }
    return null;
  };

  it("unions items with deterministic order and prefers the record matching the final tree", () => {
    const feature = state({
      "skill:skills/kit/SKILL.md": featureShared,
      "source:stale.ts": featureStale,
    });
    const main = state({
      "source:only-main.ts": mainOnly,
      "skill:skills/kit/SKILL.md": mainSharedStale,
      "source:stale.ts": mainStale,
    });

    const { state: merged, stats } = mergeReviewStates({ featureState: feature, mainState: main, actualHash: hash });

    expect(Object.keys(merged.items)).toEqual([
      "skill:skills/kit/SKILL.md",
      "source:stale.ts",
      "source:only-main.ts",
    ]);
    expect(merged.items["skill:skills/kit/SKILL.md"]?.reason).toBe("feature");
    expect(merged.items["source:stale.ts"]?.reason).toBe("feature-stale");
    expect(merged.items["source:only-main.ts"]).toBe(mainOnly);
    expect(stats).toEqual({ fromFeature: 2, fromMain: 1, bothMatched: 0, neitherMatched: 1 });
    expect(normalizedSnapshot(merged.items["skill:skills/kit/SKILL.md"]!.snapshot)).toEqual({ "package.json": HASH_A });
  });

  it("chooses main when only main record matches the final tree", () => {
    const mainFresh = record("skill:skills/kit/SKILL.md", { "package.json": HASH_A }, { reason: "main-fresh" });
    const featureOld = record("skill:skills/kit/SKILL.md", { "package.json": HASH_B }, { reason: "feature-old" });

    const { state: merged, stats } = mergeReviewStates({
      featureState: state({ "skill:skills/kit/SKILL.md": featureOld }),
      mainState: state({ "skill:skills/kit/SKILL.md": mainFresh }),
      actualHash: hash,
    });

    expect(merged.items["skill:skills/kit/SKILL.md"]?.reason).toBe("main-fresh");
    expect(stats.fromMain).toBe(1);
  });

  it("keeps feature on a tie when both records match, and is byte-for-byte idempotent", () => {
    const featureNode = record("skill:skills/kit/SKILL.md", { "package.json": HASH_A }, { reason: "feature-tie" });
    const mainNode = record("skill:skills/kit/SKILL.md", { "package.json": HASH_A }, { reason: "main-tie" });
    const feature = state({ "skill:skills/kit/SKILL.md": featureNode });
    const main = state({ "skill:skills/kit/SKILL.md": mainNode });

    const first = mergeReviewStates({ featureState: feature, mainState: main, actualHash: hash });
    const second = mergeReviewStates({ featureState: feature, mainState: main, actualHash: hash });

    expect(first.state.items["skill:skills/kit/SKILL.md"]?.reason).toBe("feature-tie");
    expect(first.stats.bothMatched).toBe(1);
    expect(serializeReviewState(first.state)).toBe(serializeReviewState(second.state));
  });

  it("throws when the two states have different baseline commits", () => {
    expect(() => mergeReviewStates({
      featureState: state({}, BASELINE),
      mainState: state({}, "c".repeat(40)),
      actualHash: hash,
    })).toThrow(/baseline/);
  });
});

describe("snapshot matching, pruning and audit", () => {
  const actual = (filePath: string): string | null => {
    if (filePath === "exists.md") {
      return HASH_A;
    }
    return null;
  };

  it("matches null snapshots only when the file is absent", () => {
    expect(snapshotMatches(record("source:a.md", { "a.md": null }), actual)).toBe(true);
    expect(snapshotMatches(record("source:exists.md", { "exists.md": HASH_A }), actual)).toBe(true);
    expect(snapshotMatches(record("source:exists.md", { "exists.md": HASH_B }), actual)).toBe(false);
    expect(snapshotMatches(record("source:exists.md", { "exists.md": null }), actual)).toBe(false);
  });

  it("prunes only source items absent in final tree, baseline and PR base", () => {
    const items = {
      "source:orphan.md": record("source:orphan.md", { "orphan.md": HASH_A }),
      "source:baseline-deleted.md": record("source:baseline-deleted.md", { "baseline-deleted.md": null }),
      "source:base-deleted.md": record("source:base-deleted.md", { "base-deleted.md": null }),
      "source:exists.md": record("source:exists.md", { "exists.md": HASH_A }),
      "skill:skills/kit/SKILL.md": record("skill:skills/kit/SKILL.md", { "missing-skill.md": null }),
    };
    const result = pruneOrphanSourceItems(state(items), {
      existsFinal: (filePath) => filePath === "exists.md",
      existsBaseline: (filePath) => filePath === "baseline-deleted.md",
      existsBase: (filePath) => filePath === "base-deleted.md",
    });

    expect(result.removed).toEqual(["source:orphan.md"]);
    expect(Object.keys(result.state.items)).toEqual([
      "source:baseline-deleted.md",
      "source:base-deleted.md",
      "source:exists.md",
      "skill:skills/kit/SKILL.md",
    ]);
  });

  it("normalizes deleted source records to null snapshots so merge-base diff does not re-flag them", () => {
    const deleted = record("source:scripts/old.ts", { "scripts/old.ts": HASH_A }, { reason: "old" });
    const kept = record("source:scripts/live.ts", { "scripts/live.ts": HASH_A });
    const result = normalizeDeletedSourceRecords(state({
      "source:scripts/old.ts": deleted,
      "source:scripts/live.ts": kept,
    }), (filePath) => filePath === "scripts/live.ts");

    expect(result.items["source:scripts/old.ts"]?.snapshot).toEqual({ "scripts/old.ts": null });
    expect(result.items["source:scripts/old.ts"]?.fingerprint)
      .toBe(reviewFingerprint("source:scripts/old.ts", { "scripts/old.ts": null }));
    expect(result.items["source:scripts/old.ts"]?.reason).toBe("old");
    expect(result.items["source:scripts/live.ts"]).toBe(kept);
  });

  it("audits snapshot hashes against the final worktree", () => {
    const current = state({
      "source:exists.md": record("source:exists.md", { "exists.md": HASH_A }),
      "source:deleted.md": record("source:deleted.md", { "deleted.md": null }),
    });
    const stale = state({
      "source:exists.md": record("source:exists.md", { "exists.md": HASH_B }),
    });

    expect(auditReviewSnapshots(current, actual)).toEqual([]);
    expect(auditReviewSnapshots(stale, actual)).toHaveLength(1);
  });

  it("detects main records missing from the merged state when they match the final tree", () => {
    const matched = record("source:main.md", { "exists.md": HASH_A });
    const stale = record("source:main-stale.md", { "main-stale.md": HASH_A });
    const main = state({
      "source:main.md": matched,
      "source:main-stale.md": stale,
    });
    const merged = state({});

    expect(findMissingMainRecords(main, merged, actual)).toEqual(["source:main.md"]);
    expect(findMissingMainRecords(main, main, actual)).toEqual([]);
  });
});
