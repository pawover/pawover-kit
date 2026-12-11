[**@pawover/kit-utils**](../../index.md)

***

[@pawover/kit-utils](../../index.md) / [index](../index.md) / PercentFormatOptions

# Interface: PercentFormatOptions

Defined in: [currency/index.type.ts:120](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/utils/src/currency/index.type.ts#L120)

`CurrencyUtil.percentFormat` 的格式化选项

## Properties

### emptyText?

> `optional` **emptyText?**: `string`

Defined in: [currency/index.type.ts:130](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/utils/src/currency/index.type.ts#L130)

空值占位文本，默认 `""`

***

### fractionDigits?

> `optional` **fractionDigits?**: `number`

Defined in: [currency/index.type.ts:124](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/utils/src/currency/index.type.ts#L124)

百分数小数位数，默认 `1`；负数取 `0`，超过 `20` 取 `20`，`NaN` 回退默认值

***

### locale?

> `optional` **locale?**: `LocalesArgument`

Defined in: [currency/index.type.ts:122](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/utils/src/currency/index.type.ts#L122)

数字格式的 locale，默认 `"en-US"`

***

### showSign?

> `optional` **showSign?**: `boolean`

Defined in: [currency/index.type.ts:126](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/utils/src/currency/index.type.ts#L126)

是否输出正负号，默认 `false`；`true` 时按 locale 的正负号输出（含 `0`）

***

### useGrouping?

> `optional` **useGrouping?**: `boolean`

Defined in: [currency/index.type.ts:128](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/utils/src/currency/index.type.ts#L128)

是否使用千分位分组，默认 `true`
