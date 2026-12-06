# OMP 19.4.1–19.4.5 配置项增量与源码行为核查

> Sources: can1357/oh-my-pi v19.4.1 至 v19.4.5 发布说明, 2026-12-01 至 2026-12-05; 本机 @oh-my-pi/pi-coding-agent 19.4.5、pi-ai、pi-catalog 源码直读与 omp-configs dump-settings.mjs 描述符核对, 2026-12-06
> Raw: [OMP v19.4.1–v19.4.5 发布说明摘录](../../raw/omp/2026-12-06-omp-19-4-1-to-19-4-5-release-notes.md); [OMP v19.4.5 配置项描述符与源码消费核查摘录](../../raw/omp-config/2026-12-06-omp-19-4-5-config-audit-and-sources.md)
> Updated: 2026-12-06

## Overview

OMP 19.4.5 设置注册表共含 688 项。本篇聚焦 `v19.4.1` 至 `v19.4.5` 新增或调整的全局配置项（连同 `19.4.5` 源码中对应的快捷键、模型目录继承与环境覆盖规则），按功能分节记录类型、默认值、合法取值以及对用户界面、LLM 请求、工具调用与 agent 行为的影响。

## 界面、显示与快捷键联动

- **`tui.screen`**（`enum`，默认 `'inline'`，可选 `'inline'` / `'fullscreen'`）：只在普通终端（Tern 自绘界面）生效。`'inline'` 保持终端原生滚动历史；`'fullscreen'` 使用备用屏幕并由 omp 接管滚动、搜索（`Alt+/`）与鼠标选区，退出时默认将对话写回终端。
- **`display.toolActivity`**（`enum`，默认 `'detailed'`，可选 `'detailed'` / `'concise'` / `'hidden'`）：v19.4.1 起替代 `display.hideToolActivity`。`'detailed'` 展开完整工具卡片；`'concise'` 每条工具调用绘制单行状态；`'hidden'` 隐藏工具活动展示。`app.tools.toggleVisibility`（默认 `ctrl+shift+o`）在三档间循环切换；`app.tools.expand`（默认 `ctrl+o`）控制单行与完整卡片的展开和收起，`hidden` 状态下尝试展开会提示先恢复显示（`input-controller.ts:3770-3775`）。
- **`tui.motion`**（`enum`，默认 `'full'`，可选 `'full'` / `'reduced'` / `'none'`）：`'reduced'` 与 `'none'` 自 v19.4.1 起跳过初始化动画与启动画面。
- **`tui.titleSpinner`**（`enum`，默认 `'centered'`，可选 `'braille'` / `'centered'` / `'pulse'` / `'dots'` / `'line'`）：控制终端标题栏旋转图标字符集。
- **`tui.showLinkUrl`**（`boolean`，默认 `true`）：设为 `false` 时在支持原生终端超链接的环境下隐藏 Markdown 命名链接后的括号 URL。
- **`tui.titlePrefix`**（`string`，默认 `''`）：v19.4.3 新增，在终端标题前缀固定字符串，扩展自定义标题不受影响。
- **`completion.notify`**（`enum`，默认 `'on'`，可选 `'on'` / `'off'`）：v19.4.1 起在计划准备好等待审批时也会触发终端通知。
- **`thinkingProgressUpdates`**（`boolean`，默认 `false`）：在 `pi-ai/src/stream.ts:1447-1454` 中**仅由 `anthropic-messages` 分支消费**，映射为 `thinking.display: "updates"`（`thinking-display-updates-2026-08-18` beta）。`anthropic.ts:3945` 会对目录未标记 `supportsThinkingDisplayUpdates: true` 的模型回退为 `"summarized"`，若同时开启 `hideThinkingSummary` 则优先 `"omitted"`；在 `anthropic.kdl:346-399` 中仅 `Fable 5.x`、`Mythos`、`Opus 5.5`、`Sonnet 5.5` 等启用该标记。

## 输入护栏与审批快捷键

