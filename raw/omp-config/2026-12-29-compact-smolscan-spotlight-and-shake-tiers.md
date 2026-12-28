# OMP `/compact` 六选项、smolscan 机制与 shake 四档递进源码取证

> Source: 本机已安装 `@oh-my-pi/pi-coding-agent` 19.8.15 与 `@oh-my-pi/pi-agent-core` 随包源码直读；本机 `~/.omp/agent/config.yml`、`models.yml` 配置核对
> Collected: 2026-12-29
> Published: Unknown

## 六种压缩方法一句话

`remote`（服务端原生压缩，失败回退 `soft`）、`snapcompact`（渲染 PNG 位图帧，无 LLM）、`handoff`（当前主模型后台写交接文档）、`shake`（本地裁剪，无 LLM）、`smolscan`（`@smol` 小模型筛选历史）、`soft`（压缩模型生成文字摘要）。

## 裸 `/compact` 的路由（`session-maintenance.ts:1793, 2412`）

`#usesExperimentalContextManagement()` 的判定先于 `methodOrder` 解析。本机 `compaction.experimentalContextManagement: true` 且当前会话 `context_notes`/`new_context`/`read`/`grep` 四个工具均已注册时，裸 `/compact`（无 mode、无 focus 文字）直接进入实验性换窗（rollover），不消耗 `methodOrder` 链。带 mode 子命令或带 focus 文字的 `/compact` 会跳过 rollover 判定分支。

## smolscan 机制（`smolscan.ts:1-60, 157-865`）

模块头注释原文摘录：

> Splits the active branch (after the latest compaction boundary) into cells: a whole turn when it is small, otherwise its dialogue (user and assistant prose) and its tool calls and results. Each cell is shown to the fast `@smol` role either open or collapsed to deterministic anchors (tools, files, commands, numbers, identifiers, errors) under a random 6-character base32 key. `@smol` lists only the cells to keep: `<key>` keeps one verbatim, `<key>="<JSON string>"` or `<key>=<note>` keeps it as that note instead. Unlisted cells are dropped, so a truncated reply still yields marks.
>
> The driver then assembles the summary under the token budget: a deterministic ledger (touched files, check/commit commands with outcomes, tool errors), kept cells verbatim with query-aware trimming of oversized tool output, notes, and folded drop stubs pointing at the recovery artifact holding every compacted turn in full. The latest turn stays live.

关键常量：
- `DEFAULT_SMOLSCAN_TARGET_TOKENS = 40_000`（模块内部摘要目标，区别于手动 `/compact smolscan` 走的 `compaction.spotlightTargetTokens` 默认 64,000）
- `OPEN_CELL_CHARS = 10_000`：轮次正文超过该字符数即拆分为「对话正文」与「工具调用/结果」两个 cell
- `SPLIT_TOOLS_CHARS = 240_000` 且 `SPLIT_TOOLS_MIN_RECORDS = 20`：工具记录超大时再对半拆
- `KEY_ALPHABET`（Crockford base32）+ `KEY_LENGTH = 6`：随机 6 位 key
- 模型选择：`resolveRoleModelFull(this.#host.settings, "smol", available, activeModel)`（`session-maintenance.ts:8453`），不查 `compactionModel`；缺少 `modelRoles.smol` 直接报错 `"smolscan requires a configured @smol model"`

工具输出的二次裁剪关键词正则（第二层筛选，程序执行非模型执行）：`[A-Za-z0-9_./-]{3,}`，不匹配中日韩等非拉丁字符。

归档：`smolscan` 执行完成后在压缩摘要正文附 `Full archived turns: local://<N>.log`，`read`/`grep` 可回查该文件获取被折叠轮次的完整原文。

## shake 带目标预算时的分级递进（`pi-agent-core/src/compaction/shake.ts:132-261, 440-850, 984-1337`，2026-12-29 订正）

模块头注释原文（`shake.ts:1-30`）：

> `shake` reduces live context progressively in relevance order:
> 1. Dead-weight elision (useless tool results, superseded file reads).
> 2. Structural compaction (head/tail + structural anchors + recovery pointer) on low-relevance tool results and blocks.
> 3. Full elision of low-relevance regions, followed (when `targetTokens` is set and still over budget) by paired `(toolCall, toolResult)` exchange collapse so skeleton framing from irrelevant turns never starves high-relevance turns of budget.
> 4. High-relevance compaction/elision and (as a last resort under tight budgets) long non-tail prose and soft protect-tail trimming, always keeping the newest user message and latest assistant reply intact.

当 `targetTokens`（目标预算）已设置时（`shake.ts:1209-1252`），实际执行顺序是：

1. 第一档：铲除死重（已被覆盖的旧文件读取结果、标记 `useless` 的非错误工具结果），紧接着清除可释放的旧 `thinking` 块。
2. 第二、三档按相关度分两轮：先对**低相关**内容压骨架（保留前 6 行+后 4 行+关键信号行，最多 20 行，挂 `local://<N>.log` 找回链接）→ 骨架仍放不下就整段折叠 → 再折叠低相关的工具调用+结果配对；**仅当这些做完仍超预算**，才对**高相关**内容重复同样的压骨架→折叠→配对折叠流程（`shake.ts:1230-1274`）。
3. 第四档：前面各档做完仍超预算，才裁剪较早轮次中超过 600 tokens 的长段聊天正文，并放宽受保护尾部区域（仍始终保留最新用户消息与最后一次助手回复完整）。

**触发条件订正**：`targetTokens` 并非「仅手动 `/compact shake`」才会设置。`session-maintenance.ts:3870-3873` 确认手动 `spotlight`/`shake`/`smolscan` 三种显式方法都会取 `compaction.spotlightTargetTokens`；`session-maintenance.ts:8601-8608` 确认自动触发路径里，`action === "spotlight"` 或 `reason === "idle"`（空闲/冷启动自动压缩）同样会套用 `{ ...AGGRESSIVE_SHAKE_CONFIG, targetTokens }`。只有不带预算的手动 `/shake`（`AGGRESSIVE_SHAKE_CONFIG` 无 `targetTokens`）、阈值/溢出触发的普通自动 shake（`DEFAULT_SHAKE_CONFIG` 无 `targetTokens`）与压缩死路自救（`RESCUE_SHAKE_CONFIG` 无 `targetTokens`）走 `shake.ts:1333-1358` 的无预算分支：铲除死重后 `thinking` 固定全部清除，其余候选按裁剪优先级排序，排序靠后（最不相关）的一截整体折叠/配对折叠，排序靠前的一截压骨架（压不动才改折叠）——不进入按相关度分两轮的第二/三/四档结构。

`thinking` 模式（`/shake thinking` 及默认 `elide`）均处理思考块；`elide` 不处理图片块，清图片需 `/shake images`。

## `spotlightTargetTokens` 可见性（TUI 设置层）

`compaction.spotlightTargetTokens` 是 `/compact shake` 与 `/compact smolscan` 共用的手动目标预算配置项，默认值 64,000。该配置项在 TUI 设置界面的显示条件绑定 `spotlightEnabled`；本机未开启 Spotlight，因此设置界面不显示该项，只能直接编辑 `~/.omp/agent/config.yml` 调整。

## 本机配置摘录

- `models.yml`：几乎全部模型条目配 `compactionModel: copilot-api/gpt-6.1-terra`
- `config.yml`：`modelRoles.smol: gpt-6.1-terra:low`；`compaction.methodOrder: [shake, handoff, soft]`；`compaction.experimentalContextManagement: true`
