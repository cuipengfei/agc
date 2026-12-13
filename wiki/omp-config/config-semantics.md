# OMP 配置语义手册

> Sources: can1357/oh-my-pi 源码 `/home/cpf/code-inside/oh-my-pi` (`61a692cf98`)；已安装包 `@oh-my-pi/pi-coding-agent` v18.1.18 与 v18.1.21（streaming edit abort/retry 部分）；本会话取证（upstream/main `d49918fab2` 直读）, 2026-09-22；本机安装包 `@oh-my-pi/pi-coding-agent` v18.4.2 xdev 挂载与 approval 取证, 2026-09-29；本机 oh-my-pi 源码直读（实验性 rollover 四工具门、裁剪保护区）, 2026-11-01；本机安装包 `@oh-my-pi/pi-coding-agent` v18.16.0 provider 协议层配置项源码取证, 2026-11-03；本机 OMP 会话后续核查与离线运行, 2026-11-04；已安装 `@oh-my-pi/pi-ai` 的 `compat.extraBody` 合并顺序与 `gemini-4-argon` 配置取证, 2026-11-11；本机安装包 v18.19.0 `task.steps` 与 `task.autoParallel` 源码取证及实测, 2026-11-12；本机安装包 19.0.1 的 `browser.enabled` 默认值、热加载与 prelude 重算源码及实测, 2026-11-20; 本机 OMP 19.1.1 工具命令设置与本机迁移取证, 2026-11-23; 本机安装包 @oh-my-pi/pi-coding-agent 19.1.1 per-call 身份与 effort ceiling 源码及仓库脱敏配置, 2026-11-24；本机安装包 @oh-my-pi/pi-coding-agent 19.4.9 的设置门控工具热更新、`omp config set` 迁移与 checkpoint/rewind 分支语义源码直读及本机实际操作, 2026-12-08
> Raw: [配置语义源码摘录](../../raw/omp-config/2026-09-11-config-semantics.md); [Notifications、Recap、Stop、Reactions 源码取证](../../raw/omp-config/2026-09-12-notifications-recap-stop-reactions.md); [streaming edit abort/retry 语义核验](../../raw/omp-config/2026-09-14-streaming-edit-abort-retry-semantics.md); [jev-latest-400-root-cause](../../raw/omp/2026-09-22-jev-latest-400-root-cause.md); [2026-09-28-omp-18-4-2-settings-forensics](../../raw/omp-config/2026-09-28-omp-18-4-2-settings-forensics.md); [xdev 挂载对 Prewalk 的影响与 False Positive 分析](../../raw/omp-prewalk/2026-09-29-xdev-mounting-prewalk-false-positive.md); [browser prelude 与 relay 源码摘录](../../raw/omp-tools/2026-10-26-omp-browser-prelude-and-relay-source.md); [computer prelude 与桌面后端摘录](../../raw/omp-tools/2026-10-26-omp-computer-prelude-and-desktop-backends.md); [subagent 并行度闸门与 autolearn 跳过条件源码取证](../../raw/omp-config/2026-10-27-omp-subagent-parallelism-gates.md); [Auto-Learn capture 管线源码取证](../../raw/omp-config/2026-10-28-autolearn-capture-pipeline-forensics.md); [OMP 换窗与裁剪机制](../../raw/omp-config/2026-11-01-omp-experimental-rollover-and-prune-mechanics.md); [OMP Provider 协议层配置项源码取证](../../raw/omp-config/2026-11-03-provider-protocol-config-semantics.md); [OMP 配置当前值与同步状态取证](../../raw/omp-config/2026-11-03-config-current-values-and-sync-state.md); [OMP Provider 配置说法核查与离线运行取证](../../raw/omp-config/2026-11-04-provider-config-claim-audit-and-runtime-probes.md); [Copilot Chat 生成失败传递与 validated 取值取证](../../raw/model-gateway-mismatch/2026-11-11-copilot-chat-generation-failure-and-validated-probe.md); [task.steps 有序阶段执行与 autoParallel 源码取证](../../raw/omp-config/2026-11-12-task-steps-and-autoparallel.md); [19.0.1 路由、下载顺序与开关语义](../../raw/omp-tools/2026-11-20-omp-19-browser-backend-routing-and-downloads.md); [OMP 19.1.1–19.0.1 配置项增量](../../raw/omp-config/2026-11-23-omp-19-1-release-config-inventory.md); [19.1.1 per-call 身份与 effort ceiling 源码摘录](../../raw/omp-config/2026-11-24-per-call-model-identity-and-effort-ceiling.md); [OMP 本机 provider 端点切换](../../raw/omp-config/2026-11-28-local-provider-8787-to-4140-switch.md); [设置门控工具热更新与配置写入归一化](../../raw/omp-config/2026-12-08-settings-gated-tools-live-reconcile.md); [checkpoint/rewind 分支语义与历史重写后果](../../raw/omp-config/2026-12-08-checkpoint-rewind-branch-semantics.md); [OMP 工具表面可见性：三种入口、配置组合与中途开启边界](../../raw/omp-tools/2026-12-08-tool-surface-visibility-matrix.md); [advisor fallback 与 provider 改名的旧注册表证据](../../raw/omp-config/2026-12-05-advisor-fallback-stale-registry.md)
> Updated: 2026-12-13

## 这份手册讲什么

这篇只回答 4 个问题：每项设置做什么、何时触发、对 agent 有什么影响、你在结果里会看到什么。不是 diff 审计，也不是"改了什么"。

