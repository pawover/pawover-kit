# @pawover/kit-oxlint-rules 上下文

本包的领域词汇表，由 `/domain-modeling` 在术语真正落定时惰性维护。工程技能命名领域概念时应使用本表词汇（见根 `CONTEXT-MAP.md` 与 `docs/agents/domain.md`）。

## 词汇

### 预设与装配

#### 纯原生预设（Pure-native Preset）

本包的唯一交付形态：只启用 Oxlint 内置规则与原生插件，不加载 ESLint JS 插件，不生成 `jsPlugins`，也不提供 `mode` / `native` 档位。配置值全部是纯 JSON 可序列化数据。
_Avoid_: compat 档、JS 插件档（已取消）

#### 预设工厂（Preset Factory）

命名导出 `pawoverOxlint(options?)`：按 14 个正式组开关装配 `plugins`、`rules` 与 `options.typeAware`，返回 `PawoverOxlintConfig`；`javascript` 聚合 `eslint` 与 `oxc`，其余 13 组与 Oxlint 插件一一对应。所有组默认关闭；关闭时由关闭基线把常驻插件规则写 `0`，开启时注册该组插件并合并组表。不输出 `categories`，返回值不注册插件对象，也不迁移 `.override(name, config)`。
_Avoid_: 配置生成器（那是 `generateOxlintConfig` 的职责）

#### 关闭基线（Off Baseline）

`rules` 的运行时起点：始终由 214 条常驻 `eslint` + `oxc` 规则写 `0`，从 `core.javascript.ts` 的键派生，不新增数据。无组或组 `false` / 缺省时不合并任何组表，`rules` 即该基线；组 `rules: false` 落到该基线后，其独占规则保持 `0`、跨组规则由其它规则开启的组覆盖。因此「组关闭 = off」对无法从 `plugins` 移除的 `eslint` 也成立；开启组表值覆盖基线。
_Avoid_: 空 `rules`（不再表达关闭，`eslint` 默认仍会生效）

#### 分组覆盖（Group Overrides）

每组选项的 `{ rules?, overrides? }` 字段：`rules: false` 时只跳过该组规则合并与 `overrides`，原生插件注册保留，该组独占规则写 `0`，与其它开启组重叠的规则仍由开启组决定；开启组的 `overrides` 最后合并。合并优先级为分组 `overrides` > 开启组表值 > 关闭基线 > Oxlint 默认。severity 直接使用 `0|1|2`（Oxlint schema 同时接受 `"off"|"warn"|"error"`）。跨组重叠（13 条）按 `group + id` 取并集，任一开启组即可激活，关闭单组不影响其它开启组的同一规则。
_Avoid_: 顶层 `rules`（本包不提供）

#### 类型感知后端（Type-aware Backend）

`typescript` 组默认 `typeAware: true`，在规则启用时写入 `options.typeAware: true`；实际检查交给消费端显式安装的后端（`tsrs` 或 `oxlint-tsgolint` 二选一）；本包不捆绑后端，pnpm 不会把传递依赖的 bin 暴露到消费端根 `node_modules/.bin`。`typescript: { typeAware: false }` 是关闭依赖类型信息规则的逃生阀；`typescript: { rules: false }` 只保留插件，不写 `options.typeAware`。
_Avoid_: ESLint type-aware（那是 eslint-rules 的 typescript-eslint 方案）

### 规则表与生成

#### 全量表（Full Table）

14 个手写 `core.*.ts`，覆盖 oxlint `1.96.0` 的 886 条唯一规则 / 899 行，每条显式值加固定 `@desc` / `@descEN` / `@see` JSDoc。某条规则的最终状态不依赖 Oxlint 默认值，升级后默认值变化可由 diff 看见；跨组 13 条保留两份且值相等，主键为 `group + id`。
_Avoid_: 只写启用值的稀疏表

#### 上游快照（Upstream Snapshot）

`src/catalog.ts` 由 `oxlint --rules --format=json` 生成，只存上游元数据（group / id / scope / plugin / name / category / typeAware / defaultEnabled / defaultLevel / eslint / deprecated / docsUrl），不存运行时值，不进入 `dist`。用作升级差异与测试基准。
_Avoid_: 事实源（运行时值在 `core.*.ts`）

#### 单向脚本（One-way Scripts）

`generate-catalog` 重建上游快照并按 `--diff` 输出升级差异；`scaffold-core` / `descriptions` 只在手动调用时补全 JSDoc 初稿。CI 用测试做完整性校验，永不重写 `core.*.ts`。
_Avoid_: 构建期回写 `core.*.ts`

### 规则对齐

#### 对齐参考（Alignment Reference）

oxlint-rules 与 eslint-rules 各自维护独立规则预设：编写期参考 eslint-rules 的 severity 与选项，尽量接近；不共享数据模块、不 import 对方，也不承诺跨版本行为一致。
_Avoid_: 映射表（已取消逐条映射设计）

#### 差异清单（Difference List）

文档按 14 个正式组给出与 eslint-rules 的对齐差异，只列组级数量与代表项，不做逐条规则对照表，也不设跨包自动守卫。组 `false` / 缺省不注册插件、不输出规则；组 `rules: false` 时插件保留、该组独占规则写 `0`，13 条跨组规则（8 条 `javascript` ↔ `typescript`、5 条 `javascript` ↔ `vue`）按并集由其它规则开启的组决定，不因单组关闭被撤销。预设不输出 `categories`（14 组规则已全部显式）。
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
