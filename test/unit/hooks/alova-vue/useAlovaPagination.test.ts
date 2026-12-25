import { effectScope, nextTick, ref, type EffectScope } from "vue";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createRequestGeneration } from "../../../../packages/hooks/src/alova/generation";
import { useAlovaPagination } from "../../../../packages/hooks/src/alova-vue/useAlovaPagination";
import { useAlovaRequest } from "../../../../packages/hooks/src/alova-vue/useAlovaRequest";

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

function runInScope<T> (setup: () => T): { scope: EffectScope; result: T } {
  const scope = effectScope();
  const result = scope.run(setup)!;

  return { scope, result };
}

async function flushMicrotasks (): Promise<void> {
  for (let index = 0; index < 8; index++) {
    await Promise.resolve();
  }
}

const handler = vi.fn();

beforeEach(() => {
  cacheMocks.queryCache.mockReset().mockResolvedValue(undefined);
  cacheMocks.setCache.mockReset().mockResolvedValue(undefined);
  cacheMocks.invalidateCache.mockReset().mockResolvedValue(undefined);
});

describe("useAlovaPagination（Vue）fork 行为", () => {
  it("发送成功后写入 ref 状态、pageCount 与 isLastPage", async () => {
    const pager = createPager(async () => ({ data: [{ id: 1 }, { id: 2 }], total: 25 }));
    const { result } = runInScope(() => useAlovaPagination(pager as never, { immediate: false }));

    await result.send();

    expect(result.page.value).toBe(1);
    expect(result.pageSize.value).toBe(10);
    expect(result.data.value).toEqual([{ id: 1 }, { id: 2 }]);
    expect(result.total.value).toBe(25);
    expect(result.pageCount.value).toBe(3);
    expect(result.isLastPage.value).toBe(false);
    expect("onSuccess" in result).toBe(false);
    expect(result.generation).toBeDefined();
  });

  it("page ref 变化经适配层触发请求，append 模式拼接数据", async () => {
    const pager = createPager(async (page) => ({
      data: page === 1 ? [{ id: 1 }, { id: 2 }] : [{ id: 3 }, { id: 4 }],
      total: 4,
    }));
    const { result } = runInScope(() => useAlovaPagination(pager as never, {
      immediate: false,
      append: true,
      initialPageSize: 2,
    }));

    await result.send();
    result.page.value = 2;
    await nextTick();
    await flushMicrotasks();

    expect(pager).toHaveBeenCalledWith(2, 2);
    expect(result.data.value).toEqual([{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }]);
  });

  it("存在 watchingStates 时翻页按 page 索引处理，append 数据保留", async () => {
    const keyword = ref("a");
    const pager = createPager(async (page) => ({
      data: page === 1 ? [{ id: 1 }, { id: 2 }] : [{ id: 3 }, { id: 4 }],
      total: 4,
    }));
    const { result } = runInScope(() => useAlovaPagination(pager as never, {
      immediate: false,
      append: true,
      initialPageSize: 2,
      preloadPreviousPage: false,
      preloadNextPage: false,
      watchingStates: [keyword],
    }));

    await result.send();
    result.page.value = 2;
    await nextTick();
    await flushMicrotasks();

    expect(result.page.value).toBe(2);
    expect(pager).toHaveBeenLastCalledWith(2, 2);
    expect(result.data.value).toEqual([{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }]);
  });

  it("watchingStates 变化重置 initialPage，flush sync 不重复发送", async () => {
    const keyword = ref("a");
    const pager = createPager(async (page) => ({
      data: page === 1 ? [{ id: 1 }, { id: 2 }] : [{ id: 3 }, { id: 4 }],
      total: 4,
    }));
    const { result } = runInScope(() => useAlovaPagination(pager as never, {
      immediate: false,
      append: true,
      initialPage: 1,
      initialPageSize: 2,
      preloadPreviousPage: false,
      preloadNextPage: false,
      watchingStates: [keyword],
    }));

    await result.send();
    result.page.value = 2;
    await nextTick();
    await flushMicrotasks();
    expect(result.data.value).toEqual([{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }]);
    const pageOneCalls = pager.mock.calls.filter(([page]) => page === 1).length;

    keyword.value = "b";
    await nextTick();
    await flushMicrotasks();

    expect(result.page.value).toBe(1);
    expect(pager.mock.calls.filter(([page]) => page === 1)).toHaveLength(pageOneCalls + 1);
    expect(result.data.value).toEqual([{ id: 1 }, { id: 2 }]);
  });

  it("存在 watchingStates 时 pageSize 变化按 pageSize 索引发送", async () => {
    const keyword = ref("a");
    const pager = createPager(async () => ({ data: [{ id: 1 }], total: 10 }));
    const { result } = runInScope(() => useAlovaPagination(pager as never, {
      immediate: false,
      initialPageSize: 2,
      preloadPreviousPage: false,
      preloadNextPage: false,
      watchingStates: [keyword],
    }));

    await result.send();
    result.pageSize.value = 4;
    await nextTick();
    await flushMicrotasks();

    expect(result.pageSize.value).toBe(4);
    expect(pager).toHaveBeenLastCalledWith(1, 4);
  });

  it("显式共享 generation：与 useAlovaRequest 的 send 互相作废", async () => {
    const requestGate = createDeferred<Row>();
    client.dispatch = vi.fn(() => requestGate.promise);
    const pageGate = createDeferred<PageResponse>();
    const pager = createPager(async () => pageGate.promise);
    const generation = createRequestGeneration();
    const paginationSuccess = vi.fn();

    const { result } = runInScope(() => ({
      request: useAlovaRequest(handler as never, { immediate: false, generation }),
      pagination: useAlovaPagination(pager as never, { immediate: false, generation, onSuccess: paginationSuccess }),
    }));

    const requestSend = result.request.send();
    const paginationSend = result.pagination.send();

    pageGate.resolve({ data: [{ id: 9 }], total: 1 });
    await expect(paginationSend).resolves.toEqual({
      stale: false,
      value: { data: [{ id: 9 }], total: 1 },
    });
    requestGate.resolve({ id: 1 });
    await expect(requestSend).resolves.toEqual({ stale: true });

    expect(result.request.data.value).toBeUndefined();
    expect(result.pagination.data.value).toEqual([{ id: 9 }]);
    expect(paginationSuccess).toHaveBeenCalledTimes(1);
  });

  it("显式共享 generation：pagination 被后发 request.send 作废，晚到不写状态", async () => {
    const requestGate = createDeferred<Row>();
    client.dispatch = vi.fn(() => requestGate.promise);
    const pageGate = createDeferred<PageResponse>();
    const pager = createPager(async () => pageGate.promise);
    const generation = createRequestGeneration();
    const paginationSuccess = vi.fn();

    const { result } = runInScope(() => ({
      request: useAlovaRequest(handler as never, { immediate: false, generation }),
      pagination: useAlovaPagination(pager as never, { immediate: false, generation, onSuccess: paginationSuccess }),
    }));

    const paginationSend = result.pagination.send();
    const requestSend = result.request.send();

    requestGate.resolve({ id: 2 });
    await requestSend;
    pageGate.resolve({ data: [{ id: 9 }], total: 1 });
    await expect(paginationSend).resolves.toEqual({ stale: true });

    expect(result.pagination.data.value).toEqual([]);
    expect(result.pagination.total.value).toBeUndefined();
    expect(paginationSuccess).not.toHaveBeenCalled();
  });

  it("作用域销毁后晚到不写状态、不触发回调", async () => {
    const gate = createDeferred<PageResponse>();
    const pager = createPager(async () => gate.promise);
    const onSuccess = vi.fn();
    const { scope, result } = runInScope(() => useAlovaPagination(pager as never, {
      immediate: false,
      onSuccess,
    }));

    const send = result.send();
    scope.stop();
    gate.resolve({ data: [{ id: 1 }], total: 1 });

    await expect(send).resolves.toEqual({ stale: true });
    expect(onSuccess).not.toHaveBeenCalled();
  });

  it("immediate 默认发送一次，immediate:false 不发送", async () => {
    const defaultPager = createPager(async () => ({ data: [], total: 0 }));
    runInScope(() => useAlovaPagination(defaultPager as never));
    await flushMicrotasks();
    expect(defaultPager).toHaveBeenCalledTimes(1);

    const lazyPager = createPager(async () => ({ data: [], total: 0 }));
    runInScope(() => useAlovaPagination(lazyPager as never, { immediate: false }));
    await flushMicrotasks();
    expect(lazyPager).not.toHaveBeenCalled();
  });

  it("缺省 debounce：同批先 pageSize 后 page 只发送一次且取最终值", async () => {
    const pager = createPager(async () => ({ data: [{ id: 1 }], total: 10 }));
    const { result } = runInScope(() => useAlovaPagination(pager as never, {
      immediate: false,
      initialPageSize: 2,
      preloadPreviousPage: false,
      preloadNextPage: false,
    }));

    await result.send();
    const before = pager.mock.calls.length;
    result.pageSize.value = 4;
    result.page.value = 2;
    await flushMicrotasks();

    expect(pager).toHaveBeenCalledTimes(before + 1);
    expect(pager).toHaveBeenLastCalledWith(2, 4);
  });

  it("缺省 debounce：同批先 page 后 pageSize 只发送一次且取最终值", async () => {
    const pager = createPager(async () => ({ data: [{ id: 1 }], total: 10 }));
    const { result } = runInScope(() => useAlovaPagination(pager as never, {
      immediate: false,
      initialPageSize: 2,
      preloadPreviousPage: false,
      preloadNextPage: false,
    }));

    await result.send();
    const before = pager.mock.calls.length;
    result.page.value = 2;
    result.pageSize.value = 4;
    await flushMicrotasks();

    expect(pager).toHaveBeenCalledTimes(before + 1);
    expect(pager).toHaveBeenLastCalledWith(2, 4);
  });

  it("缺省 debounce：update 同时写 pageSize 与 page 只发送一次且取最终值", async () => {
    const pager = createPager(async () => ({ data: [{ id: 1 }], total: 10 }));
    const { result } = runInScope(() => useAlovaPagination(pager as never, {
      immediate: false,
      initialPageSize: 2,
      preloadPreviousPage: false,
      preloadNextPage: false,
    }));

    await result.send();
    const before = pager.mock.calls.length;
    result.update({ pageSize: 4, page: 2 });
    await flushMicrotasks();

    expect(pager).toHaveBeenCalledTimes(before + 1);
    expect(pager).toHaveBeenLastCalledWith(2, 4);
  });

  it("单值正数 debounce：任意顺序同批赋值只发送一次且取最终值", async () => {
    vi.useFakeTimers();

    const firstPager = createPager(async () => ({ data: [{ id: 1 }], total: 10 }));
    const { result: first } = runInScope(() => useAlovaPagination(firstPager as never, {
      immediate: false,
      initialPageSize: 2,
      preloadPreviousPage: false,
      preloadNextPage: false,
      debounce: 1,
    }));
    await first.send();
    const firstBefore = firstPager.mock.calls.length;
    first.pageSize.value = 4;
    first.page.value = 2;
    await vi.advanceTimersByTimeAsync(1);
    expect(firstPager).toHaveBeenCalledTimes(firstBefore + 1);
    expect(firstPager).toHaveBeenLastCalledWith(2, 4);

    const secondPager = createPager(async () => ({ data: [{ id: 1 }], total: 10 }));
    const { result: second } = runInScope(() => useAlovaPagination(secondPager as never, {
      immediate: false,
      initialPageSize: 2,
      preloadPreviousPage: false,
      preloadNextPage: false,
      debounce: 1,
    }));
    await second.send();
    const secondBefore = secondPager.mock.calls.length;
    second.page.value = 2;
    second.pageSize.value = 4;
    await vi.advanceTimersByTimeAsync(1);
    expect(secondPager).toHaveBeenCalledTimes(secondBefore + 1);
    expect(secondPager).toHaveBeenLastCalledWith(2, 4);

    vi.useRealTimers();
  });

  it("作用域销毁取消同批挂起的发送", async () => {
    const pager = createPager(async () => ({ data: [{ id: 1 }], total: 10 }));
    const { scope, result } = runInScope(() => useAlovaPagination(pager as never, {
      immediate: false,
      initialPageSize: 2,
      preloadPreviousPage: false,
      preloadNextPage: false,
    }));

    await result.send();
    const before = pager.mock.calls.length;
    result.page.value = 2;
    scope.stop();
    await flushMicrotasks();

    expect(pager).toHaveBeenCalledTimes(before);
  });
});
