# GitHub Copilot 2026 年 12 月 Changelog 与周边定价动态

> Sources: GitHub Blog Copilot Changelog（2026-11-30 至 2026-12-04）、github/docs 定价文件、OpenCode Go 定价页（via `info-tracker` `20261208T121059.296530Z.json`）, 2026-12-08; GitHub Blog Copilot Changelog 2026-12-09 至 2026-12-11 列表页直查、OpenCode Go 定价 diff 与 7 条 release 核对, 2026-12-12; GitHub Blog Copilot Changelog（2026-12-12）与 `info-tracker` `20261213T034050.533703Z.json` 抓取, 2026-12-13; 本机 :4140 决策模型计费字段与额度探针, 2026-12-13; GitHub Blog Copilot Changelog、github/docs 定价文件、OpenCode Go 定价页与 14 仓 releases（via `info-tracker` `20261217T124556.582647Z.json` 与 `20261217T124906.439054Z.json`）, 2026-12-17; GitHub Blog Copilot Changelog、github/docs 定价文件、OpenCode Go 定价页与 9 仓 releases（via `info-tracker` `20261220T132157.277783Z.json` 与 `20261220T132242.895096Z.json`）, 2026-12-20; GitHub Blog Copilot Changelog、github/docs 定价文件、OpenCode Go 额度页与 9 仓 releases（via `info-tracker` `20261222T152723.898934Z.json`、`20261222T152804.210561Z.json` 与 `20261222T153332.244750Z.json`）, 2026-12-22; GitHub Releases、OpenCode Go 额度页与 GitHub Copilot 定价源（via info-tracker 20261223T143628.799863Z.json）, 2026-12-23; GitHub Copilot 定价/Changelog、OpenCode Go 额度表与 14 仓 releases（via `info-tracker` `20261224T031016.914031Z.json` 与单源补采 `20261224T031204.487309Z.json`、`20261224T031204.536114Z.json`）, 2026-12-24; GitHub Blog Copilot Changelog、github/docs 定价文件、OpenCode Go 定价页与 10 仓 releases（via `info-tracker` `20261229T120115.715060Z.json`）, 2026-12-29
> Raw: [info-tracker 2026-12-08 运行记录与 Copilot Changelog 摘录](../../raw/agent-tooling/2026-12-08-info-tracker-run-and-copilot-changelog.md); [info-tracker 上游版本与定价增量摘录（2026-12-11T14:40Z 至 2026-12-12T04:32Z）](../../raw/agent-tooling/2026-12-12-info-tracker-upstream-release-and-pricing-delta.md); [GitHub Copilot 决策模型公开预览、本机实测与 OpenCode Go 价格变更](../../raw/copilot-gateway/2026-12-13-copilot-decision-models-ga-preview-and-live-check.md); [计费信号与额度实测](../../raw/copilot-gateway/2026-12-13-copilot-decision-models-billing-signals-and-quota-probe.md); [info-tracker 2026-12-17 运行记录：上游发布、Copilot/OpenCode Go 定价与 Changelog 摘录](../../raw/agent-tooling/2026-12-17-info-tracker-run-and-pricing-changelog.md); [info-tracker 2026-12-20 运行记录、Copilot 定价与公告、Plannotator v0.29.41–v0.29.47 及本机 Gemini Helium 渠道复测](../../raw/agent-tooling/2026-12-20-info-tracker-run-copilot-and-plannotator.md); [info-tracker 2026-12-22 运行记录：Copilot 5.6/GPT-Ada、OpenCode Go 限额调整与上游发布](../../raw/agent-tooling/2026-12-22-info-tracker-run-and-copilot-changelog.md); [info-tracker 2026-12-23 运行记录、周边 Releases 与 OpenCode Go 模型调整摘录](../../raw/agent-tooling/2026-12-23-info-tracker-run-and-opencode-go-models.md); [OMP v19.8.10 与 v19.8.11 发布说明摘录](../../raw/omp/2026-12-23-omp-release-19-8-10-and-19-8-11.md); [info-tracker 2026-12-24 运行记录与 OpenCode Go SubQ Savant 额度表变动摘录](../../raw/agent-tooling/2026-12-24-info-tracker-run-and-opencode-go-subq-savant.md); [`info-tracker` 2026-12-29 运行记录：四源增量、OpenCode Go 定价与 OMP v19.8.16 摘录](../../raw/copilot-gateway/2026-12-29-info-tracker-run-summary.md)
> Updated: 2026-12-29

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

