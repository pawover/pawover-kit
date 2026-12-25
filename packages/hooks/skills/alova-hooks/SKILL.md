---
name: alova-hooks
description: >-
  Use when wiring Alova requests, pagination, or watcher-driven requests with
  @pawover/kit-hooks/alova-react (React) or @pawover/kit-hooks/alova-vue (Vue),
  sharing request generations across hooks and async tasks, or migrating from
  the removed /alova, /generation, and /generation/vue entries. The framework
  entries carry a built-in request generation: each hook is independent by
  default, and only an explicitly passed generation is shared. Pure generation
  primitives live in @pawover/kit-hooks/alova-generation, and the Vue
  useRequestGeneration helper in @pawover/kit-hooks/alova-generation/vue.
metadata:
  purpose: Integrate Alova request, pagination, and watcher hooks with built-in
    request generations through @pawover/kit-hooks; React uses /alova-react,
    Vue uses /alova-vue, the framework-agnostic primitives live in
    /alova-generation, and the Vue helper lives in /alova-generation/vue.
  type: framework
  framework: Alova
  library: "@pawover/kit-hooks"
  library_version: "0.3.0-alpha.0"
requires: []
sources:
  - src/alova/generation/index.ts
  - src/alova/generation/types.ts
  - src/alova/generation/vue.ts
  - src/alova/types.ts
  - src/alova/hookOptions.ts
  - src/alova-react/index.ts
  - src/alova-react/useAlovaRequest.ts
  - src/alova-react/useAlovaPagination.ts
  - src/alova-react/useAlovaWatcher.ts
  - src/alova-vue/index.ts
  - src/alova/pagination/createPaginationCore.ts
  - src/alova/pagination/NOTICE.md
---

# Use the Alova hooks and request generations

The Alova hooks now own the request generation. A generation is a monotonic
epoch: starting a new task invalidates the in-flight one, so a late response
never writes `data` / `loading` / `error` and never fires the callbacks. You no
longer hand-write `generation.run(async (isCurrent) => ...)` around each load.

Entries:

| Entry | Framework | Exports |
| --- | --- | --- |
| `@pawover/kit-hooks/alova-react` | React only | `useAlovaRequest`, `useAlovaPagination`, `useAlovaWatcher`, `BeforeRequestHandler` (type) |
| `@pawover/kit-hooks/alova-vue` | Vue 3 | the same three hooks and `BeforeRequestHandler` (type); **not** `useRequestGeneration` |
| `@pawover/kit-hooks/alova-generation` | none | `createRequestGeneration` and the `Generation*` / `RequestGeneration` / `TrackContext` types; does not import `vue` |
| `@pawover/kit-hooks/alova-generation/vue` | Vue 3 | `useRequestGeneration` |

With the aggregate package use `@pawover/kit/hooks/alova-react`,
`@pawover/kit/hooks/alova-vue`, `@pawover/kit/hooks/alova-generation`, and
`@pawover/kit/hooks/alova-generation/vue`. Do not import from
`@pawover/kit-hooks` or `@pawover/kit/hooks`; the package root is empty.

The React entry imports `react`; the Vue framework and helper entries import
`vue`; `alova-generation` imports neither. All request hooks need `alova`
(`^3.5.5`). Svelte and Solid are not supported by these entries in this
version; use `generation.track` from `alova-generation` plus your own state.

The old entries `@pawover/kit-hooks/alova`, `@pawover/kit-hooks/generation`,
and `@pawover/kit-hooks/generation/vue` are removed with no aliases. Migrate
`/alova` to `/alova-react`, `/generation` to `/alova-generation`, and
`/generation/vue` to `/alova-generation/vue`; on the aggregate package the
old `/hooks/alova`, `/hooks/generation`, and `/hooks/generation/vue` paths are
gone in the same way, replaced by `/hooks/alova-react`,
`/hooks/alova-generation`, and `/hooks/alova-generation/vue`.

## Setup

```tsx
import { createAlova } from "alova";
import adapterFetch from "alova/fetch";
import ReactHook from "alova/react";
import { useAlovaRequest } from "@pawover/kit-hooks/alova-react";

const alova = createAlova({
  baseURL: "https://api.example.com",
  requestAdapter: adapterFetch(),
  statesHook: ReactHook,
});

function UserProfile({ userId }: { userId: string }) {
  const { loading, data, error, send } = useAlovaRequest(
    () => alova.Get(`/users/${userId}`),
    {
      immediate: false,
      onSuccess: ({ data }) => console.log("success", data),
      onError: (err) => console.error("error", err),
      onComplete: () => console.log("complete"),
    },
  );

  if (loading) return <div>Loading…</div>;
  if (error) return <div>Failed</div>;
  return <pre>{JSON.stringify(data)}</pre>;
}
```

