import type { AlovaGenerics, Method } from "alova";
import type { ReactHookExportType } from "alova/react";
import type { RequestGeneration } from "@pawover/kit-hooks/alova-generation";
import { useAlovaPagination, useAlovaRequest, useAlovaWatcher } from "@pawover/kit-hooks/alova-react";

interface Row {
  id: number;
}

type TestGenerics = AlovaGenerics<Row, Row, any, any, any, any, any, ReactHookExportType<string>>;

declare const method: Method<TestGenerics>;
declare const argsMethod: (id: number) => Method<TestGenerics>;
declare const pageHandler: (page: number, pageSize: number) => Method<TestGenerics>;
declare const generation: RequestGeneration;

const request = useAlovaRequest(method, { immediate: false });
const argsRequest = useAlovaRequest(argsMethod, { immediate: false });
const watcher = useAlovaWatcher(method, ["keyword"], {});
const pagination = useAlovaPagination(pageHandler);
const sharedRequest = useAlovaRequest(method, { generation });

// 合法用法脚手架
request.generation.invalidate();
request.isCurrent();
argsRequest.send(1);
watcher.send();
pagination.onFetchSuccess(() => {});

// @ts-expect-error — send 返回 Promise<GenerationResult<Row>>，不是 Promise<Row>
const badRequestSend: Promise<Row> = request.send();

// @ts-expect-error — send 结果的 stale 是 boolean，不是字面量 false
const badSendResult: Promise<{ stale: false; value?: Row }> = request.send();

// @ts-expect-error — Args 限定 send 首个参数为 number
argsRequest.send("id");

// @ts-expect-error — Args 有必填项时 send 不能省略参数
argsRequest.send();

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

// @ts-expect-error — error 可能为 undefined
const badRequestErrorValue: Error = request.error;

// @ts-expect-error — loading 是 boolean，不是 number
const badRequestLoading: number = request.loading;

// @ts-expect-error — 显式传入的 generation 原样暴露，不是 string
const badSharedGeneration: string = sharedRequest.generation;

// @ts-expect-error — watcher 的 send 同样返回 Promise<GenerationResult<Row>>
const badWatcherSend: Promise<Row> = watcher.send();

// @ts-expect-error — watcher 的 data 同样可能为 undefined
const badWatcherData: Row = watcher.data;

// @ts-expect-error — watcher 的 error 同样可能为 undefined
const badWatcherError: Error = watcher.error;

// @ts-expect-error — watcher exposure 不暴露 onSuccess
const badWatcherSuccess = watcher.onSuccess;

// @ts-expect-error — watcher exposure 不暴露 onComplete
const badWatcherComplete = watcher.onComplete;

// @ts-expect-error — watchingStates 由 StatesExport 限定为 string
useAlovaWatcher(method, [1]);

// @ts-expect-error — watcher 不支持 abortLast，需要取消时显式调用 abort() / generation.invalidate()
useAlovaWatcher(method, [], { abortLast: true });

// @ts-expect-error — pagination exposure 不暴露 onSuccess
const badPaginationSuccess = pagination.onSuccess;

// @ts-expect-error — pagination exposure 不暴露 onError
const badPaginationError = pagination.onError;

// @ts-expect-error — pagination generation 是 RequestGeneration，不是 number
const badPaginationGeneration: number = pagination.generation;

useAlovaRequest(method, {
  onSuccess: (event) => {
    // @ts-expect-error — 成功事件的 data 是自定义 Responded，不是 string
    const badEventData: string = event.data;
  },
  onError: (event) => {
    // @ts-expect-error — 失败事件的 method 是 Method<TestGenerics>，不是 string
    const badEventMethod: string = event.method;
  },
  onComplete: (event) => {
    // @ts-expect-error — 完成事件的 status 只有 success / error
    const badEventStatus: "cancelled" = event.status;
  },
});

// @ts-expect-error — onBeforeRequest 必须是函数
useAlovaRequest(method, { onBeforeRequest: "callback" });

// @ts-expect-error — generation 必须是 RequestGeneration
useAlovaRequest(method, { generation: 1 });

// @ts-expect-error — watcher 同样接受显式 generation，但不是数字
useAlovaWatcher(method, [], { generation: 1 });
