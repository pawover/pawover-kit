import type { AlovaGenerics, Method } from "alova";
import type { RequestGeneration } from "../../../packages/hooks/src/generation";
import { useAlovaPagination as useReactPagination } from "../../../packages/hooks/src/alova/useAlovaPagination";
import { useAlovaPagination as useVuePagination } from "../../../packages/hooks/src/alova-vue/useAlovaPagination";

interface Row {
  id: number;
}

type TestGenerics = AlovaGenerics<Row, Row>;

declare const pageHandler: (page: number, pageSize: number) => Method<TestGenerics>;
declare const generation: RequestGeneration;

const reactPagination = useReactPagination(pageHandler);
const vuePagination = useVuePagination(pageHandler);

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

// @ts-expect-error — pagination send 返回 Promise<GenerationResult<Row>>
const badReactSend: Promise<Row> = reactPagination.send();

// @ts-expect-error — pagination send 返回 Promise<GenerationResult<Row>>
const badVueSend: Promise<Row> = vuePagination.send();

// @ts-expect-error — pagination 不接受 abortLast，需要时显式 abort() / generation.invalidate()
useReactPagination(pageHandler, { abortLast: true });

// @ts-expect-error — Vue 版同样不接受 abortLast
useVuePagination(pageHandler, { abortLast: true });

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
useReactPagination(pageHandler, { generation: 1 });

const shared = useReactPagination(pageHandler, { generation });
shared.generation;
