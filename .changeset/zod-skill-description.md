---
"@pawover/kit-zod": patch
---

docs(zod): 对齐 zod-schemas skill 与包描述到安全整数与 record 实测行为

SKILL 将 `int*` 族写明为安全整数（|n| ≤ 2^53−1），正文、表格与示例统一使用改名后的 `int` / `intAllowEmpty` / `intPositive` / `intPositiveAllowEmpty` / `intNegative` / `intNegativeAllowEmpty`，不保留旧名别名；补充 record 的键与对象类型行为（symbol 键保留、数字键读回字符串、拒绝数组 / Date / Map / 类实例），并修正 `z.infer` 为输出类型、`ZodInt` 仍推断为 `number` 的措辞；`library_version` 更新为 `0.1.0`。

`@pawover/kit-zod` 的 `description` 扩展为覆盖 id、string、number、int、bigint、boolean、symbol、propertyKey、record 与可空变体。

本文件 bump 保持 `patch`；导出改名与 `minor` 由 `.changeset/zod-int-schema.md` 覆盖，合并结果不低于 `minor`。