## 2026-12-17 至 2026-12-20：Gemini Helium 上线、旧模型弃用与上游发布（2026-12-20 采集）

`20261220T132157.277783Z.json`（全量）与 `20261220T132242.895096Z.json`（`--source github_copilot_changelog` 首次 TLS `UNEXPECTED_EOF_WHILE_READING` 后单源重跑恢复）录得以下增量：

- **GitHub Copilot 定价（2 份 YAML 更新）**：`models-and-pricing.yml` 与 `model-supported-plans.yml` 新增 **Gemini Helium**（GA，Versatile / Default 档，输入 `$1.50` / 缓存输入 `$0.075` / 输出 `$7.50`，Pro 至 Enterprise 全套餐支持，对比 Gemini 4 Neon 在 Pro 上为 `false`）；下线移除 **MAI-Code-1.1-Flash** 与 **Kimi K3**（保留 MAI Code 2 与 Kimi K3.1 Pro）。
- **GitHub Copilot Changelog（6 新增 + 1 修订）**：
  - 2026-12-18 `Gemini Helium in GitHub Copilot`（应用、CLI 与 VS Code 上线，按 provider 牌价计费）；
  - 2026-12-18 `GitHub Copilot models deprecated on December 18, 2026`（全线弃用 Kimi K3 与 MAI-Code-1.1-Flash）；
  - 2026-12-17 `Customize GitHub Copilot in the cloud with dotfiles`（通过 dotfiles 仓库将个人 skills、custom agents、custom instructions 同步至 github.com 与 GitHub Mobile 云端会话）；
  - 2026-12-18 `Separate policy for Copilot in GitHub Mobile`（企业独立策略关闭 Mobile 保留 GitHub.com，GA）；
  - 2026-12-18 两项用量指标更新：API 增加 `totals_by_copilot_app.last_known_app_version`，以及修复 VS Code agent 编辑同时计入 `agent_edit` 与 `chat_panel_agent_mode` 的双倍统计（不影响扣费）；
  - 2026-12-12 `Decision models in GitHub Copilot` 正文修订（确认涉及模型即 `gpt-6-luna-decisions` 与 `microsoft-decision-1-1`）。
- **OpenCode Go 定价**：0 变化。
- **上游 Releases（9 仓 85 条新发布）**：`can1357/oh-my-pi` `v19.8.3`–`v19.8.6`（3 条，见 [OMP 19.8.3–19.8.6 版本综述](../omp/release-19-8-3-to-19-8-6.md)）、`backnotprop/plannotator` `v0.29.41`–`v0.29.47`（6 条，见 [Plannotator 0.29.41–0.29.47 变更汇总](../herdr-plannotator/plannotator-0-29-41-to-0-29-47.md)）、`sst/opencode` `v2.6.1`–`v2.6.6`（5 条）、`anthropics/claude-code` `v2.1.352`–`v2.1.353`（2 条）、`openai/codex` `rust-v0.179.0` + 6 个 alpha 至 `rust-v0.180.0-alpha.8`（7 条）、`code-yeongyu/oh-my-openagent` `v5.1.144`–`v5.1.167`（21 条）、`Yeachan-Heo/oh-my-claudecode` `v5.11.0`–`v5.25.0`（15 条）、`Yeachan-Heo/oh-my-codex` `v0.24.6`–`v0.27.1`（24 条）、`PrimeIntellect-ai/prime-agent` `v0.10.9`–`v0.10.10`（2 条，正文为空）。

