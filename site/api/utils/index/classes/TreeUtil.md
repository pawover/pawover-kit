[**@pawover/kit-utils**](../../index.md)

***

[@pawover/kit-utils](../../index.md) / [index](../index.md) / TreeUtil

# Class: TreeUtil

Defined in: [tree/treeUtil.ts:16](https://github.com/pawover/pawover-kit/blob/c512d2ad50d5ec652d82da1d2811f0db70a04ab9/packages/utils/src/tree/treeUtil.ts#L16)

树结构工具类

引用策略约定：
- 转换类方法（`rowsToTree` / `treeToRows` / `filter` / `map`）：不突变输入；输出的每个节点均为**新对象引用**（来源节点的浅拷贝，仅自有可枚举属性；非枚举属性、原型链、getter 及深层嵌套对象不保证）。
- 查询类方法（`find` / `forEach`）：按查询语义直接使用**原对象引用**。

## Constructors

### Constructor

> **new TreeUtil**(): `TreeUtil`

#### Returns

`TreeUtil`

## Methods

### filter()

#### Call Signature

> `static` **filter**\<`T`, `CK`\>(`tree`, `callback`, `options?`): `TreeLike`\<`T`, `CK`, `"optional"`\>[]

Defined in: [tree/treeUtil.ts:261](https://github.com/pawover/pawover-kit/blob/c512d2ad50d5ec652d82da1d2811f0db70a04ab9/packages/utils/src/tree/treeUtil.ts#L261)

过滤树节点
- 返回新的树结构，包含所有回调返回 true 的节点
- 如果父节点被过滤，则其子节点也会被过滤 (pre 策略下)
- 返回节点的子节点键为可选形态：叶子节点可能写入 `undefined`，访问前需判空

##### Type Parameters

###### T

`T` *extends* `AnyObject`

###### CK

`CK` *extends* `string` = `"children"`

##### Parameters

###### tree

readonly `T`[]

树结构数据

###### callback

`TreeFilterCallback`\<`T`\>

回调函数

###### options?

`TreeFilterOptions`\<`T`, `CK`\>

配置项 (childrenKey, strategy等)

##### Returns

`TreeLike`\<`T`, `CK`, `"optional"`\>[]

过滤后的树结构；每个节点的子节点键可省略

##### Example

```ts
const tree = [{ id: 1, visible: true, children: [{ id: 2, visible: false }] }];

// 重载 1: 传入树数组
TreeUtil.filter(tree, (node) => node.visible); // [{ id: 1, visible: true, children: [] }]

// 重载 2: 传入单个树节点
TreeUtil.filter(tree[0], (node) => node.visible); // { id: 1, visible: true, children: [] }
```

#### Call Signature

> `static` **filter**\<`T`, `CK`\>(`tree`, `callback`, `options?`): `TreeLike`\<`T`, `CK`, `"optional"`\>

Defined in: [tree/treeUtil.ts:262](https://github.com/pawover/pawover-kit/blob/c512d2ad50d5ec652d82da1d2811f0db70a04ab9/packages/utils/src/tree/treeUtil.ts#L262)

过滤树节点
- 返回新的树结构，包含所有回调返回 true 的节点
- 如果父节点被过滤，则其子节点也会被过滤 (pre 策略下)
- 返回节点的子节点键为可选形态：叶子节点可能写入 `undefined`，访问前需判空

##### Type Parameters

###### T

`T` *extends* `AnyObject`

###### CK

`CK` *extends* `string` = `"children"`

##### Parameters

###### tree

`T`

树结构数据

###### callback

`TreeFilterCallback`\<`T`\>

回调函数

###### options?

`TreeFilterOptions`\<`T`, `CK`\>

配置项 (childrenKey, strategy等)

##### Returns

`TreeLike`\<`T`, `CK`, `"optional"`\>

过滤后的树结构；每个节点的子节点键可省略

##### Example

```ts
const tree = [{ id: 1, visible: true, children: [{ id: 2, visible: false }] }];

// 重载 1: 传入树数组
TreeUtil.filter(tree, (node) => node.visible); // [{ id: 1, visible: true, children: [] }]

// 重载 2: 传入单个树节点
TreeUtil.filter(tree[0], (node) => node.visible); // { id: 1, visible: true, children: [] }
```

***

### find()

> `static` **find**\<`T`, `CK`\>(`tree`, `callback`, `options?`): `T` \| `undefined`

Defined in: [tree/treeUtil.ts:221](https://github.com/pawover/pawover-kit/blob/c512d2ad50d5ec652d82da1d2811f0db70a04ab9/packages/utils/src/tree/treeUtil.ts#L221)

查找树节点
- 返回第一个回调返回 true 的节点

#### Type Parameters

##### T

`T` *extends* `AnyObject`

##### CK

`CK` *extends* `string` = `"children"`

#### Parameters

##### tree

`T` \| readonly `T`[]

树结构数据

##### callback

`TreeFindCallback`\<`T`\>

回调函数

##### options?

`TreeFindOptions`\<`T`, `CK`\> = `{}`

配置项；`prune` 返回 `true` 时跳过该节点的子树（节点本身仍会被匹配），求值时机随 `strategy` 不同，需为纯函数

#### Returns

`T` \| `undefined`

找到的节点，未找到则返回 undefined

#### Example

```ts
const tree = [{ id: 1, disabled: false, children: [{ id: 2, disabled: true, children: [{ id: 3, disabled: false }] }] }];
TreeUtil.find(tree, (node) => node.id === 2); // { id: 2, ... }

TreeUtil.find(tree, (node) => node.id === 3, { prune: (node) => node.disabled }); // undefined，停用节点的子树不参与查找
```

***

### forEach()

> `static` **forEach**\<`T`, `CK`\>(`tree`, `callback`, `options?`): `void`

Defined in: [tree/treeUtil.ts:191](https://github.com/pawover/pawover-kit/blob/c512d2ad50d5ec652d82da1d2811f0db70a04ab9/packages/utils/src/tree/treeUtil.ts#L191)

遍历树节点

#### Type Parameters

##### T

`T` *extends* `AnyObject`

##### CK

`CK` *extends* `string` = `"children"`

#### Parameters

##### tree

`T` \| readonly `T`[]

树结构数据

##### callback

`TreeForeachCallback`\<`T`\>

回调函数

##### options?

`TreeForeachOptions`\<`T`, `CK`\> = `{}`

配置项；`prune` 返回 `true` 时跳过该节点的子树（节点本身仍会被访问），求值时机随 `strategy` 不同，需为纯函数

#### Returns

`void`

#### Example

```ts
const tree = [{ id: 1, disabled: false, children: [{ id: 2, disabled: true, children: [{ id: 3, disabled: false }] }] }];
const ids: number[] = [];
TreeUtil.forEach(tree, (node) => ids.push(node.id)); // ids: [1, 2, 3] (pre-order default)

const enabledIds: number[] = [];
TreeUtil.forEach(tree, (node) => enabledIds.push(node.id), { prune: (node) => node.disabled }); // enabledIds: [1, 2]
```

***

### map()

#### Call Signature

> `static` **map**\<`R`, `T`, `CK`\>(`tree`, `callback`, `options?`): `TreeLike`\<`R`, `CK`, `"optional"`\>[]

Defined in: [tree/treeUtil.ts:295](https://github.com/pawover/pawover-kit/blob/c512d2ad50d5ec652d82da1d2811f0db70a04ab9/packages/utils/src/tree/treeUtil.ts#L295)

映射树节点
- 返回新的树结构，保持层级关系
- 返回节点的子节点键为可选形态：叶子节点可能写入 `undefined`，访问前需判空

##### Type Parameters

###### R

`R` *extends* `AnyObject`

###### T

`T` *extends* `AnyObject`

###### CK

`CK` *extends* `string` = `"children"`

##### Parameters

###### tree

readonly `T`[]

树结构数据

###### callback

`TreeMapCallback`\<`R`, `T`\>

回调函数 (返回映射后的节点内容)

###### options?

`TreeMapOptions`\<`T`, `CK`\>

配置项

##### Returns

`TreeLike`\<`R`, `CK`, `"optional"`\>[]

映射后的树结构；每个节点的子节点键可省略

##### Example

```ts
const tree = [{ id: 1, val: 10, children: [{ id: 2, val: 20 }] }];

// 重载 1: 传入树数组
TreeUtil.map(tree, (node) => ({ ...node, val: node.val * 2 }));
// [{ id: 1, val: 20, children: [{ id: 2, val: 40 }] }]

// 重载 2: 传入单个树节点
TreeUtil.map(tree[0], (node) => ({ ...node, val: node.val * 2 }));
// { id: 1, val: 20, children: [{ id: 2, val: 40 }] }
```

#### Call Signature

> `static` **map**\<`R`, `T`, `CK`\>(`tree`, `callback`, `options?`): `TreeLike`\<`R`, `CK`, `"optional"`\>

Defined in: [tree/treeUtil.ts:296](https://github.com/pawover/pawover-kit/blob/c512d2ad50d5ec652d82da1d2811f0db70a04ab9/packages/utils/src/tree/treeUtil.ts#L296)

映射树节点
- 返回新的树结构，保持层级关系
- 返回节点的子节点键为可选形态：叶子节点可能写入 `undefined`，访问前需判空

##### Type Parameters

###### R

`R` *extends* `AnyObject`

###### T

`T` *extends* `AnyObject`

###### CK

`CK` *extends* `string` = `"children"`

##### Parameters

###### tree

`T`

树结构数据

###### callback

`TreeMapCallback`\<`R`, `T`\>

回调函数 (返回映射后的节点内容)

###### options?

`TreeMapOptions`\<`T`, `CK`\>

配置项

##### Returns

`TreeLike`\<`R`, `CK`, `"optional"`\>

映射后的树结构；每个节点的子节点键可省略

##### Example

```ts
const tree = [{ id: 1, val: 10, children: [{ id: 2, val: 20 }] }];

// 重载 1: 传入树数组
TreeUtil.map(tree, (node) => ({ ...node, val: node.val * 2 }));
// [{ id: 1, val: 20, children: [{ id: 2, val: 40 }] }]

// 重载 2: 传入单个树节点
TreeUtil.map(tree[0], (node) => ({ ...node, val: node.val * 2 }));
// { id: 1, val: 20, children: [{ id: 2, val: 40 }] }
```

***

### rowsToTree()

> `static` **rowsToTree**\<`T`, `CK`, `R`, `RK`, `PK`\>(`rows`, `options?`): `R`[]

Defined in: [tree/treeUtil.ts:53](https://github.com/pawover/pawover-kit/blob/c512d2ad50d5ec652d82da1d2811f0db70a04ab9/packages/utils/src/tree/treeUtil.ts#L53)

行结构 转 树结构
- 将平铺的数组转换为树形结构
- 返回的树结构与输入行无共享节点（新对象引用），输入行不会被突变
- 重复 id 的行只取首次出现；仅叶子/缺失父节点的 id 会作为根节点，且每个根节点只输出一次
- `rootParentId` 指定自定义根标记：`parentId` 与该值相等的行视为根（如 `"0"`）；未传时不额外识别根标记，nullish 与自引用为根，`"promote"` 下缺失父节点的行也提升为根
- 根标记与某行的 id 相同时，`parentId` 等于该标记的行仍作为根，不挂到该 id 下
- `orphan` 默认为 `"promote"`：缺失父节点的行提升为根节点
- `orphan` 为 `"drop"`：缺失父节点的行连同其子树整体丢弃
- 两种模式都不输出父链成环（无根可达）的行，差异仅在缺失父节点的行是提升为根还是连带子树丢弃

#### Type Parameters

##### T

`T` *extends* `AnyObject` = `AnyObject`

##### CK

`CK` *extends* `string` = `"children"`

##### R

`R` *extends* `AnyObject` = `TreeLike`\<`T`, `CK`\>

##### RK

`RK` *extends* `string` = `"id"`

##### PK

`PK` *extends* `string` = `"parentId"`

#### Parameters

##### rows

`T`[]

行数据数组

##### options?

`RowsToTreeOptions`\<`RK`, `PK`, `CK`\>

配置项

#### Returns

`R`[]

树结构数组（所有节点均包含 children 数组）

#### Example

```ts
const rows = [
  { id: 1, parentId: null },
  { id: 2, parentId: 1 },
];
TreeUtil.rowsToTree(rows); // [{ id: 1, parentId: null, children: [{ id: 2, parentId: 1, children: [] }] }]

const orphanRows = [
  { id: 1, parentId: null },
  { id: 2, parentId: 999 },
];
TreeUtil.rowsToTree(orphanRows, { orphan: "promote" }); // [{ id: 1, ... }, { id: 2, ... }]
TreeUtil.rowsToTree(orphanRows, { orphan: "drop" }); // [{ id: 1, ... }]

const menuRows = [
  { id: "2", parentId: "0" },
  { id: "3", parentId: "2" },
];
TreeUtil.rowsToTree(menuRows, { orphan: "drop", rootParentId: "0" }); // [{ id: "2", ..., children: [{ id: "3", ... }] }]
```

***

### treeToRows()

> `static` **treeToRows**\<`T`, `CK`, `R`\>(`tree`, `options?`): `R`[]

Defined in: [tree/treeUtil.ts:150](https://github.com/pawover/pawover-kit/blob/c512d2ad50d5ec652d82da1d2811f0db70a04ab9/packages/utils/src/tree/treeUtil.ts#L150)

树结构 转 行结构
- 将树形结构扁平化为数组
- 不读取 `parentId`，自定义根标记值与其它字段原样保留

#### Type Parameters

##### T

`T` *extends* `AnyObject`

##### CK

`CK` *extends* `string` = `"children"`

##### R

`R` *extends* `AnyObject` = `TreeLike`\<`T`, `CK`, `"optional"`\>

#### Parameters

##### tree

`T` \| `T`[]

树结构数据 (单个节点或节点数组)

##### options?

`TreeToRowsOptions`\<`T`, `CK`\> = `{}`

配置项（遍历选项，不含 `prune`）

#### Returns

`R`[]

扁平化后的数组

#### Example

```ts
const tree = [{ id: 1, children: [{ id: 2 }] }];
TreeUtil.treeToRows(tree); // [{ id: 1, children: undefined }, { id: 2, children: undefined }]
```
