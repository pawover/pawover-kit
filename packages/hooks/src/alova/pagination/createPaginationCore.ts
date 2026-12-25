/**
 * Forked from alova 3.5.5 `src/hooks/pagination/usePagination.ts`
 * (bundled at `node_modules/alova/dist/clienthook/index.esm.js`, region `usePagination`).
 * Source: https://github.com/alovajs/alova
 * Copyright (c) 2022 JOU Amjs
 * Licensed under the MIT License; see ./LICENSE.
 *
 * 相对原始实现的改动：
 * - 状态原语、生命周期与触发源由框架适配器注入
 * - 移除 `useWatcher` / `useFetcher` / 状态缓存 / `__referingObj` / `then`；
 *   `Method.send` 为唯一发送入口，状态写入由本 hook 的请求序列控制
 * - 成功、失败与完成直接调用配置的回调，不订阅事件管理器
 * - 预取只写缓存、`fetching` 与 `onFetch*`，不写主页状态
 * - 缓存命中判断去掉过期探测，预取只依赖 `queryCache` 存在性与 `force`
 * - `pageCount` / `isLastPage` 改为 computed，不再异步镜像为独立状态
 * - `delay <= 0` 的调度按同步批合并：挂起一个微任务，批内多次触发只发一次（取最终
 *   page / pageSize）；dispose 清理挂起微任务
 */
import type { AlovaGenerics, Method } from "alova";
import type {
  AlovaCompleteEvent,
  AlovaErrorEvent,
  AlovaSuccessEvent,
  PaginationActionStatus
} from "alova/client";
import { composeBeforeRequestMiddleware, type ComposableOptions } from "../hookOptions";
import { createRequestGeneration, type GenerationProbe, type RequestGeneration } from "../generation";
import { invalidateCache, queryCache, setCache } from "./cache";
import type {
  PaginationAdapter,
  PaginationComputed,
  PaginationFetchCompleteHandler,
  PaginationFetchErrorHandler,
  PaginationFetchHandler,
  PaginationOptions,
  PaginationProgress,
  PaginationSendResult,
  PaginationSnapshot,
  PaginationState
} from "./types";
import {
  createDeferred,
  createTaskQueue,
  getMethodKey,
  resolveDebounceDelay,
  type Deferred
} from "./utils";

interface FetchSubscribers<AG extends AlovaGenerics, Args extends any[]> {
  success: PaginationFetchHandler<AG, Args>[];
  error: PaginationFetchErrorHandler<AG, Args>[];
  complete: PaginationFetchCompleteHandler<AG, Args>[];
}

export interface PaginationCore<AG extends AlovaGenerics, ListData extends unknown[], Args extends any[]> {
  page: PaginationState<number>;
  pageSize: PaginationState<number>;
  data: PaginationState<ListData>;
  total: PaginationState<number | undefined>;
  loading: PaginationState<boolean>;
  error: PaginationState<Error | undefined>;
  fetching: PaginationState<boolean>;
  status: PaginationState<PaginationActionStatus>;
  removing: PaginationState<number[]>;
  replacing: PaginationState<number | undefined>;
  downloading: PaginationState<PaginationProgress>;
  uploading: PaginationState<PaginationProgress>;
  pageCount: PaginationComputed<number | undefined>;
  isLastPage: PaginationComputed<boolean>;
  generation: RequestGeneration;
  send: (...args: [...Args, ...any[]]) => Promise<PaginationSendResult<AG>>;
  refresh: (pageOrItemPage?: number | ListData[number]) => Promise<AG["Responded"] | undefined>;
  insert: (item: ListData[number], position?: number | ListData[number]) => Promise<void>;
  remove: (...positions: (number | ListData[number])[]) => Promise<void>;
  replace: (item: ListData[number], position: number | ListData[number]) => Promise<void>;
  reload: () => Promise<AG["Responded"] | undefined>;
  update: (newStates: Record<string, unknown>) => void;
  abort: () => Promise<void>;
  subscribeFetchSuccess: (handler: PaginationFetchHandler<AG, Args>) => void;
  subscribeFetchError: (handler: PaginationFetchErrorHandler<AG, Args>) => void;
  subscribeFetchComplete: (handler: PaginationFetchCompleteHandler<AG, Args>) => void;
}

