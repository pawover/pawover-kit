---
"@pawover/kit-utils": minor
---

`TreeUtil.map` / `TreeUtil.filter` 的返回类型收窄为 `TreeLike<..., "optional">`。

破坏性变更：结果不可再赋给必填树类型，未判空读取子节点会报错。运行时写入行为不变（叶子节点仍写入 `children: undefined`）。
