# 快速开始

七个包各取一个典型用法，一分钟看完全部能力。

```ts
import { TypeUtil } from "@pawover/kit/utils";
import { useMount } from "@pawover/kit/hooks/react";
import { useAlovaRequest } from "@pawover/kit/hooks/alova-react";
import type { AnyObject } from "@pawover/kit/types";
import { pawoverESLint } from "@pawover/kit/eslint-rules";
import { generateOxlintConfig } from "@pawover/kit/oxlint-rules";
import { createPluginCssLayerOrder } from "@pawover/kit/vite-plugins";
import { installNaiveUiCssLayer } from "@pawover/kit/vite-plugins/naive-ui-css-layer";
import { id } from "@pawover/kit/zod";
```

## 类型工具

```ts
const obj: AnyObject = { a: 1, b: "2" }; // 任意键值对对象
```

## 静态工具类

```ts
TypeUtil.isString("hello"); // true
TypeUtil.isPlainObject({}); // true

import { ArrayUtil } from "@pawover/kit/utils";
ArrayUtil.zip([1, 2], ["a", "b"]); // [[1, "a"], [2, "b"]]
```

## React Hook

```tsx
useMount(() => {
  console.log("mounted");
});
```

## Alova 请求（React / Vue）

```tsx
// React：@pawover/kit/hooks/alova-react；Vue 3 改用 @pawover/kit/hooks/alova-vue
const { loading, data, error, send } = useAlovaRequest(handler, { immediate: false });
const result = await send();
if (result.stale) return; // 被更新请求取代
```

每个 hook 默认独立代次；显式传同一个 `generation` 才共享，晚到响应不写状态、不触发回调。

## ESLint 配置预设（flat config）

```ts
// eslint.config.js
import { pawoverESLint } from "@pawover/kit/eslint-rules";

export default pawoverESLint({ javascript: true, typescript: true });
```

`javascript` 默认关闭；基础 parser 层常驻，传入 `javascript: true` 才启用核心 JS 规则。

## Oxlint 纯原生预设

```ts
// oxlint.config.ts
import { pawoverOxlint } from "@pawover/kit/oxlint-rules";

export default {
  extends: [pawoverOxlint({ javascript: true, typescript: true, react: true })],
};
```

`javascript` 默认关闭，`javascript: true` 才写入 `eslint` 与 `oxc` 的规则值；14 个组全部默认关闭，未开启的组不生效，生成结果不含 `categories`。`typescript` 默认开启 type-aware，需安装 `tsrs` 或 `oxlint-tsgolint` 之一，详见 [type-aware 后端说明](/api/oxlint-rules)。

也可以生成带 `$schema` 的 `.oxlintrc.json`：

```bash
pnpm exec pawover-oxlint --out .oxlintrc.json
```

## Vite 插件

构建期插件把 CSS 文件中的 `@layer` 声明内联进 HTML `head`：

```ts
// vite.config.ts
import { createPluginCssLayerOrder } from "@pawover/kit/vite-plugins";

export default {
  plugins: [
    createPluginCssLayerOrder({ cssFile: "src/styles/index.css", requiredLayers: ["vendor", "utilities"] }),
  ],
};
```

Naive UI 样式分层运行时从子路径导入，在浏览器侧把样式包进目标层：

```ts
import { installNaiveUiCssLayer } from "@pawover/kit/vite-plugins/naive-ui-css-layer";

installNaiveUiCssLayer({ layerName: "vendor" });
```

## Zod Schema

```ts
id.parse("abc"); // "abc"
id.parse(42); // 42
```

## 树操作

```ts
import { TreeUtil } from "@pawover/kit/utils";

const rows = [
  { id: 1, parentId: null },
  { id: 2, parentId: 1 },
];

const tree = TreeUtil.rowsToTree(rows);
// [{ id: 1, parentId: null, children: [{ id: 2, parentId: 1, children: [] }] }]
```

更多组合用法见[实战示例](/examples/tree)。
