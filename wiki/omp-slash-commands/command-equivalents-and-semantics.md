# OMP 命令的等价与不等价

> Sources: `@oh-my-pi/pi-coding-agent` 19.6.0 随包源码直读（2026-12-13）; `@oh-my-pi/pi-coding-agent` 19.8.6 与 `@oh-my-pi/pi-agent-core` 源码直读及本机配置核对（2026-12-20）; `@oh-my-pi/pi-coding-agent` 19.8.15 `handoff.ts`/`local-handoff.ts` 源码直读与 smolscan/soft/handoff 三者模型路径订正（2026-12-29）; `@oh-my-pi/pi-coding-agent` 与 `@oh-my-pi/pi-ai` 19.8.15 `/fresh` 6 类 Provider 状态源码直读（2026-12-29）
> Raw: [OMP 19.6.0 命令语义与等价关系源码取证](../../raw/omp-tips/2026-12-13-omp-command-semantics-source-audit.md); [OMP 19.8.6 `/compact <text>` 与 `/handoff <text>` 源码与本机路由取证](../../raw/omp-slash-commands/2026-12-20-compact-vs-handoff-with-text-source-audit.md); [OMP soft/handoff/smolscan 三条独立模型选择路径源码取证（含订正）](../../raw/omp-config/2026-12-29-soft-handoff-smolscan-model-path-distinction.md); [OMP v19.8.15 `/dose`、`/fresh`、`/review` 源码与 OCR `v1.15.5` 对照取证](../../raw/omp-slash-commands/2026-12-29-omp-19-8-15-dose-fresh-review-source-audit.md)
> Updated: 2026-12-29

## 这篇讲什么

五组看起来能互替、实际边界不同的命令：`/fast` 家族、`/branch` 与双击 Esc、`/fresh` 与 `/retry` 与 `F5`、`/queue` 与直接回车、带文字的 `/compact <text>` 与 `/handoff <text>`。另附 `/dirs` 与「模型本来就能读任意路径」的区别，以及 `smolscan`/`handoff`/`soft` 三者的模型选择路径与产物差异。

## `/fast`、`/ultrafast`、`/slow`：档位不是模型

三个命令都只改 Provider 服务档位，不换模型、不改采样。

| 命令 | 对应档位 | 可用范围 |
|---|---|---|
| `/fast` | `priority` | OpenAI、Anthropic、Google（Gemini API 与 Vertex）、Devin |
| `/ultrafast` | `ultrafast` | OpenAI 原生；在仅支持 `priority` 的模型上回退 Fast 并提示 |
| `/slow` | OpenAI/Google 的 `flex`；Anthropic 订阅低优先级 | 按 family 判定 |

旧写法 `/fast ultra` 等价于启用 Ultrafast。单次请求也可在 `/switch` 或 `/model` 的 `:speed` 后缀里覆盖。不支持时命令直接报 `<tier> is unavailable for <model>.`，不会静默降级到别的模型。

`priority` 档的实际计费单价未在源码中体现，需要按各家定价核对。

## `/branch` 与双击 Esc

默认配置下两者打开同一个回溯选择器，但触发条件不同：

| 入口 | 条件 | 结果 |
|---|---|---|
| `/branch`（别名 `/rewind`） | 无条件 | 打开 transcript rewind 选择器，选定消息后从该点分叉并保留旧路径 |
| 双击 Esc | 主会话、编辑器为空、无流式输出、无 bash/eval 运行、无待处理 ask | 按 `doubleEscapeAction` 执行 |

`doubleEscapeAction` 是枚举，取值 `rewind`（默认，等价 `/branch`）、`tree`（打开 `/tree`）、`none`（关闭）。聚焦子代理时双击 Esc 不触发回溯。旧值 `branch` 读取时迁移为 `rewind`。

## `/fresh`、`/retry`、`F5`

