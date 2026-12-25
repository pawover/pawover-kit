# GitHub App 配置与故障排查

本仓库使用 GitHub App `pawover-kit-release` 创建版本 PR 与正式版发布准备 PR，避免 `github-actions[bot]` 创建的 PR 其 workflow run 停在 `action_required` 等待人工批准。

> 当前分工：`version` job 用该 App token 创建 alpha Version PR；`prepare-stable` / `refresh-stable-pr` job 用同一 App 凭据（`contents:write` + `pull-requests:write`）推送 `release-main`、创建/更新正式版 PR 并让 PR CI 自动运行。身份、合并与 dispatch 的现状（D4）未改变。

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
- **App token**：两个 job 都用 `actions/create-github-app-token@v3` 凭现有 `RELEASE_APP_CLIENT_ID`（或兼容 `RELEASE_APP_ID`）/`RELEASE_APP_PRIVATE_KEY` 生成 token，权限 `contents:write` + `pull-requests:write`；checkout 使用该 token 以便 push `release-main`，`GH_TOKEN` 供 `scripts/prepareReleasePr.ts` 调 GitHub API 创建/更新 PR。**不降级为 `github.token`**：若 App token 失败，job 显式失败（避免创建出停在 `action_required` 的 PR）。
- **脚本行为**：`node scripts/prepareReleasePr.ts --source-sha <已发布 alpha sha> --base origin/main --push --pr` 从 `origin/main` 临时建 `release-main`，merge 已发布提交；自动处理 `PACKAGE_FILES`（取 feature）、`.changeset/pre/**`（取 feature 或删除）、`.intent/review-state.json`（占位后按内容 hash 并集重算 + `recordReviewOutcomes` + 孤儿清理），清归档、剥 prerelease、`npm view` 撞车检查，校验两视角 0 pending / main-guard / feature-diff-guard，提交后 `force-with-lease --no-verify` 推送并以 App token 创建/更新 PR。其它路径冲突 fail-closed（不自动选边、不推送）。
- **唯一人工操作**：审核并合并正式版 PR（必须选择 **Create a merge commit**）；合并后 main push 自动触发 latest 发布，无 `sync-baseline` job，下一次 alpha 的 `ci:version` 自动对齐基线。
- **排障**：`prepare-stable` 失败先看 job 日志中的冲突分类/校验信息；`refresh-stable-pr` 只在存在 open `release-main` PR 时工作，无 PR 输出「跳过刷新」属正常。App token 问题按第七节排查。

## 七、故障排查速查

| 现象 | 可能原因 | 处理 |
| --- | --- | --- |
| version PR CI 显示 `action_required` | 使用 `github.token` 创建 PR | 配置 `RELEASE_APP_CLIENT_ID` 与 `RELEASE_APP_PRIVATE_KEY`，或人工批准 |
| `Create GitHub App token` 步骤失败 | App 未安装或权限不足 | 检查 App 安装状态与权限 |
| `Choose token for version PR` 显示回退 PAT | App token 生成失败 | 检查 `RELEASE_APP_PRIVATE_KEY` 格式 |
| `prepare-stable` 失败：App token 无法生成/权限不足 | App 未安装或缺少 `contents:write` + `pull-requests:write` | 检查 App 安装与权限；不会降级 `github.token` |
| `prepare-stable` 失败：未预期冲突或白名单外待审项 | main 有绕过 feature 的独立源码改动，或 feature 有未记录审查的改动 | 按日志修复 feature 流程后重新 alpha 发布，自动重试 |
| 合并后触发两次 Release run | 使用 App/PAT 合并 | 确认合并步骤使用 `github.token` |
