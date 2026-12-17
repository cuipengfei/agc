# OMP v19.7.0 至 v19.7.1 发布说明与本机源码核查摘录

> Source: `https://github.com/can1357/oh-my-pi/releases/tag/v19.7.0`、`https://github.com/can1357/oh-my-pi/releases/tag/v19.7.1`、本机 `/home/cpf/.bun/install/global/node_modules/@oh-my-pi/pi-coding-agent/src`（OMP `19.7.1`）与 `/home/cpf/.omp/agent/config.yml`
> Collected: 2026-12-17
> Published: 2026-12-17

## Release 时间线

- `v19.7.0`：`2026-12-15T20:31:17Z`，https://github.com/can1357/oh-my-pi/releases/tag/v19.7.0
- `v19.7.1`：`2026-12-17T05:31:50Z`，https://github.com/can1357/oh-my-pi/releases/tag/v19.7.1
- 此前基线：`v19.6.1`（`2026-12-14T07:13:31Z`）

## v19.7.0 核心变更摘录

- `@oh-my-pi/pi-agent-core`：
  - Breaking: 移除 `AppendOnlyContextManager` 与 `InheritedToolDescriptions`，改为 `WireTools` 与 `Agent.commitWireTools()` 等方法锁定发送给 provider 的工具定义。
  - Fixed: 迟到的 tool result 追加到对话末尾而不是覆盖已缓存前缀的占位符；OpenAI 远程压缩可在紧接着变更工具配置或推理强度前裁剪超大工具结果（#22950）。
- `@oh-my-pi/pi-ai` / `@oh-my-pi/pi-catalog`：
  - GPT-5.4 及以上在 OpenAI 与 OpenCode Go 支持会话中途增量启用工具（`supports-additional-tools` / `additional_tools`）而不破前缀缓存、不丢历史 reasoning。
  - Gemini 3+ 在 Vertex AI 与 Google AI Ultra 支持按需流式输出工具参数（`streamFunctionCallArguments`，默认关闭）；Gemini 启用 `drop-unparsed-tool-calls` 避免回放未解析调用。
  - Anthropic API key 额度耗尽时可切换备用 key 或 usage-limit fallback 而不停在 HTTP 400（#22952）；超过 20 张图的 Claude 对话保持已缩放图片一致尺寸减少缓存失效；DeepSeek 经 Anthropic 兼容端点无 reasoning 时保留 thinking block 占位。
  - Amazon Bedrock 自动发现当前区域模型与跨区推理 profile；修复无小数点版本号的模型 ID（如 `openai-gpt-55`、`claude-opus-45`）解析。
- `@oh-my-pi/pi-coding-agent`：
  - Breaking: 移除 `provider.appendOnlyContext`，稳定提示词与工具定义改为默认行为，旧值加载时丢弃。
  - Breaking: `edit` 拒绝未知 `@@:` 头（包括旧的 `@@:begin` 和 `@@:end`），字面头需用 `\` 转义；`@@:open` patch 允许以 `*** End Patch` 结尾。
  - `/live` 支持会话中途接管近期上下文与边工作边对话，新增麦克风/扬声器选择器（`i`/`o`）及 `live.inputDevice`、`live.outputDevice`、`live.echoCancellation`、`live.noiseSuppression`、`live.autoGain`；`live.voice` 默认改为空字符串跟随 ChatGPT 账号语音。
  - 热重载机制：prompt cache 仍热时，中途修改配置/skills/tools/MCP/指令文件默认暂缓至下次刷新；引入 `/refresh`（破一次缓存立即生效）与 `context.applyToolChangesImmediately`（仅针对 tools/MCP），`/reload-plugins` 不再强制刷新。
  - 新增 `images.evictionStep`（默认 25%，设为 0 只删超出量）、`composer.bar`、`providers.geminiStreamToolArguments`、`computer.agentCursor`、点击穿透标注画布 `win.presentCanvas()`（默认 60 秒，最长 10 分钟）、`win.captureScoped()`、`win.frames()`、`win.axDelta()`、`computer.systemAudio.record()`、`glob` `!` 排除模式、Kitty/Ghostty 本地文件快传内联图（`PI_NO_KITTY_FILES=1` 可关）。
  - 正文 agent/job 芯片要求显式 `agent://<id>` 或 `proc://<id>`；重复写 prompt 时修复损坏的 history 索引（#22818）；`/review` 与 `/annotate code-review` 支持实时搜全部 open PR/MR 并直接打开编号或 URL（#22760）；隔离多实例和 SDK session 的 model preset（#22741）；`cfg://…/save` 改 preset 管辖角色时提示 `/modelpreset save`；移除冗余状态提示。

