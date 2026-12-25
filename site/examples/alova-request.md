# Alova 请求实战

Alova Hooks 内置请求代次：默认每个 hook 独立，显式传同一个 `generation` 才共享；`send()` 返回 `{ stale, value }`，晚到响应不写 `data` / `loading` / `error`、不触发回调。`onBeforeRequest` / `onSuccess` / `onError` / `onComplete` 只从 `hookOptions` 读取。React 用 `@pawover/kit/hooks/alova-react`，Vue 3 用 `@pawover/kit/hooks/alova-vue`，纯代次原语用 `@pawover/kit/hooks/alova-generation`。

## 基础请求

```tsx
import { useAlovaRequest } from "@pawover/kit/hooks/alova-react";
import { createAlova } from "alova";

const alova = createAlova({ baseURL: "https://api.example.com" });

function UserProfile({ userId }: { userId: string }) {
  const { loading, data, error, send } = useAlovaRequest(
    () => alova.Get(`/users/${userId}`),
    {
      immediate: false,
      onBeforeRequest: () => console.log("请求前"),
      onSuccess: (message) => console.log("成功:", message.data),
      onError: (err) => console.error("失败:", err),
      onComplete: () => console.log("完成（无论成败）"),
    },
  );

  if (loading) return <div>加载中…</div>;
  if (error) return <div>加载失败</div>;
  return <button onClick={() => send()}>刷新</button>;
}
```

`send()` 返回 `Promise<GenerationResult<Responded>>`：当前代成功为 `{ stale: false, value }`，被更新请求取代为 `{ stale: true }`；晚到失败按原错误对象 reject。`onSuccess` / `onError` / `onComplete` 不在返回对象上。

## 显式共享代次

```tsx
import { createRequestGeneration } from "@pawover/kit/hooks/alova-generation";

const [generation] = useState(createRequestGeneration);
useEffect(() => () => generation.invalidate(), [generation]);

const a = useAlovaRequest(api.A, { generation });
const b = useAlovaRequest(api.B, { generation });
// a.send() 与 b.send() 互相作废
```

不传 `generation` 时两个 hook 各自独立；子组件不会继承父组件的代次。显式共享时由创建者管理生命周期（`invalidate` / `dispose`）。

## 任意 async 任务

```ts
const result = await generation.track(async (ctx) => {
  const [regions, countries] = await Promise.all([
    api.REGIONS().send(),
    api.COUNTRIES().send(),
  ]);

  if (!ctx.isCurrent()) return;

  ctx.set(regionsRef, regions.data);      // Vue ref
  ctx.set(setCountries, countries.data);  // React setter
  ctx.commit(() => { hasLoaded = true; });
});

if (result.stale) return;
```

`track` 内多个请求属于同一代、互不作废；`ctx.set` / `ctx.commit` 是写入门控，不是事务。不要在 `track` 内调用同一 generation 的 hook `send`，否则会开新代作废当前任务。

## 请求前注入（token）

`onBeforeRequest` 是 hook 选项，包内会把它组合到既有 `middleware` 之前；helper 不对外导出：

```tsx
import { useAlovaRequest } from "@pawover/kit/hooks/alova-react";

function ProtectedData() {
  const { data } = useAlovaRequest(
    () => alova.Get("/me"),
    {
      onBeforeRequest: (context) => {
        context.config.headers = { Authorization: `Bearer ${getToken()}` };
      },
    },
  );
}
```

## 分页

`useAlovaPagination` 改为 fork 上游分页实现并接入代次，`methodHandler` 接收 `(page, pageSize)` 与附加参数，用 `update({ page })` 翻页：

```tsx
import { useAlovaPagination } from "@pawover/kit/hooks/alova-react";

function UserList() {
  const { page, data, total, update } = useAlovaPagination(
    (pageNumber, pageSize) => alova.Get("/users", { params: { page: pageNumber, pageSize } }),
    { initialPage: 1, initialPageSize: 20 },
  );

  return (
    <div>
      <ul>{data?.list.map((user) => <li key={user.id}>{user.name}</li>)}</ul>
      <button onClick={() => update({ page: page + 1 })}>下一页（共 {total} 条）</button>
    </div>
  );
}
```

保留 `append` / `reload` / `insert` / `remove` / `replace` / `actions` / `status` / `removing` / `replacing` / `fetching` / `onFetch*` / `preload*` / `middleware` / `debounce`；不保留内部 stateCache 共享、`__referingObj`、`then` / suspense。

同批修改 `page` 与 `pageSize`（或 `update({ page, pageSize })`）时，`debounce` 缺省为 0 也会合并为一次请求并取最终值。`debounce` 数组混合延迟（如 `[0, 1]`）反序仍双发（先 `page` 后 `pageSize`）；需要任意赋值顺序都可靠单发时请用单值正数 `debounce: N`（如 `debounce: 16`）。

## 状态监听请求

`useAlovaWatcher` 监听状态变化自动发送（**不默认** `immediate`）：

```tsx
import { useAlovaWatcher } from "@pawover/kit/hooks/alova-react";

function Search() {
  const [keyword, setKeyword] = useState("");
  const { data, loading } = useAlovaWatcher(
    () => alova.Get("/search", { params: { q: keyword } }),
    [keyword], // 监听 keyword 变化
    { immediate: true },
  );
}
```

> [!NOTE]
> 三个 Hooks 的选项类型继承 alova 官方对应 config，并加入 `generation` 与四个回调；`HookOptions` 为内部类型，自定义选项对象在 TS 下会得到完整推导。
