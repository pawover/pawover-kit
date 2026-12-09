import type { AlovaGenerics, Method } from "alova";
import { ref } from "vue";
import type { RequestGeneration } from "../../../packages/hooks/src/generation";
import { useRequestGeneration } from "../../../packages/hooks/src/generation/vue";
import { useAlovaPagination } from "../../../packages/hooks/src/alova-vue/useAlovaPagination";
import { useAlovaRequest } from "../../../packages/hooks/src/alova-vue/useAlovaRequest";
import { useAlovaWatcher } from "../../../packages/hooks/src/alova-vue/useAlovaWatcher";

interface Row {
  id: number;
}

type TestGenerics = AlovaGenerics<Row, Row>;

declare const method: Method<TestGenerics>;
declare const pageHandler: (page: number, pageSize: number) => Method<TestGenerics>;
declare const generation: RequestGeneration;

const keyword = ref("");

const request = useAlovaRequest(method, { immediate: false });
const watcher = useAlovaWatcher(method, [keyword], {});
const pagination = useAlovaPagination(pageHandler);
const sharedRequest = useAlovaRequest(method, { generation });
const sharedGeneration = useRequestGeneration();

// 合法用法脚手架
request.generation.invalidate();
request.data.value;
request.loading.value;
watcher.isCurrent();
pagination.onFetchSuccess(() => {});

// @ts-expect-error — send 返回 Promise<GenerationResult<Row>>，不是 Promise<Row>
const badRequestSend: Promise<Row> = request.send();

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

// @ts-expect-error — 不支持 abortLast，需要取消时显式 abort() 或 generation.invalidate()
useAlovaWatcher(method, [keyword], { abortLast: true });

// @ts-expect-error — watcher 的 send 同样返回 Promise<GenerationResult<Row>>
const badWatcherSend: Promise<Row> = watcher.send();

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
