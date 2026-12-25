import { beforeEach, describe, expect, it, vi } from "vitest";
import { createRequestGeneration } from "../../../../packages/hooks/src/alova/generation";
import { createPaginationCore, type PaginationCore } from "../../../../packages/hooks/src/alova/pagination/createPaginationCore";
import type { PaginationAdapter, PaginationState } from "../../../../packages/hooks/src/alova/pagination/types";
import { findChangedIndex } from "../../../../packages/hooks/src/alova/pagination/utils";

const cacheMocks = vi.hoisted(() => ({
  queryCache: vi.fn(),
  setCache: vi.fn(),
  invalidateCache: vi.fn(),
}));

vi.mock("../../../../packages/hooks/src/alova/pagination/cache", () => ({
  queryCache: cacheMocks.queryCache,
  setCache: cacheMocks.setCache,
  invalidateCache: cacheMocks.invalidateCache,
}));

interface TestAdapter {
  adapter: PaginationAdapter;
  mounts: Array<() => void>;
  watches: Array<{
    sources: () => readonly unknown[];
    effect: (changedIndex: number) => void;
    previous: readonly unknown[];
  }>;
  disposes: Array<() => void>;
  runMounts: () => void;
  notifyWatches: () => void;
  runDisposes: () => void;
}

function createTestAdapter (): TestAdapter {
  const mounts: Array<() => void> = [];
  const watches: TestAdapter["watches"] = [];
  const disposes: Array<() => void> = [];
  const adapter: PaginationAdapter = {
    createState<T> (initial: T | (() => T)): PaginationState<T> {
      let value = typeof initial === "function" ? (initial as () => T)() : initial;

      return {
        get exposed (): unknown {
          return value;
        },
        get value (): T {
          return value;
        },
        set value (next: T) {
          value = next;
        },
      };
    },
    createComputed<T> (compute: () => T) {
      return {
        get exposed (): unknown {
          return compute();
        },
        get value (): T {
          return compute();
        },
      };
    },
    createRefCell<T> (initial: T) {
      return { current: initial };
    },
    onMount (effect) {
      mounts.push(effect);
    },
    watch (sources, effect) {
      watches.push({ sources, effect, previous: sources() });
    },
    onDispose (effect) {
      disposes.push(effect);
    },
    readSource<T> (source: unknown): T {
      return source as T;
    },
  };

  return {
    adapter,
    mounts,
    watches,
    disposes,
    runMounts: () => mounts.forEach((effect) => effect()),
    notifyWatches: () => watches.forEach((entry) => {
      const next = entry.sources();
      const changedIndex = findChangedIndex(entry.previous, next);
      entry.previous = next;
      if (changedIndex >= 0) {
        entry.effect(changedIndex);
      }
    }),
    runDisposes: () => disposes.forEach((effect) => effect()),
  };
}

interface Row {
  id: number;
}

type SendImpl = (page: number, pageSize: number, force: boolean | undefined) => Promise<{ data: Row[]; total: number }>;

interface Harness {
  core: PaginationCore<any, Row[], any[]>;
  handler: ReturnType<typeof vi.fn>;
  calls: Array<{ page: number; pageSize: number; force: boolean | undefined }>;
  adapter: TestAdapter;
}

function createHarness (
  sendImpl: SendImpl,
  config: Record<string, unknown> = {},
  handlerWrapper?: (page: number, pageSize: number, force: boolean | undefined) => Promise<{ data: Row[]; total: number }>,
): Harness {
  const calls: Harness["calls"] = [];
  const handler = vi.fn((page: number, pageSize: number) => ({
    key: `page-${page}-${pageSize}`,
    send: vi.fn((force?: boolean) => {
      calls.push({ page, pageSize, force });
      const run = handlerWrapper ?? sendImpl;

      return run(page, pageSize, force);
    }),
    abort: vi.fn(async () => {}),
  }));
  const testAdapter = createTestAdapter();
  const core = createPaginationCore(
    handler as never,
    {
      data: (response: { data: Row[] }) => response.data,
      total: (response: { total: number }) => response.total,
      preloadPreviousPage: false,
      preloadNextPage: false,
      immediate: false,
      ...config,
    } as never,
    testAdapter.adapter,
  ) as unknown as PaginationCore<any, Row[], any[]>;

  return { core, handler, calls, adapter: testAdapter };
}

