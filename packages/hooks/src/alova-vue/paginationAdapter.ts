import {
  computed,
  getCurrentInstance,
  getCurrentScope,
  onMounted,
  onScopeDispose,
  ref,
  toValue,
  watch,
  type Ref
} from "vue";
import type { PaginationAdapter, PaginationComputed, PaginationRef, PaginationState } from "../alova/pagination/types";
import { findChangedIndex } from "../alova/pagination/utils";

function createVueState<T> (initial: T | (() => T)): PaginationState<T> {
  const resolved = typeof initial === "function"
    ? (initial as () => T)()
    : initial;
  const state = ref(resolved) as Ref<T>;

  return {
    exposed: state,
    get value (): T {
      return state.value;
    },
    set value (next: T) {
      state.value = next;
    },
  };
}

function createVueComputed<T> (compute: () => T): PaginationComputed<T> {
  const state = computed(compute);

  return {
    exposed: state,
    get value (): T {
      return state.value;
    },
  };
}

function createVueRef<T> (initial: T): PaginationRef<T> {
  return { current: initial };
}

function createVueMountEffect (effect: () => void): void {
  if (getCurrentInstance()) {
    onMounted(effect);

    return;
  }
  if (getCurrentScope()) {
    effect();
  }
}

function createVueWatchEffect (
  sources: () => readonly unknown[],
  effect: (changedIndex: number) => void,
): void {
  watch(sources, (next, previous) => {
    effect(findChangedIndex(previous ?? [], next));
  }, { flush: "sync" });
}

function createVueDisposeEffect (effect: () => void): void {
  if (getCurrentScope()) {
    onScopeDispose(effect);
  }
}

export const vuePaginationAdapter: PaginationAdapter = {
  createState: createVueState,
  createComputed: createVueComputed,
  createRefCell: createVueRef,
  onMount: createVueMountEffect,
  watch: createVueWatchEffect,
  onDispose: createVueDisposeEffect,
  readSource: <T>(source: unknown): T => toValue(source as Parameters<typeof toValue>[0]) as T,
};

export type { PaginationAdapter, PaginationComputed, PaginationRef, PaginationState } from "../alova/pagination/types";
