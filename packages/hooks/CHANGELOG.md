# @pawover/kit-hooks

## 0.2.0-alpha.7

### Patch Changes

- Updated dependencies [c467a36]
  - @pawover/kit-utils@1.3.0-alpha.4

## 0.2.0-alpha.6

### Minor Changes

- 5971830: `useAlovaPagination`（`/hooks/alova-vue` 与 `/hooks/alova-react`）对同一同步批内的分页调度做合并：`debounce` 缺省或解析为 `<= 0` 时，不再在 watch 回调内同步发请求，而是挂起一个微任务，批内后续触发复用同一次登记，微任务执行时只发一次并读取最终的 `page` / `pageSize`。dispose 时清理挂起微任务，不再发送。

  - 修复：Vue 入口同批执行 `pageSize.value = N; page.value = M`（或 `update({ page, pageSize })`）时，首条请求携带「新 pageSize + 旧 page」中间态并双发两次；现在只发一次且参数为最终值，与 React 批处理结果一致。
  - 边界：合并仅覆盖同一同步批内 `delay <= 0` 的多次触发。`debounce` 数组混合延迟（如 `[0, 1]`）不合并——先改 `pageSize` 后改 `page` 只发一次，反序（先 `page` 后 `pageSize`）仍会先由微任务发一次、再由 timer 发一次；需要任意顺序可靠单发请用单值正数 `debounce: N`。
  - 不变：公开类型与 API（`types.ts`、两入口 `UseAlovaPaginationResult`）、`send` / `refresh` / `reload` / 预取 / 代次语义、`debounce > 0` 的 timer 合并与数组索引映射、`generation.invalidate()` 不取消网络请求。
  - 迁移：调用方无需改代码；缺省或 `delay <= 0` 的请求由「同步启动」变为「当前同步批结束后（微任务）启动」。若测试在赋值后立刻断言请求次数，需先等一个微任务（`await Promise.resolve()` / `flushMicrotasks()`）。

## 0.2.0-alpha.5

### Patch Changes

- Updated dependencies [07e1c1c]
  - @pawover/kit-types@0.3.0-alpha.2
  - @pawover/kit-utils@1.3.0-alpha.3

## 0.2.0-alpha.4

### Patch Changes

- Updated dependencies [ce3c06f]
  - @pawover/kit-utils@1.3.0-alpha.2

## 0.2.0-alpha.3

### Patch Changes

- Updated dependencies [fb6a08b]
  - @pawover/kit-types@0.3.0-alpha.1
  - @pawover/kit-utils@1.3.0-alpha.1

## 0.2.0-alpha.2

### Patch Changes

- Updated dependencies [c512d2a]
- Updated dependencies [c512d2a]
  - @pawover/kit-types@0.3.0-alpha.0
  - @pawover/kit-utils@1.3.0-alpha.0

## 0.2.0-alpha.1

### Minor Changes

- aa435b8: Alova hooks 的目录与公共入口重组：共享实现收进 `src/alova`，React / Vue 分别落到 `alova-react` / `alova-vue`，代次原语拆为 `alova-generation` 与 `alova-generation/vue` 两个入口。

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

## 0.2.0-alpha.0

### Minor Changes