Under Vue, import from `@pawover/kit-hooks/alova-vue` and pass `VueHook` to
`createAlova`. `data` / `error` are `ShallowRef`s and `loading` is a `Ref`, so
read them with `.value` in script and without `.value` in the template. To share
a generation, take `useRequestGeneration` from
`@pawover/kit-hooks/alova-generation/vue`; `alova-vue` does not export it.

The hooks keep the Alova instance's `statesHook` for request execution, but the
public state shape is now this package's own: `data` / `loading` / `error` are
maintained by the hook, and `send()` returns a generation result instead of the
raw response.

## Default: every hook is independent

Omitting `generation` makes the hook create its own generation. Two hooks in the
same component, in a parent and a child, or in two components never invalidate
each other. Nesting does not inherit a parent generation.

```tsx
const a = useAlovaRequest(api.A);
const b = useAlovaRequest(api.B);
// a.send() and b.send() are independent; a late A never cancels B.
```

Default lifecycle: on unmount / scope dispose the hook calls `invalidate()`, not
`dispose()`, so late responses stop writing state but the generation stays
usable across StrictMode double mounts and re-renders (React) or effect scope
re-registration (Vue).

## Explicit sharing

Pass the same `generation` object to share one epoch. The late request from
either side becomes stale.

```ts
// Vue: the creator owns the lifecycle.
import { useRequestGeneration } from "@pawover/kit-hooks/alova-generation/vue";

const generation = useRequestGeneration();

const a = useAlovaRequest(api.A, { generation });
const b = useAlovaRequest(api.B, { generation });
// a.send() and b.send() now invalidate each other.
```

```tsx
// React: no dedicated adapter hook; create and own it.
const [generation] = useState(createRequestGeneration);
useEffect(() => () => generation.invalidate(), [generation]);

const a = useAlovaRequest(api.A, { generation });
const b = useAlovaRequest(api.B, { generation });
```

When you pass `generation`, the hook does not register cleanup and never
disposes it. The creator must call `invalidate()` (reusable) or `dispose()`
(terminal) in its own scope. `useRequestGeneration()` creates a generation and
calls `invalidate()` on `onScopeDispose`; outside an active scope it still
returns a usable generation but registers no cleanup.

Every hook exposes the `generation` it uses, so you can hand it to another hook
or to `track`:

```ts
const { generation } = useAlovaRequest(api.LIST);
const { send } = useAlovaPagination(listHandler, { generation });
```

## Options timing and callback stability

The two frameworks read options differently:

- React: the runtime keeps `hookOptions` in `useLatest`, so callbacks and
  options may be replaced on every render and the latest one is used.
- Vue: `hookOptions` is read once at setup. Pass stable callback references; for
  values that change per render, read the reactive source inside the callback
  instead of replacing the callback. Pagination options are captured at setup
  the same way.

The two request runtimes are intentionally not merged into one shared send /
callback kernel: state shape (`value` vs `Ref`), cleanup (`useEffect` cleanup vs
`onScopeDispose`), and trigger source (`useEffect` vs `onMounted` / `watch`) all
differ. What is shared is the generation runner and its race decision, so there
is no second race implementation. This is an accepted trade-off, not an
omission.

## `track` and `ctx`: share the epoch with any async task

`generation.track(async (ctx) => ...)` joins the generation. Use it for work
that is not a single `send()`: several requests plus business writes that must
all be abandoned together.

```ts
const result = await generation.track(async (ctx) => {
  const [regions, countries] = await Promise.all([
    api.REGIONS().send(),
    api.COUNTRIES().send(),
  ]);

  if (!ctx.isCurrent()) return;

  ctx.set(regionsRef, regions.data);   // Vue ref
  ctx.set(setCountries, countries.data); // React setter
  ctx.commit(() => { hasLoaded.value = true; });
});

if (result.stale) {
  // superseded by a newer send; skip the write
}
```

- `track` returns `Promise<GenerationResult<T>>`: `{ stale: false, value }` on a
  current success, `{ stale: true }` when a later track/send replaced it. A task
  error rejects with the original error object (even when stale).
- `ctx.isCurrent()` is bound to this task's epoch.
- `ctx.set` writes a `.value` container (Vue ref) or calls a state setter
  (React, including a function updater). It is a silent no-op when stale.
  `computed` and `reactive` objects are not supported.
