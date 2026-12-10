import type {
  GenerationContext,
  GenerationProbe,
  GenerationRefLike,
  GenerationResult,
  GenerationStateSetter,
  RequestGeneration,
  TrackContext,
} from "@pawover/kit-hooks/alova-generation";
import { createRequestGeneration } from "@pawover/kit-hooks/alova-generation";

declare const context: GenerationContext;
declare const probe: GenerationProbe;
declare const trackContext: TrackContext;
declare const requestGeneration: RequestGeneration;

const ref: GenerationRefLike<number> = { value: 0 };
const setter: GenerationStateSetter<number> = () => {};

// 合法重载调用，确保 ref / setter 两种形态都可用
context.set(ref, 1);
context.set(setter, 1);
context.set(setter, prev => prev + 1);

// @ts-expect-error — refLike 的 value 必须匹配 T
context.set(ref, "text");

// @ts-expect-error — refLike 不接受函数 updater
context.set(ref, (prev: number) => prev + 1);

// @ts-expect-error — setter 的 updater 必须返回 T
context.set(setter, (prev: number) => "text");

// @ts-expect-error — commit 返回 boolean，不是 string
const badCommit: string = context.commit(() => {});

// @ts-expect-error — probe 是函数，不是 boolean
const badProbeValue: boolean = probe;

// @ts-expect-error — TrackContext 的 isCurrent 是探针，不是 boolean
const badTrackContext: { isCurrent: boolean } = trackContext;

// @ts-expect-error — GenerationResult 必须提供 stale
const badStale: GenerationResult<number> = { value: 1 };

// @ts-expect-error — stale 必须是 boolean
const badStaleType: GenerationResult<number> = { stale: "no" };

// @ts-expect-error — value 必须匹配 T
const badValue: GenerationResult<number> = { stale: false, value: "text" };

// @ts-expect-error — run 返回 Promise<GenerationResult<number>>，不是 Promise<number>
const badRun: Promise<number> = requestGeneration.run(async () => 1);

// @ts-expect-error — run 的任务参数是探针，不是 boolean
requestGeneration.run(async (isCurrent: boolean) => isCurrent);

// @ts-expect-error — track 返回 Promise<GenerationResult<number>>，不是 Promise<number>
const badTrack: Promise<number> = requestGeneration.track(async () => 1);

// @ts-expect-error — track<T> 由任务返回值推断，结果值类型不是 string
const badTrackInference: Promise<GenerationResult<string>> = requestGeneration.track(async () => 1);

// @ts-expect-error — track 的任务参数是上下文，不是布尔判断函数
requestGeneration.track(async (isCurrent: boolean) => isCurrent);

requestGeneration.track(async (ctx) => {
  ctx.set(ref, 2);
  // @ts-expect-error — ctx.set 的 ref 重载要求值匹配容器元素类型
  ctx.set(ref, "text");
  // @ts-expect-error — ctx.set 的 setter 重载要求 updater 返回 T
  ctx.set(setter, (prev: number) => "text");
  // @ts-expect-error — commit 返回 boolean，不是 number
  const badTrackCommit: number = ctx.commit(() => {});
  return 1;
});

// @ts-expect-error — isCurrent 是方法，不是 boolean
const badGenerationProbe: boolean = requestGeneration.isCurrent;

// @ts-expect-error — createRequestGeneration 返回 RequestGeneration，不是 number
const badGeneration: number = createRequestGeneration();
