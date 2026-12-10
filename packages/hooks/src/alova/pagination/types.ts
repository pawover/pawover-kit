import type { AlovaGenerics, Method, Progress } from "alova";
import type {
  AlovaCompleteEvent,
  AlovaErrorEvent,
  AlovaSuccessEvent,
  PaginationActionStatus,
  PaginationHookConfig
} from "alova/client";
import type { GenerationResult, RequestGeneration } from "../generation";

/**
 * 适配层注入的可写状态；`exposed` 是该框架对外的状态形态（React 值 / Vue Ref）
 */
export interface PaginationState<T> {
  readonly exposed: unknown;
  get value(): T;
  set value(next: T);
}

/**
 * 适配层注入的只读派生状态；`exposed` 是该框架对外的状态形态
 */
export interface PaginationComputed<T> {
  readonly exposed: unknown;
  readonly value: T;
}

/**
 * 适配层注入的可变引用（不参与渲染）
 */
export interface PaginationRef<T> {
  current: T;
}

/**
 * 分页内核需要的框架能力，只承载状态形态、生命周期与触发源
 */
export interface PaginationAdapter {
  createState: <T>(initial: T | (() => T)) => PaginationState<T>;
  createComputed: <T>(compute: () => T) => PaginationComputed<T>;
  createRefCell: <T>(initial: T) => PaginationRef<T>;
  onMount: (effect: () => void) => void;
  watch: (sources: () => readonly unknown[], effect: (changedIndex: number) => void) => void;
  onDispose: (effect: () => void) => void;
  readSource: <T>(source: unknown) => T;
}

/**
 * 分页请求的配置：分页参数、请求序列与成功 / 失败 / 完成回调。
 *
 * 不支持 `abortLast`：需要取消时显式调用 `abort()` 或 `generation.invalidate()`。
 */
export interface PaginationOptions<AG extends AlovaGenerics, ListData extends unknown[], Args extends any[]>
  extends PaginationHookConfig<AG, ListData> {
  /** 不支持自动 abort，需要时显式调用 `abort()` 或 `generation.invalidate()` */
  abortLast?: never;
  /** 与其他 hook 共享的请求序列；不传时由 hook 自建 */
  generation?: RequestGeneration | undefined;
  /** 请求发出前调用；可用于修改请求或记录状态 */
  onBeforeRequest?: ((context: unknown) => void) | undefined;
  /** 当前页请求成功且未被更新请求取代时调用；事件含 `data`、`method`、`args` 与是否来自缓存 */
  onSuccess?: ((event: AlovaSuccessEvent<AG, Args>) => void) | undefined;
  /** 当前页请求失败且未被更新请求取代时调用；事件含 `error`、`method` 与 `args` */
  onError?: ((event: AlovaErrorEvent<AG, Args>) => void) | undefined;
  /** 当前页请求结束（无论成功或失败）且未被更新请求取代时调用；事件含 `status`、`data` 或 `error` */
  onComplete?: ((event: AlovaCompleteEvent<AG, Args>) => void) | undefined;
  /** 预取成功时调用；事件含 `data`、`method`、`args` 与是否来自缓存 */
  onFetchSuccess?: ((event: AlovaSuccessEvent<AG, Args>) => void) | undefined;
  /** 预取失败时调用；事件含 `error`、`method` 与 `args` */
  onFetchError?: ((event: AlovaErrorEvent<AG, Args>) => void) | undefined;
  /** 预取结束（无论成功或失败）时调用；事件含 `status`、`data` 或 `error` */
  onFetchComplete?: ((event: AlovaCompleteEvent<AG, Args>) => void) | undefined;
}

/** 页码；`undefined` 表示尚未确定。 */
export type PaginationPage = number | undefined;

/** 分页缓存中的一页快照：`entity` 为该页的 Method，`total` 为该页可用的总数。 */
export interface PaginationSnapshot<AG extends AlovaGenerics> {
  entity: Method<AG>;
  total?: number | undefined;
}

/**
 * 预取成功时调用的回调。
 *
 * @template AG Alova 泛型，决定响应数据类型
 * @template Args `send` 的额外参数元组
 * @param event 预取成功事件，含 `data`、`method`、`args` 与是否来自缓存
 */
export type PaginationFetchHandler<AG extends AlovaGenerics, Args extends any[]> = (
  event: AlovaSuccessEvent<AG, Args>,
) => void;

/**
 * 预取失败时调用的回调。
 *
 * @template AG Alova 泛型，决定响应数据类型
 * @template Args `send` 的额外参数元组
 * @param event 预取失败事件，含 `error`、`method` 与 `args`
 */
export type PaginationFetchErrorHandler<AG extends AlovaGenerics, Args extends any[]> = (
  event: AlovaErrorEvent<AG, Args>,
) => void;

/**
 * 预取结束时调用的回调（无论成功或失败）。
 *
 * @template AG Alova 泛型，决定响应数据类型
 * @template Args `send` 的额外参数元组
 * @param event 预取结束事件，含 `status`、`data` 或 `error`
 */
export type PaginationFetchCompleteHandler<AG extends AlovaGenerics, Args extends any[]> = (
  event: AlovaCompleteEvent<AG, Args>,
) => void;

/** 分页当前动作：`''` / `'loading'` / `'removing'` / `'inserting'` / `'replacing'`。 */
export type PaginationActionStatusValue = PaginationActionStatus;

/** 下载或上传进度。 */
export type PaginationProgress = Progress;

/** 分页发送方法的返回值：未被取代时 `{ stale: false, value }`，被更新请求取代时 `{ stale: true }`。 */
export type PaginationSendResult<AG extends AlovaGenerics> = GenerationResult<AG["Responded"]>;
