import type { AlovaGenerics, Method } from "alova";
import type { RequestGeneration } from "../../../packages/hooks/src/generation";
import { useAlovaPagination } from "../../../packages/hooks/src/alova/useAlovaPagination";
import { useAlovaRequest } from "../../../packages/hooks/src/alova/useAlovaRequest";
import { useAlovaWatcher } from "../../../packages/hooks/src/alova/useAlovaWatcher";

interface Row {
  id: number;
}

type TestGenerics = AlovaGenerics<Row, Row>;

declare const method: Method<TestGenerics>;
declare const pageHandler: (page: number, pageSize: number) => Method<TestGenerics>;
declare const generation: RequestGeneration;

const request = useAlovaRequest(method, { immediate: false });
const watcher = useAlovaWatcher(method, [], {});
const pagination = useAlovaPagination(pageHandler);
const sharedRequest = useAlovaRequest(method, { generation });

// 合法用法脚手架
request.generation.invalidate();
pagination.onFetchSuccess(() => {});

// @ts-expect-error — send 返回 Promise<GenerationResult<Row>>，不是 Promise<Row>
const badRequestSend: Promise<Row> = request.send();

// @ts-expect-error — 回调用 hookOptions 承载，exposure 上不再有 onSuccess
const badRequestSuccess = request.onSuccess;

// @ts-expect-error — 回调用 hookOptions 承载，exposure 上不再有 onError
const badRequestError = request.onError;

// @ts-expect-error — 回调用 hookOptions 承载，exposure 上不再有 onComplete
const badRequestComplete = request.onComplete;

// @ts-expect-error — generation 是 RequestGeneration，不是 string
const badRequestGeneration: string = request.generation;

// @ts-expect-error — data 可能为 undefined
const badRequestData: Row = request.data;

// @ts-expect-error — 显式传入的 generation 原样暴露，不是 string
const badSharedGeneration: string = sharedRequest.generation;

// @ts-expect-error — watcher 的 send 同样返回 Promise<GenerationResult<Row>>
const badWatcherSend: Promise<Row> = watcher.send();

// @ts-expect-error — watcher exposure 不暴露 onSuccess
const badWatcherSuccess = watcher.onSuccess;

// @ts-expect-error — watcher exposure 不暴露 onComplete
const badWatcherComplete = watcher.onComplete;

// @ts-expect-error — watcher 不支持 abortLast，需要取消时显式调用 abort() / generation.invalidate()
useAlovaWatcher(method, [], { abortLast: true });

// @ts-expect-error — pagination exposure 不暴露 onSuccess
const badPaginationSuccess = pagination.onSuccess;

// @ts-expect-error — pagination exposure 不暴露 onError
const badPaginationError = pagination.onError;

// @ts-expect-error — pagination generation 是 RequestGeneration，不是 number
const badPaginationGeneration: number = pagination.generation;
