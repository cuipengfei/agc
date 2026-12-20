# info-tracker 2026-12-20 运行记录、Copilot 定价与公告、Plannotator v0.29.41–v0.29.47 及本机 Gemini Helium 渠道复测

> Source: `.agents/skills/info-tracker/state/runs/20261220T132157.277783Z.json`（全量）与 `20261220T132242.895096Z.json`（`github_copilot_changelog` 重跑）、GitHub Docs Copilot 定价 YAML、GitHub Blog Copilot Changelog、`backnotprop/plannotator` v0.29.41–v0.29.47 Release Notes、本机 4 渠道实测与 commit `69715a8`
> Collected: 2026-12-20
> Published: 2026-12-20

## 1. `info-tracker` 四源状态汇总

- `releases`：状态 `ok`，9 个上游仓库共 85 条新发布（0 错误）：
  - `can1357/oh-my-pi`：`v19.8.3`、`v19.8.4`、`v19.8.6`（3 条）。
  - `sst/opencode`：`v2.6.1`–`v2.6.6`（5 条，最新版 `https://github.com/anomalyco/opencode/releases/tag/v2.6.6`）：恢复 `v2.5.1` Web 标签与设置、Home 视图与可分组 Sessions 侧栏回归、可配置 Prompt 发送/换行快捷键、实验性 GUI 插件支持 Web 与远端服务器。
  - `anthropics/claude-code`：`v2.1.352`–`v2.1.353`（2 条，最新版 `https://github.com/anthropics/claude-code/releases/tag/v2.1.353`）：`/code-review --stack` 叠层分支审查、MCP 服务器 skills GA、`claude -p --output-format json` 增 `earlier_results`、`ctrl+x d` 拒绝后继续。
  - `openai/codex`：`rust-v0.179.0` + 6 个 alpha 至 `rust-v0.180.0-alpha.8`（7 条，正式版 `https://github.com/openai/codex/releases/tag/rust-v0.179.0`）：`Ctrl+X o` 隐藏双侧栏、select 模式 Vim 移动与 Enter 打开链接、置顶 Cloud 任务。
  - `backnotprop/plannotator`：`v0.29.41`–`v0.29.47`（6 条，最新版 `https://github.com/backnotprop/plannotator/releases/tag/v0.29.47`），明细见第 4 节。
  - `code-yeongyu/oh-my-openagent`：`v5.1.144`–`v5.1.167`（21 条，最新版 `https://github.com/code-yeongyu/oh-my-openagent/releases/tag/v5.1.167`）：内置 Senpi 升至 `2026.12.19-12`、后台记忆提取不再写 Claude/Codex 会话记录、`github` skill 支持 `refs/pr-assets/<number>` 附 PR 图、单模型族限额不再拉黑整账号。
  - `Yeachan-Heo/oh-my-claudecode`：`v5.11.0`–`v5.25.0`（15 条，最新版 `https://github.com/Yeachan-Heo/oh-my-claudecode/releases/tag/v5.25.0`）：Jev 压缩检查点与禁令保留、`OMC_ENABLE_TOOLS` 可选工具组（含 LSP/二进制分析）、破坏性 git/删除前自动快照脏 worktree、多账号 profile 与本地网关启动、新增 repo map 与 `agent-quality` skill。
  - `Yeachan-Heo/oh-my-codex`：`v0.24.6`–`v0.27.1`（24 条，最新版 `https://github.com/Yeachan-Heo/oh-my-codex/releases/tag/v0.27.1`）：`v0.24.x` 修补 `AGENTS.md` 与外部策略投影保护、`v0.25.0` 标准启动隔离 state root、`v0.26.0` 新增 `omx ask throng`、`v0.27.0` 补 `omx question` 回答回执。
  - `PrimeIntellect-ai/prime-agent`：`v0.10.9`–`v0.10.10`（2 条，正文为空，`https://github.com/PrimeIntellect-ai/prime-agent/releases/tag/v0.10.10`）。
- `opencode_go_pricing`：状态 `ok`，0 变化。

## 2. GitHub Copilot 定价与 Changelog 更新

- `github_copilot_pricing`（`https://raw.githubusercontent.com/github/docs/main/data/tables/copilot/models-and-pricing.yml` 与 `https://raw.githubusercontent.com/github/docs/main/data/tables/copilot/model-supported-plans.yml`）：
  - **新增 Gemini Helium**：GA，Versatile / Default 档，输入 `$1.50` / 缓存输入 `$0.075` / 输出 `$7.50`（每百万 token）；Pro、Pro+、Max、Business、Enterprise 全套餐支持（对比 Gemini 4 Neon 在 Pro 上为 `false`）。
  - **下线移除**：MAI-Code-1.1-Flash（Microsoft）与 Kimi K3（Moonshot AI）均从定价表和套餐支持表移除，保留 MAI Code 2 与 Kimi K3.1 Pro。