## 2026-12-21 至 2026-12-22：Claude 5.6 GA、GPT-Ada 私有预览与 OpenCode Go 限额调整（2026-12-22 采集）

`20261222T152723.898934Z.json`（全量，其中 `Yeachan-Heo/oh-my-codex` 与 `github_copilot_changelog` 分别经 `20261222T152804.210561Z.json` 与 `20261222T153332.244750Z.json` 单源补采恢复 `ok`）录得以下增量：

- **GitHub Copilot 定价（2 份 YAML 更新，`content-copilot-models-and-pricing.md` 0 变更）**：
  - **新增 Claude Opus 5.6**（GA，Powerful 档，输入 `$4.00` / 缓存输入 `$0.20` / 输出 `$20.00` / cache write `$5.00`；支持 Pro+、Max、Business、Enterprise，不支持 Pro）。
  - **新增 Claude Sonnet 5.6**（GA，Versatile 档，输入 `$2.00` / 缓存输入 `$0.10` / 输出 `$10.00` / cache write `$2.50`；支持 Pro 至 Enterprise 全付费档位）。
- **GitHub Copilot Changelog（2 篇新增，2026-12-21）**：
  - `Claude Opus 5.6 and Claude Sonnet 5.6 in GitHub Copilot`：两款模型在 VS Code、Visual Studio、Copilot CLI、cloud agent 等全客户端 GA。商业/企业版需注意 **Opus 5.6 在未获批 Zero Data Retention（ZDR）的组织中默认关闭**——无 ZDR 时 Anthropic 默认留存含 prompt 与 output 的数据用于运行安全分类器（不用于训练模型），需管理员审阅数据留存说明后手动开启；Sonnet 5.6 沿用常规默认启用策略。
  - `GPT-Ada is now in private preview for GitHub Copilot`：面向部分 Copilot Business 与 Enterprise 客户开放私有预览，定位长耗时复杂编码与多 agent 协同排障，需联系 GitHub 客户团队按场景审核开通（专文见 [GPT-Ada：OpenAI Voyager 邀测模型定位、6.x 代际归属与安全权衡](../ai-coding-agents/gpt-ada-voyager-profile-and-safety-tradeoffs.md)）。
- **OpenCode Go 页面额度调整（`https://opencode.ai/go/`）**：`Step 5` 移除 `Limited time` 标签，`Est. requests / 5 hr` 从 `1,700`（Go）/ `5,110`（Go Plus）降至 `426` / `1,700`，`Monthly limit` 从 `$60` / `$180` 降至 `$15` / `$60`（两列均为使用额度上限，非订阅价格）。
- **上游 Releases（9 仓有新增，其余 5 仓 0 变化）**：`can1357/oh-my-pi` `v19.8.7`–`v19.8.9`（见 [OMP 19.8.7–19.8.9 版本综述](../omp/release-19-8-7-to-19-8-9.md)）、`anthropics/claude-code` `v2.1.354`–`v2.1.355`（上线 Opus/Sonnet 5.6，1M context）、`earendil-works/pi` `v1.11.0`（`models.json` 支持 `classifier`/`image` 类型及 Opus/Sonnet 5.6/Gemini Helium）、`code-yeongyu/oh-my-openagent` `v5.1.168`–`v5.1.182`（Senpi `2026.12.22-5` 适配 Opus 5.6、reflection 写隔离）、`Yeachan-Heo/oh-my-claudecode` `v5.26.0`–`v5.29.0`（`omc term`/`ssh`/`skill-curator`、共享 LSP daemon、opt-in `codegraph`/`archive_read`）、`Yeachan-Heo/oh-my-codex` `v0.27.2`–`v0.27.7`（HUD 对齐表格与 resume 指向 leader session）、`sst/opencode` `v2.6.7` + `cli-rs-v0.1.0-preview.7`–`8`、`openai/codex` `rust-v0.180.0-alpha.12`–`alpha.27`（15 个 alpha，缺 `alpha.17`）、`backnotprop/plannotator` `v0.29.48`–`v0.29.51`。

