import type { RequestGeneration } from "./types";
import { createGenerationRunner } from "./runner";

/**
 * 创建框架无关的请求代次
 *
 * @returns 可 `run` / `track` / `invalidate` / `dispose` 的代次实例
 * @example
 * ```ts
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