- **`input.confirmClear`**（`enum`，默认 `'off'`，可选 `'off'` / `'double'` / `'confirm'`）：输入框非空时按 `Ctrl+C` 清空前的确认方式。
- **`input.confirmExit`**（`enum`，默认 `'off'`，可选 `'off'` / `'double'` / `'confirm'`）：输入框为空时按 `Ctrl+D` 退出前的确认方式。
- **`input.confirmInterrupt`**（`boolean`，默认 `false`）：开启后主 agent 运行期间按 `Esc` 先询问确认，界面上的停止控制仍立即生效。
- **`tools.approvalKeys`**（`enum`，默认 `'default'`，可选 `'default'` / `'strict'`）：设为 `'strict'` 时审批弹窗忽略 `Enter` 与方向键，只接受点击、`Ctrl+Enter` 批准或 `Esc` 拒绝。

## 工具、后台任务与执行

- **`eval.workpool.freshAgents`**（`boolean`，默认 `false`）：设为 `true` 时每个 `workpool` 任务派生全新子代理而不是复用已有 worker；Python `workpool(fresh_agents=...)` 可按池覆盖。
- **`eval.envPassthrough.names`** 与 **`eval.envPassthrough.prefixes`**（`array`，默认 `[]`）：允许向 Python eval 内核额外透传的环境变量名或前缀，提供商 API 密钥保持屏蔽。
- **`gitlab.enabled`**（`boolean`，默认 `false`）：开启后向 LLM 暴露内置 `gitlab` 工具并支持 `mr://` URL。
- **`git.childRepoDiscovery`**（`boolean`，默认 `true`）：在非 Git 仓库目录启动时扫描直接子目录并采用单个子仓库上下文。
- **`launch.ownerNotifications`**（`boolean`，默认 `true`）：设为 `false` 时，新启动或接管的后台 bash 服务不向所属会话发送退出或通知事件（状态与日志留在 `proc://`），显式携带 `notify` 正则启动的服务除外。
- **`wait.idleTimeout`**（`string`，默认 `'ladder'`，合法值为 `'ladder'`、`'none'` 或如 `'90s'`、`'30m'`、`'1h30m'` 的正时长）：控制 `wait` 等待 agent 自身后台任务与服务且无新输出时的单次阻塞窗口；`'ladder'` 首次等 5 秒、连续等待等 4 分钟；等待用户回复始终维持 `'ladder'`。
- **`toolInterceptor.enabled`**（`boolean`，默认 `false`）与 **`toolInterceptor.rules`**（`array`，默认内置 6 条 `eval` 规则）：开启后在人工审批前用正则或 `judge` 模型拦截匹配调用（如用 `eval` 包装直接文件或 shell 工具）并返回 `message` 引导改用专用工具。
- **`find.timeoutMs`**（`number`，默认 `20000`）：v19.4.1 新增 `find` 工具超时上限（毫秒）。

## 图片、压缩与记忆预算

- **`images.noAutoResize`**（`boolean`，默认 `false`）：v19.4.2 起替代旧键 `images.autoResize: false`；开启后附带与 `@file` 图片保留原始尺寸，不再缩放到最大 1568px。
- **`images.questionRouting`**（`enum`，默认 `'auto'`，可选 `'auto'` / `'active'`）：`'active'` 限制 `read` 的 `?q=` 图片提问只使用当前活跃模型，不具备看图能力时直接报错。
- **`compaction.summaryMaxTokens`**（`number`，默认 `undefined`）：未设置时自动取 `min(0.8 × reserve, 16384)` 作为压缩摘要输出上限；设为正整数后显式覆盖该上限。
- **`hindsight.mentalModelMaxTokens`**（`number`，默认 `undefined`，环境变量 `HINDSIGHT_MENTAL_MODEL_MAX_TOKENS`）：接受 `256` 至 `8192` 的整数，在新建并自动播种 Hindsight mental model 时覆盖内置 seed 的 `max_tokens`。

## 提供商、缓存、搜索链与联网

