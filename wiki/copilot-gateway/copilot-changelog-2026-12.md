# GitHub Copilot 2026 年 12 月 Changelog 与周边定价动态

> Sources: GitHub Blog Copilot Changelog（2026-11-30 至 2026-12-04）、github/docs 定价文件、OpenCode Go 定价页（via `info-tracker` `20261208T121059.296530Z.json`）, 2026-12-08; GitHub Blog Copilot Changelog 2026-12-09 至 2026-12-11 列表页直查、OpenCode Go 定价 diff 与 7 条 release 核对, 2026-12-12; GitHub Blog Copilot Changelog（2026-12-12）与 `info-tracker` `20261213T034050.533703Z.json` 抓取, 2026-12-13; 本机 :4140 决策模型计费字段与额度探针, 2026-12-13; GitHub Blog Copilot Changelog、github/docs 定价文件、OpenCode Go 定价页与 14 仓 releases（via `info-tracker` `20261217T124556.582647Z.json` 与 `20261217T124906.439054Z.json`）, 2026-12-17
> Raw: [info-tracker 2026-12-08 运行记录与 Copilot Changelog 摘录](../../raw/agent-tooling/2026-12-08-info-tracker-run-and-copilot-changelog.md); [info-tracker 上游版本与定价增量摘录（2026-12-11T14:40Z 至 2026-12-12T04:32Z）](../../raw/agent-tooling/2026-12-12-info-tracker-upstream-release-and-pricing-delta.md); [GitHub Copilot 决策模型公开预览、本机实测与 OpenCode Go 价格变更](../../raw/copilot-gateway/2026-12-13-copilot-decision-models-ga-preview-and-live-check.md); [计费信号与额度实测](../../raw/copilot-gateway/2026-12-13-copilot-decision-models-billing-signals-and-quota-probe.md); [info-tracker 2026-12-17 运行记录：上游发布、Copilot/OpenCode Go 定价与 Changelog 摘录](../../raw/agent-tooling/2026-12-17-info-tracker-run-and-pricing-changelog.md)
> Updated: 2026-12-17

## Overview

`info-tracker` 于 2026-12-08 恢复对 GitHub Copilot Changelog 的抓取，新增收录 9 篇官方公告（2026-11-30 至 2026-12-04），集中涉及模型下线与组织规则迁移、按模型与 PR 维度的用量指标 API、Copilot SDK 服务端认证 GA 以及审查扫描与连接器扩充。同期 GitHub Copilot 官方价格数据未改，OpenCode Go 页面调整了 `Step 5` 的限时档位与额度标称值。

## Copilot Changelog 9 项新增公告

| 发布日期（UTC） | 公告主题 | 核心变化与影响 |
| --- | --- | --- |
| 2026-11-30 | Copilot for JetBrains 更新 | 新增 Automation 定时任务预览；支持 Microsoft Foundry 与 Azure OpenAI 模型及 thinking effort 选择；内置 JetBrains MCP server 在 2026.1+ 进入 GA；停止支持 JetBrains 2025.2 |
| 2026-11-30 | Claude Opus 4.8 (fast) 下线 | 因 Anthropic 终止访问，自 `2026-11-30` 起全平台移除该模型，建议迁移至最新 Claude Opus 模型 |
| 2026-12-01 | 定向组织模型规则停用 | Business/Enterprise 预览版关闭：December 1, 2026 起未启用企业无法新建，January 12, 2027 自动迁移至组织级模型开关并移除规则功能 |
| 2026-12-02 | AI 用量 REST API 按模型统计 | 企业、组织及个人 `ai_credit/usage` 接口返回 6 项原始 token 计数（`tokenInput`、`tokenOutput`、`tokenImageInput`、`tokenImageOutput`、`tokenCacheRead`、`tokenCacheWrite`），从 2026-12-01 用量起算 |
| 2026-12-03 | 新增 17 个 MCP 连接器 | 面向所有 Copilot 计划开放 public preview，新增 Azure DevOps、Trello、Cypress、ClickHouse、Semgrep、Algolia 等 17 项 GitHub 验证连接器 |
| 2026-12-03 | Code Review 安全与合规扫描 | 面向 Pro 至 Enterprise 的 PR 审查新增依赖漏洞（GitHub Advisory Database，忽略低危）与开源许可证扫描（默认关闭，消耗额外 AI credits） |
| 2026-12-04 | Server-to-Server 认证 GA | Copilot SDK 可使用 GitHub App 短效 installation token 代表组织请求，计费归属安装组织并受组织模型策略和预算约束 |
| 2026-12-04 | VS Code Copilot 11 月更新 | 汇总 v1.145–v1.148：Browser Use 预览、远程 HTML 预览、Inbox 模式、Share as GitHub Environment、实验性 Dev Container 与隐私式交互密码输入 |
| 2026-12-04 | 用量指标 API 增加用户 PR 活动 | 企业与组织用户级 1 日/28 日报告新增 `pull_requests` 统计，区分用户自主操作与 Copilot cloud agent / code review 参与的创建、审查和合并数 |

