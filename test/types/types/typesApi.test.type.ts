import type { RefObject } from "react";
import type { Props, PropsWithChildren, PropsWithRef } from "@pawover/kit/types/react";
import type {
  AdvancedRecord,
  AdvancedRecordMode,
  AnyAsyncFunction,
  AnyAsyncGeneratorFunction,
  AnyFunction,
  AnyGeneratorFunction,
  AnyObject,
  ApiNameCheck,
  HasStringIndex,
  IsPrimitive,
  PlainObject,
  Primitive,
  RequiredNullable,
  TreeChildrenShape,
  TreeLike,
  WithoutKey,
} from "@pawover/kit/types";

interface TreeNode {
  id: number;
  name: string;
}

// Primitive — must stay wide (string | number | boolean | null | undefined | symbol | bigint)
// @ts-expect-error — Primitive must include non-string members, not narrow to string
const badPrimitiveNarrow: string = "str" as Primitive;

// @ts-expect-error — Primitive must include null (cast would fail) and stay wider than null
const badPrimitiveNull: null = null as Primitive;

// @ts-expect-error — arrays are not primitive
const badPrimitive: Primitive = [1];

// @ts-expect-error — plain objects are not primitive
const badPrimitiveObj: Primitive = { a: 1 };

// AnyObject — generic value type must not collapse to any
// @ts-expect-error — AnyObject<"id", number> must type id as number, not string
const badAnyObjValue: { id: string } = { id: 1 } as AnyObject<"id", number>;

// @ts-expect-error — value type must be number
const badAnyObj: AnyObject<"id", number> = { id: "str" };

// PlainObject — generic value type must not collapse, default stays unknown
// @ts-expect-error — PlainObject<string, string> must type key as string, not number
const badPlainNarrow: { key: number } = { key: "value" } as PlainObject<string, string>;

// @ts-expect-error — default value type is unknown, not string
const badPlainValue: string = ({ key: 1 } as PlainObject).key;

// TreeLike — children must stay an array of nodes, not narrow to []
// @ts-expect-error — TreeLike<TreeNode> children must not narrow to []
const badTreeNarrowChildren: { id: number; name: string; children: [] } = {
  id: 1,
  name: "root",
  children: [{ id: 2, name: "leaf", children: [] }],
} as TreeLike<TreeNode>;

// @ts-expect-error — TreeLike requires children key
const badTree: TreeLike<{ id: number }> = { id: 1 };

// TreeLike 形态参数 — required / optional / nullable 互不等价
// @ts-expect-error — required 形态不接受 children: null
const badRequiredNull: TreeLike<TreeNode> = { id: 1, name: "root", children: null };

// @ts-expect-error — optional 不等于 nullable，children 不可为 null
const badOptionalNull: TreeLike<TreeNode, "children", "optional"> = { id: 1, name: "root", children: null };

// @ts-expect-error — nullable 不等于可省略，叶子必须保留 children
const badNullableLeaf: TreeLike<TreeNode, "children", "nullable"> = { id: 1, name: "root" };

// @ts-expect-error — nullable 的值只能是子节点数组或 null
const badNullableChild: TreeLike<TreeNode, "children", "nullable"> = { id: 1, name: "root", children: ["x"] };

// @ts-expect-error — 形态参数只接受 required / optional / nullable
const badShape: TreeChildrenShape = "bogus";

// @ts-expect-error — TreeLike 的形态参数受 TreeChildrenShape 约束
type BadShapeTree = TreeLike<TreeNode, "children", "bogus">;

// TreeLike optional shape — node field types must not narrow
// @ts-expect-error — optional 形态必须保持 id: number
const badOptTreeId: { id: string } = { id: 2, name: "leaf" } as TreeLike<TreeNode, "children", "optional">;

// @ts-expect-error — optional 形态的子节点缺 id
const badOptTree: TreeLike<{ id: number }, "children", "optional"> = { id: 1, children: [{}] };