export interface PaginationMaterialized<AG extends AlovaGenerics, ListData extends unknown[], Args extends any[]> {
  page: unknown;
  pageSize: unknown;
  data: unknown;
  total: unknown;
  loading: unknown;
  error: unknown;
  fetching: unknown;
  status: unknown;
  removing: unknown;
  replacing: unknown;
  downloading: unknown;
  uploading: unknown;
  pageCount: unknown;
  isLastPage: unknown;
  generation: RequestGeneration;
  send: (...args: [...Args, ...any[]]) => Promise<PaginationSendResult<AG>>;
  refresh: (pageOrItemPage?: number | ListData[number]) => Promise<AG["Responded"] | undefined>;
  insert: (item: ListData[number], position?: number | ListData[number]) => Promise<void>;
  remove: (...positions: (number | ListData[number])[]) => Promise<void>;
  replace: (item: ListData[number], position: number | ListData[number]) => Promise<void>;
  reload: () => Promise<AG["Responded"] | undefined>;
  update: (newStates: Record<string, unknown>) => void;
  abort: () => Promise<void>;
  onFetchSuccess: (handler: PaginationFetchHandler<AG, Args>) => PaginationMaterialized<AG, ListData, Args>;
  onFetchError: (handler: PaginationFetchErrorHandler<AG, Args>) => PaginationMaterialized<AG, ListData, Args>;
  onFetchComplete: (
    handler: PaginationFetchCompleteHandler<AG, Args>,
  ) => PaginationMaterialized<AG, ListData, Args>;
}

function noop (): void {}

function assertPagination (condition: boolean, message: string): asserts condition {
  if (!condition) {
    throw new Error(message);
  }
}

function resolveForceValue<AG extends AlovaGenerics> (
  force: unknown,
  method: Method<AG>,
  args: readonly unknown[],
): boolean {
  if (typeof force === "function") {
    return Boolean((force as (event: { method: Method<AG>; args: readonly unknown[] }) => boolean)({ method, args }));
  }

  return Boolean(force);
}

/**
 * 分页内核：由 React / Vue 适配器注入状态形态、生命周期与触发源
 *
 * @param methodHandler 按页码与页大小创建 Method 的函数
 * @param config 分页配置、回调与可共享代次
 * @param adapter 框架适配器
 * @returns 内核状态、分页方法与代次
 */
