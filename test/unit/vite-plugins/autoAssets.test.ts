import { EventEmitter } from "node:events";
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { Logger, ResolvedConfig, ViteDevServer } from "vite";
import {
  createPluginAutoAssets,
  DEFAULT_ASSET_EXTENSIONS,
  DEFAULT_ASSET_TYPE_NAME,
  DEFAULT_AUTO_ASSETS_DIR,
  DEFAULT_AUTO_ASSETS_DTS,
  DEFAULT_AUTO_ASSETS_VIRTUAL_ID,
  generateAssetTypes,
  isSupportedAssetFile,
  isUsableAssetPath,
  scanAssetFiles,
  syncAssetsTypes,
  writeFileIfChanged,
} from "@pawover/kit-vite-plugins";
import type { AutoAssetsOptions } from "@pawover/kit-vite-plugins";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

interface AutoAssetsPlugin {
  name: string;
  enforce: string;
  configResolved: (config: ResolvedConfig) => void;
  buildStart: () => void;
  configureServer: (server: ViteDevServer) => void;
  buildEnd: () => void;
  resolveId: (id: string) => string | null;
  load: (id: string) => string | null;
}

interface LoggerCalls {
  info: string[];
  warn: string[];
  warnOnce: string[];
}

let directory = "";

beforeEach(() => {
  directory = mkdtempSync(join(tmpdir(), "kit-auto-assets-"));
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  rmSync(directory, { force: true, recursive: true });
});

function assetsDir (name = "assets"): string {
  const dir = join(directory, name);
  mkdirSync(dir, { recursive: true });
  return dir;
}

function fakeLogger (): { logger: Logger; calls: LoggerCalls } {
  const calls: LoggerCalls = { info: [], warn: [], warnOnce: [] };
  const logger = {
    info: (message: string): void => {
      calls.info.push(message);
    },
    warn: (message: string): void => {
      calls.warn.push(message);
    },
    warnOnce: (message: string): void => {
      calls.warnOnce.push(message);
    },
  } as unknown as Logger;

  return { logger, calls };
}

function fakeConfig (root: string, logger: Logger): ResolvedConfig {
  return { root, logger } as unknown as ResolvedConfig;
}

function fakeServer (): { server: ViteDevServer; watcher: EventEmitter; httpServer: EventEmitter } {
  const watcher = new EventEmitter();
  const httpServer = new EventEmitter();

  return { server: { watcher, httpServer } as unknown as ViteDevServer, watcher, httpServer };
}

function loadPlugin (options?: AutoAssetsOptions): AutoAssetsPlugin {
  return createPluginAutoAssets(options) as unknown as AutoAssetsPlugin;
}

function captureError (run: () => unknown): Error {
  try {
    run();
  } catch (error) {
    return error as Error;
  }

  throw new Error("预期抛出异常");
}

describe("默认常量", () => {
  it("资源目录、生成物、虚拟模块与类型名保持通用默认值", () => {
    expect(DEFAULT_AUTO_ASSETS_DIR).toBe("src/assets");
    expect(DEFAULT_AUTO_ASSETS_DTS).toBe("src/types/auto-assets.d.ts");
    expect(DEFAULT_AUTO_ASSETS_VIRTUAL_ID).toBe("virtual:assets");
    expect(DEFAULT_ASSET_TYPE_NAME).toBe("AssetsPath");
  });

  it("扩展名白名单为不含点的小写值", () => {
    expect(DEFAULT_ASSET_EXTENSIONS).toContain("png");
    expect(DEFAULT_ASSET_EXTENSIONS).toContain("woff2");
    expect(DEFAULT_ASSET_EXTENSIONS.every((extension) => {
      return !extension.startsWith(".") && extension === extension.toLowerCase();
    })).toBe(true);
  });
});

describe("isUsableAssetPath", () => {
  it("普通相对路径可用", () => {
    expect(isUsableAssetPath("icons/logo.svg")).toBe(true);
  });

  it("空串不可用", () => {
    expect(isUsableAssetPath("")).toBe(false);
  });

  it.each([["#"], ["?"], ["%"]])("含 %s 的路径不可用", (character) => {
    expect(isUsableAssetPath(`icons/logo${character}1.svg`)).toBe(false);
  });

  it("目录段含非法字符同样不可用", () => {
    expect(isUsableAssetPath("a?b/logo.svg")).toBe(false);
  });

  it("含控制字符的路径不可用", () => {
    expect(isUsableAssetPath("logo\u0001.svg")).toBe(false);
    expect(isUsableAssetPath("logo\u007f.svg")).toBe(false);
  });
});

