# OMP 19.8.6 `/compact <text>` 与 `/handoff <text>` 源码与本机路由取证

> Source: 本机 `@oh-my-pi/pi-coding-agent` 19.8.6（`/home/cpf/.bun/install/global/node_modules/@oh-my-pi/pi-coding-agent/src/`）与 `@oh-my-pi/pi-agent-core`（`/home/cpf/.bun/install/global/node_modules/@oh-my-pi/pi-agent-core/src/compaction/`）源码直读，及本机 `/home/cpf/.omp/agent/config.yml` 与 `omp/agent/models.yml`
> Collected: 2026-12-20
> Published: 2026-12-20

## 1. 共同入口与表面一致性

- `src/slash-commands/builtin-lifecycle.ts:47-51, 602-674`：
  - `/compact` 与 `/handoff` 共用同一对处理器 `handle: handleCompact` 与 `handleTui: handleCompactTui`。
  - `parseCompactionCommand(command)`：当 `command.name === "handoff"`（且参数不是 `--local`）时返回 `{ mode: "handoff", instructions: command.args || undefined }`，与 `/compact handoff <text>` 的解析结果完全一致；`/compact` 调用 `parseCompactArgs(command.args)`。
  - `parseCompactArgs`（`src/session/compaction/registry.ts:297-313`）：首个词若命中 7 个模式名（`remote`、`snapcompact`、`handoff`、`spotlight`、`shake`、`smolscan`、`soft`）则作为 `mode`，余下作为 `instructions`；命中标了 `rejectsFocus: true` 的 `snapcompact` 或 `shake` 且带后续文字时返回错误 `/compact <mode> does not take focus instructions.`；首词非模式名时整段参数作为 `instructions`（`mode: undefined`）。
  - TUI 入口 `handleCompactTui`（`builtin-lifecycle.ts:132`）：`parsed.mode === "handoff"` 时额外执行 `refuseImages(command, runtime)` 拒绝带图片的草稿。
- 产物与结构一致点：
  - 两者都留在当前会话，都通过 `#commitCompactionEntry` 写入同一种 `compaction` 条目，保留相同的 `preparation.firstKeptEntryId`（本机 `/home/cpf/.omp/agent/config.yml:354` 配置 `keepRecentTokens: 20000`），都通过 `snapcompact.upsertFileOperations` 追加累计读写文件清单（`session-maintenance.ts:543-552`、`pi-agent-core/src/compaction/compaction.ts:2607-2608`）。
  - 两者都把附加文字作为 `Additional focus: <text>` 注入相似 Markdown 骨架（`## Goal`、`## Constraints & Preferences`、`## Progress`、`## Key Decisions`、`## Critical Context`、`## Next Steps`；见 `compaction-summary.md` 与 `handoff-document.md`）。

## 2. 本机配置下的实际分流

- 本机 `/home/cpf/.omp/agent/config.yml:347-366`：`compaction.enabled: true`、`keepRecentTokens: 20000`、`autoContinue: true`、`handoffSaveToDisk: true`、`methodOrder: [shake, handoff, soft]`、`experimentalContextManagement: true`。
- `src/session/session-maintenance.ts:1736-1746`：实验性 `rollover` 仅在 `#usesExperimentalContextManagement() && !options?.mode && !customInstructions && !options?.internalGuidance` 时触发。因此敲不带文字的 `/compact` 会走 `rollover`，一旦在 `/compact` 后附带文字（`customInstructions` 非空）就会跳过 `rollover` 转入 `methodOrder`。
- `src/session/session-maintenance.ts:1762-1790` `runsManually(method)`：
  - `case "handoff": return compactMode?.name === "handoff" || handoffForReader;`
  - `case "shake": return compactMode?.name === "shake";`
  - `case "soft": return true;`
  - 因此在不指定子命令的 `/compact <text>` 下，本机 `[shake, handoff, soft]` 会跳过 `shake` 与 `handoff`，固定选择 **`soft`**。
- `src/session/compaction/registry.ts:50-58`：`handoff` 的 `manualOverrides` 为 `{ methodOrder: ["handoff"] }`，且 `fallbackMethodIndex === -1`（失败无回退）。

