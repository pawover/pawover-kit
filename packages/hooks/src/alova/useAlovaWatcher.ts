import type { AlovaGenerics, Method } from "alova";
import type { AlovaMethodHandler, WatcherHookConfig } from "alova/client";
import { useEffect, useRef } from "react";
import type { GenerationResult, RequestGeneration } from "../generation";
import { useLatest } from "../react/useLatest";
import type { HookOptionsBase } from "./hookOptions";
import { useAlovaRequestRuntime } from "./useAlovaRequestRuntime";

interface HookOptions<AG extends AlovaGenerics, Args extends any[]>
  extends WatcherHookConfig<AG, Args>, HookOptionsBase<AG, Args> {
  /** 不支持自动 abort，需要时显式调用 `abort()` 或 `generation.invalidate()` */
  abortLast?: never;
}

export interface UseAlovaWatcherResult<AG extends AlovaGenerics, Args extends any[]> {
  /** 最新代次的响应数据 */
  data: AG["Responded"] | undefined;
  /** 最新代次是否在途 */
  loading: boolean;
  /** 最新代次的错误 */
  error: Error | undefined;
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
 * Alova 监听请求 Hook（React），默认自建独立代次，状态变化经适配层 debounce 后发送
 *
 * 不支持 `abortLast`，需要取消时显式调用 `abort()` 或 `generation.invalidate()`。
 *
 * @param methodHandler Method 实例或返回 Method 的函数
 * @param watchingStates 被监听的状态值数组
 * @param hookOptions 请求配置与 hook 回调；传 `generation` 可与其它 hook 显式共享代次
 * @returns 自有 data / loading / error、代次化 send 与 generation
 * @throws `send` 返回的 Promise 按原始错误对象 reject
 * @example
 * ```ts
 * const { data, loading, send } = useAlovaWatcher(handler, [keyword], {
 *   debounce: 300,
 *   onSuccess: ({ data }) => { setList(data); },
 * });
 * ```
 */
export function useAlovaWatcher<AG extends AlovaGenerics, Args extends any[] = any[]> (
  methodHandler: Method<AG> | AlovaMethodHandler<AG, Args>,
  watchingStates: AG["StatesExport"]["Watched"][],
  hookOptions: HookOptions<AG, Args> = {},
): UseAlovaWatcherResult<AG, Args> {
  const runtime = useAlovaRequestRuntime(methodHandler, { ...hookOptions, immediate: hookOptions.immediate ?? false });
  const { generation, send } = runtime;
  const sendRef = useLatest(send);
  const { debounce } = hookOptions;
  const previousStatesRef = useRef(watchingStates);
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    const previousStates = previousStatesRef.current;
    previousStatesRef.current = watchingStates;
    const changedIndex = watchingStates.length !== previousStates.length
      ? Math.min(watchingStates.length, previousStates.length)
      : watchingStates.findIndex((state, index) => !Object.is(state, previousStates[index]));
    if (changedIndex === -1) {
      return;
    }

    generation.invalidate();
    if (timerRef.current !== undefined) {
      clearTimeout(timerRef.current);
    }
    timerRef.current = setTimeout(() => {
      timerRef.current = undefined;
      void (sendRef.current as unknown as () => Promise<GenerationResult<AG["Responded"]>>)().catch(() => {});
    }, resolveDebounceDelay(debounce, changedIndex));
  }, [debounce, generation, sendRef, watchingStates]);

  useEffect(() => () => {
    if (timerRef.current !== undefined) {
      clearTimeout(timerRef.current);
      timerRef.current = undefined;
    }
  }, []);

  return {
    ...runtime,
    invalidate: () => runtime.generation.invalidate(),
    isCurrent: () => runtime.generation.isCurrent(),
  };
}
