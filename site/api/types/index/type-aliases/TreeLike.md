[**@pawover/kit-types**](../../index.md)

***

[@pawover/kit-types](../../index.md) / [index](../index.md) / TreeLike

# Type Alias: TreeLike\<T, CK, Shape\>

> **TreeLike**\<`T`, `CK`, `Shape`\> = `TreeLikeBase`\<`T`, `CK`\> & `TreeLikeSlot`\<`T`, `CK`, `Shape`\>

Defined in: [base.ts:147](https://github.com/pawover/pawover-kit/blob/c512d2ad50d5ec652d82da1d2811f0db70a04ab9/packages/types/src/base.ts#L147)

描述树类型

递归结构：每个节点的子节点键由形态参数决定是否必填、是否可为 `null`（子节点键名默认为 `children`）。
节点基础类型自带子节点键时由形态参数接管，不再产生交叉冲突。

## Type Parameters

### T

`T` *extends* [`AnyObject`](AnyObject.md)

节点基础类型（需为对象类型）

### CK

`CK` *extends* `string` = `"children"`

子节点键名

### Shape

`Shape` *extends* [`TreeChildrenShape`](TreeChildrenShape.md) = `"required"`

子节点形态，取值为 `TreeChildrenShape`，默认为 `"required"`

## Example

```ts
interface Node {
  id: number;
  name: string;
}

// 默认 required：每个节点都包含 children 数组
const tree: TreeLike<Node> = {
  id: 1,
  name: "root",
  children: [{ id: 2, name: "leaf", children: [] }],
};

// optional：叶子可省略 children
const sparse: TreeLike<Node, "children", "optional"> = { id: 2, name: "leaf" };

// nullable：children 必须存在，值可为 null
const empty: TreeLike<Node, "children", "nullable"> = { id: 3, name: "empty", children: null };
```
