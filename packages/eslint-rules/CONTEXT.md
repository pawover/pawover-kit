# @pawover/kit-eslint-rules 上下文

本包的领域词汇表，由 `/domain-modeling` 在术语真正落定时惰性维护。工程技能命名领域概念时应使用本表词汇（见根 `CONTEXT-MAP.md` 与 `docs/agents/domain.md`）。

## 词汇

### 预设与装配

#### 规则映射（Rule Map）

各 `core.*.ts` 中的「规则名 → 严重级别/配置」字典。人工维护的单一数据源：含命名空间前缀的全名为键，值为 ESLint 规则的 severity 或 `[severity, ...options]` 元组。
_Avoid_: 规则集、rules 对象

#### 预设工厂（Preset Factory）

包以命名导出提供 `pawoverESLint(options?, ...userConfigs)`（无默认导出）：把规则映射与内嵌插件装配为 `FlatConfigComposer`（继承 Promise，可直接作为 `eslint.config.js` 默认导出，也可链式 `append` / `prepend` / `override` / `renamePlugins`）。所有规则组默认关闭；`javascript` 的基础 parser 层常驻，`javascript: true` 启用规则，各组 `{ rules: false }` 只关闭规则层并保留 parser / setup。
_Avoid_: 配置生成器、defineConfig（那是 ESLint 官方 API）

#### 配置层（Config Layer）

预设产出的单个 flat config 对象，带唯一 `name`（`pawover/<规则组>/<setup|parser|rules|type-aware>`；组名使用 kebab-case，如 `importSort` → `import-sort`；全局忽略层为 `pawover/ignores`）。名称用于 composer 的 `override(name, config)` 精确定位。
_Avoid_: 配置块、片段

#### Setup 层（Setup Layer）

每个规则组的插件注册层：只放 `plugins`，不带 `files` / `rules`，因此对所有文件生效，后续配置层（含用户后置配置）可以直接使用该插件规则。
_Avoid_: 插件层、注册层

#### 规则组覆盖（Group Overrides）

每个规则组选项的 `{ overrides }` 字段：规则与预设规则表在**生成阶段**浅合并，自动继承该组的文件范围与插件，避免后置配置层的插件作用域问题。
_Avoid_: 后置覆盖（那是用户自己追加配置层的行为）

#### 规则开关（Rules Toggle）

每个规则组选项的 `rules`（默认 `true`）：传 `false` 时跳过该组规则层，setup / parser 保留；typescript / react 的 type-aware 层一并跳过。`javascript` 另有 `parser` 开关控制常驻的基础 parser 层。
_Avoid_: 组开关（组开关控制整组是否装配，`rules` 只裁剪规则层）

#### 类型感知覆盖（Type-aware Overrides）

`typescript.overridesTypeAware` / `react.overridesTypeAware`：只作用于类型感知文件的规则覆盖。文件范围由 `typescript.filesTypeAware` 控制（默认 `GLOB_TYPESCRIPT`）；react 组在此基础上额外并入 `GLOB_JSX`。
_Avoid_: 类型规则覆盖（口语可用）

#### 自包含（Self-contained）

本包的交付形态：全部上游 ESLint 插件作为**精确锁定的 dependencies** 随包安装并由工厂自动注册，用户只需安装本包，拿到的插件组合即本仓库 CI 验证过的唯一组合。
_Avoid_: vendoring（那是把插件源码内联进产物的做法，本包不采用）

#### 共享运行时依赖（Shared Runtime Dependency）

除上游 ESLint 插件外，本包还依赖同仓库的 `@pawover/kit-utils`（`workspace:*`）——装配阶段使用 `ArrayUtil.merge` 对 `parserOptions.extraFileExtensions` 做**保持原顺序的去重合并**（用户项在前，预设必需项如 `.vue` 追加在后），并在 react 类型感知文件范围合并时复用同一工具。该依赖属于内部共享工具，不暴露给消费端；消费端无需感知。
**大小写语义**：`extraFileExtensions` 的去重使用**严格字符串相等**，`.Vue` 与 `.vue` 视为不同项（不做大小写归一）。需要自己去重时请用户自行归一大小写。
_Avoid_: 外部工具库（那是另起炉灶的做法，本包复用既有工具链）

#### 注册名（Registration Name）

插件在 flat config `plugins` 字段中的键名，与规则映射的命名空间前缀一一对应（`typescript`、`stylistic`、`antfu`、`import`、`import-sort`、`react`、`react-hooks`、`vue`）。部分注册名与上游包名不同（如 `import-sort` 对应 eslint-plugin-simple-import-sort）。
_Avoid_: 插件别名（口语可用）

#### 模板规则层（Vue Template Layer）

