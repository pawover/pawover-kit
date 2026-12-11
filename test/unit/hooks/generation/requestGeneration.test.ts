import { describe, expect, it, vi } from "vitest";
import { createRequestGeneration } from "../../../../packages/hooks/src/alova/generation";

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

describe("createRequestGeneration", () => {
  it("track 后发者作废前发", async () => {
    const generation = createRequestGeneration();
    const slow = createDeferred<string>();

    const first = generation.track(async () => slow.promise);
    const second = generation.track(async () => "second");

    await expect(second).resolves.toEqual({ stale: false, value: "second" });
    slow.resolve("first");
    await expect(first).resolves.toEqual({ stale: true });
  });

  it("invalidate 后可重新开代；dispose 后不执行并返回 stale", async () => {
    const generation = createRequestGeneration();
    const inFlight = createDeferred<string>();
    const first = generation.track(async () => inFlight.promise);

    generation.invalidate();
    const reopened = vi.fn(async () => "reopened");

    await expect(generation.track(reopened)).resolves.toEqual({ stale: false, value: "reopened" });
    expect(reopened).toHaveBeenCalledTimes(1);

    inFlight.resolve("late");
    await expect(first).resolves.toEqual({ stale: true });

    generation.dispose();
    const afterDispose = vi.fn(async () => "never");

    await expect(generation.track(afterDispose)).resolves.toEqual({ stale: true });
    await expect(generation.run(afterDispose)).resolves.toEqual({ stale: true });
    expect(afterDispose).not.toHaveBeenCalled();
    expect(generation.isCurrent()).toBe(false);
  });

  it("ctx.isCurrent 绑定本次，被取代后返回 false", async () => {
    const generation = createRequestGeneration();
    const gate = createDeferred<void>();
    const observed: boolean[] = [];

    const first = generation.track(async (ctx) => {
      observed.push(ctx.isCurrent());
      await gate.promise;
      observed.push(ctx.isCurrent());
    });

    await generation.track(async () => "replacement");
    gate.resolve();

    await expect(first).resolves.toEqual({ stale: true });
    expect(observed).toEqual([true, false]);
  });

  it("run 的探针随代次失效，isCurrent 反映有效代次", async () => {
    const generation = createRequestGeneration();
    expect(generation.isCurrent()).toBe(false);

    const gate = createDeferred<void>();
    const observed: boolean[] = [];

    const pending = generation.run(async (isCurrent) => {
      observed.push(isCurrent());
      await gate.promise;
      observed.push(isCurrent());
    });

    expect(generation.isCurrent()).toBe(true);
    await generation.run(async () => "replacement");
    gate.resolve();

    await expect(pending).resolves.toEqual({ stale: true });
    expect(observed).toEqual([true, false]);

    generation.invalidate();
    expect(generation.isCurrent()).toBe(false);
  });

  it("任务抛错按原对象 reject，含 stale", async () => {
    const generation = createRequestGeneration();
    const error = new Error("boom");

    await expect(generation.track(async () => {
      throw error;
    })).rejects.toBe(error);

    const trackGate = createDeferred<void>();
    const staleTrack = generation.track(async () => {
      await trackGate.promise;
      throw error;
    });
    await generation.track(async () => "replacement");
    trackGate.resolve();
    await expect(staleTrack).rejects.toBe(error);

    const runGate = createDeferred<void>();
    const staleRun = generation.run(async () => {
      await runGate.promise;
      throw error;
    });
    await generation.run(async () => "replacement");
    runGate.resolve();
    await expect(staleRun).rejects.toBe(error);
  });

  it("ctx.set(refLike, value) 当前代写入，stale 不写", async () => {
    const generation = createRequestGeneration();
    const state = { value: 0 };

    await generation.track(async (ctx) => {
      ctx.set(state, 1);
    });
    expect(state.value).toBe(1);

    const gate = createDeferred<void>();
    const stale = generation.track(async (ctx) => {
      await gate.promise;
      ctx.set(state, 2);
    });
    await generation.track(async () => "replacement");
    gate.resolve();

    await expect(stale).resolves.toEqual({ stale: true });
    expect(state.value).toBe(1);
  });

  it("ctx.set(setter, value | updater) 当前代调用，stale 不调用", async () => {
    const generation = createRequestGeneration();
    const setState = vi.fn();

    await generation.track(async (ctx) => {
      ctx.set(setState, 1);
    });
    expect(setState).toHaveBeenLastCalledWith(1);

    const updater = (prev: number) => prev + 1;
    await generation.track(async (ctx) => {
      ctx.set(setState, updater);
    });
    expect(setState).toHaveBeenLastCalledWith(updater);

    const staleSetter = vi.fn();
    const gate = createDeferred<void>();
    const stale = generation.track(async (ctx) => {
      await gate.promise;
      ctx.set(staleSetter, 2);
    });
    await generation.track(async () => "replacement");
    gate.resolve();

    await stale;
    expect(staleSetter).not.toHaveBeenCalled();
  });

  it("ctx.commit 当前代执行返回 true，stale 返回 false，异常原样抛出", async () => {
    const generation = createRequestGeneration();
    const commit = vi.fn();

    await expect(generation.track(async ctx => ctx.commit(commit))).resolves.toEqual({ stale: false, value: true });
    expect(commit).toHaveBeenCalledTimes(1);

    const gate = createDeferred<void>();
    let staleCommit: boolean | undefined;
    const stale = generation.track(async (ctx) => {
      await gate.promise;
      staleCommit = ctx.commit(commit);
    });
    await generation.track(async () => "replacement");
    gate.resolve();

    await expect(stale).resolves.toEqual({ stale: true });
    expect(staleCommit).toBe(false);
    expect(commit).toHaveBeenCalledTimes(1);

    const error = new Error("commit failed");
    await expect(generation.track(async (ctx) => {
      ctx.commit(() => {
        throw error;
      });
    })).rejects.toBe(error);
  });

  it("run 与 track 共用序号，后发者作废前发", async () => {
    const generation = createRequestGeneration();
    const runGate = createDeferred<number>();

    const pendingRun = generation.run(async () => runGate.promise);
    const trackResult = generation.track(async () => "track");

    await expect(trackResult).resolves.toEqual({ stale: false, value: "track" });
    runGate.resolve(1);
    await expect(pendingRun).resolves.toEqual({ stale: true });

    const other = createRequestGeneration();
    const trackGate = createDeferred<number>();
    const pendingTrack = other.track(async () => trackGate.promise);
    const runResult = other.run(async () => "run");

    await expect(runResult).resolves.toEqual({ stale: false, value: "run" });
    trackGate.resolve(2);
    await expect(pendingTrack).resolves.toEqual({ stale: true });
  });

  it("多实例互不干扰", async () => {
    const first = createRequestGeneration();
    const second = createRequestGeneration();
    const gate = createDeferred<void>();

    const pending = first.track(async () => {
      await gate.promise;
      return "first";
    });

    await expect(second.track(async () => "second")).resolves.toEqual({ stale: false, value: "second" });
    expect(first.isCurrent()).toBe(true);
    expect(second.isCurrent()).toBe(true);

    gate.resolve();
    await expect(pending).resolves.toEqual({ stale: false, value: "first" });
  });
});
