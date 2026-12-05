import { createNaiveUiCssLayerPlugin, installNaiveUiCssLayer } from "@pawover/kit-vite-plugins/naive-ui-css-layer";
import { afterEach, describe, expect, it, vi } from "vitest";

const LAYER_PREFIX = "@layer vendor";
const LAYER_ORDER_STATEMENT = "@layer theme, base, components, vendor, utilities;";
const ORDER_ATTRIBUTE = "data-css-layer-order";
const OBSERVER_STARTED_FLAG = Symbol.for("pawover:naive-ui-css-layer:observer-started");

function createStyle (cssrId?: string): HTMLStyleElement {
  const style = document.createElement("style");

  if (cssrId !== undefined) {
    style.setAttribute("cssr-id", cssrId);
  }

  document.head.append(style);

  return style;
}

function mountOrderStyle (): HTMLStyleElement {
  const style = document.createElement("style");
  style.setAttribute(ORDER_ATTRIBUTE, "");
  style.textContent = LAYER_ORDER_STATEMENT;
  document.head.prepend(style);

  return style;
}

function countLayers (style: HTMLStyleElement): number {
  return (style.textContent ?? "").split(LAYER_PREFIX).length - 1;
}

function findTextContentDescriptor (): PropertyDescriptor | undefined {
  let proto: object | null = HTMLStyleElement.prototype;

  while (proto !== null) {
    const descriptor = Object.getOwnPropertyDescriptor(proto, "textContent");

    if (descriptor !== undefined) {
      return descriptor;
    }

    proto = Object.getPrototypeOf(proto);
  }

  return undefined;
}

function flushObserver (): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, 0);
  });
}

