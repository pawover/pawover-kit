[**@pawover/kit-utils**](../../index.md)

***

[@pawover/kit-utils](../../index.md) / [index](../index.md) / NumberFormatOptions

# Interface: NumberFormatOptions

Defined in: [currency/index.type.ts:68](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/utils/src/currency/index.type.ts#L68)

`CurrencyUtil.numberFormat` 的格式化选项

## Properties

### emptyText?

> `optional` **emptyText?**: `string`

Defined in: [currency/index.type.ts:78](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/utils/src/currency/index.type.ts#L78)

空值占位文本，默认 `""`

***

### locale?

> `optional` **locale?**: `LocalesArgument`

Defined in: [currency/index.type.ts:70](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/utils/src/currency/index.type.ts#L70)

数字分组与小数位的 locale，默认 `"en-US"`

***

### maximumFractionDigits?

> `optional` **maximumFractionDigits?**: `number`

Defined in: [currency/index.type.ts:74](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/utils/src/currency/index.type.ts#L74)

最大小数位数，默认 `2`；负数取 `0`，超过 `20` 取 `20`，`NaN` 回退默认值

***

### minimumFractionDigits?

> `optional` **minimumFractionDigits?**: `number`

Defined in: [currency/index.type.ts:72](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/utils/src/currency/index.type.ts#L72)

最小小数位数，默认 `2`；超过 `maximumFractionDigits` 时按后者收敛，负数取 `0`，`NaN` 回退默认值

***

### useGrouping?

> `optional` **useGrouping?**: `boolean`

Defined in: [currency/index.type.ts:76](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/utils/src/currency/index.type.ts#L76)

是否使用千分位分组，默认 `true`
