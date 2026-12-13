# ADR-0014: 严格 BigNumber 解析以新增 API 与旧宽松 API 双轨并存

`MathUtil` 同时提供两个 BigNumber 解析入口：旧 `toBignumber` 保持「总能给出一个数」的宽松契约，签名与运行时行为不变；新增 `toBignumberOrNull` 把「是否可解析」编码进返回类型，可解析返回 `BigNumber`，不可解析返回 `null`，不提供 `fallback`、不抛错。两个入口共用同一正则常量与同一 `bignumber` 调用，调用方按是否需要失败信号自行选择。

## 难以逆转

两个入口都是公开静态方法，一旦发布就成为对外契约。删除 `toBignumberOrNull` 或把它与 `toBignumber` 合并，是破坏性变更：所有按下 `BigNumber | null` 处理返回值的调用点都要逐个改写，且没有兼容别名可回退；反过来收紧旧入口的返回类型同样会污染全部既有调用点。双轨的语义差异由测试钉死（同一输入在旧入口得 `BigNumber(0)`、在新入口得 `null`），撤销意味着回退已发布的契约并重写这批断言。这条路径在发布后难以局部撤销，因此记录取舍。

## 无上下文会困惑

只读代码或类型会误以为两个入口可互换：旧 `toBignumber` 的契约是「总能给出一个数」，默认 `fallback` 为 `BigNumber(0)`（`packages/utils/src/math/mathUtil.ts:44`），falsy-like 与 `"false"` 在方法入口处提前折入 fallback（`mathUtil.ts:46`），解析异常也在 catch 中折入 fallback（`mathUtil.ts:65`）；新入口对同样的输入返回 `null`。三条路径收束到同一返回值后，「用户真的输入了 0」与「输入根本不是数」在旧入口的类型层不可区分，下游只能自建数值文本白名单来挡。

脏文本另有一条行为差异，同样只在读实现时才看得到：旧入口把未匹配数值正则的字符串交给 `StringUtil.toNumber` 抽数（`mathUtil.ts:63`），该函数移除非数字字符（`packages/utils/src/string/stringUtil.ts:87`），其自身示例即 `"abc-123"` → `"-123"`（`stringUtil.ts:78-79`），金额类输入会被静默改写成看似合法的数；新入口不经抽数，直接返回 `null`。维护者若把严格入口改走抽数分支，类型不变而语义已变，测试之外无法发现。

## 真实取舍

存在两个可替代方案，且各有明确代价：

- **放宽 `fallback` 为 `null`**：让旧方法在解析失败时返回 `null`，不必新增 API。但返回类型会变为 `BigNumber | null`，污染全部现有调用点（如 `currencyUtil`），属破坏性变更，需要 major 版本；而且仍需调用方为每个既有调用点决定空值处理；否决。
- **提供 `isParsable` 判定方法**：先判定再转换，不改旧返回类型。但判定与转换是两套需要同步维护的规则，格式调整要改两处；判定方法本身仍需 mathjs 实例，调用方也要写两段式代码；否决。

最终选择新增 `MathUtil.toBignumberOrNull(mathJsInstance, value): BigNumber | null`：接受有限 `number` 或首尾 trim 后匹配数值正则的字符串，判定通过后直接交给 `bignumber`，不经 `StringUtil.toNumber` 抽数；其余输入一律返回 `null`，不抛错。旧 `toBignumber`、`toDecimal`、`toEvaluate` 一行不改，既有调用点零改动。这条表达与 `MathUtil.toPercent` / `MathUtil.fromPercent` 用 `number | null` 表示「无法计算」一致（`packages/utils/src/math/mathUtil.ts:176,200`），也符合 ADR-0002 记录的「有损操作必须显式」原则（`docs/adr/0002-to-full-locale-semantics.md:5`）：方法不替调用方猜测意图，把失败交给调用方决定。

连带后果：双轨是长期契约而非过渡态，维护者不得合并两个入口，也不得让严格入口改走抽数分支；需要宽松容错、缺省返回 0 的场景继续用 `toBignumber`，需要区分「真实 0」与「解析失败」的场景用 `toBignumberOrNull`。数值判定规则只有一份，两个入口共用 `NUMERIC_STRING_REGEX` 与同一 `bignumber` 调用，改判定规则会同时改变两个入口的接受域，需要一并评估。严格入口拒绝 `"0x10"` 等 mathjs 可直接接受的进制串，也拒绝 `BigNumber` 实例与对象；此类调用方应直接使用原值，不经解析入口。

Status: accepted