## 长上下文与缓存

| 设置 | 做什么 | 何时触发 | 影响与取舍 |
|---|---|---|---|
| `compaction.midTurnEnabled: true` | 允许 OMP 在 tool-loop 衔接点自动压缩 | 已完成一个 tool interaction、准备继续下一步时 | 长工具链任务更不容易中途撞 window；代价是更早压缩，早期细节会变 summary |
| `compaction.idleEnabled: true` | 允许空闲时自动压缩 | agent 空闲且 token 超阈值时 | 暂停回来时常已完成 context 整理；代价是部分旧细节已被摘要化 |
| `compaction.experimentalContextManagement: true` | 实验性 context 管理开关 | 开关开启 + 工具表面 + owner 绑定后生效 | 自动 compact 走 notes-backed rollover，不再调用 summarization model；显式 mode/focus 的 `/compact` 仍走旧管线 |
| `providers.cacheRetention: long` | 要求长 prompt-cache retention | provider 支持时 | Responses 满足 `supportsLongPromptCacheRetention` + 有 promptCacheKey + 无 explicit breakpoints 时发 `prompt_cache_retention: "24h"`；GPT-5.6+ 走 explicit breakpoints 时改发 `prompt_cache_options.ttl: "12h"`；Anthropic/Bedrock 长档为 1 小时，`short` 为 5 分钟 |
| `providers.cacheWarming: idle`（18.4.2 核验） | 缓存条目过期前用 1-token 输出预算重发上一个请求续期 | 提示词缓存条目即将过期时 | 判定式 `预期节省 = 续用概率 × (失效重付价 − 命中价) − 续期成本 ≥ $0.05`；idle 档续用概率固定 0.15（streaming 档在长工具执行期间按 1 计），idle 续期窗口 30 分钟、streaming 60 分钟。便宜模型与短前缀在 idle 档事实上不会触发；`maxTokens: 1` 不保证模型恰好生成一个可见 token。实际调度：无 TTL 不调度；short 300 秒在运行与空闲期均可调度；long 3600 秒运行期调度、空闲期停止；固定 86400 秒首次调度即因一小时安全窗停止 |
| 实验性 rollover 的工具门（`context_notes` + `new_context` + `read` + `grep`） | 决定自动压缩走 notes-backed rollover 还是 `methodOrder` | 每次自动压缩前判定 | 四项工具任一不在生效工具表面（例如 Vibe mode 收缩）时立即回落；改开关后由会话层热更新工具表面（见下表后的 Status） |
| `supersedeReads` / `dropUseless` 裁剪 | 丢弃被后续读取覆盖的结果与无用输出 | 上下文接近阈值、压缩触发时 | 保护最近 8,000 tokens 后缀与 16,000 tokens 尾部；窗外改写会使之后的前缀缓存失效，窗内内容不受影响 |

> **Status: Outdated** (2026-12-08)
> 上表「实验性 rollover 的工具门」一行原写「改开关后要重启会话，工具列表才刷新」，该结论来自 2026-09-12 的源码快照。`reconcileBuiltinTools` 自提交 `6962d5cd2e`（2026-09-24）引入；19.4.9 中设置门控工具在门控开关的值变化时重新登记（`cfgSessionToolGates.listen` → `reconcileBuiltinTools`），磁盘配置重载也会触发同一批变更监听（`settings.ts` 的 `#fireChangesSince` 注释写明 disk reload 会通知监听者），无需重启会话。

## 读文件、编辑、网页读取、Bash 输出

| 设置 | 做什么 | 何时触发 | 影响与取舍 |
|---|---|---|---|
| `read.renderMarkdown: true` | Markdown read 走格式化终端渲染 | `read` 读取 Markdown 时 | 文档更适于人看；若需要字节级原文，别把预览当源文件。只改本地 read 结果的 metadata（`contentType` 标签）与 TUI 渲染路径，provider 上送的 toolResult 不含 details，不影响 LLM 收到的正文 |
| `read.summarize.prose: true` | prose 文件也可进入 read 摘要分支 | read 自身进入摘要逻辑时 | 长文档更快拿到结构摘要；不是所有 prose 都强制摘要 |
| `read.toolResultPreview: true` | read 结果在聊天区显示 inline preview | read tool result 渲染时 | 你能直接在 TUI 对话区看到 read 到了什么。纯 TUI 展示层，不影响发给 LLM 的任何字节 |
| `edit.streamingAbort: false` | streamed edit 的最终 preview 报错时是否中止（本机当前关） | native edit engine final preview 已报 error 时 | 开启时防止被判错的流式 edit 继续提交，但中断后需手动 F5 恢复；关闭则错误走正常 tool result 通道，模型下一轮自动处理，适合无人值守长跑 |
| `providers.fetch: auto` | 网页读取走自动 reader 顺序 | fetch HTML→Markdown 时 | 顺序为 native → trafilatura → lynx → Parallel → Firecrawl → Jina；`auto` 不等于不联网 |
| `shellMinimizer.sourceOutlineLevel: default` | Bash 打印源码时减少 aggressive 压缩 | Bash 输出源码时 | `aggressive` 更偏 outline，可能省掉 function body；`default` 保留更多实现细节 |
| `bash.allowCompoundCommands: false` | 不把 literal `cmd1 && cmd2` 拆开做分段处理 | Bash 命令包含 literal `&&` 链时 | 不是禁止执行 `&&`；整条命令仍整体处理 |

