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
 * 分页内核接收的配置，兼容上游 `PaginationHookConfig` 并加入代次与回调
 *
 * 不支持 `abortLast`：需要时显式调用 `abort()` 或 `generation.invalidate()`。
 */
export interface PaginationOptions<AG extends AlovaGenerics, ListData extends unknown[], Args extends any[]>
  extends PaginationHookConfig<AG, ListData> {
  /** 不支持自动 abort，需要时显式调用 `abort()` 或 `generation.invalidate()` */
  abortLast?: never;
  /** 显式共享的代次；不传时由 hook 自建独立代次 */
  generation?: RequestGeneration | undefined;
  /** 请求前中间件处理 */
  onBeforeRequest?: ((context: unknown) => void) | undefined;
  /** 主请求成功回调 */
  onSuccess?: ((event: AlovaSuccessEvent<AG, Args>) => void) | undefined;
  /** 主请求失败回调 */
  onError?: ((event: AlovaErrorEvent<AG, Args>) => void) | undefined;
  /** 主请求完成回调 */
  onComplete?: ((event: AlovaCompleteEvent<AG, Args>) => void) | undefined;
  /** 预取成功回调 */
  onFetchSuccess?: ((event: AlovaSuccessEvent<AG, Args>) => void) | undefined;
  /** 预取失败回调 */
  onFetchError?: ((event: AlovaErrorEvent<AG, Args>) => void) | undefined;
  /** 预取完成回调 */
  onFetchComplete?: ((event: AlovaCompleteEvent<AG, Args>) => void) | undefined;
}

export type PaginationPage = number | undefined;

export interface PaginationSnapshot<AG extends AlovaGenerics> {
  entity: Method<AG>;
  total?: number | undefined;
}

export type PaginationFetchHandler<AG extends AlovaGenerics, Args extends any[]> = (
  event: AlovaSuccessEvent<AG, Args>,
) => void;

export type PaginationFetchErrorHandler<AG extends AlovaGenerics, Args extends any[]> = (
  event: AlovaErrorEvent<AG, Args>,
) => void;

export type PaginationFetchCompleteHandler<AG extends AlovaGenerics, Args extends any[]> = (
  event: AlovaCompleteEvent<AG, Args>,
) => void;

export type PaginationActionStatusValue = PaginationActionStatus;

export type PaginationProgress = Progress;

export type PaginationSendResult<AG extends AlovaGenerics> = GenerationResult<AG["Responded"]>;
