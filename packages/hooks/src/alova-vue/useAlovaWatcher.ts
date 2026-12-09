import type { AlovaGenerics, Method } from "alova";
import type { AlovaMethodHandler, WatcherHookConfig } from "alova/client";
import { getCurrentScope, onScopeDispose, watch, type Ref, type ShallowRef, type WatchSource } from "vue";
import type { HookOptionsBase } from "../alova/hookOptions";
import type { GenerationResult, RequestGeneration } from "../generation";
import { useAlovaVueRequestRuntime } from "./useAlovaRequestRuntime";

interface HookOptions<AG extends AlovaGenerics, Args extends any[]>
  extends WatcherHookConfig<AG, Args>, HookOptionsBase<AG, Args> {
  /** 不支持自动 abort，需要时显式调用 `abort()` 或 `generation.invalidate()` */
  abortLast?: never;
}

export interface UseAlovaWatcherResult<AG extends AlovaGenerics, Args extends any[]> {
  /** 最新代次的响应数据 */
  data: ShallowRef<AG["Responded"] | undefined>;
  /** 最新代次是否在途 */
  loading: Ref<boolean>;
  /** 最新代次的错误 */
  error: ShallowRef<Error | undefined>;
  /** 发起请求，返回带代次结果的 Promise；晚到成功为 `{ stale: true }`，晚到失败按原对象 reject */
  send: (...args: [...Args, ...any[]]) => Promise<GenerationResult<AG["Responded"]>>;
  /** 中断当前请求 */
  abort: () => Promise<void>;
  /** 作废在途代次，下一次 send 重新开代 */
  invalidate: () => void;
  /** 当前是否存在有效代次 */
  isCurrent: () => boolean;
  /** 本 hook 使用的代次，可显式传给其他 hook 共享 */
  generation: RequestGeneration;
}

function resolveDebounceDelay (debounce: number | number[] | undefined, index: number): number {
  if (Array.isArray(debounce)) {
    return debounce[index] ?? 0;
  }

  return debounce ?? 0;
}

/**
 * Alova 监听请求 Hook（Vue），默认自建独立代次，状态变化经适配层 debounce 后发送
 *
 * 不支持 `abortLast`，需要取消时显式调用 `abort()` 或 `generation.invalidate()`。
 * options 在 setup 期读取一次：回调应传稳定引用，不支持跨渲染替换 options；
 * 需要随渲染变化的配置请放进响应式数据并在回调内读取。
 *
 * @param methodHandler Method 实例或返回 Method 的函数
 * @param watchingStates 被监听的响应式来源数组
 * @param hookOptions 请求配置与 hook 回调；传 `generation` 可与其它 hook 显式共享代次
 * @returns 自有 data / loading / error、代次化 send 与 generation
 * @throws `send` 返回的 Promise 按原始错误对象 reject
 * @example
 * ```ts
 * const keyword = ref("");
 * const { data, loading, send } = useAlovaWatcher(handler, [keyword], {
 *   debounce: 300,
 *   onSuccess: ({ data }) => { list.value = data; },
 * });
 * ```
 */
export function useAlovaWatcher<AG extends AlovaGenerics, Args extends any[] = any[]> (
  methodHandler: Method<AG> | AlovaMethodHandler<AG, Args>,
  watchingStates: WatchSource[],
  hookOptions: HookOptions<AG, Args> = {},
): UseAlovaWatcherResult<AG, Args> {
  const runtime = useAlovaVueRequestRuntime(methodHandler, {
    ...hookOptions,
    immediate: hookOptions.immediate ?? false,
  });
  const { generation, send } = runtime;
  const { debounce } = hookOptions;
  let timer: ReturnType<typeof setTimeout> | undefined;

  watch(watchingStates, (next, previous) => {
    const changedIndex = next.findIndex((state, index) => !Object.is(state, previous[index]));

    generation.invalidate();
    if (timer !== undefined) {
      clearTimeout(timer);
    }
    timer = setTimeout(() => {
      timer = undefined;
      void (send as unknown as () => Promise<GenerationResult<AG["Responded"]>>)().catch(() => {});
    }, resolveDebounceDelay(debounce, changedIndex));
  });

  if (getCurrentScope()) {
    onScopeDispose(() => {
      if (timer !== undefined) {
        clearTimeout(timer);
        timer = undefined;
      }
    });
  }

  return {
    ...runtime,
    invalidate: () => runtime.generation.invalidate(),
    isCurrent: () => runtime.generation.isCurrent(),
  };
}
