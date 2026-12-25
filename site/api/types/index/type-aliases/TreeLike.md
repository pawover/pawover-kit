[**@pawover/kit-types**](../../index.md)

***

[@pawover/kit-types](../../index.md) / [index](../index.md) / TreeLike

# Type Alias: TreeLike\<T, CK, Shape, RO\>

> **TreeLike**\<`T`, `CK`, `Shape`, `RO`\> = `TreeLikeBase`\<`T`, `CK`\> & `TreeLikeSlot`\<`T`, `CK`, `Shape`, `RO`\>

Defined in: [base.ts:176](https://github.com/pawover/pawover-kit/blob/fb6a08b2891d66ec44fb016b431db971c6515993/packages/types/src/base.ts#L176)

描述树类型

递归结构：每个节点的子节点键由形态参数决定是否必填、是否可为 `null`（子节点键名默认为 `children`）。
节点基础类型自带子节点键时由形态参数接管，不再产生交叉冲突。读写轴只作用于子节点数组：
`RO` 为 `true` 时整棵树的子节点数组只读，子节点属性自身仍可赋值（与手写 `children: readonly X[]` 一致）。
`RO` 传字面量 `true` / `false`；传宽 `boolean` 会按条件类型分发，得到两种子节点数组的联合。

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

### RO

`RO` *extends* `boolean` = `false`

是否只读子节点数组，默认为 `false`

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

// required + readonly：整棵树的 children 均为只读数组
const readonlyTree: TreeLike<Node, "children", "required", true> = {
  id: 1,
  name: "root",
  children: [{ id: 2, name: "leaf", children: [] }],
};

// optional + readonly：叶子可省略 children
const readonlySparse: TreeLike<Node, "children", "optional", true> = { id: 2, name: "leaf" };

// nullable + readonly：children 必须存在，值可为只读数组或 null
const readonlyEmpty: TreeLike<Node, "children", "nullable", true> = { id: 3, name: "empty", children: null };
```
