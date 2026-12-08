# info-tracker 2026-12-08 运行记录与 Copilot Changelog 摘录

> Source: `.agents/skills/info-tracker/state/runs/20261208T121059.296530Z.json`（含 GitHub Releases、`github/docs`、OpenCode Go、GitHub Blog Copilot Changelog，2026-12-08）
> Collected: 2026-12-08
> Published: 2026-12-08

## 1. 运行元信息与来源状态

- `run_at`: `2026-12-08T12:10:59.296530+00:00`
- `releases`: `status: "ok"`, `changes: 18`, `errors: []`
- `github_copilot_pricing`: `status: "ok"`, `changes: 1`, `errors: []`
- `opencode_go_pricing`: `status: "ok"`, `changes: 1`, `errors: []`
- `github_copilot_changelog`: `status: "ok"`, `changes: 83`（`added: 9`, `modified: 74`）, `errors: []`
- 本轮无新发布的 8 个跟踪仓库：`earendil-works/pi`、`code-yeongyu/oh-my-openagent`、`headroomlabs-ai/headroom`、`PrimeIntellect-ai/prime-agent`、`deepseek-ai/deepseek-harness`、`Yeachan-Heo/oh-my-claudecode`、`Gaurav-Gosain/tuios`、`Gaurav-Gosain/sip`。

## 2. Releases 清单（18 条）

- `openai/codex` | `rust-v0.176.0-alpha.35` | `2026-12-07T14:10:42Z` | prerelease | `https://github.com/openai/codex/releases/tag/rust-v0.176.0-alpha.35`（notes: `Release 0.176.0-alpha.35`）
- `backnotprop/plannotator` | `v0.29.23` | `2026-12-07T15:59:22Z` | `https://github.com/backnotprop/plannotator/releases/tag/v0.29.23`
- `Yeachan-Heo/oh-my-codex` | `v0.22.44` | `2026-12-07T16:19:36Z` | `https://github.com/Yeachan-Heo/oh-my-codex/releases/tag/v0.22.44`（#4346: `notepad_prune` removes complete expired entries）
- `openai/codex` | `rust-v0.176.0-alpha.36` | `2026-12-07T20:20:11Z` | prerelease | `https://github.com/openai/codex/releases/tag/rust-v0.176.0-alpha.36`（notes: `Release 0.176.0-alpha.36`）
- `Yeachan-Heo/oh-my-codex` | `v0.22.45` | `2026-12-07T20:48:35Z` | `https://github.com/Yeachan-Heo/oh-my-codex/releases/tag/v0.22.45`（#4349: `omx supervision` discovers live sessions via `~/.omx/projects/**/.omx/state/session.json`）
- `anthropics/claude-code` | `v2.1.339` | `2026-12-07T21:23:46Z` | `https://github.com/anthropics/claude-code/releases/tag/v2.1.339`
- `openai/codex` | `rust-v0.176.0-alpha.37` | `2026-12-07T22:36:11Z` | prerelease | `https://github.com/openai/codex/releases/tag/rust-v0.176.0-alpha.37`（notes: `Release 0.176.0-alpha.37`）
- `backnotprop/plannotator` | `v0.29.24` | `2026-12-08T00:13:56Z` | `https://github.com/backnotprop/plannotator/releases/tag/v0.29.24`
- `openai/codex` | `rust-v0.176.0-alpha.38` | `2026-12-08T01:13:03Z` | prerelease | `https://github.com/openai/codex/releases/tag/rust-v0.176.0-alpha.38`（notes: `Release 0.176.0-alpha.38`）
- `can1357/oh-my-pi` | `v19.4.9` | `2026-12-08T03:24:50Z` | `https://github.com/can1357/oh-my-pi/releases/tag/v19.4.9`
- `openai/codex` | `rust-v0.176.0-alpha.39` | `2026-12-08T04:11:42Z` | prerelease | `https://github.com/openai/codex/releases/tag/rust-v0.176.0-alpha.39`（notes: `Release 0.176.0-alpha.39`）
- `Yeachan-Heo/oh-my-codex` | `v0.22.46` | `2026-12-08T06:05:02Z` | `https://github.com/Yeachan-Heo/oh-my-codex/releases/tag/v0.22.46`（#4352: answer settle delay 250ms; #4353: windows-sys 0.101.0; #4354: biome 2.6.10）
- `sst/opencode` | `v2.4.6` | `2026-12-08T06:21:40Z` | `https://github.com/anomalyco/opencode/releases/tag/v2.4.6`
- `backnotprop/plannotator` | `v0.29.25` | `2026-12-08T07:11:30Z` | `https://github.com/backnotprop/plannotator/releases/tag/v0.29.25`
- `openai/codex` | `rust-v0.176.0-alpha.40` | `2026-12-08T08:06:30Z` | prerelease | `https://github.com/openai/codex/releases/tag/rust-v0.176.0-alpha.40`（notes: `Release 0.176.0-alpha.40`）
- `Yeachan-Heo/oh-my-codex` | `v0.22.47` | `2026-12-08T10:33:37Z` | `https://github.com/Yeachan-Heo/oh-my-codex/releases/tag/v0.22.47`（#4357: `omx mission resume/rerun` `input_path` validation; #4358: team monitor membership barrier; #4359: Hook Plugin SDK file lock & atomic rename）
- `backnotprop/plannotator` | `v0.29.26` | `2026-12-08T11:34:21Z` | `https://github.com/backnotprop/plannotator/releases/tag/v0.29.26`
- `openai/codex` | `rust-v0.176.0-alpha.41` | `2026-12-08T12:09:01Z` | prerelease | `https://github.com/openai/codex/releases/tag/rust-v0.176.0-alpha.41`（notes: `Release 0.176.0-alpha.41`）

