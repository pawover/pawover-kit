import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { GenerationResult } from "../../../../packages/hooks/src/alova/generation";
import { createRequestGeneration } from "../../../../packages/hooks/src/alova/generation";
import { useAlovaPagination } from "../../../../packages/hooks/src/alova-react/useAlovaPagination";
import { useAlovaRequest } from "../../../../packages/hooks/src/alova-react/useAlovaRequest";

const cacheMocks = vi.hoisted(() => ({
  queryCache: vi.fn(),
  setCache: vi.fn(),
  invalidateCache: vi.fn(),
}));

const client = vi.hoisted(() => ({
  dispatch: undefined as undefined | ((...args: any[]) => Promise<any>),
}));

vi.mock("../../../../packages/hooks/src/alova/pagination/cache", () => ({
  queryCache: cacheMocks.queryCache,
  setCache: cacheMocks.setCache,
  invalidateCache: cacheMocks.invalidateCache,
}));

vi.mock("alova/client", () => ({
  useRequest: () => ({
    send: (...args: any[]) => client.dispatch!(...args),
    abort: vi.fn(async () => {}),
  }),
}));

interface Row {
  id: number;
}

interface PageResponse {
  data: Row[];
  total: number;
}

interface Deferred<T> {
  promise: Promise<T>;
  resolve: (value: T) => void;
  reject: (reason?: unknown) => void;
}

function createDeferred<T> (): Deferred<T> {
  let resolve!: Deferred<T>["resolve"];
  let reject!: Deferred<T>["reject"];
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });

  return { promise, resolve, reject };
}

function createPager (sendImpl: (page: number, pageSize: number, force?: boolean) => Promise<PageResponse>) {
  return vi.fn((page: number, pageSize: number) => ({
    key: `page-${page}-${pageSize}`,
    send: vi.fn((force?: boolean) => sendImpl(page, pageSize, force)),
    abort: vi.fn(async () => {}),
  }));
}

const handler = vi.fn();

beforeEach(() => {
  cacheMocks.queryCache.mockReset().mockResolvedValue(undefined);
  cacheMocks.setCache.mockReset().mockResolvedValue(undefined);
  cacheMocks.invalidateCache.mockReset().mockResolvedValue(undefined);
});