describe("isSupportedAssetFile", () => {
  it("扩展名大小写不敏感", () => {
    expect(isSupportedAssetFile("LOGO.PNG")).toBe(true);
  });

  it("无扩展名或点号开头文件不纳入", () => {
    expect(isSupportedAssetFile("README")).toBe(false);
    expect(isSupportedAssetFile(".svg")).toBe(false);
  });

  it("可传入自定义白名单", () => {
    expect(isSupportedAssetFile("notes.md", ["md"])).toBe(true);
    expect(isSupportedAssetFile("notes.md")).toBe(false);
  });
});

describe("scanAssetFiles", () => {
  it("目录不存在时返回空结果", () => {
    expect(scanAssetFiles(join(directory, "missing"))).toEqual({
      paths: [],
      excluded: [],
      unsupported: [],
      duplicates: [],
    });
  });

  it("递归扫描并返回排序后的 POSIX 相对路径", () => {
    const assets = assetsDir();
    mkdirSync(join(assets, "icons", "nested"), { recursive: true });
    writeFileSync(join(assets, "z.svg"), "");
    writeFileSync(join(assets, "icons", "b.svg"), "");
    writeFileSync(join(assets, "icons", "nested", "0.png"), "");

    expect(scanAssetFiles(assets)).toEqual({
      paths: ["icons/b.svg", "icons/nested/0.png", "z.svg"],
      excluded: [],
      unsupported: [],
      duplicates: [],
    });
  });

  it("白名单外扩展名归类为 unsupported", () => {
    const assets = assetsDir();
    writeFileSync(join(assets, "logo.svg"), "");
    writeFileSync(join(assets, "notes.md"), "");

    expect(scanAssetFiles(assets, ["svg"])).toEqual({
      paths: ["logo.svg"],
      excluded: [],
      unsupported: ["notes.md"],
      duplicates: [],
    });
  });

  it("坏路径归类为 excluded", () => {
    const assets = assetsDir();
    writeFileSync(join(assets, "logo.svg"), "");
    writeFileSync(join(assets, "logo#1.svg"), "");

    expect(scanAssetFiles(assets, ["svg"])).toEqual({
      paths: ["logo.svg"],
      excluded: ["logo#1.svg"],
      unsupported: [],
      duplicates: [],
    });
  });

  it("跳过 . 开头目录段与 node_modules", () => {
    const assets = assetsDir();
    mkdirSync(join(assets, ".cache"), { recursive: true });
    mkdirSync(join(assets, "node_modules", "pkg"), { recursive: true });
    writeFileSync(join(assets, ".cache", "hidden.svg"), "");
    writeFileSync(join(assets, ".hidden.svg"), "");
    writeFileSync(join(assets, "node_modules", "pkg", "dep.svg"), "");
    writeFileSync(join(assets, "logo.svg"), "");

    expect(scanAssetFiles(assets, ["svg"]).paths).toEqual(["logo.svg"]);
  });

  it("跳过目录符号链接与非文件条目", () => {
    const assets = assetsDir();
    const external = join(directory, "external-empty");
    mkdirSync(external);
    symlinkSync(external, join(assets, "link"), "junction");
    mkdirSync(join(assets, "folder.svg"));
    writeFileSync(join(assets, "logo.svg"), "");

    expect(scanAssetFiles(assets, ["svg"]).paths).toEqual(["logo.svg"]);
  });

  it("NFC 归一化后重名只保留一个并记录丢弃项", () => {
    const assets = assetsDir();
    writeFileSync(join(assets, "cafe\u0301.svg"), "");
    writeFileSync(join(assets, "caf\u00e9.svg"), "");

    const result = scanAssetFiles(assets, ["svg"]);

    expect(result.paths).toEqual(["caf\u00e9.svg"]);
    expect(result.duplicates).toEqual(["caf\u00e9.svg（与 cafe\u0301.svg 归一化后同名，已丢弃）"]);
  });
});

