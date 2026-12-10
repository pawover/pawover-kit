import { describe, expect, it } from "vitest";

describe("root package subpath exports", () => {
  it("@pawover/kit/utils should be importable", async () => {
    const mod = await import("@pawover/kit/utils");
    expect(mod).toBeDefined();
    expect(typeof mod).toBe("object");
  });

  it("@pawover/kit/utils/math should be importable", async () => {
    const mod = await import("@pawover/kit/utils/math");
    expect(mod).toBeDefined();
  });

  it("@pawover/kit/zod should be importable", async () => {
    const mod = await import("@pawover/kit/zod");
    expect(mod).toBeDefined();
  });

  it("@pawover/kit/utils/vite should be importable", async () => {
    const mod = await import("@pawover/kit/utils/vite");
    expect(mod).toBeDefined();
  });

  it("@pawover/kit/hooks/react should be importable", async () => {
    const mod = await import("@pawover/kit/hooks/react");
    expect(mod).toBeDefined();
  });

  it("@pawover/kit/hooks/alova-react should expose the React alova hooks", async () => {
    const mod = await import("@pawover/kit/hooks/alova-react");
    expect(typeof mod.useAlovaRequest).toBe("function");
    expect(typeof mod.useAlovaPagination).toBe("function");
    expect(typeof mod.useAlovaWatcher).toBe("function");
  });

  it("entry/hooks-alova-react should re-export the React alova hooks", async () => {
    const mod = await import("../../../entry/hooks-alova-react.js");
    expect(typeof mod.useAlovaRequest).toBe("function");
    expect(typeof mod.useAlovaPagination).toBe("function");
    expect(typeof mod.useAlovaWatcher).toBe("function");
  });

  it("@pawover/kit/hooks/alova-generation should expose only the generation primitives", async () => {
    const mod = await import("@pawover/kit/hooks/alova-generation");
    expect(typeof mod.createRequestGeneration).toBe("function");
    expect(mod).not.toHaveProperty("useRequestGeneration");
  });

  it("entry/hooks-alova-generation should re-export only the generation primitives", async () => {
    const mod = await import("../../../entry/hooks-alova-generation.js");
    expect(typeof mod.createRequestGeneration).toBe("function");
    expect(mod).not.toHaveProperty("useRequestGeneration");
  });

  it("@pawover/kit/hooks/alova-generation/vue should expose useRequestGeneration", async () => {
    const mod = await import("@pawover/kit/hooks/alova-generation/vue");
    expect(typeof mod.useRequestGeneration).toBe("function");
  });

  it("entry/hooks-alova-generation-vue should re-export useRequestGeneration", async () => {
    const mod = await import("../../../entry/hooks-alova-generation-vue.js");
    expect(typeof mod.useRequestGeneration).toBe("function");
  });

  it("@pawover/kit/hooks/alova-vue should expose the Vue alova hooks without useRequestGeneration", async () => {
    const mod = await import("@pawover/kit/hooks/alova-vue");
    expect(typeof mod.useAlovaRequest).toBe("function");
    expect(typeof mod.useAlovaPagination).toBe("function");
    expect(typeof mod.useAlovaWatcher).toBe("function");
    expect(mod).not.toHaveProperty("useRequestGeneration");
  });

  it("entry/hooks-alova-vue should re-export the Vue alova hooks without useRequestGeneration", async () => {
    const mod = await import("../../../entry/hooks-alova-vue.js");
    expect(typeof mod.useAlovaRequest).toBe("function");
    expect(typeof mod.useAlovaPagination).toBe("function");
    expect(typeof mod.useAlovaWatcher).toBe("function");
    expect(mod).not.toHaveProperty("useRequestGeneration");
  });

  it.each([
    "@pawover/kit/hooks/alova",
    "@pawover/kit/hooks/generation",
    "@pawover/kit/hooks/generation/vue",
    "@pawover/kit-hooks/alova",
    "@pawover/kit-hooks/generation",
    "@pawover/kit-hooks/generation/vue",
  ])("removed entry %s should not resolve", async (specifier) => {
    await expect(import(specifier)).rejects.toThrow();
  });

  it("@pawover/kit/eslint-rules should expose only named exports", async () => {
    const mod = await import("@pawover/kit/eslint-rules");
    expect(typeof mod.pawoverESLint).toBe("function");
    expect(Object.keys(mod)).not.toContain("default");
  });

  it("entry/eslint-rules should re-export only named exports", async () => {
    const mod = await import("../../../entry/eslint-rules.js");
    expect(typeof mod.pawoverESLint).toBe("function");
    expect(Object.keys(mod)).not.toContain("default");
  });

  it("entry/oxlint-rules should re-export only named exports", async () => {
    const mod = await import("../../../entry/oxlint-rules.js");
    expect(typeof mod.pawoverOxlint).toBe("function");
    expect(typeof mod.generateOxlintConfig).toBe("function");
    expect(Object.keys(mod)).not.toContain("default");
  });

  it("@pawover/kit/oxlint-rules should expose only named exports", async () => {
    const mod = await import("@pawover/kit/oxlint-rules");
    expect(typeof mod.pawoverOxlint).toBe("function");
    expect(typeof mod.generateOxlintConfig).toBe("function");
    expect(Object.keys(mod)).not.toContain("default");
  });

  it("@pawover/kit/vite-plugins should be importable", async () => {
    const mod = await import("@pawover/kit/vite-plugins");
    expect(mod).toBeDefined();
    expect(typeof mod).toBe("object");
  });

  it("@pawover/kit/vite-plugins/naive-ui-css-layer should be importable", async () => {
    const mod = await import("@pawover/kit/vite-plugins/naive-ui-css-layer");
    expect(mod).toBeDefined();
    expect(typeof mod).toBe("object");
  });
});