### checkpoint、双击 Escape 与会话树的关系（18.4.2 核验）

`checkpoint.enabled` 只门控 agent 工具 `checkpoint`/`rewind` 的注册（`tools/index.ts`），不影响 TUI 导航：`doubleEscapeAction: rewind` 打开用户消息回退选择器（`showUserMessageSelector`）、`tree` 打开会话树（`showTreeSelector`），走持久化会话树（`input-controller.ts`），与 checkpoint 工具无调用关系。`checkpoint`/`rewind` 的行为是 LLM 上下文管理（探索前 `checkpoint(goal)`，结束后 `rewind(report)` 移除中间工具消息只留简报）；子代理默认禁用，需在 agent-definition `tools:` frontmatter 显式列出。注意 `tools/checkpoint.ts` 的自描述字符串写 "git-based"，但行为文档 `prompts/tools/checkpoint.md` 与源码均无 git 工作树操作，两处表述不一致。

### checkpoint/rewind 的落地方式与前缀缓存（19.4.9 源码核验）

`checkpoint` 与 `rewind` 两个工具本身只做校验与登记：`checkpoint` 在已有活动检查点时拒绝（`Checkpoint already active.`），`rewind` 在无活动检查点或报告为空时拒绝。真正的剪枝在回合结束时由会话层执行：把会话树叶子移回检查点条目并生成分支摘要（`branchWithSummary(checkpointEntryId, report, { startedAt })`），随后追加一条承载报告的自定义消息。插旗点之前的会话条目不被改写，被丢弃的是插旗点之后的探索分支。

完成后的重建会重算消息列表、重置 advisor 会话状态、按分支同步 todo、关闭 Codex provider 会话（`#closeCodexProviderSessionsForHistoryRewrite`）并清空活动检查点。同一工具批次里已执行的兄弟调用会被重挂到新分支，不会因剪枝丢失。

缓存影响分两层：前缀匹配层面，插旗点之前的消息在重建后与剪枝前一致，按前缀语义应继续命中；这是对实现的推断，未实挂请求核对 `cached_tokens`。服务端会话链层面，重建时按方法名 `#closeCodexProviderSessionsForHistoryRewrite` 关闭 Codex provider 会话；若这类会话要靠服务端链式续接（推断，未逐 provider 核对），rewind 后需要重新建立，其服务端缓存能否复用未验证。

与 `/shake` 的分工：`/shake` 在压力驱动下改写历史中段的大块工具输出，被改写位置之后的前缀缓存会失效（见 [OMP Shake 机制](../omp-slash-commands/shake-mechanics.md)）；`checkpoint`/`rewind` 只在插旗点之后剪枝，主干前缀不动，代价是需要模型自己预判并先插旗。

### `omp config set` 会重写整份配置文件并执行迁移

`omp config set` 写入的是整份 `config.yml`，不是单键补丁。19.4.9 上实测，改一个布尔键会顺带触发架构迁移：废弃键 `images.autoResize` 被删除（迁移注释写明旧值「dropped, not carried over」，新键是反向的 `images.noAutoResize`，默认 `false`），旧布尔 `secrets.enabled: true` 被改写为枚举字符串 `on`（`SECRETS_MODES = ["auto", "on", "off"]`，默认 `auto`）。

因此操作上要守两条：改前备份整份文件；改后用 `omp config get <key>` 核对。用 YAML 解析器判断取值会误导——未加引号的 `on` 会被 YAML 1.1 reader 读成布尔 `True`，而在 OMP 侧它是字符串枚举成员。

### 其余 18.4.2 核验的显示/杂项键

| 设置 | 做什么 | 何时触发 | 影响与取舍 |
|---|---|---|---|
| `display.collapseCompacted` | TUI 实时会话记录是否折叠压缩前历史 | transcript 展示构建时（`session/session-context.ts`：仅 `transcript: true` 路径，`collapseCompactedHistory` 为 live TUI surface 服务） | 只影响显示；模型上下文构建是另一条路径 |
| `omitThinking` | 让上游 provider 在响应中不返回思维摘要 | 请求组装时（provider 支持时） | 请求级；与本地显示开关 `hideThinkingBlock`（思维照常产生与返回，仅 TUI 不渲染）分工不同 |
| `showHardwareCursor: true` | 显示终端真实光标 | 常态 | 供中文/日文输入法（IME）候选窗锚定输入位置；语音输入与 live 命令模式会临时关闭再恢复 |
| `python.interpreter: ""` | 指定精确 Python 可执行文件路径 | eval Python kernel 启动时 | 空串即默认形态，表示走自动运行时探测；显式写 `""` 等同于未设置 |
| 会话名称颜色（`sessionAccent`，无配置键） | 给会话名算一个确定性强调色 | TUI 渲染编辑器边框、状态栏会话段时 | `getSessionAccentHex`（pi-tui `theme/session-color.ts`）：会话名 hash 取色相弧位置（深色主题排除黄绿芯与过亮青色系，浅色固定 195-330° 冷色带），与主题色碰撞时沿弧移开，明度彩度继承主题 accent 并按 OKLCH gamut cusp 归一化，浅色主题二分压到 WCAG AA 对比度 |

### streamingAbort 中断之后发生什么（18.1.21 核验）