describe("useAlovaPagination（React）fork 行为", () => {
  it("发送成功后写入 data / total / pageCount / isLastPage", async () => {
    const pager = createPager(async () => ({ data: [{ id: 1 }, { id: 2 }], total: 25 }));
    const { result } = renderHook(() => useAlovaPagination(pager as never, { immediate: false }));

    await act(async () => {
      await result.current.send();
    });

    expect(result.current.page).toBe(1);
    expect(result.current.pageSize).toBe(10);
    expect(result.current.data).toEqual([{ id: 1 }, { id: 2 }]);
    expect(result.current.total).toBe(25);
    expect(result.current.pageCount).toBe(3);
    expect(result.current.isLastPage).toBe(false);
    expect("onSuccess" in result.current).toBe(false);
    expect(result.current.generation).toBeDefined();
  });

  it("append 模式下 update 翻页会拼接数据", async () => {
    const pager = createPager(async (page) => ({
      data: page === 1 ? [{ id: 1 }, { id: 2 }] : [{ id: 3 }, { id: 4 }],
      total: 4,
    }));
    const { result } = renderHook(() => useAlovaPagination(pager as never, {
      immediate: false,
      append: true,
      initialPageSize: 2,
    }));

    await act(async () => {
      await result.current.send();
    });
    await act(async () => {
      result.current.update({ page: 2 });
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(result.current.data).toEqual([{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }]);
  });

  it("存在 watchingStates 时翻页按 page 索引处理，append 数据保留", async () => {
    const pager = createPager(async (page) => ({
      data: page === 1 ? [{ id: 1 }, { id: 2 }] : [{ id: 3 }, { id: 4 }],
      total: 4,
    }));
    const { result } = renderHook(({ keyword }: { keyword: string }) => useAlovaPagination(pager as never, {
      immediate: false,
      append: true,
      initialPageSize: 2,
      preloadPreviousPage: false,
      preloadNextPage: false,
      watchingStates: [keyword],
    }), { initialProps: { keyword: "a" } });

    await act(async () => {
      await result.current.send();
    });
    await act(async () => {
      result.current.update({ page: 2 });
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(result.current.page).toBe(2);
    expect(pager).toHaveBeenLastCalledWith(2, 2);
    expect(result.current.data).toEqual([{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }]);
  });

  it("watchingStates 变化重置 initialPage，只发送一次", async () => {
    const pager = createPager(async (page) => ({
      data: page === 1 ? [{ id: 1 }, { id: 2 }] : [{ id: 3 }, { id: 4 }],
      total: 4,
    }));
    const { result, rerender } = renderHook(({ keyword }: { keyword: string }) => useAlovaPagination(pager as never, {
      immediate: false,
      append: true,
      initialPage: 1,
      initialPageSize: 2,
      preloadPreviousPage: false,
      preloadNextPage: false,
      watchingStates: [keyword],
    }), { initialProps: { keyword: "a" } });

    await act(async () => {
      await result.current.send();
    });
    await act(async () => {
      result.current.update({ page: 2 });
      await Promise.resolve();
      await Promise.resolve();
    });
    expect(result.current.data).toEqual([{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }]);
    const pageOneCalls = pager.mock.calls.filter(([page]) => page === 1).length;

    rerender({ keyword: "b" });
    await act(async () => {
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(result.current.page).toBe(1);
    expect(pager.mock.calls.filter(([page]) => page === 1)).toHaveLength(pageOneCalls + 1);
    expect(result.current.data).toEqual([{ id: 1 }, { id: 2 }]);
  });

  it("存在 watchingStates 时 pageSize 变化按 pageSize 索引发送", async () => {
    const pager = createPager(async () => ({ data: [{ id: 1 }], total: 10 }));
    const { result } = renderHook(() => useAlovaPagination(pager as never, {
      immediate: false,
      initialPageSize: 2,
      preloadPreviousPage: false,
      preloadNextPage: false,
      watchingStates: ["a"],
    }));

    await act(async () => {
      await result.current.send();
    });
    await act(async () => {
      result.current.update({ pageSize: 4 });
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(result.current.pageSize).toBe(4);
    expect(pager).toHaveBeenLastCalledWith(1, 4);
  });

  it("debounce 数组按 watchingStates / page / pageSize 索引取延迟", async () => {
    vi.useFakeTimers();
    const pager = createPager(async () => ({ data: [{ id: 1 }], total: 10 }));
    const { result } = renderHook(() => useAlovaPagination(pager as never, {
      immediate: false,
      initialPageSize: 2,
      preloadPreviousPage: false,
      preloadNextPage: false,
      watchingStates: ["a"],
      debounce: [0, 30, 60],
    }));

    act(() => {
      result.current.update({ page: 2 });
    });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(29);
    });
    expect(pager).not.toHaveBeenCalled();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1);
    });
    expect(pager).toHaveBeenLastCalledWith(2, 2);

    act(() => {
      result.current.update({ pageSize: 20 });
    });
    await act(async () => {
      await vi.advanceTimersByTimeAsync(59);
    });
    expect(pager).toHaveBeenCalledTimes(1);
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1);
    });
    expect(pager).toHaveBeenLastCalledWith(2, 20);
    vi.useRealTimers();
  });

  it("显式共享 generation：与 useAlovaRequest 的 send 互相作废", async () => {
    const requestGate = createDeferred<Row>();
    client.dispatch = vi.fn(() => requestGate.promise);
    const pageGate = createDeferred<PageResponse>();
    const pager = createPager(async () => pageGate.promise);
    const generation = createRequestGeneration();
    const paginationSuccess = vi.fn();

    const { result } = renderHook(() => ({
      request: useAlovaRequest(handler as never, { immediate: false, generation }),
      pagination: useAlovaPagination(pager as never, { immediate: false, generation, onSuccess: paginationSuccess }),
    }));

    let requestSend!: Promise<GenerationResult<Row>>;
    let paginationSend!: Promise<GenerationResult<PageResponse>>;
    await act(async () => {
      requestSend = result.current.request.send();
      paginationSend = result.current.pagination.send();
    });

    pageGate.resolve({ data: [{ id: 9 }], total: 1 });
    await act(async () => {
      await expect(paginationSend).resolves.toEqual({
        stale: false,
        value: { data: [{ id: 9 }], total: 1 },
      });
    });
    requestGate.resolve({ id: 1 });
    await act(async () => {
      await expect(requestSend).resolves.toEqual({ stale: true });
    });
    expect(result.current.request.data).toBeUndefined();
    expect(result.current.pagination.data).toEqual([{ id: 9 }]);
    expect(paginationSuccess).toHaveBeenCalledTimes(1);
  });

  it("显式共享 generation：pagination 被后发 request.send 作废，晚到不写状态", async () => {
    const requestGate = createDeferred<Row>();
    client.dispatch = vi.fn(() => requestGate.promise);
    const pageGate = createDeferred<PageResponse>();
    const pager = createPager(async () => pageGate.promise);
    const generation = createRequestGeneration();
    const paginationSuccess = vi.fn();

    const { result } = renderHook(() => ({
      request: useAlovaRequest(handler as never, { immediate: false, generation }),
      pagination: useAlovaPagination(pager as never, { immediate: false, generation, onSuccess: paginationSuccess }),
    }));

    let requestSend!: Promise<GenerationResult<Row>>;
    let paginationSend!: Promise<GenerationResult<PageResponse>>;
    await act(async () => {
      paginationSend = result.current.pagination.send();
      requestSend = result.current.request.send();
    });

    requestGate.resolve({ id: 2 });
    await act(async () => {
      await requestSend;
    });
    pageGate.resolve({ data: [{ id: 9 }], total: 1 });
    await act(async () => {
      await expect(paginationSend).resolves.toEqual({ stale: true });
    });
    expect(result.current.pagination.data).toEqual([]);
    expect(result.current.pagination.total).toBeUndefined();
    expect(paginationSuccess).not.toHaveBeenCalled();
  });

  it("显式共享 generation：pagination 与 track 互相作废", async () => {
    const pageGate = createDeferred<PageResponse>();
    const pager = createPager(async () => pageGate.promise);
    const generation = createRequestGeneration();
    const { result } = renderHook(() => useAlovaPagination(pager as never, { immediate: false, generation }));

    let send!: Promise<GenerationResult<PageResponse>>;
    await act(async () => {
      send = result.current.send();
    });
    await act(async () => {
      await expect(generation.track(async () => "track-value")).resolves.toEqual({ stale: false, value: "track-value" });
    });
    pageGate.resolve({ data: [{ id: 9 }], total: 1 });
    await act(async () => {
      await expect(send).resolves.toEqual({ stale: true });
    });
    expect(result.current.data).toEqual([]);
  });

  it("onFetchSuccess 订阅预取结果，fetching 回落且主数据不变", async () => {
    const onFetch = vi.fn();
    const pager = createPager(async (page) => ({
      data: page === 1 ? [{ id: 1 }] : [{ id: 2 }],
      total: 2,
    }));
    const { result } = renderHook(() => useAlovaPagination(pager as never, {
      immediate: false,
      initialPageSize: 1,
      preloadNextPage: true,
    }));

    await act(async () => {
      result.current.onFetchSuccess(onFetch);
      await result.current.send();
      for (let index = 0; index < 6; index++) {
        await Promise.resolve();
      }
    });

    expect(onFetch).toHaveBeenCalledTimes(1);
    expect(result.current.fetching).toBe(false);
    expect(result.current.data).toEqual([{ id: 1 }]);
  });

  it("卸载后晚到不写状态、不触发回调", async () => {
    const gate = createDeferred<PageResponse>();
    const pager = createPager(async () => gate.promise);
    const onSuccess = vi.fn();
    const { result, unmount } = renderHook(() => useAlovaPagination(pager as never, {
      immediate: false,
      onSuccess,
    }));

    let send!: Promise<GenerationResult<PageResponse>>;
    await act(async () => {
      send = result.current.send();
    });
    unmount();
    gate.resolve({ data: [{ id: 1 }], total: 1 });

    await expect(send).resolves.toEqual({ stale: true });
    expect(onSuccess).not.toHaveBeenCalled();
  });

  it("immediate 默认发送一次，immediate:false 不发送", async () => {
    const defaultPager = createPager(async () => ({ data: [], total: 0 }));
    renderHook(() => useAlovaPagination(defaultPager as never));
    await act(async () => {
      await Promise.resolve();
    });
    expect(defaultPager).toHaveBeenCalledTimes(1);

    const lazyPager = createPager(async () => ({ data: [], total: 0 }));
    renderHook(() => useAlovaPagination(lazyPager as never, { immediate: false }));
    await act(async () => {
      await Promise.resolve();
    });
    expect(lazyPager).not.toHaveBeenCalled();
  });

  it("同批 update pageSize 与 page 只发送一次且取最终值", async () => {
    const pager = createPager(async () => ({ data: [{ id: 1 }], total: 10 }));
    const { result } = renderHook(() => useAlovaPagination(pager as never, {
      immediate: false,
      initialPageSize: 2,
      preloadPreviousPage: false,
      preloadNextPage: false,
    }));

    await act(async () => {
      await result.current.send();
    });
    const before = pager.mock.calls.length;
    await act(async () => {
      result.current.update({ pageSize: 4, page: 2 });
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(pager).toHaveBeenCalledTimes(before + 1);
    expect(pager).toHaveBeenLastCalledWith(2, 4);
  });
});
