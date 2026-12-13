# ADR-0014: 严格 BigNumber 解析以新增 API 与旧宽松 API 双轨并存

`MathUtil` 同时提供两个 BigNumber 解析入口：旧 `toBignumber` 保持「总能给出一个数」的宽松契约，签名与运行时行为不变；新增 `toBignumberOrNull` 把「是否可解析」编码进返回类型，可解析返回 `BigNumber`，不可解析返回 `null`，不提供 `fallback`、不抛错。两个入口共用同一正则常量与同一 `bignumber` 调用，调用方按是否需要失败信号自行选择。

## 背景

旧 `toBignumber` 的契约是「总能给出一个数」：默认 `fallback` 为 `BigNumber(0)`（`packages/utils/src/math/mathUtil.ts:44`），falsy-like 与 `"false"` 在方法入口处提前折入 fallback（`mathUtil.ts:46`），解析异常也在 catch 中折入 fallback（`mathUtil.ts:65`）。三条路径收束到同一返回值后，「用户真的输入了 0」与「输入根本不是数」在类型层不可区分，下游只能自建数值文本白名单来挡。

脏文本另有第二条风险路径：未匹配数值正则的字符串会交给 `StringUtil.toNumber` 抽数（`mathUtil.ts:63`），该函数移除非数字字符（`packages/utils/src/string/stringUtil.ts:87`），其自身示例即 `"abc-123"` → `"-123"`（`stringUtil.ts:78-79`）。金额类输入一旦落到这条路径，会被静默改写成看似合法的数。

## 取舍

存在两个可替代方案，各有明确代价，均被否决：

- **放宽 `fallback` 为 `null`**：让旧方法在解析失败时返回 `null`。返回类型会变为 `BigNumber | null`，污染全部现有调用点（如 `currencyUtil`），属破坏性变更，需要 major 版本；而且仍需调用方为每个既有调用点决定空值处理。否决。
- **提供 `isParsable` 判定方法**：先判定再转换。判定与转换是两套需要同步维护的规则，格式调整要改两处；判定方法本身仍需 mathjs 实例，调用方也要写两段式代码。否决。

保留旧契约为默认值、新增显式失败信号，是代价最小且不破坏既有下游的路径。

## 决策

新增 `MathUtil.toBignumberOrNull(mathJsInstance, value): BigNumber | null`：接受有限 `number` 或首尾 trim 后匹配数值正则的字符串，判定通过后直接交给 `bignumber`，不经 `StringUtil.toNumber` 抽数；其余输入一律返回 `null`，不抛错。旧 `toBignumber`、`toDecimal`、`toEvaluate` 一行不改，既有调用点零改动。

这条表达与 `MathUtil.toPercent` / `MathUtil.fromPercent` 用 `number | null` 表示「无法计算」一致（`packages/utils/src/math/mathUtil.ts:133,157`），也符合 ADR-0002 记录的「有损操作必须显式」原则（`docs/adr/0002-to-full-locale-semantics.md:5`）：方法不替调用方猜测意图，把失败交给调用方决定。

## 后果

- 双轨是长期契约，不是过渡态。维护者不得把两个入口合并，也不得让严格入口改走抽数分支；两者的语义差异（同一输入可能得到 `BigNumber(0)` 或 `null`）由测试钉死。
- 需要宽松容错、缺省返回 0 的场景继续用 `toBignumber`；需要区分「真实 0」与「解析失败」、需要显式失败信号的场景用 `toBignumberOrNull`。
- 数值判定规则只有一份：两个入口共用 `NUMERIC_STRING_REGEX` 与同一 `bignumber` 调用，格式调整不影响双轨的一致性，但凡是改判定规则都会同时改变两个入口的接受域，需要一并评估。
- 严格入口拒绝 `"0x10"` 等 mathjs 可直接接受的进制串，也拒绝 `BigNumber` 实例与对象；此类调用方应直接使用原值，不经解析入口。

Status: accepted
