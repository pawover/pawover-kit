[**@pawover/kit-utils**](../../index.md)

***

[@pawover/kit-utils](../../index.md) / [index](../index.md) / MoneyFormatOptions

# Interface: MoneyFormatOptions

Defined in: [currency/index.type.ts:84](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/utils/src/currency/index.type.ts#L84)

`CurrencyUtil.moneyFormat` 的格式化选项

## Properties

### currency?

> `optional` **currency?**: `string`

Defined in: [currency/index.type.ts:88](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/utils/src/currency/index.type.ts#L88)

ISO 4217 货币代码，大小写不敏感，默认 `"USD"`

***

### emptyText?

> `optional` **emptyText?**: `string`

Defined in: [currency/index.type.ts:102](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/utils/src/currency/index.type.ts#L102)

空值占位文本，默认 `""`

***

### fractionDigits?

> `optional` **fractionDigits?**: `number`

Defined in: [currency/index.type.ts:100](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/utils/src/currency/index.type.ts#L100)

小数位数，默认 `2`；负数取 `0`，超过 `20` 取 `20`，`NaN` 回退默认值

***

### locale?

> `optional` **locale?**: `LocalesArgument`

Defined in: [currency/index.type.ts:86](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/utils/src/currency/index.type.ts#L86)

数字分组与小数位的 locale，默认 `"en-US"`；货币符号仍由 `currency` 决定

***

### minusSign?

> `optional` **minusSign?**: `"-"` \| `"−"`

Defined in: [currency/index.type.ts:98](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/utils/src/currency/index.type.ts#L98)

负号字符，默认使用 locale 原生负号

***

### signDisplay?

> `optional` **signDisplay?**: `"auto"` \| `"always"` \| `"exceptZero"`

Defined in: [currency/index.type.ts:96](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/utils/src/currency/index.type.ts#L96)

正负号显示策略，默认 `"auto"`：`"always"` 正数与 `0` 带 `+`，`"exceptZero"` 仅正数带 `+`

***

### signPlacement?

> `optional` **signPlacement?**: `"beforeSymbol"` \| `"afterSymbol"`

Defined in: [currency/index.type.ts:94](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/utils/src/currency/index.type.ts#L94)

符号位置，默认 `"afterSymbol"`（`"$ -1,234.50"`），`"beforeSymbol"` 产出 `"-$ 1,234.50"`

***

### spacing?

> `optional` **spacing?**: `"none"` \| `"space"`

Defined in: [currency/index.type.ts:92](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/utils/src/currency/index.type.ts#L92)

符号与金额的间距，默认 `"space"`

***

### symbol?

> `optional` **symbol?**: `string`

Defined in: [currency/index.type.ts:90](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/utils/src/currency/index.type.ts#L90)

货币符号；省略时由 `resolveSymbol` 从 `currency` 推导，未知代码回退为代码本身；空字符串输出纯数字
