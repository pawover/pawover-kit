---
"@pawover/kit-oxlint-rules": minor
---

type-aware 后端改为消费端自备：移除 `dependencies.tsrs`，`tsrs` 仅作为本仓库的 `devDependencies` 测试依赖。pnpm 不会把传递依赖的 bin 暴露到消费端根 `node_modules/.bin`，安装本包后 `oxlint --type-aware` 仍需消费端显式安装 `tsrs` 或 `oxlint-tsgolint` 之一；`typescript: { typeAware: false }` 仍是逃生阀。
