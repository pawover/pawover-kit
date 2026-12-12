---
"@pawover/kit-types": minor
---

`TreeLike` 改为单入口 + 形态参数：`TreeLike<T, CK, Shape = "required">`，`Shape` 取 `"required" | "optional" | "nullable"`；新增公开 `TreeChildrenShape` 与 `WithoutKey<T, CK>`。

破坏性变更：删除 `TreeLikeOptionalChildren`，迁移为 `TreeLike<T, CK, "optional">`；不提供 `TreeLikeNullableChildren`，可空形态使用 `TreeLike<T, CK, "nullable">`。
