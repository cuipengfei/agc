# Plannotator agent tool 注入与 Quick Labels 机制

> Sources: backnotprop/plannotator 官方源码，2026-10-11；本机 OMP pi-extension 0.28.12 实测，2026-10-11；backnotprop/plannotator v0.29.26 发布说明，2026-12-08；backnotprop/plannotator v0.29.56 源码与本机配置读取，2026-12-27
> Raw: [Plannotator agent tool 注入、Quick Labels 与 config.json 键清单](../../raw/herdr-plannotator/2026-10-11-plannotator-agent-tool-and-quick-labels.md); [本机接通 Inbox 的实测记录（OMP）](../../raw/herdr-plannotator/2026-10-31-plannotator-inbox-omp-session-evidence.md); [Plannotator v0.29.23–v0.29.26 发布说明摘录](../../raw/herdr-plannotator/2026-12-08-plannotator-0-29-23-to-0-29-26.md); [Plannotator OMP 扩展命令面、参数解析器与本地原型实测](../../raw/herdr-plannotator/2026-12-12-omp-command-surface-and-probe-results.md); [Plannotator 配置改动、CallFlow、默认 diff 与 Inbox 状态](../../raw/herdr-plannotator/2026-12-12-config-callflow-default-diff-and-inbox-state.md); [Plannotator v0.29.56 Quick Labels 配置、统计与本机中文定制](../../raw/herdr-plannotator/2026-12-27-plannotator-0-29-56-quick-labels-config-usage-and-localization.md)
> Updated: 2026-12-27

## Overview

Plannotator 的 agent 工具（`plannotator`）在 OMP 默认开启、Pi 默认关闭。v0.29.56 的 Quick Labels 优先使用 `config.json`，其次是浏览器 cookie 和内置默认值；工具栏独立的 👍 仍为硬编码。下方 38 键清单是 2026-10-11 快照，并非当前配置键总数。

> **Status: Outdated** (2026-12-12)
> 当前 `pi-host.ts` 区分 `oh-my-pi` 与 `pi`：OMP 默认开启，Pi 默认关闭；本机 `resolveAgentTool(..., "oh-my-pi")` 实测返回 `true`。

## agent tool 的开关链

工具注册判定链，优先级最高者胜出：

```
PLANNOTATOR_AGENT_TOOL 环境变量 → config.agentTool → AGENT_TOOL_DEFAULTS[host]
```

默认值表（官方 `packages/shared/config.ts`）：claude-code 默认开；**Pi 和 OpenCode 2 默认关**。env 值 `1`/`true`/`on` 开，`0`/`false`/`off`/`disabled` 关，空值算未设。工具注册开关在会话启动时读取并注册，改动对下个会话生效——工具列表是模型 prompt 的一部分，会话中途改变会破坏 prompt 缓存；而 Pi 扩展对 `plannotator_inbox` 隐藏提醒与说明的注入，自 `v0.29.26` 起改为每轮检查会话当前活跃工具再决定是否附带（#4746）。

Inbox 工具（`plannotator_inbox`）默认值与 agent tool 用同一张表（`INBOX_TOOL_DEFAULTS = AGENT_TOOL_DEFAULTS`），开关键 `inboxTool` 支持全主机共用布尔或按主机 `{"pi": true}`。本机已在 config.json 写入 `{ "pi": true }`、在 `~/.omp/agent/.env` 写入 `PLANNOTATOR_INBOX_TOOL=1`，`resolveInboxTool` 的环境变量分支与配置文件分支都返回 `true`；注册门与 stdio 通道见 [Plannotator Inbox 与 OMP 接通](plannotator-inbox-omp-connection.md)。

## OMP 的 .env 注入通道

OMP 核心 `@oh-my-pi/pi-utils/env.ts` 在 import 时把四个 .env 依次合并进进程环境（只填未设置的键）：项目 → agent 目录 → 配置根 → 家目录。因此 `~/.omp/agent/.env` 里的 `PLANNOTATOR_AGENT_TOOL=1` 与 `~/.plannotator/config.json` 的 `"agentTool": true` 等效，且环境变量压过配置文件。

> **注意**：真实进程环境（如 shell 启动文件）已有的同名变量优先级最高，且项目 .env 也会被 Bun 预加载，这两层都可能压过 agent 目录 .env。

## Quick Labels：可配置的标注与硬编码的 👍

Quick Labels 是预设的一键反馈标注，存浏览器 cookie（键 `plannotator-quick-labels`），不是 localStorage——标注会话每次随机端口，cookie 按域名共享所以跨端口持久，localStorage 按端口隔离会丢。

