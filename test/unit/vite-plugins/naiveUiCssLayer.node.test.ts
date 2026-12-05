import { describe, expect, it } from "vitest";

describe("vite-plugins 入口在非 DOM 环境", () => {
  it("导入主入口与 naive 子入口均不抛错", async () => {
    await expect(import("@pawover/kit-vite-plugins")).resolves.toBeDefined();
    await expect(import("@pawover/kit-vite-plugins/naive-ui-css-layer")).resolves.toBeDefined();
  });

  it("子入口安装为 no-op，不访问 DOM", async () => {
    const { createNaiveUiCssLayerPlugin, installNaiveUiCssLayer } = await import("@pawover/kit-vite-plugins/naive-ui-css-layer");

    expect(typeof document).toBe("undefined");
    expect(() => {
      installNaiveUiCssLayer({ dev: true });
    }).not.toThrow();
    expect(() => {
      createNaiveUiCssLayerPlugin({ dev: true }).install();
    }).not.toThrow();
  });
});
