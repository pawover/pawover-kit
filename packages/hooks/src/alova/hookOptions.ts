import type { AlovaGenerics } from "alova";
import type { AlovaFrontMiddleware, CompleteHandler, ErrorHandler, SuccessHandler } from "alova/client";
import type { RequestGeneration } from "../generation";
import type { BeforeRequestHandler } from ".";
import { createBeforeRequestMiddleware } from "./createBeforeRequestMiddleware";

/**
 * 三个 Alova hook 共享的 handler 选项（包内部使用，不导出到入口）
 */
export interface HookOptionsBase<AG extends AlovaGenerics, Args extends any[] = any[]> {
  /** 请求前中间件处理 */
  onBeforeRequest?: BeforeRequestHandler<AG, Args> | undefined;
  /** 请求成功回调 */
  onSuccess?: SuccessHandler<AG, Args> | undefined;
  /** 请求失败回调 */
  onError?: ErrorHandler<AG, Args> | undefined;
  /** 请求完成回调 */
  onComplete?: CompleteHandler<AG, Args> | undefined;
  /** 显式共享的代次；不传时由 hook 自建独立代次 */
  generation?: RequestGeneration | undefined;
}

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
