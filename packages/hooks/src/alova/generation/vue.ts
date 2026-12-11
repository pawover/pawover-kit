import { getCurrentScope, onScopeDispose } from "vue";
import type { RequestGeneration } from "./types";
import { createRequestGeneration } from "./createRequestGeneration";

/**
 * 创建一个随当前 Vue 作用域销毁而作废的请求序列。
 *
 * 在组件的 `setup` 中调用；作用域销毁时自动作废进行中的请求。
 * 不在作用域内调用时不会自动清理，需要自行调用 `invalidate()` / `dispose()`。
 *
 * @returns 可 `run` / `track` / `invalidate` / `dispose` / `isCurrent` 的序列
 * @example
 * ```ts
 * import { useRequestGeneration } from "@pawover/kit/hooks/alova-generation/vue";
 * import { useAlovaRequest } from "@pawover/kit/hooks/alova-vue";
 *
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