- `github_copilot_changelog`（首次遭遇 TLS `UNEXPECTED_EOF_WHILE_READING`，单源重跑后 `ok`，6 新增 + 1 修订）：
  - [新增] 2026-12-18 `Gemini Helium in GitHub Copilot`（`https://blog.github.com/changelog/2026-12-18-gemini-helium-in-github-copilot/`）：Copilot 应用、CLI 与 VS Code 全面上线，按 provider 牌价计费，定位多步工具调用的 agentic coding。
  - [新增] 2026-12-18 `GitHub Copilot models deprecated on December 18, 2026`（`https://blog.github.com/changelog/2026-12-18-github-copilot-models-deprecated-on-december-18-2026/`）：全线弃用 Kimi K3（建议迁至 Kimi K3.1 Pro）与 MAI-Code-1.1-Flash。
  - [新增] 2026-12-17 `Customize GitHub Copilot in the cloud with dotfiles`（`https://blog.github.com/changelog/2026-12-17-sync-your-copilot-customizations-to-the-cloud-with-dotfiles/`）：个人 skills、custom agents、custom instructions 推到 dotfiles 仓库后可在 github.com 与 GitHub Mobile 等云端会话跨客户端携带。
  - [新增] 2026-12-18 `Separate policy for Copilot in GitHub Mobile`（`https://blog.github.com/changelog/2026-12-18-standalone-policy-for-copilot-in-github-mobile-ga/`）：企业可独立关闭 GitHub Mobile 上的 Copilot 同时保留 GitHub.com（GA）。
  - [新增] 2026-12-18 `GitHub Copilot app versions now available in the usage metrics API`（`https://blog.github.com/changelog/2026-12-17-copilot-app-versions-now-available-in-the-usage-metrics-api-ga/`）：用户用量指标报表增加 `totals_by_copilot_app.last_known_app_version`。
  - [新增] 2026-12-18 `Corrected VS Code agent counts in Copilot usage metrics`（`https://blog.github.com/changelog/2026-12-17-corrected-vs-code-agent-counts-in-copilot-usage-metrics/`）：修复 VS Code agent 编辑同时计入 `agent_edit` 与 `chat_panel_agent_mode` 导致的双倍统计（不影响实际扣费）。
  - [修订] 2026-12-12 `Decision models in GitHub Copilot`（`https://blog.github.com/changelog/2026-12-12-decision-models-in-github-copilot-cli-and-sdk/`）：公告正文修订；原文明确列出的两个决策模型 ID 为 `gpt-6-luna-decisions` 与 `microsoft-decision-1-1`（与本机 `modelRoles.judge` 与 `fallbackChains.judge` 第一备选完全一致；Copilot SDK `decisions.ask` RPC 单次共享上下文最多 32 题，非交互 CLI 为 `copilot -p --decision`）。

## 3. 本机 Gemini Helium 四渠道复测与配置补齐（2026-12-20）

- `antigravity-cli`（本机 `agy 1.6.1` + OMP `19.8.6`）：`agy models` 列出 `gemini-helium-{low,medium,high,xhigh}`；OMP `19.8.6` 内置 `antigravity-cli.kdl` 已收录 `antigravity-cli/gemini-helium`（支持 `minimal`–`xhigh`，默认 `high`），本机 `config.yml` 已放行 `antigravity-cli/*`，开箱可用。
- `aistudio-local`（`127.0.0.1:2048/v1beta`）：`/v1beta/models` 已返回 `models/gemini-helium` 与 `models/gemini-helium-search`。2026-12-20 已向 `/home/cpf/.omp/agent/models.yml` 的 `aistudio-local.models` 新增 `gemini-helium`（`1048576` 上下文、`65536` 输出、图文与推理、`compactionModel: copilot-api/gpt-6.1-terra`），经 `./pull.sh` 同步至 `omp/agent/models.yml` 并提交 `69715a8`。
- `gemini-web-local`（`127.0.0.1:8083/v1`）：`/v1/models` 共 23 个模型（仍为 `gemini-4-neon`/`hydrogen`/`carbon`/`argon` 系列），暂无 `gemini-helium`。
- `copilot-api`（`127.0.0.1:4140/v1`）：`/v1/models` 共 18 个模型，Gemini 侧仍为 `gemini-4-hydrogen`/`neon`/`carbon`，暂未列出 `gemini-helium`。

## 4. `backnotprop/plannotator` `v0.29.41`–`v0.29.47`（6 版）Inbox 变更明细

- **Swarm 转正**：从实验项移入正式 `Settings → Capabilities`（默认关闭，开启后允许多个 agent 共处同一 thread），Inbox 列表新增「只看 Swarm 线程」筛选器。
- **Coordinator 精简**：输入框平时占 1 行、打字或贴文件自动长高；闲置超过 30 分钟的 agent 自动关闭；`Goals` 更名为 `Goals & asks` 并支持按标题过滤；agent 提到的文件直接在聊天旁开标签页且点击行号直接定位到目标行。
- **Send later（延后发送）**：回复框、新消息与协调者聊天支持定时发送（1 小时后、明早、下周或指定时间）；待发消息在目标机器本地排队，合盖或 Inbox 重启仍准时发出且只发一次，到点前 agent 不可见。
- **重启自续与去噪**：Inbox 重启升级后，运行中被打断的 agent 自动收到一次续跑指令继续工作（手动停掉或已完成的不受影响）；子代理工作不再往主对话流刷消息，改为在 checklist 步骤后显示安静的一行状态；更新插件后改为实际向某个 agent 发消息时再按需重载。
- **图片、视频批注与全屏看图器**：问题卡片把图片与录屏提到最前大图展示；Inbox 全站统一为一个全屏看图器，支持用 `Pick` 直接回答问题、用新增 **Box 框选工具** 拉框评论（框选坐标随消息发给 agent）；视频支持按 `C` 暂停并在指定时间点评论或画线。
- **Artifacts 分层与压缩期防卡死**：产物页分为 `Key`（重点文件）、`Archived`（中间过程文件）和 `Trash`（回收站，30 天自动清空）；修复 Claude Code 会话做上下文压缩期间拒收新消息导致 Inbox 误判繁忙并卡住数小时的问题，改为压缩结束后自动重试送达。
