[**@pawover/kit-utils**](../../index.md)

***

[@pawover/kit-utils](../../index.md) / [index](../index.md) / CurrencyUtil

# Class: CurrencyUtil

Defined in: [currency/currencyUtil.ts:81](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/utils/src/currency/currencyUtil.ts#L81)

货币工具类
- 基于 [`Intl.NumberFormat`](https://developer.mozilla.org/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat) 进行本地化格式化
- 支持精确小数位处理（依赖 `mathjs`）
- `numberFormat` / `moneyFormat` / `percentFormat` / `integerFormat` / `percentText` 的空值契约：`null` / `undefined` / `NaN` / `±Infinity` 返回 `emptyText`（默认 `""`）

## Constructors

### Constructor

> **new CurrencyUtil**(): `CurrencyUtil`

#### Returns

`CurrencyUtil`

## Properties

### CURRENCY\_ENUM

> `readonly` `static` **CURRENCY\_ENUM**: `object`

Defined in: [currency/currencyUtil.ts:101](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/utils/src/currency/currencyUtil.ts#L101)

货币代码到 Locale 的映射枚举
- 键为 ISO 4217 货币代码，值为 BCP 47 语言标签
- 用于 `Intl.NumberFormat` 的本地化数字格式化
- 格式示例基于 `Intl.NumberFormat` 对 `1,234,567.89` 的输出

#### AED

> `readonly` **AED**: `"ar-AE"` = `"ar-AE"`

阿联酋迪拉姆（阿联酋，Locale: 阿拉伯语+阿联酋） → 1,234,567.89

#### ARS

> `readonly` **ARS**: `"es-AR"` = `"es-AR"`

阿根廷比索（阿根廷，Locale: 阿根廷西班牙语） → 1.234.567,89

#### AUD

> `readonly` **AUD**: `"en-AU"` = `"en-AU"`

澳大利亚元（澳大利亚，Locale: 澳大利亚英语） → 1,234,567.89

#### BRL

> `readonly` **BRL**: `"pt-BR"` = `"pt-BR"`

巴西雷亚尔（巴西，Locale: 巴西葡萄牙语） → 1.234.567,89

#### CAD

> `readonly` **CAD**: `"en-CA"` = `"en-CA"`

加拿大元（加拿大，Locale: 加拿大英语） → 1,234,567.89

#### CHF

> `readonly` **CHF**: `"de-CH"` = `"de-CH"`

瑞士法郎（瑞士，Locale: 德语+瑞士） → 1'234'567.89

#### CLP

> `readonly` **CLP**: `"es-CL"` = `"es-CL"`

智利比索（智利，Locale: 智利西班牙语） → 1.234.567,89

#### CNY

> `readonly` **CNY**: `"zh-CN"` = `"zh-CN"`

人民币（中国，Locale: 简体中文） → 1,234,567.89

#### COP

> `readonly` **COP**: `"es-CO"` = `"es-CO"`

哥伦比亚比索（哥伦比亚，Locale: 哥伦比亚西班牙语） → 1.234.567,89

#### CRC

> `readonly` **CRC**: `"es-CR"` = `"es-CR"`

哥斯达黎加科朗（哥斯达黎加，Locale: 哥斯达黎加西班牙语） → 1 234 567,89（空格千分位）

#### CZK

> `readonly` **CZK**: `"cs-CZ"` = `"cs-CZ"`

捷克克朗（捷克，Locale: 捷克语） → 1 234 567,89（空格千分位）

#### DKK

> `readonly` **DKK**: `"da-DK"` = `"da-DK"`

丹麦克朗（丹麦，Locale: 丹麦语） → 1.234.567,89

#### EGP

> `readonly` **EGP**: `"ar-EG"` = `"ar-EG"`

埃及镑（埃及，Locale: 阿拉伯语+埃及） → ١٬٢٣٤٬٥٦٧٫٨٩（阿拉伯数字）

#### EUR

> `readonly` **EUR**: `"de-DE"` = `"de-DE"`

欧元（德国，Locale: 德语+德国，代表欧元区） → 1.234.567,89

#### GBP

> `readonly` **GBP**: `"en-GB"` = `"en-GB"`

英镑（英国，Locale: 英式英语） → 1,234,567.89

#### HKD

> `readonly` **HKD**: `"zh-HK"` = `"zh-HK"`

港元（中国香港，Locale: 繁体中文+香港） → 1,234,567.89

#### HUF

> `readonly` **HUF**: `"hu-HU"` = `"hu-HU"`

匈牙利福林（匈牙利，Locale: 匈牙利语） → 1 234 567,89（空格千分位）

#### IDR

> `readonly` **IDR**: `"id-ID"` = `"id-ID"`

印尼盾（印尼，Locale: 印尼语） → 1.234.567,89

#### ILS

> `readonly` **ILS**: `"he-IL"` = `"he-IL"`

以色列新谢克尔（以色列，Locale: 希伯来语） → 1,234,567.89

#### INR

> `readonly` **INR**: `"en-IN"` = `"en-IN"`

印度卢比（印度，Locale: 英语+印度） → 12,34,567.89（2,2,3 分组）

#### JPY

> `readonly` **JPY**: `"ja-JP"` = `"ja-JP"`

日元（日本，Locale: 日语） → 1,234,567.89

#### KRW

> `readonly` **KRW**: `"ko-KR"` = `"ko-KR"`

韩元（韩国，Locale: 韩语） → 1,234,567.89

#### KWD

> `readonly` **KWD**: `"ar-KW"` = `"ar-KW"`

科威特第纳尔（科威特，Locale: 阿拉伯语+科威特） → ١٬٢٣٤٬٥٦٧٫٨٩（阿拉伯数字）

#### MAD

> `readonly` **MAD**: `"ar-MA"` = `"ar-MA"`

摩洛哥迪拉姆（摩洛哥，Locale: 阿拉伯语+摩洛哥） → 1.234.567,89

#### MOP

> `readonly` **MOP**: `"zh-MO"` = `"zh-MO"`

澳门元（中国澳门，Locale: 繁体中文+澳门） → 1,234,567.89

#### MXN

> `readonly` **MXN**: `"es-MX"` = `"es-MX"`

墨西哥比索（墨西哥，Locale: 墨西哥西班牙语） → 1,234,567.89

#### MYR

> `readonly` **MYR**: `"ms-MY"` = `"ms-MY"`

马来西亚林吉特（马来西亚，Locale: 马来语） → 1,234,567.89

#### NGN

> `readonly` **NGN**: `"en-NG"` = `"en-NG"`

尼日利亚奈拉（尼日利亚，Locale: 英语+尼日利亚） → 1,234,567.89

#### NOK

> `readonly` **NOK**: `"no-NO"` = `"no-NO"`

挪威克朗（挪威，Locale: 挪威语） → 1 234 567,89（空格千分位）

#### NZD

> `readonly` **NZD**: `"en-NZ"` = `"en-NZ"`

新西兰元（新西兰，Locale: 新西兰英语） → 1,234,567.89

#### PEN

> `readonly` **PEN**: `"es-PE"` = `"es-PE"`

秘鲁新索尔（秘鲁，Locale: 秘鲁西班牙语） → 1,234,567.89

#### PHP

> `readonly` **PHP**: `"en-PH"` = `"en-PH"`

菲律宾比索（菲律宾，Locale: 英语+菲律宾） → 1,234,567.89

#### PKR

> `readonly` **PKR**: `"en-PK"` = `"en-PK"`

巴基斯坦卢比（巴基斯坦，Locale: 英语+巴基斯坦） → 1,234,567.89

#### PLN

> `readonly` **PLN**: `"pl-PL"` = `"pl-PL"`

波兰兹罗提（波兰，Locale: 波兰语） → 1 234 567,89（空格千分位）

#### QAR

> `readonly` **QAR**: `"ar-QA"` = `"ar-QA"`

卡塔尔里亚尔（卡塔尔，Locale: 阿拉伯语+卡塔尔） → ١٬٢٣٤٬٥٦٧٫٨٩（阿拉伯数字）

#### RON

> `readonly` **RON**: `"ro-RO"` = `"ro-RO"`

罗马尼亚列伊（罗马尼亚，Locale: 罗马尼亚语） → 1.234.567,89

#### RUB

> `readonly` **RUB**: `"ru-RU"` = `"ru-RU"`

俄罗斯卢布（俄罗斯，Locale: 俄语） → 1 234 567,89（空格千分位）

#### SAR

> `readonly` **SAR**: `"ar-SA"` = `"ar-SA"`

沙特里亚尔（沙特，Locale: 阿拉伯语+沙特） → ١٬٢٣٤٬٥٦٧٫٨٩（阿拉伯数字）

#### SEK

> `readonly` **SEK**: `"sv-SE"` = `"sv-SE"`

瑞典克朗（瑞典，Locale: 瑞典语） → 1 234 567,89（空格千分位）

#### SGD

> `readonly` **SGD**: `"en-SG"` = `"en-SG"`

新加坡元（新加坡，Locale: 英语+新加坡） → 1,234,567.89

#### THB

> `readonly` **THB**: `"th-TH"` = `"th-TH"`

泰铢（泰国，Locale: 泰语） → 1,234,567.89

#### TRY

> `readonly` **TRY**: `"tr-TR"` = `"tr-TR"`

土耳其里拉（土耳其，Locale: 土耳其语） → 1.234.567,89

#### TWD

> `readonly` **TWD**: `"zh-TW"` = `"zh-TW"`

新台币（中国台湾地区，Locale: 繁体中文+台湾） → 1,234,567.89

#### UAH

> `readonly` **UAH**: `"uk-UA"` = `"uk-UA"`

乌克兰格里夫纳（乌克兰，Locale: 乌克兰语） → 1 234 567,89（空格千分位）

#### USD

> `readonly` **USD**: `"en-US"` = `"en-US"`

美元（美国及美元化国家，Locale: 美式英语） → 1,234,567.89

#### VND

> `readonly` **VND**: `"vi-VN"` = `"vi-VN"`

越南盾（越南，Locale: 越南语） → 1.234.567,89

#### XPF

> `readonly` **XPF**: `"fr-PF"` = `"fr-PF"`

太平洋法郎（法属波利尼西亚，Locale: 法语+太平洋） → 1[U+202F]234[U+202F]567,89（窄空格千分位）

#### ZAR

> `readonly` **ZAR**: `"en-ZA"` = `"en-ZA"`

南非兰特（南非，Locale: 英语+南非） → 1 234 567,89（空格千分位）

#### Example

```ts
import { CurrencyUtil } from "@pawover/kit/utils";
// 获取人民币的格式化 locale
const locale = CurrencyUtil.CURRENCY_ENUM.CNY; // "zh-CN"

// 结合 Intl.NumberFormat 使用
new Intl.NumberFormat(CurrencyUtil.CURRENCY_ENUM.USD, {
  style: "currency",
  currency: "USD",
}).format(1234.56); // "$1,234.56"
```

## Methods

### currencyFormatter()

#### Call Signature

> `static` **currencyFormatter**(`value`, `options`): `string` \| `null`

Defined in: [currency/currencyUtil.ts:258](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/utils/src/currency/currencyUtil.ts#L258)

货币格式化
- 使用 `Intl.NumberFormat` 进行本地化数字格式化
- 支持自定义货币符号及位置（首/尾）
- 自动剥离 Intl 注入的不可见 Bidi 控制字符（RTL locale）
- 当值为 `null` 或 `undefined` 时返回 `null`

##### Parameters

###### value

`string` \| `number`

待格式化的数值

###### options

[`FormatterOptions`](../interfaces/FormatterOptions.md)

格式化选项

##### Returns

`string` \| `null`

格式化后的货币字符串，无效输入返回 `null`

##### Example

```ts
import { CurrencyUtil } from "@pawover/kit/utils";

// 重载 1: 有效数值
// 变体 A: 自定义符号
CurrencyUtil.currencyFormatter(1234.56, {
  locales: [CurrencyUtil.CURRENCY_ENUM.CNY, CurrencyUtil.CURRENCY_ENUM.USD],
  currencySign: "¥",
  currencySignPosition: "start",
  currencyFormatOptions: { style: "currency", currency: "CNY" },
}); // "¥ 1,234.56"

// 变体 B: currencySign 为 null → 纯数字
CurrencyUtil.currencyFormatter(1234.56, {
  locales: [CurrencyUtil.CURRENCY_ENUM.CNY, CurrencyUtil.CURRENCY_ENUM.USD],
  currencySign: null,
  currencySignPosition: "start",
  currencyFormatOptions: { style: "currency", currency: "CNY" },
}); // "1,234.56"

// 变体 C: currencySign 省略或为 undefined → 保留 Intl 原生符号
CurrencyUtil.currencyFormatter(1234.56, {
  locales: [CurrencyUtil.CURRENCY_ENUM.CNY, CurrencyUtil.CURRENCY_ENUM.USD],
  currencyFormatOptions: { style: "currency", currency: "CNY" },
}); // "¥ 1,234.56"

// 重载 2: null / undefined
CurrencyUtil.currencyFormatter(null, options); // null
CurrencyUtil.currencyFormatter(undefined, options); // null
```

#### Call Signature

> `static` **currencyFormatter**(`value`, `options`): `string` \| `null`

Defined in: [currency/currencyUtil.ts:259](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/utils/src/currency/currencyUtil.ts#L259)

货币格式化
- 使用 `Intl.NumberFormat` 进行本地化数字格式化
- 支持自定义货币符号及位置（首/尾）
- 自动剥离 Intl 注入的不可见 Bidi 控制字符（RTL locale）
- 当值为 `null` 或 `undefined` 时返回 `null`

##### Parameters

###### value

`string` \| `number` \| `null` \| `undefined`

待格式化的数值

###### options

[`FormatterOptions`](../interfaces/FormatterOptions.md)

格式化选项

##### Returns

`string` \| `null`

格式化后的货币字符串，无效输入返回 `null`

##### Example

```ts
import { CurrencyUtil } from "@pawover/kit/utils";

// 重载 1: 有效数值
// 变体 A: 自定义符号
CurrencyUtil.currencyFormatter(1234.56, {
  locales: [CurrencyUtil.CURRENCY_ENUM.CNY, CurrencyUtil.CURRENCY_ENUM.USD],
  currencySign: "¥",
  currencySignPosition: "start",
  currencyFormatOptions: { style: "currency", currency: "CNY" },
}); // "¥ 1,234.56"

// 变体 B: currencySign 为 null → 纯数字
CurrencyUtil.currencyFormatter(1234.56, {
  locales: [CurrencyUtil.CURRENCY_ENUM.CNY, CurrencyUtil.CURRENCY_ENUM.USD],
  currencySign: null,
  currencySignPosition: "start",
  currencyFormatOptions: { style: "currency", currency: "CNY" },
}); // "1,234.56"

// 变体 C: currencySign 省略或为 undefined → 保留 Intl 原生符号
CurrencyUtil.currencyFormatter(1234.56, {
  locales: [CurrencyUtil.CURRENCY_ENUM.CNY, CurrencyUtil.CURRENCY_ENUM.USD],
  currencyFormatOptions: { style: "currency", currency: "CNY" },
}); // "¥ 1,234.56"

// 重载 2: null / undefined
CurrencyUtil.currencyFormatter(null, options); // null
CurrencyUtil.currencyFormatter(undefined, options); // null
```

***

### integerFormat()

> `static` **integerFormat**(`value`, `options?`): `string`

Defined in: [currency/currencyUtil.ts:503](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/utils/src/currency/currencyUtil.ts#L503)

整数格式化
- 先按 `Math.round` 取整（`.5` 向正无穷，如 `2.5 → 3`、`-2.5 → -2`），再按 `locale` 分组
- `null` / `undefined` / `NaN` / `±Infinity` 返回 `emptyText`

#### Parameters

##### value

`number` \| `null` \| `undefined`

待格式化的数值

##### options?

[`IntegerFormatOptions`](../interfaces/IntegerFormatOptions.md) = `{}`

格式化选项

#### Returns

`string`

格式化后的整数字符串

#### Example

```ts
import { CurrencyUtil } from "@pawover/kit/utils";

CurrencyUtil.integerFormat(1234.5678); // "1,235"
CurrencyUtil.integerFormat(2.5); // "3"
CurrencyUtil.integerFormat(-2.5); // "-2"
CurrencyUtil.integerFormat(1234.5678, { locale: "de-DE" }); // "1.235"
CurrencyUtil.integerFormat(null); // ""
CurrencyUtil.integerFormat(null, { emptyText: "—" }); // "—"
```

***

### moneyFormat()

> `static` **moneyFormat**(`value`, `options?`): `string`

Defined in: [currency/currencyUtil.ts:444](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/utils/src/currency/currencyUtil.ts#L444)

货币符号 + 金额格式化
- 默认符号与金额间留一个空格、负号位于符号之后（`"$ -1,234.50"`）
- `symbol` 省略时经 `resolveSymbol` 从 `currency` 推导（按其 `CURRENCY_ENUM` 的 locale），未知代码回退输出代码本身
- `locale` 只影响数字分组与小数位，不参与符号推导；AUD / USD 等同为 `$` 的币种需传 `symbol` 区分
- 正负号由 `signDisplay` 控制：`"auto"` 仅负数带号，`"always"` 正数与 `0` 带 `+`，`"exceptZero"` 仅正数带 `+`
- `minusSign` 省略时使用 locale 原生负号
- `null` / `undefined` / `NaN` / `±Infinity` 返回 `emptyText`

#### Parameters

##### value

`number` \| `null` \| `undefined`

待格式化的数值

##### options?

[`MoneyFormatOptions`](../interfaces/MoneyFormatOptions.md) = `{}`

格式化选项

#### Returns

`string`

格式化后的金额字符串

#### Example

```ts
import { CurrencyUtil } from "@pawover/kit/utils";

CurrencyUtil.moneyFormat(1234.5); // "$ 1,234.50"
CurrencyUtil.moneyFormat(-1234.5); // "$ -1,234.50"
CurrencyUtil.moneyFormat(1234.5, { spacing: "none" }); // "$1,234.50"
CurrencyUtil.moneyFormat(-1234.5, { signPlacement: "beforeSymbol" }); // "-$ 1,234.50"
CurrencyUtil.moneyFormat(1234.5, { locale: "de-DE" }); // "$ 1.234,50"
CurrencyUtil.moneyFormat(1234.5, { currency: "cny" }); // "¥ 1,234.50"
CurrencyUtil.moneyFormat(1234.5, { currency: "AUD" }); // "$ 1,234.50" — locale 不改变符号
CurrencyUtil.moneyFormat(1234.5, { currency: "AUD", symbol: "A$" }); // "A$ 1,234.50"
CurrencyUtil.moneyFormat(1234.5, { symbol: "HK$" }); // "HK$ 1,234.50"
CurrencyUtil.moneyFormat(1234.5, { symbol: "" }); // "1,234.50"
CurrencyUtil.moneyFormat(1234.5, { signDisplay: "always" }); // "$ +1,234.50"
CurrencyUtil.moneyFormat(0, { signDisplay: "exceptZero" }); // "$ 0.00"
CurrencyUtil.moneyFormat(-1234.5, { signDisplay: "always", signPlacement: "beforeSymbol" }); // "-$ 1,234.50"
CurrencyUtil.moneyFormat(1234.5, { signDisplay: "always", minusSign: "−", signPlacement: "beforeSymbol", spacing: "none" }); // "+$1,234.50"
CurrencyUtil.moneyFormat(-1234.5, { signDisplay: "always", minusSign: "−", signPlacement: "beforeSymbol", spacing: "none" }); // "−$1,234.50"
CurrencyUtil.moneyFormat(null); // ""
CurrencyUtil.moneyFormat(null, { emptyText: "—" }); // "—"
```

***

### numberFormat()

> `static` **numberFormat**(`value`, `options?`): `string`

Defined in: [currency/currencyUtil.ts:383](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/utils/src/currency/currencyUtil.ts#L383)

纯数字格式化
- 千分位分组 + 固定小数位，默认 `en-US` 口径（可经 `locale` 覆盖），不输出货币符号
- `null` / `undefined` / `NaN` / `±Infinity` 返回 `emptyText`

#### Parameters

##### value

`number` \| `null` \| `undefined`

待格式化的数值

##### options?

[`NumberFormatOptions`](../interfaces/NumberFormatOptions.md) = `{}`

格式化选项

#### Returns

`string`

格式化后的数字字符串

#### Example

```ts
import { CurrencyUtil } from "@pawover/kit/utils";

CurrencyUtil.numberFormat(1234.5); // "1,234.50"
CurrencyUtil.numberFormat(0); // "0.00"
CurrencyUtil.numberFormat(-1234.5); // "-1,234.50"
CurrencyUtil.numberFormat(1234.5, { minimumFractionDigits: 0, maximumFractionDigits: 2 }); // "1,234.5"
CurrencyUtil.numberFormat(1234.5, { useGrouping: false }); // "1234.50"
CurrencyUtil.numberFormat(1234.5, { locale: "de-DE" }); // "1.234,50"
CurrencyUtil.numberFormat(1234.5, { maximumFractionDigits: -1 }); // "1,235"
CurrencyUtil.numberFormat(null); // ""
CurrencyUtil.numberFormat(Number.NaN, { emptyText: "—" }); // "—"
```

***

### percentFormat()

> `static` **percentFormat**(`value`, `options?`): `string`

Defined in: [currency/currencyUtil.ts:546](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/utils/src/currency/currencyUtil.ts#L546)

百分比格式化
- 入参为小数，按 `locale` 的百分数格式输出（`0.25 → "25.0%"`、`de-DE → "25,0 %"`）
- `showSign` 为 `true` 时按 locale 输出正负号，`0` 亦带 `+`
- `null` / `undefined` / `NaN` / `±Infinity` 返回 `emptyText`

#### Parameters

##### value

`number` \| `null` \| `undefined`

待格式化的数值

##### options?

[`PercentFormatOptions`](../interfaces/PercentFormatOptions.md) = `{}`

格式化选项

#### Returns

`string`

格式化后的百分数字符串

#### Example

```ts
import { CurrencyUtil } from "@pawover/kit/utils";

CurrencyUtil.percentFormat(0.25); // "25.0%"
CurrencyUtil.percentFormat(0.2567, { fractionDigits: 0 }); // "26%"
CurrencyUtil.percentFormat(-0.05, { showSign: true }); // "-5.0%"
CurrencyUtil.percentFormat(12.3456, { fractionDigits: 1 }); // "1,234.6%"
CurrencyUtil.percentFormat(12.3456, { fractionDigits: 1, useGrouping: false }); // "1234.6%"
CurrencyUtil.percentFormat(0.25, { locale: "de-DE" }); // "25,0\u00A0%"（空格为 U+00A0）
CurrencyUtil.percentFormat(null); // ""
```

***

### percentText()

> `static` **percentText**(`value`, `options?`): `string`

Defined in: [currency/currencyUtil.ts:596](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/utils/src/currency/currencyUtil.ts#L596)

百分比文案格式化
- 入参为百分数（`25 → "+25.0%"`）
- 默认正数加 `+`、负数用 locale 负号、`0` 不加号；`zeroSign: true` 时 `0` 也加 `+`
- 四舍五入后落为 `0.0` 的非零值保留原值符号（`0.04 → "+0.0%"`）
- `null` / `undefined` / `NaN` / `±Infinity` 返回 `emptyText`

#### Parameters

##### value

`number` \| `null` \| `undefined`

待格式化的百分数

##### options?

[`PercentTextOptions`](../interfaces/PercentTextOptions.md) = `{}`

格式化选项

#### Returns

`string`

格式化后的百分比文案

#### Example

```ts
import { CurrencyUtil } from "@pawover/kit/utils";

CurrencyUtil.percentText(25); // "+25.0%"
CurrencyUtil.percentText(-12.34); // "-12.3%"
CurrencyUtil.percentText(12345.6); // "+12,345.6%"
CurrencyUtil.percentText(12345.6, { useGrouping: false }); // "+12345.6%"
CurrencyUtil.percentText(0); // "0.0%"
CurrencyUtil.percentText(0, { zeroSign: true }); // "+0.0%"
CurrencyUtil.percentText(0.04); // "+0.0%"
CurrencyUtil.percentText(0.04, { showSign: false }); // "0.0%"
CurrencyUtil.percentText(null); // ""
```

***

### resolveSymbol()

> `static` **resolveSymbol**(`currency`, `options?`): `string` \| `null`

Defined in: [currency/currencyUtil.ts:331](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/utils/src/currency/currencyUtil.ts#L331)

将 ISO 4217 货币代码解析为货币符号
- 符号取自 `Intl.NumberFormat` 的 `currency` 段
- 省略 `locale` 时，`CURRENCY_ENUM` 收录的代码按其 locale 取符号，其余按 `en-US`
- 非 ISO 4217 代码返回 `null`
- 同一币种在不同 locale 下符号可能不同（如 `AUD` 在 `en-AU` 下为 `$`、在 `en-US` 下为 `A$`）
- 仅接受对象选项 `{ locale }`；旧的位置参数 `string` / `string[]` / `Intl.Locale` 在运行期抛错

#### Parameters

##### currency

`string`

ISO 4217 货币代码，大小写不敏感

##### options?

[`ResolveSymbolOptions`](../interfaces/ResolveSymbolOptions.md)

选项对象

#### Returns

`string` \| `null`

货币符号，未知代码返回 `null`

#### Throws

第二参数不是对象时抛出

#### Example

```ts
import { CurrencyUtil } from "@pawover/kit/utils";

// 省略 locale: 按 CURRENCY_ENUM 或 en-US
CurrencyUtil.resolveSymbol("USD"); // "$"
CurrencyUtil.resolveSymbol("CNY"); // "¥"
CurrencyUtil.resolveSymbol("LKR"); // "LKR"

// 指定 locale: 同一货币在不同地区的符号由调用方决定
CurrencyUtil.resolveSymbol("LKR", { locale: "si-LK" }); // "රු."
CurrencyUtil.resolveSymbol("LKR", { locale: "ta-LK" }); // "Rs."

// 同一货币不同 locale 的符号差异
CurrencyUtil.resolveSymbol("AUD", { locale: "en-AU" }); // "$"
CurrencyUtil.resolveSymbol("AUD", { locale: "en-US" }); // "A$"

CurrencyUtil.resolveSymbol("XYZ"); // null
```

***

### toRealValue()

#### Call Signature

> `static` **toRealValue**\<`T`\>(`mathJsInstance`, `value`, `precision?`, `stringMode?`): `ToRealValueResult`\<`T`, `string`\>

Defined in: [currency/currencyUtil.ts:661](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/utils/src/currency/currencyUtil.ts#L661)

将任意数值转换为精确的十进制值
- 基于 `mathjs` 的 `bignumber` 处理，避免浮点数精度问题
- 支持科学计数法数值与纯数值字符串；含货币符号、千分位的脏文本仍先抽数
- 当值为 `null` 或 `undefined` 时返回 `null`
- `stringMode` 为 `false` 时负零归一为 `0`

##### Type Parameters

###### T

`T` *extends* `string` \| `number` \| `null` \| `undefined`

##### Parameters

###### mathJsInstance

`MathJsInstance`

`mathjs` 实例

###### value

`T`

待转换的数值

###### precision?

`number`

小数精度位数

###### stringMode?

`true`

是否返回字符串类型，默认 `true`

##### Returns

`ToRealValueResult`\<`T`, `string`\>

精确的十进制值，无效输入返回 `null`

##### Example

```ts
import { create, all } from "mathjs";
import { CurrencyUtil } from "@pawover/kit/utils";

const math = create(all);

// 重载 1: stringMode 省略 / undefined / true → string
CurrencyUtil.toRealValue(math, "0.1"); // "0.1"
CurrencyUtil.toRealValue(math, 0.1 + 0.2, 2); // "0.30"
CurrencyUtil.toRealValue(math, "0.1", undefined, true); // "0.1"
CurrencyUtil.toRealValue(math, 1e21, 2); // "1000000000000000000000.00"

// 重载 2: stringMode = false → number
CurrencyUtil.toRealValue(math, "0.1", undefined, false); // 0.1
CurrencyUtil.toRealValue(math, 1e-7, 2, false); // 0
CurrencyUtil.toRealValue(math, -3e-7, 2, false); // 0

// 重载 3: stringMode 为 boolean（未收窄）→ number | string
const getMode = (): boolean => false;
CurrencyUtil.toRealValue(math, "0.1", undefined, getMode()); // 0.1 | "0.1"

// 变体: null / undefined 与可空联合值 → 返回追加 null
CurrencyUtil.toRealValue(math, null); // null
CurrencyUtil.toRealValue(math, undefined); // null
CurrencyUtil.toRealValue(math, null, 2, false); // null
const value: string | number | null = null;
CurrencyUtil.toRealValue(math, value, 2, getMode()); // null | 0.1 | "0.1"
```

#### Call Signature

> `static` **toRealValue**\<`T`\>(`mathJsInstance`, `value`, `precision`, `stringMode`): `ToRealValueResult`\<`T`, `number`\>

Defined in: [currency/currencyUtil.ts:662](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/utils/src/currency/currencyUtil.ts#L662)

将任意数值转换为精确的十进制值
- 基于 `mathjs` 的 `bignumber` 处理，避免浮点数精度问题
- 支持科学计数法数值与纯数值字符串；含货币符号、千分位的脏文本仍先抽数
- 当值为 `null` 或 `undefined` 时返回 `null`
- `stringMode` 为 `false` 时负零归一为 `0`

##### Type Parameters

###### T

`T` *extends* `string` \| `number` \| `null` \| `undefined`

##### Parameters

###### mathJsInstance

`MathJsInstance`

`mathjs` 实例

###### value

`T`

待转换的数值

###### precision

`number` \| `undefined`

小数精度位数

###### stringMode

`false`

是否返回字符串类型，默认 `true`

##### Returns

`ToRealValueResult`\<`T`, `number`\>

精确的十进制值，无效输入返回 `null`

##### Example

```ts
import { create, all } from "mathjs";
import { CurrencyUtil } from "@pawover/kit/utils";

const math = create(all);

// 重载 1: stringMode 省略 / undefined / true → string
CurrencyUtil.toRealValue(math, "0.1"); // "0.1"
CurrencyUtil.toRealValue(math, 0.1 + 0.2, 2); // "0.30"
CurrencyUtil.toRealValue(math, "0.1", undefined, true); // "0.1"
CurrencyUtil.toRealValue(math, 1e21, 2); // "1000000000000000000000.00"

// 重载 2: stringMode = false → number
CurrencyUtil.toRealValue(math, "0.1", undefined, false); // 0.1
CurrencyUtil.toRealValue(math, 1e-7, 2, false); // 0
CurrencyUtil.toRealValue(math, -3e-7, 2, false); // 0

// 重载 3: stringMode 为 boolean（未收窄）→ number | string
const getMode = (): boolean => false;
CurrencyUtil.toRealValue(math, "0.1", undefined, getMode()); // 0.1 | "0.1"

// 变体: null / undefined 与可空联合值 → 返回追加 null
CurrencyUtil.toRealValue(math, null); // null
CurrencyUtil.toRealValue(math, undefined); // null
CurrencyUtil.toRealValue(math, null, 2, false); // null
const value: string | number | null = null;
CurrencyUtil.toRealValue(math, value, 2, getMode()); // null | 0.1 | "0.1"
```

#### Call Signature

> `static` **toRealValue**\<`T`\>(`mathJsInstance`, `value`, `precision`, `stringMode`): `ToRealValueResult`\<`T`, `string` \| `number`\>

Defined in: [currency/currencyUtil.ts:663](https://github.com/pawover/pawover-kit/blob/1778057bc57662b784abad52c005ee24ac724d65/packages/utils/src/currency/currencyUtil.ts#L663)

将任意数值转换为精确的十进制值
- 基于 `mathjs` 的 `bignumber` 处理，避免浮点数精度问题
- 支持科学计数法数值与纯数值字符串；含货币符号、千分位的脏文本仍先抽数
- 当值为 `null` 或 `undefined` 时返回 `null`
- `stringMode` 为 `false` 时负零归一为 `0`

##### Type Parameters

###### T

`T` *extends* `string` \| `number` \| `null` \| `undefined`

##### Parameters

###### mathJsInstance

`MathJsInstance`

`mathjs` 实例

###### value

`T`

待转换的数值

###### precision

`number` \| `undefined`

小数精度位数

###### stringMode

`boolean` \| `undefined`

是否返回字符串类型，默认 `true`

##### Returns

`ToRealValueResult`\<`T`, `string` \| `number`\>

精确的十进制值，无效输入返回 `null`

##### Example

```ts
import { create, all } from "mathjs";
import { CurrencyUtil } from "@pawover/kit/utils";

const math = create(all);

// 重载 1: stringMode 省略 / undefined / true → string
CurrencyUtil.toRealValue(math, "0.1"); // "0.1"
CurrencyUtil.toRealValue(math, 0.1 + 0.2, 2); // "0.30"
CurrencyUtil.toRealValue(math, "0.1", undefined, true); // "0.1"
CurrencyUtil.toRealValue(math, 1e21, 2); // "1000000000000000000000.00"

// 重载 2: stringMode = false → number
CurrencyUtil.toRealValue(math, "0.1", undefined, false); // 0.1
CurrencyUtil.toRealValue(math, 1e-7, 2, false); // 0
CurrencyUtil.toRealValue(math, -3e-7, 2, false); // 0

// 重载 3: stringMode 为 boolean（未收窄）→ number | string
const getMode = (): boolean => false;
CurrencyUtil.toRealValue(math, "0.1", undefined, getMode()); // 0.1 | "0.1"

// 变体: null / undefined 与可空联合值 → 返回追加 null
CurrencyUtil.toRealValue(math, null); // null
CurrencyUtil.toRealValue(math, undefined); // null
CurrencyUtil.toRealValue(math, null, 2, false); // null
const value: string | number | null = null;
CurrencyUtil.toRealValue(math, value, 2, getMode()); // null | 0.1 | "0.1"
```