export function createPaginationCore<AG extends AlovaGenerics, ListData extends unknown[], Args extends any[]> (
  methodHandler: (page: number, pageSize: number, ...args: Args) => Method<AG>,
  config: PaginationOptions<AG, ListData, Args>,
  adapter: PaginationAdapter,
): PaginationCore<AG, ListData, Args> {
  const composedOptions = { ...config };
  composeBeforeRequestMiddleware(composedOptions as unknown as ComposableOptions<AG, Args>);
  const optionsRef = adapter.createRefCell<PaginationOptions<AG, ListData, Args>>(composedOptions);
  optionsRef.current = composedOptions;

  const handlerRef = adapter.createRefCell(methodHandler);
  handlerRef.current = methodHandler;

  const ownGenerationRef = adapter.createRefCell<RequestGeneration>(createRequestGeneration());
  const generation = config.generation ?? ownGenerationRef.current;
  const generationRef = adapter.createRefCell(generation);
  generationRef.current = generation;

  const initialPage = config.initialPage ?? 1;
  const initialPageSize = config.initialPageSize ?? 10;
  const page = adapter.createState(initialPage);
  const pageSize = adapter.createState(initialPageSize);
  const data = adapter.createState<ListData>(() => {
    const initialData = config.initialData;
    if (initialData === undefined) {
      return [] as unknown as ListData;
    }
    const resolved = typeof initialData === "function"
      ? (initialData as () => unknown)()
      : initialData;

    return listDataOf(resolved) ?? ([] as unknown as ListData);
  });
  const total = adapter.createState<number | undefined>(() => {
    const initialData = config.initialData;
    if (initialData === undefined) {
      return undefined;
    }
    const resolved = typeof initialData === "function"
      ? (initialData as () => unknown)()
      : initialData;
    const getter = optionsRef.current.total ?? ((response: AG["Responded"]) => (response as { total?: number }).total);

    return getter(resolved as AG["Responded"]);
  });
  const loading = adapter.createState(false);
  const error = adapter.createState<Error | undefined>(undefined);
  const fetching = adapter.createState(false);
  const status = adapter.createState<PaginationActionStatus>("");
  const removing = adapter.createState<number[]>([]);
  const replacing = adapter.createState<number | undefined>(undefined);
  const downloading = adapter.createState<PaginationProgress>({ total: 0, loaded: 0 });
  const uploading = adapter.createState<PaginationProgress>({ total: 0, loaded: 0 });

  const isReset = adapter.createRefCell(false);
  const suppressPageWatch = adapter.createRefCell(false);
  const timer = adapter.createRefCell<ReturnType<typeof setTimeout> | undefined>(undefined);
  const microtaskPending = adapter.createRefCell(false);
  const currentMethod = adapter.createRefCell<Method<AG> | undefined>(undefined);
  const snapshots = adapter.createRefCell<Record<string, PaginationSnapshot<AG>>>({});
  const fetchCount = adapter.createRefCell(0);
  const prefetchMethods = adapter.createRefCell<Set<Method<AG>>>(new Set());
  const queue = adapter.createRefCell(createTaskQueue());
  const reloadDeferred = adapter.createRefCell<Deferred<AG["Responded"]> | undefined>(undefined);
  const subscribers = adapter.createRefCell<FetchSubscribers<AG, Args>>({ success: [], error: [], complete: [] });
  const watchingStates = config.watchingStates ?? [];
  const watchedCount = watchingStates.length;

  queue.current.onDrain(() => {
    void resetCache();
  });

  function listDataOf (rawData: unknown): ListData | undefined {
    if (rawData === undefined || rawData === null) {
      return undefined;
    }
    const getter = optionsRef.current.data ?? ((response: AG["Responded"]) => (response as { data?: ListData }).data);
    const output = getter(rawData as AG["Responded"]);
    if (output !== undefined && output !== null) {
      return output;
    }

    return rawData as ListData;
  }

  function totalOf (rawData: unknown): number | undefined {
    const getter = optionsRef.current.total ?? ((response: AG["Responded"]) => (response as { total?: number }).total);

    return getter(rawData as AG["Responded"]);
  }

  function saveSnapshot (method: Method<AG>): void {
    const key = getMethodKey(method);
    if (!key) {
      return;
    }
    const existing = snapshots.current[key];
    snapshots.current[key] = { entity: method, total: existing?.total };
  }

  function snapshotOf (method: Method<AG>): PaginationSnapshot<AG> | undefined {
    const key = getMethodKey(method);

    return key ? snapshots.current[key] : undefined;
  }

  function snapshotOfPage (pageValue: number): PaginationSnapshot<AG> | undefined {
    const method = handlerRef.current(pageValue, pageSize.value, ...([] as unknown as Args));
    saveSnapshot(method);

    return snapshotOf(method);
  }

  function buildMethod (pageValue: number, customArgs: [...Args, ...any[]]): Method<AG> {
    const method = handlerRef.current(pageValue, pageSize.value, ...(customArgs as unknown as Args));
    saveSnapshot(method);

    return method;
  }

  function computeIsLastPage (): boolean {
    const listData = data.value as unknown[] | undefined;
    if (!listData) {
      return true;
    }
    const pageCountValue = pageCount.value;
    const length = Array.isArray(listData)
      ? listData.length
      : 0;

    return pageCountValue === undefined
      ? length < pageSize.value
      : page.value >= pageCountValue;
  }

  const pageCount = adapter.createComputed(() => {
    const totalValue = total.value;

    return totalValue === undefined
      ? undefined
      : Math.ceil(totalValue / pageSize.value);
  });
  const isLastPage = adapter.createComputed(computeIsLastPage);

  function getItemIndex (item: ListData[number]): number {
    const index = (data.value as unknown[]).indexOf(item);
    assertPagination(index >= 0, "item is not found in list");

    return index;
  }

  function emitFetchSuccess (event: AlovaSuccessEvent<AG, Args>): void {
    optionsRef.current.onFetchSuccess?.(event);
    for (const handler of subscribers.current.success) {
      handler(event);
    }
  }

  function emitFetchError (event: AlovaErrorEvent<AG, Args>): void {
    optionsRef.current.onFetchError?.(event);
    for (const handler of subscribers.current.error) {
      handler(event);
    }
  }

  function emitFetchComplete (event: AlovaCompleteEvent<AG, Args>): void {
    optionsRef.current.onFetchComplete?.(event);
    for (const handler of subscribers.current.complete) {
      handler(event);
    }
  }

  async function runFetch (
    method: Method<AG>,
    customArgs: [...Args, ...any[]],
    force: boolean,
  ): Promise<AG["Responded"]> {
    fetchCount.current++;
    fetching.value = true;
    prefetchMethods.current.add(method);

    try {
      const response = await method.send(force);
      const fromCache = (method as Method<AG> & { fromCache?: boolean }).fromCache ?? false;
      const successEvent = {
        args: customArgs,
        method,
        data: response,
        fromCache,
      } as AlovaSuccessEvent<AG, Args>;
      emitFetchSuccess(successEvent);
      emitFetchComplete({
        args: customArgs,
        method,
        status: "success",
        fromCache,
        data: response,
        error: undefined,
      } as AlovaCompleteEvent<AG, Args>);

      return response;
    } catch (thrown) {
      emitFetchError({ args: customArgs, method, error: thrown } as AlovaErrorEvent<AG, Args>);
      emitFetchComplete({
        args: customArgs,
        method,
        status: "error",
        fromCache: false,
        data: undefined,
        error: thrown,
      } as AlovaCompleteEvent<AG, Args>);
      throw thrown;
    } finally {
      prefetchMethods.current.delete(method);
      fetchCount.current--;
      if (fetchCount.current === 0) {
        fetching.value = false;
      }
    }
  }

  async function prefetch (
    pageValue: number,
    rawData: unknown,
    isNextPage: boolean,
    force: boolean,
    customArgs: [...Args, ...any[]],
  ): Promise<void> {
    const options = optionsRef.current;
    const enabled = isNextPage
      ? options.preloadNextPage ?? true
      : options.preloadPreviousPage ?? true;
    if (!enabled || pageValue <= 0) {
      return;
    }

    const pageCountValue = pageCount.value;
    const listLength = (listDataOf(rawData) as unknown[] | undefined)?.length ?? 0;
    const exceeded = pageCountValue === undefined
      ? isNextPage && listLength < pageSize.value
      : pageValue > pageCountValue;
    if (exceeded) {
      return;
    }

    const method = buildMethod(pageValue, customArgs);
    const cached = await queryCache(method);
    if (!force && cached !== undefined) {
      return;
    }

    try {
      await runFetch(method, customArgs, force);
    } catch {
      // 预取失败只影响缓存与 onFetch*，不向主状态冒泡
    }
  }

  async function invalidatePaginationCache (all: boolean): Promise<void> {
    const entries = Object.entries(snapshots.current);
    const keepKeys = new Set<string>();
    if (!all) {
      for (const pageValue of [page.value - 1, page.value, page.value + 1]) {
        const snapshot = snapshotOfPage(pageValue);
        const key = snapshot
          ? getMethodKey(snapshot.entity)
          : "";
        if (key) {
          keepKeys.add(key);
        }
      }
    }

    const entities: Method<AG>[] = [];
    for (const [key, snapshot] of entries) {
      if (!all && keepKeys.has(key)) {
        continue;
      }
      entities.push(snapshot.entity);
      delete snapshots.current[key];
    }
    if (entities.length > 0) {
      await invalidateCache(entities);
    }
  }

  async function resetCache (): Promise<void> {
    if (fetchCount.current > 0) {
      for (const method of prefetchMethods.current) {
        void method.abort?.();
      }
    }
    await invalidatePaginationCache(false);

    const nextSnapshot = snapshotOfPage(page.value + 1);
    if (nextSnapshot) {
      const cached = await queryCache(nextSnapshot.entity);
      const listLength = (listDataOf(cached) as unknown[] | undefined)?.length ?? 0;
      if (listLength < pageSize.value) {
        void prefetch(page.value + 1, cached, true, true, [] as unknown as [...Args, ...any[]]).catch(noop);
      }
    }
  }

  async function updateCurrentPageCache (): Promise<void> {
    const snapshot = snapshotOfPage(page.value);
    if (!snapshot) {
      return;
    }

    await setCache(snapshot.entity, (rawData) => {
      if (!rawData) {
        return;
      }
      const cachedListData = listDataOf(rawData);
      if (!Array.isArray(cachedListData)) {
        return rawData;
      }
      cachedListData.splice(0, cachedListData.length, ...(data.value as unknown[]));

      return rawData;
    });
  }

  function updateTotal (offset: number): void {
    if (offset === 0) {
      return;
    }
    const totalValue = total.value;
    if (typeof totalValue !== "number") {
      return;
    }
    const offsetTotal = Math.max(totalValue + offset, 0);
    total.value = offsetTotal;
    for (const pageValue of [page.value - 1, page.value, page.value + 1]) {
      const snapshot = snapshotOfPage(pageValue);
      if (snapshot) {
        snapshot.total = offsetTotal;
      }
    }
  }

  function replacePageData (pageValue: number, listData: ListData): void {
    const rawData = [...(data.value as unknown[])];
    rawData.splice((pageValue - 1) * pageSize.value, pageSize.value, ...(listData as unknown[]));
    data.value = rawData as ListData;
  }

  async function runPage (
    requestPage: number,
    isRefresh: boolean,
    customArgs: [...Args, ...any[]],
    forceOverride?: boolean,
  ): Promise<PaginationSendResult<AG>> {
    const method = buildMethod(requestPage, customArgs as [...Args, ...any[]]);
    currentMethod.current = method;
    const force = forceOverride ?? resolveForceValue(optionsRef.current.force, method, customArgs);
    let probe: GenerationProbe = () => false;

    try {
      return await generation.run(async (isCurrent) => {
        probe = isCurrent;
        if (isCurrent()) {
          loading.value = true;
        }

        const response = await sendThroughMiddleware(method, customArgs, force);
        if (!isCurrent()) {
          return response;
        }

        const snapshot = snapshotOf(method);
        total.value = snapshot?.total ?? totalOf(response);
        error.value = undefined;

        const listData = listDataOf(response) ?? ([] as unknown as ListData);
        if (optionsRef.current.append) {
          if (isReset.current) {
            data.value = [] as unknown as ListData;
          }
          if (isRefresh) {
            replacePageData(requestPage, listData);
          } else {
            data.value = [
              ...(data.value as unknown[]),
              ...(listData as unknown[]),
            ] as ListData;
          }
        } else {
          data.value = listData;
        }
        loading.value = false;
        isReset.current = false;

        const fromCache = (method as Method<AG> & { fromCache?: boolean }).fromCache ?? false;
        optionsRef.current.onSuccess?.({
          args: customArgs,
          method,
          data: response,
          fromCache,
        } as AlovaSuccessEvent<AG, Args>);
        optionsRef.current.onComplete?.({
          args: customArgs,
          method,
          status: "success",
          fromCache,
          data: response,
          error: undefined,
        } as AlovaCompleteEvent<AG, Args>);

        const deferred = reloadDeferred.current;
        reloadDeferred.current = undefined;
        deferred?.resolve(response);

        if (!isRefresh) {
          void prefetch(page.value - 1, response, false, false, customArgs);
          void prefetch(page.value + 1, response, true, false, customArgs);
        }

        return response;
      });
    } catch (thrown) {
      if (probe()) {
        error.value = thrown as Error;
        loading.value = false;
        optionsRef.current.onError?.({ args: customArgs, method, error: thrown } as AlovaErrorEvent<AG, Args>);
        optionsRef.current.onComplete?.({
          args: customArgs,
          method,
          status: "error",
          fromCache: false,
          data: undefined,
          error: thrown,
        } as AlovaCompleteEvent<AG, Args>);
        const deferred = reloadDeferred.current;
        reloadDeferred.current = undefined;
        deferred?.reject(thrown);
      }
      throw thrown;
    }
  }

  async function sendThroughMiddleware (
    method: Method<AG>,
    customArgs: [...Args, ...any[]],
    force: boolean,
  ): Promise<AG["Responded"]> {
    const middleware = optionsRef.current.middleware;
    if (!middleware) {
      return method.send(force);
    }

    const sendFinal = async (override?: { force?: unknown; method?: Method<AG> }): Promise<AG["Responded"]> => {
      const target = override?.method ?? method;
      const targetForce = override?.force === undefined
        ? force
        : resolveForceValue(override.force, target, customArgs);

      return target.send(targetForce);
    };

    const context = {
      method,
      args: customArgs,
      config: optionsRef.current,
      cachedResponse: undefined,
      abort,
      send: (...nextArgs: unknown[]) => runPage(page.value, false, nextArgs as [...Args, ...any[]]),
      proxyStates: {
        loading: proxyOf(loading),
        data: proxyOf(data),
        error: proxyOf(error),
        downloading: proxyOf(downloading),
        uploading: proxyOf(uploading),
      },
      controlLoading: noop,
      delegatingActions: {
        refresh,
        insert,
        remove,
        replace,
        reload,
        getState: (stateKey: string) => ({
          page: page.value,
          pageSize: pageSize.value,
          data: data.value,
          pageCount: pageCount.value,
          total: total.value,
          isLastPage: isLastPage.value,
        } as Record<string, unknown>)[stateKey],
      },
    };
    const next = async (guard?: { force?: unknown; method?: Method<AG> }) => {
      return sendFinal(guard);
    };
    const output = await middleware(context as never, next as never);

    return output as AG["Responded"];
  }

  function proxyOf<T> (cell: PaginationState<T>): { v: T } {
    return {
      get v (): T {
        return cell.value;
      },
      set v (next: T) {
        cell.value = next;
      },
    };
  }

  function send (...customArgs: [...Args, ...any[]]): Promise<PaginationSendResult<AG>> {
    return runPage(page.value, false, customArgs);
  }

  async function refresh (pageOrItemPage: number | ListData[number] = page.value): Promise<AG["Responded"] | undefined> {
    if (optionsRef.current.append) {
      let refreshPage = pageOrItemPage as number;
      if (typeof pageOrItemPage !== "number") {
        const itemIndex = getItemIndex(pageOrItemPage);
        refreshPage = Math.floor(itemIndex / pageSize.value) + 1;
      }
      assertPagination(refreshPage <= page.value, "refresh page can't greater than page");
      const result = await runPage(refreshPage, true, [] as unknown as [...Args, ...any[]], true);

      return result.value;
    }

    assertPagination(typeof pageOrItemPage === "number", "unable to calculate refresh page by item in pagination mode");
    if (pageOrItemPage === page.value) {
      const result = await runPage(pageOrItemPage, true, [] as unknown as [...Args, ...any[]], true);

      return result.value;
    }

    const method = buildMethod(pageOrItemPage, [] as unknown as [...Args, ...any[]]);

    return runFetch(method, [] as unknown as [...Args, ...any[]], true);
  }

  function insert (item: ListData[number], position: number | ListData[number] = 0): Promise<void> {
    return queue.current.add(async () => {
      const index = typeof position === "number"
        ? position
        : getItemIndex(position) + 1;
      assertPagination(index >= 0, "illegal insert position");
      if (optionsRef.current.actions?.insert) {
        status.value = "inserting";
        try {
          await optionsRef.current.actions.insert(item as never, position);
        } finally {
          status.value = "";
        }
      }

      let poppedItem: ListData[number] | undefined;
      const rawData = [...(data.value as unknown[])];
      if (rawData.length % pageSize.value === 0) {
        poppedItem = rawData.pop() as ListData[number];
      }
      rawData.splice(index, 0, item);
      data.value = rawData as ListData;
      updateTotal(1);
      await updateCurrentPageCache();

      if (poppedItem !== undefined) {
        const nextSnapshot = snapshotOfPage(page.value + 1);
        if (nextSnapshot) {
          await setCache(nextSnapshot.entity, (rawData) => {
            if (!rawData) {
              return;
            }
            const cachedListData = listDataOf(rawData);
            if (!Array.isArray(cachedListData)) {
              return rawData;
            }
            cachedListData.unshift(poppedItem as never);
            cachedListData.pop();

            return rawData;
          });
        }
      }
    });
  }

  function remove (...positions: (number | ListData[number])[]): Promise<void> {
    return queue.current.add(async () => {
      const indexes = positions.map((position) => {
        const index = typeof position === "number"
          ? position
          : getItemIndex(position);
        assertPagination(index >= 0 && index < (data.value as unknown[]).length, "index must be a number that less than list length");

        return index;
      });

      if (optionsRef.current.actions?.remove) {
        status.value = "removing";
        removing.value = [...indexes];
        try {
          await Promise.all(positions.map((position) => optionsRef.current.actions?.remove?.(position)));
        } finally {
          status.value = "";
          removing.value = [];
        }
      }

      const pageValue = page.value;
      const nextSnapshot = snapshotOfPage(pageValue + 1);
      const fillingItems: ListData[number][] = [];
      if (nextSnapshot) {
        await setCache(nextSnapshot.entity, (rawData) => {
          if (!rawData) {
            return;
          }
          const cachedListData = listDataOf(rawData);
          if (Array.isArray(cachedListData)) {
            fillingItems.push(...(cachedListData.splice(0, indexes.length) as ListData[number][]));
          }

          return rawData;
        });
      }

      const lastPage = computeIsLastPage();
      const fillingLength = fillingItems.length;
      let lastEmptyPageInNonAppendMode = false;
      if (fillingLength > 0 || lastPage) {
        const newListData = (data.value as unknown[]).filter((_, index) => !indexes.includes(index));
        lastEmptyPageInNonAppendMode = !optionsRef.current.append && lastPage && newListData.length <= 0;
        if (!lastEmptyPageInNonAppendMode && fillingLength > 0) {
          newListData.push(...(fillingItems as unknown[]));
        }
        data.value = newListData as ListData;
      } else if (fillingLength <= 0 && !lastPage) {
        await refresh(pageValue);
      }
      updateTotal(-indexes.length);
      await updateCurrentPageCache();

      if (lastEmptyPageInNonAppendMode && pageValue > 1) {
        page.value = pageValue - 1;
      }
    });
  }

  function replace (item: ListData[number], position: number | ListData[number]): Promise<void> {
    return queue.current.add(async () => {
      assertPagination(position !== undefined, "expect specify the replace position");
      const index = typeof position === "number"
        ? position
        : getItemIndex(position);
      assertPagination(index >= 0 && index < (data.value as unknown[]).length, "index must be a number that less than list length");

      if (optionsRef.current.actions?.replace) {
        status.value = "replacing";
        replacing.value = index;
        try {
          await optionsRef.current.actions.replace(item as never, position);
        } finally {
          status.value = "";
          replacing.value = undefined;
        }
      }

      const rawData = [...(data.value as unknown[])];
      rawData.splice(index, 1, item);
      data.value = rawData as ListData;
      await updateCurrentPageCache();
    });
  }

  async function reload (): Promise<AG["Responded"] | undefined> {
    await invalidatePaginationCache(true);
    isReset.current = true;
    if (page.value === initialPage) {
      const result = await runPage(initialPage, false, [] as unknown as [...Args, ...any[]]);

      return result.value;
    }

    const deferred = createDeferred<AG["Responded"]>();
    reloadDeferred.current = deferred;
    page.value = initialPage;

    return deferred.promise;
  }

  function update (newStates: Record<string, unknown>): void {
    const writableStates = {
      page,
      pageSize,
      data,
      total,
      loading,
      error,
      fetching,
      status,
      removing,
      replacing,
      downloading,
      uploading,
    } as unknown as Record<string, PaginationState<unknown>>;
    for (const [key, value] of Object.entries(newStates)) {
      const state = writableStates[key];
      if (state) {
        state.value = value;
      }
    }
  }

  async function abort (): Promise<void> {
    microtaskPending.current = false;
    const method = currentMethod.current;
    if (method) {
      await Promise.resolve(method.abort?.());
    }
    generationRef.current.invalidate();
    loading.value = false;
  }

  function scheduleSend (changedIndex: number): void {
    generationRef.current.invalidate();
    if (timer.current !== undefined) {
      clearTimeout(timer.current);
      timer.current = undefined;
    }
    const delay = resolveDebounceDelay(optionsRef.current.debounce, changedIndex);
    if (delay <= 0) {
      if (!microtaskPending.current) {
        microtaskPending.current = true;
        void Promise.resolve().then(() => {
          if (!microtaskPending.current) {
            return;
          }
          microtaskPending.current = false;
          void runPage(page.value, false, [] as unknown as [...Args, ...any[]]).catch(noop);
        });
      }

      return;
    }
    timer.current = setTimeout(() => {
      timer.current = undefined;
      void runPage(page.value, false, [] as unknown as [...Args, ...any[]]).catch(noop);
    }, delay);
  }

  const immediate = config.immediate ?? true;
  adapter.onMount(() => {
    if (!immediate) {
      return;
    }
    void runPage(page.value, false, [] as unknown as [...Args, ...any[]]).catch(noop);
  });

  adapter.watch(
    () => [
      ...watchingStates.map((state) => adapter.readSource(state)),
      page.value,
      pageSize.value,
    ],
    (changedIndex) => {
      if (changedIndex < 0) {
        return;
      }
      if (changedIndex < watchedCount) {
        const pageWillChange = page.value !== initialPage;
        suppressPageWatch.current = pageWillChange;
        if (pageWillChange) {
          page.value = initialPage;
        }
        isReset.current = true;
        scheduleSend(changedIndex);

        return;
      }
      if (changedIndex === watchedCount) {
        if (suppressPageWatch.current) {
          suppressPageWatch.current = false;

          return;
        }
        scheduleSend(changedIndex);

        return;
      }
      scheduleSend(changedIndex);
    },
  );

  const ownsGeneration = config.generation === undefined;
  adapter.onDispose(() => {
    microtaskPending.current = false;
    if (timer.current !== undefined) {
      clearTimeout(timer.current);
      timer.current = undefined;
    }
    for (const method of prefetchMethods.current) {
      void method.abort?.();
    }
    void currentMethod.current?.abort?.();
    if (ownsGeneration) {
      generationRef.current.invalidate();
    }
  });

  const subscribeFetchSuccess = (handler: PaginationFetchHandler<AG, Args>): void => {
    subscribers.current.success.push(handler);
  };
  const subscribeFetchError = (handler: PaginationFetchErrorHandler<AG, Args>): void => {
    subscribers.current.error.push(handler);
  };
  const subscribeFetchComplete = (handler: PaginationFetchCompleteHandler<AG, Args>): void => {
    subscribers.current.complete.push(handler);
  };

  return {
    page,
    pageSize,
    data,
    total,
    loading,
    error,
    fetching,
    status,
    removing,
    replacing,
    downloading,
    uploading,
    pageCount,
    isLastPage,
    generation,
    send,
    refresh,
    insert,
    remove,
    replace,
    reload,
    update,
    abort,
    subscribeFetchSuccess,
    subscribeFetchError,
    subscribeFetchComplete,
  };
}

