---
"@pawover/kit-zod": minor
---

feat(zod): 整数 schema 改用 `z.int()` 并改名为 `int*`

`integer*` 6 个导出改名为 `int` / `intAllowEmpty` / `intPositive` / `intPositiveAllowEmpty` / `intNegative` / `intNegativeAllowEmpty`，不保留旧名别名，需改引用的使用方按新名更新。

`int` 由 `number.int()` 改为 `z.int()`，`intPositive` / `intNegative` 去掉重复的 `.int()`。运行期解析结果、错误消息与 `z.toJSONSchema` 输出不变，公开声明由 `ZodNumber` 收窄为子类型 `ZodInt`。

补充 `int*` 的安全整数边界（`2 ** 53`、`1e20`）、`number` 的 Infinity / NaN、`empty` 拒绝 `0` / `false`、record 的 symbol 键 / 数字键 / 非 plain object 拒绝等运行期用例；类型护栏扩展到全部 30 个导出。
