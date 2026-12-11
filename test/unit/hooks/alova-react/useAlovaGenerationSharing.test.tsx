import { act, render, renderHook } from "@testing-library/react";
import { StrictMode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createRequestGeneration, type GenerationResult, type RequestGeneration } from "../../../../packages/hooks/src/alova/generation";
import { useAlovaRequest, type UseAlovaRequestResult } from "../../../../packages/hooks/src/alova-react/useAlovaRequest";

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
const results = new Map<string, UseAlovaRequestResult<any, any>>();

interface ProbeProps {
  name: string;
  generation?: RequestGeneration | undefined;
  onSuccess?: ((event: any) => void) | undefined;
}

function Probe ({ name, generation, onSuccess }: ProbeProps) {
  const result = useAlovaRequest(handler as never, { immediate: false, generation, onSuccess });
  results.set(name, result);

  return null;
}

function NestedProbes ({ generation }: { generation?: RequestGeneration }) {
  return (
    <>
      <Probe name="parent" generation={generation} />
      <div>
        <Probe name="child" generation={generation} />
      </div>
    </>
  );
}

beforeEach(() => {
  results.clear();
});

describe("跨组件与嵌套的代次共享", () => {
  it("跨组件默认隔离：两个组件各自 send 互不作废", async () => {
    const firstGate = createDeferred<string>();
    const secondGate = createDeferred<string>();
    client.dispatch = vi.fn((key: string) => (key === "first" ? firstGate.promise : secondGate.promise));

    render(
      <>
        <Probe name="first" />
        <Probe name="second" />
      </>,
    );

    let firstSend!: Promise<GenerationResult<string>>;
    let secondSend!: Promise<GenerationResult<string>>;
    await act(async () => {
      firstSend = results.get("first")!.send("first");
      secondSend = results.get("second")!.send("second");
    });

    await act(async () => {
      firstGate.resolve("first-data");
      secondGate.resolve("second-data");
      await expect(firstSend).resolves.toEqual({ stale: false, value: "first-data" });
      await expect(secondSend).resolves.toEqual({ stale: false, value: "second-data" });
    });
    expect(results.get("first")!.data).toBe("first-data");
    expect(results.get("second")!.data).toBe("second-data");
  });

  it("跨组件显式共享：传同一 generation 时互相作废", async () => {
    const firstGate = createDeferred<string>();
    const secondGate = createDeferred<string>();
    client.dispatch = vi.fn((key: string) => (key === "first" ? firstGate.promise : secondGate.promise));
    const generation = createRequestGeneration();
    const onFirstSuccess = vi.fn();

    render(
      <>
        <Probe name="first" generation={generation} onSuccess={onFirstSuccess} />
        <Probe name="second" generation={generation} />
      </>,
    );

    let firstSend!: Promise<GenerationResult<string>>;
    let secondSend!: Promise<GenerationResult<string>>;
    await act(async () => {
      firstSend = results.get("first")!.send("first");
      secondSend = results.get("second")!.send("second");
    });

    await act(async () => {
      secondGate.resolve("second-data");
      await secondSend;
      firstGate.resolve("first-data");
      await expect(firstSend).resolves.toEqual({ stale: true });
    });
    expect(onFirstSuccess).not.toHaveBeenCalled();
    expect(results.get("second")!.data).toBe("second-data");
  });

  it("嵌套不继承：子组件不传 generation 时与父组件独立", async () => {
    const parentGate = createDeferred<string>();
    const childGate = createDeferred<string>();
    client.dispatch = vi.fn((key: string) => (key === "parent" ? parentGate.promise : childGate.promise));

    render(<NestedProbes />);

    let parentSend!: Promise<GenerationResult<string>>;
    let childSend!: Promise<GenerationResult<string>>;
    await act(async () => {
      parentSend = results.get("parent")!.send("parent");
      childSend = results.get("child")!.send("child");
    });

    await act(async () => {
      childGate.resolve("child-data");
      parentGate.resolve("parent-data");
      await expect(parentSend).resolves.toEqual({ stale: false, value: "parent-data" });
      await expect(childSend).resolves.toEqual({ stale: false, value: "child-data" });
    });
  });

  it("嵌套显式传参后共享", async () => {
    const parentGate = createDeferred<string>();
    const childGate = createDeferred<string>();
    client.dispatch = vi.fn((key: string) => (key === "parent" ? parentGate.promise : childGate.promise));
    const generation = createRequestGeneration();

    render(<NestedProbes generation={generation} />);

    let parentSend!: Promise<GenerationResult<string>>;
    let childSend!: Promise<GenerationResult<string>>;
    await act(async () => {
      parentSend = results.get("parent")!.send("parent");
      childSend = results.get("child")!.send("child");
    });

    await act(async () => {
      childGate.resolve("child-data");
      await childSend;
      parentGate.resolve("parent-data");
      await expect(parentSend).resolves.toEqual({ stale: true });
    });
  });

  it("StrictMode 双挂载后默认 generation 仍可用，重渲染不重建", async () => {
    client.dispatch = vi.fn(async () => "auto-data");

    const { result, rerender } = renderHook(() => useAlovaRequest(handler as never), { wrapper: StrictMode });
    const generation = result.current.generation;

    await act(async () => {
      await Promise.resolve();
    });
    expect(result.current.data).toBe("auto-data");

    rerender();
    expect(result.current.generation).toBe(generation);
    expect(result.current.isCurrent()).toBe(true);
  });
});