`vueTemplate` 选项对应的模板规则层（`pawover/vue/template-rules`）。`vueTemplate` 默认跟随 `vue`；`vue: false, vueTemplate: true` 只检查模板，`vueTemplate: false` 只检查 script。命名快捷项依赖该层，关闭时无落点。`vue.overrides` 按规则归属分区（模板键路由到模板层），`vueTemplate.overrides` 不做规则归属过滤，调用方应只传模板规则。`vue.parser: false` 时 `vue-eslint-parser` 与 `vue/vue` processor 不挂载，`.vue` 不进入文件范围与 `extraFileExtensions`，script / template 规则均不生效；`vue: { rules: false }` 只关闭 script 规则层，parser / processor 保留。

`vueTemplate.stylistic`（默认 `true`，`PawoverESLintVueTemplateOptions`）是该层的模板样式规则开关：省略或 `true` 不产生覆写；传 `false` 将模板层 **19 条模板 layout 规则**（`meta.type === "layout"`，15 条默认启用 + 4 条默认 `0`）显式编译为严重级别数值 `0`（不带规则选项）。19 条清单：`vue/first-attribute-linebreak`、`vue/html-closing-bracket-newline`、`vue/html-closing-bracket-spacing`、`vue/html-indent`、`vue/html-quotes`、`vue/html-self-closing`、`vue/max-attributes-per-line`、`vue/multiline-html-element-content-newline`、`vue/mustache-interpolation-spacing`、`vue/no-multi-spaces`、`vue/no-spaces-around-equal-signs-in-attribute`、`vue/singleline-html-element-content-newline`、`vue/block-tag-newline`、`vue/padding-line-between-blocks`、`vue/comma-style`、`vue/padding-line-between-tags`、`vue/v-for-delimiter-style`、`vue/max-len`、`vue/no-extra-parens`。不纳入脚本层 28 条 layout 扩展规则、`meta.type === "suggestion"` 风格规则与顶层 `stylistic` 组。优先级：`vueTemplate.overrides` > `vue.overrides` 模板键 > `vueTemplate.stylistic` > 规则映射默认值，可被 `vueTemplate.overrides` 或 `vue.overrides` 模板键重新开启单条；`vue: false, vueTemplate: { stylistic: false }` 仍生效，`vueTemplate: false`、`vueTemplate: { rules: false }` 或 `vue.parser: false` 时无模板层、无落点；`stylistic` 只能放在 `vueTemplate`（`vue: { stylistic: false }` 非法）。
_Avoid_: 第二个 vue 组（二者是同一规则组的 script / template 两层）

#### Extension Rules（扩展规则）

上游 `eslint-plugin-vue` 中复刻 ESLint 核心规则的 Extension Rules 实测分布为 34 条 script / 6 条 template。`vueTemplate: false` 时 template 层关闭，但 script 层规则仍可能处理模板表达式（规则自身遍历模板 AST），属已确认行为，文档不得表述为「关闭模板后完全不触碰模板」。template 层的 6 条同时作用于 script 与 template，由 `vueTemplate.overrides` 控制。
_Avoid_: 模板规则（与纯模板规则混为一谈）

#### 规则存在性校验（Rule Existence Check）

测试层的黑盒防线：遍历预设产物每层的 rules，逐条验证带前缀规则存在于全部 setup 层收集的插件、无前缀规则存在于 ESLint 内置规则表。发布前拦截「映射 × 插件版本」漂移。
_Avoid_: 运行时过滤（本包刻意不做的事）

#### 类型信息降级（Type-aware Fallback）

react 组未与 `typescript` 同开时的自动降级：工厂关闭 `@eslint-react` 的全部 type-aware 规则（清单自插件 `disable-type-checked` 配置动态派生），并在 setup 层注册保留 `meta` 的 no-op 插件实现——即使被后置覆盖强制开启也不会报「requires type information」。与 `typescript` 同开时恢复原实现与严重级别。
_Avoid_: 静默过滤（降级是确定的配置行为，不同于掩盖错误的运行时过滤）

#### Compiler 规则切换（Compiler Rule Switch）

`react` 组启用时默认把 10 条与 `@eslint-react` 重叠的 React Compiler 规则切换为 `eslint-plugin-react-hooks` 官方实现，并关闭 `@eslint-react` 等价规则，避免同一问题重复报告；同时关闭 `react/no-unstable-context-value`（Compiler 会自动记忆化 Context value）。10 条切换规则的严重级别取自官方 `recommended` 预设；官方独有的 `config` / `gating` / `incompatible-library` / `preserve-manual-memoization` 始终由 `react-hooks` 提供，并保持与官方 `recommended` 一致的级别（`incompatible-library` 为 `warn`）。`react.compiler: false` 仅回退这 10 条重叠规则（含 `react-hooks/globals`），`"latest"` 额外启用实验规则 `void-use-memo`。`react.overrides` 最后合并，可逐条覆盖切换结果。映射表显式维护，测试校验两端规则存在、官方新增规则是否漏接以及实际配置的严重级别。
_Avoid_: 同时开启两套规则（会产生重复诊断）