| 操作 | 动作 | 重发消息 | 条件 |
|---|---|---|---|
| `/fresh` | 关闭 Provider 服务端会话状态、轮换服务端 session id、失效推测 | 否 | 流式期间禁用 |
| `/retry` | 重跑上一轮失败的 agent turn | 是 | 流式期间提示等待 |
| `F5` / `Alt+R` | 有在途请求时按 stream stall 中断并触发自动重试；否则调用 `retry()` | 是 | 任何时候 |

`/fresh` 只解决服务端状态污染，不解决「上一轮失败」；`F5` 与 `/retry` 在空闲时等价，差别是 `F5` 还能踢断卡住的在途请求。

`v19.8.15` 源码（`builtin-lifecycle.ts:602-618`、`agent-session.ts:9388-9419`）中，`freshSession()` 在非流式状态下依次执行：`#closeAllProviderSessions("fresh session")`（逐一调用 `state.close()` 并清空 `#providerSessionState`）、`#maintenance.cancelSpeculation()`、`#freshProviderSessionId = Bun.randomUUIDv7()`、`#syncAgentSessionId()`、`#memory.rekeyForCurrentSessionId()`、`#restartHeads()`。本地对话记录、模型与设置不动；下一回合是否命中 prompt cache **取决于 Provider、缓存键策略与账号路由**：`openai-shared.ts:700-717` 的 `getOpenAIRequestPromptCacheKey` 对支持显式缓存断点的官方模型（`supportsPromptCacheBreakpoints`）不发送 `prompt_cache_key`，且 `freshSession()` 仅轮换 `agent.sessionId` 并跳过 `seedCredentialPins()`、不会清空显式 `promptCacheKey`（`agent-session.ts:8845-8870,10713-10717`），因此并非所有链路都会冷重建。

`pi-ai/src/providers/` 中实现 `#providerSessionState` 与 `close()` 的 6 类 Provider 分别清理以下服务端状态：

| Provider | 源码位置 | `close()` 清理的状态与用途 |
|---|---|---|
| OpenAI Responses | `openai-responses.ts:176,189,195,469-475` | 清空 `previous_response_id` 链式续接基线（只发增量输入、由服务端按旧响应 ID 拼接历史），迫使下次请求重发当前模型上下文（经压缩后按 `session-context.ts:501-603` 的 `buildBranchContext()` 发送摘要与保留/后续消息，而非未压缩全量历史），摆脱链式污染或失效响应 ID |
| Anthropic | `anthropic.ts:257,426,450-469` | 清除 `ANTHROPIC_OPAQUE_CLIENT_ANCHOR_KEY` 不透明客户端锚点及回退标记，下轮重建 |
| OpenAI Codex Responses | `openai-codex-responses.ts:266,740,772` | 关闭常驻 WebSocket 连接 |
| GitLab Duo Workflow | `gitlab-duo-workflow.ts:351,392,867` | 关闭常驻 WebSocket 与活跃工作流动作队列 |
| Antigravity CLI | `antigravity-cli/host.ts:109,272,474,583,591` | 关闭 ACP 宿主进程 transport |
| Cursor | `cursor.ts:259,556,570-571,716,990` | 关闭 HTTP/2 外部工具停泊运行（parked run） |

## `/queue` 与直接回车

| 入口 | 队列类型 | 生效时机 |
|---|---|---|
| 直接回车（流式期间） | `steer` | 下一次工具边界注入当前轮 |
| `/queue`、`Ctrl+Enter`、`Ctrl+Q` | `followUp` | 当前轮结束、agent 让出后作为下一轮输入 |

空闲时两者都立刻开始新一轮。想中途纠偏用直接回车，想排下一件事用 `/queue`。

## `/dirs` 与工具权限

模型对任意绝对路径本来就有读权限，`/add-dir` 的增量不在权限，而在工作区声明：

- 额外目录写入会话工作区模型（`cwd` 首位，其余有序去重），并立即 `refreshBaseSystemPrompt()`，让系统提示明确这些根存在。
- 目录列表随会话持久化，并在未指定独立 worktree 时透传给子代理。
- `/remove-dir` 移除除 `cwd` 外的根；`/dirs` 用来核对当前生效的根列表。

