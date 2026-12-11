import type { AlovaGenerics, Method } from "alova";
import type { ReactHookExportType } from "alova/react";
import type { VueHookExportType } from "alova/vue";
import type { RequestGeneration } from "@pawover/kit-hooks/alova-generation";
import { useAlovaPagination as useReactPagination } from "@pawover/kit-hooks/alova-react";
import { useAlovaPagination as useVuePagination } from "@pawover/kit-hooks/alova-vue";

interface Row {
  id: number;
}

interface PageResponse {
  list: Row[];
  total: number;
}

type ReactGenerics = AlovaGenerics<PageResponse, PageResponse, any, any, any, any, any, ReactHookExportType<unknown>>;
type VueGenerics = AlovaGenerics<PageResponse, PageResponse, any, any, any, any, any, VueHookExportType<unknown>>;

declare const reactHandler: (page: number, pageSize: number) => Method<ReactGenerics>;
declare const vueHandler: (page: number, pageSize: number) => Method<VueGenerics>;
declare const keywordHandler: (page: number, pageSize: number, keyword: string) => Method<ReactGenerics>;
declare const generation: RequestGeneration;

const reactPagination = useReactPagination(reactHandler);
const vuePagination = useVuePagination(vueHandler);
const keywordPagination = useReactPagination(keywordHandler);
const listPagination = useReactPagination(reactHandler, { data: response => response.list });

// 合法用法脚手架：保留字段、订阅方法与 generation
reactPagination.pageCount;
reactPagination.total;
reactPagination.isLastPage;
reactPagination.fetching;
reactPagination.removing;
reactPagination.replacing;
reactPagination.status;
reactPagination.generation.invalidate();
reactPagination.onFetchSuccess(() => {}).onFetchError(() => {}).onFetchComplete(() => {});
vuePagination.onFetchSuccess(() => {});
vuePagination.generation.invalidate();
listPagination.remove({ id: 1 });
keywordPagination.send("kw");

// @ts-expect-error — send 返回 Promise<GenerationResult<PageResponse>>，不是 Promise<PageResponse>
const badReactSend: Promise<PageResponse> = reactPagination.send();

// @ts-expect-error — Vue 版 send 同样返回 GenerationResult
const badVueSend: Promise<PageResponse> = vuePagination.send();

// @ts-expect-error — send 只接收 Args，页码与页大小由 hook 管理
keywordPagination.send(1);

// @ts-expect-error — data 是分页列表，不是单条记录
const badReactData: Row = reactPagination.data;

// @ts-expect-error — Vue 版 data 是 Ref，不是原始列表
const badVueData: Row[] = vuePagination.data;

// @ts-expect-error — error 在请求成功前为 undefined
const badReactError: Error = reactPagination.error;

// @ts-expect-error — L 由 data getter 推断为 Row[]，insert 不接受字符串
listPagination.insert("row");

// @ts-expect-error — L 由 data getter 推断为 Row[]，remove 不接受字符串
listPagination.remove("row");

// @ts-expect-error — 链式结果的 send 仍是 GenerationResult，不是 PageResponse
const badChainedSend: Promise<PageResponse> = reactPagination.onFetchSuccess(() => {}).send();

// @ts-expect-error — 链式结果不再暴露 onSuccess
reactPagination.onFetchSuccess(() => {}).onSuccess;

// @ts-expect-error — 链式结果不再暴露 then
reactPagination.onFetchError(() => {}).then;

// @ts-expect-error — 链式结果不再暴露内部 __referingObj
reactPagination.onFetchComplete(() => {}).__referingObj;

// @ts-expect-error — 链式结果仍是分页结果，refresh 含 undefined
const badChainedRefresh: Promise<PageResponse> = vuePagination.onFetchSuccess(() => {}).refresh(1);

// 链式方法仍返回本包结果类型
reactPagination.onFetchSuccess(() => {}).onFetchComplete(() => {}).generation.invalidate();

