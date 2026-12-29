# `info-tracker` 2026-12-29 运行记录：四源增量、OpenCode Go 定价与 OMP v19.8.16 摘录

> Source: `.agents/skills/info-tracker/state/runs/20261229T120115.715060Z.json`；对应上游 GitHub Releases、`https://opencode.ai/go/`、GitHub Copilot 定价文档与 GitHub Blog Changelog
> Collected: 2026-12-29
> Published: 2026-12-24 to 2026-12-29

## 1. 运行总览

- `run_at` = `2026-12-29T12:01:15.715060+00:00`，`result_path` = `/home/cpf/code-inside/agc/.agents/skills/info-tracker/state/runs/20261229T120115.715060Z.json`。
- 四个来源 `status` 均为 `ok`，`errors` 均为空：`releases`、`github_copilot_pricing`、`github_copilot_changelog`、`opencode_go_pricing`。

## 2. Releases：10 仓 91 条

| 仓库 | 条数 | 版本跨度 |
| --- | ---: | --- |
| `backnotprop/plannotator` | 16 | `v0.29.53` .. `v0.29.61` |
| `openai/codex` | 20 | `rust-v0.181.0-alpha.15` .. `rust-v0.181.0-alpha.34` |
| `anthropics/claude-code` | 1 | `v2.1.358` |
| `code-yeongyu/oh-my-openagent` | 15 | `v5.1.189` .. `v5.1.203` |
| `Yeachan-Heo/oh-my-codex` | 28 | `v0.28.5` .. `v0.32.0` |
| `earendil-works/pi` | 1 | `v1.12.0` |
| `deepseek-ai/deepseek-harness` | 4 | `dsh-v0.4.0-alpha.2` .. `dsh-v0.4.0-rc.2` |
| `sst/opencode` | 2 | `cli-rs-v0.1.0-preview.10` .. `v2.7.0` |
| `Yeachan-Heo/oh-my-claudecode` | 3 | `v5.29.2` .. `v5.30.1` |
| `can1357/oh-my-pi` | 1 | `v19.8.16` |

### `can1357/oh-my-pi` `v19.8.16`

- `published_at` = `2026-12-29T03:30:19Z`，`prerelease` = `false`，https://github.com/can1357/oh-my-pi/releases/tag/v19.8.16
- 发布说明关键原文条目：
  - `recover shortened tool output after SnapCompact`（#23419）
  - `Added ContextSnapshot.archiveFrames to show how many snapcompact archive frames were included in the request that produced a reply`（#24363）
  - `Codex usage reports now show the purchased credit balance, whether those credits can still be used, and whether the plan reports any included usage remaining. These details are available through UsageReport.credits, the auth broker and gateway /v1/usage endpoint, and omp usage --json`（#23397）
  - `Codex usage reports now distinguish an unavailable cache-read count from a reported count of zero`（#23211）
  - `Codex now retries interrupted gateway streams if no output has been delivered, instead of ending the turn immediately`（#24654）
  - `Large streamed tool calls, such as write and edit, now stay responsive with the Google Interactions provider`（#24639）
  - `Antigravity CLI setup no longer times out while the managed download is progressing. Startup and initialization still have a timeout.`（#24637）
  - `Antigravity CLI follow-up side requests no longer incorrectly hit the 150,000-byte replay limit after an earlier side chat is deleted`（#24455）
  - `Added StepFun China (stepfun-cn) and Step Plan (stepfun-plan, stepfun-plan-cn) providers, plus step-5 and deepseek-v4.1-flash on stepfun. Step 5 Preview reports its documented 64K output limit and 0.1 cache-read price`（#24500）
  - `Cancelling conversation compaction no longer triggers a follow-up summary request`（#24620）
  - `When Bun’s fetch loses a connection before receiving a response, the error now reports the elapsed time and request body size instead of showing only ECONNRESET`（#19513）

### 其他仓库要点

