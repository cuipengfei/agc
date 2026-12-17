# OMP 19.7.0–19.7.1 版本综述：稳定前缀默认化、`/reload`、`wake: "all"` 与守护进程热升级

> Sources: `can1357/oh-my-pi` v19.7.0 与 v19.7.1 Release Notes（2026-12-15、2026-12-17）；本机 OMP `19.7.1` 源码核查与 `/home/cpf/.omp/agent/config.yml`（2026-12-17）
> Raw: [OMP v19.7.0 至 v19.7.1 发布说明与本机源码核查摘录](../../raw/omp/2026-12-17-omp-19-7-0-to-19-7-1-release-and-source-audit.md)
> Updated: 2026-12-17

## Overview

OMP `v19.7.0`（`2026-12-15T20:31:17Z`）与 `v19.7.1`（`2026-12-17T05:31:50Z`）围绕四条主线演进：将稳定提示词与工具定义改为默认行为并新增 `/reload` 热重载分层、在 Persistent 模式下把侧路请求与分叉全面纳入 prompt cache 复用、为 `task` 批处理与模型点名补充 `wake: "all"` 与严格失败约束，以及修复 OpenAI 兼容端点 64,000 token 静默上限、History 索引、`__omp_worker_daemon` 热替换和 Tern 输入区附件交互。

## 1. 稳定前缀默认化与 `/reload` 命令重组

- **移除 `provider.appendOnlyContext` 与 `AppendOnlyContextManager`**：`v19.7.0` 起稳定提示词与工具定义变为默认行为，由 `WireTools` 与 `Agent.commitWireTools()` 锁定发送给 provider 的工具定义；`provider.appendOnlyContext` 旧值在加载时丢弃。
- **热重载从 `/refresh` 演进为 `/reload`**：
  - `v19.7.0` 规定在 prompt cache 仍热时，中途变更配置、skills、tools、MCP 或指令文件默认暂缓至下次刷新；启用 `context.applyToolChangesImmediately` 可仅对 tools 与 MCP 立即生效。
  - `v19.7.1` 将 `/refresh` 更名为 `/reload`（保留 `/refresh` 别名）并移除 `/reload-plugins`；新增 `/reload keep`（不破缓存、待下次刷新生效，替代原 `/reload-plugins`）与 `/reload tree`（连同全部存活子代理一起重载）。
- **OpenAI / OpenCode Go 增量加工具**：GPT-5.4 及以上支持 `supports-additional-tools`（`additional_tools`）在中途启用工具而不破坏前缀缓存或丢失历史 reasoning。
- **减少误破缓存与侧路复用**：
  - 迟到工具结果追加到对话末尾，不再替换已缓存前缀中的占位符。
  - `images.evictionStep` 默认设为 `25`（即按上限 25% 批量丢弃最老图片，`0` 表示仅删超出部分）；超过 20 张图的 Claude 对话保持已缩放图片一致尺寸；DeepSeek 经 Anthropic 兼容端点无 reasoning 时保留 thinking block 占位。
  - `v19.7.1` 在 Persistent 模式下让 composer 预测、`/btw`、recap、handoff、auto-learn、`/fork`、cut fork 与 `/tan` 复用主对话 prompt cache（且不继承其 deadline）。

## 2. 本机源码核查的五项关键机制

### `edit` 语法收紧归属 `sloppy` 模式

- `v19.7.0` 规定 `edit` 拒绝未知 `@@:` 头（含旧 `@@:begin` 和 `@@:end`），`@@:open` patch 允许以 `*** End Patch` 结尾。
- 源码核查（`pi-coding-agent/src/edit/settings.ts:18-50`、`src/edit/schemas.ts:45-50`）：当前默认 `edit.mode` 为 `sloppy`，上述 `@@:open`、`@@:find`、`@@:rep`/`@@:repn`、`@@:before`/`@@:after` 均属于 `sloppy` 模式，与 `hashline` 和 `magic` 无关。
- `edit.mode: magic` 由主模型用自然语言分段描述改动、后台辅助模型经 `replace`/`read`/`search` 内存循环落盘（`src/edit/magic.ts:1-9`）；本机 `/home/cpf/.omp/agent/config.yml:458-459` 使用 `magic` 模式。

### `task` 的 `wake: "all"` 与 fork-join 的区别

- `v19.7.1` 为 `task` 整次调用或单个任务项新增 `wake: "all"`（默认 `"each"`），同一批次中设为 `"all"` 的子代理共享 `deliveryGroup`（`src/task/index.ts:1405-1411`），先完成的结果先暂存，攒齐后合并成一次 follow-up 唤醒主代理。
- 与阻塞式 fork-join 有两点不同：其一，`task` 调用本身仍异步立刻返回，不阻塞当前轮次；其二，为防极慢任务拖垮提示词缓存，已完成成员的等待窗按 `Math.min(60_000, Math.max(5_000, Math.round(runMs / 4)))` 计算（`src/async/job-manager.ts:50-58`），最少 5 秒（5000 ms）、最多 60 秒（60000 ms），超时后先将已就绪批次送回主代理。

