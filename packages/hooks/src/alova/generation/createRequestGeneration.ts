import type { RequestGeneration } from "./types";
import { createGenerationRunner } from "./runner";

/**
 * 创建一个请求序列，用来判断多次异步任务中哪一次仍是最新。
 *
 * 不依赖 React / Vue；同一序列只有最新一次 `run` / `track` 的结果会被视为有效。
 *
 * @returns 可 `run` / `track` / `invalidate` / `dispose` / `isCurrent` 的序列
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
export function createRequestGeneration (): RequestGeneration {
  const runner = createGenerationRunner();

  return {
    run: (task) => runner.run(task),
    track: (task) => runner.track(task),
    invalidate: () => runner.invalidate(),
    dispose: () => runner.dispose(),
    isCurrent: () => runner.isCurrent(),
  };
}
