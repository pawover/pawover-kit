# GitHub App 配置与故障排查

本仓库使用 GitHub App `pawover-kit-release` 创建版本 PR 与正式版发布准备 PR，避免 `github-actions[bot]` 创建的 PR 其 workflow run 停在 `action_required` 等待人工批准。

> 当前分工：`version` job 用该 App token 创建 alpha Version PR；`prepare-stable` / `refresh-stable-pr` job 用同一 App 凭据（`contents:write` + `pull-requests:write`）推送 `release-main`、创建/更新正式版 PR、开启 auto-merge（merge commit）并让 PR CI 自动运行；checkout `persist-credentials: false`，push 凭据仅通过 step 级 `GH_TOKEN` + 临时 `GIT_ASKPASS` 注入，不落盘 `.git/config`。身份、version 合并与 dispatch 的现状（D4）未改变；main 分支保护为「PR + 1 批准 + required ci」。

## 一、App 信息

| 项 | 值 |
| --- | --- |
| App 名称 | `pawover-kit-release` |
| Client ID | `Iv23li75vqj0U4UhZdiv` |
| App ID | `5845739`（兼容保留，可删除） |
| 仓库 secrets | `RELEASE_APP_CLIENT_ID`、`RELEASE_APP_PRIVATE_KEY`；`RELEASE_APP_ID` 兼容保留 |
| 权限 | `Contents: write`、`Pull requests: write` |

## 二、回退链

版本 PR 创建 token 的优先级：

1. **App installation token**（推荐）：`actions/create-github-app-token@v3` 使用 `RELEASE_APP_CLIENT_ID` 与 `RELEASE_APP_PRIVATE_KEY` 生成；若 `RELEASE_APP_CLIENT_ID` 缺失则回退到 `RELEASE_APP_ID`（兼容保留）。
2. **PAT**：`secrets.RELEASE_PR_TOKEN`（若配置）。App token 不可用时回退到此，并输出 `::warning::`。
3. **`github.token`**：最后兜底。此 token 创建的 PR 其 workflow run 会停在 `action_required`，feature 通道的自动合并将失败。

判断逻辑在 `.github/workflows/release.yml` 的 `Choose token for version PR` 步骤（创建 token 的步骤名为 `Create GitHub App token`）：

```bash
if [ -n "$APP_TOKEN" ]; then
  token="$APP_TOKEN"
elif [ -n "$PAT_TOKEN" ]; then
  token="$PAT_TOKEN"
else
  token="${{ github.token }}"
  echo "::warning::未配置 RELEASE_APP_CLIENT_ID（或 RELEASE_APP_ID）/RELEASE_APP_PRIVATE_KEY 与 RELEASE_PR_TOKEN：version PR 退回 github.token 创建，其 workflow run 会停在待人工批准状态（action_required），feature 通道的自动合并将失败。"
fi
```

## 三、私钥轮换

1. 在 GitHub App 设置页生成新私钥（会下载 `.pem` 文件，App 的 `Key pairs` 页面会保留新 key 并列出所有已生成 key）。
2. 更新仓库 secret `RELEASE_APP_PRIVATE_KEY` 为新私钥内容。
3. 在 App 的 `Key pairs` 页面手动删除旧 key（旧 key 不删除仍可继续生成 token，多把 key 可并存）。

**注意**：私钥包含换行符，直接粘贴整个 `.pem` 文件内容到 secret 值。

## 四、`action_required` 排查

若版本 PR 的 CI 显示 `action_required`：

1. **检查 token 来源**：在 Release workflow run 的 `Choose token for version PR` 步骤日志中查看使用了哪个 token。
   - 若显示 `using GitHub App installation token`：App 配置正常，问题在其他地方。
   - 若显示 `回退 secrets.RELEASE_PR_TOKEN`：App token 生成失败，检查 `RELEASE_APP_CLIENT_ID`（或 `RELEASE_APP_ID`）与 `RELEASE_APP_PRIVATE_KEY`。
   - 若显示 `退回 github.token`：未配置 App 与 PAT，需配置。

2. **检查 App 安装状态**：确认 App `pawover-kit-release` 已安装到个人账号 `pawover`（`target_type=User`），且权限包含 `Contents: write` 与 `Pull requests: write`。

3. **检查私钥格式**：`RELEASE_APP_PRIVATE_KEY` 必须包含完整的 PEM 内容（含 `-----BEGIN RSA PRIVATE KEY-----` 与 `-----END RSA PRIVATE KEY-----`）。

4. **人工批准**：若 token 来源为 `github.token`，`github-actions[bot]` 创建的 PR 其 workflow run 会停在 `action_required` 等待人工批准（具体审批行为取决于仓库 Actions 设置）。可在 Actions 页手动批准该 PR 的 workflow run，或配置 `RELEASE_APP_CLIENT_ID` / `RELEASE_APP_PRIVATE_KEY` 让 App 创建 PR（App token 创建的 PR 不出现该状态）。