// TreeLike 联合节点 — 分发后各成员字段保留
type UnionTreeNode = { kind: "a"; a: number } | { kind: "b"; b: string };

// @ts-expect-error — 联合成员缺各自特有字段
const badUnionMember: TreeLike<UnionTreeNode> = { kind: "a", children: [] };

// @ts-expect-error — 联合成员的 required 形态缺 children
const badUnionChildren: TreeLike<UnionTreeNode> = { kind: "a", a: 1 };

// TreeLike 自定义子节点键
// @ts-expect-error — 子节点键为 nodes 时不接受 children
const badCustomKey: TreeLike<{ id: number }, "nodes"> = { id: 1, children: [] };

// @ts-expect-error — nullable 形态下自定义子节点键仍必填
const badCustomNullable: TreeLike<{ id: number }, "nodes", "nullable"> = { id: 1 };

// TreeLike 索引签名 — 形态字段接管节点自有 children
interface LooseTreeNode {
  [key: string]: unknown;
  children?: string[] | null;
}

// @ts-expect-error — required 形态接管自有 children，不接受 null
const badLooseRequiredNull: TreeLike<LooseTreeNode> = { id: 1, children: null };

// @ts-expect-error — 形态接管自有 children，元素必须是树节点
const badLooseChild: TreeLike<LooseTreeNode, "children", "nullable"> = { id: 1, children: ["x"] };

// TreeLike — children 必须是可变数组
declare const readonlyTreeChildren: readonly TreeLike<{ id: number }>[];

// @ts-expect-error — readonly 数组不能作为 children
const badReadonlyChildren: TreeLike<{ id: number }> = { id: 1, children: readonlyTreeChildren };

// TreeLike 只读轴 — 第四参数为 true 时子节点数组只读并递归传递
declare const readonlyTree: TreeLike<TreeNode, "children", "required", true>;

// @ts-expect-error — 只读子节点数组没有 push
readonlyTree.children.push({ id: 2, name: "leaf", children: [] });

// @ts-expect-error — 只读子节点数组不可按下标写入
readonlyTree.children[0] = { id: 2, name: "leaf", children: [] };

// @ts-expect-error — 递归子节点的 children 仍是只读数组
readonlyTree.children[0].children.push({ id: 3, name: "leaf", children: [] });

// @ts-expect-error — 只读树不可赋给可变树
const badReadonlyToMutable: TreeLike<TreeNode> = readonlyTree;

// @ts-expect-error — optional × readonly 仍不接受 children: null
const badReadonlyOptionalNull: TreeLike<TreeNode, "children", "optional", true> = { id: 1, name: "root", children: null };

declare const readonlyNullableTree: TreeLike<TreeNode, "children", "nullable", true>;

// @ts-expect-error — nullable × readonly 的非空分支同样是只读数组
readonlyNullableTree.children?.push({ id: 2, name: "leaf", children: null });

// @ts-expect-error — nullable × readonly 叶子仍必须保留 children 键
const badReadonlyNullableLeaf: TreeLike<TreeNode, "children", "nullable", true> = { id: 1, name: "root" };

// @ts-expect-error — 第四参数受 boolean 约束
type BadReadonlyAxis = TreeLike<TreeNode, "children", "required", "readonly">;

// WithoutKey — 普通对象精确移除自有键
type NodeWithChildren = { id: number; children: string[] };

// @ts-expect-error — WithoutKey 已移除 children
const badWithoutKey: WithoutKey<NodeWithChildren, "children"> = { id: 1, children: [] };

// WithoutKey — 联合类型逐成员分发
type WithoutKeyUnion = { kind: "a"; a: number } | { kind: "b"; b: string };

// @ts-expect-error — 分发后成员字段 a 仍必填
const badWithoutKeyUnion: WithoutKey<WithoutKeyUnion, "b"> = { kind: "a" };