afterEach(() => {
  Reflect.deleteProperty(HTMLStyleElement.prototype, "textContent");
  Reflect.deleteProperty(document.head, "insertBefore");
  Reflect.deleteProperty(document, OBSERVER_STARTED_FLAG);
  document.head.innerHTML = "";
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("installNaiveUiCssLayer", () => {
  it("把目标样式内容包进 vendor 层", () => {
    installNaiveUiCssLayer();

    const style = createStyle("c1");
    style.textContent = ".n-select{width:100%}";

    expect(style.textContent).toBe(`@layer vendor {\n.n-select{width:100%}\n}`);
  });

  it("非目标样式内容原样透传", () => {
    installNaiveUiCssLayer();

    const style = createStyle();
    style.textContent = ".plain{color:red}";

    expect(style.textContent).toBe(".plain{color:red}");
  });

  it("重复写入不叠加层包裹", () => {
    installNaiveUiCssLayer();

    const style = createStyle("c3");
    style.textContent = ".a{color:red}";
    style.textContent = ".b{color:blue}";

    expect(countLayers(style)).toBe(1);
    expect(style.textContent).toBe(`@layer vendor {\n.b{color:blue}\n}`);
  });

  it("回填安装前已存在的样式，已包裹的不重复包裹", () => {
    const stale = createStyle("c4");
    stale.textContent = ".stale{color:red}";

    const layered = createStyle("c4-layered");
    layered.textContent = `${LAYER_PREFIX} {\n.layered{color:blue}\n}`;

    installNaiveUiCssLayer();

    expect(stale.textContent).toBe(`@layer vendor {\n.stale{color:red}\n}`);
    expect(countLayers(layered)).toBe(1);
  });

  it("前导空白或注释不破坏幂等判定", () => {
    installNaiveUiCssLayer();

    const style = createStyle("c5");
    style.textContent = "  /* 主题覆盖 */ @layer vendor {\n.kept{color:red}\n}";

    expect(countLayers(style)).toBe(1);
    expect(style.textContent).toContain("/* 主题覆盖 */");
  });

  it("空内容不回填层块", () => {
    const empty = createStyle("c6");
    empty.textContent = "";

    installNaiveUiCssLayer();

    expect(empty.textContent).toBe("");
  });

  it("空内容写入不包裹", () => {
    installNaiveUiCssLayer();

    const style = createStyle("c7");
    style.textContent = "   ";

    expect(countLayers(style)).toBe(0);
    expect(style.textContent?.trim()).toBe("");
  });

  it("null 透传为空串", () => {
    installNaiveUiCssLayer();

    const style = createStyle("c8");
    style.textContent = ".a{color:red}";
    style.textContent = null;

    expect(style.textContent).toBe("");
  });

  it("非 string 值透传", () => {
    installNaiveUiCssLayer();

    const style = createStyle("c9");
    Reflect.set(style, "textContent", 42);

    expect(style.textContent).toBe("42");
  });

  it("取不到原生访问器时告警并放弃安装", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const descriptor = vi.spyOn(Object, "getOwnPropertyDescriptor").mockReturnValue(undefined);

    expect(() => {
      installNaiveUiCssLayer({ dev: true });
    }).not.toThrow();

    expect(warn).toHaveBeenCalledOnce();
    expect(warn.mock.calls[0]?.[0]).toContain("textContent");

    descriptor.mockRestore();

    const style = createStyle("c10");
    style.textContent = ".plain{color:red}";

    expect(style.textContent).toBe(".plain{color:red}");
  });

  it("dev 未开启时取不到访问器静默放弃，不告警", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const descriptor = vi.spyOn(Object, "getOwnPropertyDescriptor").mockReturnValue(undefined);

    expect(() => {
      installNaiveUiCssLayer();
    }).not.toThrow();

    descriptor.mockRestore();
    expect(warn).not.toHaveBeenCalled();
  });

  it("layerName、selector 与 attribute 可配置", () => {
    const orderStyle = document.createElement("style");
    orderStyle.setAttribute("data-custom-order", "");
    orderStyle.textContent = LAYER_ORDER_STATEMENT;
    document.head.prepend(orderStyle);

    installNaiveUiCssLayer({ attribute: "data-custom-order", layerName: "naive", selector: "style[data-custom]" });

    const style = document.createElement("style");
    style.setAttribute("data-custom", "");
    document.head.append(style);
    style.textContent = ".n{color:red}";

    expect(style.textContent).toBe(`@layer naive {\n.n{color:red}\n}`);

    const binder = document.createElement("style");
    binder.setAttribute("data-custom", "");
    document.head.insertBefore(binder, orderStyle);

    const children = Array.from(document.head.children);

    expect(children[0]).toBe(orderStyle);
    expect(children[1]).toBe(binder);
  });
});