> **Status: Outdated** (2026-12-27)
> v0.29.56 在 `config.json` 增加 `quickLabels`：解析优先级为服务器配置 > cookie > 内置默认值；未设置时，cookie 仍是浏览器专属的回退配置。数组替换整个有序列表，`null` 重置为默认值。见 [v0.29.56 环境配置文档](https://github.com/backnotprop/plannotator/blob/v0.29.56/docs/agent-guides/environment.md#L239)。

默认 10 个标签（Clarify this、Missing overview、Verify this、Give me an example、Match existing patterns、Consider alternatives、Ensure no regression、Out of scope、Needs tests、Nice approach），多数带 tip——选中标签时 tip 整段注入反馈给 agent，是自定义时最有用的维度。

**两套机制分界**：标注工具栏的快速栏按钮硬编码 `THUMBS_UP_LABEL`（👍 "Looks good"），刻意不在可配置集内，也是 comment-only 界面唯一允许发出的标签；⚡️ 按钮打开的菜单才展示全部可配置标签（含自定义）。没有配置入口把自定义标签固定到快速栏——最接近的替代是把常用标签排到列表第 1 位用 Alt+1 快捷键。

Settings → Labels 编辑器支持：改 emoji（严格单 grapheme 校验，ZWJ 序列/旗帜/keycap 均可）、改文字（自动派生 id）、选 10 色、编辑 tip、上下排序（**顺序决定 Alt+数字快捷键**：第 1 位 = Alt+1，第 10 位 = Alt+0）、删除、新增（上限 12 个，第 11、12 个无快捷键）、Reset to defaults。

> **Status: Outdated** (2026-12-27)
> v0.29.56 已取消 12 项上限；前 10 项可用 Alt+1 至 Alt+0，剩余项可在滚动菜单中选择。见 [QuickLabelsTab 源码](https://github.com/backnotprop/plannotator/blob/v0.29.56/packages/ui/components/settings/QuickLabelsTab.tsx)。

### v0.29.56 划词与中文编辑边界

工具栏的 Quick Labels 选择器与固定的 👍 由 [AnnotationToolbar](https://github.com/backnotprop/plannotator/blob/v0.29.56/packages/ui/components/AnnotationToolbar.tsx) 渲染。Markdown 工具栏的 Alt+数字应用前 10 项，`commentOnly` 界面跳过该分支；Shift+4 选择 Label 模式，打开的选择器接受数字 1–9/0，模式保存在 cookie 中。

Settings 中纯中文标签名按 [QuickLabelsTab](https://github.com/backnotprop/plannotator/blob/v0.29.56/packages/ui/components/settings/QuickLabelsTab.tsx) 的 ASCII-only 规则会派生出空 id；另见 [本机使用与中文定制](plannotator-quick-labels-usage-and-local-setup.md)。

## config.json 的 38 个支持键（2026-10-11 快照）

分组清单（未写的键走各自默认值，文件只需写想覆盖的键）：

- **显示与外观(7)**：`displayName`、`theme`、`diffOptions`、`favicon`、`agentTerminalSide`、`agentTerminalDefaultAgent`、`conventionalComments`
- **评论标签(2)**：`conventionalLabels`（`{label, display, blocking}[]`，`null` 显式清空回默认）、`prompts`（review/plan/annotate 三段提示词覆盖，可 runtimes 按主机分写）
- **review/annotate 行为(8)**：`reviewAnalysis.{semanticDiff,callFlow}`、`jina`、`annotateHistory`、`markdownExtensions`、`feedbackHistory`、`guideHistory`、`reviewProgress`
- **agent 集成(7)**：`agentTool`、`inboxTool`、`inboxNotifications`、`inboxPhones`、`inboxTailscale`、`inboxTailscaleAllow`、`claudeCodeMod`
- **更新与安全(6)**：`autoUpdate`、`updateCheck`、`verifyAttestation`、`skipInstall.{codex,gemini,kiro,vibe,opencode,skills,claudePlugin}`、`pfmReminder`、`glimpse`
- **审查环境(6)**：`gitRemoteCheck`、`cursorSandbox`、`claudeSandbox`、`todoProvider`、`share`、`guideShareUrl`
- **远程与第三方(3)**：`urlHost`、`bitbucketEmail`、`bitbucketToken`（**明文存 config.json**，官方建议用 `PLANNOTATOR_BITBUCKET_TOKEN` 环境变量）

2026-10-11 快照中，本机 config.json 只写 6 个键（`diffOptions`、`reviewAnalysis`、`conventionalComments`、`favicon`、`theme`、`agentTool`），其余走当时的默认值。

## 2026-12-12 复核：工具 schema 与当前配置

工具 schema 的 `options` 只包含 `base`、`markdown`、`guide`，`diffType` 和 `tailscale` 会被拒绝。本机 `callFlow` 已开启，但仍需 CallDiff 运行时；`defaultDiffType` 已改为 `uncommitted`，`inboxTool.pi` 仍为 `false`。

## See Also

- [Plannotator Quick Labels 使用统计与本机中文定制](plannotator-quick-labels-usage-and-local-setup.md)
- [Plannotator OMP 插件运行机制](plannotator-omp-plugin-mechanism.md) — slash command 双通道与 HTTP 服务链路
- [Plannotator Inbox 通知与标注面](plannotator-inbox-notifications-and-annotations.md) — 通知触发、铃声条件与可评论对象
- [Plannotator Inbox 与 OMP 接通](plannotator-inbox-omp-connection.md) — 工具开关、注册门、stdio 通道与 Board 项目语义
- [Plannotator 0.29.23–0.29.26 变更汇总](plannotator-0-29-23-to-0-29-26.md) — 每轮工具提醒修正、可编辑提示词与 Antigravity 审查支持
- [Herdr + Plannotator 工具链全量 Reference](toolchain-reference.md) — CLI flags 与插件生态基线
- [Plannotator pi-extension 混版故障](pi-extension-mixed-tree-failure.md) — 安装故障取证
- [Plannotator OMP 长审查实战手册](plannotator-long-review-playbook.md)