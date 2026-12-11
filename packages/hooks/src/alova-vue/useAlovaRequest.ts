import type { AlovaGenerics, Method } from "alova";
import type { AlovaMethodHandler, RequestHookConfig } from "alova/client";
import type { Ref, ShallowRef } from "vue";
import type { HookOptionsBase } from "../alova/hookOptions";
import type { GenerationResult, RequestGeneration } from "../alova/generation";
import { useAlovaVueRequestRuntime } from "./useAlovaRequestRuntime";

interface HookOptions<AG extends AlovaGenerics, Args extends any[]> extends RequestHookConfig<AG, Args>, HookOptionsBase<AG, Args> {}

/** Alova 请求 Hook（Vue）的返回值。 */
export interface UseAlovaRequestResult<AG extends AlovaGenerics, Args extends any[]> {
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

/**
 * Alova 请求 Hook（Vue）。
 *
 * 组件挂载后默认立即请求一次；并发请求中只有最新一次会写入 `data` / `loading` / `error`，更早的响应被丢弃。
 * 在 `setup` 中调用；不传 `generation` 时每个 hook 持有独立请求序列，随作用域销毁而作废。
 *
 * @param methodHandler Method 实例，或按 `send` 参数返回 Method 的函数
 * @param hookOptions 请求配置与回调；传 `generation` 可让多个 hook 共享同一请求序列
 * @returns 当前 `data` / `loading` / `error`，以及 `send` / `abort` / `invalidate` / `isCurrent` 与 `generation`
 * @throws `send` 返回的 Promise 在请求失败时以原始错误 reject
 * @example
 * ```ts
 * import { ref } from "vue";
 * import { useAlovaRequest } from "@pawover/kit/hooks/alova-vue";
 *
 * const list = ref([]);
 * const { loading, data, error, send } = useAlovaRequest(handler, {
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