## `/compact <text>` 与 `/handoff <text>`（19.8.6 源码与本机路由）

两者共用同一对命令处理器（`handleCompact` / `handleCompactTui`，`builtin-lifecycle.ts:47-51, 602-674`），在结果形态上高度接近：都留在当前会话不新开窗口，都写同一种 `compaction` 条目、保留相同 `firstKeptEntryId`（本机 `keepRecentTokens: 20000`），都把附带文字按 `Additional focus: <text>` 注入相似标题骨架的 Markdown 模板并追加文件读写清单。

实际分流与执行机制差异明显：

- **命令解析与本机路由**：`/handoff <text>`（非 `--local`）在源码里完全等价于 `/compact handoff <text>`，方法链固定为 `["handoff"]`。带文字的 `/compact <text>` 会跳过 `experimentalContextManagement` 的 `rollover`（`session-maintenance.ts:1736-1746`）；在未显式指定模式子命令时，`runsManually` 会跳过 `shake` 与 `handoff`（`session-maintenance.ts:1762-1790`），因此在本机 `methodOrder: [shake, handoff, soft]` 配置下，`/compact <text>` 固定走 **`soft`**。

| 维度 | `/compact <text>`（本机走 `soft`） | `/handoff <text>`（等价 `/compact handoff <text>`） |
| --- | --- | --- |
| 执行模型 | 走 `resolveCompactionModelCandidates`，优先用 `models.yml` 的 `compactionModel`（本机几乎全指 `copilot-api/gpt-6.1-terra`） | 跳过 `compactionModel`，固定用当前 `activeModel` 与实时思考档位（`conversationShaped`） |
| Prompt Cache 与请求数 | 把切分点前旧消息序列化为纯文本，换独立系统提示词重开请求，吃不到主对话缓存；另多发 `generateShortSummary`（跨 turn 切分再并行发 `generateTurnPrefixSummary`） | 将交接提示作为新 `user` 消息追加到当前活对话末尾（同系统提示词、工具表、路由键，`toolChoice: "none"`），复用主对话热缓存，仅 1 次请求、无 `shortSummary` |
| 前台 / 后台 | 前台阻塞：占用维护状态条、排队等待输入，流式期间中断当前 turn 并在压完按 `autoContinue` 续接 | 后台运行（`background: true`）：基于分支 `snapshot` 生成，不锁输入框、不打断当前 turn；期间若会话 `generation` 变化则提交前丢弃结果并报错 |
| 爆窗与失败回退 | `generateSummary` 内置窗口循环与溢出折半重试，超窗仍可分块滚动压完；有模型候选链兜底 | 经 `countContextOverrun` 校验，整段输入加输出超 `contextWindow` 或缺 `## Goal` 标题直接报错，不回退 `soft` |
| 输入范围与外围边界 | 只总结切分点前旧消息，二次压缩走 `UPDATE_SUMMARIZATION_PROMPT` 增量合并并消费 `session_before_compact` hook；首词若命中 7 个模式名会按子命令解析（撞 `shake`/`snapcompact` 拒绝 focus 报错） | 喂含尾部保留消息在内的整段活对话；TUI 拒绝带图草稿（`refuseImages`）；手动执行不写 `artifacts/handoff/`（仅 `autoTriggered && handoffSaveToDisk` 写盘，导出给 `/new` 需用 `/handoff --local`） |

**选型建议（机制推断）**：上下文未逼近窗口上限且希望由当前主模型亲自收口并复用热缓存时，优先用 `/handoff <重点>`（待后台提交后再发新消息，避免 `snapshot` 作废）；上下文逼近窗口上限、需要用 `compactionModel` 省主模型额度或做旧摘要增量合并时，用 `/compact <重点>`。

## smolscan vs handoff vs soft：模型路径独立，产物本质不同（2026-12-29 补）

三者常被误以为「共用同一压缩模型」，实际是三条彼此独立的模型选择路径——本机看起来一致是因为 `modelRoles.smol` 恰好配成与 `compactionModel` 同一个底层模型，且当前对话的 `activeModel` 也恰好一致：