// @ts-expect-error — refresh 被更新的请求取代时 resolve undefined
const badReactRefresh: Promise<PageResponse> = reactPagination.refresh(1);

// @ts-expect-error — reload 被更新的请求取代时 resolve undefined
const badReactReload: Promise<PageResponse> = reactPagination.reload();

// @ts-expect-error — Vue 版 refresh 同样含 undefined
const badVueRefresh: Promise<PageResponse> = vuePagination.refresh(1);

// @ts-expect-error — Vue 版 reload 同样含 undefined
const badVueReload: Promise<PageResponse> = vuePagination.reload();

useReactPagination(reactHandler, {
  onSuccess: (event) => {
    // @ts-expect-error — 成功事件的 data 是 PageResponse，不是单条记录
    const badEventData: Row = event.data;
  },
  onComplete: (event) => {
    // @ts-expect-error — 完成事件的 status 只有 success / error
    const badStatus: "cancelled" = event.status;
  },
});

keywordPagination.onFetchError((event) => {
  // @ts-expect-error — 预取失败事件的首个参数由 Args 限定为 string
  const badEventArgs: [number] = event.args;
});

useReactPagination(keywordHandler, {
  onFetchSuccess: (event) => {
    // @ts-expect-error — 预取成功事件的 data 是 PageResponse，不是单条记录
    const badFetchData: Row = event.data;
    // @ts-expect-error — 预取成功事件的 args 首项由 Args 限定为 string
    const badFetchArgs: [number] = event.args;
  },
  onFetchError: (event) => {
    // @ts-expect-error — 预取失败事件的 method 是 Method<ReactGenerics>，不是 string
    const badFetchMethod: string = event.method;
  },
  onFetchComplete: (event) => {
    // @ts-expect-error — 预取完成事件的 status 只有 success / error
    const badFetchStatus: "cancelled" = event.status;
    // @ts-expect-error — 预取完成事件的 data 是 PageResponse，不是单条记录
    const badFetchCompleteData: Row = event.data;
  },
});

// @ts-expect-error — onFetchSuccess 必须是回调函数
useReactPagination(reactHandler, { onFetchSuccess: "handler" });

// @ts-expect-error — onFetchError 的事件参数按上游事件形状校验
useReactPagination(reactHandler, { onFetchError: (event: string) => event });

// @ts-expect-error — onFetchSuccess 是订阅方法，返回本 hook 结果，不是 void
const badSubscriptionReturn: void = reactPagination.onFetchSuccess(() => {});

reactPagination.onFetchSuccess((event) => {
  // @ts-expect-error — 订阅回调的 data 是 PageResponse，不是单条记录
  const badSubscribedData: Row = event.data;
}).onFetchError((event) => {
  // @ts-expect-error — 订阅回调的 args 是数组，不是 string
  const badSubscribedArgs: string = event.args;
});

useVuePagination(vueHandler, {
  onFetchComplete: (event) => {
    // @ts-expect-error — Vue 版预取完成事件同样只有 success / error
    const badVueFetchStatus: "cancelled" = event.status;
  },
});

// @ts-expect-error — pagination 不接受 abortLast，需要时显式 abort() / generation.invalidate()
useReactPagination(reactHandler, { abortLast: true });

// @ts-expect-error — Vue 版同样不接受 abortLast
useVuePagination(vueHandler, { abortLast: true });

// @ts-expect-error — 回调用 hookOptions 承载，exposure 上不再有 onSuccess
reactPagination.onSuccess;

// @ts-expect-error — exposure 上不再有 onError
reactPagination.onError;

// @ts-expect-error — 不保留 upstream then / suspense
reactPagination.then;

// @ts-expect-error — 不保留 upstream __referingObj
reactPagination.__referingObj;

// @ts-expect-error — generation 是 RequestGeneration，不是 number
const badGeneration: number = reactPagination.generation;

// @ts-expect-error — useAlovaPagination 的 generation 可显式传入
useReactPagination(reactHandler, { generation: 1 });

const shared = useReactPagination(reactHandler, { generation });
shared.generation;
