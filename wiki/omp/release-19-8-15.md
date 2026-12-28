# OMP 19.8.15 版本综述：原生音视频与 `:transcript`、扩展热重载、工具变更保活缓存与 `/btw` 检索增强

> Sources: `can1357/oh-my-pi` GitHub Release `v19.8.15`（`2026-12-27T16:19:23Z`）, 2026-12-27; 本机 `@oh-my-pi/pi-coding-agent@19.8.15` 源码核查与 `.agents/skills/omp-configs` 快照差量（`19.8.14 → 19.8.15`）, 2026-12-28
> Raw: [OMP `v19.8.15` 发布说明原文与 `steeringTarget` 措辞源码对照摘录](../../raw/omp/2026-12-28-omp-release-19-8-15.md); [OMP `19.8.14 → 19.8.15` 配置与交互面增量、`/extended-context` 双档窗口源码核查与同步验收记录](../../raw/omp-config/2026-12-28-omp-19-8-15-config-delta-and-extended-context-audit.md)
> Updated: 2026-12-28

## Overview

`v19.8.15`（`2026-12-27T16:19:23Z` 发布）围绕五条主线展开：在 `read` / 粘贴 / `@` 通道打通原生视频与 Gemini 音频输入并新增 `:transcript` 时间戳转写；让 `/reload` 与 `/reload keep` 支持扩展与独立自定义工具的热重载，并配合 `Agent.carryWireTools()` / `tool-redefinition` 在兼容模型上中途增改工具而不击穿 prompt cache；把 `/btw` 与运行中 aside 扩充为可做只读搜索、LSP 查询与 Tern 块操作（新增 `btw.ternActions`）；将 `/extended-context` 收窄为会话级覆盖并补入 `--untrusted-project`；以及修复大量缓存计费、Antigravity CLI、浏览器、并发 `bash` 与跨平台 Computer Use 稳定性问题。

跨版配置面：`19.8.14 → 19.8.15` 设置总键数由 `727` 增至 `728`（`+1` 新增 `btw.ternActions`、`0` 移除、`2` 项指纹变化），斜杠命令维持 `97` 条（`/extended-context` 与 `/reload` 指纹更新）。

## 破坏性变更与本机影响

- **`@oh-my-pi/pi-ai` 移除 `ANTHROPIC_OAUTH_GRANT_TTL_MS` 导出**：改为从 `@oh-my-pi/pi-catalog/compat/auth` 调用 `authPolicyFor("anthropic")?.grantTtlMs`。
- **本机扩展兼容性核对**：对仓库 `omp/` 下的自定义扩展执行符号扫描，未命中 `ANTHROPIC_OAUTH_GRANT_TTL_MS` 以及 `v19.8.13` 迁移的 `splitPathAndSel` / `hasError` 等旧导出；现有扩展（`agy-sensitive-guard.ts`、`deny-mnemopi-grep.ts`）使用的均为仍在 `@oh-my-pi/pi-coding-agent/tools/path-utils` 内的 `splitPathAndSelPreferringLiteral*`。

## 核心新增与行为变化

### 1. 原生音视频输入与 `:transcript` 转写（`#22540`、`#22567`、`#22568`、`#22570`、`#22571`、`#16611`）

- **`pi-catalog` 与 `pi-ai`**：新增 `video` 输入模态，目录现为 Google API / OpenCode 的 Gemini 以及 OpenCode Go 的 MiMo V2.6 Flash、GLM 5.3 Flash 声明音视频支持；Gemini（Generative AI / Vertex / Interactions）支持原生音频与视频输入，兼容的 Chat Completions 模型支持原生视频输入；`pi-agent-core` 上下文用量估算纳入发送给模型的音视频。
- **`read`、粘贴与 `@` 提及**：支持直接发送本地或 URL 视频给兼容模型、经 `read` 发送音频给 Gemini，并支持 `path:start-end` 片段选取（含起始于 `0` 与以 `:00` 结尾的时间戳，`#24613`）；粘贴或提及的 MKV、AVI、WMV、M4V 自动转码为 MP4；超出 provider 媒体上限时按最旧媒体淘汰，缺失 `ffprobe` 时给出安装提示。
- **`read recording:transcript`**：对音频或视频文件（可附加时间范围）生成带时间戳的转写文本；模型路由与超时复用 `images.questionRouting`（录音仅走活跃模型，否则仅回退到显式配置的 `vision` 或 `default` 角色）与 `images.questionTimeoutMs`。
- **`models.yml` 覆盖优先级**：自定义模型可声明 `video` 输入，且显式 `input` 列表现优先于内置 catalog 声明的输入类型。

### 2. 扩展热重载与工具变更保活 Prompt Cache（`#15774`）

