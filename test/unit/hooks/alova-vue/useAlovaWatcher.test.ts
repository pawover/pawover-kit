import { createApp, effectScope, nextTick, ref, type EffectScope } from "vue";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { GenerationResult } from "../../../../packages/hooks/src/alova/generation";
import { useAlovaWatcher } from "../../../../packages/hooks/src/alova-vue/useAlovaWatcher";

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

afterEach(() => {
  vi.useRealTimers();
});

describe("useAlovaWatcher 适配层代次", () => {
  it("默认不自动发送，状态变化经 debounce 只发最后一次", async () => {
    vi.useFakeTimers();
    client.dispatch = vi.fn(async () => "data");
    const keyword = ref("a");

    runInScope(() => useAlovaWatcher(handler as never, [keyword], { debounce: 100 }));
    expect(client.dispatch).not.toHaveBeenCalled();

    keyword.value = "b";
    await nextTick();
    keyword.value = "c";
    await nextTick();
    expect(client.dispatch).not.toHaveBeenCalled();

    await vi.advanceTimersByTimeAsync(100);
    expect(client.dispatch).toHaveBeenCalledTimes(1);
  });

  it("窗口内新变化作废在途的前一代", async () => {
    vi.useFakeTimers();
    const firstGate = createDeferred<string>();
    const secondGate = createDeferred<string>();
    let callCount = 0;
    client.dispatch = vi.fn(() => (++callCount === 1 ? firstGate.promise : secondGate.promise));
    const onSuccess = vi.fn();
    const keyword = ref("a");

    const { result } = runInScope(() => useAlovaWatcher(handler as never, [keyword], { debounce: 50, onSuccess }));

    keyword.value = "b";
    await nextTick();
    await vi.advanceTimersByTimeAsync(50);
    expect(client.dispatch).toHaveBeenCalledTimes(1);

    keyword.value = "c";
    await nextTick();
    await vi.advanceTimersByTimeAsync(50);
    expect(client.dispatch).toHaveBeenCalledTimes(2);

    secondGate.resolve("second-data");
    await flushMicrotasks();
    expect(result.data.value).toBe("second-data");
    expect(onSuccess).toHaveBeenCalledTimes(1);

    firstGate.resolve("first-data");
    await flushMicrotasks();
    expect(result.data.value).toBe("second-data");
    expect(onSuccess).toHaveBeenCalledTimes(1);
  });

  it("immediate 默认不发送，immediate:true 自动发一次", async () => {
    client.dispatch = vi.fn(async () => "auto");
    const keyword = ref("a");

    const automatic = mountComponent(() => useAlovaWatcher(handler as never, [keyword]));
    await flushMicrotasks();
    expect(client.dispatch).not.toHaveBeenCalled();
    automatic.unmount();

    const immediate = mountComponent(() => useAlovaWatcher(handler as never, [keyword], { immediate: true }));
    await flushMicrotasks();
    expect(client.dispatch).toHaveBeenCalledTimes(1);
    expect(immediate.result.data.value).toBe("auto");
    immediate.unmount();
  });

  it("send 返回 GenerationResult，且不暴露三回调", async () => {
    client.dispatch = vi.fn(async () => "manual");
    const keyword = ref("a");
    const { result } = runInScope(() => useAlovaWatcher(handler as never, [keyword]));

    await expect(result.send("manual")).resolves.toEqual({ stale: false, value: "manual" });
    expect(result.generation).toBeDefined();
    expect("onSuccess" in result).toBe(false);
    expect("onError" in result).toBe(false);
    expect("onComplete" in result).toBe(false);
  });

  it("send 的返回类型为带代次结果的结果对象", () => {
    client.dispatch = vi.fn(async () => "manual");
    const keyword = ref("a");
    const { result } = runInScope(() => useAlovaWatcher(handler as never, [keyword]));

    const pending: Promise<GenerationResult<string>> = result.send("manual");
    expect(pending).toBeInstanceOf(Promise);
  });
});