## 五、合并与 dispatch 的 token 选择

**关键约束**：合并版本 PR 与 `workflow run` dispatch 必须使用 `github.token`，而非 App installation token。

原因：App/PAT 合并产生的 push 会再触发一次 `release.yml` 的 push 通道，与随后的 dispatch 双跑。`github.token` 触发的合并 push 不产生 workflow run（GitHub 既有规则），dispatch 是例外。

相关配置在 `.github/workflows/release.yml` 的 `Wait for checks, merge, and publish` 步骤：

```yaml
env:
  # 合并与 dispatch 必须用 github.token：用 App/PAT 合并产生的 push 会再触发
  # 一次 release.yml 的 push 通道，与随后的 dispatch 双跑。
  GH_TOKEN: ${{ github.token }}
```

## 六、`workflow_dispatch` 通道语义（D4 保持现状）

`release.yml` 的 `gate` job 对 `workflow_dispatch` 事件直接放行（跳过 CI 校验），这是**有意的设计**，语义为「人工担责发布」。

- 任何有 `workflow_dispatch` 触发权（默认 write 协作者）的成员可 `gh workflow run release.yml --ref feature`，不经 CI 校验直接进入 pack → publish。
- 该 dispatch 通道是 version job 自动化链路的必需例外（合并版本 PR 后自动触发发布），但同样对人工开放；本次 CI 重构保持现状，不改 token/合并方式，不删除该通道与 gate 放行。
- **不增加 `confirm` 输入参数或 environment 保护**：发布决策由触发者担责，不通过机制强制确认。

此暗门在内部信任模型下风险中低，属于「CI 未绿即发布」的有意通道。

## 六之二、正式版发布自动准备（`prepare-stable` / `refresh-stable-pr`）

- **触发**：`prepare-stable` 仅在 `feature` 的 `publish` job 成功且 `select-mode.mode == publish` 时自动运行（每次 alpha 发布结束，无人工触发）；`refresh-stable-pr` 在 `push main` 且存在 open 的 `release-main → main` PR 时自动刷新（无 open PR 则 no-op）。
- **App token 与凭据不落盘**：两个 job 都用 `actions/create-github-app-token@v3` 凭现有 `RELEASE_APP_CLIENT_ID`（或兼容 `RELEASE_APP_ID`）/`RELEASE_APP_PRIVATE_KEY` 生成 token，权限 `contents:write` + `pull-requests:write`。`actions/checkout` 显式 `persist-credentials: false`（token 不写入 `.git/config`）；`pnpm install` 与脚本步骤仅在最终发布准备 step 通过环境变量拿到 `GH_TOKEN`；push/ls-remote 的认证由该 step 临时写入 `$RUNNER_TEMP` 的 `GIT_ASKPASS` 脚本从环境变量回显（`GIT_TERMINAL_PROMPT=0`、`GIT_CONFIG_COUNT=1` 禁用 credential.helper），token 不出现在命令行或日志。**不降级为 `github.token`**：若 App token 失败，job 显式失败（避免创建出停在 `action_required` 的 PR）。
- **脚本行为**：`node scripts/prepareReleasePr.ts --source-sha <已发布 alpha sha> --base origin/main --push --pr` 从 `origin/main` 临时建 `release-main`，merge 已发布提交；自动处理 `PACKAGE_FILES`（取 feature）、`.changeset/pre/**`（取 feature 或删除）、`.intent/review-state.json`（占位后按内容 hash 并集重算 + `recordReviewOutcomes` + 孤儿清理），清归档、剥 prerelease，**仅对本轮版本实际变化的包**做 `npm view` 撞车检查，校验两视角 0 pending / main-guard / feature-diff-guard，提交后 `force-with-lease --no-verify` 推送并以 App token 创建/更新 PR、调用 GraphQL `enablePullRequestAutoMerge(mergeMethod = MERGE)` 开启 auto-merge（已开启幂等返回；开启失败 fail-closed 报错）。其它路径冲突 fail-closed（不自动选边、不推送）。删除文件不会自动被账本视为已审（必须由 intent 审查记录 `{path:null}` 快照）。
- **`source` 已是 main 祖先（sync-main 等推进了 main）**：不执行 merge；目标稳定版（source 剥离 prerelease）全都不高于 main 对应版本 → 判定 PR 已过时，自动关闭 open PR 并删除远端 `release-main` 分支（exit 0 清晰日志）；否则在 `origin/main` 之上仅生成版本对齐 + review-state 重算的提交并刷新 PR。
- **无稳定版本可发布（非祖先路径同理）**：任何来源下若所有 `PACKAGE_FILES` 的稳定目标版本都 ≤ main 对应版本，统一按 stale/no-op 处理（日志「正式版 PR 已过时 / 无稳定版本可发布」；`--pr` 时关闭 open 正式版 PR 并删除远端 `release-main`，dry-run 仅日志），不会提交空版本 PR。删除远端分支返回 404/422 视为已清理，其它失败显式报错。
- **唯一人工操作**：审核并 **Approve** 正式版 PR（main 分支保护要求 PR + 1 批准）。CI 已开启 auto-merge（mergeMethod = MERGE），批准后自动以 **merge commit** 合并（不要手动 Squash/Rebase；PR 被 force-push 刷新后 `dismiss_stale_reviews` 会撤销旧批准，需重新审核批准）；合并后 main push 自动触发 latest 发布，无 `sync-baseline` job，下一次 alpha 的 `ci:version` 自动对齐基线。`sync-main → main` 不启用 auto-merge（人工审查合并）。
- **auto-merge 幂等与竞态**：`ensureAutoMerge` 按 REST 小写枚举 `merge | squash | rebase` 与 GraphQL 大写 `MERGE` 归一比较；已开启 `merge` → `already-enabled` 不调用 GraphQL；已开启 `squash/rebase` → fail-closed；GraphQL 返回「already enabled/in auto-merge」类错误时重新 GET PR 复核实际 mergeMethod 为 `merge` 才返回成功，否则抛错；GraphQL 成功但未确认 `mergeMethod=merge` 同样抛错。
- **排障**：`prepare-stable` 失败先看 job 日志中的冲突分类/校验信息；`refresh-stable-pr` 只在存在 open `release-main` PR 时工作，无 PR 输出「跳过刷新」属正常；`source` 已在 main 中或目标版本不高于 main 会按 stale 关闭过时 PR/删分支。`--refresh` 本地 dry-run 需要 `GH_TOKEN` 或可用 git credential（错误信息会明确提示）。App token 问题按第七节排查。

