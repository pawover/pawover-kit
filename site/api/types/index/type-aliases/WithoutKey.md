[**@pawover/kit-types**](../../index.md)

***

[@pawover/kit-types](../../index.md) / [index](../index.md) / WithoutKey

# Type Alias: WithoutKey\<T, CK\>

> **WithoutKey**\<`T`, `CK`\> = `T` *extends* `unknown` ? `Omit`\<`T`, `CK`\> : `never`

Defined in: [base.ts:96](https://github.com/pawover/pawover-kit/blob/c512d2ad50d5ec652d82da1d2811f0db70a04ab9/packages/types/src/base.ts#L96)

移除对象自有键

在联合类型上逐成员分发 `Omit`，成员各自的键得以保留。不会移除索引签名类型上的键：
`keyof` 退化为 `string` 时 `Omit` 无法定位字面量键；需从产生该类型的显式键集合重建：
`Pick<typeof schema.shape, Exclude<keyof typeof schema.shape, CK>>`。

## Type Parameters

### T

`T`

目标对象类型

### CK

`CK` *extends* `string`

待移除的键名

## Example

```ts
type Node = { id: number; children: string[] };
type WithoutChildren = WithoutKey<Node, "children">; // { id: number }

type Union = { kind: "a"; a: number } | { kind: "b"; b: string };
type WithoutB = WithoutKey<Union, "b">; // { kind: "a"; a: number } | { kind: "b" }
```
