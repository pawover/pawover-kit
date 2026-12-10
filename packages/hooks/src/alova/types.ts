import type { AlovaGenerics } from "alova";
import type { AlovaFrontMiddlewareContext } from "alova/client";

/**
 * 请求发出前的回调。
 *
 * 在请求真正发出前调用；可用于修改请求或记录状态。
 *
 * @param context 即将发出的请求上下文
 * @returns 无返回值；返回值会被忽略，请求继续发送
 * @example
 * ```ts
 * import type { BeforeRequestHandler } from "@pawover/kit/hooks/alova-react";
 *
 * const onBeforeRequest: BeforeRequestHandler = (context) => {
 *   console.log(context.method.url, context.args);
 * };
 * ```
 */
export type BeforeRequestHandler<AG extends AlovaGenerics, Args extends any[] = any[]> = (context: AlovaFrontMiddlewareContext<AG, Args>) => void;
