---
"@pawover/kit-utils": minor
---

`MathUtil` 新增 `toBignumberOrNull(mathJsInstance, value): BigNumber | null`：只接受有限 `number` 与 `trim` 后匹配数值格式的字符串，其余输入（`null`、`undefined`、空串、`"false"`、`"NaN"`、`"Infinity"`、`"$1,234.56"`、`"abc-123"`、`"0x10"`、`Symbol`、布尔值等）返回 `null`，不抛错也不从脏文本抽数。`0`、`"0"`、`"0.0"`、`"00"`、`"-0"` 返回 `BigNumber(0)`，可与解析失败区分。旧 `toBignumber` / `toDecimal` / `toEvaluate` 的签名与运行时行为不变。
