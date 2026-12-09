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

  it("@pawover/kit/hooks/alova should be importable", async () => {
    const mod = await import("@pawover/kit/hooks/alova");
    expect(mod).toBeDefined();
  });

  it("@pawover/kit/hooks/generation should expose the generation API", async () => {
    const mod = await import("@pawover/kit/hooks/generation");
    expect(typeof mod.createRequestGeneration).toBe("function");
  });

  it("entry/hooks-generation should re-export the generation API", async () => {
    const mod = await import("../../../entry/hooks-generation.js");
    expect(typeof mod.createRequestGeneration).toBe("function");
  });

  it("@pawover/kit/hooks/generation/vue should expose useRequestGeneration", async () => {
    const mod = await import("@pawover/kit/hooks/generation/vue");
    expect(typeof mod.useRequestGeneration).toBe("function");
  });

  it("entry/hooks-generation-vue should re-export useRequestGeneration", async () => {
    const mod = await import("../../../entry/hooks-generation-vue.js");
    expect(typeof mod.useRequestGeneration).toBe("function");
  });

  it("@pawover/kit/hooks/alova-vue should expose the Vue alova hooks", async () => {
    const mod = await import("@pawover/kit/hooks/alova-vue");
    expect(typeof mod.useAlovaRequest).toBe("function");
    expect(typeof mod.useAlovaPagination).toBe("function");
    expect(typeof mod.useAlovaWatcher).toBe("function");
    expect(typeof mod.useRequestGeneration).toBe("function");
  });

  it("entry/hooks-alova-vue should re-export the Vue alova hooks", async () => {
    const mod = await import("../../../entry/hooks-alova-vue.js");
    expect(typeof mod.useAlovaRequest).toBe("function");
    expect(typeof mod.useAlovaPagination).toBe("function");
    expect(typeof mod.useAlovaWatcher).toBe("function");
    expect(typeof mod.useRequestGeneration).toBe("function");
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
