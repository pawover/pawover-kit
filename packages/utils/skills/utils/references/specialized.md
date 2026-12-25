# Specialized utilities

The core classes cover most data-shape work. This reference covers the classes
that exist for a specific domain. Import them from the same entry unless noted.

## `CurrencyUtil`

`currencyFormatter` uses `Intl.NumberFormat` and works without `mathjs`.
`toRealValue` requires a `mathjs` instance and is intended for precise decimal
arithmetic.

```ts
import { create, all } from "mathjs";
import { CurrencyUtil } from "@pawover/kit-utils";

const math = create(all);

CurrencyUtil.currencyFormatter(1234.56, {
  locales: [CurrencyUtil.CURRENCY_ENUM.CNY, CurrencyUtil.CURRENCY_ENUM.USD],
  currencySign: "¥",
  currencySignPosition: "start",
  currencyFormatOptions: { style: "currency", currency: "CNY" },
}); // "¥ 1,234.56"

CurrencyUtil.currencyFormatter(1234.56, {
  locales: [CurrencyUtil.CURRENCY_ENUM.CNY, CurrencyUtil.CURRENCY_ENUM.USD],
  currencySign: null,
  currencySignPosition: "start",
  currencyFormatOptions: { style: "currency", currency: "CNY" },
}); // "1,234.56"

CurrencyUtil.toRealValue(math, 0.1 + 0.2, 2); // "0.30"
CurrencyUtil.toRealValue(math, "0.1", undefined, false); // 0.1
```

`currencySign` has three states: a non-empty string replaces the symbol, `null`
removes it, and `undefined` keeps the native `Intl` symbol. `toRealValue`
returns `null` for `null` / `undefined` input.

`numberFormat`, `moneyFormat`, `integerFormat`, `percentFormat`, and
`percentText` are `Intl`-based and need no `mathjs`. The formatters default to
`locale: "en-US"` and `emptyText: ""`, and return `emptyText` for `null`,
`undefined`, `NaN`, and `±Infinity`. `resolveSymbol` is also `Intl`-based but
takes a currency code string and has no `emptyText` contract.

```ts
import { CurrencyUtil } from "@pawover/kit-utils";

CurrencyUtil.numberFormat(1234.5); // "1,234.50"
CurrencyUtil.numberFormat(1234.5, { locale: "de-DE", useGrouping: false }); // "1234,50"
CurrencyUtil.numberFormat(null, { emptyText: "—" }); // "—"
CurrencyUtil.numberFormat(400, { minimumFractionDigits: 0, maximumFractionDigits: 2 }); // "400"
CurrencyUtil.numberFormat(1234.5, { minimumFractionDigits: 0, maximumFractionDigits: 2, useGrouping: false }); // "1234.5"

CurrencyUtil.resolveSymbol("CNY"); // "¥"
CurrencyUtil.resolveSymbol("LKR", { locale: "si-LK" }); // "රු."
CurrencyUtil.resolveSymbol("AUD", { locale: "en-US" }); // "A$"
CurrencyUtil.resolveSymbol("XYZ"); // null

CurrencyUtil.moneyFormat(1234.5); // "$ 1,234.50"
CurrencyUtil.moneyFormat(-1234.5, { signPlacement: "beforeSymbol" }); // "-$ 1,234.50"
CurrencyUtil.moneyFormat(1234.5, { currency: "CNY", spacing: "none" }); // "¥1,234.50"
CurrencyUtil.moneyFormat(1234.5, { currency: "AUD", symbol: "A$" }); // "A$ 1,234.50"
CurrencyUtil.moneyFormat(1234.5, { signDisplay: "always", minusSign: "−", signPlacement: "beforeSymbol", spacing: "none" }); // "+$1,234.50"
CurrencyUtil.moneyFormat(-1234.5, { signDisplay: "always", minusSign: "−", signPlacement: "beforeSymbol", spacing: "none" }); // "−$1,234.50"

CurrencyUtil.integerFormat(2.5); // "3"
CurrencyUtil.integerFormat(-2.5); // "-2"

CurrencyUtil.percentFormat(0.25); // "25.0%"
CurrencyUtil.percentFormat(0.25, { locale: "de-DE" }); // "25,0\u00A0%"
CurrencyUtil.percentFormat(12.3456, { fractionDigits: 1, useGrouping: false }); // "1234.6%"

CurrencyUtil.percentText(25); // "+25.0%"
CurrencyUtil.percentText(-12.34); // "-12.3%"
CurrencyUtil.percentText(12345.6, { useGrouping: false }); // "+12345.6%"
```