## 3. 定价源 Diff

### `github_copilot_pricing`

变更文件：`content-copilot-models-and-pricing.md`（`https://raw.githubusercontent.com/github/docs/main/content/copilot/reference/copilot-billing/models-and-pricing.md`）。`data-tables-copilot-models-and-pricing.yml` 与 `data-tables-copilot-model-supported-plans.yml` 无变化。

Markdown 文档内为 OpenAI、Anthropic、Google、Fine-tuned、Microsoft、xAI、Moonshot AI、Image generation 共 8 张价格表外层新增 `<div class="table-nowrap-first-column" role="region" aria-label="..." tabindex="0">` 与 `</div>` 包装。

### `opencode_go_pricing`

来源：`https://opencode.ai/go/`。提取表头：`Model | Relative request allowances | Est. requests / 5 hr | Monthly limit`。

```diff
--- pricing.baseline
+++ opencode-go.current
@@ -4,11 +4,11 @@
 Qwen3.8 Max | 162 647 Go: 162; Go Plus: 647 | $15 $60 Go: $15; Go Plus: $60
 Grok 4.7 | 169 676 Go: 169; Go Plus: 676 | $15 $60 Go: $15; Go Plus: $60
 GLM-5.4New | 198 792 Go: 198; Go Plus: 792 | $15 $60 Go: $15; Go Plus: $60
-Step 5New | 426 1,700 Go: 426; Go Plus: 1,700 | $15 $60 Go: $15; Go Plus: $60
 Qwen4 Max | 463 1,850 Go: 463; Go Plus: 1,850 | $15 $60 Go: $15; Go Plus: $60
 Kimi K3.1 Pro | 588 1,180 Go: 588; Go Plus: 1,180 | $60 $120 Go: $60; Go Plus: $120
 MiniMax M4New | 790 3,160 Go: 790; Go Plus: 3,160 | $15 $60 Go: $15; Go Plus: $60
 DeepSeek V4 Pro | 1,040 4,180 Go: 1,040; Go Plus: 4,180 | $15 $60 Go: $15; Go Plus: $60
+Step 5NewLimited time | 1,700 5,110 Go: 1,700; Go Plus: 5,110 | $60 $180 Go: $60; Go Plus: $180
 GPT-5.6 Luna | 2,050 8,200 Go: 2,050; Go Plus: 8,200 | $15 $60 Go: $15; Go Plus: $60
 GLM-5.3 | 2,640 5,280 Go: 2,640; Go Plus: 5,280 | $200 $400 Go: $200; Go Plus: $400
 Hy4 | 2,710 10,800 Go: 2,710; Go Plus: 10,800 | $60 $240 Go: $60; Go Plus: $240
```

## 4. `github_copilot_changelog` 新增与变更状态

- `modified` 共 74 篇，发布日期范围为 `2026-10-14T20:01:35Z` 至 `2026-11-25T22:18:03Z`（由 `old_article != article` 触发，包含 2026-10-14 至 2026-11-25 的存量文章；首条 `/changelog/2026-10-14-hydrafusion-updates-and-new-max-option`，末条 `/changelog/2026-11-25-copilot-code-review-billing-will-default-to-the-organization`）。
- `added` 共 9 篇（2026-11-30 至 2026-12-04）：

### 1. Automation and more in GitHub Copilot for JetBrains
- Published: `2026-11-30T19:59:59Z` | URL: `https://blog.github.com/changelog/2026-11-30-automation-and-more-in-github-copilot-for-jetbrains/`
- Automation (Preview) schedules automated tasks in Copilot for JetBrains; Microsoft Foundry and Azure OpenAI models with thinking effort selection in Copilot agent; custom agents pick first available model from preferred list; continue Copilot app sessions in IntelliJ IDEA; built-in JetBrains MCP server GA in JetBrains IDEs 2026.1+; drops support for JetBrains IDEs 2025.2 (requires 2025.3+).

