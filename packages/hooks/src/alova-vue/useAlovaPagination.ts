import type { AlovaGenerics, Method } from "alova";
import type { PaginationHookConfig, UsePaginationExposure } from "alova/client";
import type { GenerationResult, RequestGeneration } from "../generation";
import { materializePagination, createPaginationCore } from "../pagination/createPaginationCore";
import type { PaginationOptions } from "../pagination/types";
import { vuePaginationAdapter } from "../pagination/vueAdapter";
import type { HookOptionsBase } from "../alova/hookOptions";

interface HookOptions<AG extends AlovaGenerics, L extends any[], Args extends any[]>
  extends PaginationHookConfig<AG, L>, HookOptionsBase<AG, Args> {
  /** 不支持自动 abort，需要时显式调用 `abort()` 或 `generation.invalidate()` */
  abortLast?: never;
}

export type UseAlovaPaginationResult<AG extends AlovaGenerics, L extends any[], Args extends any[]>
  = Omit<
    UsePaginationExposure<AG, L, Args>,
    "onSuccess" | "onError" | "onComplete" | "send" | "then" | "__proxyState" | "__referingObj"
  > & {
    /** 发起当前页请求，返回带代次结果的 Promise；晚到成功为 `{ stale: true }` */
    send: (...args: [...Args, ...any[]]) => Promise<GenerationResult<AG["Responded"]>>;
    /** 本 hook 使用的代次，可显式传给其他 hook 共享 */
    generation: RequestGeneration;
  };

/**
 * Alova 分页 Hook（Vue），fork 上游分页能力并接入代次
 *
 * 不支持 `abortLast`，需要取消时显式调用 `abort()` 或 `generation.invalidate()`。
 * options 在 setup 期读取一次：回调应传稳定引用，不支持跨渲染替换 options；
 * 需要随渲染变化的配置请放进响应式数据并在回调内读取。
 *
 * @param methodHandler 按页码与页大小创建 Method 的函数
 * @param hookOptions 分页配置与 hook 回调；传 `generation` 可与其它 hook 显式共享代次
 * @returns 分页状态、高级方法与 generation；三回调只从 hookOptions 读取
 * @throws `send` / `refresh` 等按原始错误对象 reject
 * @example
 * ```ts
 * const { data, page, pageCount, send, generation } = useAlovaPagination(
 *   (page, pageSize) => api.list(page, pageSize),
 *   { onSuccess: ({ data }) => { total.value = data.total; } },
 * );
 * ```
 */
/* eslint-disable react/no-unnecessary-use-prefix -- 该 hook 经适配器调用框架 hooks */
export function useAlovaPagination<AG extends AlovaGenerics, L extends any[], Args extends any[]> (
  methodHandler: (page: number, pageSize: number, ...args: Args) => Method<AG>,
  hookOptions?: HookOptions<AG, L, Args> | undefined,
): UseAlovaPaginationResult<AG, L, Args> {
  const core = createPaginationCore(
    methodHandler,
    { ...hookOptions, immediate: hookOptions?.immediate ?? true } as PaginationOptions<AG, L, Args>,
    vuePaginationAdapter,
  );

  return materializePagination(core) as unknown as UseAlovaPaginationResult<AG, L, Args>;
}
/* eslint-enable react/no-unnecessary-use-prefix */