- `backnotprop/plannotator`：16 条，`v0.29.53` 至 `v0.29.61`。
- `openai/codex`：20 条均为 `rust-v0.181.0-alpha.15` 至 `rust-v0.181.0-alpha.34` 预发布。
- `sst/opencode`：`cli-rs-v0.1.0-preview.10` 与 `v2.7.0`。
- `deepseek-ai/deepseek-harness`：`dsh-v0.4.0-alpha.2` 至 `dsh-v0.4.0-rc.2`。
- 其余 `anthropics/claude-code v2.1.358`、`code-yeongyu/oh-my-openagent v5.1.189`–`v5.1.203`、`Yeachan-Heo/oh-my-codex v0.28.5`–`v0.32.0`、`earendil-works/pi v1.12.0`、`Yeachan-Heo/oh-my-claudecode v5.29.2`–`v5.30.1`。

## 3. OpenCode Go 定价 diff 原文

```diff
-SubQ Savant 1.4Limited regions | 7,020 28,100 Go: 7,020; Go Plus: 28,100 | $30 $120 Go: $30; Go Plus: $120
+SubQ Savant 1.4Limited regions | 14,000 56,100 Go: 14,000; Go Plus: 56,100 | $60 $240 Go: $60; Go Plus: $240
-SubQ Savant 1.5Limited regions | 7,020 28,100 Go: 7,020; Go Plus: 28,100 | $30 $120 Go: $30; Go Plus: $120
+SubQ Savant 1.5NewLimited regions | 14,000 56,100 Go: 14,000; Go Plus: 56,100 | $60 $240 Go: $60; Go Plus: $240
-Hy4 flash | 60,700 121,000 Go: 60,700; Go Plus: 121,000 | $100 $200 Go: $100; Go Plus: $200
+Hy4.1 flash | 60,700 121,000 Go: 60,700; Go Plus: 121,000 | $100 $200 Go: $100; Go Plus: $200
```

- `SubQ Savant 1.4` 与 `SubQ Savant 1.5` 的每 5 小时预估请求数与月度使用金额上限全部翻倍（Go `7,020`/`$30` → `14,000`/`$60`；Go Plus `28,100`/`$120` → `56,100`/`$240`）；`SubQ Savant 1.5` 标签为 `NewLimited regions`。
- `Hy4 flash` 更名为 `Hy4.1 flash`，额度数值不变（Go `60,700`/`$100`；Go Plus `121,000`/`$200`）。

## 4. GitHub Copilot 定价与 Changelog

- `github_copilot_pricing`：`changes` 为空（无变化）。
- `github_copilot_changelog`：新增 1 篇，`published_at` = `2026-12-24T19:35:18Z`，`title` = `Automations cron trigger and more in Copilot for JetBrains`，URL `https://blog.github.com/changelog/2026-12-24-automations-cron-trigger-and-more-in-copilot-for-jetbrains/`，id `/changelog/2026-12-24-automations-cron-trigger-and-more-in-copilot-for-jetbrains`。
- 公告要点：
  - Continue an inline chat in Copilot Chat。
  - 以 cron trigger 在 preview 中安排与停止 automations。
  - 远程连接任一侧都可发起新会话（`Allow creating new sessions` 默认开启）。
  - Review agent requests（`Comment` / `Copy Command`）。
  - 响应 MCP elicitation 请求。
  - 在 `Settings > GitHub Copilot > Network` 的 `No proxy for` 中排除内部主机，使自定义 HTTP proxy 之外的内部 MCP server 直连。
  - 体验改进：agent mode picker 中出现 `Autopilot`；`Try again` 重连远程环境不丢当前会话；`Tools > GitHub Copilot` 的 `Load Copilot Sessions` 导入旧会话。
  - `Changed`：Assisted approvals 在 Copilot agent sessions 正式 GA；共享远程访问会话在 IDE 重启后保持并可在另一设备打开时恢复；企业托管设置启用 sandbox 会禁用 local harness。
