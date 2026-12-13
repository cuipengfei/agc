# OpenCode v2 下的 OMO 替代方案与生态热度调查摘录

> Source: GitHub REST API (`https://api.github.com/repos/...`), npm downloads API (`https://api.npmjs.org/downloads/point/last-week/...`), `https://github.com/code-yeongyu/oh-my-openagent/issues/8485`, `https://github.com/code-yeongyu/oh-my-openagent/issues/9389`, `https://github.com/code-yeongyu/oh-my-openagent/issues/12028`, `https://github.com/alvinunreal/oh-my-opencode-slim`, `https://github.com/alvinunreal/oh-my-opencode-slim/issues/1002`, `https://github.com/obra/superpowers`, `https://github.com/obra/superpowers/issues/2391`, `https://github.com/open-gsd/gsd-core`, `https://github.com/gsd-build/get-shit-done`, `https://github.com/rokicool/gsd-opencode`, `https://github.com/Tarquinen/opencode-dynamic-context-pruning`, `https://github.com/openchamber/openchamber`, `https://github.com/agnusdei1207/opencode-orchestrator`, `https://github.com/jcarlosrodicio/opencode-agent-orchestration-kit`, `https://github.com/ecmwf/ecmwf-multi-agents`, `https://github.com/fazulfi/omo-v2`, `https://www.reddit.com/r/opencodeCLI/comments/1x0kky4/do_you_still_use_ohmyopencode_slim_on_opencode_v2/`, `https://www.reddit.com/r/opencode/comments/1wsag98/opencode_alternatives_any_suggestions_for_optimal/`
> Collected: 2026-12-13
> Published: 2026-09 to 2026-12 (multi-source snapshot)

## 一、GitHub 实时仓库指标（2026-12-13 实测）

- `code-yeongyu/oh-my-openagent`: 71,503 stars, 5,868 forks, archived=False, pushed=2026-12-13
- `alvinunreal/oh-my-opencode-slim`: 10,526 stars, 635 forks, archived=False, pushed=2026-12-13
- `obra/superpowers`: 337,066 stars, 30,092 forks, archived=False, pushed=2026-12-12
- `open-gsd/gsd-core`: 12,235 stars, 889 forks, archived=False, pushed=2026-12-13
- `gsd-build/get-shit-done`: 64,043 stars, 5,449 forks, archived=True, pushed=2026-05-31（2026-06-26 归档并迁移至 `open-gsd/gsd-core`）
- `rokicool/gsd-opencode`: 827 stars, 61 forks, archived=False, pushed=2026-05-16
- `Tarquinen/opencode-dynamic-context-pruning`: 4,588 stars, 293 forks, archived=False, pushed=2026-12-03
- `openchamber/openchamber`: 13,712 stars, 1,623 forks, archived=False, pushed=2026-12-13
- `agnusdei1207/opencode-orchestrator`: 292 stars, 27 forks, archived=False, pushed=2026-10-29
- `jcarlosrodicio/opencode-agent-orchestration-kit`: 173 stars, 12 forks, archived=False, pushed=2026-12-07
- `ecmwf/ecmwf-multi-agents`: 3 stars, 2 forks, archived=False, pushed=2026-11-22
- `fazulfi/omo-v2`: 8 stars, 4 forks, archived=False, pushed=2026-10-01

## 二、npm 近 7 日下载量（统计窗口 2026-12-06 至 2026-12-12）

- `oh-my-openagent`: 35,972
- `omo-ai`: 10,172
- `oh-my-opencode-slim`: 10,574
- `@opengsd/gsd-core`: 23,545
- `@tarquinen/opencode-dcp`: 24,355
- `opencode-orchestrator`: 961
- `@ecmwf.int/multi-agents`: 89

## 三、OMO 官方对 OpenCode 2 支持的定调

- `code-yeongyu/oh-my-openagent` Issue #9389（2026-10-01）：维护者明确答复社区完整 v2 移植分支（`fazulfi/omo-v2`，基于 v5.1.4）不会被合并入主仓："We are not taking the full port into this repo: OpenCode 2 support here stays scoped to loading the plugin (#10439, tracked in #8485), and the full omo experience is shipped as OmO Native. Your fork remains the place for a complete OpenCode 2 port."
- Issue #12028（2026-10-31）记录 OpenCode 2.2.5 上加载 `oh-my-openagent@latest` 时的实际提示："OpenCode 2 support is limited: the plugin loads, but its agents, tools and hooks are not active here." 并指出 OmO Native 运行在 `senpi` 而非 OpenCode，用户留在 OpenCode 的其他途径包括锁住 OpenCode 1.x（关闭自动更新）或使用社区移植。
- `oh-my-openagent` 主仓 README 说明 OmO Native 通过 `curl -fsSL https://get.omo.dev/install.sh | bash` 或 `omo-ai` 包安装，运行在 Pi 的分支 `senpi` 之上。

## 四、主要 OpenCode v2 替代方案摘录

### 1. `alvinunreal/oh-my-opencode-slim`

