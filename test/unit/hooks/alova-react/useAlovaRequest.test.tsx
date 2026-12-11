import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { createRequestGeneration, type GenerationResult } from "../../../../packages/hooks/src/alova/generation";
import { useAlovaRequest } from "../../../../packages/hooks/src/alova-react/useAlovaRequest";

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

const handler = vi.fn();

describe("useAlovaRequest 代次行为", () => {
  it("默认独立：同组件两个 hook 各自 send 互不作废", async () => {
    const firstGate = createDeferred<string>();
    const secondGate = createDeferred<string>();
    client.dispatch = vi.fn((key: string) => (key === "first" ? firstGate.promise : secondGate.promise));
    const onFirstSuccess = vi.fn();
    const onSecondSuccess = vi.fn();

    const { result } = renderHook(() => ({
      first: useAlovaRequest(handler as never, { immediate: false, onSuccess: onFirstSuccess }),
      second: useAlovaRequest(handler as never, { immediate: false, onSuccess: onSecondSuccess }),
    }));

    let firstSend!: Promise<GenerationResult<string>>;
    let secondSend!: Promise<GenerationResult<string>>;
    await act(async () => {
      firstSend = result.current.first.send("first");
      secondSend = result.current.second.send("second");
    });

    await act(async () => {
      firstGate.resolve("first-data");
      await firstSend;
    });
    expect(result.current.first.data).toBe("first-data");
    expect(onFirstSuccess).toHaveBeenCalledTimes(1);
    expect(onSecondSuccess).not.toHaveBeenCalled();

    await act(async () => {
      secondGate.resolve("second-data");
      await secondSend;
    });
    expect(result.current.second.data).toBe("second-data");
    expect(onSecondSuccess).toHaveBeenCalledTimes(1);
    expect(onFirstSuccess).toHaveBeenCalledTimes(1);
  });

  it("连续 send：晚到成功不写状态、不触发回调", async () => {
    const slowGate = createDeferred<string>();
    const fastGate = createDeferred<string>();
    client.dispatch = vi.fn((key: string) => (key === "slow" ? slowGate.promise : fastGate.promise));
    const onSuccess = vi.fn();
    const onComplete = vi.fn();

    const { result } = renderHook(() => useAlovaRequest(handler as never, { immediate: false, onSuccess, onComplete }));

    let slowSend!: Promise<GenerationResult<string>>;
    let fastSend!: Promise<GenerationResult<string>>;
    await act(async () => {
      slowSend = result.current.send("slow");
      fastSend = result.current.send("fast");
    });

    await act(async () => {
      fastGate.resolve("fast-data");
      await expect(fastSend).resolves.toEqual({ stale: false, value: "fast-data" });
    });
    expect(result.current.data).toBe("fast-data");
    expect(result.current.loading).toBe(false);
    expect(onSuccess).toHaveBeenCalledTimes(1);

    await act(async () => {
      slowGate.resolve("slow-data");
      await expect(slowSend).resolves.toEqual({ stale: true });
    });
    expect(result.current.data).toBe("fast-data");
    expect(result.current.loading).toBe(false);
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

    const { result } = renderHook(() => useAlovaRequest(handler as never, { immediate: false, onError, onComplete }));

    let lateSend!: Promise<GenerationResult<string>>;
    let fastSend!: Promise<GenerationResult<string>>;
    await act(async () => {
      lateSend = result.current.send("late");
      fastSend = result.current.send("fast");
    });

    await act(async () => {
      fastGate.resolve("fast-data");
      await fastSend;
    });
    expect(onComplete).toHaveBeenCalledTimes(1);

    await act(async () => {
      lateGate.reject(error);
      await expect(lateSend).rejects.toBe(error);
    });
    expect(result.current.error).toBeUndefined();
    expect(result.current.data).toBe("fast-data");
    expect(onError).not.toHaveBeenCalled();
    expect(onComplete).toHaveBeenCalledTimes(1);
  });

  it("loading 只反映最新代次，晚到不清 loading", async () => {
    const slowGate = createDeferred<string>();
    const fastGate = createDeferred<string>();
    client.dispatch = vi.fn((key: string) => (key === "slow" ? slowGate.promise : fastGate.promise));

    const { result } = renderHook(() => useAlovaRequest(handler as never, { immediate: false }));

    let slowSend!: Promise<GenerationResult<string>>;
    let fastSend!: Promise<GenerationResult<string>>;
    await act(async () => {
      slowSend = result.current.send("slow");
      fastSend = result.current.send("fast");
    });
    expect(result.current.loading).toBe(true);

    await act(async () => {
      fastGate.resolve("fast-data");
      await fastSend;
    });
    expect(result.current.loading).toBe(false);

    await act(async () => {
      slowGate.resolve("slow-data");
      await slowSend;
    });
    expect(result.current.loading).toBe(false);
  });

  it("晚到完成不清更新代次的 loading", async () => {
    const slowGate = createDeferred<string>();
    const fastGate = createDeferred<string>();
    client.dispatch = vi.fn((key: string) => (key === "slow" ? slowGate.promise : fastGate.promise));

    const { result } = renderHook(() => useAlovaRequest(handler as never, { immediate: false }));

    let slowSend!: Promise<GenerationResult<string>>;
    let fastSend!: Promise<GenerationResult<string>>;
    await act(async () => {
      slowSend = result.current.send("slow");
      fastSend = result.current.send("fast");
    });

    await act(async () => {
      slowGate.resolve("slow-data");
      await expect(slowSend).resolves.toEqual({ stale: true });
    });
    expect(result.current.loading).toBe(true);
    expect(result.current.data).toBeUndefined();

    await act(async () => {
      fastGate.resolve("fast-data");
      await expect(fastSend).resolves.toEqual({ stale: false, value: "fast-data" });
    });
    expect(result.current.loading).toBe(false);
    expect(result.current.data).toBe("fast-data");
  });

  it("卸载后晚到：状态与回调不动，send 返回 stale", async () => {
    const gate = createDeferred<string>();
    client.dispatch = vi.fn(() => gate.promise);
    const onSuccess = vi.fn();
    const onError = vi.fn();
    const onComplete = vi.fn();

    const { result, unmount } = renderHook(() => useAlovaRequest(handler as never, {
      immediate: false,
      onSuccess,
      onError,
      onComplete,
    }));

    let send!: Promise<GenerationResult<string>>;
    await act(async () => {
      send = result.current.send();
    });

    unmount();

    await act(async () => {
      gate.resolve("late-data");
      await expect(send).resolves.toEqual({ stale: true });
    });
    expect(onSuccess).not.toHaveBeenCalled();
    expect(onError).not.toHaveBeenCalled();
    expect(onComplete).not.toHaveBeenCalled();
  });

  it("invalidate 后可重新开代；dispose 后不执行", async () => {
    client.dispatch = vi.fn(async (key: string) => key);
    const { result } = renderHook(() => useAlovaRequest(handler as never, { immediate: false }));

    act(() => {
      result.current.invalidate();
    });
    await act(async () => {
      await expect(result.current.send("reopened")).resolves.toEqual({ stale: false, value: "reopened" });
    });

    act(() => {
      result.current.generation.dispose();
    });
    await act(async () => {
      await expect(result.current.send("ignored")).resolves.toEqual({ stale: true });
    });
    expect(client.dispatch).toHaveBeenCalledTimes(1);
  });

  it("暴露 generation，且不暴露三回调", () => {
    const { result } = renderHook(() => useAlovaRequest(handler as never, { immediate: false }));

    expect(result.current.generation).toBeDefined();
    expect("onSuccess" in result.current).toBe(false);
    expect("onError" in result.current).toBe(false);
    expect("onComplete" in result.current).toBe(false);
  });

  it("immediate 默认自动发一次，immediate:false 不发", async () => {
    client.dispatch = vi.fn(async () => "auto");

    const auto = renderHook(() => useAlovaRequest(handler as never));
    await act(async () => {
      await Promise.resolve();
    });
    expect(client.dispatch).toHaveBeenCalledTimes(1);
    expect(auto.result.current.data).toBe("auto");
    auto.unmount();

    client.dispatch = vi.fn(async () => "manual");
    const manual = renderHook(() => useAlovaRequest(handler as never, { immediate: false }));
    await act(async () => {
      await Promise.resolve();
    });
    expect(client.dispatch).not.toHaveBeenCalled();
    manual.unmount();
  });
});

