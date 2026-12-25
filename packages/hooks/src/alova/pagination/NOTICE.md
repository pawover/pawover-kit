# Pagination fork 来源

- 上游包：`alova`
- 基线版本：`3.5.5`
- fork 日期：2026-12-09
- npm integrity：`sha512-V/w9xLNBpmBxx7Zeb+OAJapt9yD1L/hBoqi86xlRtug94F2xUkA1GFsJMeDeV/oL/iQCvW8fQyplGOiLXDkACg==`
- 上游仓库：https://github.com/alovajs/alova
- 上游文件：`src/hooks/pagination/usePagination.ts`、`createSnapshotMethodsManager.ts`（打包于 `dist/clienthook/index.esm.js`）
- 版权：`Copyright (c) 2022 JOU Amjs`
- 许可：MIT，完整文本见同目录 `LICENSE`
- 改动摘要：状态原语 / 生命周期 / 触发源改由适配器注入；发送与状态提交接入本包 generation；预取独立于主状态；移除内部 stateCache、`__referingObj`、`then` / suspense；`pageCount` / `isLastPage` 改为 computed；`delay <= 0` 的分页调度按同步批合并（挂起微任务，批内多次触发只发一次、取最终 page / pageSize，dispose 清理挂起微任务）。详细改动点见各 fork 源文件头。

升级上游前必须 diff `usePagination` 与快照管理器，并同步本目录改动点与日期。
