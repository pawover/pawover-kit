[**@pawover/kit-utils**](../../index.md)

***

[@pawover/kit-utils](../../index.md) / [index](../index.md) / PercentTextOptions

# Interface: PercentTextOptions

Defined in: [currency/index.type.ts:136](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/utils/src/currency/index.type.ts#L136)

`CurrencyUtil.percentText` 的格式化选项

## Properties

### emptyText?

> `optional` **emptyText?**: `string`

Defined in: [currency/index.type.ts:148](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/utils/src/currency/index.type.ts#L148)

空值占位文本，默认 `""`

***

### fractionDigits?

> `optional` **fractionDigits?**: `number`

Defined in: [currency/index.type.ts:140](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/utils/src/currency/index.type.ts#L140)

百分数小数位数，默认 `1`；负数取 `0`，超过 `20` 取 `20`，`NaN` 回退默认值

***

### locale?

> `optional` **locale?**: `LocalesArgument`

Defined in: [currency/index.type.ts:138](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/utils/src/currency/index.type.ts#L138)

数字格式的 locale，默认 `"en-US"`

***

### showSign?

> `optional` **showSign?**: `boolean`

Defined in: [currency/index.type.ts:142](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/utils/src/currency/index.type.ts#L142)

是否给正数加 `+`，默认 `true`

***

### useGrouping?

> `optional` **useGrouping?**: `boolean`

Defined in: [currency/index.type.ts:146](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/utils/src/currency/index.type.ts#L146)

是否使用千分位分组，默认 `true`

***

### zeroSign?

> `optional` **zeroSign?**: `boolean`

Defined in: [currency/index.type.ts:144](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/utils/src/currency/index.type.ts#L144)

是否给 `0` 加 `+`，默认 `false`
