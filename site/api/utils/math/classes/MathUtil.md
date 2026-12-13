[**@pawover/kit-utils**](../../index.md)

***

[@pawover/kit-utils](../../index.md) / [math](../index.md) / MathUtil

# Class: MathUtil

Defined in: [math/mathUtil.ts:22](https://github.com/pawover/pawover-kit/blob/ce3c06f1a8bb85c5fa2d8952f3cd74b41674a9f0/packages/utils/src/math/mathUtil.ts#L22)

数学工具类
- 基于 [`mathjs`](https://mathjs.org)

## Constructors

### Constructor

> **new MathUtil**(): `MathUtil`

#### Returns

`MathUtil`

## Methods

### fromPercent()

> `static` **fromPercent**(`value`, `precision?`): `number` \| `null`

Defined in: [math/mathUtil.ts:200](https://github.com/pawover/pawover-kit/blob/ce3c06f1a8bb85c5fa2d8952f3cd74b41674a9f0/packages/utils/src/math/mathUtil.ts#L200)

将百分数转换为小数
- 计算 `Number((value / 100).toFixed(precision))`，消除浮点尾巴
- `null` / `undefined` / `NaN` / `±Infinity` 返回 `null`

#### Parameters

##### value

`number` \| `null` \| `undefined`

待换算的百分数

##### precision?

`number` = `6`

结果小数位数，默认 `6`；负数取 `0`，超过 `20` 取 `20`，`NaN` 回退默认值

#### Returns

`number` \| `null`

小数；空值返回 `null`

#### Example

```ts
MathUtil.fromPercent(25); // 0.25
MathUtil.fromPercent(33.3333); // 0.333333
MathUtil.fromPercent(33.3333333, 4); // 0.3333
MathUtil.fromPercent(null); // null
```

***

### toBignumber()

> `static` **toBignumber**(`mathJsInstance`, `value`, `fallback?`): `BigNumber`

Defined in: [math/mathUtil.ts:43](https://github.com/pawover/pawover-kit/blob/ce3c06f1a8bb85c5fa2d8952f3cd74b41674a9f0/packages/utils/src/math/mathUtil.ts#L43)

将任意类型的值转换为 `math.bignumber`
- 数字与纯数值字符串直接交给 `bignumber`，避免科学计数法被 `StringUtil.toNumber` 剥掉量级
- 字符串先去掉首尾空白再匹配，带空白的科学计数法同样保真
- 含货币符号、千分位等脏文本仍先经 `StringUtil.toNumber` 抽数

#### Parameters

##### mathJsInstance

`MathJsInstance`

mathJs 实例

##### value

`unknown`

任意类型的值

##### fallback?

`BigNumber`

回退值

#### Returns

`BigNumber`

转换后的 BigNumber

#### Example

```ts
import { create, all } from "mathjs";
const math = create(all);
MathUtil.toBignumber(math, "0.1");
MathUtil.toBignumber(math, "1e-7");
MathUtil.toBignumber(math, " 1e-7 ");
MathUtil.toBignumber(math, "$1,234.56");
```

***

### toBignumberOrNull()

> `static` **toBignumberOrNull**(`mathJsInstance`, `value`): `BigNumber` \| `null`

Defined in: [math/mathUtil.ts:86](https://github.com/pawover/pawover-kit/blob/ce3c06f1a8bb85c5fa2d8952f3cd74b41674a9f0/packages/utils/src/math/mathUtil.ts#L86)

将有限数值或纯数值字符串转换为 `math.bignumber`，无法解析时返回 `null`
- 只接受有限 `number` 与 `trim` 后匹配数值格式的字符串，两者直接交给 `bignumber`
- 不从不合规文本抽数，`"$1,234.56"`、`"abc-123"` 返回 `null`

#### Parameters

##### mathJsInstance

`MathJsInstance`

mathJs 实例

##### value

`unknown`

待转换的值

#### Returns

`BigNumber` \| `null`

转换后的 BigNumber；无法解析时返回 `null`

#### Example

```ts
import { create, all } from "mathjs";
const math = create(all);
MathUtil.toBignumberOrNull(math, "0.1"); // BigNumber(0.1)
MathUtil.toBignumberOrNull(math, "0"); // BigNumber(0)
MathUtil.toBignumberOrNull(math, "abc"); // null
```

***

### toDecimal()

#### Call Signature

> `static` **toDecimal**(`mathJsInstance`, `value`, `precision?`, `isFormat?`): `string`

Defined in: [math/mathUtil.ts:129](https://github.com/pawover/pawover-kit/blob/ce3c06f1a8bb85c5fa2d8952f3cd74b41674a9f0/packages/utils/src/math/mathUtil.ts#L129)

将任意类型的值转换为十进制数字字符串

##### Parameters

###### mathJsInstance

`MathJsInstance`

mathJs 实例

###### value

`unknown`

任意类型的值

###### precision?

`number`

精度

###### isFormat?

`true`

是否格式化为字符串

##### Returns

`string`

格式化后的字符串或 BigNumber

##### Example

```ts
// 重载 1: isFormat = true (默认)
MathUtil.toDecimal(math, 0.12345, 2); // "0.12"

// 重载 2: isFormat = false
MathUtil.toDecimal(math, 0.12345, 2, false); // BigNumber(0.12345)
```

#### Call Signature

> `static` **toDecimal**(`mathJsInstance`, `value`, `precision?`, `isFormat?`): `BigNumber`

Defined in: [math/mathUtil.ts:130](https://github.com/pawover/pawover-kit/blob/ce3c06f1a8bb85c5fa2d8952f3cd74b41674a9f0/packages/utils/src/math/mathUtil.ts#L130)

将任意类型的值转换为十进制数字字符串

##### Parameters

###### mathJsInstance

`MathJsInstance`

mathJs 实例

###### value

`unknown`

任意类型的值

###### precision?

`number`

精度

###### isFormat?

`false`

是否格式化为字符串

##### Returns

`BigNumber`

格式化后的字符串或 BigNumber

##### Example

```ts
// 重载 1: isFormat = true (默认)
MathUtil.toDecimal(math, 0.12345, 2); // "0.12"

// 重载 2: isFormat = false
MathUtil.toDecimal(math, 0.12345, 2, false); // BigNumber(0.12345)
```

***

### toEvaluate()

> `static` **toEvaluate**(`mathJsInstance`, `expr`, `scope?`): `string`

Defined in: [math/mathUtil.ts:154](https://github.com/pawover/pawover-kit/blob/ce3c06f1a8bb85c5fa2d8952f3cd74b41674a9f0/packages/utils/src/math/mathUtil.ts#L154)

数学表达式求值

⚠️ 安全警告：mathjs `evaluate` 存在已知的沙箱逃逸向量，**仅限可信输入**（硬编码表达式或受控参数），
切勿直接用于用户提供的表达式。

#### Parameters

##### mathJsInstance

`MathJsInstance`

mathJs 实例

##### expr

`MathExpression`

表达式

##### scope?

`Record`\<`string`, `BigNumber`\>

键值映射

#### Returns

`string`

计算结果的字符串表示

#### Example

```ts
MathUtil.toEvaluate(math, "a + b", { a: 1, b: 2 }); // "3"
```

***

### toPercent()

> `static` **toPercent**(`value`, `precision?`): `number` \| `null`

Defined in: [math/mathUtil.ts:176](https://github.com/pawover/pawover-kit/blob/ce3c06f1a8bb85c5fa2d8952f3cd74b41674a9f0/packages/utils/src/math/mathUtil.ts#L176)

将小数转换为百分数
- 计算 `Number((value * 100).toFixed(precision))`，消除浮点尾巴
- `null` / `undefined` / `NaN` / `±Infinity` 返回 `null`

#### Parameters

##### value

`number` \| `null` \| `undefined`

待换算的小数

##### precision?

`number` = `4`

结果小数位数，默认 `4`；负数取 `0`，超过 `20` 取 `20`，`NaN` 回退默认值

#### Returns

`number` \| `null`

百分数；空值返回 `null`

#### Example

```ts
MathUtil.toPercent(0.25); // 25
MathUtil.toPercent(0.123456); // 12.3456
MathUtil.toPercent(0.12345678, 6); // 12.345678
MathUtil.toPercent(null); // null
```
