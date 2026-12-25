# @pawover/kit-types

## 0.3.0-alpha.2

### Minor Changes

- 07e1c1c: 新增 `RequiredNullable<T>`：键去可选并全部必填，值剔除 `undefined`、保留 `null`（与内置 `NonNullable` 相反），只处理第一层。

  - 用于把 zod `.partial()` / `.optional()` 的契约行归一为必填行，同时保留 `.nullable()` 的 null 语义；`Required<T>` 只处理键可选性，`NonNullable<T>` 会连 null 一并剔除，均不满足该组合。
  - 联合类型逐成员分发，各成员保留自身键；`readonly` 修饰与索引签名保留，签名值同样剔除 `undefined`；内层对象、数组元素不做映射。
  - 值为纯 `undefined` 的键剔除后为 `never`，键仍然必填。
  - 全局入口 `@pawover/kit-types/global`（及 `@pawover/kit/types/global`）同步投影该类型；已有同名全局类型的项目需改用模块导入或改名。

## 0.3.0-alpha.1

### Minor Changes

- fb6a08b: `TreeLike` 新增第四泛型参数 `RO extends boolean = false`：`RO` 为 `true` 时每个节点的子节点槽位为 `readonly TreeLike<..., true>[]` 并递归传递，整棵树的子节点数组只读；省略第四参数时与现有三参数行为完全一致。不新增 `ReadonlyTreeLike` 等公开类型名。

## 0.3.0-alpha.0

### Minor Changes

- c512d2a: `TreeLike` 改为单入口 + 形态参数：`TreeLike<T, CK, Shape = "required">`，`Shape` 取 `"required" | "optional" | "nullable"`；新增公开 `TreeChildrenShape` 与 `WithoutKey<T, CK>`。

  破坏性变更：删除 `TreeLikeOptionalChildren`，迁移为 `TreeLike<T, CK, "optional">`；不提供 `TreeLikeNullableChildren`，可空形态使用 `TreeLike<T, CK, "nullable">`。

## 0.2.0-alpha.0

### Minor Changes

- 06aff01: 新增随 npm 包发布的 TanStack Intent Agent Skills：每个发布包在包内提供 `skills/<name>/SKILL.md`（types / utils / eslint-preset 含 references），提供类型、工具类、React 与 Alova Hooks、ESLint flat config 预设和 Zod schema 的使用指引；各包 `files` 与 `tanstack-intent` keyword 已同步，skill 会随对应包版本一起发布。根包（`@pawover/kit`）不在 workspace 包列表中，仍由发布脚本在子包发版后同步递增。

## 0.1.0-alpha.0

### Minor Changes

- 6f485dc: 移除 `VoidFunction`（与 lib.dom / lib.webworker 内置同名类型无法合并；DOM / WebWorker 环境请改用内置 `VoidFunction`，其余环境用 `() => void`），新增全局类型入口 `./global`（15 个基础类型）与 `./react/global`（3 个 React 类型）：type-only 子路径（无运行时产物），填入 tsconfig `types` 数组即可全局使用；支持 TS 5.0+。

## 0.0.4-alpha.0

### Patch Changes

- d408123: main 发布后自动回推版本基线到 feature

## 0.0.3-alpha.1

### Patch Changes

- a8f0805: fix: exports 移除指向未打包 src 的 development 条件，修复 vite/vitest 消费者解析失败

## 0.0.3-alpha.0

### Patch Changes

- d408123: 第三轮发布流程测试

## 0.0.2-alpha.0

### Patch Changes

- 55bf39a: 最终演练（第二轮）：五子包全链路发布测试

## 0.0.1-alpha.0

### Patch Changes

- 37d3c03: 最终演练：五子包全链路发布测试

## 0.0.0

### Minor Changes

- 正式发布 0.1.0：退出 alpha 预发布模式，首个正式版本

### Patch Changes

- c2acb2b: 预发布 0.0.0-alpha.5（恢复 alpha pre 模式，验证 CI 发布流程；根包经 bump-root.mjs 同步发布）
- c2acb2b: 统一切入 alpha 发布通道，建立 5 个子包的 alpha 基线版本

## 0.0.0-alpha.5

### Patch Changes

- c2acb2b: 预发布 0.0.0-alpha.5（恢复 alpha pre 模式，验证 CI 发布流程；根包经 bump-root.mjs 同步发布）

## 0.0.0-alpha.4

### Patch Changes

- c2acb2b: 统一切入 alpha 发布通道，建立 5 个子包的 alpha 基线版本