- **中断即结算，不自动重试**：preview 失败触发 tool-scoped abort 后，agent loop 为该 tool call 补占位 aborted result（标注「Streaming edit preview failed for <path>」诊断）并结束本 turn。guard abort 被定性为 deliberate，源码注释明确「MUST settle the turn instead」，理由是会挂起在飞的 `prompt()` 或抵消拦截意图。
- **F5 = manual-retry，两条路径**：完整但失败的工具批次可在剥掉失败尾巴后**直接重放原 tool calls**（省一次模型调用；部分成功的批次永不重放以免重复副作用）；被截断的批次（含 preview 失败这类带 synthetic placeholder 尾巴的）则剥掉后由模型重新生成。对 preview 失败这个具体 case，F5 的意义是「人确认后再让 LLM 试一次」。
- **自动 retry 的排除范围（精确）**：自动重试分类器中已核验显式排除 guard abort 的是 `reasonlessAbort`、`transportReset`、`prematureClose` 三个分支；`streamStall` 分支无此检查（源码未注释原因），guard abort 是否可能经该通道进入自动重试暂不下定论（未做 guard-abort × stall 实测）。
- **F5 与自动重试的上下文基本等价**：F5 按下时模型相同、上下文近似相同（只剥掉失败 turn）。「自动重试会空烧 token」不能作为反对自动化的理由；两者实际差异是 F5 前的时间窗口给人读诊断/改提示/放弃的介入机会，以及人工按键的天然限速。

## 子 Agent、自动学习与 Todo

| 设置 | 做什么 | 何时触发 | 影响与取舍 |
|---|---|---|---|
| `task.eager: default` | 去掉"偏向委派"的 system prompt 软提示 | system prompt 组装时 | 更依赖模型自行判断是否拆分工作 |
| `task.batch: true` | task 接受批量 `{context,tasks[]}`，一次派发多个 subagent | task tool schema 解析时 | 单次调用批量派发；配合 `task.speculativeLaunch: true`（默认），流式输出完某一项就提前启动该 subagent；启动的 agent 在调用校验失败或被拦截时中止 |
| `task.maxConcurrency: 32` | 限制同时运行的 child agent 数 | task spawn 信号量与 eval workpool 池调度时 | 32 个并发上限，超出排队；两处消费点都在每次调度时实时读取，中途调整立即生效；`0` 为不限制 |
| `task.steps: true` | task 的 `tasks[]` 项改用必填的有序 `steps: string[]`，OMP 按阶段推进 | task 工具 schema 解析与子代理阶段调度时 | 最多 4 条阶段消息、尽量均分靠前多带一步（5 步 → 2-1-1-1，9 步 → 3-2-2-2）；子代理 `yield` 后发下一条，最后一条的结果是整个任务的结果；详见下文小节 |
| `task.autoParallel: suggest` | 对每条新的顶层 user prompt 做并行拆分判定 | 顶层 user prompt 到达时 | 依赖 `judge` 角色与 task 工具，缺一不判定；`suggest` 只报告拆分建议，`on` 注入并行委派提示；详见下文小节 |
| `autolearn.autoContinue: true` | 允许 autolearn 在回合结束后自动发起私有 capture 回合 | `agent_end` 时 | 达到 `autolearn.minToolCalls`（当前 `5`）只是必要条件之一；依次跳过：回合以 aborted 结束、`autolearn.enabled: false`、本回合工具调用数不足、plan 模式启用、回合开始或结束处于 goal 模式。全部通过才续轮；capture 在运行时新 stop 标 pending，不并发。capture 由分离 agent 执行，产物看 `coding-agent-learn` 记忆行或 managed skill，详见 [Auto-Learn capture 管线与可观测产物](autolearn-capture-pipeline.md) |
| `todo.reminders: true` | 存在未完成且未阻塞 todo、模型要提前结束回复时拦截提醒 | 回合结束时 | 最多拦截 `todo.remindersMax` 次 |
| `todo.remindersMax: 2` | 限制每回合 todo 拦截提醒次数 | todo 拦截时 | 系统默认 `3` |
| `todo.eager: preferred` | 在初始 system prompt 中注入软引导，鼓励先建 todo 列表 | system prompt 组装时 | 比 `default` 更积极建 todo；另有 `always` |
| `task.maxEffort: high` | 限制 caller `effort` 和 per-call model grants 的 effort ceiling | task spawn 带 `effort` 或 per-call model grants 时 | caller `effort` 优先；per-call 显式 `:level` 按 ceiling clamp，ceiling 传播到 child session；普通 spawn 两者均无时不经此路径建立 ceiling |

> **Status: Outdated** (2026-11-24)
> 旧说法「只约束显式 hint，不表示未传 hint 的 spawn 被强制降级」不完整：19.1.1 的 per-call models 即使未传 `effort`，也通过 `perCallModelGrants` 建立同一 ceiling；普通 spawn 两者均无时仍不走此 ceiling 路径。

### `task.steps` 有序阶段执行（18.19.0 核验）

开启 `task.steps: true` 后，task 工具的 `tasks[]` 项从单个 `task: string` 变为必填的 `steps: string[]`（每个 item 另有必填的 `solutionSpace`）。阶段消息的分组由 `promptSizes` 决定：最多 `MAX_STEPS = 4` 条阶段消息，尽量均分，靠前消息多带一步（5 步 → 2-1-1-1，9 步 → 3-2-2-2）。子代理完成当前阶段并 `yield`（或发出最终消息）后，OMP 在同一子代理会话中发送下一条阶段消息；最后一条阶段消息的结果是整个任务的结果。阶段产物留在同一会话，后续步骤可直接引用。已发送的阶段消息以 `TASK_STEPS_ENTRY` 记录，`omp --restore` 恢复中断的步骤运行。按对话轮次口径（一次外部输入到完成该输入的响应为一个 turn），旧 `task` 初次执行为 1 个 turn；`steps` 的 turn 数等于实际发送的阶段消息数（五步实测为 4 个 turn）。

