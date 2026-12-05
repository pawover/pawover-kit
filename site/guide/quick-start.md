# 快速开始

六个包各取一个典型用法，一分钟看完全部能力。

```ts
import { TypeUtil } from "@pawover/kit/utils";
import { useMount } from "@pawover/kit/hooks/react";
import { useAlovaRequest } from "@pawover/kit/hooks/alova";
import type { AnyObject } from "@pawover/kit/types";
import { pawoverESLint } from "@pawover/kit/eslint-rules";
import { generateOxlintConfig } from "@pawover/kit/oxlint-rules";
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

## ESLint 配置预设（flat config）

```ts
// eslint.config.js
import { pawoverESLint } from "@pawover/kit/eslint-rules";

export default pawoverESLint({ typescript: true });
```

## Oxlint 纯原生预设

```ts
// oxlint.config.ts
import { pawoverOxlint } from "@pawover/kit/oxlint-rules";

export default {
  extends: [pawoverOxlint({ typescript: true, react: true })],
};
```

也可以生成带 `$schema` 的 `.oxlintrc.json`：

```bash
pnpm exec pawover-oxlint --out .oxlintrc.json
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
