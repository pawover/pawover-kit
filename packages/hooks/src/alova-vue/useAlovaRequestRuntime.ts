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
import { createRequestGeneration, type GenerationResult, type RequestGeneration } from "../generation";

export type AlovaVueRuntimeOptions<AG extends AlovaGenerics, Args extends any[]>
  = RequestHookConfig<AG, Args> & HookOptionsBase<AG, Args>;

export interface AlovaVueRuntimeResult<AG extends AlovaGenerics, Args extends any[]> {
  /** 最新代次的响应数据 */
  data: ShallowRef<AG["Responded"] | undefined>;
  /** 最新代次是否在途 */
  loading: Ref<boolean>;
  /** 最新代次的错误 */
  error: ShallowRef<Error | undefined>;
  /** 发起请求，返回带代次结果的 Promise */
  send: SendHandler<Args, GenerationResult<AG["Responded"]>>;
  /** 中断当前请求 */
  abort: () => Promise<void>;
  /** 本 hook 使用的代次 */
  generation: RequestGeneration;
}

function resolveInitialData<AG extends AlovaGenerics> (initialData: unknown): AG["Responded"] | undefined {
  return typeof initialData === "function"
    ? (initialData as () => AG["Responded"])()
    : (initialData as AG["Responded"] | undefined);
}

/**
 * useAlovaRequest / useAlovaWatcher 共用的 Vue 发送与状态内核
 *
 * 只把 upstream hook 当作发送通道（保留 middleware / onBeforeRequest），
 * 状态写入与三回调由本 hook 在代次门控内完成。
 * options 在 setup 期读取一次：回调应传稳定引用，不支持跨渲染替换 options；
 * 需要随渲染变化的配置请放进响应式数据并在回调内读取。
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
