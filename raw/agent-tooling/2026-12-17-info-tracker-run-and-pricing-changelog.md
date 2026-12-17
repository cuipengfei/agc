# info-tracker 2026-12-17 运行记录：上游发布、Copilot/OpenCode Go 定价与 Changelog 摘录

> Source: `.agents/skills/info-tracker/state/runs/20261217T124556.582647Z.json`（全量，基线 2026-12-14T12:03:45Z）与 `20261217T124906.439054Z.json`（`--source github_copilot_changelog` 重试）
> Collected: 2026-12-17
> Published: 2026-12-17

## 运行摘要

- 全量运行 `2026-12-17T12:45:56.582647+00:00`（退出码 1）：
  - `releases`：`status: ok`，`changes: 70`，`errors: []`
  - `github_copilot_pricing`：`status: ok`，`changes: 3`，`errors: []`
  - `opencode_go_pricing`：`status: ok`，`changes: 1`，`errors: []`
  - `github_copilot_changelog`：`status: error`，`changes: 0`，错误为 `<urlopen error [SSL: UNEXPECTED_EOF_WHILE_READING] EOF occurred in violation of protocol (_ssl.c:1032)>`
- 单源重试 `2026-12-17T12:49:06.439054+00:00`（`--source github_copilot_changelog`，退出码 0）：
  - `github_copilot_changelog`：`status: ok`，`changes: 12`（1 篇 `modified` + 11 篇 `added`），`errors: []`

## 1. GitHub Copilot 定价与支持档位变更（3 份文档）

### `data-tables-copilot-models-and-pricing.yml`
URL: `https://raw.githubusercontent.com/github/docs/main/data/tables/copilot/models-and-pricing.yml`

- 新增 `GPT-6.3 Astra`（`openai`，`GA`，`Powerful`）：
  - `≤ 272K`（`Default`）：input `$8.00`、cached_input `$0.40`、output `$40.00`、cache_write `$10.00`
  - `> 272K`（`Long context`）：input `$16.00`、cached_input `$0.80`、output `$60.00`、cache_write `$20.00`
- 新增 `Kimi K3.1 Pro`（`moonshot_ai`，`GA`，`Powerful`）：input `$2.00`、cached_input `$0.20`、output `$10.00`
- 移除 4 个模型：`Claude Fable 5`、`Gemini 3.8 Flash`（含 `[^gemini-flash-promo]`）、`Gemini 4 Argon`、`Grok 4.6`

### `data-tables-copilot-model-supported-plans.yml`
URL: `https://raw.githubusercontent.com/github/docs/main/data/tables/copilot/model-supported-plans.yml`

- 新增 `GPT-6.3 Astra`：`pro: false`、`pro_plus: true`、`max: true`、`business: true`、`enterprise: true`
- 新增 `Kimi K3.1 Pro`：`pro: true`、`pro_plus: true`、`max: true`、`business: true`、`enterprise: true`
- 移除：`Claude Fable 5`、`Gemini 3.8 Flash`、`Gemini 4 Argon`、`Grok 4.6`
- 调整 `Claude Haiku 4.5`：`max`、`business`、`enterprise` 均由 `true` 改为 `false`，保留 `pro: true` 与 `pro_plus: true`

### `content-copilot-models-and-pricing.md`
URL: `https://raw.githubusercontent.com/github/docs/main/content/copilot/reference/copilot-billing/models-and-pricing.md`

- 将 `gpt_63_astra` 加入包含 cache write 成本的 OpenAI 模型名单。
- 新增计费说明：在 Copilot Code Review 启用 Secret Protection AI Scan 时，secret scanning 组件消耗额外的 Secret Protection AI credits。
- 移除 `[^gemini-flash-promo]` 促销脚注（原定至 December 31, 2026）。

## 2. OpenCode Go 定价变更

URL: `https://opencode.ai/go/`

- 新增：`Muse Ember 1.1`（`New`、`Limited regions`），5 小时估算请求 Go `41,200` / Go Plus `165,000`，月额度 Go `$60` / Go Plus `$240`。
- 版本替换：`DeepSeek V4.1 Flash 1017` → `DeepSeek V4.1 Flash 1214`（`New`），额度与价格不变（Go `43,300` / `$100`，Go Plus `86,700` / `$200`）。
- 标签更新：`Hy4 flash` 移除 `New`；`SubQ Savant 1.4 Free` 新增 `Limited regions` 标记（仍为 `Free`、`New`、`Limited time`、`∞`）。