describe("层序声明保持首位", () => {
  it("样式插到声明之前时改插到声明之后", () => {
    const orderStyle = mountOrderStyle();
    installNaiveUiCssLayer();

    const afterOrder = document.createElement("meta");
    afterOrder.setAttribute("name", "probe-after-order");
    document.head.append(afterOrder);

    const binder = document.createElement("style");
    binder.setAttribute("cssr-id", "binder");
    binder.textContent = ".binder{position:absolute}";

    document.head.insertBefore(binder, orderStyle);

    const children = Array.from(document.head.children);

    expect(children[0]).toBe(orderStyle);
    expect(children.indexOf(binder)).toBe(1);
    expect(children.indexOf(binder)).toBeLessThan(children.indexOf(afterOrder));
    expect(binder.textContent?.startsWith(LAYER_PREFIX)).toBe(true);
  });

  it("安装前已排在声明之前的样式被移回声明之后", () => {
    const orderStyle = mountOrderStyle();

    const binder = document.createElement("style");
    binder.setAttribute("cssr-id", "binder");
    binder.textContent = ".binder{position:absolute}";
    document.head.insertBefore(binder, orderStyle);

    installNaiveUiCssLayer();

    const children = Array.from(document.head.children);

    expect(children[0]).toBe(orderStyle);
    expect(children[1]).toBe(binder);
    expect(binder.textContent?.startsWith(LAYER_PREFIX)).toBe(true);
  });

  it("rel 不是 stylesheet 的 link 不被重定向", () => {
    const orderStyle = mountOrderStyle();
    installNaiveUiCssLayer();

    const icon = document.createElement("link");
    icon.setAttribute("rel", "icon");
    icon.setAttribute("href", "/favicon.ico");

    document.head.insertBefore(icon, orderStyle);

    const children = Array.from(document.head.children);

    expect(children[0]).toBe(icon);
  });

  it("非样式表节点插到声明之前不受影响", () => {
    const orderStyle = mountOrderStyle();
    installNaiveUiCssLayer();

    const meta = document.createElement("meta");
    meta.setAttribute("name", "probe");
    document.head.insertBefore(meta, orderStyle);

    const children = Array.from(document.head.children);

    expect(children[0]).toBe(meta);
    expect(children[1]).toBe(orderStyle);
  });

  it("rel 为 stylesheet 的 link 插到声明前时同样改插到声明之后", () => {
    const orderStyle = mountOrderStyle();
    installNaiveUiCssLayer();

    const link = document.createElement("link");
    link.setAttribute("rel", "stylesheet");
    link.setAttribute("href", "/app.css");

    document.head.insertBefore(link, orderStyle);

    const children = Array.from(document.head.children);

    expect(children[0]).toBe(orderStyle);
    expect(children[1]).toBe(link);
  });

  it("重复安装不替换已有的 insertBefore 补丁", () => {
    mountOrderStyle();
    installNaiveUiCssLayer();

    const patched = document.head.insertBefore;

    installNaiveUiCssLayer();

    expect(document.head.insertBefore).toBe(patched);
  });
});

describe("包裹判定", () => {
  it("前缀相似的 vendor-extra 不被当成已包裹", () => {
    installNaiveUiCssLayer();

    const style = createStyle("c11");
    style.textContent = "@layer vendor-extra { .a{color:red} }";

    expect(style.textContent).toBe(`@layer vendor {\n@layer vendor-extra { .a{color:red} }\n}`);
  });

  it("保留原生访问器的 enumerable 标记", () => {
    const native = findTextContentDescriptor();

    installNaiveUiCssLayer();

    const patched = Object.getOwnPropertyDescriptor(HTMLStyleElement.prototype, "textContent");

    expect(patched?.enumerable).toBe(native?.enumerable ?? false);
  });
});