### `task.autoParallel`（18.19.0 核验）

`task.autoParallel`（`off`/`suggest`/`on`，默认 `off`）控制 OMP 是否对每条新的顶层 user prompt 做并行拆分判定。判定依赖 `judge` 角色与 task 工具，缺一不判定。`suggest` 只报告拆分建议，`on` 在判定为可拆分时注入并行委派提示。判定对象是顶层 user prompt，与 `steps` 的阶段消息无关。

### subagent 并行度的四道闸门（18.13.1 核验）

把 subagent 并行度拉满需要同时解开四道闸门，任何一道卡住都会成为瓶颈：

| 闸门 | 默认值 | 卡住时的现象 |
|---|---|---|
| `task.maxConcurrency` | `32` | 同时运行的 subagent 数到顶，新 spawn 排队等槽位 |
| `async.maxJobs` | `100` | 会话级后台任务槽位占满，新后台任务被拒绝 |
| `providers.maxInFlightRequests` | `{}`（不限制） | 同一 provider 同一时刻在途 HTTP LLM 请求数到顶，subagent 的 LLM 流排队 |
| `task.batch` | `true` | 主 agent 只能每次 tool call 派一个 flat subagent，`tasks[]` 字段被拒绝 |

provider 级并发另有一条窄槽位路径（`provider-concurrency.ts`）：信号量只包住单次流式请求本身，父代理流结束即释放，避免深 spawn 树因父占槽而互相等待死锁（issue #3749）。该机制目前只注册了 `ollama-cloud`。

历史记录：2026-09-11（commit `b750424`）曾把 `task.batch: true → false`、`task.maxConcurrency: 5 → 4` 与 `task.eager: preferred → default` 一起收紧；2026-10-27（commit `03d688c`）已恢复为 `batch: true`、`maxConcurrency: 32`，并把 `providers.maxInFlightRequests` 从每 provider `5` 改为 `{}`。


## 工具暴露与安全

| 设置 | 做什么 | 何时触发 | 影响与取舍 |
|---|---|---|---|
| `browser.enabled: false` | 不向 eval 内核注入 `browser` 这个 prelude；19.0.1 源码默认 `true` | eval 内核启动与设置变更时（配置文件目录级监视，去抖重载） | agent 不走内置浏览器自动化链路；开启后 `/browser` 只切无头与可见，空会话重建系统提示，进行中的会话在下一条用户消息带隐藏 prelude 通知；运行时架构见 [OMP browser prelude 与 relay 架构](../omp-tools/browser-prelude-and-relay-architecture.md) |
| `computer.enabled: false` | 不向 eval 内核注入 `computer` 这个 prelude（默认关闭，会话内可用 `/computer` 临时开启） | eval 内核启动与设置变更时 | agent 不能用桌面截图、AX 树与原生输入；架构与平台覆盖见 [OMP computer prelude 与桌面自动化](../omp-tools/computer-prelude-desktop-automation.md) |
| `secrets.enabled: true` | outbound provider context 中对匹配 secret 做 obfuscation/redaction | provider request 组装时 | 主 agent 和 Advisor 的动态上下文都走 obfuscator；但 static system prompt、tool schema 原样通过 |
| `eval.tools.enabled: true` | eval 定义的 tools 可暴露给 task/agent/workpool children | task/agent/workpool 组装时 | 子 agent 可用当前会话临时定义的工具 |
| `eval.autoBackground.enabled: true` | 长时间 eval cell 自动后台化 | eval cell 运行超阈值时 | 主对话不被长 eval 阻塞 |
| `tools.commands`（默认 `true`） | 将可发现工具挂载为 Bash 命令（`bash` 与 `todo`/`yield`/`ask`/`grep`/`web_search` 恒定顶层）；`false` 时全部启用工具放顶层 | 建会初期工具分区，或运行时热切换 | 热开启只创建空 `mountedNames`，不重分已激活工具；`mcp.evalNamespaces: true` 时 MCP 工具优先进入 `eval` 命名空间，见 [OMP 工具表面可见性](../omp-tools/tool-surface-visibility.md) |
| `tools.commandDocs`（默认 `catalog`） | 控制已挂载 Bash 命令的说明深度（`catalog`/`builtins`/`inline`） | system prompt 组装时 | `inline` 受 48_000 总预算与 10_000 单工具上限约束；`tools.commands: false` 或 MCP 走 `evalNamespaces` 时不生效 |
| `tools.commandInline`（默认 `[]`） | 为 `builtins` 模式追加匹配 glob 的动态命令内联帮助 | `commandDocs: builtins` 时 | `catalog` 忽略它，`inline` 已尝试内联全部命令 |
| `tools.commandNotices`（默认 `false`） | 在终端 UI 显示命令挂载/卸载提示 | 命令挂载或卸载时 | 不改变模型侧可见性，模型侧另有目录与隐藏变更通知 |
| `inlineToolDescriptors`（默认 `auto`） | 控制顶层原生工具的描述放在系统提示（`on`）还是工具 schema（`off`） | system prompt 组装与工具序列化时 | 与 `tools.commandDocs` 互补，分别管顶层工具与 Bash 命令 |
| `codexResets.autoRedeem: no` | Codex saved rate-limit reset 的自动花费策略 | Codex reset 相关流程 | `unset` 首次询问；`yes` 允许自动检查/花费；`no` 跳过 auto-redeem 检查与自动花费 |

