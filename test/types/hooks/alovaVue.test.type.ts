import type { AlovaGenerics, Method } from "alova";
import type { VueHookExportType } from "alova/vue";
import { computed, ref } from "vue";
import type { RequestGeneration } from "@pawover/kit-hooks/alova-generation";
import { useRequestGeneration } from "@pawover/kit-hooks/alova-generation/vue";
import { useAlovaPagination, useAlovaRequest, useAlovaWatcher } from "@pawover/kit-hooks/alova-vue";

interface Row {
  id: number;
}

type TestGenerics = AlovaGenerics<Row, Row, any, any, any, any, any, VueHookExportType<string>>;

declare const method: Method<TestGenerics>;
declare const argsMethod: (id: number) => Method<TestGenerics>;
declare const pageHandler: (page: number, pageSize: number) => Method<TestGenerics>;
declare const generation: RequestGeneration;

const keyword = ref("");
const keywordLength = computed(() => keyword.value.length);

const request = useAlovaRequest(method, { immediate: false });
const argsRequest = useAlovaRequest(argsMethod, { immediate: false });
const watcher = useAlovaWatcher(method, [keyword, keywordLength], {});
const pagination = useAlovaPagination(pageHandler);
const sharedRequest = useAlovaRequest(method, { generation });
const sharedGeneration = useRequestGeneration();

// 合法用法脚手架
request.generation.invalidate();
request.data.value;
request.loading.value;
argsRequest.send(1);
watcher.isCurrent();
pagination.onFetchSuccess(() => {});

// @ts-expect-error — send 返回 Promise<GenerationResult<Row>>，不是 Promise<Row>
const badRequestSend: Promise<Row> = request.send();

// @ts-expect-error — send 结果的 stale 是 boolean，不是字面量 false
const badSendResult: Promise<{ stale: false; value?: Row }> = request.send();

// @ts-expect-error — Args 限定 send 首个参数为 number
argsRequest.send("id");

// @ts-expect-error — 回调用 hookOptions 承载，exposure 上不再有 onSuccess
const badRequestSuccess = request.onSuccess;

// @ts-expect-error — 回调用 hookOptions 承载，exposure 上不再有 onError
const badRequestError = request.onError;

// @ts-expect-error — 回调用 hookOptions 承载，exposure 上不再有 onComplete
const badRequestComplete = request.onComplete;

// @ts-expect-error — data 是响应式容器，不是原始 Row
const badRequestData: Row = request.data;

// @ts-expect-error — data.value 可能为 undefined
const badRequestDataValue: Row = request.data.value;

// @ts-expect-error — loading 是 Ref<boolean>，不是 boolean
const badRequestLoading: boolean = request.loading;

// @ts-expect-error — generation 是 RequestGeneration，不是 string
const badRequestGeneration: string = request.generation;

// @ts-expect-error — 显式传入的 generation 原样暴露，不是 string
const badSharedGeneration: string = sharedRequest.generation;

// @ts-expect-error — watcher 的 watchingStates 只接受 WatchSource
useAlovaWatcher(method, [1]);

// @ts-expect-error — 字符串也不是合法的 WatchSource
useAlovaWatcher(method, ["keyword"]);

// @ts-expect-error — 不支持 abortLast，需要取消时显式 abort() 或 generation.invalidate()
useAlovaWatcher(method, [keyword], { abortLast: true });

// @ts-expect-error — watcher 的 send 同样返回 Promise<GenerationResult<Row>>
const badWatcherSend: Promise<Row> = watcher.send();

// @ts-expect-error — watcher 的 data 是响应式容器，不是原始 Row
const badWatcherData: Row = watcher.data;

// @ts-expect-error — watcher 的 data.value 可能为 undefined
const badWatcherDataValue: Row = watcher.data.value;

// @ts-expect-error — watcher exposure 不暴露 onSuccess
const badWatcherSuccess = watcher.onSuccess;

// @ts-expect-error — pagination exposure 不暴露 onSuccess
const badPaginationSuccess = pagination.onSuccess;

// @ts-expect-error — pagination exposure 不暴露 onComplete
const badPaginationComplete = pagination.onComplete;

// @ts-expect-error — pagination generation 是 RequestGeneration，不是 number
const badPaginationGeneration: number = pagination.generation;

// @ts-expect-error — useRequestGeneration 返回 RequestGeneration，不是 number
const badSharedGenerationValue: number = sharedGeneration;

useAlovaRequest(method, {
  onSuccess: (event) => {
    // @ts-expect-error — 成功事件的 data 是自定义 Responded，不是 string
    const badEventData: string = event.data;
  },
  onError: (event) => {
    // @ts-expect-error — 失败事件的 args 是数组，不是 string
    const badEventArgs: string = event.args;
  },
});

// @ts-expect-error — generation 必须是 RequestGeneration
useAlovaRequest(method, { generation: 1 });

// @ts-expect-error — watcher 同样接受显式 generation，但不是数字
useAlovaWatcher(method, [keyword], { generation: 1 });