## v19.7.1 核心变更摘录

- `@oh-my-pi/pi-ai` / `@oh-my-pi/pi-catalog`：
  - 新增 `xiaomi-tts` 语音 API 与小米 MiMo TTS（`mimo-v2.5-tts`，#22940）。
  - Antigravity CLI 每日自动清理闲置满 14 天的已保存会话（`configureAgyConversationSweep(false)` 可关闭）；托管 `agy` 更新自动清理早于上一版本的安装包；修复账号轮换或重启后超过约 150 KB 回放上限的会话恢复，修复 tool call 通知迟到导致 turn 失败。
  - OpenAI 策略拒绝即使经网关返回 5xx 也不再重试（#23151）；修复 Z.ai Coding Plan 登录改用自动续期短期 project token（#22712）。
- `@oh-my-pi/pi-coding-agent`：
  - Breaking: 移除 `/reload-plugins`，改用 `/reload keep`；`/refresh` 更名为 `/reload`（保留 `/refresh` 别名），新增 `/reload tree` 同步重载全部存活子代理。
  - Breaking: `splitBtwInject` 与 `BtwInjectParts` 移至 `@oh-my-pi/pi-coding-agent/session/btw-inject`（#22962）。
  - 新增 `/wrapped [year]` 与 CLI `omp wrapped [year]`（12 月 1 日至 1 月 15 日启动时提示一次）。
  - 新增 `task` 的 `wake: "all"`（整批或单条设置，将并发后台子代理结果合并为一次 follow-up，#21446）。
  - 新增仅配置文件项 `providers.antigravity-cli.conversationSweep`（默认 `true`，设为 `false` 跳过 14 天清理）。
  - 新增 Tern composer 附件点击交互（文本就地编辑或在外部编辑器打开、图片标注、音视频播放）。
  - 修复：大历史 `Ctrl+R` 搜索防卡顿；带 `^` 标记模型的 `m<N>` 代理不可用时不再静默回退主会话模型而是报错并提示 `/login`；OpenAI 兼容端点不再受 64,000 token 静默上限限制（#23190）；daemon 升级可在会话开启期间推进且不再被挂起或无响应进程阻断（#23152、#22857、#22868）；Persistent 模式下 composer 预测、`/btw`、recap、handoff、auto-learn、`/fork`、cut fork 与 `/tan` 复用主对话 prompt cache 且不继承 deadline（#22767）；compaction 后释放旧 tool output 降低内存占用（#23077）；Linux 提高 bash/eval/debug 子进程 OOM 终止优先级；`read` 无外部工具直接渲染 PDF 页面为图片并支持 `git://show` 与 `skill://` 的 `?q=` JSON 选择器（#23187）；以 `!` 或 `$ ` 开头的长粘贴不再按 shell/Python 命令执行（#23149）；大段富文本含图粘贴只确认一次（#22490）；修复 browser relay 拖拽光标滞后（#22967）及 Windows/X11 agent 光标遮挡标注（#22965、#23063）、Windows 后台点击 WPF 按钮（#21900）。

## 本机 OMP 19.7.1 源码核查摘录

### 1. `edit` 模式与 `@@:` 语法归属