## 六之三、旧 Release/tag 自动清理（`prune-releases`）

- **触发**：`publish` 成功且 `select-mode.mode == publish` 时自动运行（feature alpha 与 main 正式版发布后都执行；`mode=none` / publish skipped 不跑），与 `prepare-stable` 互不依赖。
- **凭据**：使用 `github.token`（job 级 `permissions: { contents: write }`，env `GH_TOKEN: ${{ github.token }}`），**不用** App token；checkout `persist-credentials: false`，不跑 `pnpm install` / `build`，直接 `node scripts/pruneReleases.ts --apply`（Node 24 type-strip 直接导入 `scripts/packages.ts`）。
- **策略**：保留集合仅由已发布（非 draft）Release 计算：每个已知发布包各保留最新 1 个稳定版 + 最新 1 个预发布版（semver 最大者）；其余已知包 Release（含 draft）与不在保留集合的已知包 tag（含孤儿 tag）一并删除；无法解析或非已知包名的项原样保留。删除只影响 GitHub Release/tag，不影响 npm 已发布版本。
- **幂等与重试**：Release 删除 404、tag 删除 404 或明确「引用不存在」422 视为已不存在；429 / 403 限流 / 5xx 有界退避重试（单请求最多 3 次、整轮累计退避上限 60s，写请求间隔 500ms）；其它非 2xx fail-closed 并报进度。
- **手动**：`pnpm prune:releases`（默认 dry-run）→ `pnpm prune:releases --apply`（本地 token 回退 `gh auth token`）。存量一次性清理以执行前 dry-run 计划为准（当前 97 个 Release + 97 个 tag：将删 84+84、保留 13+13）。

## 七、故障排查速查

| 现象 | 可能原因 | 处理 |
| --- | --- | --- |
| version PR CI 显示 `action_required` | 使用 `github.token` 创建 PR | 配置 `RELEASE_APP_CLIENT_ID` 与 `RELEASE_APP_PRIVATE_KEY`，或人工批准 |
| `Create GitHub App token` 步骤失败 | App 未安装或权限不足 | 检查 App 安装状态与权限 |
| `Choose token for version PR` 显示回退 PAT | App token 生成失败 | 检查 `RELEASE_APP_PRIVATE_KEY` 格式 |
| `prepare-stable` 失败：App token 无法生成/权限不足 | App 未安装或缺少 `contents:write` + `pull-requests:write` | 检查 App 安装与权限；不会降级 `github.token` |
| `prepare-stable` 失败：未预期冲突或白名单外待审项 | main 有绕过 feature 的独立源码改动，或 feature 有未记录审查的改动（含未记录的删除） | 按日志修复 feature 流程并记录审查结论后重新 alpha 发布，自动重试 |
| `prepare-stable` 失败：开启 auto-merge 失败 | App token 缺 `pull-requests:write`，或 PR 已以 SQUASH/REBASE 方式开启 auto-merge | 关闭错误方式的 auto-merge / 修权限后重试；脚本 fail-closed 不静默成功 |
| 正式版 PR 已批准后又被刷新 | `refresh-stable-pr` / 下一次 alpha force-update 了 PR head，`dismiss_stale_reviews` 撤销旧批准 | 重新审核并 Approve（auto-merge 保持开启） |
| 合并后触发两次 Release run | 使用 App/PAT 合并 | 确认合并步骤使用 `github.token` |
