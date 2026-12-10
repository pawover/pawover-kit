/**
 * 分页 fork 使用的缓存门面
 *
 * 上游通过打包内部 helper 读取缓存；fork 只使用 alova 公开缓存 API，便于在测试中替换请求层。
 */
export { hitCacheBySource, invalidateCache, queryCache, setCache } from "alova";
