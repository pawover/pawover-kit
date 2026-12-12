# ADR-0012: TreeLike 采用单入口 + 子节点形态参数

`@pawover/kit-types` 把 `TreeLike` 与 `TreeLikeOptionalChildren` 两族递归类型收敛为**单入口** `TreeLike<T, CK, Shape = "required">`，`Shape` 取 `"required" | "optional" | "nullable"`；删除 `TreeLikeOptionalChildren`，不提供 `TreeLikeNullableChildren`，optional / nullable 一律经第三参数表达。内部用「`Omit<T, CK>` + 可选 `unknown` 屏蔽」把节点基类型自带的子节点键交给形态字段接管，并新增公开的 `WithoutKey<T, CK>`（分发 `Omit`）。同批把 `TreeUtil.map` / `filter` 的返回类型收窄为 `TreeLike<..., "optional">`，运行时写入行为不变。

## 难以逆转

删除公开类型名是破坏性变更：所有引用 `TreeLikeOptionalChildren` 的标注、`import` 与全局引用都会编译失败，没有兼容别名可回退。一旦发布，恢复旧名意味着重新引入「同一形态两个类型名」的分裂，以及旧实现 `T & Record<CK, ...>` 在节点自带 `children` 时产生的不可构造交叉类型。形态参数写在第三位，也决定了后续所有泛型约束与 `TreeUtil` 签名的排列；改回两族类型需要同时重写公开面、全局入口与全部测试断言。这条路径在发布后难以局部撤销，因此记录取舍。

## 无上下文会困惑

只看类型名会以为 `"nullable"` 同时表示「可省略」：实际它要求子节点键必须存在，值只能是 `T[] | null`；「缺键」只由 `"optional"` 表达。`WithoutKey` 的名字看起来能剥离任意键，实际在索引签名类型（`keyof` 退化为 `string`）上 `Omit` 无法定位字面量键，只能从产生该类型的显式键集合重建。`TreeUtil.map` / `filter` 返回 optional 形态也不是策略推导的结果：三种策略都可能给叶子写入 `children: undefined`，输入是否必填与输出形态没有因果关系。不写清这三点，读者会误判形态语义、误用 `WithoutKey`，或把返回结果直接当必填树使用。

## 真实取舍

存在可替代方案，且各有明确代价：

- **保留 `TreeLikeOptionalChildren` 与新增 `TreeLikeNullableChildren`**（旧方案 A 的兼容版本）：迁移成本最低，但三种形态出现三个入口，双族定义继续漂移，且「同一形态多个名字」正是本次要消除的问题；否决。
- **用对象配置表达形态**（`TreeLike<T, CK, { children: "nullable" }>`）：可读性略高，但类型参数更长、不能直接作为泛型约束，且与两参数调用的位置兼容性更差；否决。
- **`nullable` 同时允许 `undefined`**：看似省去一个形态，但「缺键」与「值为空」在序列化结果中不同，合并后无法表达；否决，`undefined` 归 `optional`。
- **为 `map` / `filter` 保留必填返回重载或逃生阀**：可减少调用方改动，但会让返回类型重新与运行时不一致；否决，直接收窄。
- **`TreeLike` 内部直接叠加 `Omit<T, CK>` 而不屏蔽 `unknown`**：类型更简单，但形态字段与节点自有 `children` 交叉时仍可能产生不可赋值类型；采用「屏蔽 + 形态接管」。

最终选择单入口 + 形态参数：用一个类型参数换取公开面收敛，并把「形态语义」「索引签名边界」「返回形态不随输入推导」写进 JSDoc、技能与文档。连带影响：`packages/types/src/global.d.ts` 同步第三参数并新增 `TreeChildrenShape`、`WithoutKey`，全局基础类型由 15 个增至 16 个；`TreeUtil.map` / `filter` 的调用方需要把结果标注为 optional 形态或在读取 `children` 前判空。

Status: accepted