## 3. GitHub Copilot Changelog（12 篇）

1. `[modified]` `2026-12-12` — GPT-6.3 Astra in GitHub Copilot (`https://blog.github.com/changelog/2026-12-11-gpt-6-3-astra-in-github-copilot/`)：GA，面向 agentic coding、长任务与终端任务，早期测试以更少 token 与步骤达到等于或优于 GPT-6.2 Astra 的终端任务表现。
2. `[added]` `2026-12-15` — Agent Merge in the cloud adds review fixes and easier rollout (`https://blog.github.com/changelog/2026-12-15-agent-merge-in-the-cloud-adds-review-fixes-and-easier-rollout-at-scale/`)：云端 Agent Merge 支持自动处理 review 意见阻塞。
3. `[added]` `2026-12-15` — Copilot Automations: easier sharing and new tools (`https://blog.github.com/changelog/2026-12-15-copilot-automations-easier-sharing-and-new-tools/`)：支持跨仓库复制、链接分享、处理 issue/PR 产物与切分支。
4. `[added]` `2026-12-15` — Copilot code review: Max, Adaptive, security scans generally available, new 30% off discount (`https://blog.github.com/changelog/2026-12-15-copilot-code-review-max-adaptive-security-scans-and-holiday-discount/`)：Adaptive/Max 审查力度与 Secret Protection AI Scan GA；至 12 月 31 日 Adaptive 自动代码审查享 30% 折扣。
5. `[added]` `2026-12-15` — GitHub Copilot now supports computer use in cloud sessions (`https://blog.github.com/changelog/2026-12-15-github-copilot-computer-use-available-on-linux-and-in-the-cloud-select-an-option/`)：云端沙盒支持直接操作桌面应用与内置浏览器并回传截图和视频。
6. `[added]` `2026-12-15` — GitHub Noodles is in technical preview (`https://blog.github.com/changelog/2026-12-15-github-noodles-in-technical-preview/`)：面向人与代理并行协作的实验项目进入技术预览。
7. `[added]` `2026-12-15` — New ways to build and test with Copilot in the cloud (`https://blog.github.com/changelog/2026-12-15-new-ways-to-build-and-test-with-copilot-in-the-cloud/`)：云端代理沙盒 GA 提供文件系统访问、终端、端口转发与 Tailscale 连接。
8. `[added]` `2026-12-15` — Kimi K3.1 Pro is now available in GitHub Copilot (`https://blog.github.com/changelog/2026-12-15-kimi-k3-1-pro-is-now-available-in-github-copilot/`)：GA，由 GitHub 托管在 Fireworks AI 上，按 Moonshot AI 标价以 GitHub AI Credits 计费。
9. `[added]` `2026-12-15` — GitHub Copilot models deprecated on December 14, 2026 (`https://blog.github.com/changelog/2026-12-15-github-copilot-models-deprecated-on-december-14-2026/`)：2026-12-14 起退役旧模型；Claude Haiku 4.5 仍对个人年付订阅保留。
10. `[added]` `2026-12-16` — On-demand secret scanning expands to VS Code Chat (`https://blog.github.com/changelog/2026-12-15-on-demand-secret-scanning-expands-to-vs-code-chat/`)：按需凭据扫描扩展至 VS Code Chat，目前 opt-in，2027-01-29 起在按需安全审查中默认启用。
11. `[added]` `2026-12-16` — MCP Apps in the GitHub Copilot app (`https://blog.github.com/changelog/2026-12-16-mcp-apps-in-ghcp-app-public-preview/`)：Copilot 应用开放交互式 MCP Apps 公测。
12. `[added]` `2026-12-17` — GitHub Copilot is now generally available in Xcode (`https://blog.github.com/changelog/2026-12-16-github-copilot-in-xcode-now-in-stable-ga/`)：随 Xcode 27.3 正式 GA。

