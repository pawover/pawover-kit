import type { GenerationContext, GenerationProbe, GenerationResult, GenerationRefLike, GenerationStateSetter } from "./types";

export interface GenerationToken {
  readonly id: number;
}

export interface GenerationBegin {
  token: GenerationToken;
  isCurrent: GenerationProbe;
}

export interface GenerationRunner {
  begin: () => GenerationBegin;
  settle: (token: GenerationToken, commit: () => void) => boolean;
  isCurrent: () => boolean;
  invalidate: () => void;
  dispose: () => void;
  run: <T>(task: (isCurrent: GenerationProbe) => Promise<T>) => Promise<GenerationResult<T>>;
  track: <T>(task: (ctx: GenerationContext) => Promise<T>) => Promise<GenerationResult<T>>;
}

export function createGenerationRunner (): GenerationRunner {
  let nextId = 0;
  let currentToken: GenerationToken | null = null;
  let disposed = false;

  const isTokenCurrent = (token: GenerationToken): boolean => !disposed && currentToken === token;

  const begin = (): GenerationBegin => {
    if (disposed) {
      return {
        token: { id: -1 },
        isCurrent: () => false,
      };
    }

    const token: GenerationToken = { id: ++nextId };
    currentToken = token;

    return {
      token,
      isCurrent: () => isTokenCurrent(token),
    };
  };

  const settle = (token: GenerationToken, commit: () => void): boolean => {
    if (!isTokenCurrent(token)) {
      return false;
    }
    commit();

    return true;
  };

  const buildTaskCtx = (token: GenerationToken, isCurrent: GenerationProbe): GenerationContext => {
    const context = {
      isCurrent,
      set (target: GenerationRefLike<unknown> | GenerationStateSetter<unknown>, value: unknown): void {
        settle(token, () => {
          if (typeof target === "function") {
            target(value);
          } else {
            target.value = value;
          }
        });
      },
      commit (fn: () => void): boolean {
        return settle(token, fn);
      },
    };

    // 接口用重载签名表达 ref / setter 两种写入形态，运行时实现需合并为一次判定
    return context as GenerationContext;
  };

  const run = async <T>(task: (isCurrent: GenerationProbe) => Promise<T>): Promise<GenerationResult<T>> => {
    const { token, isCurrent } = begin();
    if (!isCurrent()) {
      return { stale: true };
    }

    const value = await task(isCurrent);

    if (settle(token, () => {})) {
      return { stale: false, value };
    }

    return { stale: true };
  };

  const track = async <T>(task: (ctx: GenerationContext) => Promise<T>): Promise<GenerationResult<T>> => {
    const { token, isCurrent } = begin();
    if (!isCurrent()) {
      return { stale: true };
    }

    const value = await task(buildTaskCtx(token, isCurrent));

    if (settle(token, () => {})) {
      return { stale: false, value };
    }

    return { stale: true };
  };

  return {
    begin,
    settle,
    isCurrent: () => !disposed && currentToken !== null,
    invalidate: () => {
      currentToken = null;
    },
    dispose: () => {
      disposed = true;
      currentToken = null;
    },
    run,
    track,
  };
}
