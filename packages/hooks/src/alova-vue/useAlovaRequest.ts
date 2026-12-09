import type { AlovaGenerics, Method } from "alova";
import type { AlovaMethodHandler, RequestHookConfig } from "alova/client";
import type { Ref, ShallowRef } from "vue";
import type { HookOptionsBase } from "../alova/hookOptions";
import type { GenerationResult, RequestGeneration } from "../generation";
import { useAlovaVueRequestRuntime } from "./useAlovaRequestRuntime";

interface HookOptions<AG extends AlovaGenerics, Args extends any[]> extends RequestHookConfig<AG, Args>, HookOptionsBase<AG, Args> {}

export interface UseAlovaRequestResult<AG extends AlovaGenerics, Args extends any[]> {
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

/**
 * Alova 请求 Hook（Vue），默认自建独立代次并内置竞态安全
 *
 * @param methodHandler Method 实例或返回 Method 的函数
 * @param hookOptions 请求配置与 hook 回调；传 `generation` 可与其它 hook 显式共享代次
 * @returns 自有 data / loading / error、代次化 send 与 generation
 * @throws `send` 返回的 Promise 按原始错误对象 reject
 * @example
 * ```ts
 * const { loading, data, error, send, generation } = useAlovaRequest(handler, {
 *   immediate: false,
 *   onSuccess: ({ data }) => { list.value = data; },
 * });
 *
 * await send();
 * ```
 */
export function useAlovaRequest<AG extends AlovaGenerics, Args extends any[] = any[]> (
  methodHandler: Method<AG> | AlovaMethodHandler<AG, Args>,
  hookOptions?: HookOptions<AG, Args> | undefined,
): UseAlovaRequestResult<AG, Args> {
  const runtime = useAlovaVueRequestRuntime(methodHandler, {
    ...hookOptions,
    immediate: hookOptions?.immediate ?? true,
  });

  return {
    ...runtime,
    invalidate: () => runtime.generation.invalidate(),
    isCurrent: () => runtime.generation.isCurrent(),
  };
}
