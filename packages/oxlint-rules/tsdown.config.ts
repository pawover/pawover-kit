import { tsdownVisualizerPlugins } from "@pawover/kit-internal";
import { defineConfig } from "tsdown";

export default defineConfig({
  entry: {
    index: "src/index.ts",
    cli: "src/cli.ts",
  },
  format: ["esm"],
  dts: true,
  minify: true,
  target: "es2022",
  platform: "neutral",
  deps: {
    neverBundle: [/^node:/],
  },
  tsconfig: true,
  plugins: tsdownVisualizerPlugins(),
});
