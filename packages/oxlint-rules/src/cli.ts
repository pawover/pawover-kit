#!/usr/bin/env node
import { realpathSync } from "node:fs";
import { fileURLToPath } from "node:url";

const USAGE = `用法：pawover-oxlint [选项]

生成 pawover 纯原生 Oxlint 预设配置。

选项：
  --out <path>   将生成的配置写入指定路径（默认输出到标准输出）
  --check        用 oxlint --print-config 校验生成的配置
  -h, --help     显示本帮助

配置生成逻辑尚未接入。`;

/**
 * CLI 入口
 *
 * 当前版本只提供 `--help`；配置生成与 `--check` 由后续版本实现。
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
  if (argv.includes("--help") || argv.includes("-h")) {
    console.log(USAGE);

    return 0;
  }

  console.error(USAGE);

  return 1;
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
