/**
 * 从源码 JSDoc 生成 API 参考页（site/api/*）
 *
 * 每个子包一个 typedoc 调用，产物提交进仓库（GitHub Pages 构建不再重复生成）。
 * 入口策略按包的实际导出结构配置：
 *   - types: 核心 index + react 子路径（react 不参与核心导出，需单独入口）；`./global` 与 `./react/global`
 *     为 `declare global` 注入入口（无导出），不纳入 typedoc，用法见 site/api/types.md
 *   - utils: 核心 index + math / vite 子路径（二者不在核心入口内）
 *   - hooks: react / alova-react / alova-vue / alova-generation / alova-generation-vue 五个子路径（根导出为空）
 *   - eslint-rules / zod: 单入口
 *   - vite-plugins: 主入口 + naive-ui-css-layer 子路径（运行时插件不在主入口）
 */

import { existsSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { resolve } from "node:path";

const typedocBin = resolve("node_modules/.bin/typedoc");

const packages = [
  {
    name: "@pawover/kit-types",
    out: "site/api/types",
    entryPoints: ["packages/types/src/index.ts", "packages/types/src/react.ts"],
  },
  {
    name: "@pawover/kit-utils",
    out: "site/api/utils",
    entryPoints: [
      "packages/utils/src/index.ts",
      "packages/utils/src/math/index.ts",
      "packages/utils/src/vite/index.ts",
    ],
  },
  {
    name: "@pawover/kit-hooks",
    out: "site/api/hooks",
    entryPoints: [
      "packages/hooks/src/react/index.ts",
      "packages/hooks/src/alova-react/index.ts",
      "packages/hooks/src/alova-vue/index.ts",
      "packages/hooks/src/alova/generation/index.ts",
      "packages/hooks/src/alova/generation/vue.ts",
    ],
  },
  {
    name: "@pawover/kit-eslint-rules",
    out: "site/api/eslint-rules",
    entryPoints: ["packages/eslint-rules/src/index.ts"],
  },
  {
    name: "@pawover/kit-vite-plugins",
    out: "site/api/vite-plugins",
    entryPoints: ["packages/vite-plugins/src/index.ts", "packages/vite-plugins/src/naive-ui-css-layer/index.ts"],
  },
  {
    name: "@pawover/kit-zod",
    out: "site/api/zod",
    entryPoints: ["packages/zod/src/index.ts"],
  },
];

const baseArgs = [
  "--skipErrorChecking",
  "--readme",
  "none",
  "--githubPages",
  "false",
  "--tsconfig",
  "tsconfig.json",
  "--plugin",
  "typedoc-plugin-markdown",
  "--entryFileName",
  "index",
];

let failed = false;

function rewriteMarkdownTree (directory: string, transform: (content: string) => string): void {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const fullPath = resolve(directory, entry.name);
    if (entry.isDirectory()) {
      rewriteMarkdownTree(fullPath, transform);
    } else if (entry.name.endsWith(".md")) {
      writeFileSync(fullPath, transform(readFileSync(fullPath, "utf8")));
    }
  }
}

/**
 * typedoc 按源码路径给入口命名，`alova/generation` 与 `alova/generation/vue` 会落在
 * `site/api/hooks/alova/` 下。这里把生成目录改名为公共入口名，并同步改写页内相对链接，
 * 避免与已删除的 `/hooks/alova` 旧入口混淆。
 */
function relocateHooksEntryDocs (): void {
  const hooksOut = resolve("site/api/hooks");
  const nestedGeneration = resolve(hooksOut, "alova/generation");
  if (!existsSync(nestedGeneration)) {
    return;
  }

  const nestedVue = resolve(nestedGeneration, "vue");
  const generationOut = resolve(hooksOut, "alova-generation");
  const generationVueOut = resolve(hooksOut, "alova-generation-vue");

  rmSync(generationOut, { recursive: true, force: true });
  rmSync(generationVueOut, { recursive: true, force: true });

  if (existsSync(nestedVue)) {
    renameSync(nestedVue, generationVueOut);
    rewriteMarkdownTree(generationVueOut, (content) => content
      .replaceAll("](../../../index.md)", "](../index.md)")
      .replaceAll("](../../../../index.md)", "](../../index.md)")
      .replaceAll("](../../interfaces/", "](../../alova-generation/interfaces/")
      .replaceAll("[alova/generation/vue](../index.md)", "[alova-generation-vue](../index.md)")
      .replaceAll("# alova/generation/vue", "# alova-generation-vue")
      .replaceAll(" / alova/generation/vue\n", " / alova-generation-vue\n"));
  }

  renameSync(nestedGeneration, generationOut);
  writeFileSync(
    resolve(generationOut, "index.md"),
    readFileSync(resolve(generationOut, "index.md"), "utf8").replaceAll("](../../index.md)", "](../index.md)"),
  );
  for (const section of ["functions", "interfaces", "type-aliases"]) {
    const sectionDir = resolve(generationOut, section);
    if (existsSync(sectionDir)) {
      rewriteMarkdownTree(sectionDir, (content) => content.replaceAll("](../../../index.md)", "](../../index.md)"));
    }
  }

  const legacyOut = resolve(hooksOut, "alova");
  if (existsSync(legacyOut) && readdirSync(legacyOut).length === 0) {
    rmSync(legacyOut, { recursive: true, force: true });
  }

  rewriteMarkdownTree(hooksOut, (content) => content
    .replaceAll("[alova/generation/vue](alova/generation/vue/index.md)", "[alova-generation-vue](alova-generation-vue/index.md)")
    .replaceAll("[alova/generation](alova/generation/index.md)", "[alova-generation](alova-generation/index.md)")
    .replaceAll("](../../alova/generation/", "](../../alova-generation/")
    .replaceAll("[alova/generation](../index.md)", "[alova-generation](../index.md)")
    .replaceAll("# alova/generation\n", "# alova-generation\n")
    .replaceAll(" / alova/generation\n", " / alova-generation\n"));
}

for (const pkg of packages) {
  const args = [...baseArgs, "--name", pkg.name, "--out", pkg.out, "--entryPointStrategy", "expand"];

  for (const entryPoint of pkg.entryPoints) {
    args.push("--entryPoints", entryPoint);
  }

  process.stdout.write(`\n> typedoc ${pkg.name} → ${pkg.out}\n`);
  const result = spawnSync(typedocBin, args, { stdio: "inherit", shell: process.platform === "win32" });

  if (result.status !== 0) {
    failed = true;
    process.stderr.write(`✗ ${pkg.name} 生成失败\n`);
  } else {
    if (pkg.name === "@pawover/kit-hooks") {
      relocateHooksEntryDocs();
    }
    process.stdout.write(`✓ ${pkg.name} 完成\n`);
  }
}

if (failed) {
  process.exit(1);
}