## 定价数据源变化

- **GitHub Copilot 定价**：`content-copilot-models-and-pricing.md` 仅为 8 张厂商价格表加上 `<div class="table-nowrap-first-column" ...>` 外层容器；`data-tables-copilot-models-and-pricing.yml` 与 `data-tables-copilot-model-supported-plans.yml` 均无变动。
- **OpenCode Go**：`opencode.ai/go/` 页面将 `Step 5` 由常规档调整为限时档（`Step 5New` → `Step 5NewLimited time`），`Est. requests / 5 hr` 从 `426`（Go）/ `1,700`（Go Plus）调整为 `1,700` / `5,110`，`Monthly limit` 从 `$15` / `$60` 调整为 `$60` / `$180`；其余模型条目不变。

## 2026-12-09 至 2026-12-11 新增 7 篇

| 发布日期（UTC） | 标题 | URL |
| --- | --- | --- |
| 2026-12-11 | GPT-6.3 Astra in GitHub Copilot | https://github.blog/changelog/2026-12-11-gpt-6-3-astra-in-github-copilot/ |
| 2026-12-11 | Improvements to GitHub Copilot usage reporting | https://github.blog/changelog/2026-12-11-two-fixes-to-copilot-usage-reporting-ga/ |
| 2026-12-10 | Programmatic tool calling in GitHub Copilot | https://github.blog/changelog/2026-12-10-programmatic-tool-calling-in-github-copilot/ |
| 2026-12-10 | GitHub Desktop 4.0: Copilot-assisted and per-account commits | https://github.blog/changelog/2026-12-10-github-desktop-4-0-account-aware-authorship-and-copilot-assisted-commits-ga-ga/ |
| 2026-12-10 | Image generation in GitHub Copilot is generally available | https://github.blog/changelog/2026-12-10-image-generation-in-copilot-ga/ |
| 2026-12-09 | Work with Word, Excel and PowerPoint files in the GitHub Copilot app | https://github.blog/changelog/2026-12-09-create-and-edit-word-excel-and-powerpoint-files-in-the-github-copilot-app/ |
| 2026-12-09 | Severity filters for GitHub Copilot code review | https://github.blog/changelog/2026-12-09-filter-comments-by-severity-in-copilot-code-review-ga/ |

隔离基线还产生了 1 篇上次运行遗漏的 2026-12-07 文章。2026-12-12 端到端运行的 changelog 变化为 0，因为此前的真实采集已存入这些文章。

## 新定价条目与上游版本

- **OpenCode Go**：新增 `DeepSeek V4.1 Flash Fast`（`New · Limited time`，Go 4,330 请求 / $20，Go Plus 17,300 请求 / $80）；GitHub Copilot 三份定价文档无变化。
- **上游 release**：新增 `openai/codex rust-v0.177.3`、`earendil-works/pi v1.10.0`、`anthropics/claude-code v2.1.346`、`can1357/oh-my-pi v19.5.1` 与两个预览版；另于 2026-12-12T04:32Z 抓到 `code-yeongyu/oh-my-openagent v5.1.107`。

## 2026-12-12 决策模型公开预览与 2026-12-13 定价核查

- **Copilot Changelog（2026-12-12）**：发布 `Decision models in GitHub Copilot`（`https://blog.github.com/changelog/2026-12-12-decision-models-in-github-copilot-cli-and-sdk/`），面向所有 GitHub Copilot 订阅计划开放公开预览，定位为程序化与无头调用场景，不出现在交互式模型选择器中。提供两个入口：Copilot SDK `decisions.ask` RPC（单次请求共享上下文最多 32 个结构化问题，`models.list` 可发现 `gpt-6-luna-decisions` 与 `microsoft-decision-1-1`）以及 `copilot -p --decision`（支持管道 stdin，输出文本或 JSONL）。公告未公布按次或按题价格、限流、上下文上限与 GA 日期；2026-12-13 的目录单价、套餐可见性与额度前后实测见 [决策模型计费信号](copilot-decision-models-billing.md)。
- **OpenCode Go（2026-12-13）**：`info-tracker` 运行产物 `20261213T034050.533703Z.json` 显示 `https://opencode.ai/go/` 已移除限时条目 `DeepSeek V4.1 Flash Fast`（原 Go `4,330` 请求 / `$20`，Go Plus `17,300` 请求 / `$80`）；`Beam` 标签由 `Limited regions · Limited time` 微调为 `Limited regionsLimited time`，额度仍为 `∞`。
- **GitHub Copilot 定价（2026-12-13）**：`github_copilot_pricing` 为 0 项变更。