## 4. 上游仓库 Releases（9 仓共 70 个新 tag，5 仓无变化）

- `can1357/oh-my-pi`（2）：`v19.7.0`、`v19.7.1`（`2026-12-17T05:31:50Z`，https://github.com/can1357/oh-my-pi/releases/tag/v19.7.1）
- `anthropics/claude-code`（5）：`v2.1.347`–`v2.1.351`（`2026-12-16T23:15:14Z`，https://github.com/anthropics/claude-code/releases/tag/v2.1.351）：MCP 事件订阅（beta）、内置 Claude Platform 插件、工具调用中途 MCP/connector 鉴权弹窗、`CLAUDE_CODE_WEB_SEARCH_MODEL`、`/eval-builder`、`UserPromptSubmit` `attachments`、防误删家目录/根目录检查。
- `openai/codex`（11）：最新正式 `rust-v0.178.0`（`2026-12-15`）、最新预览 `rust-v0.179.0-alpha.5.1`（`2026-12-17`，https://github.com/openai/codex/releases/tag/rust-v0.178.0）：未配模型默认 GPT-6.3 Astra、`/goal`、`/persistent`、`Tab` 转向、Windows Cloud chats `/agents`、`/status` 月度消费与 70%/85% 预警、`codex exec --json` 补齐事件。
- `sst/opencode`（1）：`v2.6.0`（`2026-12-17T08:44:52Z`，https://github.com/anomalyco/opencode/releases/tag/v2.6.0）：放弃 Electron 迁移原生 Rune（低至 40 MB CPU / 90 MB GPU 内存、安装包最高小 40%）、实验性免构建 JS GUI 插件 Psychoscript、Automations Workbench、1M Claude 约 367k 自动压缩、默认 2 层子代理嵌套、GPT-6.3 Astra 专属 prompt 与 `persistent` 模式、内建沙盒浏览器与标签拖出。
- `backnotprop/plannotator`（7）：`v0.29.32`–`v0.29.38`（`2026-12-17T10:31:01Z`，https://github.com/backnotprop/plannotator/releases/tag/v0.29.38）：问题卡片带备注跳过与麦克风输入、`/ship`、权限卡片首行真实命令、协调器专属规则、启动提速约 5 倍、发现 ChatGPT App 内 Codex。
- `deepseek-ai/deepseek-harness`（2）：`dsh-v0.3.0-rc.3`、`dsh-v0.3.0-rc.4`（`2026-12-17T11:51:53Z`，https://github.com/deepseek-ai/deepseek-harness/releases/tag/dsh-v0.3.0-rc.4）：默认启用 CUA 插件与虚拟指针预览、`rc.4` 支持 Bash 省略 `description` 运行。
- `Yeachan-Heo/oh-my-claudecode`（2）：`v5.9.0`、`v5.10.0`（`2026-12-16T17:15:54Z`，https://github.com/Yeachan-Heo/oh-my-claudecode/releases/tag/v5.10.0）：`v5.9.0` 精简废弃面与 hook 优化、`v5.10.0` `statechart` 内直接运行 Lean。
- `Yeachan-Heo/oh-my-codex`（15）：`v0.22.68`–`v0.24.5`（`2026-12-17T09:25:13Z`，https://github.com/Yeachan-Heo/oh-my-codex/releases/tag/v0.24.5）：修复 `AGENTS.md` 所有权基线与 CRLF 保留、外部 user policy 投影校验、tmux 转义及 HUD 孤儿窗格清理。
- `code-yeongyu/oh-my-openagent`（25）：`v5.1.112`–`v5.1.142`（`2026-12-17T12:26:57Z`，https://github.com/code-yeongyu/oh-my-openagent/releases/tag/v5.1.142）：随 Senpi 更新（Astra 原生音视频输入、Claude 限额窗口、死亡进程 transcript 锁回收）、Ultrawork 压缩保留 notepad、Claude 订阅登录自动下载固定版本 `claude`、Codex TOML 点分键修复。
- 无变化（5 仓）：`earendil-works/pi`、`headroomlabs-ai/headroom`、`PrimeIntellect-ai/prime-agent`、`Gaurav-Gosain/tuios`、`Gaurav-Gosain/sip`。
