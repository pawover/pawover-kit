# @pawover/kit-vite-plugins 上下文

本包的领域词汇表，由 `/domain-modeling` 在术语真正落定时惰性维护。工程技能命名领域概念时应使用本表词汇（见根 `CONTEXT-MAP.md` 与 `docs/agents/domain.md`）。

## 词汇

### 层序与构建期插件

#### 层序声明（Layer Order Statement）

CSS 文件中的 `@layer a, b, c;` 语句，规定层叠层的先后顺序。本包只取文件中首条正则匹配，不做 CSS 解析——注释里形如 `@layer ...;` 的文本也可能被取到。层序注入插件把它原样内联进 HTML `head` 首位，让声明先于任何样式表生效。
_Avoid_: 层序配置、层数组

#### 必需层（Required Layers）

调用方按声明顺序给出的层名列表（`requiredLayers`）。校验要求每个层名出现在声明中，且相对顺序与列表一致；缺层或逆序即抛错，为空时只要求文件含层序声明。默认 `[]`。
_Avoid_: 扩展名白名单（那是资源类型生成的概念）、层名（那是运行时插件的包裹目标）

#### 层序属性（Layer Order Attribute）

标记层序声明 `<style>` 的 HTML 属性，默认 `data-css-layer-order`。构建期插件写入该属性，运行时插件按同一属性在 `head` 中定位声明并维持其首位；两者共用 `DEFAULT_CSS_LAYER_ORDER_ATTRIBUTE`。
_Avoid_: class 标记、`cssr-id`（那是运行时选择器的目标）

### 资源类型生成

#### 资源类型生成（Asset Type Generation）

扫描资源目录、生成资源路径联合类型（默认 `AssetsPath`）与虚拟模块声明的过程。构建开始与 dev 下文件增删（按 `debounceMs` 合并）都会重写声明文件；内容未变不写盘，写入以临时文件加 `rename` 原子替换。
_Avoid_: 资源清单、manifest

#### 资源路径（Asset Path）

相对资源目录、POSIX 分隔符、NFC 归一化、无前导 `/` 的路径。它同时是联合类型成员与虚拟模块的键。含 `#`、`?`、`%` 或控制字符的路径被排除（URL 语义会截断）；NFC 归一化后重名的只保留排序靠前者。
_Avoid_: 绝对路径、文件 URL

#### 虚拟资源模块（Virtual Assets Module）

id 默认为 `virtual:assets` 的虚拟模块，默认导出 `Record<string, string>`（资源路径 → URL），实现为 `import.meta.glob` 加扩展名白名单与坏路径二次过滤。不提供具名导出。
_Avoid_: 资源别名、路径 helper

#### 扩展名白名单（Extension Allowlist）

纳入类型生成的扩展名集合（小写、不含点），默认 `DEFAULT_ASSET_EXTENSIONS`。白名单外文件不中断扫描，归入 `unsupported`。
_Avoid_: 过滤器（过宽）

### 样式分层运行时

#### 样式分层运行时（Style Layering Runtime）

子入口 `naive-ui-css-layer` 的浏览器期能力：把匹配选择器的 `<style>` 内容包进指定 `@layer`，并把层序声明固定在 `head` 首位。`install` 幂等，非 DOM 环境直接返回，模块顶层不访问 DOM。
_Avoid_: 构建期插件（那是主入口的 Vite 插件）

#### 层名（Layer Name）

运行时包裹目标层的名字，默认 `"vendor"`。它必须与层序声明中的层名对应，不同名会让包裹后的样式落进一个未被声明的层。
_Avoid_: 层序属性（那是定位声明 `<style>` 的属性）

#### 开发期自检（Dev Self-check）

`dev: true` 时在首个目标样式写入后校验一次：样式是否都包进目标层、层序声明是否存在、声明前是否已有样式表，问题经 `console.warn` 报出。默认关闭，生产无 console 输出，也不读取 Vite 环境变量。
_Avoid_: 运行时断言、常开告警

#### 宿主插件表兼容形状（UserPluginLike）

本包自持的最小插件形状 `{ sort?, install?(app) }`，不引用 `vue` 类型。本包插件对象可赋给该形状，反向不成立（宿主类型可能要求更多字段）；`createNaiveUiCssLayerPlugin` 返回带 `sort` 与 `install` 的对象。
_Avoid_: Vue 插件、`App` 类型