describe("generateAssetTypes", () => {
  it("空集声明为 never，并声明虚拟模块", () => {
    const code = generateAssetTypes([]);

    expect(code).toContain("declare type AssetsPath = never;");
    expect(code).toContain(`declare module ${JSON.stringify(DEFAULT_AUTO_ASSETS_VIRTUAL_ID)} {`);
    expect(code).toContain("const assets: Record<string, string>;");
    expect(code).toContain("export default assets;");
    expect(code).toContain("// Generated by @pawover/kit-vite-plugins");
  });

  it("按路径排序生成联合类型", () => {
    const code = generateAssetTypes(["z.svg", "a.png"]);

    expect(code).toContain("declare type AssetsPath =\n  | \"a.png\"\n  | \"z.svg\";");
  });

  it("NFC 归一化去重后再排序", () => {
    const code = generateAssetTypes(["caf\u00e9.svg", "cafe\u0301.svg"]);

    expect(code).toContain("declare type AssetsPath =\n  | \"caf\u00e9.svg\";");
  });

  it("自定义 virtualId 与 typeName", () => {
    const code = generateAssetTypes([], "virtual:module-assets", "AssetPath");

    expect(code).toContain("declare type AssetPath = never;");
    expect(code).toContain(`declare module ${JSON.stringify("virtual:module-assets")} {`);
  });

  it("生成物不出现旧的目录与生成者文案", () => {
    const code = generateAssetTypes([]);

    expect(code).not.toContain("app/assets");
    expect(code).not.toContain("vue/types");
    expect(code).not.toContain("Generated by autoAssets");
  });
});

describe("writeFileIfChanged", () => {
  it("首次写入返回 true，内容相同返回 false", () => {
    const filePath = join(directory, "nested", "auto-assets.d.ts");

    expect(writeFileIfChanged(filePath, "content")).toBe(true);
    expect(writeFileIfChanged(filePath, "content")).toBe(false);
  });

  it("内容变化时重新写盘并返回 true", () => {
    const filePath = join(directory, "auto-assets.d.ts");

    writeFileIfChanged(filePath, "first");
    expect(writeFileIfChanged(filePath, "second")).toBe(true);
  });

  it("写盘后不残留临时文件", () => {
    const filePath = join(directory, "auto-assets.d.ts");

    writeFileIfChanged(filePath, "content");

    expect(readdirSync(directory).filter((name) => {
      return name.endsWith(".tmp");
    })).toEqual([]);
  });

  it("目标不可替换时清理临时文件并抛错", () => {
    const filePath = join(directory, "auto-assets.d.ts");
    mkdirSync(filePath);

    expect(() => writeFileIfChanged(filePath, "content")).toThrow();
    expect(readdirSync(directory).filter((name) => {
      return name.endsWith(".tmp");
    })).toEqual([]);
  });
});

