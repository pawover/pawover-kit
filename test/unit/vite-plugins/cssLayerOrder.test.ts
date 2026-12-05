import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createPluginCssLayerOrder, DEFAULT_CSS_LAYER_ORDER_ATTRIBUTE, readCssLayerStatement, validateCssLayerStatement } from "@pawover/kit-vite-plugins";
import type { CssLayerOrderOptions } from "@pawover/kit-vite-plugins";
import type { HtmlTagDescriptor, ResolvedConfig } from "vite";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

interface CssLayerOrderPlugin {
  name: string;
  configResolved: (config: ResolvedConfig) => void;
  transformIndexHtml: { order: string; handler: () => HtmlTagDescriptor[] };
}

let directory = "";
let cssFile = "";

beforeEach(() => {
  directory = mkdtempSync(join(tmpdir(), "kit-css-layer-order-"));
  cssFile = join(directory, "index.css");
});

afterEach(() => {
  rmSync(directory, { force: true, recursive: true });
});

function fakeConfig (root: string): ResolvedConfig {
  return { root } as ResolvedConfig;
}

function loadPlugin (options: CssLayerOrderOptions): CssLayerOrderPlugin {
  return createPluginCssLayerOrder(options) as unknown as CssLayerOrderPlugin;
}

function captureError (run: () => unknown): Error {
  try {
    run();
  } catch (error) {
    return error as Error;
  }

  throw new Error("预期抛出异常");
}

describe("DEFAULT_CSS_LAYER_ORDER_ATTRIBUTE", () => {
  it("默认为 data-css-layer-order", () => {
    expect(DEFAULT_CSS_LAYER_ORDER_ATTRIBUTE).toBe("data-css-layer-order");
  });
});

describe("validateCssLayerStatement", () => {
  it("必需层齐全且顺序正确时通过", () => {
    expect(() => {
      validateCssLayerStatement("@layer theme, base, components, vendor, utilities;", ["vendor", "utilities"]);
    }).not.toThrow();
  });

  it("未传 requiredLayers 时只解析声明，不校验层", () => {
    expect(() => {
      validateCssLayerStatement("@layer utilities, vendor;");
    }).not.toThrow();
  });

  it("显式空 requiredLayers 不做层校验", () => {
    expect(() => {
      validateCssLayerStatement("@layer utilities, vendor;", []);
    }).not.toThrow();
  });

  it("缺少必需层时抛错，信息含层名与声明原文", () => {
    const error = captureError(() => {
      validateCssLayerStatement("@layer theme, base, utilities;", ["vendor", "utilities"]);
    });

    expect(error.message).toContain(`缺少层 "vendor"`);
    expect(error.message).toContain("@layer theme, base, utilities;");
  });

  it("必需层逆序时抛错，信息含两个层名与声明原文", () => {
    const error = captureError(() => {
      validateCssLayerStatement("@layer base, vendor, utilities;", ["vendor", "base"]);
    });

    expect(error.message).toContain(`"base" 排在必需层 "vendor" 之前`);
    expect(error.message).toContain("@layer base, vendor, utilities;");
  });

  it("多层必需层中任意中间层逆序都报错", () => {
    const error = captureError(() => {
      validateCssLayerStatement("@layer base, utilities, components;", ["base", "components", "utilities"]);
    });

    expect(error.message).toContain(`"utilities" 排在必需层 "components" 之前`);
  });

  it("按完整层名匹配，不把 vendor-extra 当作 vendor", () => {
    const error = captureError(() => {
      validateCssLayerStatement("@layer base, vendor-extra;", ["vendor"]);
    });

    expect(error.message).toContain(`缺少层 "vendor"`);
  });

  it("单个必需层只校验存在性", () => {
    expect(() => {
      validateCssLayerStatement("@layer utilities, base;", ["base"]);
    }).not.toThrow();
  });
});