#### 行宽对齐（Line Width Alignment）

`antfu/reasonable-newline` 的行宽阈值（`objectLineLength` / `arrayLineLength`）在发布包中默认为常规 `printWidth` 120。`*.type.ts` / `*.test.ts` 的宽版 240 属消费端个性化配置（本仓库在根 `eslint.config.js` 中覆盖，与 `prettier.config.js` 的 overrides 对齐），不随包发布。复杂子项（调用、函数、嵌套对象/数组）拆行比 Prettier 更严格，属于规则既有设计。
_Avoid_: 强制 Prettier 化（本规则只拆行、不合并行）

#### 风格快捷开关（Style Quick Switches）

`stylistic` / `vue` 规则组的**装配期编译型**选项：用户传入的 `quotes` / `semi` / `naming` 在工厂阶段被翻译为对应规则覆写，再与 `{ overrides }` 合并后注入规则层；`vueTemplate.stylistic` 同属装配期编译开关（见「模板规则层」）。快捷项未传时返回空表，保证装配结果与规则映射默认值完全一致。

`vue` 命名快捷项只有 `naming` 一个字段，接受两种写法：字符串 `"PascalCase" | "camelCase" | "kebab-case" | "off"`（`template` / `attribute` / `event` 三个槽位同值）或对象 `PawoverESLintVueNamingOptions` `{ template?, attribute?, event? }`（各槽位独立设置；未传字段不产生覆写、保持规则映射默认值，不等价 `"off"`；`{}` 合法且不产生覆写）。三个槽位分别对应 `vue/component-name-in-template-casing`（`template`）、`vue/attribute-hyphenation`（`attribute`）与 `vue/v-on-event-hyphenation`（`event`）。旧扁平字段 `templateNaming` / `attributeNaming` / `eventNaming` 已移除且无别名，迁移到 `naming.template` / `naming.attribute` / `naming.event`；旧配置混用字符串 `naming` 与扁平单项时，需把字符串效果展开到其余两键，否则未传键回到默认值。优先级链（最高优先）：`vueTemplate.overrides` > `vue.overrides` 模板键 > `naming` 快捷项（字符串或对象字段）> 规则映射默认值；不存在旧扁平单项混用优先级。

`naming` 取值为 `"off"`（小写精确匹配、区分大小写）时，在装配阶段编译为对应模板规则的严重级别数值 `0`（不带规则选项），覆盖规则映射默认值，不是省略或回退默认值，不走 `toHyphenationOption` 风格转换；字符串 `"off"` 关闭三条命名规则，对象槽位 `"off"` 只关闭对应规则。`"off"` 不是硬禁用，可被 `vueTemplate.overrides` / `vue.overrides` 模板键覆盖恢复。命名快捷项依赖模板规则层：`vueTemplate: false`、`vueTemplate: { rules: false }`、`vue.parser: false` 下无落点；`vue: { rules: false, naming: ... }` 中 `rules: false` 仅跳过 script 规则层，模板层仍生成并应用命名设置；`vue: false, vueTemplate: true` 不读取 `vue` 的命名快捷项。`stylistic.quotes` / `semi` 不提供 `off`。

**显式不联动清单**：`semi: false` 只改 `stylistic/semi` 与 `stylistic/member-delimiter-style`；`stylistic/semi-spacing`、`semi-style`、`no-extra-semi`、`quote-props` 保持预设默认；`vue/html-quotes`（HTML 属性引号恒为 double）不与 `stylistic.quotes` 联动，但归 `vueTemplate.stylistic` 管理。`quotes` 不注入 `allowTemplateLiterals`。

_Avoid_: 风格预设（那是外部包的做法，本包在装配阶段直接编译为规则）

#### 弃用桥接规则关闭（Deprecated Bridge Rule Off）

`vue` 组默认关闭 6 条已被上游弃用、实现合并进 `stylistic/list-style` 的桥接规则（`vue/array-bracket-newline`、`vue/array-bracket-spacing`、`vue/array-element-newline`、`vue/object-curly-newline`、`vue/object-curly-spacing`、`vue/object-property-newline`）。规则映射保留条目、严重级别置为 `0`，以消除消费端 lint `.vue` 时来自 @stylistic 的运行时弃用告警（开箱零告警，不提供开关）。

**损失**：模板插值 `{{ ... }}` 与指令值（如 `:prop="{...}"`）内的数组/对象括号间距、括号换行、元素/属性换行不再检查；`<script>` 块不受影响，仍由 `stylistic` 组覆盖。

**消费端自救**：需要保留这些检查时，用规则组覆盖恢复，例如 `vue: { overrides: { "vue/object-curly-spacing": [2, "always"] } }`；或改用 Prettier 格式化 `.vue`。恢复后 @stylistic 的运行时弃用告警会重新出现。

_Avoid_: 运行时过滤（本包在映射层定值，不做告警屏蔽）
