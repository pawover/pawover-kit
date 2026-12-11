import { tsdownVisualizerPlugins } from "@pawover/kit-internal";
import { defineConfig } from "tsdown";

export default defineConfig({
  entry: {
    "index": "src/index.ts",
    "alova-react": "src/alova-react/index.ts",
    "react": "src/react/index.ts",
    "alova-generation": "src/alova/generation/index.ts",
    "alova-generation-vue": "src/alova/generation/vue.ts",
    "alova-vue": "src/alova-vue/index.ts",
  },
  format: ["esm", "cjs"],
  dts: true,
  target: "es2022",
  platform: "neutral",
  tsconfig: true,
  plugins: tsdownVisualizerPlugins(),
});
