import { createApp, effectScope, type EffectScope } from "vue";
import { describe, expect, it, vi } from "vitest";
import type { GenerationResult } from "../../../../packages/hooks/src/alova/generation";
import { createRequestGeneration } from "../../../../packages/hooks/src/alova/generation";
import { useAlovaRequest } from "../../../../packages/hooks/src/alova-vue/useAlovaRequest";

const client = vi.hoisted(() => ({
  dispatch: undefined as undefined | ((...args: any[]) => Promise<any>),
}));

vi.mock("alova/client", () => ({
  useRequest: () => ({
    send: (...args: any[]) => client.dispatch!(...args),
    abort: vi.fn(async () => {}),
  }),
}));

interface Deferred<T> {
  promise: Promise<T>;
  resolve: (value: T | PromiseLike<T>) => void;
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

function runInScope<T> (setup: () => T): { scope: EffectScope; result: T } {
  const scope = effectScope();
  const result = scope.run(setup)!;

  return { scope, result };
}

function mountComponent<T> (setup: () => T): { result: T; unmount: () => void } {
  let result!: T;
  const app = createApp({
    setup () {
      result = setup();

      return () => null;
    },
  });
  app.mount(document.createElement("div"));

  return { result, unmount: () => app.unmount() };
}

async function flushMicrotasks (): Promise<void> {
  for (let index = 0; index < 6; index++) {
    await Promise.resolve();
  }
}

const handler = vi.fn();

describe("useAlovaRequest 代次行为", () => {
  it("默认独立：同一作用域两个 hook 各自 send 互不作废", async () => {
    const firstGate = createDeferred<string>();
    const secondGate = createDeferred<string>();
    client.dispatch = vi.fn((key: string) => (key === "first" ? firstGate.promise : secondGate.promise));
    const onFirstSuccess = vi.fn();
    const onSecondSuccess = vi.fn();

    const { result } = runInScope(() => ({
      first: useAlovaRequest(handler as never, { immediate: false, onSuccess: onFirstSuccess }),
      second: useAlovaRequest(handler as never, { immediate: false, onSuccess: onSecondSuccess }),
    }));

    const firstSend = result.first.send("first");
    const secondSend = result.second.send("second");

    firstGate.resolve("first-data");
    await expect(firstSend).resolves.toEqual({ stale: false, value: "first-data" });
    expect(result.first.data.value).toBe("first-data");
    expect(onFirstSuccess).toHaveBeenCalledTimes(1);
    expect(onSecondSuccess).not.toHaveBeenCalled();

    secondGate.resolve("second-data");
    await expect(secondSend).resolves.toEqual({ stale: false, value: "second-data" });
    expect(result.second.data.value).toBe("second-data");
    expect(onSecondSuccess).toHaveBeenCalledTimes(1);
  });

  it("连续 send：晚到成功不写状态、不触发回调", async () => {
    const slowGate = createDeferred<string>();
    const fastGate = createDeferred<string>();
    client.dispatch = vi.fn((key: string) => (key === "slow" ? slowGate.promise : fastGate.promise));
    const onSuccess = vi.fn();
    const onComplete = vi.fn();

    const { result } = runInScope(() => useAlovaRequest(handler as never, { immediate: false, onSuccess, onComplete }));

    const slowSend = result.send("slow");
    const fastSend = result.send("fast");

    fastGate.resolve("fast-data");
    await expect(fastSend).resolves.toEqual({ stale: false, value: "fast-data" });
    expect(result.data.value).toBe("fast-data");
    expect(result.loading.value).toBe(false);
    expect(onSuccess).toHaveBeenCalledTimes(1);

    slowGate.resolve("slow-data");
    await expect(slowSend).resolves.toEqual({ stale: true });
    expect(result.data.value).toBe("fast-data");
    expect(result.loading.value).toBe(false);
    expect(onSuccess).toHaveBeenCalledTimes(1);
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it("晚到失败：按原错误对象 reject，不写 error、不触发 onError / onComplete", async () => {
    const lateGate = createDeferred<string>();
    const fastGate = createDeferred<string>();
    client.dispatch = vi.fn((key: string) => (key === "late" ? lateGate.promise : fastGate.promise));
    const error = new Error("late failure");
    const onError = vi.fn();
    const onComplete = vi.fn();

    const { result } = runInScope(() => useAlovaRequest(handler as never, { immediate: false, onError, onComplete }));

    const lateSend = result.send("late");
    const fastSend = result.send("fast");

    fastGate.resolve("fast-data");
    await fastSend;
    expect(onComplete).toHaveBeenCalledTimes(1);

    lateGate.reject(error);
    await expect(lateSend).rejects.toBe(error);
    expect(result.error.value).toBeUndefined();
    expect(result.data.value).toBe("fast-data");
    expect(onError).not.toHaveBeenCalled();
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it("loading 只反映最新代次，晚到不清 loading", async () => {
    const slowGate = createDeferred<string>();
    const fastGate = createDeferred<string>();
    client.dispatch = vi.fn((key: string) => (key === "slow" ? slowGate.promise : fastGate.promise));

    const { result } = runInScope(() => useAlovaRequest(handler as never, { immediate: false }));

    const slowSend = result.send("slow");
    const fastSend = result.send("fast");
    expect(result.loading.value).toBe(true);

    fastGate.resolve("fast-data");
    await fastSend;
    expect(result.loading.value).toBe(false);

    slowGate.resolve("slow-data");
    await slowSend;
    expect(result.loading.value).toBe(false);
  });

  it("晚到完成不清更新代次的 loading", async () => {
    const slowGate = createDeferred<string>();
    const fastGate = createDeferred<string>();
    client.dispatch = vi.fn((key: string) => (key === "slow" ? slowGate.promise : fastGate.promise));

    const { result } = runInScope(() => useAlovaRequest(handler as never, { immediate: false }));

    const slowSend = result.send("slow");
    const fastSend = result.send("fast");

    slowGate.resolve("slow-data");
    await expect(slowSend).resolves.toEqual({ stale: true });
    expect(result.loading.value).toBe(true);
    expect(result.data.value).toBeUndefined();

    fastGate.resolve("fast-data");
    await expect(fastSend).resolves.toEqual({ stale: false, value: "fast-data" });
    expect(result.loading.value).toBe(false);
    expect(result.data.value).toBe("fast-data");
  });

  it("作用域销毁后晚到：状态与回调不动，send 返回 stale", async () => {
    const gate = createDeferred<string>();
    client.dispatch = vi.fn(() => gate.promise);
    const onSuccess = vi.fn();
    const onError = vi.fn();
    const onComplete = vi.fn();

    const { scope, result } = runInScope(() => useAlovaRequest(handler as never, {
      immediate: false,
      onSuccess,
      onError,
      onComplete,
    }));

    const send = result.send();
    scope.stop();

    gate.resolve("late-data");
    await expect(send).resolves.toEqual({ stale: true });
    expect(result.data.value).toBeUndefined();
    expect(result.loading.value).toBe(true);
    expect(onSuccess).not.toHaveBeenCalled();
    expect(onError).not.toHaveBeenCalled();
    expect(onComplete).not.toHaveBeenCalled();
  });

  it("invalidate 后可重新开代；dispose 后不执行", async () => {
    client.dispatch = vi.fn(async (key: string) => key);
    const { result } = runInScope(() => useAlovaRequest(handler as never, { immediate: false }));

    result.invalidate();
    await expect(result.send("reopened")).resolves.toEqual({ stale: false, value: "reopened" });

    result.generation.dispose();
    await expect(result.send("ignored")).resolves.toEqual({ stale: true });
    expect(client.dispatch).toHaveBeenCalledTimes(1);
  });

  it("暴露 generation，且不暴露三回调", () => {
    const { result } = runInScope(() => useAlovaRequest(handler as never, { immediate: false }));

    expect(result.generation).toBeDefined();
    expect("onSuccess" in result).toBe(false);
    expect("onError" in result).toBe(false);
    expect("onComplete" in result).toBe(false);
  });

  it("immediate 默认在挂载时自动发一次，immediate:false 不发", async () => {
    client.dispatch = vi.fn(async () => "auto");

    const auto = mountComponent(() => useAlovaRequest(handler as never));
    await flushMicrotasks();
    expect(client.dispatch).toHaveBeenCalledTimes(1);
    expect(auto.result.data.value).toBe("auto");
    auto.unmount();

    client.dispatch = vi.fn(async () => "manual");
    const manual = mountComponent(() => useAlovaRequest(handler as never, { immediate: false }));
    await flushMicrotasks();
    expect(client.dispatch).not.toHaveBeenCalled();
    manual.unmount();
  });
});

describe("useAlovaRequest 显式共享", () => {
  it("track 与 hook send 互相作废", async () => {
    const generation = createRequestGeneration();
    const sendGate = createDeferred<string>();
    const trackGate = createDeferred<string>();
    client.dispatch = vi.fn(() => sendGate.promise);

    const { result } = runInScope(() => useAlovaRequest(handler as never, { immediate: false, generation }));

    const send = result.send();
    const track = generation.track(async () => trackGate.promise);

    sendGate.resolve("send-data");
    await expect(send).resolves.toEqual({ stale: true });

    trackGate.resolve("track-data");
    await expect(track).resolves.toEqual({ stale: false, value: "track-data" });
  });

  it("不传 generation 的两个 hook 与外部 track 互不影响", async () => {
    const generation = createRequestGeneration();
    const gate = createDeferred<string>();
    client.dispatch = vi.fn(() => gate.promise);

    const { result } = runInScope(() => useAlovaRequest(handler as never, { immediate: false }));

    const send: Promise<GenerationResult<string>> = result.send();
    await expect(generation.track(async () => "track-data")).resolves.toEqual({ stale: false, value: "track-data" });

    gate.resolve("send-data");
    await expect(send).resolves.toEqual({ stale: false, value: "send-data" });
    expect(result.data.value).toBe("send-data");
  });
});
