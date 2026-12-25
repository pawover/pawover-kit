/**
 * 原始类型
 *
 * TypeScript 中的全部原始值类型集合。
 *
 * @example
 * ```ts
 * const a: Primitive = "str";
 * const b: Primitive = 42;
 * const c: Primitive = null;
 * ```
 */
export type Primitive = null | undefined | string | number | boolean | symbol | bigint;

/**
 * 空值类型
 *
 * `null` 与 `undefined` 的联合类型，用于表示「无值」语义。
 *
 * @example
 * ```ts
 * const a: Nullish = null;
 * const b: Nullish = undefined;
 * ```
 */
export type Nullish = null | undefined;

/**
 * 任意对象类型
 *
 * 以索引签名描述任意键值对对象，键类型默认为 `PropertyKey`，值类型默认为 `any`。
 *
 * @template K 键类型
 * @template T 值类型
 *
 * @example
 * ```ts
 * const obj: AnyObject = { a: 1, b: "2" };
 * const numObj: AnyObject<"id", number> = { id: 1 };
 * ```
 */
export type AnyObject<K extends PropertyKey = PropertyKey, T = any> = Record<K, T>;

/**
 * 普通对象类型
 *
 * 以索引签名描述普通对象，值类型默认为 `unknown`，比 `AnyObject` 更严格。
 *
 * @template K 键类型
 * @template T 值类型
 *
 * @example
 * ```ts
 * const obj: PlainObject = { a: 1 };
 * const strMap: PlainObject<string, string> = { key: "value" };
 * ```
 */
export type PlainObject<K extends PropertyKey = PropertyKey, T = unknown> = Record<K, T>;

/**
 * 子节点形态
 *
 * `TreeLike` 第三泛型参数的取值集合：
 * - `"required"`：每个节点都必须包含子节点键，值为子节点数组
 * - `"optional"`：子节点键可省略；允许的取值不含 `null`
 * - `"nullable"`：子节点键必须存在，值可为子节点数组或 `null`；不可省略
 *
 * @example
 * ```ts
 * const requiredShape: TreeChildrenShape = "required";
 * const optionalShape: TreeChildrenShape = "optional";
 * const nullableShape: TreeChildrenShape = "nullable";
 * ```
 */
export type TreeChildrenShape = "required" | "optional" | "nullable";

/**
 * 移除对象自有键
 *
 * 在联合类型上逐成员分发 `Omit`，成员各自的键得以保留。不会移除索引签名类型上的键：
 * `keyof` 退化为 `string` 时 `Omit` 无法定位字面量键；需从产生该类型的显式键集合重建：
 * `Pick<typeof schema.shape, Exclude<keyof typeof schema.shape, CK>>`。
 *
 * @template T 目标对象类型
 * @template CK 待移除的键名
 *
 * @example
 * ```ts
 * type Node = { id: number; children: string[] };
 * type WithoutChildren = WithoutKey<Node, "children">; // { id: number }
 *
 * type Union = { kind: "a"; a: number } | { kind: "b"; b: string };
 * type WithoutB = WithoutKey<Union, "b">; // { kind: "a"; a: number } | { kind: "b" }
 * ```
 */
export type WithoutKey<T, CK extends string> = T extends unknown ? Omit<T, CK> : never;

/**
 * 屏蔽自有子节点键的节点基类型
 *
 * 把 `T` 上的 `CK` 屏蔽为可选 `unknown`，使形态字段可以接管该键；不对外导出。
 */
type TreeLikeBase<T extends AnyObject, CK extends string> = T extends unknown ? Omit<T, CK> & { [K in CK]?: unknown } : never;

/**
 * 按读写轴生成子节点数组
 *
 * `RO` 为 `true` 时生成只读数组，并把 `RO` 递归传给每个子节点；为 `false` 时与可变数组一致。
 */
type TreeLikeChildren<T extends AnyObject, CK extends string, Shape extends TreeChildrenShape, RO extends boolean>
  = RO extends true ? readonly TreeLike<T, CK, Shape, RO>[] : TreeLike<T, CK, Shape, RO>[];

/**
 * 按形态与读写轴生成子节点字段
 *
 * `unknown` 与形态字段交叉时由形态字段决定最终类型。
 */
type TreeLikeSlot<
  T extends AnyObject,
  CK extends string,
  Shape extends TreeChildrenShape,
  RO extends boolean = false
> = Shape extends "required"
  ? { [K in CK]: TreeLikeChildren<T, CK, Shape, RO> }
  : Shape extends "nullable"
    ? { [K in CK]: TreeLikeChildren<T, CK, Shape, RO> | null }
    : { [K in CK]?: TreeLikeChildren<T, CK, Shape, RO> };

