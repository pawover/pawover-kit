import type { AlovaGenerics, Method } from "alova";
import type { AlovaMethodHandler, WatcherHookConfig } from "alova/client";
import { getCurrentScope, onScopeDispose, watch, type Ref, type ShallowRef, type WatchSource } from "vue";
import type { HookOptionsBase } from "../alova/hookOptions";
import type { GenerationResult, RequestGeneration } from "../alova/generation";
import { useAlovaVueRequestRuntime } from "./useAlovaRequestRuntime";

interface HookOptions<AG extends AlovaGenerics, Args extends any[]>
  extends WatcherHookConfig<AG, Args>, HookOptionsBase<AG, Args> {
  /** 不支持自动 abort，需要时显式调用 `abort()` 或 `generation.invalidate()` */
  abortLast?: never;
}

/** Alova 监听请求 Hook（Vue）的返回值。 */
export interface UseAlovaWatcherResult<AG extends AlovaGenerics, Args extends any[]> {
  /** 最近一次未被取代的请求返回的数据；尚未成功时为 `undefined` */
  data: ShallowRef<AG["Responded"] | undefined>;
  /** 是否有请求正在等待响应；更早的请求结束时不会覆盖最新请求的状态 */
  loading: Ref<boolean>;
  /** 最近一次未被取代的请求的错误；成功后退回 `undefined` */
  error: ShallowRef<Error | undefined>;
  /**
   * 发起请求。
   *
   * resolve `{ stale: false, value }`；请求期间若又发起了新请求，本次 resolve `{ stale: true }` 且不写入 `data` / `loading` / `error`；请求失败时以原始错误 reject。
   */
  send: (...args: [...Args, ...any[]]) => Promise<GenerationResult<AG["Responded"]>>;
  /** 中断当前请求 */
  abort: () => Promise<void>;
  /** 作废当前请求序列；下一次 `send` 视为新的一次请求 */
  invalidate: () => void;
  /** 当前请求序列是否仍然有效；调用 `invalidate` 后为 `false` */
  isCurrent: () => boolean;
  /** 本 hook 的请求序列；传给其他 hook 的 `generation` 选项可让它们互相取代 */
  generation: RequestGeneration;
}

function resolveDebounceDelay (debounce: number | number[] | undefined, index: number): number {
  if (Array.isArray(debounce)) {
    return debounce[index] ?? 0;
  }

  return debounce ?? 0;
}

/**
 * Alova 监听请求 Hook（Vue）。
 *
 * 监听 `watchingStates`，值变化后按 `debounce` 延时请求；默认不立即请求。
 * 并发请求中只有最新一次会写入 `data` / `loading` / `error`。
 * 不支持 `abortLast`，需要取消时显式调用 `abort()` 或 `generation.invalidate()`。
 * 在 `setup` 中调用；配置只在 setup 时读取一次，请传稳定的回调，需要随组件状态变化的值请在回调中读取。
 *
 * @param methodHandler Method 实例，或按 `send` 参数返回 Method 的函数
 * @param watchingStates 被监听的响应式来源数组
 * @param hookOptions 请求配置与回调；传 `generation` 可让多个 hook 共享同一请求序列
 * @returns 当前 `data` / `loading` / `error`，以及 `send` / `abort` / `invalidate` / `isCurrent` 与 `generation`
 * @throws `send` 返回的 Promise 在请求失败时以原始错误 reject
 * @example
 * ```ts
 * import { ref } from "vue";
 * import { useAlovaWatcher } from "@pawover/kit/hooks/alova-vue";
 *
 * const keyword = ref("");
 * const { data, loading } = useAlovaWatcher(handler, [keyword], {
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