`locale` changes grouping and fraction separators only; the currency symbol
still comes from `currency` or the explicit `symbol`. `resolveSymbol(currency,
{ locale? })` reads the symbol from the given locale; without it, codes in
`CURRENCY_ENUM` use their mapped locale and the rest use `en-US`. It returns
`null` for unknown ISO 4217 codes, accepts only the options object, and throws
at runtime when a legacy positional locale is passed. `moneyFormat` falls back
to the uppercased code when the symbol is unknown. Several currencies share the
same symbol in their own locale: AUD, CAD, SGD, and NZD all resolve to `"$"`
under `en-AU`, `en-CA`, `en-SG`, and `en-NZ`. `moneyFormat`'s `locale` never
changes the symbol, so pass an explicit `symbol` such as `"A$"` when the amount
must stay distinguishable. `numberFormat` covers compact and
trailing-zero output through fraction options: compact is
`{ minimumFractionDigits: 0, maximumFractionDigits: 2 }`, and dropping the
grouping additionally sets `useGrouping: false`.
`integerFormat` rounds with `Math.round` (`.5` toward `+∞`) before grouping.
Negative zero formats as zero (`integerFormat(-0.5)` → `"0"`).
`percentFormat` takes a decimal and uses `Intl` percent style, so the percent
sign and spacing follow the locale; `showSign: true` adds the locale sign,
including for `0`. `percentText` takes a percent value instead, defaults to
showing `+` for positives, and keeps the sign of values that round to `0.0`
(`0.04` → `"+0.0%"`). Both percent formatters accept `useGrouping: false` to
drop thousands separators.
`moneyFormat` signs through `signDisplay`: `"auto"` (default) only signs
negatives, `"always"` signs positives and `0`, and `"exceptZero"` signs
positives only. `minusSign` overrides the locale's native minus character.
The signed-delta shape is `signDisplay: "always"`, `minusSign: "−"`,
`signPlacement: "beforeSymbol"`, and `spacing: "none"`.
`fractionDigits` and `maximumFractionDigits` clamp to `0`–`20`, and `NaN` falls
back to the default. With `signPlacement: "beforeSymbol"` the formatter keeps
the locale's native minus character (for example `sv-SE` yields `−`, not `-`).

## `DateTimeUtil`

`DateTimeUtil` exposes duration constants, format templates, and local time-zone
information. It does not parse or format dates by itself; use `Intl.DateTimeFormat`
or a date library for that.

```ts
import { DateTimeUtil } from "@pawover/kit-utils";

DateTimeUtil.MILLISECONDS_PER_SECOND; // 1000
DateTimeUtil.SECOND_PER_DAY; // 86400
DateTimeUtil.FORMAT.ISO_DATE; // "yyyy-MM-dd"
DateTimeUtil.FORMAT.CN_DATE_TIME; // "yyyy年MM月dd日 HH时mm分ss秒"
DateTimeUtil.getTimeZone(); // { UTC: "UTC+8", timeZone: "Asia/Shanghai" }
```

## `EnvUtil`

`EnvUtil` classifies the runtime and physical device. The browser / worker /
React Native flags are static fields evaluated when the module loads, so an SSR
server that imports the package in Node gets permanent `false` values for that
module instance.

```ts
import { EnvUtil } from "@pawover/kit-utils";

EnvUtil.isBrowser();
EnvUtil.isWebWorker();
EnvUtil.isReactNative();
EnvUtil.isIframe();
EnvUtil.isMobile(); // width < 768 and screen diagonal < 7 inches
EnvUtil.isTablet(); // 768 <= width <= 1200, or 7 <= diagonal < 13 inches
EnvUtil.isDesktop(); // width >= 1200 and diagonal >= 10 inches
EnvUtil.isIOSMobile();
EnvUtil.isWindowsDesktop();
EnvUtil.isMacOSDesktop();
```

The device helpers return `false` when `window` is unavailable. `isTablet`
intentionally keeps the 1366×768 laptop classification documented in the
repository domain notes; do not replace it with a pure width check.

## `FunctionUtil`