- **`/reload` 与 `/reload keep` 热重载扩展**：无需重启会话即可刷新扩展、扩展快捷键与独立 custom tools；加载失败时报错并保持上一可用版本活跃；流式回复期间触发会等待 agent 让出；替换前向扩展派发 `session_shutdown`（`reason: "reload"`）；软链扩展可追踪新目标；`/reload tree` 与子代理视图内的 `/reload` 会把父会话最新规则、skills 与上下文文件同步到存活子代理。
- **中途变更工具不破缓存**：`Agent.carryWireTools()` 支持在兼容 provider 上重定义已声明工具（旧定义保留在 `WireTools.superseded`），`pi-catalog` 新增 `tool-redefinition` 能力标记。兼容 Claude 模型从 reload、设置和 MCP 接到的工具变化（含 `/reload keep`）可即时生效而不使 prompt cache 失效；GPT-5.4 及以上在 OpenAI API、Stencil Cloud 与 OpenCode Go 上对中途新增工具同样保活缓存。

### 3. `/btw` 与运行中 aside 能力扩展

- **只读检索与 Tern 操作**：`/btw` 与 mid-turn asides 可搜索文件、代码与网页并执行只读 LSP 查询（拒绝 `ssh://` 等非只读路径）；在 Tern 中还可列读块并按请求打开新块、标签页、会话或文件（由新增开关 `btw.ternActions` 控制，默认 `true`）。
- **卡片与历史行为**：mid-turn asides 保留在发出位置的独立卡片内，新建 aside 时就地折叠前一张；失败、中止或重启后保留对话历史，经 aside 转交给主代理的消息保留 `ultrathink` 与 `chillax`（`#24073`）；回答卡支持渲染图片、内嵌页与 SVG，Tern `/btw` 历史支持键盘滚动（`#24211`）。

### 4. 安全、会话作用域与工作流

- **`--untrusted-project`**：配合在项目外启动并用 `--cwd` 指向目标目录，忽略项目自带配置、提示词和代码并禁用 LSP。
- **`/extended-context` 收窄为会话级**：仅影响当前会话，全局默认统一在 `/settings` 的 Extended Context 中配置；在 `/settings` 修改或重置设置可清除命令行或斜杠命令施加的会话级覆盖（详细双档窗口源码机制见 [OMP 19.8.14 → 19.8.15 配置与交互面变化](../omp-config/release-config-changes-19-8-15.md)）。
- **`web_search` 完整摘录与 `usageAwareFallback` 回切**：`web_search` 缩短摘录时附带 `local://` 路径供直读搜索商返回的完整摘录（`#23426`）；`usageAwareFallback` 在原模型额度恢复后自动切回，`/switch` 与 `/model` 显示将返回的目标模型（`#23395`）；Claude 登录到期前 3 天内每日提醒一次续登。

## Release Note 与 `19.8.15` 源码分歧：`steeringTarget` 默认值方向

> **Status: Disputed**
> `v19.8.15` GitHub Release Notes 原文写到：`"This first applies to steeringTarget, whose default changes from steer to aside."`；但核对本机已安装的 `@oh-my-pi/pi-coding-agent@19.8.15` 源码，`src/modes/settings.ts:1280-1284` 注册的 `cfgSteeringTarget` 默认值仍为 `"steer"`，`src/modes/default-changes.ts:91-97` 的 `DEFAULT_CHANGES` 记录的仍是 `previous: "aside"` → 当前 `"steer"`（与 `v19.8.13` 提交 `4565c597d6` 回调一致），且本机 `19.8.15` 快照确认 `steeringTarget` 在 `unset` 下的生效值为 `"steer"`。实际运行行为以源码为准。

## 重点稳定性与平台修复

- **缓存、计费与模型路由**：
  - 长 GPT-5.6+ 会话（OpenAI / `stencil`）离开 `5–30` 分钟回来不再误判缓存过期而触发不必要压缩，空闲 `wait` 上限由 `4` 分钟放宽至 `10` 分钟（`#24478`）；`stencil` 上 Claude 会话在 `providers.cacheWarming` 开启时保持 `5` 分钟缓存保活（`#24479`）。
  - Claude 增加第 `21` 张图片不再缩放此前超过 `2,000` 像素的大图而击穿缓存，新增 `many-image-max-edge` 规则（`#24267`）；带逐消息 effort 的 Claude composer 预测在 `30` 轮及以上会话中不再导致历史缓存按非缓存计费（`#24491`）；NanoGPT（`90` 张）与 Snowflake（`20` 张）上调 Claude 单请求图片上限（原均为 `5` 张，`#24243`）；Devin 官方端点上 Gemini 4 Hydrogen/Neon 上限提至 `80` 张、Carbon 提至 `72` 张（原 `60` 张，自定义端点仍 `40` 张，`#21881`）。
  - 经 OpenAI 兼容网关调用 Claude 遇 thinking-block signature 报错可自动恢复（`#24119`）；跳过并报告含 `$filter` 等不支持参数名的工具（`#24290`）；Stencil DeepSeek 支持顶层 `anyOf`/`oneOf` 工具 schema（`#24278`）；自定义 `deepseek` 聊天模型不再错误继承同名内置搜索引擎元数据（`#24388`）；Fireworks / Fireworks Nexus / Kimi K3.1 Pro 等修复缓存亲和与跨工具推理保留（`#24574`）。
