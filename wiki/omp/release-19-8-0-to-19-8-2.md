# OMP 19.8.0–19.8.2 版本综述：Stencil 体系、`tools.textToolCalls`、`steeringTarget: aside` 与 MCP 命名空间

> Sources: `can1357/oh-my-pi` v19.8.0、v19.8.1 与 v19.8.2 Release Notes（2026-12-17、2026-12-18）
> Raw: [OMP v19.8.0 至 v19.8.2 Release Notes](../../raw/omp/2026-12-18-omp-release-19-8-0-to-19-8-2.md); [OMP 19.7.1 至 19.8.2 配置与交互面差异摘录](../../raw/omp-config/2026-12-18-omp-config-diff-19-7-1-to-19-8-2.md)
> Updated: 2026-12-18

## Overview

OMP `v19.8.0`（`2026-12-17T23:54:58Z`）、`v19.8.1`（`2026-12-18T02:39:10Z`）与 `v19.8.2`（`2026-12-18T06:43:42Z`）围绕四条主线演进：全面接入 Stencil / omp pass 体系（含 WebSocket delta tunnel、`/live` 语音与额度追踪）、新增文本工具调用总开关 `tools.textToolCalls` 并修复引用内容误触发、引入运行中不打断主 agent 的 `steeringTarget: aside` 与只读 `/btw` 工具，以及为大工具集 MCP server 自动启用 `mcp-<server>` 命名空间。

## 1. Stencil / omp pass 体系与媒体能力

- **Provider、模型与默认角色**：`v19.8.0` 新增 `stencil` provider、`stencil-systemone`（`/v1/systemone`）评审 API 与 `jev-1.16` 模型，`smol`、`slow`、`judge` 角色默认优先选择 Stencil 托管模型；`/login` 将 Stencil 排在首位并去掉“invite only”标签。`v19.8.1` 将 omp pass 默认模型由 Gemini 4 Neon 改为 DeepSeek V4.1 Flash，并将其上下文窗口从 `128K` 修正为 `1M` tokens；模型选择器对套餐内模型显示划线原价并标注 `"(included)"`。
- **WebSocket delta tunnel**：`v19.8.0` 新增 `supports-delta-tunnel` 规则与 `/v1/tunnel`（`omp auth-gateway` 暴露 `GET /v1/tunnel`），首轮请求后仅上传增量，服务端拒绝时自动回退 HTTP；通过 `providers.stencilDeltaTunnel` 控制（默认开启）。
- **额度、检索与语音**：`v19.8.0` 接入 5-hour 与 weekly 用量追踪，未配 Parallel key 但已登录 Stencil 时 `web_search` 走 Stencil Cloud 账单；`v19.8.2` 将状态栏 `usage`、`/usage` 活动账号标记与限速重置查询切换至 Stencil OAuth 上报额度（`#23317`），`/live` 语音新增 Stencil Cloud 支持（通过 `live.provider` 在 `auto` / `codex` / `stencil` 间选择），Claude 与 OpenAI 模型在 Stencil Cloud 声明 `compaction` 能力时启用原生上下文压缩。
- **音频附件与 Wrapped 导出**：`v19.8.0` 让 Chat Completions 与 omp pass 上的 GPT-6.3 Astra 支持 WAV 和 MP3 音频附件；omp Wrapped 支持按 `s` 收藏卡片、按 `g` 导出脱敏 `omp-wrapped-<year>.gif`（`#23257`）。

## 2. 破坏性变更与文本工具调用收口

