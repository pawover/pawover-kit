# @pawover/kit-zod

## 0.2.0-alpha.0

### Minor Changes

- 0a69d87: feat(zod): 整数 schema 改用 `z.int()` 并改名为 `int*`

  `integer*` 6 个导出改名为 `int` / `intAllowEmpty` / `intPositive` / `intPositiveAllowEmpty` / `intNegative` / `intNegativeAllowEmpty`，不保留旧名别名，需改引用的使用方按新名更新。

  `int` 由 `number.int()` 改为 `z.int()`，`intPositive` / `intNegative` 去掉重复的 `.int()`。运行期解析结果、错误消息与 `z.toJSONSchema` 输出不变，公开声明由 `ZodNumber` 收窄为子类型 `ZodInt`。

  补充 `int*` 的安全整数边界（`2 ** 53`、`1e20`）、`number` 的 Infinity / NaN、`empty` 拒绝 `0` / `false`、record 的 symbol 键 / 数字键 / 非 plain object 拒绝等运行期用例；类型护栏扩展到全部 30 个导出。

### Patch Changes

- 0a69d87: docs(zod): 对齐 zod-schemas skill 与包描述到安全整数与 record 实测行为

  SKILL 将 `int*` 族写明为安全整数（|n| ≤ 2^53−1），正文、表格与示例统一使用改名后的 `int` / `intAllowEmpty` / `intPositive` / `intPositiveAllowEmpty` / `intNegative` / `intNegativeAllowEmpty`，不保留旧名别名；补充 record 的键与对象类型行为（symbol 键保留、数字键读回字符串、拒绝数组 / Date / Map / 类实例），并修正 `z.infer` 为输出类型、`ZodInt` 仍推断为 `number` 的措辞；`library_version` 更新为 `0.1.0`。

  `@pawover/kit-zod` 的 `description` 扩展为覆盖 id、string、number、int、bigint、boolean、symbol、propertyKey、record 与可空变体。

  本文件 bump 保持 `patch`；导出改名与 `minor` 由 `.changeset/zod-int-schema.md` 覆盖，合并结果不低于 `minor`。

## 0.1.0-alpha.0

### Minor Changes

- 06aff01: 新增随 npm 包发布的 TanStack Intent Agent Skills：每个发布包在包内提供 `skills/<name>/SKILL.md`（types / utils / eslint-preset 含 references），提供类型、工具类、React 与 Alova Hooks、ESLint flat config 预设和 Zod schema 的使用指引；各包 `files` 与 `tanstack-intent` keyword 已同步，skill 会随对应包版本一起发布。根包（`@pawover/kit`）不在 workspace 包列表中，仍由发布脚本在子包发版后同步递增。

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