## 2026-12-22 至 2026-12-23：OpenCode Go Fast 模型扩容与周边正式发布（2026-12-23 采集）

`20261223T143628.799863Z.json`（全量，4 个来源 `status` 均为 `ok`、`errors` 均为空）录得以下增量：

- **GitHub Copilot 定价与 Changelog**：`github_copilot_pricing` 与 `github_copilot_changelog` 本次 `changes_count` 均为 `0`（无变化）。
- **OpenCode Go 额度表变化（`https://opencode.ai/go/`）**：
  - 新增 4 个模型（每行数值对应 Go / Go Plus，第 3 列为每 5 小时预估请求次数，第 4 列为月度使用金额上限，非售价）：

    | 模型 | Est. requests / 5 hr（Go / Go Plus） | Monthly limit（Go / Go Plus） |
    | --- | --- | --- |
    | `GLM-5.3 Fast` | `105` / `418` | `$20` / `$80` |
    | `Kimi K3.1 Pro Fast` | `117` / `468` | `$20` / `$80` |
    | `Kimi K3.2 Flash` | `2,650` / `10,600` | `$15` / `$60` |
    | `DeepSeek V4.1 Flash 1214 Fast` | `4,300` / `17,200` | `$20` / `$80` |

  - 移除 2 个模型：`Muse Spark 1.2 Contributor` 与 `Muse Spark 1.3 Contributor`（移除前行均为 `45,300` / `90,600` 次与 `$60` / `$120`）。
  - 标签变动：`Grok 4.7` 加上 `Limited regions`；`GLM-5.4`、`Step 5`（去 `New` 标签，`426` / `1,700` 次与 `$15` / `$60` 额度不变）、`MiniMax M4`、`Beam Contributor`、`SubQ Savant 1.4 Free` 去掉 `New` 标签。
- **上游 Releases（`14` 个监控仓库中 `8` 仓有更新、共 `30` 个 release，其余 `6` 仓无变化）**：
  - `openai/codex`：13 个 tag，含正式版 `rust-v0.180.0`（`codex exec` / `codex review` 新增 `--effort` 与本地 `--verbosity` / `--reasoning-summary`，本地 `codex exec` 可控制 service tier、审批复核、联网与记忆读取，符合条件的 `workspace-write` 默认启用自动审批复核，支持跟踪长耗时 MCP 任务进度并在轮次运行中开新会话/恢复/改设置）及 `0.180.0`/`0.181.0` 系列共 12 个 alpha。
  - `can1357/oh-my-pi`：`v19.8.10`–`v19.8.11`（2 条，详见 [OMP 19.8.10–19.8.11](../omp/release-19-8-10-to-19-8-11.md)）。
  - `Yeachan-Heo/oh-my-codex`：`v0.27.8`、`v0.27.9`、`v0.28.0`–`v0.28.2`（5 条；`v0.28.0` 移除默认 `-c model_instructions_file` 注入，改由原生 `SessionStart` hook 统一投递主会话上下文）。
  - `code-yeongyu/oh-my-openagent`：本次记录到 `v5.1.183`、`v5.1.184`、`v5.1.187`、`v5.1.188`（4 个 tag；`v5.1.188` 把 160 MB 记忆库下会话驻留内存从约 1 GB 降到约一半，Senpi `2026.12.23-4` 增加默认 5 分钟的 `retry.maxSameModelWaitMs` 并支持脱离 Git Bash 在 Windows 跑命令，独立安装渠道绕过 `omo-ai` npm 包审核暂停）。
  - `deepseek-ai/deepseek-harness`：`dsh-v0.3.0-rc.5` 与 `dsh-v0.4.0-alpha.1`（2 条；`0.4.0-alpha.1` 新增辅助模型按任务配置与多目录工作区，同时移除 `workflow` 和 `Ralph` 工具、移除子代理结构化输出协议并调整 Cordis 事件参数，含接口破坏性变更）。
  - 其余更新：`backnotprop/plannotator` `v0.29.52`（1 条：清理旧上传移出事件循环、Inbox 支持 Windows 拉起 Claude Code/Codex/Pi、搜索括号密集消息不再卡死、文件评论附图传至 agent）；`PrimeIntellect-ai/prime-agent` 团队预发布 `bots-dogfood-6`（1 条：含 `v0.10.10` 与 Hosted Bots `C1–C59` 栈、30 分钟自动文件系统 checkpoint 和全局持久化任务 RPC）；`anthropics/claude-code` `v2.1.356`、`v2.1.357`（2 条：例行修复，无明细新功能条目）。
  - 无新发布的 `6` 仓：`earendil-works/pi`、`sst/opencode`、`headroomlabs-ai/headroom`、`Yeachan-Heo/oh-my-claudecode`、`Gaurav-Gosain/tuios`、`Gaurav-Gosain/sip`。