`to` converts a promise to a tuple and optionally attaches context to the error.
`toPromise` normalizes a sync or async function and captures synchronous throws.
`toArgs` is for legacy `arguments` objects; prefer rest parameters in new code.

```ts
import { FunctionUtil } from "@pawover/kit-utils";

const [error, data] = await FunctionUtil.to(Promise.resolve(42));
if (error) {
  // handle error
} else {
  console.log(data);
}

FunctionUtil.toPromise(() => 42).then((value) => value);
FunctionUtil.toPromise(() => {
  throw new Error("sync failure");
}).catch((error) => error);
```

`to` returns `[null, data]` on success and `[error, undefined]` on failure. Check
the first element before using the second.

## `I18nUtil`

`toFullLocale` maps a base language to its primary locale; `toBaseLanguage`
strips the region; `toLocaleDisplayName` uses `Intl.DisplayNames`. A returned
value is not guaranteed to be a valid BCP 47 tag when normalization fails.

```ts
import { I18nUtil } from "@pawover/kit-utils";

I18nUtil.toFullLocale("en"); // "en-US"
I18nUtil.toFullLocale("en-US"); // "en-US"
I18nUtil.toFullLocale("xx"); // "xx" (unchanged)

I18nUtil.toBaseLanguage("en-US"); // "en"
I18nUtil.toBaseLanguage("EN-US"); // "EN" (case preserved)

I18nUtil.toLocaleDisplayName("US", { language: "zh" }); // "美国"
I18nUtil.toLocaleDisplayName("en", { language: "zh" }); // "英语"
I18nUtil.toLocaleDisplayName("xx", { fallback: "未知" }); // "未知"
```

`LOCALE_ENUM` is a country/region code map, and `PRIMARY_LANGUAGE_ENUM` maps a
base language to one representative locale. Use these maps instead of
hand-maintaining locale strings.

## `MimeUtil`

`MimeUtil` maps extensions to MIME types and back. The maps are static; use the
methods for lookup.

```ts
import { MimeUtil } from "@pawover/kit-utils";

MimeUtil.fromExtension(".png"); // ["image/png"]
MimeUtil.fromExtension("png"); // ["image/png"] — a leading dot is optional
MimeUtil.fromExtension(".PNG"); // ["image/png"]
MimeUtil.toExtension("IMAGE/PNG"); // [".png"]
MimeUtil.FILE_MIME.PDF; // "application/pdf"
```

Both lookups lowercase their input, and `fromExtension` accepts the extension
with or without a leading dot.

## `ThemeUtil`

`ThemeUtil` provides the fixed theme values and the theme mode that can follow
the system.

```ts
import { ThemeUtil } from "@pawover/kit-utils";

ThemeUtil.THEME.LIGHT; // "light"
ThemeUtil.THEME.DARK; // "dark"
ThemeUtil.THEME_MODE.SYSTEM; // "system"
ThemeUtil.THEME_MODE.LIGHT; // "light"
ThemeUtil.THEME_MODE.DARK; // "dark"
```

## `MathUtil` (subpath)

`MathUtil` is exposed from `@pawover/kit-utils/math` because `mathjs` is an
optional peer. It wraps `mathjs` `bignumber` conversion, decimal formatting, and
expression evaluation. Numbers and numeric strings (including scientific
notation such as `1e-7`) go straight to `bignumber`; only dirty text like
`$1,234.56` is cleaned through `StringUtil.toNumber` first. `evaluate` accepts
trusted expressions only; do not pass untrusted user input to it.
`toPercent` / `fromPercent` need no `mathjs`: they convert between decimal and
percent with a fixed precision, and return `null` for `null`, `undefined`, `NaN`,
and `±Infinity`.

`toBignumberOrNull` is the strict parser for unvalidated input such as amount
fields. It accepts only finite numbers and strings that still match the numeric
format after trimming, and returns `null` for everything else: `0`, `"0"`,
`"0.0"`, `"00"`, and `"-0"` all give `BigNumber(0)`, while `null`, `undefined`,
`""`, `" "`, `"false"`, `"NaN"`, `"Infinity"`, `NaN`, `±Infinity`, symbols, and
booleans give `null`. It never extracts digits from dirty text, so
`"$1,234.56"`, `"abc-123"`, `"1,2"`, and `"0x10"` also give `null`. Branch on
that `null` to reject input; `toBignumber` stays the lenient variant whose
fallback is `BigNumber(0)`.