### `^` 模型提及与 `m<N>` 严格失败

- 在输入框使用 `^<模型>` 点名授权模型时，OMP 在当前会话分支注册 `model_mention` 记录并依次生成 `m1`、`m2`…（`^m\d+$`）通用子代理别名（`src/session/model-mentions.ts:35-62`）。
- `v19.7.1` 修复当目标模型不可用（如登录过期或账号不可达）时静默回退主会话模型的问题：用户点名标记 `pinned` 为真时只允许运行该模型或报错中止，并提示具体模型名和对应 `/login` 命令（`src/task/index.ts:191-196`、`src/task/structured-subagent.ts:230-231,630,836-839`）。

### 正文芯片胶囊（chip）与 Tern composer 附件交互

- 正文胶囊标签（`src/modes/fleet-threads.ts:188-201`）：`v19.7.0` 起仅对显式写成 `agent://<id>` 或 `proc://<id>` 的引用渲染实时状态胶囊，普通文本不再误渲染。
- Tern 输入区附件卡片（`src/ui/composer/chips.tsx:1-15,31-65`）：`omp.composer.chips` 在输入框上方显示文本（前 4 行预览与行数/字符数）或图像/视频缩略卡片。`v19.7.1` 支持在 Tern 中直接点击卡片弹出浮层：文本按 JSON/Markdown/纯文本就地编辑或点笔形按钮转外部编辑器，图像进 Tern 标注器画记并在 Done 后替换原图，音视频直接播放。

### `__omp_worker_daemon` 热替换升级

- OMP 单用户共享后台守护进程 `__omp_worker_daemon`（`src/daemon/server.ts:1-6,50-59`）统一管理 LSP、MCP、provider 并发槽位、session 租约、语音与 transcript 服务；新版客户端连上旧守护进程时触发 `upgrade` 原地 `execReplace`（`REPLACE_TIMEOUT_MS = 30_000`）。
- `v19.7.1` 通过 `claims.json` 移交与 `pid`/`startedAt` 进程身份核验（`src/daemon/modules/session-leases.ts:1-36`），允许在会话打开期间推进升级而不被挂起或无响应进程堵住，重启期间支持 `/new`、`/fork`、`/wt` 且不丢原会话写归属。

## 3. 模型目录、工具与稳定性重点修复

- **模型与 Provider**：
  - OpenAI 兼容端点取消 `maxTokens` 的 64,000 token 静默上限（`#23190`），按 `models.yml` 或 `modelOverrides` 发送。
  - 新增小米 MiMo TTS（`xiaomi-tts` / `mimo-v2.5-tts`，`#22940`）；OpenAI 策略拒绝即使经网关返回 5xx 也不再重试（`#23151`）；修复 Z.ai Coding Plan 登录改用自动续期短期 project token（`#22712`）；Anthropic API key 耗尽可切备用 key 或 fallback（`#22952`）；Amazon Bedrock 自动发现模型与跨区 profile；Vertex AI / Google AI Ultra 的 Gemini 3+ 可选开启 `providers.geminiStreamToolArguments`。
  - Antigravity CLI 新增每日清理闲置 14 天会话与超 ~150 KB 回放修复，源码与凭据细节见 [OMP `antigravity-cli`](../omp-auth/antigravity-cli-acp-provider.md)。
- **历史、内存与读取工具**：
  - 重复写 prompt 时自动修复损坏的 history 索引（`#22818`）；大历史 `Ctrl+R` 搜索防抖；compaction 后释放旧 tool output（`#23077`）；Linux 提高 bash/eval/debug 子进程在内存吃紧时的 OOM 终止优先级。
  - `read` 无外部工具时直接渲染 PDF 页面为图片，并支持 `git://show` 与 `skill://` 的 `?q=` JSON 选择器（`#23187`）；以 `!` 或 `$ ` 开头的长粘贴不再被当作命令执行（`#23149`）；大段含图富文本粘贴只弹窗确认一次（`#22490`）。
- **`/live`、`/wrapped` 与 Computer Use**（来自 Release Notes，未在本机逐项实跑）：
  - `/live` 支持会话中途接管上下文与设备选择（新增 5 个 `live.*` 设置项）；新增 `/wrapped [year]` 与 `omp wrapped [year]` 年度统计。
  - Computer Use 新增 `computer.agentCursor`、点击穿透标注画布 `win.presentCanvas()`（默认 60 秒，最长 10 分钟）、`win.captureScoped()`、`win.axDelta()` 与系统音频录制；修复 browser relay 拖拽滞后（`#22967`）及 Windows/X11 光标遮挡标注（`#22965`、`#23063`）。

## See Also

- [OMP 19.6.1 → 19.7.1 配置增量与消费方核查](../omp-config/release-config-changes-19-7-1.md)
- [OMP `antigravity-cli`：把 Google Antigravity CLI 包装成 ACP provider](../omp-auth/antigravity-cli-acp-provider.md)
- [Magic Edit：主模型描述、辅助模型修改](../omp-tools/magic-edit.md)
- [OMP per-call model 与许可机制](../omp-config/per-call-model-and-allowlist.md)
