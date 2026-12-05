[**@pawover/kit-utils**](../../index.md)

***

[@pawover/kit-utils](../../index.md) / [index](../index.md) / NumberUtil

# Class: NumberUtil

Defined in: [number/numberUtil.ts:6](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/utils/src/number/numberUtil.ts#L6)

数字工具类

## Constructors

### Constructor

> **new NumberUtil**(): `NumberUtil`

#### Returns

`NumberUtil`

## Methods

### clamp()

> `static` **clamp**(`value`, `interval`): `number`

Defined in: [number/numberUtil.ts:60](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/utils/src/number/numberUtil.ts#L60)

数字区间夹取函数
- 入参校验与 `within` 保持一致：`value` 必须为有限数，`interval` 必须为两个有限数字组成的二元组
- 恒为闭区间；`within` 的开闭由 `includeLeft` / `includeRight` 控制，两者用途不同

#### Parameters

##### value

`number`

待夹取数字

##### interval

\[`number`, `number`\]

由两个有限数字组成的元组 [lower, upper]，要求 `lower <= upper`

#### Returns

`number`

夹取到闭区间 `[lower, upper]` 内的数字

#### Throws

当 `value` 不是有限数、`interval` 不是两个有限数字组成的二元组，或 `interval[0] > interval[1]` 时抛出

#### Example

```ts
NumberUtil.clamp(5, [1, 10]); // 5
NumberUtil.clamp(0, [1, 10]); // 1
NumberUtil.clamp(11, [1, 10]); // 10
NumberUtil.clamp(10, [1, 10]); // 10
```

***

### within()

> `static` **within**(`input`, `interval`, `includeLeft?`, `includeRight?`): `boolean`

Defined in: [number/numberUtil.ts:22](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/utils/src/number/numberUtil.ts#L22)

数字区间检查函数

#### Parameters

##### input

`number`

待检查数字

##### interval

\[`number`, `number`\]

由两个数字组成的元组 [left, right]

##### includeLeft?

`boolean` = `true`

是否包含左边界（默认 true）

##### includeRight?

`boolean` = `false`

是否包含右边界（默认 false）

#### Returns

`boolean`

是否在区间内

#### Throws

当 `input` 不是有限数、`interval` 不是两个有限数字组成的二元组，或 `interval[0] > interval[1]` 时抛出

#### Example

```ts
NumberUtil.within(5, [1, 10]); // true
NumberUtil.within(1, [1, 10], false); // false
```