> **Status: Outdated** (2026-11-23)
> v19.1.0 将 tools.xdev、tools.xdevDocs、tools.xdevInlineDevices、tools.xdevNotices 改名为上述四键，并用 bash tool commands 取代旧 xd:// 工具设备。

## 通知与空闲回顾

| 设置 | 做什么 | 何时触发 | 影响与取舍 |
|---|---|---|---|
| `completion.notify: on` | Agent 正常完成一轮时触发终端通知 | `agent_end` 且非 error/abort 时 | 后台运行时知悉完成；Warp 终端因原生 UX 会跳过此通知避免重复 |
| `error.notify: on` | Agent 以 error 停止时触发终端通知 | `agent_end` 且最后 assistant `stopReason === "error"` 时 | 后台运行时立即发现故障；默认 `off`，本机已显式开启 |
| `ask.notify: on` | Agent 用 ask 工具等待输入时触发终端通知 | 每次 `ask` 执行且 `hasUI === true` 时 | 防止 agent 卡住等你而你没注意到 |
| `ask.timeout: 0` | ask 等待用户回答的自动选择倒计时（秒），`0` 禁用 | `ask` 执行时读取；plan mode 下强制禁用 | `0`（当前）最安全；设 15-120 秒可无人值守自动推进 |
| `recap.enabled: true` | 终端空闲后额外生成一次当前进展摘要 | `agent_end` 后，空闲达 `recap.idleSeconds` 时 | 显示在 TUI 状态栏 `※ recap:`，不写入持久对话记录；额外消耗一次 LLM 调用 |
| `recap.idleSeconds: 300` | 空闲多久触发 recap（秒） | 设 `setTimeout` 时；代码 clamp 到 `1-3600` | 当前 300 秒（5 分钟）比默认 240 秒长，减少 token 浪费 |

## 停顿恢复与表情反应

| 设置 | 做什么 | 何时触发 | 影响与取舍 |
|---|---|---|---|
| `features.unexpectedStopDetection: mechanical` | Agent 意外停住时自动恢复 | `stopReason === "stop"` 且无 tool call 时 | `mechanical`：仅 signed thinking-only stop 重试；`smart`：加可见文字分类；`none`：关闭此检测。最多重试 3 次 |
| `providers.unexpectedStopModel` | Smart 模式下判断是否意外停住的小模型 | 仅在 `smart` 档位且可见文字需分类时 | 默认 online TINY/smol（通常更小，实际延迟/成本取决于模型与 provider）；可选本地 on-device 模型 |
| `tui.reactions: true` | 邀请主 Agent 用 emoji 开头回复，提取为前一条用户气泡的 badge | system prompt 组装时（仅 main agent + TUI） | 开关控制的是 prompt 邀请，渲染器解析路径不受此开关门控；每条用户消息最多一个 badge |

## Provider 协议层

| 设置 | 做什么 | 何时触发 | 影响与取舍 |
|---|---|---|---|
| `providers.cacheRetention` | 请求的 prompt-cache 保留档（`auto`/`short`/`long`/`none`，默认 `auto`） | 每次请求传给 provider | Responses 通道满足 `supportsLongPromptCacheRetention` + 有 promptCacheKey + 不支持 explicit breakpoints 时显式发 `prompt_cache_retention: "24h"`；GPT-5.6+ 若支持 explicit breakpoints 则走 `prompt_cache_options.ttl="12h"`。Anthropic/Bedrock 长档为 1 小时，`short` 为 5 分钟。`auto` 不覆盖，用 provider 默认 |
| `providers.cacheWarming` | 到期前重发请求续期缓存（`off`/`streaming`/`idle`，默认 `idle`） | 条目寿命 90% 时（至少提前 10 秒），前提是该档位有 TTL 元数据 | 只对声明了 `promptCache` 寿命的模型触发；TTL 来自 `model.promptCache[tier]`，无声明则 `getPromptCacheTtlMs` 返回 undefined，warmer 不调度。`streaming` 安全窗 ≤60 分钟，`idle` 额外覆盖空闲期、安全窗 ≤30 分钟。预期节省需 ≥ $0.05。`maxTokens: 1` 不保证模型恰好生成一个可见 token。实际调度：无 TTL 不调度；short 300 秒在运行与空闲期均可调度；long 3600 秒运行期调度、空闲期停止；固定 86400 秒首次调度即因一小时安全窗停止 |
| `providers.openaiLiveSteering` | 把用户输入注入正在流式输出的响应（默认 `false`） | transport 为 Codex WebSocket + GPT-6 家族 + 服务端接受 steer | 只在 `openai-codex-responses` 通道实现。非 GPT-6 模型或非 WebSocket 传输不生效。一般失败可只结束当前 response 的 steering；特定错误才暂时标记相关 lane 不支持 |
| `textVerbosity` | OpenAI Responses/Codex 回复长度提示（`low`/`medium`/`high`，默认 `medium`） | 写入请求体 `text.verbosity` | Responses 通道需 `compat.officialEndpoint` 为 true 才写入；Codex 通道需显式配置才转发。已核实传递路径覆盖这两个 Responses API；模型是否遵守需由实际回复验证。models.yml `compat` 覆盖可打开 |
| `tools.format` | 工具调用编码方式（`auto`/`native` + 11 个文本方言，默认 `auto`） | 每次请求构造工具定义与解析回复 | `auto` 下模型未标 `supportsTools: false` 走原生 function calling；为 false 时按模型 id 选偏好方言，未知模型等情况回退 GLM；`native` 强制原生；其他值强制文本方言 |
| `inlineToolDescriptors` | 工具描述放在 system prompt 还是 provider schema（`auto`/`on`/`off`，默认 `auto`） | system prompt 构建与工具 schema 序列化 | `on` 或 `auto` 命中 Gemini：prompt 渲染完整 `namespace functions` 目录，schema 的 `description` 被裁剪。`off` 或 `auto` 非命中（原生通道）：prompt 只列工具名，描述留在 schema。固定 `systemPrompt` 调用者可能跳过默认目录，但原生 schema 描述仍会清理。文本方言路径不发送原生 `tools` 数组，正常 system prompt 目录与文本方言目录可能同时存在 |
| `task.file` | task 工具是否接受 `taskFile` 文件路径作为指令来源（默认 `false`） | task 工具调用校验与派发读取 | 开启后 `task` 与 `taskFile` 二选一；文件需绝对路径或 `local://`、常规文件、UTF-8、非空、≤4 MiB。OMP 读文件内容作为指令传给子代理，路径与 SHA-256 记入 spawn details。审批界面只显示路径，未固定文件内容；审批后文件变化会读取变化后的内容。父侧历史仍可能保存完整任务文本；`taskFile` 不参加参数生成期的提前启动 |