describe("syncAssetsTypes", () => {
  it("按 root 解析目录与生成物路径，写入声明文件", () => {
    const root = join(directory, "project");
    mkdirSync(join(root, "src", "assets", "icons"), { recursive: true });
    writeFileSync(join(root, "src", "assets", "icons", "logo.svg"), "");

    const result = syncAssetsTypes({ root });

    expect(result.directory).toBe(join(root, "src", "assets"));
    expect(result.typesFile).toBe(join(root, "src", "types", "auto-assets.d.ts"));
    expect(result.changed).toBe(true);
    expect(result.paths).toEqual(["icons/logo.svg"]);
    expect(existsSync(result.typesFile)).toBe(true);

    const second = syncAssetsTypes({ root });

    expect(second.changed).toBe(false);
  });

  it("目录不存在时生成 never 声明", () => {
    const root = join(directory, "project");

    const result = syncAssetsTypes({ root });

    expect(result.paths).toEqual([]);
    expect(result.changed).toBe(true);
    expect(result.typesFile).toBe(join(root, "src", "types", "auto-assets.d.ts"));
  });

  it("支持自定义 dir、dts、virtualId 与 typeName", () => {
    const root = join(directory, "project");
    mkdirSync(join(root, "media"), { recursive: true });
    writeFileSync(join(root, "media", "cover.png"), "");

    const result = syncAssetsTypes({
      dir: "media",
      dts: "types/media.d.ts",
      root,
      typeName: "MediaPath",
      virtualId: "virtual:media",
    });
    const code = readFileSyncText(result.typesFile);

    expect(result.paths).toEqual(["cover.png"]);
    expect(code).toContain("declare type MediaPath =\n  | \"cover.png\";");
    expect(code).toContain(`declare module ${JSON.stringify("virtual:media")} {`);
  });

  it.each([["/abs/assets"], ["C:\\assets"], ["src/../assets"], [""]])("非法 dir %j 抛错且文案不含旧路径", (dir) => {
    const error = captureError(() => {
      syncAssetsTypes({ dir, root: directory });
    });

    expect(error.message).toContain("非法 dir");
    expect(error.message).toContain("src/assets");
    expect(error.message).not.toContain("app/assets");
  });

  it("dir 归一化去掉 ./ 段、重复斜杠与尾斜杠", () => {
    const root = join(directory, "project");
    mkdirSync(join(root, "media", "icons"), { recursive: true });
    writeFileSync(join(root, "media", "icons", "logo.svg"), "");

    const dotted = syncAssetsTypes({ dir: "./media//icons/", root });

    expect(dotted.directory).toBe(join(root, "media", "icons"));
    expect(dotted.paths).toEqual(["logo.svg"]);
  });

  it("不输出日志", () => {
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const info = vi.spyOn(console, "info").mockImplementation(() => {});

    syncAssetsTypes({ root: directory });

    expect(log).not.toHaveBeenCalled();
    expect(warn).not.toHaveBeenCalled();
    expect(info).not.toHaveBeenCalled();
  });
});