describe("readCssLayerStatement", () => {
  it("返回文件中首条 @layer 声明原文", () => {
    writeFileSync(cssFile, "/* lead */\n@layer theme, base, vendor, utilities;\n.foo { color: red; }\n");

    expect(readCssLayerStatement(cssFile, ["vendor", "utilities"])).toBe("@layer theme, base, vendor, utilities;");
  });

  it("文件不存在时抛错，信息含文件路径", () => {
    expect(() => readCssLayerStatement(cssFile)).toThrow(cssFile);
  });

  it("文件缺少 @layer 声明时抛错，信息含文件路径", () => {
    writeFileSync(cssFile, ".foo { color: red; }\n");

    expect(() => readCssLayerStatement(cssFile)).toThrow(`${cssFile} 缺少 @layer 声明`);
  });

  it("层校验失败时抛错，信息同时含文件路径与声明原文", () => {
    writeFileSync(cssFile, "@layer theme, base, utilities;\n");

    const error = captureError(() => readCssLayerStatement(cssFile, ["vendor"]));

    expect(error.message).toContain(cssFile);
    expect(error.message).toContain("@layer theme, base, utilities;");
  });
});

describe("createPluginCssLayerOrder", () => {
  it("默认插件名与 post 注入顺序", () => {
    const plugin = loadPlugin({ cssFile: "index.css" });

    expect(plugin.name).toBe("pawover:css-layer-order");
    expect(plugin.transformIndexHtml.order).toBe("post");
  });

  it("插件名与属性名可配置", () => {
    const plugin = loadPlugin({ attribute: "data-custom-order", cssFile: "index.css", pluginName: "custom:css-layer-order" });

    expect(plugin.name).toBe("custom:css-layer-order");
    expect(plugin.transformIndexHtml.order).toBe("post");
  });

  it("自定义属性名写入注入标签 attrs", () => {
    writeFileSync(cssFile, "@layer vendor;\n");

    const plugin = loadPlugin({ attribute: "data-custom-order", cssFile: "index.css" });
    plugin.configResolved(fakeConfig(directory));

    expect(plugin.transformIndexHtml.handler()[0]?.attrs).toEqual({ "data-custom-order": "" });
  });

  it("注入 head 首位的内联 style 标签", () => {
    writeFileSync(cssFile, "@layer theme, base, vendor, utilities;\n");

    const plugin = loadPlugin({ cssFile: "index.css" });
    plugin.configResolved(fakeConfig(directory));

    expect(plugin.transformIndexHtml.handler()).toEqual([
      {
        tag: "style",
        children: "@layer theme, base, vendor, utilities;",
        attrs: { [DEFAULT_CSS_LAYER_ORDER_ATTRIBUTE]: "" },
        injectTo: "head-prepend",
      },
    ]);
  });

  it("按项目根解析相对 cssFile", () => {
    const root = join(directory, "project");
    mkdirSync(join(root, "styles"), { recursive: true });
    writeFileSync(join(root, "styles", "index.css"), "@layer vendor, utilities;\n");

    const plugin = loadPlugin({ cssFile: "styles/index.css" });
    plugin.configResolved(fakeConfig(root));

    expect(plugin.transformIndexHtml.handler()[0]?.children).toBe("@layer vendor, utilities;");
  });

  it("transformIndexHtml 每次重新读取声明", () => {
    writeFileSync(cssFile, "@layer vendor;\n");

    const plugin = loadPlugin({ cssFile: "index.css" });
    plugin.configResolved(fakeConfig(directory));

    expect(plugin.transformIndexHtml.handler()[0]?.children).toBe("@layer vendor;");

    writeFileSync(cssFile, "@layer vendor, utilities;\n");

    expect(plugin.transformIndexHtml.handler()[0]?.children).toBe("@layer vendor, utilities;");
  });

  it("configResolved 在文件缺失时立即抛错", () => {
    const plugin = loadPlugin({ cssFile: "missing.css" });

    expect(() => {
      plugin.configResolved(fakeConfig(directory));
    }).toThrow(join(directory, "missing.css"));
  });

  it("configResolved 在层序错误时立即抛错，信息含声明原文", () => {
    writeFileSync(cssFile, "@layer utilities, vendor;\n");

    const plugin = loadPlugin({ cssFile: "index.css", requiredLayers: ["vendor", "utilities"] });

    const error = captureError(() => {
      plugin.configResolved(fakeConfig(directory));
    });

    expect(error.message).toContain(`"utilities" 排在必需层 "vendor" 之前`);
    expect(error.message).toContain("@layer utilities, vendor;");
  });
});