- **Antigravity CLI 与凭据可靠性**：
  - 多文件 `magic` 编辑为每个文件建立独立 provider session 且结束即关（`#24285`）；本地历史缩短（如 shake）后可正常续聊而避免触发回放上限（`#24174`、`#24220`）；过期凭据改为刷新或轮换而非立刻登录失败（`#24172`）。
  - 本地账号库短暂加锁不再导致账号在所有运行中会话不可用 `5` 分钟（`#23751`、`#24068`）；并发刷新超租约改为重试、解锁 keychain 后自动读取其他会话刷新的凭据、无法解密时明确解释而非误报缺 API key（`#24358`、`#24328`、`#24507`）；auth gateway 透传 `text.format` / `response_format` 并在上游不支持时返回 HTTP `400`（`#24499`），保留非流式 `429` 的 `Retry-After`（`#24366`），修复 scoped 客户端申请 service tier 串用凭据（`#24196`）。
- **Agent 循环、压缩、编辑与并发 Shell**：
  - 工具循环防护在连续 `16` 次相同工具调用时中止循环（`#24320`）；软压缩遇到空白摘要保留原对话（`#24351`）；`ask` 表单回答在 `/shake`、自动 shake 与 Spotlight 压缩后保留（`#24075`）；图片省略提示跨请求/resume/fork/rewind 保持稳定，`/btw`/advisor/auto-learn 不再改变主对话发图集合（`#23687`、`#24267`、`#24243`）。
  - `edit` 拒绝修改因 `read`/`grep`/`ast_grep` 截断而从未见过的行（`#24401`）；`apply_patch` 原样保留未改动的上下文行（`#24585`）；Cursor StrReplace 不再把 Spotlight 续行标记写入文件（`#24232`）；切换会话或目录丢弃待处理工具审批（`#23884`）。
  - 大会话压缩保存不阻塞编辑器（`#24664`）；长 `bash` 循环仅展示最近 `10` 次工具调用并汇总计数；重叠 `bash` 调用不再把存活后台任务误报为 killed（`#24596`）；修复子进程继承管道未读完 stdin 导致 builtin 跳行/乱序（`#23555`、`#24225`）；阻止终止进程组 `1` 群发信号（`#24034`、`#24060`）；后台任务结果与 `wait` 进度不再夹带中间管道输出（仍可通过 `proc://<id>/streams` 查看，`#24279`）；父子代理互等 `wait` 即时报告死锁（`#24146`、`#24224`）；多子代理会话结束不再反复全量重读 session 文件（`#21921`）；`commit.draft()` 在 `chdir` 切仓后拒绝默默提交到原会话仓库（`#24463`）。
- **Browser、LSP、Tern 与 Computer Use**：
  - Chromium 截图支持滚动后选择器变化与单次捕获 JPEG/WebP（`#24648`、`#24492`），`tab.waitForText()` 支持正则/忽略大小写/open shadow root（`#24405`、`#24625`），WebKit/Tern 等待 body 并在资源卡住时保留可读页面（`#24451`、`#24449`、`#24493`），临时 browser profile 退出即清（`#24506`）。
  - `rust-analyzer` 遵循各 checkout 独立 toolchain 并在未加载 crate 时说明，LSP 失败按工具错误报告且 shell 调用以状态码 `1` 退出（`#24588`、`#24589`、`#24393`）；`issue://` 与 `pr://` 断连重试一次（`#24590`）；`history://` 与 `session://` 预算视图跳过单条过大消息而非返回空历史（`#24421`）。
  - 修复 Tern 重建 pane 丢滚动请求（`#24211`）、相邻 emoji 编辑残留删掉的文字（`#24128`）、Konsole 等无占位符 Kitty 图形终端内联图片消失/残留（`#24556`）；修复 macOS `omp stats` 延迟（约 `1` 秒内刷新，原最高 `5` 分钟，`#24433`）与 macOS/Windows/X11 Computer Use 性能及快捷键布局问题（`#24447`、`#24475`、`#24477`、`#24511`、`#24512`）。

## 证据边界

- 版本变更条目来自 `v19.8.15` GitHub Release Notes，其中 `steeringTarget` 默认值、`btw.ternActions`、`images.questionRouting`、`images.questionTimeoutMs`、`/extended-context`、`extendedContext` 与 `/reload` 已对照本机 `19.8.15` 源码核实；其余 PR 细节以发布说明为准。
- 音视频输入、`:transcript` 转写、扩展热重载与 `--untrusted-project` 尚未在本机交互会话中做端到端实操验证。

## See Also

- [OMP `19.8.14 → 19.8.15` 配置与交互面变化及 `/extended-context` 源码机制](../omp-config/release-config-changes-19-8-15.md)
- [OMP `19.8.13–19.8.14` 版本综述](release-19-8-13-to-19-8-14.md)
- [OMP 默认配置变更提示机制（changed-default prompts）](../omp-config/changed-default-prompts.md)
- [OMP 内置 slash 命令全表](../omp-slash-commands/builtin-slash-commands.md)