## 2026-12-14 至 2026-12-17：模型 GA/退役、定价与周边发布（2026-12-17 采集）

`20261217T124556.582647Z.json`（全量）与 `20261217T124906.439054Z.json`（`--source github_copilot_changelog` 单源重试）补齐 2026-12-14 后的增量：

- **Copilot Changelog（12 篇：1 篇修改 + 11 篇新增）**：
  - 模型：`GPT-6.3 Astra` 修改条目更新 GA（强调 agentic coding、长任务与终端任务用更少 token/步骤）；`Kimi K3.1 Pro` 上线 GA（由 GitHub 托管在 Fireworks AI，按 Moonshot AI 标价以 GitHub AI Credits 计费）；2026-12-14 退役旧模型（Claude Haiku 4.5 对个人年付保留）。
  - 云端代理与审查：Copilot 云端会话支持 Computer Use；云端代理沙盒提供文件系统访问、终端、端口转发与 Tailscale 连接（GA）；Copilot Code Review 的 Adaptive/Max 力度与 Secret Protection AI Scan 正式 GA（Adaptive 自动审查至 12 月 31 日享 30% 折扣）；云端 Agent Merge 支持自动修复审查阻塞；Copilot Automations 支持跨仓库复制与链接分享；`GitHub Noodles` 进入技术预览。
  - 客户端与安全：按需 secret scanning 扩展至 VS Code Chat（2027-01-29 起按需审查默认开启）；Copilot 应用开放交互式 MCP Apps 公测；GitHub Copilot 在 Xcode 27.3 正式 GA。
- **GitHub Copilot 定价（3 份文档全部更新）**：
  - `models-and-pricing.yml` 与 `model-supported-plans.yml` 新增 `GPT-6.3 Astra`（`≤ 272K` 输入 `$8.00`/缓存输入 `$0.40`/输出 `$40.00`/cache write `$10.00`，`> 272K` `$16.00`/`$0.80`/`$60.00`/`$20.00`；支持 `Pro+` 至 `Enterprise`）与 `Kimi K3.1 Pro`（`$2.00`/`$0.20`/`$10.00`，全付费档位可用）；移除 `Claude Fable 5`、`Gemini 3.8 Flash`（及 `[^gemini-flash-promo]` 脚注）、`Gemini 4 Argon`、`Grok 4.6`；`Claude Haiku 4.5` 在 `max`/`business`/`enterprise` 改为 `false`。
  - `models-and-pricing.md` 将 `gpt_63_astra` 纳入 cache write 计费名单，并说明 Copilot Code Review 开启 Secret Protection AI Scan 时 secret scanning 组件消耗额外 AI credits。
- **OpenCode Go 定价（`https://opencode.ai/go/`）**：新增 `Muse Ember 1.1`（`New`、`Limited regions`，Go `41,200`/`$60`，Go Plus `165,000`/`$240`）；`DeepSeek V4.1 Flash 1017` 更新为 `DeepSeek V4.1 Flash 1214`（`New`，Go `43,300`/`$100`，Go Plus `86,700`/`$200`）；`Hy4 flash` 移除 `New`；`SubQ Savant 1.4 Free` 增加 `Limited regions`。
- **上游 Releases（9 仓 70 个新 tag，5 仓无变化）**：`can1357/oh-my-pi` `v19.7.1`、`sst/opencode` `v2.6.0`（告别 Electron 迁移原生 Rune）、`openai/codex` `rust-v0.178.0`（默认 GPT-6.3 Astra、`/goal`、`/persistent`）、`anthropics/claude-code` `v2.1.347`–`v2.1.351`、`backnotprop/plannotator` `v0.29.32`–`v0.29.38`、`deepseek-ai/deepseek-harness` `dsh-v0.3.0-rc.3`–`rc.4`、`Yeachan-Heo/oh-my-claudecode` `v5.9.0`–`v5.10.0`、`Yeachan-Heo/oh-my-codex` `v0.22.68`–`v0.24.5`、`code-yeongyu/oh-my-openagent` `v5.1.112`–`v5.1.142`；其余 5 仓无新发布。

## See Also

- [Web 信息源变更后的增量采集设计](../agent-tooling/web-source-change-and-incremental-collection.md)
- [Copilot 网关与定价相关目录](../copilot-gateway/gpt-6-luna-sol-config.md)
