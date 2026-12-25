# ADR-0013: TreeLike 以第四泛型参数表达只读子节点

`@pawover/kit-types` 为 `TreeLike` 增加第四个泛型参数 `RO extends boolean = false`，把「子节点数组是否只读」作为与子节点形态（`required` / `optional` / `nullable`）正交的轴：`RO` 为 `true` 时每个节点的子节点槽位为 `readonly TreeLike<T, CK, Shape, true>[]`，并沿整棵树递归传递。不导出 `ReadonlyTreeLike` 别名，消费端需要可读性时在本地起别名；省略第四参数时与三参数调用逐字等价。

## 难以逆转

第四参数位于泛型参数表末尾，一旦发布，`TreeLike` 的位置参数语义、全部三参数调用、全局入口投影、Typedoc 生成页与技能文档都要跟随。收回只读能力或改为别名入口，意味着同时重写公开面、全局声明与全部类型断言；把 `RO` 从第四位移走还会牵动现有调用点。只读语义一旦被消费端用于跨模块共享不可变数据，收紧或放宽都会让下游的赋值方向改变，属于发布后难以局部撤销的公开契约。

## 无上下文会困惑

调用点的 `true` 不自述：它只让子节点数组变成 `readonly`，节点自身字段保持 `T` 的修饰，`children` 属性本身仍可赋值——这与手写 `children: readonly X[]` 一致，却与 `Readonly<TreeLike<...>>`（只冻结顶层属性、递归子节点仍可变）语义不同。传宽 `boolean` 时条件类型分发，得到只读与可变子节点数组的联合，不是「运行时按需只读」；因此只能用字面量。`Shape` 与 `RO` 正交：`optional × readonly` 仍拒绝 `children: null`，`nullable × readonly` 的 `null` 分支与非空分支并存。不写清这几点，读者会误以为拿到了属性级只读或深只读，或把宽 `boolean` 当成布尔开关。

## 真实取舍

存在可替代方案，且各有明确代价：

- **把形态扩为 6 值或改用对象配置**：`TreeChildrenShape` 已是对外导出的联合类型，扩值会让 `Record<TreeChildrenShape, X>` 一类的穷尽使用者失配；对象配置已在 ADR-0012 被否决，组合还会随轴数乘性膨胀；否决。
- **新增 `ReadonlyTreeLike<T, CK, Shape>` 单一公开别名**：`TreeLike` 完全不动、意图显式，但递归结构需要第二份定义或内部仍要 `RO`，同一结构出现两个公开名，与 ADR-0012 的「单入口」取舍相反；否决，改由消费端本地别名承担可读性。
- **`DeepReadonly<TreeLike<...>>`**：不改 `TreeLike`，但会冻结全部节点字段，强于需求（手写只读接口只读子节点数组），递归映射的错误信息也更差；否决。
- **属性级 `readonly`（让 `TreeLikeBase` 的子节点键掩码随 `RO` 变只读）**：会让默认形态的赋权语义也变化，且与手写 `children: readonly X[]` 的行为不同；本次不做，留待确有需求时单独决策。

最终选择第四泛型：单入口 + 正交轴优先于调用点自述，可读性交给消费端本地别名。连带影响：`packages/types/src/global.d.ts` 同步第四参数（全局类型数量仍 16 个），`TreeChildrenShape` / `WithoutKey` / `TreeLikeBase` 不变，changeset 为 `@pawover/kit-types` 的 minor。

Status: accepted