- `pi-coding-agent/src/edit/settings.ts:18-50`：`EDIT_MODES = ["apply_patch", "hashline", "patch", "replace", "sloppy"]`；`EditModeSetting = EditMode | "magic" | "none"`；`cfgEditMode` 默认值为 `"sloppy"`。
- `pi-coding-agent/src/edit/schemas.ts:45-50`：`sloppyEditSchema` 描述明确写出 `Under @@:open path, put literal old lines under @@:find, then literal new lines under @@:rep (one match) or @@:repn (all matches; whole words for a bare identifier). ... To insert beside the Find text, use @@:before or @@:after instead.`。因此 `@@:` 语法收紧针对的是 `sloppy` 模式，而非 `hashline` 或 `magic`。
- `pi-coding-agent/src/edit/magic.ts:1-9`：`edit.mode: magic` 由主模型按 `# path` 节描述改动，后台辅助模型在内存缓冲区上经 `replace`/`read`/`search` 多轮循环应用改动。本机 `/home/cpf/.omp/agent/config.yml:458-459` 配置为 `edit.mode: magic`。

### 2. `task` 的 `wake: "all"` 动态等待窗口

- `pi-coding-agent/src/task/index.ts:1405-1411`：`wake` 值为 `"all"` 的同批任务项共享同一个 `deliveryGroup`（`wave`）。
- `pi-coding-agent/src/async/job-manager.ts:50-58`：`defaultWaveHoldMs(runMs)` 返回 `Math.min(60_000, Math.max(5_000, Math.round(runMs / 4)))`，即每个已完成成员最少等待 5 秒（5000 ms）、最多等待 60 秒（60000 ms），按自身运行时长 1/4 动态缩放，确保在 5 分钟 prompt cache 有效期内释放，不会被极慢兄弟无限阻塞。

### 3. `^` 模型提及与 `m<N>` 代理

- `pi-coding-agent/src/session/model-mentions.ts:35-62`：用户在输入中通过 `^` 提及模型（可带思考强度与速度后缀如 `^opus:fast`）后，在当前会话分支注册 `model_mention` 记录，按序分配 `^m\d+$`（`m1`、`m2`…，即 `m<N>`）通用子代理别名。
- `pi-coding-agent/src/task/index.ts:191-196` 与 `src/task/structured-subagent.ts:230-231,630,836-839`：用户标记模型 `pinned` 为真时只允许运行该模型或直接失败，不回退调用方模型。

### 4. 正文芯片胶囊（chip）与 Tern composer 附件卡片

- `pi-coding-agent/src/modes/fleet-threads.ts:188-201`：仅当正文包含显式 `agent://<id>` 或 `proc://<id>` 且命中已知代理/作业时才渲染为实时状态胶囊标签（chip）。
- `pi-coding-agent/src/ui/composer/chips.tsx:1-15,31-65`：`omp.composer.chips` 为输入框上方的圆角附件卡片带（文本预览前 4 行并标注行数/字符数，图片/视频显示预览帧与像素尺寸）；在 Tern 中点击卡片弹出对应浮层，文本按 JSON/Markdown/纯文本就地编辑或点击笔形按钮在外部编辑器打开，图片进入 Tern 标注器并在 Done 后替换原图，音视频直接播放。

### 5. 单用户共享 daemon 热替换升级

- `pi-coding-agent/src/daemon/server.ts:1-6,50-59`：单用户后台守护进程名为 `__omp_worker_daemon`，托管 LSP、MCP、provider 并发槽位、session 租约、语音与 transcript 等模块；新版客户端连接旧 daemon 时请求 `upgrade` 原地 `execReplace` 热替换（`REPLACE_TIMEOUT_MS = 30_000`）。
- `pi-coding-agent/src/daemon/modules/session-leases.ts:1-36`：通过 `claims.json` 在新旧 daemon 映像间移交会话租约，按 `pid` 与 `startedAt` 校验同进程归属，重启期间既防并发抢写又允许原进程恢复租约继续保存。
