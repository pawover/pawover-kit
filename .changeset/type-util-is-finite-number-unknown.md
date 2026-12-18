---
"@pawover/kit-utils": patch
---

`TypeUtil` 两个方法的参数放宽为 `unknown`，与同族类型守卫一致，运行时判定不变：

- `TypeUtil.isFiniteNumber` 参数由 `number | null | undefined` 放宽为 `unknown`；`unknown`、字符串、对象等非 number 实参可直接传入并返回 `false`，为真时仍收窄为 `number`。
- `TypeUtil.isEnumeration` 参数由 `PlainObject` 放宽为 `unknown`；`null`、`undefined`、字符串、数字、数组等非枚举输入可直接传入并返回 `[false, false]`。
