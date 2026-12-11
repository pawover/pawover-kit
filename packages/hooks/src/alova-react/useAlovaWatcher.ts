import type { AlovaGenerics, Method } from "alova";
import type { AlovaMethodHandler, WatcherHookConfig } from "alova/client";
import { useEffect, useRef } from "react";
import type { GenerationResult, RequestGeneration } from "../alova/generation";
import { useLatest } from "../react/useLatest";
import type { HookOptionsBase } from "../alova/hookOptions";
import { useAlovaRequestRuntime } from "./useAlovaRequestRuntime";

interface HookOptions<AG extends AlovaGenerics, Args extends any[]>
  extends WatcherHookConfig<AG, Args>, HookOptionsBase<AG, Args> {
  /** 不支持自动 abort，需要时显式调用 `abort()` 或 `generation.invalidate()` */
  abortLast?: never;
}

/** Alova 监听请求 Hook（React）的返回值。 */
export interface UseAlovaWatcherResult<AG extends AlovaGenerics, Args extends any[]> {
  /** 最近一次未被取代的请求返回的数据；尚未成功时为 `undefined` */
  data: AG["Responded"] | undefined;
  /** 是否有请求正在等待响应；更早的请求结束时不会覆盖最新请求的状态 */
  loading: boolean;
  /** 最近一次未被取代的请求的错误；成功后退回 `undefined` */
  error: Error | undefined;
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
 * Alova 监听请求 Hook（React）。
 *
 * 监听 `watchingStates`，值变化后按 `debounce` 延时请求；默认不立即请求。
 * 并发请求中只有最新一次会写入 `data` / `loading` / `error`。
 * 不支持 `abortLast`，需要取消时显式调用 `abort()` 或 `generation.invalidate()`。
 *
 * @param methodHandler Method 实例，或按 `send` 参数返回 Method 的函数
 * @param watchingStates 被监听的状态值数组
 * @param hookOptions 请求配置与回调；传 `generation` 可让多个 hook 共享同一请求序列
 * @returns 当前 `data` / `loading` / `error`，以及 `send` / `abort` / `invalidate` / `isCurrent` 与 `generation`
 * @throws `send` 返回的 Promise 在请求失败时以原始错误 reject
 * @example
 * ```ts
 * import { useState } from "react";
 * import { useAlovaWatcher } from "@pawover/kit/hooks/alova-react";
 *
 * const [keyword] = useState("");
 * const { data, loading } = useAlovaWatcher(handler, [keyword], {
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