- 定位：原为 `oh-my-opencode` 精简分支，现为专注 OpenCode v2 的多模型 agent 编排套件。
- 版本与宿主约束：`package.json` 版本 `3.0.9`，`engines.opencode` 为 `>=2.4.3`；`docs/installation.md` 明确 "Current Slim code has no OpenCode 1 runtime"。
- Issue #1002（2026-09-15 关闭）确认通过 PR #979、#1100、#1109 完成 OpenCode v2 适配。
- 核心机制：v2 下默认 `backgroundJobs.mode: "native"`，由 OpenCode 自身管理子 Job 生命周期；内置多模型角色分工（如 Orchestrator、Explorer）、`/deepwork` 分阶段开发与 Oracle 审查、`/interview` 需求访谈、Agent Marketplace、ACP（可将 Claude Code 作为子 agent 委派）以及终端复用器分屏（tmux、Zellij、Herdr、Superlogical Rex、kitty、WezTerm、Orca、cmux-tui）。
- v2 分屏约束：README 指出 "On OpenCode v2 hosts, panes work with the shared background service or an explicit --server ; --standalone hosts cannot host panes"。
- 社区反馈：OMO Issue #9389 与 Reddit `r/opencodeCLI` 帖 "Do you still use oh-my-opencode slim on opencode v2?"（2026-10-08）中多名用户确认升级 OpenCode v2 + Slim v3 后 `/deepwork` 与编排体验顺畅，将其作为 OMO 的直接替代品。

### 2. 跨宿主工作流框架：`obra/superpowers` 与 `open-gsd/gsd-core`

- `obra/superpowers`：跨宿主（Claude Code、Cursor、Codex、OpenCode 等）工程方法论与技能框架，GitHub 337,066 stars（2026-12 全球排名 #14）。Issue #2391（2026-09-27）确认存在 OpenCode 2 插件（v6.4.2，`.opencode/plugins/superpowers.js`）。核心流程包括 brainstorming 澄清设计、编写计划、子 agent 执行与双阶段审查（规格一致性 + 代码质量）、TDD 与系统化排障。Reddit `r/opencode`（2026-09-29）用户评价其工作流技能强于 OMO，但 `r/opencodeCLI` 讨论亦指出其子 agent 审查循环可能显著推高 token 消耗，且自身不提供多模型路由器。
- `open-gsd/gsd-core`（Get Shit Done / GSD Core）：跨宿主（Claude Code、OpenCode、Antigravity CLI、Kimi CLI、Kilo、Codex、Copilot、Cursor、Windsurf 等）上下文工程与规格驱动开发框架，2026-06-26 从原归档仓 `gsd-build/get-shit-done`（64,043 stars）迁移而来。通过 `npx @opengsd/gsd-core@latest` 安装，以 Discuss → Plan → Execute（并行波次、每个执行子 agent 独享干净 200k 上下文、逐任务原子提交）→ Verify → Ship 五步循环应对上下文腐化，靠 `STATE.md` 与 `CONTEXT.md` 跨会话保存状态。另有早期 OpenCode 社区移植 `rokicool/gsd-opencode`（827 stars，最近推送 2026-05-16）。

### 3. 原生 OpenCode v2 + 单项轻量插件

- Reddit `r/opencodeCLI`（2026-10-08）用户反馈 OpenCode v2 自身异步子 agent 更稳、卡住的命令不再拖垮整个会话、插件 API 更强，部分用户配合 `openchamber/openchamber`（基于 OpenCode 的 Web/桌面代理工作台，13,712 stars）直接用原生 OpenCode v2 并按需装小插件。
- `Tarquinen/opencode-dynamic-context-pruning`（`@tarquinen/opencode-dcp`，4,588 stars，周下载 24,355）：OpenCode v2 可用 `opencode plugin add @tarquinen/opencode-dcp@latest` 安装，自动去重重复工具调用、清理报错工具输入并支持范围/消息级压缩；README 同时说明新功能优先进入跨宿主本地代理 `sleev`。
- 社区常见配套单项插件还包括 `@slkiser/opencode-quota@next`（v5 适配 OpenCode v2 配额查询）、`opencode-snip`（过滤 shell 输出降低上下文占用）、`opencode-tokenscope` 等。

### 4. 新兴 OpenCode v2 编排插件与社区移植

- `agnusdei1207/opencode-orchestrator`（292 stars，周下载 961）：要求 Node.js >=24 与 OpenCode 2（已停止支持 OpenCode 1），通过 `opencode plugin add opencode-orchestrator` 安装；提供 Commander、Planner、Worker、Reviewer 四个角色，调用 OpenCode 原生 subagent 工具并在 `.opencode/` 持久化任务状态，设计上刻意不改写系统提示词与既有对话前缀以保持 provider prompt cache。
- `jcarlosrodicio/opencode-agent-orchestration-kit`（OAK，173 stars）：面向有界软件工程流程的团队型套件，强调状态持久化、显式交接与独立审查者 APPROVE 签署门控；Release 说明其 OpenCode 2 支持目前标为 experimental。
- `ecmwf/ecmwf-multi-agents`（`@ecmwf.int/multi-agents`，3 stars，周下载 89）：ECMWF 开源的 OpenCode 2 多 agent 套件（标注为 Emerging），由单一 `lead` 协调 `builder`、`scout`、`reviewer` 及可选 `tester`/`inspector`/`designer`，严格限制助手写 git 与跨目录写入。
- `fazulfi/omo-v2`（8 stars，最近推送 2026-10-01）：基于 OMO v5.1.4 的社区 OpenCode v2 完整移植分支，单人维护且 2026-10-01 后未再更新。