// TreeLike 旧名已删除，optional 形态只经第三参数表达
// @ts-expect-error — TreeLikeOptionalChildren 不再是模块导出
import type { TreeLikeOptionalChildren } from "@pawover/kit/types";

// @ts-expect-error — 不提供 TreeLikeNullableChildren
import type { TreeLikeNullableChildren } from "@pawover/kit/types";

// Function types — generic bounds must not collapse to any
// @ts-expect-error — AnyFunction<[string], string> must not collapse to AnyFunction<[number], number>
const badFnBound: AnyFunction<[number], number> = (s: string) => s;

// @ts-expect-error — return type must be number
const badFn: AnyFunction<[], number> = () => "str";

// @ts-expect-error — AnyFunction must stay a function type, not collapse to any
const badAnyFnNull: AnyFunction = null;

// @ts-expect-error — must return a Promise
const badAsyncFn: AnyAsyncFunction = () => {};

// @ts-expect-error — AnyAsyncFunction<[], number> must resolve number, not string
const badAsyncFnBound: AnyAsyncFunction<[], number> = async () => "str";

// @ts-expect-error — must return a Generator
const badGenFn: AnyGeneratorFunction<[], number> = () => 1;

// @ts-expect-error — AnyGeneratorFunction<[], string> must yield string, not number
const badGenFnBound: AnyGeneratorFunction<[], string> = function* () {
  yield 1;
};

// @ts-expect-error — must return an AsyncGenerator
const badAsyncGenFn: AnyAsyncGeneratorFunction<[], number> = async () => 1;

// @ts-expect-error — AnyAsyncGeneratorFunction<[], string> must yield string, not number
const badAsyncGenFnBound: AnyAsyncGeneratorFunction<[], string> = async function* () {
  yield 1;
};

// VoidFunction 已删除 — 两条导入路径都必须不再导出（迁移：DOM/WebWorker 环境用 lib 内置，其余用 () => void）
// @ts-expect-error — VoidFunction 已从根聚合路径移除
import type { VoidFunction } from "@pawover/kit/types";

// @ts-expect-error — VoidFunction 已从子包路径移除
import type { VoidFunction as VoidFunctionDirect } from "@pawover/kit-types";

// Conditional types evaluate correctly
// @ts-expect-error — IsPrimitive<string> is true, must not collapse to false
const badIsPrimitiveString: IsPrimitive<string> = false;

// @ts-expect-error — IsPrimitive<{ a: 1 }> is false
const badIsPrimitive: IsPrimitive<{ a: 1 }> = true;

// @ts-expect-error — HasStringIndex<Record<string, number>> is true, must not collapse to false
const badHasStringIndexTrue: HasStringIndex<Record<string, number>> = false;

// @ts-expect-error — { a: 1 } has no string index signature
const badHasStringIndex: HasStringIndex<{ a: 1 }> = true;

// AdvancedRecord — mode tuple and field shapes
// @ts-expect-error — AdvancedRecordMode must stay a union tuple, not narrow to ["!", "W"]
const badModeNarrow: ["!", "W"] = ["!", "W"] as AdvancedRecordMode;

// @ts-expect-error — first element must be "?" or "!"
const badMode: AdvancedRecordMode = ["x", "W"];

// @ts-expect-error — AdvancedRecord<"id" | "name", string> must type id as string, not number
const badReqWritableId: { id: number } = { id: "1", name: "n" } as AdvancedRecord<"id" | "name", string>;

// @ts-expect-error — required field id is missing
const badReqWritable: AdvancedRecord<"id", string> = {};

// @ts-expect-error — AdvancedRecord<"id", string, ["?", "R"]> must type id as string, not number
const badOptReadonlyId: { id: number } = { id: "1" } as AdvancedRecord<"id", string, ["?", "R"]>;

const readonlyRecord: AdvancedRecord<"id", string, ["!", "R"]> = { id: "1" };
// @ts-expect-error — readonly field cannot be reassigned
readonlyRecord.id = "2";

