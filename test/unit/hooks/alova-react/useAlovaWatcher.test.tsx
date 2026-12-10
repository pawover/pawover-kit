import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { GenerationResult } from "../../../../packages/hooks/src/alova/generation";
import { useAlovaWatcher } from "../../../../packages/hooks/src/alova-react/useAlovaWatcher";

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

afterEach(() => {
  vi.useRealTimers();
});

describe("useAlovaWatcher 适配层代次", () => {
  it("默认不自动发送，状态变化经 debounce 只发最后一次", async () => {
    vi.useFakeTimers();
    client.dispatch = vi.fn(async () => "data");

    const { rerender } = renderHook(
      ({ keyword }) => useAlovaWatcher(handler as never, [keyword], { debounce: 100 }),
      { initialProps: { keyword: "a" } },
    );
    expect(client.dispatch).not.toHaveBeenCalled();

    rerender({ keyword: "b" });
    rerender({ keyword: "c" });
    expect(client.dispatch).not.toHaveBeenCalled();

    await act(async () => {
      vi.advanceTimersByTime(100);
      await Promise.resolve();
    });
    expect(client.dispatch).toHaveBeenCalledTimes(1);
  });

  it("窗口内新变化作废在途的前一代", async () => {
    vi.useFakeTimers();
    const firstGate = createDeferred<string>();
    const secondGate = createDeferred<string>();
    let callCount = 0;
    client.dispatch = vi.fn(() => (++callCount === 1 ? firstGate.promise : secondGate.promise));
    const onSuccess = vi.fn();

    const { result, rerender } = renderHook(
      ({ keyword }) => useAlovaWatcher(handler as never, [keyword], { debounce: 50, onSuccess }),
      { initialProps: { keyword: "a" } },
    );

    rerender({ keyword: "b" });
    await act(async () => {
      vi.advanceTimersByTime(50);
    });
    expect(client.dispatch).toHaveBeenCalledTimes(1);

    rerender({ keyword: "c" });
    await act(async () => {
      vi.advanceTimersByTime(50);
    });
    expect(client.dispatch).toHaveBeenCalledTimes(2);

    await act(async () => {
      secondGate.resolve("second-data");
      await Promise.resolve();
    });
    expect(result.current.data).toBe("second-data");
    expect(onSuccess).toHaveBeenCalledTimes(1);

    await act(async () => {
      firstGate.resolve("first-data");
      await Promise.resolve();
    });
    expect(result.current.data).toBe("second-data");
    expect(onSuccess).toHaveBeenCalledTimes(1);
  });

  it("immediate 默认不发送，immediate:true 自动发一次", async () => {
    client.dispatch = vi.fn(async () => "auto");

    const automatic = renderHook(() => useAlovaWatcher(handler as never, ["a"]));
    await act(async () => {
      await Promise.resolve();
    });
    expect(client.dispatch).not.toHaveBeenCalled();
    automatic.unmount();

    const immediate = renderHook(() => useAlovaWatcher(handler as never, ["a"], { immediate: true }));
    await act(async () => {
      await Promise.resolve();
    });
    expect(client.dispatch).toHaveBeenCalledTimes(1);
    expect(immediate.result.current.data).toBe("auto");
    immediate.unmount();
  });

  it("send 返回 GenerationResult，且不暴露三回调", async () => {
    client.dispatch = vi.fn(async () => "manual");
    const { result } = renderHook(() => useAlovaWatcher(handler as never, ["a"]));

    await act(async () => {
      await expect(result.current.send("manual")).resolves.toEqual({ stale: false, value: "manual" });
    });
    expect(result.current.generation).toBeDefined();
    expect("onSuccess" in result.current).toBe(false);
    expect("onError" in result.current).toBe(false);
    expect("onComplete" in result.current).toBe(false);
  });

  it("send 的返回类型为带代次结果的结果对象", () => {
    client.dispatch = vi.fn(async () => "manual");
    const { result } = renderHook(() => useAlovaWatcher(handler as never, ["a"]));

    const pending: Promise<GenerationResult<string>> = result.current.send("manual");
    expect(pending).toBeInstanceOf(Promise);
  });
});
