import { effectScope, type EffectScope } from "vue";
import { beforeEach, describe, expect, it, vi } from "vitest";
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

const handler = vi.fn();

beforeEach(() => {
  client.dispatch = undefined;
});

describe("跨作用域与嵌套的代次共享", () => {
  it("同作用域显式共享：传同一 generation 时互相作废", async () => {
    const firstGate = createDeferred<string>();
    const secondGate = createDeferred<string>();
    client.dispatch = vi.fn((key: string) => (key === "first" ? firstGate.promise : secondGate.promise));
    const generation = createRequestGeneration();
    const onFirstSuccess = vi.fn();

    const { result } = runInScope(() => ({
      first: useAlovaRequest(handler as never, { immediate: false, generation, onSuccess: onFirstSuccess }),
      second: useAlovaRequest(handler as never, { immediate: false, generation }),
    }));

    const firstSend = result.first.send("first");
    const secondSend = result.second.send("second");

    secondGate.resolve("second-data");
    await expect(secondSend).resolves.toEqual({ stale: false, value: "second-data" });
    firstGate.resolve("first-data");
    await expect(firstSend).resolves.toEqual({ stale: true });
    expect(onFirstSuccess).not.toHaveBeenCalled();
    expect(result.second.data.value).toBe("second-data");
  });

  it("跨作用域默认隔离：两个 hook 各自 send 互不作废", async () => {
    const firstGate = createDeferred<string>();
    const secondGate = createDeferred<string>();
    client.dispatch = vi.fn((key: string) => (key === "first" ? firstGate.promise : secondGate.promise));

    const first = runInScope(() => useAlovaRequest(handler as never, { immediate: false }));
    const second = runInScope(() => useAlovaRequest(handler as never, { immediate: false }));

    const firstSend = first.result.send("first");
    const secondSend = second.result.send("second");

    firstGate.resolve("first-data");
    secondGate.resolve("second-data");
    await expect(firstSend).resolves.toEqual({ stale: false, value: "first-data" });
    await expect(secondSend).resolves.toEqual({ stale: false, value: "second-data" });
    expect(first.result.data.value).toBe("first-data");
    expect(second.result.data.value).toBe("second-data");
  });

  it("跨作用域显式共享：传同一 generation 时互相作废", async () => {
    const firstGate = createDeferred<string>();
    const secondGate = createDeferred<string>();
    client.dispatch = vi.fn((key: string) => (key === "first" ? firstGate.promise : secondGate.promise));
    const generation = createRequestGeneration();
    const onFirstSuccess = vi.fn();

    const first = runInScope(() => useAlovaRequest(handler as never, {
      immediate: false,
      generation,
      onSuccess: onFirstSuccess,
    }));
    const second = runInScope(() => useAlovaRequest(handler as never, { immediate: false, generation }));

    const firstSend = first.result.send("first");
    const secondSend = second.result.send("second");

    secondGate.resolve("second-data");
    await secondSend;
    firstGate.resolve("first-data");
    await expect(firstSend).resolves.toEqual({ stale: true });
    expect(onFirstSuccess).not.toHaveBeenCalled();
    expect(second.result.data.value).toBe("second-data");
  });

  it("嵌套不继承：子作用域不传 generation 时与父作用域独立", async () => {
    const parentGate = createDeferred<string>();
    const childGate = createDeferred<string>();
    client.dispatch = vi.fn((key: string) => (key === "parent" ? parentGate.promise : childGate.promise));

    const parentScope = effectScope();
    const { parent, child } = parentScope.run(() => {
      const parentHook = useAlovaRequest(handler as never, { immediate: false });
      const childScope = effectScope();
      const childHook = childScope.run(() => useAlovaRequest(handler as never, { immediate: false }))!;

      return { parent: parentHook, child: childHook };
    })!;

    const parentSend = parent.send("parent");
    const childSend = child.send("child");

    childGate.resolve("child-data");
    parentGate.resolve("parent-data");
    await expect(parentSend).resolves.toEqual({ stale: false, value: "parent-data" });
    await expect(childSend).resolves.toEqual({ stale: false, value: "child-data" });
  });

  it("嵌套显式传参后共享", async () => {
    const parentGate = createDeferred<string>();
    const childGate = createDeferred<string>();
    client.dispatch = vi.fn((key: string) => (key === "parent" ? parentGate.promise : childGate.promise));
    const generation = createRequestGeneration();

    const parentScope = effectScope();
    const { parent, child } = parentScope.run(() => {
      const parentHook = useAlovaRequest(handler as never, { immediate: false, generation });
      const childScope = effectScope();
      const childHook = childScope.run(() => useAlovaRequest(handler as never, { immediate: false, generation }))!;

      return { parent: parentHook, child: childHook };
    })!;

    const parentSend = parent.send("parent");
    const childSend = child.send("child");

    childGate.resolve("child-data");
    await childSend;
    parentGate.resolve("parent-data");
    await expect(parentSend).resolves.toEqual({ stale: true });
  });

  it("显式传入 generation 时作用域销毁不作废代次", async () => {
    const gate = createDeferred<string>();
    client.dispatch = vi.fn(() => gate.promise);
    const generation = createRequestGeneration();

    const { scope, result } = runInScope(() => useAlovaRequest(handler as never, { immediate: false, generation }));
    const send = result.send();

    scope.stop();
    gate.resolve("still-current");

    await expect(send).resolves.toEqual({ stale: false, value: "still-current" });
    expect(result.data.value).toBe("still-current");
  });
});