describe("createPluginAutoAssets", () => {
  it("默认插件名与 enforce pre", () => {
    const plugin = loadPlugin();

    expect(plugin.name).toBe("pawover:auto-assets");
    expect(plugin.enforce).toBe("pre");
  });

  it("configResolved 前调用 buildStart 不写盘也不抛错", () => {
    const plugin = loadPlugin();

    expect(() => {
      plugin.buildStart();
    }).not.toThrow();
    expect(existsSync(join(directory, "src", "types", "auto-assets.d.ts"))).toBe(false);
  });

  it("configResolved 推导目录，目录不存在只告警", () => {
    const { logger, calls } = fakeLogger();
    const plugin = loadPlugin();

    plugin.configResolved(fakeConfig(directory, logger));

    expect(calls.warn).toEqual([`[auto-assets] 资源目录不存在：${join(directory, "src", "assets")}`]);
  });

  it("configResolved 在 dir 非法时抛错", () => {
    const { logger } = fakeLogger();
    const plugin = loadPlugin({ dir: "../assets" });

    expect(() => {
      plugin.configResolved(fakeConfig(directory, logger));
    }).toThrow("非法 dir");
  });

  it("buildStart 写入声明文件并输出更新日志", () => {
    const assets = join(directory, "src", "assets");
    mkdirSync(assets, { recursive: true });
    writeFileSync(join(assets, "logo.svg"), "");
    const { logger, calls } = fakeLogger();
    const plugin = loadPlugin();

    plugin.configResolved(fakeConfig(directory, logger));
    plugin.buildStart();

    const typesFile = join(directory, "src", "types", "auto-assets.d.ts");

    expect(readFileSyncText(typesFile)).toContain("declare type AssetsPath =\n  | \"logo.svg\";");
    expect(calls.info).toEqual([`[auto-assets] src/types/auto-assets.d.ts 已更新（1 个资源）`]);
  });

  it("空资源目录只 warnOnce", () => {
    mkdirSync(join(directory, "src", "assets"), { recursive: true });
    const { logger, calls } = fakeLogger();
    const plugin = loadPlugin();

    plugin.configResolved(fakeConfig(directory, logger));
    plugin.buildStart();

    expect(calls.warnOnce).toEqual([`[auto-assets] 资源目录为空：${join(directory, "src", "assets")}`]);
  });

  it("log 关闭时不输出日志", () => {
    mkdirSync(join(directory, "src", "assets"), { recursive: true });
    const { logger, calls } = fakeLogger();
    const plugin = loadPlugin({ log: false });

    plugin.configResolved(fakeConfig(directory, logger));
    plugin.buildStart();

    expect(calls).toEqual({ info: [], warn: [], warnOnce: [] });
  });

  it("扫描异常项经 logger.warnOnce 输出", () => {
    const assets = join(directory, "src", "assets");
    mkdirSync(assets, { recursive: true });
    writeFileSync(join(assets, "logo#1.svg"), "");
    writeFileSync(join(assets, "notes.md"), "");
    writeFileSync(join(assets, "cafe\u0301.svg"), "");
    writeFileSync(join(assets, "caf\u00e9.svg"), "");
    const { logger, calls } = fakeLogger();
    const plugin = loadPlugin();

    plugin.configResolved(fakeConfig(directory, logger));
    plugin.buildStart();

    expect(calls.warnOnce).toHaveLength(3);
    expect(calls.warnOnce[0]).toContain("已排除：logo#1.svg");
    expect(calls.warnOnce[1]).toContain("白名单外扩展名已跳过");
    expect(calls.warnOnce[2]).toContain("NFC 归一化后重名");
  });

  it("resolveId 与 load 只处理虚拟模块 id", () => {
    const { logger } = fakeLogger();
    const plugin = loadPlugin();

    plugin.configResolved(fakeConfig(directory, logger));

    expect(plugin.resolveId(DEFAULT_AUTO_ASSETS_VIRTUAL_ID)).toBe(`\u0000${DEFAULT_AUTO_ASSETS_VIRTUAL_ID}`);
    expect(plugin.resolveId("other")).toBeNull();
    expect(plugin.load("other")).toBeNull();

    const code = plugin.load(`\u0000${DEFAULT_AUTO_ASSETS_VIRTUAL_ID}`) ?? "";

    expect(code).toContain("import.meta.glob");
    expect(code).toContain(`/${DEFAULT_AUTO_ASSETS_DIR}/**/*`);
    expect(code).toContain(`!/${DEFAULT_AUTO_ASSETS_DIR}/**/*[#?%]*`);
    expect(code).toContain("\"png\"");
    expect(code).toContain("if (BAD_PATH.test(path)) continue;");
    expect(code).toContain("key.slice(KEY_PREFIX.length).normalize(\"NFC\")");
    expect(code).toContain("export default Object.fromEntries(assets);");
  });

  it("自定义 virtualId、dir 与 extensions 进入插件行为", () => {
    mkdirSync(join(directory, "media"), { recursive: true });
    const { logger } = fakeLogger();
    const plugin = loadPlugin({ dir: "media", extensions: ["md"], virtualId: "virtual:media" });

    plugin.configResolved(fakeConfig(directory, logger));

    expect(plugin.resolveId("virtual:media")).toBe("\u0000virtual:media");
    expect(plugin.load("\u0000virtual:media")).toContain(`/media/**/*`);
    expect(plugin.load("\u0000virtual:media")).toContain("\"md\"");
  });

  it("资源的 add 事件去抖后生成声明文件", () => {
    vi.useFakeTimers();
    const assets = join(directory, "src", "assets");
    mkdirSync(assets, { recursive: true });
    const { logger } = fakeLogger();
    const plugin = loadPlugin();
    const { server, watcher } = fakeServer();

    plugin.configResolved(fakeConfig(directory, logger));
    plugin.configureServer(server);

    writeFileSync(join(assets, "logo.svg"), "");
    watcher.emit("add", join(assets, "logo.svg"));
    vi.advanceTimersByTime(149);

    const typesFile = join(directory, "src", "types", "auto-assets.d.ts");

    expect(existsSync(typesFile)).toBe(false);

    vi.advanceTimersByTime(1);

    expect(readFileSyncText(typesFile)).toContain("\"logo.svg\"");
  });

  it("连续 add 合并为一次写盘", () => {
    vi.useFakeTimers();
    const assets = join(directory, "src", "assets");
    mkdirSync(assets, { recursive: true });
    const { logger } = fakeLogger();
    const plugin = loadPlugin();
    const { server, watcher } = fakeServer();

    plugin.configResolved(fakeConfig(directory, logger));
    plugin.configureServer(server);

    writeFileSync(join(assets, "a.svg"), "");
    watcher.emit("add", join(assets, "a.svg"));
    vi.advanceTimersByTime(100);
    writeFileSync(join(assets, "b.svg"), "");
    watcher.emit("add", join(assets, "b.svg"));
    vi.advanceTimersByTime(149);

    const typesFile = join(directory, "src", "types", "auto-assets.d.ts");

    expect(existsSync(typesFile)).toBe(false);

    vi.advanceTimersByTime(1);

    expect(readFileSyncText(typesFile)).toContain("\"b.svg\"");
  });

  it("unlink 事件同样触发去抖生成", () => {
    vi.useFakeTimers();
    const assets = join(directory, "src", "assets");
    mkdirSync(assets, { recursive: true });
    const { logger } = fakeLogger();
    const plugin = loadPlugin();
    const { server, watcher } = fakeServer();

    plugin.configResolved(fakeConfig(directory, logger));
    plugin.configureServer(server);

    watcher.emit("unlink", join(assets, "logo.svg"));
    vi.advanceTimersByTime(150);

    expect(readFileSyncText(join(directory, "src", "types", "auto-assets.d.ts"))).toContain("never");
  });

  it("资源目录外的文件事件不触发生成", () => {
    vi.useFakeTimers();
    mkdirSync(join(directory, "src", "assets"), { recursive: true });
    const { logger } = fakeLogger();
    const plugin = loadPlugin();
    const { server, watcher } = fakeServer();

    plugin.configResolved(fakeConfig(directory, logger));
    plugin.configureServer(server);

    watcher.emit("add", join(directory, "src", "other.svg"));
    vi.advanceTimersByTime(150);

    expect(existsSync(join(directory, "src", "types", "auto-assets.d.ts"))).toBe(false);
  });

  it("debounceMs 可配置", () => {
    vi.useFakeTimers();
    const assets = join(directory, "src", "assets");
    mkdirSync(assets, { recursive: true });
    const { logger } = fakeLogger();
    const plugin = loadPlugin({ debounceMs: 50 });
    const { server, watcher } = fakeServer();

    plugin.configResolved(fakeConfig(directory, logger));
    plugin.configureServer(server);

    watcher.emit("add", join(assets, "logo.svg"));
    vi.advanceTimersByTime(50);

    expect(existsSync(join(directory, "src", "types", "auto-assets.d.ts"))).toBe(true);
  });

  it("httpServer close 清理未触发的定时器", () => {
    vi.useFakeTimers();
    const assets = join(directory, "src", "assets");
    mkdirSync(assets, { recursive: true });
    const { logger } = fakeLogger();
    const plugin = loadPlugin();
    const { server, watcher, httpServer } = fakeServer();

    plugin.configResolved(fakeConfig(directory, logger));
    plugin.configureServer(server);

    watcher.emit("add", join(assets, "logo.svg"));
    httpServer.emit("close");
    vi.advanceTimersByTime(150);

    expect(existsSync(join(directory, "src", "types", "auto-assets.d.ts"))).toBe(false);
  });

  it("buildEnd 清理未触发的定时器", () => {
    vi.useFakeTimers();
    const assets = join(directory, "src", "assets");
    mkdirSync(assets, { recursive: true });
    const { logger } = fakeLogger();
    const plugin = loadPlugin();
    const { server, watcher } = fakeServer();

    plugin.configResolved(fakeConfig(directory, logger));
    plugin.configureServer(server);

    watcher.emit("add", join(assets, "logo.svg"));
    plugin.buildEnd();
    vi.advanceTimersByTime(150);

    expect(existsSync(join(directory, "src", "types", "auto-assets.d.ts"))).toBe(false);
  });

  it("定时器内异常只 warn 不抛出", () => {
    vi.useFakeTimers();
    const assets = join(directory, "src", "assets");
    mkdirSync(assets, { recursive: true });
    mkdirSync(join(directory, "src", "types", "auto-assets.d.ts"), { recursive: true });
    const { logger, calls } = fakeLogger();
    const plugin = loadPlugin();
    const { server, watcher } = fakeServer();

    plugin.configResolved(fakeConfig(directory, logger));
    plugin.configureServer(server);

    watcher.emit("add", join(assets, "logo.svg"));

    expect(() => {
      vi.advanceTimersByTime(150);
    }).not.toThrow();
    expect(calls.warn).toHaveLength(1);
    expect(calls.warn[0]).toContain("[auto-assets] 生成失败：");
  });
});

function readFileSyncText (filePath: string): string {
  return readFileSync(filePath, "utf8");
}
