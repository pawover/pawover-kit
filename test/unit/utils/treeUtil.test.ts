import { describe, expect, it } from "vitest";
import { TreeUtil } from "@pawover/kit/utils";

describe("TreeUtil", () => {
  describe("rowsToTree", () => {
    it("should convert flat rows to tree", () => {
      const rows = [
        { id: 1, parentId: null },
        { id: 2, parentId: 1 },
        { id: 3, parentId: 1 },
      ];
      const tree = TreeUtil.rowsToTree(rows);
      expect(tree).toHaveLength(1);
      expect(tree[0].id).toBe(1);
      expect(tree[0].children).toHaveLength(2);
    });

    it("should handle multiple root nodes", () => {
      const rows = [
        { id: 1, parentId: null },
        { id: 2, parentId: null },
      ];
      const tree = TreeUtil.rowsToTree(rows);
      expect(tree).toHaveLength(2);
    });

    it("should handle empty array", () => {
      expect(TreeUtil.rowsToTree([])).toEqual([]);
    });

    it("should use custom keys", () => {
      const rows = [
        { key: 1, pid: null },
        { key: 2, pid: 1 },
      ];
      const tree = TreeUtil.rowsToTree(rows, { rowKey: "key", parentIdKey: "pid", childrenKey: "kids" });
      expect(tree).toHaveLength(1);
      expect(tree[0]).toHaveProperty("kids");
    });

    it("should throw when children key is not an array", () => {
      const rows = [
        { id: 1, parentId: null, children: "not-an-array" as never },
        { id: 2, parentId: 1 },
      ];
      expect(() => TreeUtil.rowsToTree(rows)).toThrow("not an array");
    });

    it("should handle rows with existing children array", () => {
      const rows = [
        { id: 1, parentId: null, children: [] },
        { id: 2, parentId: 1 },
      ];
      const tree = TreeUtil.rowsToTree(rows);
      expect(tree[0].children).toHaveLength(1);
    });

    it("should handle parentId not found in map", () => {
      const rows = [
        { id: 1, parentId: 999 },
      ];
      const tree = TreeUtil.rowsToTree(rows);
      expect(tree).toHaveLength(1);
    });

    it("should promote rows with missing parents to roots by default", () => {
      const rows = [
        { id: 1, parentId: null },
        { id: 2, parentId: 999 },
        { id: 3, parentId: 2 },
      ];
      const tree = TreeUtil.rowsToTree(rows);
      expect(tree).toHaveLength(2);
      expect(tree[1].id).toBe(2);
      expect(tree[1].children[0]!.id).toBe(3);
    });

    it("should drop rows with missing parents when orphan is drop", () => {
      const rows = [
        { id: 1, parentId: null },
        { id: 2, parentId: 999 },
      ];
      const tree = TreeUtil.rowsToTree(rows, { orphan: "drop" });
      expect(tree).toHaveLength(1);
      expect(tree[0].id).toBe(1);
    });

    it("should drop the subtree of a dropped orphan", () => {
      const rows = [
        { id: 1, parentId: null },
        { id: 2, parentId: 999 },
        { id: 3, parentId: 2 },
        { id: 4, parentId: 3 },
      ];
      const tree = TreeUtil.rowsToTree(rows, { orphan: "drop" });
      expect(tree).toHaveLength(1);
      expect(tree[0].children).toEqual([]);
    });

    it("should drop orphan rows with custom keys", () => {
      const rows = [
        { key: 1, pid: null },
        { key: 2, pid: 1 },
        { key: 3, pid: 999 },
        { key: 4, pid: 3 },
      ];
      const tree = TreeUtil.rowsToTree(rows, { rowKey: "key", parentIdKey: "pid", childrenKey: "kids", orphan: "drop" });
      expect(tree).toHaveLength(1);
      expect(tree[0].kids).toEqual([{ key: 2, pid: 1, kids: [] }]);
    });

    it("should keep resolved trees intact when orphan is drop", () => {
      const rows = [
        { id: 1, parentId: null },
        { id: 2, parentId: 1 },
        { id: 3, parentId: 2 },
      ];
      const tree = TreeUtil.rowsToTree(rows, { orphan: "drop" });
      expect(tree).toHaveLength(1);
      expect(tree[0].children[0]!.children[0]!.id).toBe(3);
    });

    it("should keep all children of a retained parent and deduplicate ids when orphan is drop", () => {
      const rows = [
        { id: 1, parentId: null, name: "root" },
        { id: 2, parentId: 1, name: "first" },
        { id: 3, parentId: 1, name: "second" },
        { id: 2, parentId: 1, name: "duplicate" },
        { id: 4, parentId: 2, name: "leaf" },
      ];
      const tree = TreeUtil.rowsToTree(rows, { orphan: "drop" });
      expect(tree).toHaveLength(1);
      expect(tree[0].children!.map((child) => child.id)).toEqual([2, 3]);
      expect(tree[0].children![0]!.name).toBe("first");
      expect(tree[0].children![0]!.children!.map((child) => child.id)).toEqual([4]);
    });

    it("should keep nullish and self-referencing roots when orphan is drop", () => {
      const rows = [
        { id: 1, parentId: undefined },
        { id: 2, parentId: 2 },
      ];
      const tree = TreeUtil.rowsToTree(rows, { orphan: "drop" });
      expect(tree).toHaveLength(2);
      expect(tree.map((node) => node.id)).toEqual([1, 2]);
    });

    it("should return an empty array for empty rows when orphan is drop", () => {
      expect(TreeUtil.rowsToTree([], { orphan: "drop" })).toEqual([]);
    });

    it("should treat the rootParentId marker as a root when orphan is drop", () => {
      const rows = [
        { id: "1", parentId: "0" },
        { id: "2", parentId: "1" },
        { id: "3", parentId: "0" },
      ];
      const tree = TreeUtil.rowsToTree(rows, { orphan: "drop", rootParentId: "0" });
      expect(tree.map((node) => node.id)).toEqual(["1", "3"]);
      expect(tree[0].children!.map((child) => child.id)).toEqual(["2"]);
    });

    it("should treat a numeric rootParentId marker as a root", () => {
      const rows = [
        { id: 1, parentId: 0 },
        { id: 2, parentId: 1 },
      ];
      const tree = TreeUtil.rowsToTree(rows, { orphan: "drop", rootParentId: 0 });
      expect(tree).toHaveLength(1);
      expect(tree[0].id).toBe(1);
      expect(tree[0].children[0]!.id).toBe(2);
    });

    it("should keep the existing root rules when rootParentId is omitted", () => {
      const rows = [{ id: 1, parentId: "0" }];
      expect(TreeUtil.rowsToTree(rows, { orphan: "drop" })).toEqual([]);
      expect(TreeUtil.rowsToTree(rows)).toEqual([{ id: 1, parentId: "0", children: [] }]);
    });

    it("should treat marker rows as roots even when a row with that id exists", () => {
      const rows = [
        { id: "0", parentId: null },
        { id: "1", parentId: "0" },
        { id: "2", parentId: "1" },
      ];

      expect(TreeUtil.rowsToTree(rows).map((node) => node.id)).toEqual(["0"]);

      for (const orphan of ["promote", "drop"] as const) {
        const tree = TreeUtil.rowsToTree(rows, { orphan, rootParentId: "0" });

        expect(tree.map((node) => node.id)).toEqual(["0", "1"]);
        expect(tree[1]!.children!.map((child) => child.id)).toEqual(["2"]);
      }
    });

    it("should compare the root marker strictly by value", () => {
      expect(TreeUtil.rowsToTree([{ id: 1, parentId: "0" }], { orphan: "drop", rootParentId: 0 })).toEqual([]);
      expect(TreeUtil.rowsToTree([{ id: 1, parentId: 0 }], { orphan: "drop", rootParentId: "0" })).toEqual([]);
    });

    it("should apply rootParentId when parentIdKey is customized", () => {
      const rows = [
        { key: "2", pid: "0" },
        { key: "3", pid: "2" },
        { key: "4", pid: "999" },
      ];
      const tree = TreeUtil.rowsToTree(rows, {
        rowKey: "key",
        parentIdKey: "pid",
        orphan: "drop",
        rootParentId: "0",
      });

      expect(tree.map((node) => node.key)).toEqual(["2"]);
      expect(tree[0]!.children!.map((child) => child.key)).toEqual(["3"]);
    });

    it("should return an empty array when every row is an orphan in drop mode", () => {
      const rows = [
        { id: 1, parentId: 999 },
        { id: 2, parentId: 1 },
      ];
      expect(TreeUtil.rowsToTree(rows, { orphan: "drop" })).toEqual([]);
    });

    it("should drop rows on a parent cycle without a root in both orphan modes", () => {
      const rows = [
        { id: 1, parentId: 2 },
        { id: 2, parentId: 1 },
      ];
      expect(TreeUtil.rowsToTree(rows, { orphan: "promote" })).toEqual([]);
      expect(TreeUtil.rowsToTree(rows, { orphan: "drop" })).toEqual([]);
    });

    it("should treat a duplicate id by its first occurrence when orphan is drop", () => {
      const rows = [
        { id: 2, parentId: 999, name: "orphan-first" },
        { id: 1, parentId: null, name: "root" },
        { id: 2, parentId: 1, name: "rooted-later" },
      ];
      const tree = TreeUtil.rowsToTree(rows, { orphan: "drop" });
      expect(tree).toHaveLength(1);
      expect(tree[0].children).toEqual([]);
    });

    it("should keep a rooted first occurrence when a duplicate id is an orphan when orphan is drop", () => {
      const rows = [
        { id: 1, parentId: null },
        { id: 2, parentId: 1, name: "first" },
        { id: 2, parentId: 999, name: "second" },
      ];
      const tree = TreeUtil.rowsToTree(rows, { orphan: "drop" });
      expect(tree).toHaveLength(1);
      expect(tree[0].children).toHaveLength(1);
      expect(tree[0].children![0]!.name).toBe("first");
    });

    it("should deduplicate duplicate ids by first occurrence", () => {
      const rows = [
        { id: 1, parentId: null, name: "first" },
        { id: 1, parentId: null, name: "second" },
        { id: 1, parentId: null, name: "third" },
      ];
      const tree = TreeUtil.rowsToTree(rows);
      expect(tree).toHaveLength(1);
      expect(tree[0].name).toBe("first");
      expect(tree[0]).not.toBe(rows[0]);
    });

    it("should deduplicate duplicate roots without dropping distinct ids", () => {
      const rows = [
        { id: 1, parentId: null },
        { id: 1, parentId: null },
        { id: 2, parentId: null },
      ];
      const tree = TreeUtil.rowsToTree(rows);
      expect(tree).toHaveLength(2);
      expect(tree[0].id).toBe(1);
      expect(tree[1].id).toBe(2);
    });

    it("should deduplicate duplicate child rows by first occurrence", () => {
      const rows = [
        { id: 1, parentId: null },
        { id: 2, parentId: 1, name: "first" },
        { id: 2, parentId: 1, name: "second" },
      ];
      const tree = TreeUtil.rowsToTree(rows);
      expect(tree).toHaveLength(1);
      expect(tree[0].children).toHaveLength(1);
      expect(tree[0].children[0].name).toBe("first");
    });

    it("should not duplicate a node across root and children when duplicate id rows have different parents", () => {
      const rows = [
        { id: 1, parentId: null, name: "root" },
        { id: 2, parentId: null, name: "first" },
        { id: 2, parentId: 1, name: "second" },
      ];
      const tree = TreeUtil.rowsToTree(rows);
      expect(tree).toHaveLength(2);
      expect(tree[0].children).toHaveLength(0);
      expect(tree[1].children).toHaveLength(0);
    });

    it("should return fresh object references for nodes", () => {
      const rows = [
        { id: 1, parentId: null },
        { id: 2, parentId: 1 },
      ];
      const tree = TreeUtil.rowsToTree(rows);
      expect(tree[0]).not.toBe(rows[0]);
      expect(tree[0].children[0]).not.toBe(rows[1]);
    });

    it("should treat parentId 0 as a valid parent", () => {
      const rows = [
        { id: 0, parentId: null },
        { id: 2, parentId: 0 },
      ];
      const tree = TreeUtil.rowsToTree(rows);
      expect(tree).toHaveLength(1);
      expect(tree[0].id).toBe(0);
      expect(tree[0].children).toHaveLength(1);
    });

    it("should treat self-reference as root", () => {
      const rows = [
        { id: 1, parentId: 1 },
        { id: 2, parentId: 1 },
      ];
      const tree = TreeUtil.rowsToTree(rows);
      expect(tree).toHaveLength(1);
      expect(tree[0].id).toBe(1);
      expect(tree[0].children).toHaveLength(1);
    });

    it("should not mutate input rows", () => {
      const rows = [
        { id: 1, parentId: null },
        { id: 2, parentId: 1 },
      ];
      TreeUtil.rowsToTree(rows);
      expect(rows[1]).not.toHaveProperty("children");
      expect(rows[0]).not.toHaveProperty("children");
    });

    it("should provide children array on every node", () => {
      const rows = [
        { id: 1, parentId: null },
        { id: 2, parentId: 1 },
        { id: 3, parentId: null },
      ];
      const tree = TreeUtil.rowsToTree(rows);
      expect(tree).toHaveLength(2);
      expect(tree[0].children).toHaveLength(1);
      expect(tree[0].children[0].children).toEqual([]);
      expect(tree[1].children).toEqual([]);
    });

    it("should throw when children key is not an array on a leaf node", () => {
      const rows = [
        { id: 1, parentId: null, children: "not-an-array" as never },
      ];
      expect(() => TreeUtil.rowsToTree(rows)).toThrow("not an array");
    });
  });

  describe("treeToRows", () => {
    it("should flatten tree to rows", () => {
      const tree = [{ id: 1, children: [{ id: 2 }] }];
      const rows = TreeUtil.treeToRows(tree);
      expect(rows).toHaveLength(2);
      expect(rows[0].id).toBe(1);
      expect(rows[1].id).toBe(2);
    });

    it("should handle null input", () => {
      expect(TreeUtil.treeToRows(null as never)).toEqual([]);
    });

    it("should handle single node", () => {
      const rows = TreeUtil.treeToRows({ id: 1, children: [] });
      expect(rows).toHaveLength(1);
    });

    it("should set children to undefined", () => {
      const tree = [{ id: 1, children: [{ id: 2 }] }];
      const rows = TreeUtil.treeToRows(tree);
      expect(rows[0].children).toBeUndefined();
    });

    it("should use custom childrenKey", () => {
      const tree = [{ id: 1, items: [{ id: 2 }] }];
      const rows = TreeUtil.treeToRows(tree, { childrenKey: "items" as "items" & "children" });
      expect(rows).toHaveLength(2);
      expect(rows[0].items).toBeUndefined();
    });

    it("should ignore prune at runtime when the type is bypassed", () => {
      const tree = [{ id: 1, disabled: false, children: [{ id: 2, disabled: true, children: [{ id: 3, disabled: false }] }] }];
      const options = { prune: (node: { disabled: boolean }) => node.disabled } as never;
      const rows = TreeUtil.treeToRows(tree, options);

      expect(rows.map((row) => row.id)).toEqual([1, 2, 3]);
    });

    it("should keep a custom childrenKey when a bypassed prune is stripped", () => {
      const tree = [{ id: 1, disabled: true, items: [{ id: 2, disabled: true, items: [] }] }];
      const options = { childrenKey: "items", prune: (node: { disabled: boolean }) => node.disabled } as never;
      const rows = TreeUtil.treeToRows<(typeof tree)[number], "items">(tree, options);

      expect(rows.map((row) => row.id)).toEqual([1, 2]);
      expect(rows[0]!.items).toBeUndefined();
    });

    it("should keep the custom root marker value in the output parentId", () => {
      const tree = [{ id: "1", parentId: "0", children: [{ id: "2", parentId: "1" }] }];
      const rows = TreeUtil.treeToRows(tree);

      expect(rows[0]!.parentId).toBe("0");
      expect(rows[1]!.parentId).toBe("1");
    });
  });

  describe("forEach", () => {
    it("should traverse tree in pre-order by default", () => {
      const tree = [{ id: 1, children: [{ id: 2 }, { id: 3 }] }];
      const ids: number[] = [];
      TreeUtil.forEach(tree, (node) => ids.push(node.id));
      expect(ids).toEqual([1, 2, 3]);
    });

    it("should handle single node input", () => {
      const ids: number[] = [];
      TreeUtil.forEach({ id: 1 }, (node) => ids.push(node.id));
      expect(ids).toEqual([1]);
    });

    it("should handle empty array", () => {
      const ids: number[] = [];
      TreeUtil.forEach([] as { id: number }[], (node) => ids.push(node.id));
      expect(ids).toEqual([]);
    });

    it("should traverse in post-order", () => {
      const tree = [{ id: 1, children: [{ id: 2 }, { id: 3 }] }];
      const ids: number[] = [];
      TreeUtil.forEach(tree, (node) => ids.push(node.id), { strategy: "post" });
      expect(ids).toEqual([2, 3, 1]);
    });

    it("should traverse in breadth-order", () => {
      const tree = [{ id: 1, children: [{ id: 2 }, { id: 3 }] }];
      const ids: number[] = [];
      TreeUtil.forEach(tree, (node) => ids.push(node.id), { strategy: "breadth" });
      expect(ids).toEqual([1, 2, 3]);
    });

    it("should provide depth and parents in callback", () => {
      const tree = [{ id: 1, children: [{ id: 2 }] }];
      const depths: number[] = [];
      TreeUtil.forEach(tree, (node, meta) => depths.push(meta.depth));
      expect(depths).toEqual([0, 1]);
    });

    it("should use getChildrenKey for dynamic children resolution", () => {
      const tree = [{ id: 1, items: [{ id: 2 }] }];
      const ids: number[] = [];
      TreeUtil.forEach(tree, (node) => ids.push(node.id), { getChildrenKey: (n) => n.id === 1 ? "items" as const : "children" });
      expect(ids).toEqual([1, 2]);
    });

    it("should skip the subtree of a pruned node in pre-order", () => {
      const tree = [
        {
          id: 1,
          disabled: false,
          children: [
            { id: 2, disabled: true, children: [{ id: 3, disabled: false }] },
            { id: 4, disabled: false, children: [{ id: 5, disabled: false }] },
          ],
        },
      ];
      const ids: number[] = [];
      TreeUtil.forEach(tree, (node) => ids.push(node.id), { prune: (node) => node.disabled });
      expect(ids).toEqual([1, 2, 4, 5]);
    });

    it("should still visit a pruned node but skip its subtree in post-order", () => {
      const tree = [{ id: 1, disabled: false, children: [{ id: 2, disabled: true, children: [{ id: 3, disabled: false }] }] }];
      const ids: number[] = [];
      TreeUtil.forEach(tree, (node) => ids.push(node.id), { strategy: "post", prune: (node) => node.disabled });
      expect(ids).toEqual([2, 1]);
    });

    it("should skip the subtree of a pruned node in breadth-order", () => {
      const tree = [{ id: 1, disabled: false, children: [{ id: 2, disabled: true, children: [{ id: 3, disabled: false }] }] }];
      const ids: number[] = [];
      TreeUtil.forEach(tree, (node) => ids.push(node.id), { strategy: "breadth", prune: (node) => node.disabled });
      expect(ids).toEqual([1, 2]);
    });

    it("should pass depth and parents to prune", () => {
      const tree = [{ id: 1, children: [{ id: 2 }] }];
      const metas: { depth: number; parents: number[] }[] = [];
      TreeUtil.forEach(tree, () => undefined, {
        prune: (node, meta) => {
          metas.push({ depth: meta.depth, parents: (meta.parents ?? []).map((parent) => parent.id) });

          return node.id === 2;
        },
      });
      expect(metas).toEqual([{ depth: 0, parents: [] }, { depth: 1, parents: [1] }]);
    });

    it("should pass depth and parents to prune in post-order", () => {
      const tree = [{ id: 1, children: [{ id: 2 }] }];
      const metas: { depth: number; parents: number[] }[] = [];
      TreeUtil.forEach(tree, () => undefined, {
        strategy: "post",
        prune: (node, meta) => {
          metas.push({ depth: meta.depth, parents: (meta.parents ?? []).map((parent) => parent.id) });

          return node.id === 2;
        },
      });
      expect(metas).toEqual([{ depth: 0, parents: [] }, { depth: 1, parents: [1] }]);
    });

    it("should pass depth and parents to prune in breadth-order", () => {
      const tree = [{ id: 1, children: [{ id: 2 }] }];
      const metas: { depth: number; parents: number[] }[] = [];
      TreeUtil.forEach(tree, () => undefined, {
        strategy: "breadth",
        prune: (node, meta) => {
          metas.push({ depth: meta.depth, parents: (meta.parents ?? []).map((parent) => parent.id) });

          return node.id === 2;
        },
      });
      expect(metas).toEqual([{ depth: 0, parents: [] }, { depth: 1, parents: [1] }]);
    });

    it("should skip the subtree of a pruned node with dynamic children key", () => {
      const tree = [{ id: 1, disabled: false, items: [{ id: 2, disabled: true, kids: [{ id: 3 }] }] }];
      const ids: number[] = [];
      TreeUtil.forEach(tree, (node) => ids.push(node.id), {
        getChildrenKey: (node) => node.id === 1 ? "items" as const : "kids" as const,
        prune: (node) => node.disabled,
      });
      expect(ids).toEqual([1, 2]);
    });
  });

  describe("find", () => {
    it("should find a node by predicate", () => {
      const tree = [{ id: 1, children: [{ id: 2 }, { id: 3 }] }];
      const found = TreeUtil.find(tree, (node) => node.id === 2);
      expect(found).toBeDefined();
      expect(found!.id).toBe(2);
    });

    it("should return undefined for non-matching predicate", () => {
      const tree = [{ id: 1, children: [{ id: 2 }] }];
      const found = TreeUtil.find(tree, (node) => node.id === 999);
      expect(found).toBeUndefined();
    });

    it("should handle single node", () => {
      const found = TreeUtil.find({ id: 1 }, (node) => node.id === 1);
      expect(found).toBeDefined();
      expect(found!.id).toBe(1);
    });

    it("should return undefined for empty array", () => {
      expect(TreeUtil.find([] as { id: number }[], (node) => node.id === 1)).toBeUndefined();
    });

    it("should find in post-order", () => {
      const tree = [{ id: 1, children: [{ id: 2 }] }];
      const found = TreeUtil.find(tree, (node) => node.id === 2, { strategy: "post" });
      expect(found).toBeDefined();
      expect(found!.id).toBe(2);
    });

    it("should find in breadth-order", () => {
      const tree = [{ id: 1, children: [{ id: 2 }] }];
      const found = TreeUtil.find(tree, (node) => node.id === 2, { strategy: "breadth" });
      expect(found).toBeDefined();
      expect(found!.id).toBe(2);
    });

    it("should return undefined when not found in breadth-order", () => {
      const tree = [{ id: 1, children: [{ id: 2 }] }];
      const found = TreeUtil.find(tree, (node) => node.id === 999, { strategy: "breadth" });
      expect(found).toBeUndefined();
    });

    it("should find root in breadth-order", () => {
      const tree = [{ id: 1, children: [{ id: 2 }] }];
      const found = TreeUtil.find(tree, (node) => node.id === 1, { strategy: "breadth" });
      expect(found).toBeDefined();
      expect(found!.id).toBe(1);
    });

    it("should not search the subtree of a pruned node in pre-order", () => {
      const tree = [{ id: 1, disabled: false, children: [{ id: 2, disabled: true, children: [{ id: 3 }] }] }];
      const found = TreeUtil.find(tree, (node) => node.id === 3, { prune: (node) => node.disabled });
      expect(found).toBeUndefined();
    });

    it("should still match a pruned node itself in pre-order", () => {
      const tree = [{ id: 1, disabled: false, children: [{ id: 2, disabled: true, children: [{ id: 3 }] }] }];
      const found = TreeUtil.find(tree, (node) => node.id === 2, { prune: (node) => node.disabled });
      expect(found!.id).toBe(2);
    });

    it("should not search the subtree of a pruned node in post-order", () => {
      const tree = [{ id: 1, disabled: false, children: [{ id: 2, disabled: true, children: [{ id: 3 }] }] }];
      const found = TreeUtil.find(tree, (node) => node.id === 3, { strategy: "post", prune: (node) => node.disabled });
      expect(found).toBeUndefined();
    });

    it("should still match a pruned node itself in post-order", () => {
      const tree = [{ id: 1, disabled: false, children: [{ id: 2, disabled: true, children: [{ id: 3 }] }] }];
      const found = TreeUtil.find(tree, (node) => node.id === 2, { strategy: "post", prune: (node) => node.disabled });
      expect(found!.id).toBe(2);
    });

    it("should not search the subtree of a pruned node in breadth-order", () => {
      const tree = [{ id: 1, disabled: false, children: [{ id: 2, disabled: true, children: [{ id: 3 }] }] }];
      const found = TreeUtil.find(tree, (node) => node.id === 3, { strategy: "breadth", prune: (node) => node.disabled });
      expect(found).toBeUndefined();
    });

    it("should still match a pruned node itself in breadth-order", () => {
      const tree = [{ id: 1, disabled: false, children: [{ id: 2, disabled: true, children: [{ id: 3 }] }] }];
      const found = TreeUtil.find(tree, (node) => node.id === 2, { strategy: "breadth", prune: (node) => node.disabled });
      expect(found!.id).toBe(2);
    });

    it("should respect prune with dynamic children key in breadth-order", () => {
      const tree = [{ id: 1, disabled: false, items: [{ id: 2, disabled: true, kids: [{ id: 3 }] }] }];
      const found = TreeUtil.find(tree, (node) => node.id === 3, {
        strategy: "breadth",
        getChildrenKey: (node) => node.id === 1 ? "items" as const : "kids" as const,
        prune: (node) => node.disabled,
      });
      expect(found).toBeUndefined();
    });
  });

  describe("filter", () => {
    it("should filter tree nodes", () => {
      const tree = [{ id: 1, visible: true, children: [{ id: 2, visible: false }, { id: 3, visible: true }] }];
      const filtered = TreeUtil.filter(tree, (node) => node.visible);
      expect(filtered).toHaveLength(1);
      expect(filtered[0].id).toBe(1);
    });

    it("should handle single node", () => {
      const filtered = TreeUtil.filter({ id: 1, visible: true } as never, (node) => node.visible);
      expect(filtered).toBeDefined();
    });

    it("should filter out all nodes", () => {
      const tree = [{ id: 1, visible: false }];
      const filtered = TreeUtil.filter(tree, (node) => node.visible);
      expect(filtered).toHaveLength(0);
    });

    it("should filter in post-order", () => {
      const tree = [{ id: 1, visible: true, children: [{ id: 2, visible: false }] }];
      const filtered = TreeUtil.filter(tree, (node) => node.visible, { strategy: "post" });
      expect(filtered).toHaveLength(1);
      expect(filtered[0].id).toBe(1);
    });

    it("should visit deepest nodes first in post-order", () => {
      const tree = [{ id: 1, visible: true, children: [{ id: 2, visible: true, children: [{ id: 3, visible: true }] }] }];
      const visited: number[] = [];
      TreeUtil.filter(tree, (node) => {
        visited.push(node.id);
        return true;
      }, { strategy: "post" });
      expect(visited).toEqual([3, 2, 1]);
    });

    it("should drop whole branch when parent fails but child passes in post-order", () => {
      const tree = [{ id: 1, visible: false, children: [{ id: 2, visible: true }] }];
      const filtered = TreeUtil.filter(tree, (node) => node.visible, { strategy: "post" });
      expect(filtered).toEqual([]);
    });

    it("should prune failing branch before callback runs on parent in post-order", () => {
      const tree = [{ id: 1, visible: true, children: [{ id: 2, visible: false, children: [{ id: 3, visible: true }] }] }];
      const visited: number[] = [];
      const filtered = TreeUtil.filter(tree, (node) => {
        visited.push(node.id);
        return node.visible;
      }, { strategy: "post" });
      // 后序遍历：先访问子节点（3、2），再访问根节点 1
      expect(visited).toEqual([3, 2, 1]);
      // 失败分支（2、3）整体被剪除，根节点保留但 children 为空数组
      expect(filtered).toEqual([{ id: 1, visible: true, children: [] }]);
    });

    it("should filter in breadth-order", () => {
      const tree = [{ id: 1, visible: true, children: [{ id: 2, visible: false }, { id: 3, visible: true }] }];
      const filtered = TreeUtil.filter(tree, (node) => node.visible, { strategy: "breadth" });
      expect(filtered).toHaveLength(1);
      expect(filtered[0].id).toBe(1);
    });

    it("should return empty for single non-matching node", () => {
      const filtered = TreeUtil.filter({ id: 1, visible: false } as never, (node) => node.visible);
      expect(filtered).toEqual([]);
    });

    it("should keep children key as undefined on surviving leaves", () => {
      const tree = [{ id: 1, visible: true, children: [{ id: 2, visible: true }] }];
      const filtered = TreeUtil.filter(tree, (node) => node.visible);
      expect(filtered[0]!.children![0]).toHaveProperty("children", undefined);
    });
  });

  describe("map", () => {
    it("should map tree nodes", () => {
      const tree = [{ id: 1, val: 10, children: [{ id: 2, val: 20 }] }];
      const mapped = TreeUtil.map(tree, (node) => ({ ...node, val: node.val * 2 }));
      expect(mapped).toHaveLength(1);
      expect(mapped[0].val).toBe(20);
      expect(mapped[0]).toHaveProperty("children");
    });

    it("should handle single node", () => {
      const mapped = TreeUtil.map({ id: 1, val: 10 }, (node) => ({ ...node, val: node.val * 2 }));
      expect(mapped.val).toBe(20);
    });

    it("should handle empty array", () => {
      expect(TreeUtil.map([], (node) => node)).toEqual([]);
    });

    it("should map in post-order", () => {
      const tree = [{ id: 1, val: 10, children: [{ id: 2, val: 20 }] }];
      const mapped = TreeUtil.map(tree, (node) => ({ ...node, val: node.val * 2 }), { strategy: "post" });
      expect(mapped).toHaveLength(1);
      expect(mapped[0].val).toBe(20);
    });

    it("should map in breadth-order", () => {
      const tree = [{ id: 1, val: 10, children: [{ id: 2, val: 20 }] }];
      const mapped = TreeUtil.map(tree, (node) => ({ ...node, val: node.val * 2 }), { strategy: "breadth" });
      expect(mapped).toHaveLength(1);
      expect(mapped[0].val).toBe(20);
    });

    it("should use getChildrenKey for dynamic resolution", () => {
      const tree = [{ id: 1, kids: [{ id: 2 }] }];
      const mapped = TreeUtil.map(tree, (node) => ({ ...node }), { getChildrenKey: (n) => n.id === 1 ? "kids" as const : "children" });
      expect(mapped).toHaveLength(1);
    });

    it("should keep children key as undefined when no children", () => {
      const tree = [{ id: 1 }];
      const mapped = TreeUtil.map(tree, (node) => ({ ...node }));
      expect(mapped[0]).toHaveProperty("children", undefined);
    });
  });

  describe("parentId independence", () => {
    it("should traverse, find, filter, and map without reading parentId", () => {
      const tree = [{ id: 1, parentId: "0", children: [{ id: 2, parentId: 1, children: [] }] }];
      const ids: number[] = [];

      TreeUtil.forEach(tree, (node) => ids.push(node.id));

      expect(ids).toEqual([1, 2]);
      expect(TreeUtil.find(tree, (node) => node.id === 2)!.id).toBe(2);
      expect(TreeUtil.filter(tree, (node) => node.id !== 2)[0]!.children).toEqual([]);
      expect(TreeUtil.map(tree, (node) => ({ ...node }))[0]!.id).toBe(1);
    });
  });

  describe("readonly input", () => {
    it("should traverse a frozen array with every tree method without mutation", () => {
      const tree: readonly { id: number; children: { id: number }[] }[] = Object.freeze([
        { id: 1, children: [{ id: 2 }] },
      ]);
      const ids: number[] = [];

      TreeUtil.forEach(tree, (node) => ids.push(node.id));

      expect(ids).toEqual([1, 2]);
      expect(TreeUtil.find(tree, (node) => node.id === 2)!.id).toBe(2);
      expect(TreeUtil.filter(tree, (node) => node.id !== 2)).toHaveLength(1);
      expect(TreeUtil.map(tree, (node) => ({ ...node, id: node.id * 10 }))[0]!.id).toBe(10);
      expect(tree[0]!.id).toBe(1);
    });
  });
});