### `officialEndpoint` 已核对的 Responses 路径影响

models.yml 的 `compat.officialEndpoint: true` 是一个声明性标记，OMP 用它判定该端点是否按第一方官方 OpenAI 对待。本次核查的四个相关行为：

1. `text.verbosity` 写入：`options.textVerbosity` 与 `compat.officialEndpoint` 均为真时写入。
2. 有状态串联默认：优先级为请求选项 > `PI_OPENAI_STATEFUL` > `compat.statefulResponses` > `compat.officialEndpoint`。`officialEndpoint: true` 不配 `statefulResponses: false` 会默认开启 `store: true` + `previous_response_id` 链式增量；`statefulResponses: false` 关闭它。`store` 只表示不使用串联，服务端存储资格与服务端 prompt cache 另有前置检查。
3. 泄漏思考修复：官方端点不包装修复流。上游直接返回结构化 reasoning 不属于该修复范围；若上游把 reasoning 标记混入正文，标记会原样显示。
4. 主机请求预算门：只有对应 provider 的预算轴有值时才会裁剪。c8787 无对应规则；部分图片流程仍有通用默认预算，当前 GPT 模型为 text-only。

### 8787 网关的当前适用情况

8787 有两个 provider：`c8787`（`openai-responses`）和 `c8787-chat`（`openai-completions`）；此前指向 8787 的 `openai-codex` 已于 2026-11-28 移除。离线构造与实际 warmer 运行结果：

> **Status: Outdated** (2026-12-13)
> provider 名已变：`c8787` 改为 `copilot-api`，`c8787-chat` 改为 `copilot-api-chat`，`baseUrl` 直连 `http://localhost:4140/v1`。下文的 verbosity、cache key、warming 行为按 `officialEndpoint` 与协议区分，不随改名变化。

- `textVerbosity`：`c8787` 在 `officialEndpoint: true` + `statefulResponses: false` 下，Responses 请求带 `text.verbosity`，`store` 为 false。`c8787-chat` 走 Chat Completions，OMP 不发该字段。8787 是否转发、模型是否遵守未验证。
- cache key：`prompt_cache_key` 由 `promptCacheKey ?? sessionId` 派生，与 `officialEndpoint` 无关；开关只影响 verbosity 等官方端点行为。
- `cacheWarming`：两个 provider 的模型都没有 `promptCache` 声明，warmer 返回 `cache lifetime unavailable` 不调度。响应回显 `"24h"` 不回填 OMP 的 TTL 元数据。固定 `promptCache.long: 86400` 会在首次调度时因一小时安全窗停止，不能作为启用 8787 warming 的方法。
- `openaiLiveSteering`：`openai-codex` 唯一模型 `gpt-5.6-luna` 不是 GPT-6 家族且标了 `preferWebsockets: false`，steering 不生效。普通插话队列仍在响应结束等边界被处理。
- Responses 探针中 7 个成功响应模型里 6 个 GPT 回显 `"24h"`，`mai-code-1.1-flash` 回显 `"in_memory"`；2 个 Gemini 返回 502，3 个 embedding 返回 400。gpt-6-luna 双请求 usage 从写入转为命中，但 TTL、账单折扣和字段来源未验证；直接探针未携带 OMP `cacheRetention`。

### 模型级 `compat.extraBody` 的合并时机

`compat.extraBody` 是一段静态请求体片段，在 `providers/openai-completions.ts` 第 2276 行由 `providers/openai-shared.ts` 的 `applyOpenAIExtraBody` 用 `Object.assign` 合并进最终 `params`。该调用点晚于第 2204 行「工具列表为空时删除 `tool_choice`」的判断，因此有三条确定后果：

