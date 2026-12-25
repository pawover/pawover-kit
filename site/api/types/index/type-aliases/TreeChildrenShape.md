[**@pawover/kit-types**](../../index.md)

***

[@pawover/kit-types](../../index.md) / [index](../index.md) / TreeChildrenShape

# Type Alias: TreeChildrenShape

> **TreeChildrenShape** = `"required"` \| `"optional"` \| `"nullable"`

Defined in: [base.ts:75](https://github.com/pawover/pawover-kit/blob/c512d2ad50d5ec652d82da1d2811f0db70a04ab9/packages/types/src/base.ts#L75)

子节点形态

`TreeLike` 第三泛型参数的取值集合：
- `"required"`：每个节点都必须包含子节点键，值为子节点数组
- `"optional"`：子节点键可省略；允许的取值不含 `null`
- `"nullable"`：子节点键必须存在，值可为子节点数组或 `null`；不可省略

## Example

```ts
const requiredShape: TreeChildrenShape = "required";
const optionalShape: TreeChildrenShape = "optional";
const nullableShape: TreeChildrenShape = "nullable";
```