/**
 * 把内核状态映射为对外暴露形态；适配层只做类型收窄
 *
 * @param core 分页内核
 * @returns 可直接返回给调用方的分页结果
 */
export function materializePagination<AG extends AlovaGenerics, ListData extends unknown[], Args extends any[]> (
  core: PaginationCore<AG, ListData, Args>,
): PaginationMaterialized<AG, ListData, Args> {
  const result: PaginationMaterialized<AG, ListData, Args> = {
    page: core.page.exposed,
    pageSize: core.pageSize.exposed,
    data: core.data.exposed,
    total: core.total.exposed,
    loading: core.loading.exposed,
    error: core.error.exposed,
    fetching: core.fetching.exposed,
    status: core.status.exposed,
    removing: core.removing.exposed,
    replacing: core.replacing.exposed,
    downloading: core.downloading.exposed,
    uploading: core.uploading.exposed,
    pageCount: core.pageCount.exposed,
    isLastPage: core.isLastPage.exposed,
    generation: core.generation,
    send: core.send,
    refresh: core.refresh,
    insert: core.insert,
    remove: core.remove,
    replace: core.replace,
    reload: core.reload,
    update: core.update,
    abort: core.abort,
    onFetchSuccess: (handler: PaginationFetchHandler<AG, Args>) => {
      core.subscribeFetchSuccess(handler);

      return result;
    },
    onFetchError: (handler: PaginationFetchErrorHandler<AG, Args>) => {
      core.subscribeFetchError(handler);

      return result;
    },
    onFetchComplete: (handler: PaginationFetchCompleteHandler<AG, Args>) => {
      core.subscribeFetchComplete(handler);

      return result;
    },
  } as PaginationMaterialized<AG, ListData, Args>;

  return result;
}
