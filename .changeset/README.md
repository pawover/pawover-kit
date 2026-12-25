# Changesets 与发布流程全解（双通道模型）

本仓库使用 [Changesets](https://changesets.dev) v3 管理版本号与发布，由 GitHub Actions 自动驱动（Trusted Publishing / OIDC，无 token）。

**双通道**：feature = alpha 预发布通道（push 后全自动发布，无需人工）；main = 正式版通道（唯一人工操作 = 审核并 Approve 自动准备的正式版 PR）。
**核心设计**：正式版 PR 由 CI 的 `prepare-stable` / `refresh-stable-pr` 自动准备（合并 main、处理冲突、清理归档、剥离版本号、重算 intent 审查账本、推送 `release-main`、创建/更新 PR 并开启 **auto-merge（merge method = MERGE）** 全部自动）；alpha → 正式版之间的人工确认节点只剩「审核并 **Approve** 正式版 PR」，批准后 GitHub 自动以 **merge commit** 合并（不要手动 Squash/Rebase）。

---

## 一、发布流程

```mermaid
flowchart TD
    classDef manual fill:#fff3e0,stroke:#f5a623,stroke-width:2px
    classDef success fill:#e6f7e6,stroke:#52c41a,stroke-width:2px
    classDef fail fill:#fff1f0,stroke:#ff4d4f,stroke-width:2px
    classDef guard fill:#f9f0ff,stroke:#722ed1,stroke-width:2px

    %% 阶段一 · 开发
    subgraph S1["阶段一 · 开发（手动）"]
        dev_code["在 feature 分支开发代码"]
        dev_cs["pnpm changeset 生成 .changeset/xxxx.md"]
        dev_push["git add / commit / push feature"]
        dev_code --> dev_cs --> dev_push
    end

    dev_push --> push_event{"push feature / main"}

    %% CI
    subgraph CI["CI workflow"]
        ci_run["checkout depth0 → 物化 main → pnpm install → pnpm test:ci<br/>（check:changesets → check:skills → 类型检查 + 测试 + 构建 + smoke + check:pack）"]
        ci_guard{"verifyReleasePlan（CI 步骤）<br/>frontmatter 根包校验 / main 无 pending changeset / changeset status fail-closed /<br/>源码变更须 changeset（release-main 正式版 PR 放行）"}
        ci_run --> ci_guard
        ci_guard --> ci_pass["✅ CI 绿（required check: ci）"]
        ci_guard -->|"拦截"| ci_block["❌ CI 红：补 changeset / 修正 changeset 内容"]
    end

    subgraph REL["Release workflow（concurrency: release 串行）"]
        sel["select-mode：feature 先 pre:enter-alpha 生成 pre.json<br/>（过滤 .changeset/pre/ 归档）"]
        sel --> sel_mode{"mode?"}
        sel_mode -->|"有 pending changeset"| mode_version["mode = version"]
        sel_mode -->|"无 changeset 但有未发布版本"| mode_publish["mode = publish"]
        sel_mode -->|"都无"| mode_none["mode = none（其余 job skipped）"]
        gate["gate：Wait for CI（push 等当前 sha 的 ci；workflow_dispatch 按现状直接放行）"]
        gate --> gate_fail["❌ Release 失败（push 时 CI 红绝不发布）"]
    end

    push_event --> ci_run
    push_event --> sel
    ci_pass --> gate

    %% alpha 自动链（D4 保持现状）
    mode_version --> ver_a["version job（仅 push && feature）：<br/>changeset status → feature pre 模式 → App token 创建 Version PR"]
    ver_a --> pr_ci["Version PR CI: ci + Check Skills(--base)"]
    pr_ci -->|"CI 绿"| ver_merge["version job：github.token gh pr merge --squash --delete-branch<br/>+ gh workflow run release.yml --ref feature（dispatch，现状保留）"]
    ver_merge --> dispatch["Release(dispatch)：select-mode=publish →<br/>gate 现状放行 → pack → publish"]
    mode_publish --> pack
    pack["pack：pnpm build + changesets/action/pack"]
    pack --> pub_subs["publish：changesets/action/publish 子包<br/>（feature: pre:enter-alpha → --tag alpha；main → latest）"]
    pub_subs --> pub_root["根包：pnpm build + npm view 幂等 + pnpm publish<br/>（feature: --tag alpha；main: latest）"]
    pub_root --> alpha_ok["✅ alpha 发布完成（全自动，无人工）"]

    %% 正式版自动准备（新增自动链）
    alpha_ok --> prep["prepare-stable job（publish 成功后自动，仅 feature && mode=publish）<br/>source-sha = 本次已发布 alpha 的 github.sha；App token 创建/更新 PR + 开启 auto-merge(MERGE)<br/>① 从 origin/main 建 release-main 并 merge source-sha；source 已是 main 祖先时<br/>   目标版本全 <= main → 关闭过时 open PR + 删远端分支；否则仅在 main 之上对齐版本 + 重算账本<br/>② 冲突确定性处理：PACKAGE_FILES 取 feature / .changeset/pre/** 取 feature 或删除 /<br/>   .intent/review-state.json 取 feature 占位后重算；其它冲突 fail-closed<br/>③ 删 .changeset/pre/ → 剥离 prerelease → 版本不倒退；仅对本轮变化的包做 npm view 撞车检查<br/>④ review-state 并集 + hash 匹配 + recordReviewOutcomes(base=merge-base) + 孤儿清理<br/>⑤ 校验：snapshot 全匹配、默认与 --base origin/main 两视角 0 pending、<br/>   main-guard、feature-diff-guard<br/>⑥ 提交 → force-with-lease 推送 release-main → 创建/更新 PR（Tested-Source-SHA）"]
    prep --> stable_pr["open PR：release-main → main（body 含 Tested-Source-SHA）<br/>CI/Check Skills 自动运行（App token 无 action_required）<br/>启用 auto-merge（mergeMethod = MERGE）"]

    %% 正式版人工唯一操作
    stable_pr --> human["👤 唯一人工操作：审核并 Approve 正式版 PR<br/>（批准后 auto-merge 自动以 merge commit 合并；<br/>请勿手动 Squash/Rebase）"]
    human --> main_push["main push（merge commit，含 feature 历史）"]
    main_push --> main_pub["Release(push main)：select-mode=publish → gate 等 ci → pack → publish latest"]
    main_pub --> latest_ok["✅ 正式版发布完成（全自动，无 sync-baseline job）"]
    main_push -.->|"若 main 因 sync:main 等推进"| refresh["refresh-stable-pr job：若存在 open release-main PR，按其 Tested-Source-SHA<br/>重算（source 已在 main 中：仅对齐版本+账本，或过时则关闭 PR+删分支）并 force-update；无 PR 则 no-op"]
    refresh -.-> stable_pr
    main_pub -.-> next_alpha["下一次 feature 版本提交时 ci:version 内 alignBaseline 自动对齐 main 基线"]

    class dev_push,human manual
    class ci_pass,alpha_ok,latest_ok success
    class ci_block,gate_fail fail
    class ci_guard,prep,refresh guard
```

> `workflow_dispatch` 通道保持现状（D4）：`gate` 对 dispatch 直接放行，作为 alpha 发布链路的必需例外（version job 用 `github.token` 合并后 push 不触发 workflow，需 dispatch 补发）；同时保留「人工担责发布」语义，不增加 `confirm` 输入或 environment 保护。

---

## 二、版本号规则

| 场景 | 当前版本 | changeset 类型 | 结果 |
| --- | --- | --- | --- |
| alpha bump（pre 模式） | `0.0.1` | patch | `0.0.2-alpha.0` |
| alpha bump（pre 模式） | `0.0.1` | minor | `0.1.0-alpha.0` |
| alpha bump（pre 模式） | `0.0.2-alpha.0` | patch | `0.0.2-alpha.1`（pre 计数递增，主数字不变） |
| alpha bump（pre 模式） | `0.1.0-alpha.0` | minor | `0.2.0-alpha.0`（基版本变化，pre 计数从 0 起） |
| alpha bump（pre 模式） | `1.5.0-alpha.0` | minor | `1.5.0-alpha.1`（main 基线 `1.4.0` 本轮已升过一次，后续 minor 只递增计数） |
| alpha bump（pre 模式） | `1.4.1-alpha.1` | minor | `1.5.0-alpha.0`（基版本升高，pre 计数从 0 起） |
| alpha bump（pre 模式） | `1.5.0-alpha.0` | major | `2.0.0-alpha.0`（major 升基版本，pre 计数同样从 0 起） |
| 正式版合并剥离 | `0.0.2-alpha.0` | — | `0.0.2`（数字不变，剥 prerelease） |

- `ci:version` 第一步 `scripts/alignBaseline.ts`：读取 `origin/main` 稳定版，把 feature 中落后/同基且带 prerelease 的 `PACKAGE_FILES` 版本对齐到 main 并删除旧 `.changeset/pre/`（main 无归档时）；输出 `.cache/align-baseline.json` 版本快照。feature 基版本已高于 main（周期中）时不动。
- `scripts/bumpRoot.ts` 以**对齐后快照**（而非 git HEAD）判断子包真实 bump 类型，再按**根包自身** pre 计数计算根包版本：
  - 根包按子包最高 bump 类型相对 main 稳定基线推进；pre 内基版本不变时计数 +1，基版本变化时从 0 起；正式版剥离 prerelease 不再额外 bump 且不低于 main 基线。
  - 例：main `1.8.0`、eslint-rules 对齐后 `0.4.0`，本轮 patch → `0.4.1-alpha.0`（不会被误判为 minor）；根包 → `1.8.1-alpha.0`。
- 正式版准备（`prepareReleasePr` / CI `prepare-stable`）把 `PACKAGE_FILES` 的 prerelease 后缀剥离成稳定版；只对**本轮实际变化**（稳定目标版本 > main 对应版本）的包做 `npm view` 撞车检查，未变化（等于 main 已发布版本）的包跳过；若等值稳定版已存在于 npm 则中止（撞车兜底）。

## 三、守卫与自动流程

| 能力 | 位置 | 作用 |
| --- | --- | --- |
| `verifyReleasePlan.ts` | `ci.yml`（push 与 PR） | 始终校验 `.changeset/*.md` frontmatter 不引用根包 `@pawover/kit`；`main` 出现待消费 changeset 直接失败（D5）；changeset status 任何失败 fail-closed；无待消费时拦截无 changeset 的子包源码变更（删 tag 豁免）：仅当区间内存在真正的 version 提交（删除根 `.changeset/*.md`、变更均为发版元数据，且满足：至少一个 `PACKAGE_FILES` 的 `version` 相对父提交实际变化，**或**被删除的根 changeset 全部为空 changeset（`changeset add --empty` 的 `---\n{}\n---`，声明无需发版，不产生版本变化）；`.changeset/pre/**` 与 README 不算消费证据）且其后无新源码改动时放行；`release-main` 正式版 PR 放行；基准用 merge-base（仅 main 树等于 feature 某 first-parent 祖先树且历史分叉的并行 squash 过渡态回退 main 树） |
| `check:changesets` | `pnpm check:changesets` → `verifyReleasePlan.ts --frontmatter-only` | 快速 frontmatter 校验，供 `test:ci` 第一步与 pre-push 使用（原 `checkChangesets.ts` 已并入） |
| `alignBaseline.ts` | `ci:version` 第一步 | 对齐 main 稳定版基线并输出快照、清理旧 `.changeset/pre/`；取代已删除的 `syncBaseline.ts` / `sync-baseline` job |
| `bumpRoot.ts` | `ci:version`（`changeset version` 之后） | 根包版本按对齐后快照计算 + 硬校验子包变 ⇒ 根包变（原 `verifyRelease.ts` 已删除） |
| `recordVersionReview.ts` | `ci:version` 末尾（env `INTENT_REVIEW_BASE` 门控） | 版本 PR 的 intent 审查结论自动记录，随 action 提交进入版本 PR |
| `releaseReviewState.ts` | `prepareReleasePr` / `release:merge` | review-state 并集、按实际文件 sha256 逐条选择、孤儿 source 清理、snapshot 审计、main 侧有效记录保留校验（删除文件必须走正常审查记录，不自动改写为 null） |
| `prepareReleasePr.ts` + `releasePrepareCore.ts` | `release.yml` 的 `prepare-stable` / `refresh-stable-pr`（自动）；本地 `release:merge` 调试 | 正式版自动准备：临时 `release-main` = `origin/main` + merge 已发布 `source-sha`；自动解决 PACKAGE_FILES（取 feature）/ `.changeset/pre/**`（取 feature 或删）/ `.intent/review-state.json`（占位后重算）；其它冲突 fail-closed；清归档 → 剥版本 → 撞车/版本不倒退 → review-state 重算与两视角 0 pending → main-guard/feature-diff-guard → 提交 → `--force-with-lease --no-verify` 推送 → App token 创建/更新 PR + 开启 auto-merge（MERGE，REST 小写 merge / GraphQL 大写归一，竞态重新 GET 复核）；任何来源下稳定目标版本全 ≤ main → stale/no-op（关闭过时 open PR + 删远端分支，不提交空版本 PR）；source 已在 main 中且目标更高 → 对齐版本/账本 |
| `pruneReleases.ts` | `release.yml` 的 `prune-releases`（`publish` 成功后自动）；本地 `pnpm prune:releases` | 发布成功后清理旧 GitHub Release 与 git tag：每个已知发布包（`SUB_PACKAGES` 包名，另兼容根包 `@pawover/kit`）各保留最新 1 个稳定版 + 最新 1 个预发布版（semver 最大者），其余 Release 连同对应 tag（含无 Release 的孤儿旧 tag）一并删除；无法解析或非已知包名的 tag/Release 原样保留；默认 dry-run，`--apply` 才删除，404 幂等忽略、其它错误 fail-closed。只删 GitHub Release/tag，不影响 npm 已发布版本与安装 |
| `release:merge` 防撞车 | `prepareReleasePr` / `releaseMerge` | 剥离后版本已发布 → 停止 |
| `sync:main` | 本地人工（非正式版链路） | 非发布文档同步到 main（版本保持 main 侧，人工合并 PR）；与 release 准备共享 Git/API/审查记录核心；前置校验：必须在 feature 分支、工作区干净、无未完成合并、本地与 origin/feature 同步（领先放行/落后或分叉拒绝）、无未消费 changeset；不启用 auto-merge |

## 四、分支保护与合并方式

| 分支 | 状态检查 | 其他 |
| --- | --- | --- |
| `main` | `ci`（strict: false） | **必须经 PR 且 1 个批准（required_approving_review_count=1，dismiss_stale_reviews=true）**；禁强推 + 禁删除 + enforce_admins |
| `feature` | `ci`（strict: false） | 禁删除 + **禁强推**（`allow_force_pushes` 已关闭）；enforce_admins=false |

**合并方式**：
- 正式版 `release-main → main`：**人工唯一操作 = 审核并 Approve 正式版 PR**；CI 创建/更新 PR 时已调用 `enablePullRequestAutoMerge(mergeMethod = MERGE)`，批准后 GitHub 自动以 **merge commit** 合并（保留 feature 历史、推进 merge-base，消除周期性分叉冲突；**不要手动 Squash / Rebase**）。PR 被 force-push 刷新后若之前已批准，`dismiss_stale_reviews` 会撤销旧批准，需重新审核批准（auto-merge 保持开启）。
- `sync-main → main`：非发布同步，不启用 auto-merge，人工审查后合并（同样应使用 merge commit）。
- alpha 的 Version PR 仍由 version job 用 `--squash` 自动合并（不受影响）。
- `release-main` 由 CI 每次从 `origin/main` 重新生成并 force-with-lease 更新；`source` 已是 main 祖先时不再 merge，仅对齐版本/账本；任何来源下若目标稳定版都不高于 main（无稳定版本可发布 / PR 已过时）则按 stale/no-op 自动关闭 open PR 并删除远端 `release-main` 分支（dry-run 仅日志），不会创建空版本 PR。

## 五、PR 形态汇总

| PR | head → base | 创建者 | 内容 | 合并方式 |
| --- | --- | --- | --- | --- |
| Version Packages（alpha） | `changeset-release/feature` → `feature` | version job（bot/App token） | 版本 bump 提交（含 alignBaseline + bumpRoot + recordVersionReview） | **version job 等 CI 绿后自动 squash 合并 + dispatch 发布**（仅 feature） |
| 正式版发布 | `release-main` → `main` | `prepare-stable`（App token 自动） | 已测 alpha 内容 + 稳定版版本号 + 清理归档 + 重算 review-state | **人工唯一操作：审核并 Approve**（auto-merge 以 merge commit 自动合并） |
| 非发布同步 | `sync-main` → `main` | `pnpm sync:main`（本地人工） | 文档等非发布内容（版本保持 main 侧） | **人工合并（不启用 auto-merge；按 merge commit 合并）** |

## 六、常见问题与异常处理

| 现象 | 原因 | 处理 |
| --- | --- | --- |
| alpha push 后没发布 | CI 红 / version PR CI 红 / publish 失败 | 看具体 run 日志修正后重新 push；alpha 链路本身全自动，无需人工 dispatch |
| Release run 失败：CI failed (cancelled) | 同 ref 连续 push 时旧 CI 被 `cancel-in-progress` 取消（正常） | 看最新 push 的 run |
| version PR 的 CI 显示 `action_required` | App token 不可用回退到 `github.token` 创建 PR | 检查 `RELEASE_APP_CLIENT_ID`（或 `RELEASE_APP_ID`）/ `RELEASE_APP_PRIVATE_KEY`；详见 `docs/agents/release-app.md` |
| 正式版 PR 未自动出现/更新 | `prepare-stable` 失败（预期冲突/校验失败）或尚无 alpha 发布（mode≠publish） | 查看 `prepare-stable`（或 `refresh-stable-pr`）日志；常见为未预期源码冲突（main 有绕过 feature 的改动，需先同步回 feature）或版本撞车（需先在 feature 触发新 alpha） |
| 正式版 PR 出现冲突/无法合并 | main 在 PR 打开后因 sync:main 等推进 | 正常会自动触发 `refresh-stable-pr` 刷新（按 PR 的 `Tested-Source-SHA` 重建：对齐版本 + 重算账本）；若 PR 已过时（无更高稳定版目标版本，含 source 已在 main 中）自动关闭 PR 并删除远端 `release-main`；无需人工改文件 |
| 正式版 PR 开启 auto-merge 失败 | App token 缺 `pull-requests:write` 或 PR 已用 SQUASH/REBASE 方式开启 auto-merge | `prepare-stable` / `refresh-stable-pr` fail-closed 明确报错；检查 App 权限，关闭错误方式的 auto-merge 后重试 |
| PR 已批准后又被刷新 | `refresh-stable-pr` / 下一次 alpha 发布 force-update 了 PR head，`dismiss_stale_reviews=true` 撤销旧批准 | 重新审核并 Approve（auto-merge 仍开启，批准即自动合并） |
| `prepare-stable` 报白名单外待审项 | feature 有未记录审查的真实源码/skill 改动 | 按 intent 流程在 feature 记录审查结论并重新发布 alpha，再自动准备正式版 |
| 正式版 PR 合并后没发版 | 剥离后版本已存在（幂等跳过）或 main CI 未绿 | 检查版本号与 npm 记录；查 main push 的 CI/Release run |

**应急手动预发布**（alpha 发布环节异常中断时，等价 CI publish 通道，非常规流程）：

```sh
pnpm pre:enter-alpha && pnpm build && pnpm changeset publish && git push --tags
# 根包单独发（feature 用 --tag alpha）：
pnpm publish --no-git-checks --access public --tag alpha
```

**`workflow_dispatch` 通道（保持现状）**：`gh workflow run release.yml --ref feature` 可跳过 CI gate 直接发布，语义为「人工担责发布」。此通道是 version job 自动链路的必需例外（`github.token` 合并 push 不触发 workflow），不增加 `confirm` 输入或 environment 保护。

**Release/tag 清理（发布后自动 + 手动）**：

- 自动：`.github/workflows/release.yml` 的 `prune-releases` job 在 `publish` 成功且 `select-mode.mode == publish` 时运行（feature alpha 发布与 main 正式版发布后都会执行；`mode=none` / publish skipped 时不跑），使用 `github.token`（`contents: write`）执行 `node scripts/pruneReleases.ts --apply`。
- 策略：**发版之后只保留最新**——保留集合仅由**已发布（非 draft）Release** 计算：每个已知发布包各保留最新 1 个稳定版 + 最新 1 个预发布版（各自 semver 最大者）；其余属于已知包的 Release（含 draft）连同对应 git tag 一并删除，所有不在保留集合的已知包 tag（含无 Release 的孤儿 tag，无论新旧）也删除；无法解析或非已知包名的 tag/Release 原样保留并打印忽略计数。
- 手动：`pnpm prune:releases`（默认 dry-run，只打印每包保留项与将删 Release/tag 数量/摘要，不发任何写请求）；`pnpm prune:releases --apply`（实际删除；可加 `--repo owner/name`，token 取 `GH_TOKEN`，本地缺失回退 `gh auth token`）。删除的只是 GitHub Release 与 git tag，**不影响 npm 已发布版本与用户安装**；只删与已知包名匹配的 tag/Release，未知 tag 不动；Release 删除的 404 与 tag 删除的 404 / 明确「引用不存在」422 视为已不存在（幂等忽略），429 / 403 限流 / 5xx 有界退避重试（单次最多 3 次重试、累计退避等待上限 60s），其它非 2xx fail-closed 并报进度。存量一次性清理以执行前 dry-run 计划为准（当前为 97 个 Release 及其 97 个 tag：将删 84+84、保留 13+13），需手动 `--apply`（合并后由协调者执行）。

## 七、运营速查

| 操作 | 命令 / 入口 |
| --- | --- |
| 生成变更说明 | `pnpm changeset` |
| 发布 alpha（自动） | `git push origin feature`（后续全自动） |
| 发布正式版（唯一人工操作） | 等待 alpha 发布后 CI 自动生成/更新 `release-main → main` PR（已开启 auto-merge）→ **审核并 Approve**（自动以 merge commit 合并；不要手动 Squash/Rebase） |
| 正式版本地调试 | `pnpm release:merge`（默认 dry-run 只校验，不推送/不开 PR）；`--skip-npm-check` 仅 dry-run 离线调试用；`pnpm release:merge --apply` 才推送并创建/更新 PR；正常发布不需要 |
| 刷新正式版 PR | 自动（下一次 alpha 发布 / main 推进 `refresh-stable-pr`）；本地应急 `node scripts/prepareReleasePr.ts --refresh --base origin/main --push --pr` |
| 非发布内容同步到 main | `pnpm sync:main` → 人工合并 `sync-main → main` PR |
| 清理旧 GitHub Release/tag | 发布成功后自动（`prune-releases` job）；手动 `pnpm prune:releases`（dry-run）→ `pnpm prune:releases --apply`（每包保留最新稳定 + 最新预发布；不影响 npm 版本） |
| 稳定版基线回推 | 无需手工：下一次 alpha 的 `ci:version` 内 `alignBaseline.ts` 自动对齐 main 基线并清理旧归档 |
| 手动预发布（应急） | 见上「应急手动预发布」 |
