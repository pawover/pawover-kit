/**
 * `.intent/review-state.json` 的确定性合并、孤儿清理与校验（供正式版自动准备使用）。
 *
 * review-state 是内容寻址派生账本：
 *  - 每条记录 `{ fingerprint, snapshot, head, outcome, reason, evidence }`；
 *  - `snapshot` 是文件路径 -> sha256(file bytes) | null；
 *  - `fingerprint = sha256(JSON.stringify([id, normalizedSnapshot(snapshot), problems]))`，
 *    其中 `normalizedSnapshot` 过滤值为 null 的键；`head/reason/evidence` 不参与指纹。
 *
 * 因此求解 main↔feature 合并冲突时不能取单边或直接从零重算（会丢历史审查结论），
 * 而是：先按两侧账本并集、用「记录 snapshot 是否与最终工作树内容一致」逐条选择，
 * 再交给 intent CLI（`recordReviewOutcomes`）对最终工作树重算待审项并记录白名单
 * 元数据变更，最后清理两端都不存在的孤儿 source 条目。
 */

import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import path from "node:path";

export const REVIEW_STATE_PATH = ".intent/review-state.json";

export interface ReviewSnapshot {
  [filePath: string]: string | null;
}

export interface ReviewRecord {
  fingerprint: string;
  snapshot: ReviewSnapshot;
  head: string;
  outcome: string;
  reason: string;
  evidence: string[];
}

export interface ReviewState {
  schemaVersion: 1;
  baseline: string;
  items: Record<string, ReviewRecord>;
}

export type ActualHashResolver = (filePath: string) => string | null;

const HASH_RE = /^[a-f0-9]{64}$/;
const COMMIT_RE = /^[a-f0-9]{40,64}$/;
const OUTCOMES = new Set(["updated", "no-change", "out-of-scope"]);

export function sha256 (value: string | Uint8Array): string {
  return createHash("sha256").update(value).digest("hex");
}

export function normalizedSnapshot (snapshot: ReviewSnapshot): ReviewSnapshot {
  return Object.fromEntries(Object.entries(snapshot).filter((entry) => entry[1] !== null));
}

export function reviewFingerprint (
  id: string,
  snapshot: ReviewSnapshot,
  problems: readonly string[] = [],
): string {
  return sha256(JSON.stringify([
    id,
    normalizedSnapshot(snapshot),
    problems,
  ]));
}

export function legacyReviewFingerprint (
  id: string,
  snapshot: ReviewSnapshot,
  problems: readonly string[] = [],
): string {
  return sha256(JSON.stringify([id, snapshot, problems]));
}

