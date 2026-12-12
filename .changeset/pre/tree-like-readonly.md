---
"@pawover/kit-types": minor
---

`TreeLike` 新增第四泛型参数 `RO extends boolean = false`：`RO` 为 `true` 时每个节点的子节点槽位为 `readonly TreeLike<..., true>[]` 并递归传递，整棵树的子节点数组只读；省略第四参数时与现有三参数行为完全一致。不新增 `ReadonlyTreeLike` 等公开类型名。