- fc3deba: Alova hooks 内置请求代次，Vue 版新增 `/alova-vue` 入口，代次原语新增 `/generation` 与 `/generation/vue` 入口。

  ### Breaking Changes
  - `send()` 返回 `Promise<GenerationResult<Responded>>`（`{ stale, value }`），不再是原始响应。
  - `onSuccess` / `onError` / `onComplete` 不再出现在返回对象上（运行时与类型），只从 `hookOptions` 读取。
  - `data` / `loading` / `error` 由 hook 自有维护，不再透传上游 `managedStates`。
  - `invalidate()` 改为可复用（作废后下一次 `send` / `track` 重新开代），终态由新增的 `dispose()` 承担。
  - `/alova` 收紧为 React 专用；Vue 改用 `/alova-vue`；本次不为 Svelte / Solid 提供适配。
  - `useAlovaPagination` 改为 fork 上游分页实现并接入代次：保留分页公开能力，不保留内部 stateCache 共享、`__referingObj`、`then` / suspense。
  - watcher 与 pagination 的公开选项类型移除 `abortLast`（`abortLast?: never`），运行时不再接受自动 abort；取消请显式调用 `abort()` 或 `generation.invalidate()`（后者只作废状态，不取消网络请求）。

  ### New Capabilities
  - 每个 hook 默认自建独立代次，同组件多个 hook 互不作废；显式传入同一个 `generation` 才跨 hook / 跨组件共享，嵌套不继承。
  - 晚到响应不写 `data` / `loading` / `error`、不触发三回调；晚到失败按原错误对象 reject。
  - `createRequestGeneration()` 提供 `run` / `track` / `invalidate` / `dispose` / `isCurrent`；`generation.track(async (ctx) => ...)` 让任意 async 任务加入同一代次。
  - `ctx.set` / `ctx.commit` 提供受控写入（写入门控，非事务）；`ctx.isCurrent` 绑定本次任务。
  - Vue 版新增三个 Alova hooks 与 `useRequestGeneration`；hook 返回 `generation` 字段便于显式共享。
  - pagination 保留 `page` / `pageSize` / `total` / `data` / `pageCount` / `isLastPage` / `update` / `refresh` / `append` / `reload` / `insert` / `remove` / `replace` / `actions` / `status` / `removing` / `replacing` / `fetching` / `onFetch*` / `preload*` / `middleware` / `debounce`。

  ### Coverage Boundary

  覆盖显式代次共享与单 hook 操作；不覆盖自动组件级 / 全局共享、跨应用共享、业务失败分类、提示策略与版本快照、SSR 自动请求、Vue 2 / Nuxt、`abortLast` 式自动网络取消与网络强制取消。

  Vue 的 hook 选项（含 pagination）在 setup 期读取一次：回调应传稳定引用，随渲染变化的数据请在回调内读取响应式源；React 经 `useLatest` 支持跨渲染更新选项。

## 0.1.1-alpha.3

### Patch Changes

- Updated dependencies [08ed137]
- Updated dependencies [08ed137]
- Updated dependencies [4ff4bd1]
  - @pawover/kit-utils@1.2.0-alpha.3

## 0.1.1-alpha.2

### Patch Changes

- Updated dependencies [3c8581f]
  - @pawover/kit-utils@1.2.0-alpha.2

## 0.1.1-alpha.1

### Patch Changes

- Updated dependencies [069e4b9]
  - @pawover/kit-utils@1.1.1-alpha.1

## 0.1.1-alpha.0

### Patch Changes

- Updated dependencies [2ef9715]
  - @pawover/kit-utils@1.1.1-alpha.0

## 0.1.0-alpha.1

### Patch Changes

- Updated dependencies [d442165]
  - @pawover/kit-utils@1.1.0-alpha.1

## 0.1.0-alpha.0

### Minor Changes

- 06aff01: 新增随 npm 包发布的 TanStack Intent Agent Skills：每个发布包在包内提供 `skills/<name>/SKILL.md`（types / utils / eslint-preset 含 references），提供类型、工具类、React 与 Alova Hooks、ESLint flat config 预设和 Zod schema 的使用指引；各包 `files` 与 `tanstack-intent` keyword 已同步，skill 会随对应包版本一起发布。根包（`@pawover/kit`）不在 workspace 包列表中，仍由发布脚本在子包发版后同步递增。

### Patch Changes

- Updated dependencies [06aff01]
  - @pawover/kit-types@0.2.0-alpha.0
  - @pawover/kit-utils@1.1.0-alpha.0

## 0.0.9-alpha.1

### Patch Changes

- Updated dependencies [6f485dc]
  - @pawover/kit-types@0.1.0-alpha.0
  - @pawover/kit-utils@1.0.1-alpha.1

## 0.0.9-alpha.0

### Patch Changes

- Updated dependencies [a8bac64]
  - @pawover/kit-utils@1.0.1-alpha.0

## 0.0.8-alpha.0

### Patch Changes

- Updated dependencies [fa67d73]
- Updated dependencies [21302d3]
  - @pawover/kit-utils@1.0.0-alpha.0

## 0.0.7-alpha.0

### Patch Changes

- d408123: main 发布后自动回推版本基线到 feature
- Updated dependencies [d408123]
  - @pawover/kit-types@0.0.4-alpha.0
  - @pawover/kit-utils@0.1.6-alpha.0

## 0.0.6-alpha.1

### Patch Changes

- a8f0805: fix: exports 移除指向未打包 src 的 development 条件与失效的 ./metadata.json 导出，修复 vite/vitest 消费者解析失败
- Updated dependencies [a8f0805]
- Updated dependencies [a8f0805]
  - @pawover/kit-types@0.0.3-alpha.1
  - @pawover/kit-utils@0.1.5-alpha.1

