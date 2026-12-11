/**
 * 一次任务的结果。
 *
 * `stale: false` 表示这次任务仍是最新，`value` 为任务返回值；`stale: true` 表示结果已被更新的一次任务取代，`value` 省略。
 *
 * @example
 * ```ts
 * import type { GenerationResult } from "@pawover/kit/hooks/alova-generation";
 *
 * const result: GenerationResult<number> = { stale: false, value: 1 };
 * ```
 */
export interface GenerationResult<T> {
  /** 结果是否已被更新的一次任务取代 */
  stale: boolean;
  /** 未被取代时的任务返回值 */
  value?: T | undefined;
}

/**
 * 查询某次任务是否仍是最新一次。
 *
 * 每次 `run` / `track` 都会开启新的一次；更早的任务调用它为 `false`。
 *
 * @example
 * ```ts
 * import type { GenerationProbe } from "@pawover/kit/hooks/alova-generation";
 * import { createRequestGeneration } from "@pawover/kit/hooks/alova-generation";
 *
 * const generation = createRequestGeneration();
 * const isCurrent: GenerationProbe = () => generation.isCurrent();
 * ```
 */
export type GenerationProbe = () => boolean;

/**
 * 带可写 `.value` 的响应式容器，例如 Vue 的 `Ref`。
 *
 * @example
 * ```ts
 * import type { GenerationRefLike } from "@pawover/kit/hooks/alova-generation";
 *
 * const count: GenerationRefLike<number> = { value: 0 };
 * ```
 */
export interface GenerationRefLike<T> {
  value: T;
}

/**
 * 接收新值或 updater 的状态写入函数，例如 React 的 `setState`。
 *
 * @example
 * ```ts
 * import type { GenerationStateSetter } from "@pawover/kit/hooks/alova-generation";
 *
 * const setCount: GenerationStateSetter<number> = (next) => { console.log(next); };
 * ```
 */
export type GenerationStateSetter<T> = (value: T | ((prev: T) => T)) => void;

/**
 * `track` 任务内可用的状态写入与副作用能力。
 *
 * 每次写入都会先判断任务是否仍是最新；已被取代时跳过，避免旧请求覆盖新状态。
 *
 * @example
 * ```ts
 * import { createRequestGeneration } from "@pawover/kit/hooks/alova-generation";
 *
 * const generation = createRequestGeneration();
 * await generation.track(async (ctx) => {
 *   const value = await fetchValue();
 *   if (!ctx.isCurrent()) return;
 *   ctx.set(count, value);
 *   ctx.commit(() => { loaded = true; });
 * });
 * ```
 */
export interface GenerationContext {
  /** 本次任务是否仍是最新一次 */
  isCurrent: GenerationProbe;
  /**
   * 写入状态。
   *
   * 任务已被更新的一次取代时静默跳过；两种写法分别对应响应式容器与状态写入函数。
   *
   * @param target 可写 `.value` 的容器，或接收新值 / updater 的状态写入函数
   * @param value 新值，或基于旧值的 updater
   * @example
   * ```ts
   * // 重载 1: 写入 ref
   * ctx.set(count, 1);
   * // 重载 2: 写入 setter，支持函数 updater
   * ctx.set(setCount, (prev) => prev + 1);
   * ```
   */
  set: {
    <T>(target: GenerationRefLike<T>, value: T): void;
    <T>(target: GenerationStateSetter<T>, value: T | ((prev: T) => T)): void;
  };
  /**
   * 任务仍是最新时执行副作用。
   *
   * @param fn 副作用
   * @returns 已执行返回 `true`，任务被取代返回 `false`
   * @throws 副作用抛出的原始错误
   * @example
   * ```ts
   * const ran = ctx.commit(() => { loaded = true; });
   * ```
   */
  commit: (fn: () => void) => boolean;
}

/**
 * `track` 任务上下文的别名。
 *
 * @example
 * ```ts
 * import type { TrackContext } from "@pawover/kit/hooks/alova-generation";
 *
 * declare const ctx: TrackContext;
 * if (ctx.isCurrent()) ctx.commit(() => {});
 * ```
 */
export type TrackContext = GenerationContext;

/**
 * 一组用来判断新旧任务的序列。
 *
 * 每次 `run` / `track` 开启新的一次；只有最新一次的结果会保留，旧任务的结果标记为 `stale`。可用于给任意异步任务加竞态保护。
 *
 * @example
 * ```ts
 * import { createRequestGeneration } from "@pawover/kit/hooks/alova-generation";
 *
 * const generation = createRequestGeneration();
 * const result = await generation.track(async (ctx) => {
 *   ctx.set(count, await fetchCount());
 * });
 * ```
 */
export interface RequestGeneration {
  /**
   * 执行任务并返回结果。
   *
   * 任务执行期间若开启了更新的一次或被 `invalidate()` 作废，返回 `{ stale: true }`；否则返回 `{ stale: false, value }`。
   *
   * @param task 接收“是否仍是最新”判断的函数
   * @returns 任务结果与是否已被取代
   * @throws 任务抛出的原始错误
   * @example
   * ```ts
   * const result = await generation.run(async (isCurrent) => {
   *   const value = await fetchValue();
   *   return isCurrent() ? value : undefined;
   * });
   * ```
   */
  run: <T>(task: (isCurrent: GenerationProbe) => Promise<T>) => Promise<GenerationResult<T>>;
  /**
   * 执行任务，并提供跳过旧结果的写入能力。
   *
   * 与 `run` 的返回值相同；任务内可用 `ctx.set` / `ctx.commit` 只在仍是最新时写入。
   *
   * @param task 接收上下文的函数
   * @returns 任务结果与是否已被取代
   * @throws 任务抛出的原始错误
   * @example
   * ```ts
   * const result = await generation.track(async (ctx) => {
   *   ctx.set(count, await fetchCount());
   * });
   * ```
   */
  track: <T>(task: (ctx: GenerationContext) => Promise<T>) => Promise<GenerationResult<T>>;
  /**
   * 作废当前这一次；之后的 `run` / `track` 开启新的一次。
   *
   * 常用于组件卸载或手动重置，避免旧的响应继续写入状态。
   *
   * @example
   * ```ts
   * generation.invalidate();
   * ```
   */
  invalidate: () => void;
  /**
   * 永久结束该序列，之后的任务不再执行。
   *
   * @example
   * ```ts
   * generation.dispose();
   * ```
   */
  dispose: () => void;
  /**
   * 当前是否有尚未作废的一次。
   *
   * @returns 当前有一次尚未作废时为 `true`；调用 `invalidate` 或 `dispose` 后为 `false`
   * @example
   * ```ts
   * if (generation.isCurrent()) { console.log("active"); }
   * ```
   */
  isCurrent: () => boolean;
}