```ts
import { create, all } from "mathjs";
import { MathUtil } from "@pawover/kit-utils/math";

const math = create(all);

MathUtil.toBignumber(math, "0.1");
MathUtil.toDecimal(math, 0.12345, 2); // "0.12"
MathUtil.toDecimal(math, 0.12345, 2, false); // BigNumber(0.12345)
MathUtil.toEvaluate(math, "a + b", { a: math.bignumber(1), b: math.bignumber(2) }); // "3"

MathUtil.toBignumberOrNull(math, "0"); // BigNumber(0)
MathUtil.toBignumberOrNull(math, "$1,234.56"); // null

MathUtil.toPercent(0.25); // 25
MathUtil.fromPercent(25); // 0.25
MathUtil.toPercent(null); // null
```

## `ViteUtil` (subpath)

`ViteUtil.toProxy` builds a Vite `server.proxy` object from `[prefix, target]`
pairs. It escapes the prefix for the rewrite regex and disables TLS verification
for HTTPS targets. The latter is a development-only convenience.

```ts
import { ViteUtil } from "@pawover/kit-utils/vite";

const proxyList: [string, string][] = [
  ["/api", "http://localhost:3000"],
  ["/mock", "https://example.com"],
];

const proxy = ViteUtil.toProxy(proxyList, { timeout: 5000 });
// {
//   "/api": { target: "http://localhost:3000", changeOrigin: true, ws: true, rewrite: [Function] },
//   "/mock": { target: "https://example.com", changeOrigin: true, ws: true, secure: false, rewrite: [Function] }
// }
```

`options` is spread into every proxy entry after the defaults, so it can override
`changeOrigin`, `ws`, `secure`, or `rewrite`. Do not enable `secure: false` in a
production proxy.

## Helper quick reference

A few frequently needed behaviors live on the core classes; their detailed
behavior belongs with the class references linked below.

| Helper | Behavior |
| --- | --- |
| `NumberUtil.clamp(value, [lower, upper])` | Bounds a number to a closed interval; validates its arguments like `within` (finite value, tuple of two finite numbers) and throws when `lower > upper`. The interval is always closed; `within` lets `includeLeft` / `includeRight` choose open or closed bounds. |
| `ArrayUtil.uniqueBy(list, keyFn)` | Keeps the first item per `keyFn` result, preserves order, and accepts `readonly` input; `keyFn` receives the original input index. |
| `TreeUtil.find` / `TreeUtil.forEach` option `prune(row, meta)` | Returning `true` skips that node's subtree; the node itself is still visited, and `find` can still match it. Keep it pure; its evaluation point depends on `strategy`. |
| `TreeUtil.rowsToTree` option `orphan: "promote" \| "drop"` | `"promote"` (default) turns missing-parent rows into roots; `"drop"` discards them with their subtrees. Neither mode emits a parent cycle. |
| `TreeUtil.rowsToTree` option `rootParentId` | Treats rows whose `parentId` equals this sentinel value, such as `"0"` or `0`, as roots; this holds even when a row with that id exists. Omit it when roots are the nullish or self-referencing parent rows, or, under `orphan: "promote"`, rows with a missing parent. |
| `TreeUtil.treeToRows` options | The traversal options without `prune`; `parentId` and other fields are copied as-is. |

```ts
import { ArrayUtil, NumberUtil, TreeUtil } from "@pawover/kit-utils";

NumberUtil.clamp(11, [1, 10]); // 10
ArrayUtil.uniqueBy([{ id: 1 }, { id: 1 }], (row) => row.id); // [{ id: 1 }]

const tree = [{ id: 1, disabled: false, children: [{ id: 2, disabled: true }] }];
TreeUtil.find(tree, (row) => row.id === 2, { prune: (row) => row.disabled });

const rows: { id: number; parentId: number | null }[] = [
  { id: 1, parentId: null },
  { id: 2, parentId: 999 },
];
TreeUtil.rowsToTree(rows, { orphan: "drop" }); // [{ id: 1, parentId: null, children: [] }]
```

See [array, object, and string helpers](array-object-string.md) for `uniqueBy`
in context and [tree operations](tree.md) for `prune` and `orphan`.

