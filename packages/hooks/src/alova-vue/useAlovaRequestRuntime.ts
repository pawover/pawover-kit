import type { AlovaGenerics, Method } from "alova";
import {
  type AlovaCompleteEvent,
  type AlovaErrorEvent,
  type AlovaMethodHandler,
  type AlovaSuccessEvent,
  type RequestHookConfig,
  type SendHandler,
  useRequest
} from "alova/client";
import {
  getCurrentInstance,
  getCurrentScope,
  onMounted,
  onScopeDispose,
  ref,
  shallowRef,
  type Ref,
  type ShallowRef
} from "vue";
import { composeBeforeRequestMiddleware, type HookOptionsBase } from "../alova/hookOptions";
import { createRequestGeneration, type GenerationResult, type RequestGeneration } from "../alova/generation";

export type AlovaVueRuntimeOptions<AG extends AlovaGenerics, Args extends any[]>
  = RequestHookConfig<AG, Args> & HookOptionsBase<AG, Args>;

export interface AlovaVueRuntimeResult<AG extends AlovaGenerics, Args extends any[]> {
  /** 最近一次未被取代的请求返回的数据；尚未成功时为 `undefined` */
  data: ShallowRef<AG["Responded"] | undefined>;
  /** 是否有请求正在等待响应；更早的请求结束时不会覆盖最新请求的状态 */
  loading: Ref<boolean>;
  /** 最近一次未被取代的请求的错误；成功后退回 `undefined` */
  error: ShallowRef<Error | undefined>;
  /** 发起请求；请求被更新的一次取代时返回 `{ stale: true }` */
  send: SendHandler<Args, GenerationResult<AG["Responded"]>>;
  /** 中断当前请求 */
  abort: () => Promise<void>;
  /** 本 hook 的请求序列 */
  generation: RequestGeneration;
}

function resolveInitialData<AG extends AlovaGenerics> (initialData: unknown): AG["Responded"] | undefined {
  return typeof initialData === "function"
    ? (initialData as () => AG["Responded"])()
    : (initialData as AG["Responded"] | undefined);
}

/**
 * useAlovaRequest / useAlovaWatcher 共用的 Vue 请求与状态内核
 *
 * 发送交给底层 alova hook（保留 middleware / onBeforeRequest），
 * 状态写入与三个回调由本 hook 在请求序列中完成。
 * 配置在 setup 期读取一次：请传稳定的回调；需要随组件状态变化的配置请放入响应式数据并在回调内读取。
 */
export function useAlovaVueRequestRuntime<AG extends AlovaGenerics, Args extends any[]> (
  methodHandler: Method<AG> | AlovaMethodHandler<AG, Args>,
  options: AlovaVueRuntimeOptions<AG, Args>,
): AlovaVueRuntimeResult<AG, Args> {
  const ownsGeneration = options.generation === undefined;
  const generation = options.generation ?? createRequestGeneration();
  const data = shallowRef<AG["Responded"] | undefined>(resolveInitialData<AG>(options.initialData));
  const loading = ref(false);
  const error = shallowRef<Error | undefined>(undefined);

  const {
    onSuccess: _onSuccess,
    onError: _onError,
    onComplete: _onComplete,
    generation: _generation,
    immediate: _immediate,
    ...rest
  } = options;
  const upstreamOptions = { ...rest, immediate: false } as RequestHookConfig<AG, Args>;
  composeBeforeRequestMiddleware(upstreamOptions as RequestHookConfig<AG, Args> & HookOptionsBase<AG, Args>);
  const exposure = useRequest(methodHandler, upstreamOptions);

  const send: SendHandler<Args, GenerationResult<AG["Responded"]>> = async (...args) => {
    const method = typeof methodHandler === "function"
      ? (methodHandler as (...handlerArgs: unknown[]) => Method<AG>)(...args)
      : methodHandler;

    return generation.track(async (ctx) => {
      ctx.set(loading, true);

      let response: AG["Responded"];
      try {
        response = await exposure.send(...args);
      } catch (thrown) {
        ctx.set(error, thrown as Error);
        ctx.set(loading, false);
        ctx.commit(() => {
          options.onError?.({ args, error: thrown, method } as AlovaErrorEvent<AG, Args>);
          options.onComplete?.({
            args,
            method,
            status: "error",
            fromCache: false,
            data: undefined,
            error: thrown,
          } as AlovaCompleteEvent<AG, Args>);
        });

        throw thrown;
      }

      const fromCache = (method as Method<AG> | undefined)?.fromCache ?? false;
      ctx.set(data, response);
      ctx.set(error, undefined);
      ctx.set(loading, false);
      ctx.commit(() => {
        options.onSuccess?.({ args, method, data: response, fromCache } as AlovaSuccessEvent<AG, Args>);
        options.onComplete?.({
          args,
          method,
          status: "success",
          fromCache,
          data: response,
          error: undefined,
        } as AlovaCompleteEvent<AG, Args>);
      });

      return response;
    });
  };

  const immediate = options.immediate ?? true;
  if (immediate && getCurrentInstance()) {
    onMounted(() => {
      void (send as unknown as () => Promise<GenerationResult<AG["Responded"]>>)().catch(() => {});
    });
  }

  if (ownsGeneration && getCurrentScope()) {
    onScopeDispose(() => {
      generation.invalidate();
    });
  }

  return {
    data,
    loading,
    error,
    send,
    abort: () => exposure.abort(),
    generation,
  };
}