- 覆盖单轮传入的 `tool_choice`，包括 `"none"`。
- 工具列表为空的临时回合仍会被合并回该字段。注释记录 `/btw` 与 IRC 后台回复走 `AgentSession.runEphemeralTurn`，该方法设置 `context.tools = []` 与 `toolChoice: "none"`。
- 该合并绕过 `initialCompat.supportsToolChoice` 判断。

本机在 `c8787-chat` 的 `gemini-4-argon` 条目写了 `compat.extraBody.tool_choice: validated`。离线捕获请求体确认最终发送值为 `"validated"`。因此主模型为该模型时，`/btw` 与 IRC 后台回复这类走 `runEphemeralTurn` 的回合也会携带该字段；该条目的 `compactionModel` 指向 `c8787/gpt-6-luna`，摘要回合使用另一个模型。没有 `tools` 时上游如何返回未验证。

`validated` 是 Gemini 原生 API 的函数调用模式之一，Google 文档将其描述为模型在函数调用与普通文字之间自行选择并保证符合提供的 schema。Copilot 客户端只在带工具且 `family` 包含 `gemini-3` 时按 Gemini 专用配置改写该字段。`gemini-4-argon` 直连实测接受 `auto` 与 `validated` 两个取值，结果相同；是否映射到同一模式未确认。

## 关键边界

- `secrets.enabled` 只保护走 provider-context 链路的对话内容，不等于本地 session/file/log 或第三方 extension 都自动被清理。
- `edit.autoRepair` 的 smol 请求不走主 agent / Advisor 的 obfuscation 路径。
- `tools.commandDocs` 是 system-prompt 文档策略，与 `providers.fetch` 的网页抓取后端无关。
- `compaction.experimentalContextManagement` 生效需三重门：配置开关为 true、effective tool surface 同时具备 `context_notes`/`new_context`/`read`/`grep`、调用者为 owner 且绑定 live branch。改开关后需 restart 才刷新工具列表。

> **Status: Outdated** (2026-12-08)
> 上条「改开关后需 restart 才刷新工具列表」来自早期快照，已被 `reconcileBuiltinTools`（提交 `6962d5cd2e`）取代；19.4.9 中设置门控工具随配置文件轮询热更新。详见上文「长上下文与缓存」表后的 Status 块与 [设置门控工具热更新与配置写入归一化](../../raw/omp-config/2026-12-08-settings-gated-tools-live-reconcile.md)。

- 通知路径仅支持终端分层路由（Herdr → cmux → OSC 99/9 → Bell + Linux D-Bus），未提供内置 HTTP/webhook 目标。
- `features.unexpectedStopDetection` 仅控制 signed thinking-only 与可见文字的意外停顿检测；完全空输出或未签名 thinking-only 走独立的空输出恢复机制（最多重试 3 次，停止并报错），不受此开关控制。
- `stopReason` 内部归一化值 `toolUse` 表示「这轮请求执行工具」（Anthropic `tool_use` 映射，`claude-session-store.ts:245`）；turn 带 toolCall 但 stopReason 非 `toolUse` 属 abandoned tool-use，工具不执行（`transform-messages.ts:727-741`）。工具结果后的空 assistant stop 走 empty-stop 守卫：注入 1 条 reminder 后自动再次调用模型（`test/agent-session-empty-stop-guard.test.ts:213-227` 用例），不打 judge。

- `tui.reactions` 仅控制 system prompt 是否向主 Agent 注入 emoji 反应邀请；渲染器解析路径不受此开关门控，偶然的 emoji 开头回复仍可能被渲染为 badge。
- Idle Recap 不走通知路由，仅在 TUI 状态栏显示 `※ recap:` 文本。

## See Also

- [OMP Compaction Model 与 Thinking Level](compaction-model.md) — compaction effort 继承自 session thinkingLevel
- [OMP Compaction 阈值解析机制](compaction-threshold.md) — 阈值三模式与 reserve 公式；contextWindow 是唯一基数
- [OMP Snapcompact 机制](snapcompact-mechanics.md) — 位图帧归档：帧预算、methodOrder 语义、detail:"original" 链
- [workflowz 运行机制与生命周期](../omp-modes/workflowz-runtime-and-lifecycle.md) — workflowz 池、批次、notice 生命周期与相关配置项
- [OMP 实验性上下文管理与 OpenCode DCP 对比](experimental-context-vs-dcp.md) — rollover/notes 机制与 DCP outbound transform 的对比
- [OMP 运行时控制](runtime-controls.md) — steering / follow-up / interrupt 与 parse regression tooling
- [Copilot Chat 生成失败：跨协议传递、用量保留与 OMP 重试边界](../model-gateway-mismatch/copilot-chat-generation-failure-and-omp-retry.md) — `finish_reason: "error"` 的三入口收尾、用量顺序约束与可重试文案
- [Magic Edit：主模型描述、辅助模型修改](../omp-tools/magic-edit.md)
- [OMP 19.1.1–19.0.1 配置项增量](release-config-changes-19-1-1-to-19-0-1.md)
- [OMP 工具表面可见性：三种入口、配置组合与中途开启边界](../omp-tools/tool-surface-visibility.md) — 原生工具、Bash 命令与 eval 命名空间三入口及 12 种组合
- [OMP 命令的等价与不等价](../omp-slash-commands/command-equivalents-and-semantics.md) — /fast 服务档位、/fresh 与 F5、/queue 与直接回车