describe("useAlovaRequest 显式共享", () => {
  it("同组件两个 hook 传同一 generation 时互相作废", async () => {
    const firstGate = createDeferred<string>();
    const secondGate = createDeferred<string>();
    client.dispatch = vi.fn((key: string) => (key === "first" ? firstGate.promise : secondGate.promise));
    const onFirstSuccess = vi.fn();
    const onSecondSuccess = vi.fn();

    const generation = createRequestGeneration();
    const { result } = renderHook(() => ({
      first: useAlovaRequest(handler as never, { immediate: false, generation, onSuccess: onFirstSuccess }),
      second: useAlovaRequest(handler as never, { immediate: false, generation, onSuccess: onSecondSuccess }),
    }));

    let firstSend!: Promise<GenerationResult<string>>;
    let secondSend!: Promise<GenerationResult<string>>;
    await act(async () => {
      firstSend = result.current.first.send("first");
      secondSend = result.current.second.send("second");
    });

    await act(async () => {
      secondGate.resolve("second-data");
      await expect(secondSend).resolves.toEqual({ stale: false, value: "second-data" });
    });
    await act(async () => {
      firstGate.resolve("first-data");
      await expect(firstSend).resolves.toEqual({ stale: true });
    });
    expect(onFirstSuccess).not.toHaveBeenCalled();
    expect(onSecondSuccess).toHaveBeenCalledTimes(1);
  });

  it("track 与 hook send 互相作废", async () => {
    const generation = createRequestGeneration();
    const sendGate = createDeferred<string>();
    const trackGate = createDeferred<string>();
    client.dispatch = vi.fn(() => sendGate.promise);

    const { result } = renderHook(() => useAlovaRequest(handler as never, { immediate: false, generation }));

    let send!: Promise<GenerationResult<string>>;
    await act(async () => {
      send = result.current.send();
    });

    const track = generation.track(async () => trackGate.promise);
    await act(async () => {
      sendGate.resolve("send-data");
      await expect(send).resolves.toEqual({ stale: true });
    });

    await act(async () => {
      trackGate.resolve("track-data");
      await expect(track).resolves.toEqual({ stale: false, value: "track-data" });
    });
  });

  it("不传 generation 的两个 hook 与 track 互不影响", async () => {
    const generation = createRequestGeneration();
    const gate = createDeferred<string>();
    client.dispatch = vi.fn(() => gate.promise);

    const { result } = renderHook(() => useAlovaRequest(handler as never, { immediate: false }));

    let send!: Promise<GenerationResult<string>>;
    await act(async () => {
      send = result.current.send();
      await generation.track(async () => "track-data");
    });

    await act(async () => {
      gate.resolve("send-data");
      await expect(send).resolves.toEqual({ stale: false, value: "send-data" });
    });
    expect(result.current.data).toBe("send-data");
  });
});
