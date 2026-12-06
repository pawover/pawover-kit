# ADR-0011: oxlint-rules 采用手写 14 组全量表、单向脚本与组关闭即 off

`@pawover/kit-oxlint-rules` 把规则值从「只写启用值 + 依赖 Oxlint 默认」改为**14 个手写全量表**（`core.*.ts`，覆盖 oxlint `1.96.0` 的 886 条唯一规则 / 899 行），`catalog.ts` 降级为**上游快照**，生成脚本**单向**（只重建快照与输出升级差异，CI 永不回写 `core.*.ts`），运行时以「先写常驻 `eslint` + `oxc` 的 214 条 `0` 关闭基线，再按开启组覆盖」表达「组关闭即 off」，跨组重叠按 `group + id` 取并集，并不再输出 `categories`。`javascript` 聚合 `eslint` + `oxc`，其余 13 个插件各成一组，不设 `stylistic` 空组。

## 难以逆转

规则值一旦全量显式写入仓库，就从「运行时推断」变成「仓库内可审计的事实」。这条路径不可逆：回退到稀疏表意味着重新接受「某条规则是否生效取决于 Oxlint 默认值、插件是否注册、`categories` 是否跨切」三重隐式条件，而这些条件在升级 oxlint 时不会出现在任何 diff 中。全量表把默认值变化、规则增删与类别调整都转成可 review 的文本差异，代价是维护面积从 247 个组视图键扩到 899 行，且必须随 oxlint 升级人工补齐；这条维护义务也已随实现落地，无法只保留一半。

## 无上下文会困惑

只看运行时输出会困惑：`pawoverOxlint()` 现在返回的 `rules` 非空、214 条全 `0`，看起来像「默认开启」，实际是「常驻插件规则全部显式关闭」；`javascript: false` 与完全不传选项结果相同；`{ unicorn: { rules: false } }` 仍保留 `unicorn` 插件却写 `0`；13 条 `eslint/*` 同时出现在两个组。若不写清「关闭基线」「组关闭即 off」「并集」「`rules: false` 写 `0`」「不输出 `categories`」这几个概念，读者会把非空 `rules` 误读为默认启用、把单组关闭误读为只移除该组自己的写入。因此这些语义必须随实现一起写进包文档、术语表与本 ADR，不能靠读代码猜。

## 真实取舍

存在可替代方案，且各有明确代价：

- **稀疏表 + 依赖 Oxlint 默认**（旧实现）：维护量小，但「组关闭」实际仍有 71 条 correctness 规则以 `warn` 生效，升级默认值变化不可见；用户要求「无组 = 全 off」，否决。
- **只写 187 条 `eslint` 的 `0`、移除 `oxc` 插件**：配置更小，但 `oxc` 规则无法再用 `overrides` 重新开启，且要为未注册插件维护特例；否决。
- **按插件 scope 只存一份规则**：看似去重，但「typescript 组是否包含这条 eslint 扩展规则」的组语义会丢失，跨组规则退化为全局生效，8 条 ts 与 5 条 vue 的组内值会回落默认；否决。
- **保留 `categories`**：能让用户追加插件继承预设 severity，但会把 `correctness: error` 跨切到用户自己的插件，且 14 组规则已全显式后它不再影响本包规则；否决。
- **构建期由脚本重写 `core.*.ts`**：能让升级「自动同步」，但规则值的最终决定权从人移到脚本，误抓或抓错描述会静默改行为；改为单向脚本 + 测试守卫，升级后人工复核 diff。

最终选择手写全量表：用可审计的数据换取维护成本，默认行为可预测、可测试、升级差异可证伪。曾评估并在实现中放弃的备选如上。

连带影响：`catalog.ts` 只保留上游元数据（12 字段），不再派生 `action` / `presetDefault`，也不再生成 `disabledRules.ts`；`pawoverOxlintUnsupportedRules` 与 `PawoverOxlintUnsupportedRule` 导出删除，未覆盖项不再由包提供；本包 `tsdown.config.ts` 开 `minify: true`，把 14 表与全量 JSDoc 压缩后 `config-*.js` 控制在 31,568 B。

Status: accepted