- **`providers.anthropic.cacheKeepalive`**（`boolean`，默认 `false`）：v19.4.3 新增，开启后在活跃期间每 30 秒续期 Claude 订阅会话的 1 小时提示词缓存（`cache-keepalive-2026-09-03` beta）；续期期间缓存过期时间变为最后一次续期后约 5 分钟。
- **`providers.openaiExternalWebAccess`**（`boolean`，默认 `true`）：设为 `false` 时限制 OpenAI API 网页搜索只检索 OpenAI 缓存索引（医疗模型仅检索临床索引），不抓取实时页面。
- **`tier.devin`**（`enum`，默认 `'none'`，可选 `'none'` / `'priority'`）：设为 `'priority'` 时所有 Devin 会话默认以快速通道启动。
- **`codexResets.expirySalvage`**（`boolean`，默认 `true`）：设为 `false` 时停止主动消耗临近过期的已保存 Codex 重置额度（含最后 5 分钟抢救），仅在账号耗尽受阻时自动兑换。
- **`retry.fallbackChains.web` 与 `openai-responses` 继承规则**：在 `pi-catalog/src/compat/rules/classes/openai.kdl:113-120` 中，凡走 `openai-responses` 接口且 `revision >= 5` 的模型（含自定义代理在 `models.yml` 下定义的同系列模型，即使未显式写 `webSearch` 字段），自动继承 `web-search "openai"`（默认 `web-search-model "gpt-6-luna"`），因此均可作为 `retry.fallbackChains.web` 中的有效候选。

## MCP、LSP、SSH 与凭据安全

- **`mcp.allowedServers`**（`array`，默认 `[]`，命令行 `--only-mcp <names>` 可覆盖）：非空时仅加载白名单内的 MCP 服务器，丢弃其余条目。
- **`mcp.acpServers`**（`array`，默认 `[]`）：OMP 作为 ACP 服务端运行时，从本机磁盘一并加载的具名 MCP 服务器列表（仍受 `mcp.allowedServers` 限制）。
- **`lsp.projectConfig`**、**`lsp.localBinaries`**、**`lsp.workspaceDiagnostics`**（均为 `boolean`，默认 `true`，仅用户级配置生效）：分别控制是否读取项目内 LSP 定义、是否优先采用项目目录二进制、是否允许对 `"*"` 执行 `cargo check` / `npx tsc --noEmit` / `pyright` 等整仓检查器。
- **`ssh.multiplexing`**（`boolean`，默认 `true`，环境变量 `PI_SSH_MULTIPLEXING`）：设为 `false` 时不注入 `ControlMaster`/`ControlPath`/`ControlPersist`，完全按用户 `ssh_config` 执行。
- **`auth.encrypt`**（`boolean`，默认 `undefined`，环境变量 `OMP_AUTH_ENCRYPT`）：控制是否用系统凭据库主密钥加密 `agent.db` 内凭据；`secrets.enabled`（`enum`，默认 `'auto'`）控制凭据芯片扫描开关。

## 子代理、预检、实时通话与用量轮询

- **`task.maxEffortByModel`**（`record`，默认 `{}`，仅配置文件生效）：按不区分大小写的 `provider/id` 最长匹配子串对子代理及重试回退模型压低思考强度上限（不会高于 `task.maxEffort`）。
- **`task.peerMessaging`**（`boolean`，默认 `true`）：设为 `false` 时子代理不再获得同伴列表且无法向同伴与主 agent 发消息，只能通过最终结果汇报。
- **`task.crossInstance`**（`boolean`，默认 `true`）：控制同机其他 omp 实例能否读取代理输出并发送跨实例唤醒消息。
- **`prewalk.escalateTimeoutMs`**（`number`，默认 `1000`）：正整数，指定 `prewalk.auto: 'escalate'` 启动前等待 `judge` 模型判定的超时毫秒数，超时则留在活跃模型。
- **`live.sleepPrevention`**（`enum`，默认 `'off'`，可选 `'off'` / `'idle'` / `'display'`）：在 `/live` 通话连接期间分别对应允许休眠、阻止系统休眠但允许息屏、同时阻止息屏与休眠（手动锁屏仍有效）。
- **`usage.refreshInterval`**（`enum`，默认 `'5m'`，可选 `'30s'` / `'1m'` / `'5m'` / `'off'`）：v19.4.5 新增，控制后台轮询提供商用量接口的周期，`'off'` 关闭后台主动轮询（auth broker 按自身周期轮询）。
- **`statusLine.separator`**（`enum`，默认 `'powerline-thin'`）：v19.4.1 起同时作用于普通状态栏与 `top-rule-chip`。

## See Also

- [OMP 19.4.1–19.4.5：近期五版变更汇总](../omp/release-19-4-1-to-19-4-5.md)
- [OMP 18.20.3–19.3.0 配置项增量](release-config-changes-19-3-0-to-18-20-3.md)
- [OMP 内置 slash 命令全表](../omp-slash-commands/builtin-slash-commands.md)
