import { useEffect, useRef, useState } from "react";
import { useLatest } from "../react/useLatest";
import type { PaginationAdapter, PaginationComputed, PaginationRef, PaginationState } from "../alova/pagination/types";
import { findChangedIndex } from "../alova/pagination/utils";

function useReactState<T> (initial: T | (() => T)): PaginationState<T> {
  const [value, setValue] = useState(initial);
  const [cell] = useState<PaginationState<T>>(() => {
    let current = value;

    return {
      get exposed (): unknown {
        return current;
      },
      get value (): T {
        return current;
      },
      set value (next: T) {
        current = next;
        setValue(next);
      },
    };
  });

  return cell;
}

function useReactComputed<T> (compute: () => T): PaginationComputed<T> {
  const [cell] = useState<PaginationComputed<T>>(() => ({
    get exposed (): unknown {
      return compute();
    },
    get value (): T {
      return compute();
    },
  }));

  return cell;
}

function useReactRef<T> (initial: T): PaginationRef<T> {
  const ref = useRef(initial);

  return ref;
}

function useReactMountEffect (effect: () => void): void {
  const effectRef = useLatest(effect);
  useEffect(() => {
    effectRef.current();
  }, [effectRef]);
}

function useReactWatchEffect (
  sources: () => readonly unknown[],
  effect: (changedIndex: number) => void,
): void {
  const values = sources();
  const sourcesRef = useLatest(sources);
  const effectRef = useLatest(effect);
  const previousRef = useRef<readonly unknown[]>(values);
  useEffect(() => {
    const next = sourcesRef.current();
    const changedIndex = findChangedIndex(previousRef.current, next);
    previousRef.current = next;
    if (changedIndex >= 0) {
      effectRef.current(changedIndex);
    }
  });
}

function useReactDisposeEffect (effect: () => void): void {
  const effectRef = useLatest(effect);
  useEffect(() => () => {
    effectRef.current();
  }, [effectRef]);
}

export const reactPaginationAdapter: PaginationAdapter = {
  createState: useReactState,
  createComputed: useReactComputed,
  createRefCell: useReactRef,
  onMount: useReactMountEffect,
  watch: useReactWatchEffect,
  onDispose: useReactDisposeEffect,
  readSource: <T>(source: unknown): T => source as T,
};

export type { PaginationAdapter, PaginationComputed, PaginationRef, PaginationState } from "../alova/pagination/types";