| 维度 | `soft` | `handoff`（= `/handoff`） | `smolscan` |
|---|---|---|---|
| 模型选择路径 | 优先 `compactionModel`（`resolveCompactionConfiguredTarget`），其后依次候选当前模型、各 role 模型、窗口最大模型 | 固定用 `activeModel`，不查 `compactionModel` | 固定解析 `modelRoles.smol`，不查 `compactionModel`、不查 `activeModel`；缺配置直接报错 |
| 产物本质 | 压缩模型重写出的摘要 | 当前主模型写的结构化交接文档（Goal/Progress/Key Decisions/Next Steps） | 程序剪贴出的原文合集：小模型只报编号，程序据编号剪原文 |
| 请求与缓存 | 独立系统提示词重开请求，吃不到主对话热缓存 | 追加到当前活对话末尾，复用主对话热缓存，后台运行 | 单独发给 `@smol`，前台阻塞 |
| 找回机制 | 不生成 `local://N.log` | 不生成 `local://N.log` | 生成 `local://N.log`，正文附归档链接 |

一句话选型：省主模型额度、哪怕快爆窗也要压完一份概括总结 → `soft`；上下文未爆、想让主模型借热缓存后台写接力文档 → `handoff`；接下来要盯具体问题、怕转述丢了报错或代码原文 → `smolscan`（详见 [OMP Smolscan 机制](smolscan-mechanics.md)）。

`soft` 菜单文案里的 "locally" 仅指「不走服务商的服务端压缩端点（`remote`），由客户端自己组织摘要请求」，与「离线本地模型」无关；`soft` 仍会调用（远程）压缩模型。

## `/handoff --local` 的 JSON 简报怎么消费

执行 `/handoff --local` 后，OMP 把简报写入磁盘并在状态栏打印其绝对路径，原会话不变。JSON 含 `cwd`、原始请求列表 `requests`、需手动重贴的图片数 `imagesToReattach`、读写过的文件路径 `pathsNamedByCalls`、各工具成功/失败计数 `toolActivity`。消费步骤：在同一工作区执行 `/new` 开新会话，首条消息里 `@<绝对路径>` 把该 JSON 当附件带入（路径含空格需加引号）；OMP 自动把文件内容注入新会话首条消息，不需模型再调用 `read`。`imagesToReattach` 大于 0 时需要用户自己重新贴图。

## 证据边界

前五节主体来自 19.6.0 源码直读，其中 `/fresh` 的 `freshSession()` 流程与 6 类 Provider `close()` 行为及 smolscan/handoff/soft 模型路径一节来自 19.8.15 源码直读，`/compact` 与 `/handoff` 一节来自 19.8.6 源码直读与本机配置文件核对，均未在 TUI 中逐项实操，也未对三者摘要质量做双盲评测。`/fast` 系命令的计费影响与 `workflowz` 注入体量未在本轮量化。

## See Also

- [OMP Compaction Methods & History URI Tool Support](../omp-config/compaction-methods-and-history-uri.md) — 压缩方法 fallback 链、rollover 门控与 `soft` vs `handoff` 细节
- [OMP 会话内导航：/branch 与 /tree](branch-vs-tree-navigation.md) — 选择器内部条目、过滤档位与摘要条件
- [OMP 内置 slash 命令全表](builtin-slash-commands.md) — 95 条命令的模块计数与子命令
- [OMP 配置语义手册](../omp-config/config-semantics.md) — `streamingAbort`、双击 Escape 与审批边界
- [OMP 快捷键与 `@` 引用面](../omp-config/keybindings-and-mentions.md) — `app.retry` 等默认绑定
- [OMP Smolscan 机制：小模型挑原文、程序剪原文](smolscan-mechanics.md) — smolscan 的候选切分、中文关键词限制与找回机制
- [OMP `/dose` 神经元激活 Steering 机制与预设清点](dose-neuron-steering.md) — `/dose` 会话持久化、按模型隔离与缓存重建代价
