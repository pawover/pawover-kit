import { getCurrentScope, onScopeDispose } from "vue";
import type { RequestGeneration } from "./types";
import { createRequestGeneration } from "./createRequestGeneration";

/**
 * 创建随当前作用域销毁而作废的请求代次
 *
 * @returns 可 `run` / `track` / `invalidate` / `dispose` 的代次实例
 * @example
 * ```ts
 * const generation = useRequestGeneration();
 * const { send } = useAlovaRequest(handler, { generation });
 * ```
 */
// eslint-disable-next-line react/no-unnecessary-use-prefix -- 该 hook 依赖 Vue 作用域而非 React hooks
export function useRequestGeneration (): RequestGeneration {
  const generation = createRequestGeneration();

  if (getCurrentScope()) {
    onScopeDispose(() => {
      generation.invalidate();
    });
  }

  return generation;
}
