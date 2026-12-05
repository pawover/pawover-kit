# @pawover/kit-oxlint-rules 上下文

本包的领域词汇表，由 `/domain-modeling` 在术语真正落定时惰性维护。工程技能命名领域概念时应使用本表词汇（见根 `CONTEXT-MAP.md` 与 `docs/agents/domain.md`）。

## 词汇

### 预设与装配

#### 纯原生预设（Pure-native Preset）

本包的唯一交付形态：只启用 Oxlint 内置规则与原生插件，不加载 ESLint JS 插件，不生成 `jsPlugins`，也不提供 `mode` / `native` 档位。配置值全部是纯 JSON 可序列化数据。
_Avoid_: compat 档、JS 插件档（已取消）

#### 预设工厂（Preset Factory）

命名导出 `pawoverOxlint(options?)`：按六组开关装配 `plugins`、`categories`、`rules` 与 `options.typeAware`，返回 `PawoverOxlintConfig`。javascript 组默认关闭；`javascript: true` 才写入 `javascriptRules` 与 `categories`，`{ rules: false }` 两者都不写。返回值不注册插件对象，也不迁移 `.override(name, config)`。
_Avoid_: 配置生成器（那是 `generateOxlintConfig` 的职责）

#### 分组覆盖（Group Overrides）

每组选项的 `{ rules?, overrides? }` 字段：`rules: false` 时只跳过该组规则合并与 `overrides`，原生插件注册保留；默认与预设规则表在生成阶段合并，优先级为分组 `overrides` > 预设值 > Oxlint 默认（`categories`）。severity 直接使用 `0|1|2`（Oxlint schema 同时接受 `"off"|"warn"|"error"`）。`javascript` 关闭规则时连同 `categories` 一起跳过。
_Avoid_: 顶层 `rules`（本包不提供）

#### 类型感知后端（Type-aware Backend）

`typescript` 组默认 `typeAware: true`，在规则启用时写入 `options.typeAware: true`；实际检查交给消费端显式安装的后端（`tsrs` 或 `oxlint-tsgolint` 二选一）；本包不捆绑后端，pnpm 不会把传递依赖的 bin 暴露到消费端根 `node_modules/.bin`。`typescript: { typeAware: false }` 是关闭依赖类型信息规则的逃生阀；`typescript: { rules: false }` 只保留插件，不写 `options.typeAware`。
_Avoid_: ESLint type-aware（那是 eslint-rules 的 typescript-eslint 方案）

### 规则对齐

#### 对齐参考（Alignment Reference）

oxlint-rules 与 eslint-rules 各自维护独立规则预设：编写期参考 eslint-rules 的 severity 与选项，尽量接近；不共享数据模块、不 import 对方，也不承诺跨版本行为一致。
_Avoid_: 映射表（已取消逐条映射设计）

#### 未覆盖项（Unsupported Rule）

eslint-rules 中启用、但 Oxlint 无原生实现的规则，记录在 `src/unsupported.ts` 并经包入口导出为 `pawoverOxlintUnsupportedRules` 供人工复核，不参与配置生成。`reason` 分为 `no-native-rule` 与 `type-aware`；react 的 4 条 type-aware 启用项不写入配置。
_Avoid_: 缺失规则（未覆盖是已声明的预期差异）

#### 差异清单（Difference List）

文档中按组给出的「原生可对齐 / 无原生对应」说明。只列组级数量与代表项，不做逐条规则对照表，也不设跨包自动守卫。
_Avoid_: 一致性保证（两套 linter 独立升级，允许漂移）

### 生成与集成

#### 配置生成器（Config Generator）

`generateOxlintConfig(options?)`：返回带 `$schema: "./node_modules/oxlint/configuration_schema.json"` 的 JSON 文本，可直接写入 `.oxlintrc.json`。`$schema` 是固定相对路径，`--out` 写入子目录时可能不指向实际 schema。
_Avoid_: 改写用户 `oxlint.config.ts`（本包只输出片段）

#### CLI

`bin: pawover-oxlint`，支持 `--out <path>`、`--check` 与 `--javascript`。`--check` 调用 PATH 中的 `oxlint -c <path> --print-config` 校验生成的配置；CJS 项目仅警告不拒绝，写入 `.ts` / `.mts` / `.cts` 目标后提示 ESM，且 `.ts` 内容仍是 JSON 文本。

#### vue 仅 script

本包的 `vue` 组只覆盖 `<script>`；模板规则（含需要模板 AST 的检查）不在范围内，需要时由用户自行组合 `@pawover/kit-eslint-rules` + ESLint，本包不做运行时联动。
_Avoid_: vueTemplate（那是 eslint-rules 的选项）
