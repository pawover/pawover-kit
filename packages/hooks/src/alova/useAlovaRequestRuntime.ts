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
import { useCallback, useEffect, useState } from "react";
import { createRequestGeneration, type GenerationResult, type RequestGeneration } from "../generation";
import { useLatest } from "../react/useLatest";
import { composeBeforeRequestMiddleware, type HookOptionsBase } from "./hookOptions";

export type AlovaRuntimeOptions<AG extends AlovaGenerics, Args extends any[]>
  = RequestHookConfig<AG, Args> & HookOptionsBase<AG, Args>;

export interface AlovaRuntimeResult<AG extends AlovaGenerics, Args extends any[]> {
  /** 最新代次的响应数据 */
  data: AG["Responded"] | undefined;
  /** 最新代次是否在途 */
  loading: boolean;
  /** 最新代次的错误 */
  error: Error | undefined;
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
 * useAlovaRequest / useAlovaWatcher 共用的发送与状态内核
 *
 * 只把 upstream hook 当作发送通道（保留 middleware / onBeforeRequest），
 * 状态写入与三回调由本 hook 在代次门控内完成。
 */
export function useAlovaRequestRuntime<AG extends AlovaGenerics, Args extends any[]> (
  methodHandler: Method<AG> | AlovaMethodHandler<AG, Args>,
  options: AlovaRuntimeOptions<AG, Args>,
): AlovaRuntimeResult<AG, Args> {
  const [ownGeneration] = useState(createRequestGeneration);
  const generation = options.generation ?? ownGeneration;
  const [data, setData] = useState<AG["Responded"] | undefined>(() => resolveInitialData<AG>(options.initialData));
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | undefined>(undefined);
  const optionsRef = useLatest(options);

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

  const send = useCallback<SendHandler<Args, GenerationResult<AG["Responded"]>>>(
    async (...args) => {
      const method = typeof methodHandler === "function"
        ? (methodHandler as (...handlerArgs: unknown[]) => Method<AG>)(...args)
        : methodHandler;

      return generation.track(async (ctx) => {
        const handlers = optionsRef.current;
        ctx.set(setLoading, true);

        let response: AG["Responded"];
        try {
          response = await exposure.send(...args);
        } catch (thrown) {
          ctx.set(setError, thrown as Error);
          ctx.set(setLoading, false);
          ctx.commit(() => {
            handlers.onError?.({ args, error: thrown, method } as AlovaErrorEvent<AG, Args>);
            handlers.onComplete?.({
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
        ctx.set(setData, response);
        ctx.set(setError, undefined);
        ctx.set(setLoading, false);
        ctx.commit(() => {
          handlers.onSuccess?.({ args, method, data: response, fromCache } as AlovaSuccessEvent<AG, Args>);
          handlers.onComplete?.({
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
    },
    [exposure, generation, methodHandler, optionsRef],
  );

  const sendRef = useLatest(send);
  const immediate = options.immediate ?? true;

  useEffect(() => {
    if (!immediate) {
      return;
    }
    void (sendRef.current as unknown as () => Promise<GenerationResult<AG["Responded"]>>)().catch(() => {});
  }, [generation, immediate, sendRef]);

  const ownsGeneration = options.generation === undefined;

  useEffect(() => {
    if (!ownsGeneration) {
      return;
    }

    return () => {
      generation.invalidate();
    };
  }, [generation, ownsGeneration]);

  return {
    data,
    loading,
    error,
    send,
    abort: () => exposure.abort(),
    generation,
  };
}