## 2026-12-23 至 2026-12-24：OMP 19.8.12 破坏性收口与 OpenCode Go SubQ Savant 额度表变动（2026-12-24 采集）

`20261224T031016.914031Z.json`（全量运行，其中首轮报错的 `github_copilot_changelog` 与 `code-yeongyu/oh-my-openagent` 分别经单源补采 `20261224T031204.487309Z.json` 与 `20261224T031204.536114Z.json` 恢复 `status=ok` 且均为 `0` 变化）录得以下增量：

- **GitHub Copilot 定价与 Changelog**：`github_copilot_pricing` 与补采后的 `github_copilot_changelog` 均为 `0` 变化。
- **OpenCode Go 额度表变动（`https://opencode.ai/go/`）**：页面呈现两项并列变动——移除 `SubQ Savant 1.4 Free` 行（原标 `Limited regions`、`Limited time`、`∞`），同时新增两行额度表项（下表第 2 列为每 5 小时预估请求数，第 3 列为月度使用金额上限权重，非订阅售价）：

  | 模型 | Est. requests / 5 hr（Go / Go Plus） | Monthly limit（Go / Go Plus） | 抓取时标签 |
  | --- | --- | --- | --- |
  | `SubQ Savant 1.4` | `7,020` / `28,100` | `$30` / `$120` | `Limited regions` |
  | `SubQ Savant 1.5` | `7,020` / `28,100` | `$30` / `$120` | `New`、`Limited regions` |

- **上游 Releases（`14` 个监控仓库中 `5` 仓有更新、共 `11` 条 release，其余 `9` 仓无变化）**：
  - `can1357/oh-my-pi`：`v19.8.12`（1 条；默认关闭纯文本工具调用与行内编辑恢复、限制单次 `@@`/magic edit 同仓隔离、`steeringTarget` 默认改为 `aside`、新增 4 项设置键与 `/text-tools`，详见 [OMP 19.8.12 版本综述](../omp/release-19-8-12.md)）。
  - `Yeachan-Heo/oh-my-codex`：`v0.28.3`、`v0.28.4`（2 条；修复 tmux 字面量发送的 `;` 转义与 `--` 传递、watcher leader nudge 目录解析、团队进度 git 活动缓存、`omx guidance inspect` 增加 `Scope` 列及受管 `AGENTS.md` 外部用户策略块保留）。
  - `sst/opencode`：`cli-rs-v0.1.0-preview.9`（1 条；Rust 原生终端客户端 `opencode-native` 扩展至 8 平台含 Linux musl 与 Windows ARM64、新增 `/restart` 命令与 `NODE_EXTRA_CA_CERTS` 信任库支持、补齐 TUI/Mini/ACP 对等能力，内置 `opencode 2.6.7` 服务端）。
  - `backnotprop/plannotator`：`v0.29.53-rc.1`、`v0.29.53-rc.2`（2 条候选预发布）。
  - `openai/codex`：`rust-v0.181.0-alpha.10` 至 `rust-v0.181.0-alpha.14`（5 条 alpha 预发布 tag）。
  - 无新发布的 `9` 仓：`earendil-works/pi`、`code-yeongyu/oh-my-openagent`、`headroomlabs-ai/headroom`、`PrimeIntellect-ai/prime-agent`、`deepseek-ai/deepseek-harness`、`anthropics/claude-code`、`Yeachan-Heo/oh-my-claudecode`、`Gaurav-Gosain/tuios`、`Gaurav-Gosain/sip`。