function isRecordObject (value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isValidSnapshot (value: unknown): value is ReviewSnapshot {
  return isRecordObject(value)
    && Object.values(value).every((hash) => hash === null || (typeof hash === "string" && HASH_RE.test(hash)));
}

function isValidRecord (id: string, value: unknown): value is ReviewRecord {
  if (!isRecordObject(value)) {
    return false;
  }
  const fingerprint = value["fingerprint"];
  const snapshot = value["snapshot"];
  const head = value["head"];
  const outcome = value["outcome"];
  const reason = value["reason"];
  const evidence = value["evidence"];
  if (
    typeof fingerprint !== "string"
    || !HASH_RE.test(fingerprint)
    || !isValidSnapshot(snapshot)
    || typeof head !== "string"
    || !COMMIT_RE.test(head)
    || typeof outcome !== "string"
    || !OUTCOMES.has(outcome)
    || typeof reason !== "string"
    || reason.trim().length === 0
    || !Array.isArray(evidence)
    || evidence.length === 0
    || evidence.some((entry) => typeof entry !== "string" || entry.trim().length === 0)
  ) {
    return false;
  }
  const expected = reviewFingerprint(id, snapshot);

  return fingerprint === expected || fingerprint === legacyReviewFingerprint(id, snapshot);
}

/** 解析并校验 review-state；任何结构/指纹问题都抛出（fail-closed）。 */
export function parseReviewState (content: string): ReviewState {
  let value: unknown;
  try {
    value = JSON.parse(content);
  } catch (error) {
    const message = error instanceof Error
      ? error.message
      : String(error);
    throw new Error(`Invalid review state: not valid JSON (${message})`, { cause: error });
  }
  if (!isRecordObject(value)) {
    throw new Error("Invalid review state: expected schemaVersion 1, a baseline commit and an items object");
  }
  const schemaVersion = value["schemaVersion"];
  const baseline = value["baseline"];
  const rawItems = value["items"];
  if (
    schemaVersion !== 1
    || typeof baseline !== "string"
    || !COMMIT_RE.test(baseline)
    || !isRecordObject(rawItems)
  ) {
    throw new Error("Invalid review state: expected schemaVersion 1, a baseline commit and an items object");
  }
  const items: Record<string, ReviewRecord> = {};
  for (const [id, record] of Object.entries(rawItems)) {
    if (!isValidRecord(id, record)) {
      throw new Error(`Invalid review state record ${JSON.stringify(id)}`);
    }
    items[id] = record;
  }

  return {
    schemaVersion: 1,
    baseline,
    items,
  };
}

export function readReviewStateFile (file = REVIEW_STATE_PATH): ReviewState {
  return parseReviewState(readFileSync(path.resolve(file), "utf8"));
}

export function serializeReviewState (state: ReviewState): string {
  return `${JSON.stringify(state, null, 2)}\n`;
}

/** 记录 snapshot 中每个路径的期望 hash 是否都等于最终工作树的实际 hash/null。 */
export function snapshotMatches (record: ReviewRecord, actualHash: ActualHashResolver): boolean {
  return Object.entries(record.snapshot).every(([filePath, expected]) => actualHash(filePath) === expected);
}

export interface MergeReviewStatesOptions {
  featureState: ReviewState;
  mainState: ReviewState;
  actualHash: ActualHashResolver;
}

export interface MergeReviewStatesStats {
  fromFeature: number;
  fromMain: number;
  bothMatched: number;
  neitherMatched: number;
}

/** 两侧 `baseline` 必须一致（当前均为 948686c）；不同则说明上游已 re-anchor，需人工介入。 */
export function assertCompatibleBaselines (featureState: ReviewState, mainState: ReviewState): void {
  if (featureState.baseline !== mainState.baseline) {
    throw new Error(
      `review-state baseline 不一致：feature=${featureState.baseline}，main=${mainState.baseline}；`
      + "无法确定性合并，请先确认 intent baseline 记录流程",
    );
  }
}

/**
 * 并集两侧记录并按内容 hash 选择：
 *  - 仅 feature 有 → feature；仅 main 有 → main；
 *  - 两侧都有：仅 feature 匹配 → feature；仅 main 匹配 → main；都匹配 → feature（确定性平局）；
 *    都不匹配 → feature 占位（后续由 recordReviewOutcomes 更新或孤儿清理/校验兜底）。
 * 条目顺序稳定：先按 feature 的既有顺序，再追加 main 独有条目（按 id 字典序）。
 */
export function mergeReviewStates (options: MergeReviewStatesOptions): {
  state: ReviewState;
  stats: MergeReviewStatesStats;
} {
  const { featureState, mainState, actualHash } = options;
  assertCompatibleBaselines(featureState, mainState);

  const items: Record<string, ReviewRecord> = {};
  const stats: MergeReviewStatesStats = {
    fromFeature: 0,
    fromMain: 0,
    bothMatched: 0,
    neitherMatched: 0,
  };

  const mainOnly = Object.keys(mainState.items)
    .filter((id) => !(id in featureState.items))
    .sort();

  const orderedIds = [
    ...Object.keys(featureState.items),
    ...mainOnly,
  ];

  for (const id of orderedIds) {
    const featureRecord = featureState.items[id];
    const mainRecord = mainState.items[id];

    if (featureRecord && !mainRecord) {
      items[id] = featureRecord;
      stats.fromFeature += 1;
      continue;
    }
    if (!featureRecord && mainRecord) {
      items[id] = mainRecord;
      stats.fromMain += 1;
      continue;
    }
    if (featureRecord && mainRecord) {
      const featureMatches = snapshotMatches(featureRecord, actualHash);
      const mainMatches = snapshotMatches(mainRecord, actualHash);
      if (featureMatches && mainMatches) {
        items[id] = featureRecord;
        stats.fromFeature += 1;
        stats.bothMatched += 1;
      } else if (featureMatches) {
        items[id] = featureRecord;
        stats.fromFeature += 1;
      } else if (mainMatches) {
        items[id] = mainRecord;
        stats.fromMain += 1;
      } else {
        items[id] = featureRecord;
        stats.fromFeature += 1;
        stats.neitherMatched += 1;
      }
    }
  }

  return {
    state: {
      schemaVersion: 1,
      baseline: featureState.baseline,
      items,
    },
    stats,
  };
}

/**
 * 对「最终工作树已不存在」的既有 `source:` 记录改写为 `{ [path]: null }` 快照并重算
 * fingerprint，保留原 outcome/reason/evidence/head。用于删除文件（例如重构删除脚本）
 * 后的稳定版准备：intent CLI 以 merge-base 视角看删除时，若账本已有 null 快照记录即
 * 按 fingerprint 命中跳过，不会把已随 feature 发布过的删除误报为白名单外待审项。
 */
export function normalizeDeletedSourceRecords (
  state: ReviewState,
  existsFinal: (filePath: string) => boolean,
): ReviewState {
  const items: Record<string, ReviewRecord> = {};
  for (const [id, record] of Object.entries(state.items)) {
    if (id.startsWith("source:")) {
      const filePath = id.slice("source:".length);
      if (!existsFinal(filePath)) {
        const snapshot: ReviewSnapshot = { [filePath]: null };
        const normalizedFingerprint = reviewFingerprint(id, snapshot);
        if (record.fingerprint !== normalizedFingerprint) {
          items[id] = {
            ...record,
            fingerprint: normalizedFingerprint,
            snapshot,
          };
          continue;
        }
      }
    }
    items[id] = record;
  }

  return { ...state, items };
}

export interface PruneOrphansOptions {
  existsFinal: (filePath: string) => boolean;
  existsBaseline: (filePath: string) => boolean;
  existsBase?: (filePath: string) => boolean;
}

export interface PruneOrphansResult {
  state: ReviewState;
  removed: string[];
}

/**
 * 清理「最终工作树、state.baseline 与 PR base（origin/main）均不存在」的 source 条目
 * （如 baseline 之后新增又在当前周期内删除的 `.changeset/pre/*` 归档）。保留 baseline
 * 中已存在、最终已删除的条目，以及 main（PR base）中仍存在、最终删除的条目（其 snapshot
 * 为 null，用于抑制默认视图与 PR `--base` 视角下的删除待审项）。
 */
export function pruneOrphanSourceItems (state: ReviewState, options: PruneOrphansOptions): PruneOrphansResult {
  const { existsFinal, existsBaseline } = options;
  const existsBase = options.existsBase ?? (() => false);
  const items: Record<string, ReviewRecord> = {};
  const removed: string[] = [];

  for (const [id, record] of Object.entries(state.items)) {
    if (id.startsWith("source:")) {
      const filePath = id.slice("source:".length);
      if (!existsFinal(filePath) && !existsBaseline(filePath) && !existsBase(filePath)) {
        removed.push(id);
        continue;
      }
    }
    items[id] = record;
  }

  return {
    state: { ...state, items },
    removed,
  };
}

/** 校验记录中每个 snapshot 路径与最终工作树实际 hash 一致（null 表示不存在）。 */
export function auditReviewSnapshots (state: ReviewState, actualHash: ActualHashResolver): string[] {
  const mismatches: string[] = [];
  for (const [id, record] of Object.entries(state.items)) {
    for (const [filePath, expected] of Object.entries(record.snapshot)) {
      const actual = actualHash(filePath);
      if (actual !== expected) {
        mismatches.push(`${id}:${filePath} expected=${expected ?? "null"} actual=${actual ?? "null"}`);
      }
    }
  }

  return mismatches;
}

/**
 * main 侧账本中「snapshot 与最终工作树匹配」的记录必须在最终账本中存在且指纹一致，
 * 用于证明合并/重算没有丢弃 main 侧已审查的有效记录。
 */
export function findMissingMainRecords (
  mainState: ReviewState,
  mergedState: ReviewState,
  actualHash: ActualHashResolver,
): string[] {
  const missing: string[] = [];
  for (const [id, mainRecord] of Object.entries(mainState.items)) {
    if (!snapshotMatches(mainRecord, actualHash)) {
      continue;
    }
    const mergedRecord = mergedState.items[id];
    if (!mergedRecord || mergedRecord.fingerprint !== mainRecord.fingerprint) {
      missing.push(id);
    }
  }

  return missing;
}

/** 创建基于工作树的同步 hash 解析器（用于真实仓库 CLI）。 */
export function createWorktreeHashResolver (rootDir: string): ActualHashResolver {
  const root = path.resolve(rootDir);

  return (filePath: string): string | null => {
    if (filePath.startsWith("/") || filePath.includes("\\") || filePath.split("/").some((part) => part === "..")) {
      return null;
    }
    const absolute = path.resolve(root, filePath);
    try {
      return sha256(readFileSync(absolute));
    } catch {
      return null;
    }
  };
}