- `ctx.commit(fn)` runs `fn` only while current and returns whether it ran;
  exceptions from `fn` propagate.
- `ctx.set` / `ctx.commit` are write gates, not transactions: a write that lands
  while current stays written even if the epoch is invalidated right after.

`run` is the lower-level form that only hands you `isCurrent`; `track` is the
main API. Do not call the same generation's hook `send` or pagination `send`
inside `track`: it starts a new epoch and invalidates the running task. Call
`Method.send()` or your own API directly inside `track`.

## `send()` and late arrivals

`send()` returns `Promise<GenerationResult<Responded>>`:

```ts
const result = await send();
if (!result.stale) {
  // use(result.value) only for the current epoch
}
```

- A current success resolves `{ stale: false, value: response }`; a superseded
  success resolves `{ stale: true }`.
- A late failure rejects with the original error object; `data` / `loading` /
  `error` are not touched, and the three callbacks do not run.
- `onSuccess` / `onError` / `onComplete` live only in `hookOptions`. They are not
  on the returned object (neither runtime nor types). `onComplete` fires once for
  the current epoch.
- `onBeforeRequest` is a hook option, composed into `middleware` internally. The
  middleware helper is not exported; pass `onBeforeRequest` (and `middleware`
  when you already have one) in `hookOptions`.
- `immediate` defaults: request `true`, pagination `true`, watcher `false`.

## Cancellation

`abortLast` is not supported and is removed from the public watcher and
pagination option types (`abortLast?: never`). Passing it through a JS call is
ignored at runtime; it never triggers an automatic abort. To cancel, call
`abort()` explicitly, or invalidate the generation; invalidating stops state
writes but does not cancel the network request.

## Pagination (forked, generation-aware)

`useAlovaPagination` does not wrap upstream `usePagination`; it forks the
upstream 3.5.5 implementation so `send`, `update`, `refresh`, fetches, and the
advanced methods all run through this hook's generation.

Retained capabilities: `page`, `pageSize`, `total`, `data`, `pageCount`,
`isLastPage`, `send`, `update`, `refresh`, `reload`, `insert`, `remove`,
`replace`, `status`, `removing`, `replacing`, `fetching`, `onFetch*` callbacks,
and the `append` / `actions` / `preload*` / `middleware` / `debounce` options.

Not retained: upstream's internal state-cache sharing, `__referingObj`,
`then` / suspense, and `managedStates`. Use the exposed fields and
`Method.send()` / the cache APIs instead.

```tsx
const { page, data, total, update, send, generation } = useAlovaPagination(
  (pageNumber, pageSize) =>
    alova.Get("/users", { params: { page: pageNumber, pageSize } }),
  { initialPage: 1, initialPageSize: 20 },
);

<button onClick={() => update({ page: page + 1 })}>Next ({total})</button>
```

Explicit sharing works the same as request/watcher hooks: pass one `generation`
to a pagination hook and a request hook and they invalidate each other.

Same-batch updates to `page` and `pageSize` (including
`update({ page, pageSize })`) are coalesced into one request when the debounce
delay is omitted or `<= 0`: the send is deferred to a microtask after the
current synchronous batch, so the request carries the final values (Vue matches
React). A single positive `debounce: N` also yields one request in any order.
Mixed delay arrays such as `debounce: [0, 1]` are not coalesced: changing
`pageSize` then `page` sends once, but the reverse order (page then pageSize)
still sends twice (microtask send plus timer send). Use a single positive
`debounce: N` when order-independent single sends are required. Only
watch-triggered `delay <= 0` scheduling is coalesced; explicit `send`,
`refresh`, and `reload` calls are not merged.

## Migrating from hand-written generations

1. Delete the manual `generation.run(...)` / `isCurrent` wrappers; the hook
   already gates state and callbacks.
2. Read `send()` as `{ stale, value }` instead of the raw response.
3. Move `onSuccess` / `onError` / `onComplete` into `hookOptions`; they are no
   longer attached to the exposure.
4. Use `generation.track(async (ctx) => ...)` for multi-step async work instead
   of wrapping each request.
5. Fixed `data` / `loading` / `error` are hook-owned; do not expect upstream
   `managedStates` passthrough.
6. `/alova-react` is React-only. Vue imports `/alova-vue` and, for
   `useRequestGeneration`, `/alova-generation/vue`. Svelte / Solid are not
   supported by these entries. The old `/alova`, `/generation`, and
   `/generation/vue` paths no longer exist.