describe("dev 自检", () => {
  it("dev 默认关闭时不注册 observer、不告警", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const observe = vi.spyOn(MutationObserver.prototype, "observe");

    installNaiveUiCssLayer();

    expect(observe).not.toHaveBeenCalled();

    document.head.insertAdjacentHTML("beforeend", '<style cssr-id="raw">.raw{color:red}</style>');
    await flushObserver();

    expect(warn).not.toHaveBeenCalled();
  });

  it("dev 重复安装只注册一次 observer", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    mountOrderStyle();

    installNaiveUiCssLayer({ dev: true });
    installNaiveUiCssLayer({ dev: true });

    document.head.insertAdjacentHTML("beforeend", '<style cssr-id="raw">.raw{color:red}</style>');
    await flushObserver();

    expect(warn).toHaveBeenCalledOnce();
  });

  it("自检触发后再次安装不重新注册 observer", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const observe = vi.spyOn(MutationObserver.prototype, "observe");

    mountOrderStyle();
    installNaiveUiCssLayer({ dev: true });
    expect(observe).toHaveBeenCalledTimes(1);

    document.head.insertAdjacentHTML("beforeend", '<style cssr-id="first">.first{color:red}</style>');
    await flushObserver();

    installNaiveUiCssLayer({ dev: true });
    document.head.insertAdjacentHTML("beforeend", '<style cssr-id="second">.second{color:red}</style>');
    await flushObserver();

    expect(observe).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledOnce();
  });

  it("首个目标样式落盘后，内容未包裹时告警", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    mountOrderStyle();
    createNaiveUiCssLayerPlugin({ dev: true }).install();

    document.head.insertAdjacentHTML("beforeend", '<style cssr-id="raw">.n-raw{color:red}</style>');
    await flushObserver();

    expect(warn).toHaveBeenCalledOnce();
    expect(warn.mock.calls[0]?.[0]).toContain("raw");
  });

  it("层序声明缺失时告警", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    installNaiveUiCssLayer({ dev: true });

    document.head.insertAdjacentHTML("beforeend", `<style cssr-id="ok">${LAYER_PREFIX} {\n.a{color:red}\n}</style>`);
    await flushObserver();

    expect(warn).toHaveBeenCalledOnce();
    expect(warn.mock.calls[0]?.[0]).toContain("层序声明");
  });

  it("声明之前已有样式表时告警", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    const orderStyle = mountOrderStyle();
    installNaiveUiCssLayer({ dev: true });

    const early = document.createElement("style");
    early.textContent = ".early{color:red}";
    Element.prototype.insertBefore.call(document.head, early, orderStyle);

    document.head.insertAdjacentHTML("beforeend", `<style cssr-id="ok">${LAYER_PREFIX} {\n.a{color:red}\n}</style>`);
    await flushObserver();

    expect(warn).toHaveBeenCalledOnce();
    expect(warn.mock.calls[0]?.[0]).toContain("声明之前已有样式表");
  });

  it("规则未经 textContent 写入时告警", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    mountOrderStyle();

    const empty = createStyle("empty");
    empty.textContent = "";
    Object.defineProperty(empty, "sheet", {
      configurable: true,
      value: { cssRules: [{ cssText: ".x{}" }] },
    });

    installNaiveUiCssLayer({ dev: true });

    document.head.insertAdjacentHTML("beforeend", `<style cssr-id="ok">${LAYER_PREFIX} {\n.a{color:red}\n}</style>`);
    await flushObserver();

    expect(warn).toHaveBeenCalledOnce();
    expect(warn.mock.calls[0]?.[0]).toContain("规则未经 textContent 写入");
  });

  it("样式表 rules 读取抛错时自检不中断也不误报", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    mountOrderStyle();

    const opaque = createStyle("opaque");
    opaque.textContent = "";
    Object.defineProperty(opaque, "sheet", {
      configurable: true,
      get () {
        throw new Error("cross-origin");
      },
    });

    installNaiveUiCssLayer({ dev: true });

    document.head.insertAdjacentHTML("beforeend", `<style cssr-id="ok">${LAYER_PREFIX} {\n.a{color:red}\n}</style>`);
    await flushObserver();

    expect(warn).not.toHaveBeenCalled();
  });

  it("样式均已包裹且层序正常时不告警", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    mountOrderStyle();
    installNaiveUiCssLayer({ dev: true });

    const wrapped = createStyle("wrapped");
    wrapped.textContent = `${LAYER_PREFIX} {\n.a{color:red}\n}`;
    await flushObserver();

    expect(warn).not.toHaveBeenCalled();
  });
});

describe("createNaiveUiCssLayerPlugin", () => {
  it("默认 sort 为 0 且 install 为同步函数", () => {
    const plugin = createNaiveUiCssLayerPlugin();

    expect(plugin.sort).toBe(0);
    expect(plugin.install()).toBeUndefined();
  });

  it("sort 可配置", () => {
    expect(createNaiveUiCssLayerPlugin({ sort: -10 }).sort).toBe(-10);
  });

  it("插件 install 安装运行时", () => {
    createNaiveUiCssLayerPlugin().install();

    const style = createStyle("plugin");
    style.textContent = ".plugin{color:red}";

    expect(style.textContent).toBe(`@layer vendor {\n.plugin{color:red}\n}`);
  });
});