- **移除 `DEFAULT_SPOTLIGHT_URL`**：`v19.8.0` 从 `@oh-my-pi/pi-wire` 移除该常量，Spotlight 端点改由 `STENCIL_CLOUD_URL` 推导；`v19.8.2` 新增 `GET /v1/spotlight` 仅查权限不发空排序请求，鉴权失败后仅提示一次并暂停数小时。Spotlight `:raw` 读取改为原样保留文本，超过约 `12,000` 字符时展示开头并提示下一段行号范围。
- **移除 `stripDeepseekSpecialTokens`**：`v19.8.2` 从 `@oh-my-pi/pi-catalog` 移除该兼容开关与 `strip-deepseek-special-tokens` 规则轴，改为所有宿主机自动剥离 DeepSeek 回复中的 chat-template 特殊标记（行内代码保留可见）。
- **新增 `tools.textToolCalls` 并收紧行内编辑恢复**：`v19.8.2` 默认开启 `tools.textToolCalls`，关闭后所有纯文本形式的工具调用（覆盖 DeepSeek、Kimi K2、Ollama 上的 Qwen、`tools.format` 与行内编辑恢复）均按失败报告且不执行。同期修复引用文件、网页或消息里的工具调用语法、编辑载荷或 `<think>` 标签导致误执行或截断回复的问题；`edit.recoverInlineEdits` 改为仅对以文本输出工具调用的模型生效，并在 `tools.textToolCalls` 关闭时一并停用。

## 3. 运行中旁白问答与 MCP 命名空间

- **`steeringTarget: aside` 与 `/btw` 只读工具**：`v19.8.2` 新增 `steeringTarget`（默认 `steer`，可选 `aside`）。设为 `aside` 时，agent 运行期间按回车由旁白会话即时作答，仅把需要主 agent 行动的请求转发为 steering 消息，未回复消息在运行结束后原样交给主 agent。`/btw` 新增只读 `read`、`grep`、`glob` 工具能力，其发出的 steering 消息在记录中显示为 `btw → main`。
- **MCP 工具自动收拢**：`v19.8.2` 新增 `mcp.namespaceThreshold`（默认 `12`），工具数超过阈值的 MCP server 自动收拢为单个 `mcp-<server>` Bash 命令与 eval 命名空间，按名称前缀分组并按需展开文档。

## 4. 关键稳定性与生态修复

- **超时、内存与提交链路**：
  - `v19.8.0`：OpenAI Codex WebSocket 增加默认 `60 seconds` pong 超时，避免连接无响应时无限挂起；修复 `commit.draft()` 大文件重写与 edit 自动修复卡住会话的问题；修复 GPT 模型 malformed `edit` 调用；Chrome for Testing 改为跟随 Chrome Stable 后台自动更新并支持断点续传。
  - `v19.8.1`：Antigravity CLI steering 接收阶段独立为 `120s` 超时，不再沿用 `5s` 取消超时（`#23238`）；新增 `TextPredictor.close()`，在 `omp ps stop` 或 `15-minute` 空闲停止时释放引擎与模型权重（此前每次重启多占约 `500 MB`）；修复 `commit.draft()` 在批量 `edit`/`write` 经 `lsp.formatOnWrite` 格式化后漏选文件的问题（`#23250`）；eval `commit()` 支持提交 symlink 目录后的旧文件删除（`#23214`）。
- **终端焦点、浏览器与协议兼容**：
  - `v19.8.1`：`/context` 等全屏报告页（`#23280`）与全屏扩展视图（`#23258`、`#23273`）在关闭前不再被后台审批或提问弹窗抢走键盘焦点；browser-relay 的 `Page.bringToFront` 与 `Target.activateTarget` 不再将 Chrome/Brave 窗口拉到前台（`#23227`），且保留站点原图标。
  - `v19.8.1`：xAI 兼容模型隔离对象根级含 `anyOf`/`oneOf` 的单个工具而非整轮 HTTP 400（`#23277`、`#23308`）；修复缺省参数撞名 `toString`/`constructor` 报错（`#23293`）；修复无 refresh token 的 OAuth 登录崩溃（`#22630`、`#23275`）；Codex 流式限额错误保留重置时间供 `retry.waitForUsageReset` 恢复（`#23252`）；LiteLLM 动态路由流式响应按网关上报计费（`#23254`、`#23279`）；OpenRouter 搜索遵守 `compat.openRouterRouting` 与 `@provider` 锁定（`#23220`）；MCP schema 允许 server 名带冒号或单个内部空格（`#23284`）。

## See Also

- [OMP 19.7.0–19.7.1 版本综述](release-19-7-0-to-19-7-1.md)
- [OMP 19.8.2 配置与交互面变化](../omp-config/release-config-changes-19-8-2.md)
- [OMP 普通终端下 pendingShell 与 btwAside 挤占主输出区](terminal-dock-starvation-pending-shell-and-btw-aside.md)
