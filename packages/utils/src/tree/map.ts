import type { AnyObject, TreeLike } from "@pawover/kit-types";
import { ArrayUtil } from "../array";
import { TypeUtil } from "../type";
import type { ChildrenKey, Queue, TreeMapCallback, TreeMapInnerOption } from "./index.type";
import { getChildren, nextLevelOptions } from "./utils";

// TreeLike 的 Omit 屏蔽在泛型参数上无法被编译器证明，节点结构由运行时构造保证
// 前置遍历
function preImpl<R extends AnyObject, T extends AnyObject, CK extends string = ChildrenKey> (row: T, callback: TreeMapCallback<R, T>, options: TreeMapInnerOption<T, CK>): TreeLike<R, CK, "optional"> {
  const { childrenKey, children } = getChildren(row, options);
  const result = callback(row, options);
  let newChildren: TreeLike<R, CK, "optional">[] | undefined;

  if (TypeUtil.isArray(children)) {
    newChildren = children.map((c) => preImpl(c, callback, nextLevelOptions(row, options)));
  }

  return { ...result, [childrenKey]: newChildren } as TreeLike<R, CK, "optional">;
}

// 子节点优先遍历
function postImpl<R extends AnyObject, T extends AnyObject, CK extends string = ChildrenKey> (row: T, callback: TreeMapCallback<R, T>, options: TreeMapInnerOption<T, CK>): TreeLike<R, CK, "optional"> {
  const { childrenKey, children } = getChildren(row, options);
  let newChildren: TreeLike<R, CK, "optional">[] | undefined;

  if (TypeUtil.isArray(children)) {
    newChildren = children.map((c) => postImpl(c, callback, nextLevelOptions(row, options)));
  }
  const result = callback(row, options);

  return { ...result, [childrenKey]: newChildren } as TreeLike<R, CK, "optional">;
}

// 广度优先遍历
function breadthImpl<R extends AnyObject, T extends AnyObject, CK extends string = ChildrenKey> (row: T, callback: TreeMapCallback<R, T>, options: TreeMapInnerOption<T, CK>): TreeLike<R, CK, "optional"> {
  const queue: Queue<T, CK>[] = [
    { queueRow: row, queueOptions: options },
  ];
  const cache = new WeakMap<T, TreeLike<R, CK, "optional">>();
  const childrenKeyCache = new WeakMap<T, CK>();
  let result: TreeLike<R, CK, "optional">;

  const runQueue = () => {
    if (queue.length === 0) {
      return result;
    }
    const { queueRow, queueOptions } = queue.shift()!;
    const { childrenKey, children } = getChildren(queueRow, queueOptions);

    if (TypeUtil.isArray(children)) {
      const subQueueItems = children.map((child) => ({
        queueRow: child,
        queueOptions: nextLevelOptions(queueRow, queueOptions),
      }));
      queue.push(...subQueueItems);
    }
    const res = callback(queueRow, queueOptions) as TreeLike<R, CK, "optional">;
    cache.set(queueRow, res);
    childrenKeyCache.set(queueRow, childrenKey);

    // breadth 模式的子节点一定晚于父节点执行，所以可以在cache中找到父节点的生成物
    const parent = ArrayUtil.last(queueOptions.parents);
    if (parent) {
      const newParent = cache.get(parent);
      const parentChildrenKey = childrenKeyCache.get(parent);

      if (newParent && parentChildrenKey) {
        const siblings = newParent[parentChildrenKey];

        if (siblings) {
          siblings.push(res);
        } else {
          (newParent[parentChildrenKey] as TreeLike<R, CK, "optional">[]) = [res];
        }
      }
    }
    // 这棵树的顶点
    if (queueOptions.depth === 0) {
      result = res;
    }

    return runQueue();
  };

  return runQueue();
}

export const treeMapStrategies = { pre: preImpl, post: postImpl, breadth: breadthImpl };
