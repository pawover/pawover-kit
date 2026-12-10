import { effectScope } from "vue";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useRequestGeneration } from "../../../../packages/hooks/src/alova/generation/vue";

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

afterEach(() => {
  vi.restoreAllMocks();
});

describe("useRequestGeneration", () => {
  it("作用域销毁后在途 track 被作废，不写状态", async () => {
    const scope = effectScope();
    const generation = scope.run(() => useRequestGeneration())!;
    const gate = createDeferred<void>();
    const state = { value: 0 };

    const pending = generation.track(async (ctx) => {
      await gate.promise;
      ctx.set(state, 1);
      return "late";
    });

    scope.stop();
    gate.resolve();

    await expect(pending).resolves.toEqual({ stale: true });
    expect(state.value).toBe(0);
  });

  it("作用域销毁时只 invalidate，代次仍可重新开代", async () => {
    const scope = effectScope();
    const generation = scope.run(() => useRequestGeneration())!;

    scope.stop();

    await expect(generation.track(async () => "reopened")).resolves.toEqual({ stale: false, value: "reopened" });
  });

  it("无活动作用域时返回可用代次且不告警", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    const generation = useRequestGeneration();

    await expect(generation.track(async () => "ok")).resolves.toEqual({ stale: false, value: "ok" });
    expect(warn).not.toHaveBeenCalled();
  });
});
