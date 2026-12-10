---
"@pawover/kit-hooks": minor
---

Alova hooks 的目录与公共入口重组：共享实现收进 `src/alova`，React / Vue 分别落到 `alova-react` / `alova-vue`，代次原语拆为 `alova-generation` 与 `alova-generation/vue` 两个入口。

### Breaking Changes

- 删除公共入口 `/alova`、`/generation`、`/generation/vue` 及根包 `@pawover/kit` 对应路径，不保留兼容别名。迁移：`/alova` → `/alova-react`，`/generation` → `/alova-generation`，`/generation/vue` → `/alova-generation/vue`。
- `alova-vue` 不再导出 `useRequestGeneration`；Vue 请求代次 helper 只从 `alova-generation/vue` 导出。
- `entry/hooks-metadata.json` 的键由 `{alova, alovaVue, generation, generationVue, react}` 改为 `{alovaReact, alovaVue, alovaGeneration, alovaGenerationVue, react}`。

### New Entries

- `@pawover/kit-hooks/alova-react`（根包 `@pawover/kit/hooks/alova-react`）：React 三个 Alova hooks 与 `BeforeRequestHandler`。
- `@pawover/kit-hooks/alova-generation`（根包 `@pawover/kit/hooks/alova-generation`）：`createRequestGeneration` 与 `Generation*` / `RequestGeneration` 类型，不依赖 `vue`。
- `@pawover/kit-hooks/alova-generation/vue`（根包 `@pawover/kit/hooks/alova-generation/vue`）：`useRequestGeneration`，依赖 `vue`。
- `alova-vue` 路径不变，仍导出三个 hook 与 `BeforeRequestHandler`。

### Fixes

- `useAlovaPagination` 的 `onFetchSuccess` / `onFetchError` / `onFetchComplete` 链式返回类型修正为分页结果本身，不再泄漏上游 `send` / `onSuccess` / `then` 等成员。
- `refresh` / `reload` 返回类型放宽为 `Promise<Responded | undefined>`，与代次被取代时 resolve `undefined` 的运行时一致。
