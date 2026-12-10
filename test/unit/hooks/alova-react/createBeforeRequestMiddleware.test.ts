import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useAlovaRequest } from "../../../../packages/hooks/src/alova-react/useAlovaRequest";

const client = vi.hoisted(() => ({
  useRequest: vi.fn((_handler: unknown, _config?: unknown) => ({
    send: vi.fn(async () => "data"),
    abort: vi.fn(async () => {}),
  })),
}));

vi.mock("alova/client", () => ({
  useRequest: client.useRequest,
}));

const handler = vi.fn();

describe("createBeforeRequestMiddleware integration", () => {
  it("should pass onBeforeRequest to internal middleware", () => {
    const onBeforeRequest = vi.fn();

    renderHook(() => useAlovaRequest(handler as never, { immediate: false, onBeforeRequest }));

    expect(client.useRequest).toHaveBeenCalledWith(
      handler,
      expect.objectContaining({
        onBeforeRequest,
        middleware: expect.any(Function),
      }),
    );
  });

  it("should work without options", () => {
    renderHook(() => useAlovaRequest(handler as never));

    expect(client.useRequest).toHaveBeenCalledWith(
      handler,
      expect.objectContaining({ immediate: false }),
    );
  });

  it("should always disable upstream immediate and drive it in the hook", () => {
    renderHook(() => useAlovaRequest(handler as never, { immediate: true }));

    expect(client.useRequest).toHaveBeenCalledWith(
      handler,
      expect.objectContaining({ immediate: false }),
    );
  });

  it("should not pass hook callbacks to upstream", () => {
    const onSuccess = vi.fn();
    const onError = vi.fn();
    const onComplete = vi.fn();

    renderHook(() => useAlovaRequest(handler as never, { immediate: false, onSuccess, onError, onComplete }));

    const config = client.useRequest.mock.calls.at(-1)?.[1] ?? {};
    expect(config).not.toHaveProperty("onSuccess");
    expect(config).not.toHaveProperty("onError");
    expect(config).not.toHaveProperty("onComplete");
    expect(config).not.toHaveProperty("generation");
  });
});