/**
 * 描述树类型
 *
 * 递归结构：每个节点的子节点键由形态参数决定是否必填、是否可为 `null`（子节点键名默认为 `children`）。
 * 节点基础类型自带子节点键时由形态参数接管，不再产生交叉冲突。读写轴只作用于子节点数组：
 * `RO` 为 `true` 时整棵树的子节点数组只读，子节点属性自身仍可赋值（与手写 `children: readonly X[]` 一致）。
 * `RO` 传字面量 `true` / `false`；传宽 `boolean` 会按条件类型分发，得到两种子节点数组的联合。
 *
 * @template T 节点基础类型（需为对象类型）
 * @template CK 子节点键名
 * @template Shape 子节点形态，取值为 `TreeChildrenShape`，默认为 `"required"`
 * @template RO 是否只读子节点数组，默认为 `false`
 *
 * @example
 * ```ts
 * interface Node {
 *   id: number;
 *   name: string;
 * }
 *
 * // 默认 required：每个节点都包含 children 数组
 * const tree: TreeLike<Node> = {
 *   id: 1,
 *   name: "root",
 *   children: [{ id: 2, name: "leaf", children: [] }],
 * };
 *
 * // optional：叶子可省略 children
 * const sparse: TreeLike<Node, "children", "optional"> = { id: 2, name: "leaf" };
 *
 * // nullable：children 必须存在，值可为 null
 * const empty: TreeLike<Node, "children", "nullable"> = { id: 3, name: "empty", children: null };
 *
 * // required + readonly：整棵树的 children 均为只读数组
 * const readonlyTree: TreeLike<Node, "children", "required", true> = {
 *   id: 1,
 *   name: "root",
 *   children: [{ id: 2, name: "leaf", children: [] }],
 * };
 *
 * // optional + readonly：叶子可省略 children
 * const readonlySparse: TreeLike<Node, "children", "optional", true> = { id: 2, name: "leaf" };
 *
 * // nullable + readonly：children 必须存在，值可为只读数组或 null
 * const readonlyEmpty: TreeLike<Node, "children", "nullable", true> = { id: 3, name: "empty", children: null };
 * ```
 */
export type TreeLike<
  T extends AnyObject,
  CK extends string = "children",
  Shape extends TreeChildrenShape = "required",
  RO extends boolean = false
> = TreeLikeBase<T, CK> & TreeLikeSlot<T, CK, Shape, RO>;

/**
 * 描述函数类型
 *
 * 任意参数与任意返回值的函数类型。
 *
 * @template P 参数元组类型
 * @template R 返回值类型
 *
 * @example
 * ```ts
 * const fn: AnyFunction = (a, b) => a + b;
 * const strFn: AnyFunction<[string], string> = (s) => s.toUpperCase();
 * ```
 */
export type AnyFunction<P extends any[] = any[], R = any> = (...arg: P) => R;

/**
 * 描述异步函数类型
 *
 * 任意参数且返回 Promise 的函数类型。
 *
 * @template P 参数元组类型
 * @template R 返回值类型
 *
 * @example
 * ```ts
 * const fn: AnyAsyncFunction = async () => {};
 * const fetchFn: AnyAsyncFunction<[string], number> = async (url) => (await fetch(url)).status;
 * ```
 */
export type AnyAsyncFunction<P extends any[] = any[], R = any> = (...args: P) => Promise<R>;

/**
 * 描述生成器函数类型
 *
 * 任意参数且返回 Generator 的函数类型。
 *
 * @template P 参数元组类型
 * @template T 产出值类型
 * @template R 返回值类型
 * @template N 下一传入值类型
 *
 * @example
 * ```ts
 * const fn: AnyGeneratorFunction<[], number> = function* () {
 *   yield 1;
 * };
 * ```
 */
export type AnyGeneratorFunction<P extends any[] = any[], T = any, R = any, N = any> = (...args: P) => Generator<T, R, N>;

/**
 * 描述异步生成器函数类型
 *
 * 任意参数且返回 AsyncGenerator 的函数类型。
 *
 * @template P 参数元组类型
 * @template T 产出值类型
 * @template R 返回值类型
 * @template N 下一传入值类型
 *
 * @example
 * ```ts
 * const fn: AnyAsyncGeneratorFunction<[], number> = async function* () {
 *   yield 1;
 * };
 * ```
 */
export type AnyAsyncGeneratorFunction<P extends any[] = any[], T = any, R = any, N = any> = (...args: P) => AsyncGenerator<T, R, N>;

/**
 * 判断是否为原始类型
 *
 * 若 `T` 为原始类型则结果为 `true`，否则为 `false`。
 *
 * @template T 待判断的类型
 *
 * @example
 * ```ts
 * type A = IsPrimitive<string>; // true
 * type B = IsPrimitive<{ a: 1 }>; // false
 * ```
 */
export type IsPrimitive<T> = T extends Primitive ? true : false;

/**
 * 判断是否具有索引签名
 *
 * 若 `T` 可被字符串索引（具有 string 索引签名）则结果为 `true`，否则为 `false`。
 *
 * @template T 待判断的类型
 *
 * @example
 * ```ts
 * type A = HasStringIndex<Record<string, number>>; // true
 * type B = HasStringIndex<{ a: 1 }>; // false
 * ```
 */
export type HasStringIndex<T> = string extends keyof T ? true : false;

/**
 * 必填且保留 null 的浅层对象
 *
 * 保留 `null`、只剔除 `undefined`（与内置 `NonNullable` 相反）：键一律去可选并必填，值剔除 `undefined` 而保留 `null`。
 * 只处理第一层，内层对象与数组元素原样保留；联合类型逐成员分发，各成员保留自身键。
 * 支持用例为对象字面量与接口（zod 契约行）；数组、元组与函数结构上满足约束、会被同态映射，但不属支持用例。
 * 值为纯 `undefined` 的键剔除后为 `never`，键仍然必填。
 *
 * @template T 目标对象类型
 *
 * @example
 * ```ts
 * // 键必填：a 由可选变为必填
 * type RequiredA = RequiredNullable<{ a?: string }>; // { a: string }
 *
 * // 值去 undefined：b 的值类型剔除 undefined
 * type StrippedB = RequiredNullable<{ b: string | undefined }>; // { b: string }
 *
 * // 保留 null：c 可继续为 null
 * type KeepsNullC = RequiredNullable<{ c: string | null }>; // { c: string | null }
 *
 * // 浅层：内层对象的可选键保持不变
 * type Shallow = RequiredNullable<{ d: { e?: string } }>; // { d: { e?: string } }
 * ```
 */
export type RequiredNullable<T extends AnyObject> = { [K in keyof T]-?: Exclude<T[K], undefined> };