7. Drop `abortLast` from watcher / pagination options; call `abort()` when you
   need to cancel. On Vue, pass stable callback references (options are read at
   setup) and read reactive values inside the callback.

Breaking changes: `send()` returns `GenerationResult`; the three callbacks are
not on the exposure; `invalidate()` is reusable and `dispose()` is the terminal
state; pagination is a fork without the internal cache sharing; `abortLast` is
removed from the watcher / pagination public types and no longer aborts at
runtime.

## Coverage boundary

Covered: independent per-hook generations, explicit sharing of one generation
across hooks / components / tasks, `track` with `ctx.set` / `ctx.commit`,
supersede-on-newer, late responses skipping state and callbacks, and silent
skips for stale writes.

Not covered: automatic component-level or global sharing, cross-application
sharing, business error classification, notification / prompt strategy, version
snapshots, SSR auto-requests, Vue 2 / Nuxt, `abortLast`-style automatic network
cancellation, and forced network cancellation (only the generation is
invalidated; nothing aborts the request unless you call `abort()` yourself).

## Upgrading the pagination fork

The fork is pinned to Alova `3.5.5` (MIT). Before bumping the `alova` peer:

1. Diff the upstream `usePagination` and the snapshot-methods manager against
   the pinned version.
2. Port the relevant changes into `src/alova/pagination/`, keeping the generation
   hooks and the adapter-injected state primitives.
3. Update each fork file header and `src/alova/pagination/NOTICE.md` with the
   new version, integrity, and change summary; keep the MIT text with the
   original copyright line.

## Common mistakes

### Importing from the package root

```ts no-check
import { useAlovaRequest } from "@pawover/kit-hooks";
import { useAlovaRequest } from "@pawover/kit/hooks";
```

Use `@pawover/kit-hooks/alova-react` or `@pawover/kit/hooks/alova-react`.

### Using `/alova-react` in Vue or expecting Svelte / Solid support

`/alova-react` is React-only. Vue uses `/alova-vue` (and
`/alova-generation/vue` for `useRequestGeneration`). Svelte and Solid have no
adapter in this version.

### Assuming hooks share a generation by default

They do not. Two hooks only invalidate each other when you pass the same
`generation`, and nesting does not inherit it.

### Calling the same hook's `send` inside `track`

It starts a new epoch and invalidates the running `track`. Call `Method.send()`
inside `track`.

### Treating `ctx.set` / `ctx.commit` as a transaction

They only decide whether a write runs while current; a later invalidation does
not roll back writes already made.

### Passing `abortLast` to a watcher or pagination hook

It is not supported and is typed `never`. The runtime ignores a JS-bypassed
value; call `abort()` or `generation.invalidate()` instead.

### Replacing Vue callbacks on every render

Vue reads `hookOptions` once at setup, including pagination options. Pass stable
references and read reactive values inside the callback.

### Importing `createBeforeRequestMiddleware` from the entry

The middleware helper is internal and not exported. Pass `onBeforeRequest` in
`hookOptions`; it is composed before any `middleware` you also pass.

### Expecting `send()` to resolve the raw response or callbacks on the exposure

`send()` resolves `GenerationResult`; callbacks are read from `hookOptions` only.

### Expecting pagination internals

Use `page`, `pageSize`, `total`, `data`, `pageCount`, `isLastPage`, `update`,
`send`, `refresh`, `insert`, `remove`, `replace`, `reload`, `status`,
`removing`, `replacing`, `fetching`, `onFetch*`. There is no `onPageChange`,
`then`, suspense, or shared internal state cache.

### Forgetting the peers

Install `alova` plus the framework package the entry imports: `react` for
`/alova-react`, `vue` for `/alova-vue` and `/alova-generation/vue`. Installing
`@pawover/kit-hooks` alone is not enough. `/alova-generation` needs neither
`react` nor `vue`.

## Completion

- The import uses `/alova-react` (React), `/alova-vue` (Vue),
  `/alova-generation` (framework-agnostic), or `/alova-generation/vue`
  (`useRequestGeneration`), never the package root.
- `alova` and the matching framework package are installed.
- `send()` results are read as `{ stale, value }`; callbacks live in
  `hookOptions`.
- Shared generations are passed explicitly and their lifecycle is owned by the
  creator.
- `track` is used for multi-request async work, and it does not call the same
  generation's `send`.
- No `abortLast` is passed; cancellation uses `abort()` / `invalidate()`.
- Vue callback references are stable; dynamic values are read inside them.
