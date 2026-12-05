#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { generateOxlintConfig } from "./config.ts";

const USAGE = `用法：pawover-oxlint [选项]

生成 pawover 纯原生 Oxlint 预设配置并输出 JSON。

选项：
  --out <path>   将生成的配置写入指定路径（默认输出到标准输出）
  --check        用 oxlint -c <path> --print-config 校验生成的配置
  -h, --help     显示本帮助

只生成 .oxlintrc.json，不改写 oxlint.config.ts。`;

const TYPESCRIPT_EXTENSIONS = new Set([".ts", ".mts", ".cts"]);

interface CliOptions {
  help: boolean;
  check: boolean;
  out?: string;
}

type ParseResult = { ok: true; options: CliOptions } | { ok: false; error: string };

/**
 * CLI 入口
 *
 * 默认把生成的 JSON 打印到标准输出；`--out` 写入文件，`--check` 调用 oxlint 校验。
 *
 * @param argv 命令行参数（不含 node 可执行文件与脚本路径）
 * @returns 进程退出码，`0` 表示成功
 *
 * @example
 * ```ts
 * import { main } from "./cli.ts";
 *
 * const code = main(["--help"]);
 * ```
 */
export function main (argv: readonly string[] = process.argv.slice(2)): number {
  const parsed = parseArgs(argv);

  if (!parsed.ok) {
    console.error(parsed.error);
    console.error(USAGE);

    return 1;
  }

  const { help, check, out } = parsed.options;

  if (help) {
    console.log(USAGE);

    return 0;
  }

  if (out !== undefined && isTypeScriptConfigPath(out)) {
    printTypeScriptTargetError();

    return 1;
  }

  const config = generateOxlintConfig();

  if (check && checkConfig(config) !== 0) {
    return 1;
  }

  if (out !== undefined) {
    try {
      writeFileSync(out, `${config}\n`, "utf8");
    } catch (error) {
      const reason = error instanceof Error
        ? error.message
        : String(error);
      console.error(`写入 ${out} 失败：${reason}`);

      return 1;
    }

    const message = check
      ? `已写入 ${out}，配置可被 oxlint 加载。`
      : `已写入 ${out}`;
    console.error(message);
  } else {
    process.stdout.write(`${config}\n`);
  }

  return 0;
}

function parseArgs (argv: readonly string[]): ParseResult {
  const options: CliOptions = { check: false, help: false };
  let index = 0;

  while (index < argv.length) {
    const arg = argv[index];

    if (arg === undefined) {
      break;
    }

    if (arg === "--help" || arg === "-h") {
      options.help = true;
    } else if (arg === "--check") {
      options.check = true;
    } else if (arg === "--out") {
      const value = argv[index + 1];

      if (value === undefined || value.startsWith("-")) {
        return { error: "--out 缺少路径", ok: false };
      }

      options.out = value;
      index += 1;
    } else if (arg.startsWith("--out=")) {
      const value = arg.slice("--out=".length);

      if (value === "") {
        return { error: "--out 缺少路径", ok: false };
      }

      options.out = value;
    } else {
      return { error: `未知参数：${arg}`, ok: false };
    }

    index += 1;
  }

  return { ok: true, options };
}

function isTypeScriptConfigPath (path: string): boolean {
  return TYPESCRIPT_EXTENSIONS.has(extname(path).toLowerCase());
}

function isCommonJsProject (): boolean {
  try {
    const manifest = JSON.parse(readFileSync(join(process.cwd(), "package.json"), "utf8")) as { type?: string };

    return manifest.type !== "module";
  } catch {
    return true;
  }
}

function printTypeScriptTargetError (): void {
  if (isCommonJsProject()) {
    console.error(
      "当前项目为 CommonJS（package.json 缺少 \"type\": \"module\"），oxlint.config.ts 需 ESM。请改用 --out .oxlintrc.json，或为项目启用 ESM。",
    );

    return;
  }

  console.error("pawover-oxlint 只生成 .oxlintrc.json，不改写 oxlint.config.ts。");
}

function checkConfig (config: string): number {
  const directory = mkdtempSync(join(tmpdir(), "pawover-oxlint-"));
  const configPath = join(directory, ".oxlintrc.json");

  try {
    writeFileSync(configPath, `${config}\n`, "utf8");

    const args = ["-c", configPath, "--print-config"];
    const result = process.platform === "win32"
      ? spawnSync("cmd.exe", ["/d", "/s", "/c", "oxlint", ...args], { encoding: "utf8" })
      : spawnSync("oxlint", args, { encoding: "utf8" });

    if (result.error) {
      console.error(`无法运行 oxlint：${result.error.message}`);

      return 1;
    }

    if (result.status !== 0) {
      const detail = result.stderr.trim() || result.stdout.trim() || `退出码 ${result.status}`;
      console.error(`oxlint 校验失败：${detail}`);

      return 1;
    }

    return 0;
  } finally {
    rmSync(directory, { force: true, recursive: true });
  }
}

const entry = process.argv[1];

/**
 * 判断当前模块是否作为可执行入口运行
 *
 * pnpm 在 Windows 上经符号链接调用 bin，`argv[1]` 与 `import.meta.url` 的路径形态不同，需归一化为真实路径后比较。
 *
 * @returns 作为入口运行时为 `true`
 */
function isEntryPoint (): boolean {
  if (entry === undefined) {
    return false;
  }
  try {
    return realpathSync(entry) === realpathSync(fileURLToPath(import.meta.url));
  } catch {
    return false;
  }
}

if (isEntryPoint()) {
  process.exitCode = main();
}