## 3. 四项核心机制差异

1. **执行模型（`compactionModel` vs `activeModel`）**：
   - `soft` 调用 `this.#getCompactionModelCandidates(...)` → `resolveCompactionModelCandidates`（`session-maintenance.ts:4740-4780`），首位候选为当前模型在 `models.yml` 中配置的 `compactionModel`（`omp/agent/models.yml` 中绝大多数模型指向 `copilot-api/gpt-6.1-terra`），其后才依次回退当前模型、chat roles 与最大上下文模型。
   - `handoff` 在 `session-maintenance.ts:1922-1923` 直接将 `compactionCandidates` 置为 `[]`，并把 `model: activeModel` 传入 `generateHandoffDocument`（`session-maintenance.ts:2115-2120`），固定使用当前对话主模型；`handoff.ts:154` 传递 `conversationShaped: modelsAreEqual(model, this.#host.agent.state.model)` 沿用实时思考档位。
2. **Prompt Cache、请求次数与爆窗耐受**：
   - `soft`（`pi-agent-core/src/compaction/compaction.ts:956-1122, 2553-2605`）：将切分点前的 `messagesToSummarize` 序列化为纯文本包进 `<conversation>...</conversation>`，换用独立 `SUMMARIZATION_SYSTEM_PROMPT` 发起请求，无法命中主对话 `prompt cache`；若存在旧摘要则走 `UPDATE_SUMMARIZATION_PROMPT` 增量合并，并吸收 `session_before_compact` hook 的 `hookPrompt`/`hookContext`/memory 上下文；主摘要之外还会额外调用 `generateShortSummary`，跨 turn 切分时并行调用 `generateTurnPrefixSummary`。优势是 `generateSummary` 内置窗口循环（`nextWindow` + 溢出折半重试），上下文超窗也能分块滚动压完。
   - `handoff`（`src/session/compaction/handoff.ts:105-198`、`pi-agent-core/src/compaction/compaction.ts:1249-1298`）：将 `renderHandoffPrompt(customInstructions)` 作为一条新 `user` 消息追加到当前活对话完整消息列表（含尾部保留消息）末尾，经 `prepareConversationRequest` 沿用与主循环一致的系统提示词、工具表与缓存路由，设 `toolChoice: "none"`（遇不接受 `none` 的 provider 回退 `auto`），设计目标为直接读取主对话刚写热的 `prompt cache`，仅 1 次请求、不生成 `shortSummary`（`shortSummary = undefined`）。限制在于 `countContextOverrun` 检查整段输入与输出是否装得进 `model.contextWindow`，超限直接抛错 `Handoff input does not fit ...`，且输出为空或缺少 `^## Goal$` 标题时报错且不回退 `soft`。
3. **前台阻塞 vs 后台 `snapshot` 执行**：
   - `soft`（`mode: undefined` 或 `soft`）：非后台模式。`command-controller.ts:2438-2447` 接管维护状态条，排队等待输入；`session-maintenance.ts:1716-1725` 若当前正在流式输出会中断 live turn，完成后按 `compaction.autoContinue` 续接。
   - `handoff`：`registry.ts:56` 标记 `background: true`。`builtin-lifecycle.ts:157-159` 后台启动，不锁输入栏、不打断当前 turn；`session-maintenance.ts:1656-1663, 2178-2201` 基于分支 `snapshot` 生成并在 `#waitForCompactionBoundary` 提交，若期间会话切换或有新消息推进导致 `snapshot.generation !== promptGeneration()` 或分支边界失效，则丢弃结果并报错 `Conversation changed while compacting; discarded the summary`。
4. **磁盘输出边界**：
   - `handoff.ts:183`：`if (autoTriggered && cfgCompactionHandoffSaveToDisk.get(this.#host.settings))` 才写入 `artifacts/handoff/handoff-<ts>.md`；手动 `/handoff` 不会写入磁盘。导出不调模型的纯本地简报文件供 `/new` 使用，需执行 `/handoff --local`（`builtin-lifecycle.ts:53-62, 148-152`）。
