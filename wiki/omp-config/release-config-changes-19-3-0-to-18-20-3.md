# OMP 18.20.3–19.3.0 配置项增量

> Sources: can1357/oh-my-pi v18.20.3 至 v19.3.0 CHANGELOG 版本段落, 2026-11-16 至 2026-11-28; 本机 `~/.omp/agent/config.yml`、`settings-before.c0byd5.json`（18.20.3，625 键）与 `settings.json`（19.3.0，659 键）快照; 本机 `dump-settings.mjs` 与最终状态 `Settings.loadReadOnly` 执行结果, 2026-11-29
> Raw: [OMP 18.20.3 → 19.3.0 配置增量与本机应用](../../raw/omp-config/2026-11-29-omp-19-3-0-config-delta-and-local-apply.md)
> Updated: 2026-11-29

## Overview

info-tracker 的两次完整运行之间（2026-11-15 16:22 UTC 至 2026-11-29 03:54 UTC）出现 12 个 OMP 正式版：v18.20.3、v18.21.0、v18.22.0、v18.22.1、v18.22.2、v19.0.0、v19.0.1、v19.1.0、v19.1.1、v19.2.0、v19.2.1、v19.3.0。配置键从 625 增至 659，新增 52 键、移除 18 键。

19.0.1–19.1.1 的逐项行为已有 [OMP 19.1.1–19.0.1 配置项增量](release-config-changes-19-1-1-to-19-0-1.md) 展开，本文对该区间只保留指针。

## 18.21.0

新增 `task.agentPrewalkAuto` 与 `tui.renderEmbeds`。前者按子 Agent 名配置自动 prewalk 交接，后者控制 `<img>` 与 `<iframe>` 的行内嵌入渲染。

## 18.22.0

新增 `disassembler.backend`、`disassembler.maxOpen`、`disassembler.idleCloseSec`，二进制分析从独立的 `ida` 与 `ghidra` 工具迁入 `dsm` 命名空间。同版移除 `ida.enabled`、`ida.idleCloseSec`、`ida.maxOpen`。

## 18.22.1

新增 `live.endpoint`、`live.apiKey`、`providers.webKeyless`。前两者把实时语音指向任意 OpenAI Realtime 兼容服务端，后者控制免密钥网页搜索与读取服务是否可用。

## 18.22.2

没有新增或移除配置键；版本段落包含多项修复，其中包括 Ghidra 分析修复。

## 19.0.0

新增 `mcp.builtinTransforms`、`mcp.evalNamespaces`、`task.crossInstance`，以及缓存预热三键 `providers.cacheWarmingStrategy`、`providers.cacheWarmingCompactPercent`、`providers.cacheWarmingCompactTokens`。

缓存预热三键处理长工具调用期间的取舍：继续发保活请求续期，或者趁缓存还有效做一次桥接压缩。SDK 侧 `cacheWarming` 同步接受 `off`、`streaming`、`idle` 三档，取它与 `providers.cacheWarming` 中较低的一档。

## 19.0.1–19.1.1

见 [OMP 19.1.1–19.0.1 配置项增量](release-config-changes-19-1-1-to-19-0-1.md)。该区间涉及的键包括 `computer.takeover`、`todo.backend`、`binja.installDir`、`binja.python`、`mcp.shared`、`mcp.idleStopMinutes`、`pty.notify`、`tools.commands` 四键、`edit.magic.model`。

## 19.2.0

新增 `tui.vimStartMode`、`tui.vimShowCommand`、`tui.vimYankToClipboard`，细化 Vim 输入的起始模式、命令前缀显示与剪贴板同步。

## 19.2.1

新增 `bash.reapBackground`。回合停止时报告仍在运行的后台进程，会话退出时清理未登记为服务的 `&` 作业。

## 19.3.0

新增 13 键。

终端：`tui.screen` 切换普通终端的内联与全屏，`tui.showLinkUrl` 控制命名链接后是否打印 URL。

凭据与额度：`auth.encrypt` 用 OS 凭据保险箱的主密钥加密凭据库，`codexResets.expirySalvage` 控制即将过期的重置券是否提前兑付。

预算与路由：`compaction.summaryMaxTokens` 设置摘要输出上限，`find.timeoutMs` 设置单次 `find` 的挂钟上限，`wait.idleTimeout` 设置 `wait` 的空闲返回时长，`images.questionRouting` 决定图片提问由哪个模型作答。

工具与仓库：`gitlab.enabled` 挂载内置 `gitlab` 工具，`git.childRepoDiscovery` 允许在非 Git 目录启动时采纳唯一子仓库。

界面与语音：`display.toolActivity` 取代 `display.hideToolActivity`，支持 `detailed`、`concise`、`hidden`；`startup.modelScopeNotice` 控制启动时的模型范围提示；`speech.cloud` 选择云端或本地语音。

同版移除 `display.hideToolActivity`、`tools.speculativeExecution.enabled`、`tools.speculativeExecution.maxInFlight`。Breaking Changes 写明 `omp no longer imports other agents’ user configuration automatically`，对应的 6 个旧开关不在版本段落逐字点名。

## 未逐字点名版本的 9 个新增键

`compaction.handoffTimeoutSeconds`、`ghidra.installDir`、`ghidra.python`、`tier.devin`、`tui.copyOnSelect`、`tui.exitTranscript`、`tui.fullscreenMouse`、`tui.scrollbar`、`tui.wheelLines` 在 18.20.3 快照中不存在、在 19.3.0 快照中存在，但 CHANGELOG 全文没有出现它们的字面名称。5 个 `tui.*` 与全屏模式配套，`ghidra.*` 与 `disassembler` 配套，其余精确引入版本未核实。

## 本机应用

`~/.omp/agent/config.yml` 写入 5 项：

- `mnemopi.recallRelevance`：默认 `off`，本机由 `auto` 改为 `"on"`
- `tui.screen`：默认 `inline`，本机改为 `fullscreen`
- `find.timeoutMs`：默认 `20000`，本机改为 `45000`
- `tui.colorfulMarkdown`：默认 `true`，本机显式写 `true`
- `tui.showLinkUrl`：默认 `true`，本机显式写 `true`

删除 8 个本机残留废弃键：`skills.enableCodexUser`、`skills.enableClaudeUser`、`commands.enableClaudeUser`、`commands.enableOpencodeUser`、`providers.antigravityEndpoint`、`tools.speculativeExecution.enabled`、`tools.speculativeExecution.maxInFlight`、`tui.completeScrollback`。

应用后 659 键的三态分布：未设置 207、显式默认 330、自定义 122。

最终文件上 `Settings.loadReadOnly` 加载 0 警告 0 错误，`modelRoles` 16 项、`enabledModels` 13 项、`tools.approval` 2 项完整保留。备份位于 `~/.omp/agent/config.yml.bak-20261129-223423`。

## See Also

- [OMP 19.1.1–19.0.1 配置项增量](release-config-changes-19-1-1-to-19-0-1.md)
- [OMP 配置键普查与三态判定](config-key-census.md)
- [OMP 配置语义手册](config-semantics.md)
- [Plannotator 批注定位粒度](../herdr-plannotator/plannotator-annotation-anchor-granularity.md)
