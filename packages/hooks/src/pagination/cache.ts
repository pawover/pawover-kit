/**
 * Cache facade for the pagination fork.
 *
 * The upstream implementation reads alova cache internals through bundled helpers; the fork only uses
 * alova's public cache API so the request layer stays replaceable in tests.
 */
export { hitCacheBySource, invalidateCache, queryCache, setCache } from "alova";