// ApiNameCheck — literal form must not narrow
// @ts-expect-error — ApiNameCheck<"GET_USER"> must stay "GET_USER", not widen to "GET_USER_"
const badApiNameNarrow: "GET_USER_" = "GET_USER" as ApiNameCheck<"GET_USER">;

// @ts-expect-error — lowercase characters are invalid
const badApiName: ApiNameCheck<"GET_USER"> = "get_user";

// React props types
// @ts-expect-error — Props<{ title: string }> must type title as string, not number
const badPropsTitle: { title: number } = { title: "hello" } as Props<{ title: string }>;

const readOnlyProps: Props<{ title: string }> = { title: "hello" };
// @ts-expect-error — props are readonly
readOnlyProps.title = "x";

// @ts-expect-error — PropsWithChildren<{ title: string }> children must stay ReactNode, not number
const badChildrenType: { children: number } = { title: "hello", children: "content" } as PropsWithChildren<{ title: string }>;

// @ts-expect-error — required field title is missing
const badPropsWithChildren: PropsWithChildren<{ title: string }> = { children: "content" };

// 注: HTMLDivElement 与 HTMLSpanElement 在 lib.dom 中结构相同（均为空接口 extends HTMLElement），互为可赋值，故用 HTMLInputElement 区分
// @ts-expect-error — PropsWithRef ref must stay RefObject<HTMLDivElement>, not narrow to RefObject<HTMLInputElement>
const badPropsWithRef: PropsWithRef<{}, HTMLInputElement> = { ref: { current: document.createElement("div") } } as PropsWithRef<{}, HTMLDivElement>;

// @ts-expect-error — ref current must be HTMLDivElement | null
const badPropsWithRefCurrent: PropsWithRef<{}, HTMLDivElement> = { ref: { current: 1 } };

// RequiredNullable — keys become required, undefined is stripped, null survives, mapping stays shallow
// @ts-expect-error — optional key a must become required
const badRequiredNullableMissing: RequiredNullable<{ a?: string }> = {};

type RequiredNullableHasUndefined = undefined extends RequiredNullable<{ a: string | undefined }>["a"] ? true : false;
declare const requiredNullableHasUndefined: RequiredNullableHasUndefined;
// @ts-expect-error — value axis must strip undefined
const badRequiredNullableUndefined: true = requiredNullableHasUndefined;

type RequiredNullableKeepsNull = null extends RequiredNullable<{ a: string | null }>["a"] ? true : false;
declare const requiredNullableKeepsNull: RequiredNullableKeepsNull;
// @ts-expect-error — null must be kept, unlike NonNullable
const badRequiredNullableNull: false = requiredNullableKeepsNull;

type RequiredNullableInnerOptional = {} extends RequiredNullable<{ a: { b?: string } }>["a"] ? true : false;
declare const requiredNullableInnerOptional: RequiredNullableInnerOptional;
// @ts-expect-error — mapping must stay shallow, so inner b remains optional
const badRequiredNullableDeep: false = requiredNullableInnerOptional;

// @ts-expect-error — union members distribute, so both b and c become required
const badRequiredNullableUnion: RequiredNullable<{ a?: string; b: number } | { a?: string; c: boolean }> = { a: "x" };

declare const requiredNullableReadonly: RequiredNullable<{ readonly a?: string }>;
// @ts-expect-error — readonly modifiers must be preserved
requiredNullableReadonly.a = "x";

type RequiredNullableIndexStrips = RequiredNullable<{ [k: string]: string | undefined }> extends { [k: string]: string } ? true : false;
declare const requiredNullableIndexStrips: RequiredNullableIndexStrips;
// @ts-expect-error — index signature values must also strip undefined
const badRequiredNullableIndex: false = requiredNullableIndexStrips;

// @ts-expect-error — primitives are rejected by the object constraint
type BadRequiredNullablePrimitive = RequiredNullable<string>;