function deferred<T> (): { promise: Promise<T>; resolve: (value: T) => void; reject: (reason?: unknown) => void } {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });

  return { promise, resolve, reject };
}

async function flushMicrotasks (): Promise<void> {
  for (let index = 0; index < 8; index++) {
    await Promise.resolve();
  }
}

beforeEach(() => {
  cacheMocks.queryCache.mockReset().mockResolvedValue(undefined);
  cacheMocks.setCache.mockReset().mockResolvedValue(undefined);
  cacheMocks.invalidateCache.mockReset().mockResolvedValue(undefined);
});

describe("pagination fork 核心", () => {
  it("初始状态、pageCount 与 isLastPage 使用 total 与 pageSize 计算", () => {
    const { core } = createHarness(async () => ({ data: [], total: 0 }), {
      initialData: { data: [{ id: 1 }], total: 25 },
    });

    expect(core.page.value).toBe(1);
    expect(core.pageSize.value).toBe(10);
    expect(core.data.value).toEqual([{ id: 1 }]);
    expect(core.total.value).toBe(25);
    expect(core.pageCount.value).toBe(3);
    expect(core.isLastPage.value).toBe(false);
    expect(core.loading.value).toBe(false);
  });

  it("send 成功写入 data / total，调用 onSuccess / onComplete 并返回代次结果", async () => {
    const response = { data: [{ id: 1 }, { id: 2 }], total: 30 };
    const onSuccess = vi.fn();
    const onComplete = vi.fn();
    const { core, calls } = createHarness(async () => response, { onSuccess, onComplete });

    await expect(core.send()).resolves.toEqual({ stale: false, value: response });
    expect(calls).toEqual([{ page: 1, pageSize: 10, force: false }]);
    expect(core.data.value).toEqual(response.data);
    expect(core.total.value).toBe(30);
    expect(core.pageCount.value).toBe(3);
    expect(core.loading.value).toBe(false);
    expect(onSuccess).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it("append 模式把后续页拼接到已有数据，refresh 只替换对应页区间", async () => {
    const pages: Record<number, Row[]> = {
      1: [{ id: 1 }, { id: 2 }],
      2: [{ id: 3 }, { id: 4 }],
    };
    const { core, calls } = createHarness(
      async (page) => ({ data: pages[page]!, total: 4 }),
      { append: true, initialPageSize: 2, initialPage: 1 },
    );

    await core.send();
    core.page.value = 2;
    await core.send();
    expect(core.data.value).toEqual([{ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 }]);
    expect(core.pageCount.value).toBe(2);
    expect(core.isLastPage.value).toBe(true);

    pages[1] = [{ id: 9 }, { id: 8 }];
    await core.refresh(1);
    expect(core.data.value).toEqual([{ id: 9 }, { id: 8 }, { id: 3 }, { id: 4 }]);
    expect(calls.at(-1)).toEqual({ page: 1, pageSize: 2, force: true });
  });

  it("非 append 模式 refresh 其它页只写缓存与 onFetch*，不动主状态", async () => {
    const onFetchSuccess = vi.fn();
    const onFetchComplete = vi.fn();
    const { core, calls } = createHarness(
      async (page) => ({ data: [{ id: page }], total: 20 }),
      { onFetchSuccess, onFetchComplete },
    );

    await core.send();
    const dataBefore = core.data.value;
    const totalBefore = core.total.value;
    await core.refresh(2);

    expect(calls.at(-1)).toEqual({ page: 2, pageSize: 10, force: true });
    expect(core.data.value).toBe(dataBefore);
    expect(core.total.value).toBe(totalBefore);
    expect(core.fetching.value).toBe(false);
    expect(onFetchSuccess).toHaveBeenCalledTimes(1);
    expect(onFetchComplete).toHaveBeenCalledTimes(1);
  });

  it("insert / remove / replace 维护 data 与 total，操作回调写 status", async () => {
    const actions = {
      insert: vi.fn(async () => {}),
      remove: vi.fn(async () => {}),
      replace: vi.fn(async () => {}),
    };
    const { core } = createHarness(
      async () => ({ data: [], total: 0 }),
      {
        initialData: { data: [{ id: 1 }, { id: 2 }, { id: 3 }], total: 3 },
        actions,
      },
    );

    await core.insert({ id: 9 }, 1);
    expect(core.data.value).toEqual([{ id: 1 }, { id: 9 }, { id: 2 }, { id: 3 }]);
    expect(core.total.value).toBe(4);
    expect(actions.insert).toHaveBeenCalledWith({ id: 9 }, 1);

    const removedItem = core.data.value[2]!;
    await core.remove(removedItem);
    expect(core.data.value).toEqual([{ id: 1 }, { id: 9 }, { id: 3 }]);
    expect(core.total.value).toBe(3);
    expect(actions.remove).toHaveBeenCalledWith(removedItem);

    await core.replace({ id: 7 }, 1);
    expect(core.data.value).toEqual([{ id: 1 }, { id: 7 }, { id: 3 }]);
    expect(actions.replace).toHaveBeenCalledWith({ id: 7 }, 1);
    expect(core.status.value).toBe("");
    expect(core.removing.value).toEqual([]);
    expect(core.replacing.value).toBeUndefined();
  });

  it("actions 执行期间暴露 status / removing / replacing，结束后复位", async () => {
    const replaceGate = deferred<void>();
    const removeGate = deferred<void>();
    const actions = {
      replace: vi.fn(() => replaceGate.promise),
      remove: vi.fn(() => removeGate.promise),
    };
    const { core } = createHarness(
      async () => ({ data: [], total: 0 }),
      {
        initialData: { data: [{ id: 1 }, { id: 2 }], total: 2 },
        actions,
      },
    );

    const replacePromise = core.replace({ id: 9 }, 0);
    await flushMicrotasks();
    expect(core.status.value).toBe("replacing");
    expect(core.replacing.value).toBe(0);
    replaceGate.resolve();
    await replacePromise;
    expect(core.status.value).toBe("");
    expect(core.replacing.value).toBeUndefined();

    const removePromise = core.remove(0);
    await flushMicrotasks();
    expect(core.status.value).toBe("removing");
    expect(core.removing.value).toEqual([0]);
    removeGate.resolve();
    await removePromise;
    expect(core.status.value).toBe("");
    expect(core.removing.value).toEqual([]);
  });

  it("remove 后队列 drain 同步当前页缓存", async () => {
    const { core } = createHarness(
      async () => ({ data: [], total: 0 }),
      { initialData: { data: [{ id: 1 }, { id: 2 }], total: 2 } },
    );
    cacheMocks.setCache.mockImplementation(async (_method: unknown, updater: (data: unknown) => unknown) => {
      updater({ data: [{ id: 8 }], total: 3 });
    });

    await core.remove(0);
    await flushMicrotasks();

    expect(cacheMocks.setCache).toHaveBeenCalled();
  });

  it("reload 清空分页缓存并从第一页重新请求", async () => {
    const { core, calls } = createHarness(
      async () => ({ data: [{ id: 1 }], total: 1 }),
      { initialData: { data: [{ id: 1 }], total: 1 } },
    );

    await core.send();
    await core.reload();

    expect(cacheMocks.invalidateCache).toHaveBeenCalled();
    expect(calls.at(-1)).toEqual({ page: 1, pageSize: 10, force: false });
  });

  it("预取只写 fetching / onFetch* 与缓存，不写主状态", async () => {
    const onFetchSuccess = vi.fn();
    const onFetchComplete = vi.fn();
    const { core, calls } = createHarness(
      async (page) => ({ data: Array.from({ length: 2 }, (_, index) => ({ id: page * 10 + index })), total: 10 }),
      { onFetchSuccess, onFetchComplete, initialPageSize: 2, preloadNextPage: true },
    );

    await core.send();
    await flushMicrotasks();

    expect(calls.filter((call) => call.page === 2)).toHaveLength(1);
    expect(core.data.value).toEqual([{ id: 10 }, { id: 11 }]);
    expect(core.total.value).toBe(10);
    expect(core.fetching.value).toBe(false);
    expect(onFetchSuccess).toHaveBeenCalledTimes(1);
    expect(onFetchComplete).toHaveBeenCalledTimes(1);
  });

  it("queryCache 命中时跳过预取", async () => {
    cacheMocks.queryCache.mockResolvedValue({ data: [{ id: 99 }], total: 10 });
    const { core, calls } = createHarness(async (page) => ({ data: [{ id: page }], total: 10 }), {
      initialPageSize: 1,
      preloadNextPage: true,
    });

    await core.send();
    await flushMicrotasks();

    expect(calls.every((call) => call.page === 1)).toBe(true);
  });

  it("预取上一页由 preloadPreviousPage 控制", async () => {
    const { core, calls } = createHarness(async (page) => ({ data: [{ id: page }], total: 10 }), {
      initialPage: 2,
      initialPageSize: 1,
      preloadPreviousPage: true,
    });

    await core.send();
    await flushMicrotasks();

    expect(calls.filter((call) => call.page === 1)).toHaveLength(1);
    expect(core.data.value).toEqual([{ id: 2 }]);
  });

  it("watchingStates 变化重置到 initialPage，页面 watch 不重复发送", async () => {
    const watchingStates = ["a"];
    const { core, calls, adapter } = createHarness(async (page) => ({ data: [{ id: page }], total: 30 }), {
      initialPage: 1,
      watchingStates,
      immediate: false,
    });
    core.page.value = 2;
    adapter.notifyWatches();
    await flushMicrotasks();

    expect(core.page.value).toBe(2);
    expect(calls).toEqual([{ page: 2, pageSize: 10, force: false }]);

    watchingStates[0] = "b";
    adapter.notifyWatches();
    adapter.notifyWatches();
    await flushMicrotasks();

    expect(core.page.value).toBe(1);
    expect(calls.map((call) => call.page)).toEqual([2, 1]);
  });

  it("middleware 与 onBeforeRequest 组合后包住 Method.send", async () => {
    const order: string[] = [];
    const onBeforeRequest = vi.fn(() => order.push("before"));
    const middleware = vi.fn(async (context: { method: { key: string } }, next: () => Promise<unknown>) => {
      order.push(`middleware:${context.method.key}`);

      return next();
    });
    const { core } = createHarness(async () => ({ data: [], total: 0 }), { onBeforeRequest, middleware });

    await core.send();

    expect(order).toEqual(["before", "middleware:page-1-10"]);
    expect(middleware).toHaveBeenCalledTimes(1);
  });

  it("debounce 数组按 watchingStates / page / pageSize 的 upstream 索引取延迟", async () => {
    vi.useFakeTimers();
    const watchingStates = ["a"];
    const { core, calls, adapter } = createHarness(async (page, pageSize) => ({ data: [{ id: page }], total: 30 }), {
      watchingStates,
      debounce: [0, 50, 80],
    });

    core.page.value = 2;
    adapter.notifyWatches();
    await vi.advanceTimersByTimeAsync(49);
    expect(calls).toHaveLength(0);
    await vi.advanceTimersByTimeAsync(1);
    expect(calls).toEqual([{ page: 2, pageSize: 10, force: false }]);

    core.pageSize.value = 20;
    adapter.notifyWatches();
    await vi.advanceTimersByTimeAsync(79);
    expect(calls).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(calls.at(-1)).toEqual({ page: 2, pageSize: 20, force: false });
    vi.useRealTimers();
  });

  it("多个 watchingStates 时按被改动项的索引取 debounce 延迟", async () => {
    vi.useFakeTimers();
    const watchingStates = ["a", "b"];
    const { core, calls, adapter } = createHarness(async (page) => ({ data: [{ id: page }], total: 30 }), {
      watchingStates,
      debounce: [10, 20, 30, 40],
    });

    core.page.value = 2;
    adapter.notifyWatches();
    await vi.advanceTimersByTimeAsync(30);
    expect(calls).toEqual([{ page: 2, pageSize: 10, force: false }]);

    watchingStates[1] = "c";
    adapter.notifyWatches();
    expect(core.page.value).toBe(1);
    await vi.advanceTimersByTimeAsync(19);
    expect(calls).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(1);
    expect(calls.at(-1)).toEqual({ page: 1, pageSize: 10, force: false });
    vi.useRealTimers();
  });

  it("后发翻页作废前发：晚到不写 data / loading / total、不触发回调", async () => {
    const first = deferred<{ data: Row[]; total: number }>();
    const second = deferred<{ data: Row[]; total: number }>();
    const onSuccess = vi.fn();
    const { core } = createHarness(
      async (page) => (page === 1 ? first.promise : second.promise),
      { onSuccess },
    );

    const firstSend = core.send();
    core.page.value = 2;
    const secondSend = core.send();

    second.resolve({ data: [{ id: 2 }], total: 20 });
    await expect(secondSend).resolves.toEqual({ stale: false, value: { data: [{ id: 2 }], total: 20 } });
    first.resolve({ data: [{ id: 1 }], total: 99 });
    await expect(firstSend).resolves.toEqual({ stale: true });

    expect(core.data.value).toEqual([{ id: 2 }]);
    expect(core.total.value).toBe(20);
    expect(core.loading.value).toBe(false);
    expect(onSuccess).toHaveBeenCalledTimes(1);
  });

  it("晚到完成不清更新代次的 loading", async () => {
    const first = deferred<{ data: Row[]; total: number }>();
    const second = deferred<{ data: Row[]; total: number }>();
    const { core } = createHarness(async (page) => (page === 1 ? first.promise : second.promise));

    const firstSend = core.send();
    core.page.value = 2;
    const secondSend = core.send();

    first.resolve({ data: [{ id: 1 }], total: 99 });
    await expect(firstSend).resolves.toEqual({ stale: true });
    expect(core.loading.value).toBe(true);
    expect(core.data.value).toEqual([]);
    expect(core.total.value).toBeUndefined();

    second.resolve({ data: [{ id: 2 }], total: 20 });
    await expect(secondSend).resolves.toEqual({ stale: false, value: { data: [{ id: 2 }], total: 20 } });
    expect(core.loading.value).toBe(false);
    expect(core.data.value).toEqual([{ id: 2 }]);
    expect(core.total.value).toBe(20);
  });

  it("晚到失败按原错误对象 reject，不写 error、不触发回调", async () => {
    const first = deferred<{ data: Row[]; total: number }>();
    const second = deferred<{ data: Row[]; total: number }>();
    const onError = vi.fn();
    const thrown = new Error("late");
    const { core } = createHarness(
      async (page) => (page === 1 ? first.promise : second.promise),
      { onError },
    );

    const firstSend = core.send();
    core.page.value = 2;
    const secondSend = core.send();
    second.resolve({ data: [{ id: 2 }], total: 20 });
    await secondSend;
    first.reject(thrown);
    await expect(firstSend).rejects.toBe(thrown);

    expect(core.error.value).toBeUndefined();
    expect(onError).not.toHaveBeenCalled();
  });

  it("显式共享 generation 时与 track 互相作废", async () => {
    const generation = createRequestGeneration();
    const gate = deferred<{ data: Row[]; total: number }>();
    const { core } = createHarness(async () => gate.promise, { generation });

    const trackPromise = generation.track(async () => {
      await Promise.resolve();

      return "track-value";
    });
    const sendPromise = core.send();
    await expect(trackPromise).resolves.toEqual({ stale: true });
    gate.resolve({ data: [{ id: 1 }], total: 1 });
    await expect(sendPromise).resolves.toEqual({ stale: false, value: { data: [{ id: 1 }], total: 1 } });

    const secondGate = deferred<{ data: Row[]; total: number }>();
    const secondHarness = createHarness(async () => secondGate.promise, { generation });
    const staleSend = secondHarness.core.send();
    await expect(generation.track(async () => "newer")).resolves.toEqual({ stale: false, value: "newer" });
    secondGate.resolve({ data: [{ id: 2 }], total: 2 });
    await expect(staleSend).resolves.toEqual({ stale: true });
    expect(secondHarness.core.data.value).toEqual([]);
  });

  it("卸载 / dispose 后晚到不写状态、不触发回调", async () => {
    const gate = deferred<{ data: Row[]; total: number }>();
    const onSuccess = vi.fn();
    const { core, adapter } = createHarness(async () => gate.promise, { onSuccess });

    const pending = core.send();
    adapter.runDisposes();
    gate.resolve({ data: [{ id: 1 }], total: 1 });

    await expect(pending).resolves.toEqual({ stale: true });
    expect(core.data.value).toEqual([]);
    expect(onSuccess).not.toHaveBeenCalled();
  });

  it("immediate 默认触发一次请求", () => {
    const { adapter, calls } = createHarness(async () => ({ data: [], total: 0 }), { immediate: true });
    adapter.runMounts();
    expect(calls).toHaveLength(1);
  });

  it("缺省 debounce：同批先 pageSize 后 page 合并为一次且取最终值", async () => {
    const { core, calls, adapter } = createHarness(async () => ({ data: [{ id: 1 }], total: 10 }));

    core.pageSize.value = 20;
    adapter.notifyWatches();
    core.page.value = 2;
    adapter.notifyWatches();
    expect(calls).toHaveLength(0);
    await flushMicrotasks();

    expect(calls).toEqual([{ page: 2, pageSize: 20, force: false }]);
  });

  it("缺省 debounce：同批先 page 后 pageSize 合并为一次且取最终值", async () => {
    const { core, calls, adapter } = createHarness(async () => ({ data: [{ id: 1 }], total: 10 }));

    core.page.value = 2;
    adapter.notifyWatches();
    core.pageSize.value = 20;
    adapter.notifyWatches();
    expect(calls).toHaveLength(0);
    await flushMicrotasks();

    expect(calls).toEqual([{ page: 2, pageSize: 20, force: false }]);
  });

  it("挂起微任务期间 dispose 取消发送", async () => {
    const { core, calls, adapter } = createHarness(async () => ({ data: [{ id: 1 }], total: 10 }));

    core.pageSize.value = 20;
    adapter.notifyWatches();
    core.page.value = 2;
    adapter.notifyWatches();
    adapter.runDisposes();
    await flushMicrotasks();

    expect(calls).toHaveLength(0);
  });

  it("挂起微任务期间 abort 取消发送", async () => {
    const { core, calls, adapter } = createHarness(async () => ({ data: [{ id: 1 }], total: 10 }));

    core.pageSize.value = 20;
    adapter.notifyWatches();
    core.page.value = 2;
    adapter.notifyWatches();
    await core.abort();
    await flushMicrotasks();

    expect(calls).toHaveLength(0);
  });

  it("abort 后同批再赋值仍发送一次且取最终值", async () => {
    const gate = deferred<{ data: Row[]; total: number }>();
    const { core, calls, adapter } = createHarness(async () => gate.promise);

    void core.send();
    await flushMicrotasks();

    core.page.value = 2;
    adapter.notifyWatches();
    await flushMicrotasks();
    const before = calls.length;

    void core.abort();
    core.pageSize.value = 20;
    adapter.notifyWatches();
    await flushMicrotasks();

    expect(calls).toHaveLength(before + 1);
    expect(calls.at(-1)).toEqual({ page: 2, pageSize: 20, force: false });
  });

  it("单值正数 debounce：同批两次触发在延迟后只发一次且取最终值", async () => {
    vi.useFakeTimers();
    const { core, calls, adapter } = createHarness(async () => ({ data: [{ id: 1 }], total: 10 }), {
      debounce: 20,
    });

    core.pageSize.value = 20;
    adapter.notifyWatches();
    core.page.value = 2;
    adapter.notifyWatches();
    await vi.advanceTimersByTimeAsync(19);
    expect(calls).toHaveLength(0);
    await vi.advanceTimersByTimeAsync(1);

    expect(calls).toEqual([{ page: 2, pageSize: 20, force: false }]);
    vi.useRealTimers();
  });

  it("debounce 数组 [0, 1]：先 pageSize 后 page 只发一次且取最终值", async () => {
    vi.useFakeTimers();
    const { core, calls, adapter } = createHarness(async () => ({ data: [{ id: 1 }], total: 10 }), {
      debounce: [0, 1],
    });

    core.pageSize.value = 20;
    adapter.notifyWatches();
    core.page.value = 2;
    adapter.notifyWatches();
    await flushMicrotasks();
    expect(calls).toEqual([{ page: 2, pageSize: 20, force: false }]);
    await vi.advanceTimersByTimeAsync(5);

    expect(calls).toHaveLength(1);
    vi.useRealTimers();
  });

  it("debounce 数组 [0, 1]：先 page 后 pageSize 仍双发（数组混合延迟不合并）", async () => {
    vi.useFakeTimers();
    const { core, calls, adapter } = createHarness(async () => ({ data: [{ id: 1 }], total: 10 }), {
      debounce: [0, 1],
    });

    core.page.value = 2;
    adapter.notifyWatches();
    core.pageSize.value = 20;
    adapter.notifyWatches();
    await flushMicrotasks();
    expect(calls).toEqual([{ page: 2, pageSize: 20, force: false }]);
    await vi.advanceTimersByTimeAsync(1);

    expect(calls).toHaveLength(2);
    vi.useRealTimers();
  });
});
