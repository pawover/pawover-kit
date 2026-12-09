/**
 * 代次任务的返回结果
 *
 * @example
 * ```ts
 * const result: GenerationResult<number> = { stale: false, value: 1 };
 * ```
 */
export interface GenerationResult<T> {
  /** 本次任务是否已被更新的代次取代 */
  stale: boolean;
  /** 任务返回值；代次被取代时不返回 */
  value?: T | undefined;
}

/**
 * 读取代次当前性的探针
 *
 * @example
 * ```ts
 * const isCurrent: GenerationProbe = () => generation.isCurrent();
 * ```
 */
export type GenerationProbe = () => boolean;

/**
 * 可写 `.value` 的响应式容器（如 Vue 的 `Ref`）
 *
 * @example
 * ```ts
 * const count: GenerationRefLike<number> = { value: 0 };
 * ```
 */
export interface GenerationRefLike<T> {
  value: T;
}

/**
 * 状态设置函数（如 React 的 `setState`）
 *
 * @example
 * ```ts
 * const setCount: GenerationStateSetter<number> = (next) => { console.log(next); };
 * ```
 */
export type GenerationStateSetter<T> = (value: T | ((prev: T) => T)) => void;

/**
 * `track` 任务内可用的代次上下文
 *
 * @example
 * ```ts
 * await generation.track(async (ctx) => {
 *   const value = await fetchValue();
 *   if (!ctx.isCurrent()) return;
 *   ctx.set(count, value);
 *   ctx.commit(() => { loaded = true; });
 * });
 * ```
 */
export interface GenerationContext {
  /** 本次任务所属代次是否仍为当前代 */
  isCurrent: GenerationProbe;
  /**
   * 当前代写入状态；代次被取代时静默跳过
   *
   * @param target 可写 `.value` 的容器或状态设置函数
   * @param value 写入值或 updater
   * @example
   * ```ts
   * // 重载 1: 写入 Ref
   * ctx.set(count, 1);
   * // 重载 2: 调用 setter，支持函数 updater
   * ctx.set(setCount, (prev) => prev + 1);
   * ```
   */
  set: {
    <T>(target: GenerationRefLike<T>, value: T): void;
    <T>(target: GenerationStateSetter<T>, value: T | ((prev: T) => T)): void;
  };
  /**
   * 当前代执行副作用，返回是否执行
   *
   * @param fn 当前代执行的副作用
   * @returns 当前代执行返回 `true`，否则 `false`
   * @throws 副作用抛出的原始错误
   * @example
   * ```ts
   * const ran = ctx.commit(() => { loaded = true; });
   * ```
   */
  commit: (fn: () => void) => boolean;
}

/**
 * `GenerationContext` 的别名，表示 `track` 任务上下文
 *
 * @example
 * ```ts
 * declare const ctx: TrackContext;
 * if (ctx.isCurrent()) ctx.commit(() => {});
 * ```
 */
export type TrackContext = GenerationContext;

/**
 * 框架无关的请求代次
 *
 * @example
 * ```ts
 * const generation = createRequestGeneration();
 * const result = await generation.track(async (ctx) => {
 *   ctx.set(count, await fetchCount());
 * });
 * ```
 */
export interface RequestGeneration {
  /**
   * 执行任务并返回代次结果
   *
   * @param task 接收代次探针的任务
   * @returns 任务结果；代次被取代时 `stale` 为 `true`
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
   * 执行受控写入任务并返回代次结果
   *
   * @param task 接收代次上下文的任务
   * @returns 任务结果；代次被取代时 `stale` 为 `true`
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
   * 作废在途代次，下一次 `run` / `track` 重新开代
   *
   * @example
   * ```ts
   * generation.invalidate();
   * ```
   */
  invalidate: () => void;
  /**
   * 进入终态，之后的任务不再执行
   *
   * @example
   * ```ts
   * generation.dispose();
   * ```
   */
  dispose: () => void;
  /**
   * 读取当前是否存在有效代次
   *
   * @returns 当前代次有效时为 `true`
   * @example
   * ```ts
   * if (generation.isCurrent()) { console.log("active"); }
   * ```
   */
  isCurrent: () => boolean;
}