## 0.0.6-alpha.0

### Patch Changes

- d408123: 第三轮发布流程测试
- Updated dependencies [d408123]
  - @pawover/kit-types@0.0.3-alpha.0
  - @pawover/kit-utils@0.1.5-alpha.0

## 0.0.5-alpha.0

### Patch Changes

- 55bf39a: 最终演练（第二轮）：五子包全链路发布测试
- Updated dependencies [55bf39a]
  - @pawover/kit-types@0.0.2-alpha.0
  - @pawover/kit-utils@0.1.4-alpha.0

## 0.0.4-alpha.0

### Patch Changes

- 37d3c03: 最终演练：五子包全链路发布测试
- Updated dependencies [37d3c03]
  - @pawover/kit-types@0.0.1-alpha.0
  - @pawover/kit-utils@0.1.3-alpha.0

## 0.0.3

### Patch Changes

- d59964a: 演练 changeset：dispatch 完整闭环验证
- Updated dependencies [d59964a]
  - @pawover/kit-utils@0.1.2

## 0.0.2-alpha.3

### Patch Changes

- 67ccb15: 演练 changeset：workflow_dispatch 发布触发测试
- Updated dependencies [67ccb15]
  - @pawover/kit-utils@0.1.1-alpha.3

## 0.0.2-alpha.2

### Patch Changes

- 67ccb15: 演练 changeset：二次闭环 + PR closed 触发测试
- Updated dependencies [67ccb15]
  - @pawover/kit-utils@0.1.1-alpha.2

## 0.0.2-alpha.1

### Patch Changes

- 67ccb15: 演练 changeset：alpha 全链路测试
- Updated dependencies [67ccb15]
  - @pawover/kit-utils@0.1.1-alpha.1

## 0.0.2-alpha.0

### Patch Changes

- 31631a2: chore: 双通道发布模型端到端演练（验证 alpha 发布 → 发布合并 → latest 全链）
- Updated dependencies [31631a2]
  - @pawover/kit-utils@0.1.1-alpha.0

## 0.0.1

### Patch Changes

- 05e9960: refactor(hooks): 抽取 Alova 三 hook 共享的 options 基类型与 middleware 组合/onX 挂载 helper（内部重构，行为不变）
- 05e9960: fix(hooks): useResponsive 实例 token 覆盖不再改写模块级默认表，改为按 token 签名共享计算结果（单 resize 监听器，token 相同的实例共享一次计算）
- Updated dependencies [05e9960]
  - @pawover/kit-utils@0.1.0

## 0.0.1-alpha.0

### Patch Changes

- refactor(hooks): 抽取 Alova 三 hook 共享的 options 基类型与 middleware 组合/onX 挂载 helper（内部重构，行为不变）
- fix(hooks): useResponsive 实例 token 覆盖不再改写模块级默认表，改为按 token 签名共享计算结果（单 resize 监听器，token 相同的实例共享一次计算）
- Updated dependencies
  - @pawover/kit-utils@0.1.0-alpha.0

## 0.0.0

### Minor Changes

- 正式发布 0.1.0：退出 alpha 预发布模式，首个正式版本

### Patch Changes

- c2acb2b: 预发布 0.0.0-alpha.5（恢复 alpha pre 模式，验证 CI 发布流程；根包经 bump-root.mjs 同步发布）
- c2acb2b: 统一切入 alpha 发布通道，建立 5 个子包的 alpha 基线版本
- Updated dependencies
- Updated dependencies [c2acb2b]
- Updated dependencies [c2acb2b]
  - @pawover/kit-types@0.0.0
  - @pawover/kit-utils@0.0.0

## 0.0.0-alpha.5

### Patch Changes

- c2acb2b: 预发布 0.0.0-alpha.5（恢复 alpha pre 模式，验证 CI 发布流程；根包经 bump-root.mjs 同步发布）
- Updated dependencies [c2acb2b]
  - @pawover/kit-types@0.0.0-alpha.5
  - @pawover/kit-utils@0.0.0-alpha.5

## 0.0.0-alpha.4

### Patch Changes

- c2acb2b: 统一切入 alpha 发布通道，建立 5 个子包的 alpha 基线版本
- Updated dependencies [c2acb2b]
  - @pawover/kit-types@0.0.0-alpha.4
  - @pawover/kit-utils@0.0.0-alpha.4
