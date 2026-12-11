import type { AlovaGenerics } from "alova";
import type { AlovaFrontMiddleware, CompleteHandler, ErrorHandler, SuccessHandler } from "alova/client";
import type { RequestGeneration } from "./generation";
import type { BeforeRequestHandler } from "./types";
import { createBeforeRequestMiddleware } from "./createBeforeRequestMiddleware";

/**
 * 三个 Alova hook 共用的请求回调与请求序列选项。
 *
 * 这些字段会出现在 hook 的 `hookOptions` 参数里；不传 `generation` 时每个 hook 各自管理请求序列。
 */
export interface HookOptionsBase<AG extends AlovaGenerics, Args extends any[] = any[]> {
  /** 请求发出前调用；可修改即将发送的请求或记录状态 */
  onBeforeRequest?: BeforeRequestHandler<AG, Args> | undefined;
  /** 请求成功且未被更新请求取代时调用；参数含 `data`、`method`、`args` 与是否来自缓存 */
  onSuccess?: SuccessHandler<AG, Args> | undefined;
  /** 请求失败且未被更新请求取代时调用；参数含 `error`、`method` 与 `args` */
  onError?: ErrorHandler<AG, Args> | undefined;
  /** 请求结束（无论成功或失败）且未被更新请求取代时调用；参数含 `status`、`data` 或 `error` */
  onComplete?: CompleteHandler<AG, Args> | undefined;
  /** 与其他 hook 共享的请求序列；不传时由 hook 自建 */
  generation?: RequestGeneration | undefined;
}

/** 三个 Alova hook 的请求选项，额外接收 `middleware` */
export type ComposableOptions<AG extends AlovaGenerics, Args extends any[]> = HookOptionsBase<AG, Args> & {
  middleware?: AlovaFrontMiddleware<AG, Args> | undefined;
};

/**
 * 将 onBeforeRequest 组合进 options.middleware（就地修改，须在调用 alova hook 之前执行）
 */
export function composeBeforeRequestMiddleware<AG extends AlovaGenerics = AlovaGenerics, Args extends any[] = any[]> (
  options: ComposableOptions<AG, Args>,
): void {
  if (options.onBeforeRequest) {
    options.middleware = createBeforeRequestMiddleware(options.middleware, options.onBeforeRequest);
  }
}