## 2026-12-24 至 2026-12-29：JetBrains 公告、OpenCode Go 额度调整与 OMP v19.8.16（2026-12-29 采集）

`20261229T120115.715060Z.json`（`run_at` = `2026-12-29T12:01:15.715060+00:00`，四个来源均为 `ok`、`errors` 为空）录得以下增量：

- **GitHub Copilot 定价**：无变化（`changes` 为空）。
- **GitHub Copilot Changelog（新增 1 篇）**：`2026-12-24T19:35:18Z` 发布 `Automations cron trigger and more in Copilot for JetBrains`（`https://blog.github.com/changelog/2026-12-24-automations-cron-trigger-and-more-in-copilot-for-jetbrains/`）。要点：在 Copilot Chat 继续 inline chat；以 cron trigger 在 preview 中安排与停止 automations；远程连接任一侧可发起新会话（`Allow creating new sessions` 默认开启）；审查 agent 请求（`Comment`/`Copy Command`）；响应 MCP elicitation 请求；在 `Settings > GitHub Copilot > Network` 的 `No proxy for` 中排除内部主机，让内部 MCP server 不经自定义 HTTP proxy 直连；体验改进（agent mode picker 出现 `Autopilot`、`Try again` 重连不丢会话、`Load Copilot Sessions` 导入旧会话）；Assisted approvals 正式 GA、共享远程访问会话在 IDE 重启后保持、企业托管设置启用 sandbox 会禁用 local harness。
- **OpenCode Go 额度表变动**：`SubQ Savant 1.4` 与 `SubQ Savant 1.5` 的每 5 小时预估请求数与月度使用金额上限全部翻倍（Go `7,020`/`$30` → `14,000`/`$60`；Go Plus `28,100`/`$120` → `56,100`/`$240`），`SubQ Savant 1.5` 标 `NewLimited regions`；`Hy4 flash` 更名为 `Hy4.1 flash`，额度不变（Go `60,700`/`$100`；Go Plus `121,000`/`$200`）。
- **上游 Releases（10 仓共 91 条，含 OMP v19.8.16）**：`can1357/oh-my-pi` `v19.8.16`（`2026-12-29T03:30:19Z`，SnapCompact 归档找回、Codex 额度与网关重试、Antigravity CLI 下载与 side request 修复等，详见 [OMP 19.8.16 配置增量与源码审计](../omp-config/compaction-methods-and-history-uri.md) 与 [OMP 配置增量](../../raw/omp-config/2026-12-29-omp-19-8-16-config-and-source-audit.md)）；其余 9 仓：`backnotprop/plannotator` `v0.29.53`–`v0.29.61`（16 条）、`openai/codex` `rust-v0.181.0-alpha.15`–`alpha.34`（20 条）、`anthropics/claude-code` `v2.1.358`（1 条）、`code-yeongyu/oh-my-openagent` `v5.1.189`–`v5.1.203`（15 条）、`Yeachan-Heo/oh-my-codex` `v0.28.5`–`v0.32.0`（28 条）、`earendil-works/pi` `v1.12.0`（1 条）、`deepseek-ai/deepseek-harness` `dsh-v0.4.0-alpha.2`–`rc.2`（4 条）、`sst/opencode` `cli-rs-v0.1.0-preview.10` 与 `v2.7.0`（2 条）、`Yeachan-Heo/oh-my-claudecode` `v5.29.2`–`v5.30.1`（3 条）。

## See Also

- [Web 信息源变更后的增量采集设计](../agent-tooling/web-source-change-and-incremental-collection.md)
- [Copilot 网关与定价相关目录](../copilot-gateway/gpt-6-luna-sol-config.md)
