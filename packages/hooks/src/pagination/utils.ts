/**
 * Forked from alova 3.5.5 `src/hooks/pagination/createSnapshotMethodsManager.ts` and
 * `@alova/shared` async queue helpers (bundled in `dist/clienthook/index.esm.js`).
 * Upstream: https://github.com/alovajs/alova
 * Copyright (c) 2022 JOU Amjs
 * Licensed under the MIT License; see ./LICENSE.
 *
 * 改动点：
 * - 快照管理器改为以公开 `Method.key` 为键的轻量 map，保存 `{ entity, total }`
 * - 异步队列简化为带 drain 回调的 promise 链
 * - 键比较与参数解析基于公开 `Method` 字段重建
 */

export interface TaskQueue {
  add: <T>(task: () => Promise<T>) => Promise<T>;
  onDrain: (callback: () => void) => void;
  readonly pending: number;
}

export function createTaskQueue (): TaskQueue {
  let tail: Promise<unknown> = Promise.resolve();
  let pending = 0;
  let drainCallback: (() => void) | undefined;

  const notifyDrain = (): void => {
    if (pending === 0) {
      drainCallback?.();
    }
  };

  return {
    add<T> (task: () => Promise<T>): Promise<T> {
      pending++;
      const result = tail.then(task, task);
      tail = result.then(
        () => undefined,
        () => undefined,
      );

      return result.finally(() => {
        pending--;
        notifyDrain();
      });
    },
    onDrain (callback: () => void): void {
      drainCallback = callback;
    },
    get pending (): number {
      return pending;
    },
  };
}

export interface Deferred<T> {
  promise: Promise<T>;
  resolve: (value: T | PromiseLike<T>) => void;
  reject: (reason?: unknown) => void;
}

export function createDeferred<T> (): Deferred<T> {
  let resolve!: Deferred<T>["resolve"];
  let reject!: Deferred<T>["reject"];
  const promise = new Promise<T>((res, rej) => {
    resolve = res;
    reject = rej;
  });

  return { promise, resolve, reject };
}

export function findChangedIndex (previous: readonly unknown[], next: readonly unknown[]): number {
  if (previous.length !== next.length) {
    return Math.min(previous.length, next.length);
  }

  return next.findIndex((value, index) => !Object.is(value, previous[index]));
}

export function resolveDebounceDelay (debounce: number | number[] | undefined, index: number): number {
  if (Array.isArray(debounce)) {
    return debounce[index] ?? 0;
  }

  return debounce ?? 0;
}

export function getMethodKey (method: unknown): string {
  const value = method as { key?: unknown; generateKey?: () => string } | undefined;
  if (typeof value?.key === "string") {
    return value.key;
  }
  if (typeof value?.generateKey === "function") {
    return value.generateKey();
  }

  return "";
}
