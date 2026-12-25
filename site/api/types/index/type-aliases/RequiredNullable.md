[**@pawover/kit-types**](../../index.md)

***

[@pawover/kit-types](../../index.md) / [index](../index.md) / RequiredNullable

# Type Alias: RequiredNullable\<T\>

> **RequiredNullable**\<`T`\> = `{ [K in keyof T]-?: Exclude<T[K], undefined> }`

Defined in: [base.ts:308](https://github.com/pawover/pawover-kit/blob/b930a44da9e9119fb341a95b06de9cf2907810fb/packages/types/src/base.ts#L308)

必填且保留 null 的浅层对象

保留 `null`、只剔除 `undefined`（与内置 `NonNullable` 相反）：键一律去可选并必填，值剔除 `undefined` 而保留 `null`。
只处理第一层，内层对象与数组元素原样保留；联合类型逐成员分发，各成员保留自身键。
支持用例为对象字面量与接口（zod 契约行）；数组、元组与函数结构上满足约束、会被同态映射，但不属支持用例。
值为纯 `undefined` 的键剔除后为 `never`，键仍然必填。

## Type Parameters

### T

`T` *extends* [`AnyObject`](AnyObject.md)

目标对象类型

## Example

```ts
// 键必填：a 由可选变为必填
type RequiredA = RequiredNullable<{ a?: string }>; // { a: string }

// 值去 undefined：b 的值类型剔除 undefined
type StrippedB = RequiredNullable<{ b: string | undefined }>; // { b: string }

// 保留 null：c 可继续为 null
type KeepsNullC = RequiredNullable<{ c: string | null }>; // { c: string | null }

// 浅层：内层对象的可选键保持不变
type Shallow = RequiredNullable<{ d: { e?: string } }>; // { d: { e?: string } }
```
