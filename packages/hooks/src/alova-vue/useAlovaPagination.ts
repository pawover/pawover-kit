import type { AlovaGenerics, Method } from "alova";
import type { PaginationHookConfig, UsePaginationExposure } from "alova/client";
import type { GenerationResult, RequestGeneration } from "../alova/generation";
import { materializePagination, createPaginationCore } from "../alova/pagination/createPaginationCore";
import type {
  PaginationFetchCompleteHandler,
  PaginationFetchErrorHandler,
  PaginationFetchHandler,
  PaginationOptions
} from "../alova/pagination/types";
import { vuePaginationAdapter } from "./paginationAdapter";
import type { HookOptionsBase } from "../alova/hookOptions";

interface HookOptions<AG extends AlovaGenerics, L extends any[], Args extends any[]>
  extends PaginationHookConfig<AG, L>, HookOptionsBase<AG, Args> {
  /** 不支持自动 abort，需要时显式调用 `abort()` 或 `generation.invalidate()` */
  abortLast?: never;
  /** 预取上一页 / 下一页成功时调用；参数含 `data`、`method`、`args` 与是否来自缓存 */
  onFetchSuccess?: PaginationFetchHandler<AG, Args> | undefined;
  /** 预取失败时调用；参数含 `error`、`method` 与 `args` */
  onFetchError?: PaginationFetchErrorHandler<AG, Args> | undefined;
  /** 预取结束时调用；参数含 `status`、`data` 或 `error` */
  onFetchComplete?: PaginationFetchCompleteHandler<AG, Args> | undefined;
}

/** Alova 分页 Hook（Vue）的返回值。 */
export type UseAlovaPaginationResult<AG extends AlovaGenerics, L extends any[], Args extends any[]>
  = Omit<
    UsePaginationExposure<AG, L, Args>,
    | "onSuccess"
    | "onError"
    | "onComplete"
    | "send"
    | "then"
    | "__proxyState"
    | "__referingObj"
    | "onFetchSuccess"
    | "onFetchError"
    | "onFetchComplete"
    | "refresh"
    | "reload"
  > & {
    /**
     * 发起当前页请求。
     *
     * resolve `{ stale: false, value }`；请求期间若又发起了新请求，本次 resolve `{ stale: true }` 且不写入分页状态。
     */
    send: (...args: [...Args, ...any[]]) => Promise<GenerationResult<AG["Responded"]>>;
    /**
     * 刷新指定页；不传参数时刷新当前页，传入列表项时刷新该项所在页（仅 append 模式）。
     *
     * 被更新的请求取代时 resolve `undefined`；请求失败时以原始错误 reject。
     */
    refresh: (pageOrItemPage?: number | L[number]) => Promise<AG["Responded"] | undefined>;
    /**
     * 清空分页缓存并从第一页重新请求。
     *
     * 被更新的请求取代时 resolve `undefined`；请求失败时以原始错误 reject。
     */
    reload: () => Promise<AG["Responded"] | undefined>;
    /**
     * 订阅预取成功事件。
     *
     * @param handler 预取成功时调用，参数含 `data`、`method`、`args` 与是否来自缓存
     * @returns 本 hook 的返回值，可继续链式订阅
     */
    onFetchSuccess: (handler: PaginationFetchHandler<AG, Args>) => UseAlovaPaginationResult<AG, L, Args>;
    /**
     * 订阅预取失败事件。
     *
     * @param handler 预取失败时调用，参数含 `error`、`method` 与 `args`
     * @returns 本 hook 的返回值，可继续链式订阅
     */
    onFetchError: (handler: PaginationFetchErrorHandler<AG, Args>) => UseAlovaPaginationResult<AG, L, Args>;
    /**
     * 订阅预取完成事件。
     *
     * @param handler 预取结束时调用，参数含 `status`、`data` 或 `error`
     * @returns 本 hook 的返回值，可继续链式订阅
     */
    onFetchComplete: (handler: PaginationFetchCompleteHandler<AG, Args>) => UseAlovaPaginationResult<AG, L, Args>;
    /** 本 hook 的请求序列；传给其他 hook 的 `generation` 选项可让它们互相取代 */
    generation: RequestGeneration;
  };

/**
 * Alova 分页 Hook（Vue）。
 *
 * 默认在组件挂载后请求当前页；并发请求中只有最新一次会写入分页状态。
 * 同批修改 `page` 与 `pageSize`（含 `update` 同时写入）在 `debounce` 缺省或 `delay <= 0` 时合并为微任务中的一次请求并取最终值；
 * 单值正数 `debounce` 同样只发一次，混合延迟数组（如 `[0, 1]`）反序仍双发，可靠单发请用单值正数 `debounce`。
 * 不支持 `abortLast`，需要取消时显式调用 `abort()` 或 `generation.invalidate()`。
 * 在 `setup` 中调用；配置只在 setup 时读取一次，请传稳定的回调，需要随组件状态变化的值请在回调中读取。
 *
 * @param methodHandler 按页码与页大小创建 Method 的函数
 * @param hookOptions 分页配置与回调；传 `generation` 可让多个 hook 共享同一请求序列
 * @returns 分页状态、分页方法与 `generation`；`onSuccess` / `onError` / `onComplete` 只在 `hookOptions` 中生效
 * @throws `send` / `refresh` 等分页方法在请求失败时以原始错误 reject
 * @example
 * ```ts
 * import { ref } from "vue";
 * import { useAlovaPagination } from "@pawover/kit/hooks/alova-vue";
 *
 * const total = ref(0);
 * const { data, page, pageCount, send } = useAlovaPagination(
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

  // 状态形态由适配器决定：React 为普通值，Vue 为 Ref。共享内核无法在类型层表达，因此在本处一次性收窄。
  return materializePagination(core) as unknown as UseAlovaPaginationResult<AG, L, Args>;
}
/* eslint-enable react/no-unnecessary-use-prefix */