### 2. Claude Opus 4.8 (fast) deprecated on November 30, 2026
- Published: `2026-11-30T21:12:27Z` | URL: `https://blog.github.com/changelog/2026-11-30-claude-opus-4-8-fast-deprecated-on-november-30-2026/`
- Deprecated Claude Opus 4.8 (fast) on `2026-11-30` across all GitHub Copilot experiences following Anthropic's decision to end access; removed from Copilot model picker; suggested alternative is Latest Claude Opus model.

### 3. Targeted organization model rules are closing down
- Published: `2026-12-01T22:10:45Z` | URL: `https://blog.github.com/changelog/2026-12-01-deprecation-of-org-model-targeting-rules-preview/`
- Closing preview of targeted organization model rules for Copilot Business and Copilot Enterprise on github.com and GHE.com. Key dates: December 1, 2026 (enterprises not using targeted rules cannot start); January 12, 2027 (GitHub migrates remaining rules to org-level model settings / "Let organizations decide" and removes the feature).

### 4. Per-model token breakdown in the AI usage REST API
- Published: `2026-12-02T18:22:05Z` | URL: `https://blog.github.com/changelog/2026-12-02-per-model-token-breakdown-in-the-ai-usage-rest-api/`
- Endpoints: `GET /enterprises/{enterprise}/settings/billing/ai_credit/usage`, `GET /organizations/{org}/settings/billing/ai_credit/usage`, `GET /users/{username}/settings/billing/ai_credit/usage`. Returns six raw token counts without pricing or discount adjustments: `tokenInput`, `tokenOutput`, `tokenImageInput`, `tokenImageOutput`, `tokenCacheRead`, `tokenCacheWrite` (excluding extended cache creation). Starts with usage on December 1, 2026.

### 5. Connect Azure DevOps, Trello, Cypress, and more to Copilot
- Published: `2026-12-03T20:05:47Z` | URL: `https://blog.github.com/changelog/2026-12-03-connect-azure-devops-trello-cypress-and-more-to-copilot/`
- 17 new GitHub-verified MCP connectors in public preview across all Copilot plans (joining 30+ existing services): Algolia, Attio, Azure DevOps, BrowserStack, ClickHouse, Cypress, Evernote, Fathom, Fireflies, Granola, Klaviyo, Plaid, PlanetScale, Sanity, Semgrep, Todoist, Trello.

### 6. Copilot code review: Dependency vulnerability and license compliance scans
- Published: `2026-12-03T23:47:58Z` | URL: `https://blog.github.com/changelog/2026-12-03-copilot-code-review-dependency-scans/`
- Public preview for Copilot Pro, Pro+, Max, Business, and Enterprise plans; off by default; adds to AI credits used per review. Dependency vulnerabilities check against GitHub Advisory Database (low-severity omitted); license compliance checks against built-in allowed OSS licenses (skipped on branches where a ruleset requires results before merging).

### 7. GitHub Copilot server-to-server authentication is now generally available
- Published: `2026-12-04T01:29:34Z` | URL: `https://blog.github.com/changelog/2026-12-03-github-copilot-server-to-server-authentication-is-now-generally-available/`
- GA for Copilot SDK services/agents using short-lived GitHub App installation tokens without signed-in user credentials; usage billed to the installation organization under org model policies, budgets, and spending controls.

### 8. GitHub Copilot in VS Code, November 2026 releases
- Published: `2026-12-04T20:53:47Z` | URL: `https://blog.github.com/changelog/2026-12-04-github-copilot-in-visual-studio-code-november-2026-releases/`
- Covers VS Code v1.145, v1.146, v1.147, v1.148: Browser Use (preview) and remote workspace HTML previews, Inbox mode and independent chat windows, Share as GitHub Environment & experimental Dev Containers (`chat.agentHost.devContainer.environments.enabled`), sandbox permission retries and private interactive auth prompts (`sudo -A`, `ssh`, `git`) without exposing answers to the model.

### 9. Copilot usage metrics API adds user pull request activity
- Published: `2026-12-04T22:38:42Z` | URL: `https://blog.github.com/changelog/2026-12-04-copilot-usage-metrics-api-adds-pull-request-activity-to-user-reports/`
- User-level 1-day and 28-day enterprise/org reports add `pull_requests` with: `total_created`, `total_created_by_copilot`, `total_reviewed`, `total_reviewed_by_copilot`, `total_merged`, `total_merged_created_by_copilot`, `total_merged_reviewed_by_copilot`. Covers Copilot-active users; median time to merge stays in aggregate reports only.
