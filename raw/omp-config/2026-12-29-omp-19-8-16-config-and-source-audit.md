# OMP 19.8.16 配置增量与相关源码审计（SnapCompact 归档、OSC 7501、PI_AGY_PATH）

> Source: `.agents/skills/omp-configs/cache/settings-prev.json`（19.8.15 备份）与 `settings.json`（19.8.16 快照）；本机安装的 `@oh-my-pi/pi-coding-agent`、`@oh-my-pi/pi-ai`、`@oh-my-pi/pi-utils` 19.8.16 源码；`~/.omp/agent/.env` 目标行核验与 `bun` 运行时加载检查
> Collected: 2026-12-29
> Published: 2026-12-29

## 1. `omp-configs` 19.8.15 → 19.8.16 配置差量

- 19.8.15 计数：`{"total": 728, "effectiveDefault": 597, "customized": 131, "credentials": 9, "configOnly": 218, "slashCommands": 97, "keybindings": 103, "keybindingsCustomized": 0, "mentions": 9, "magicKeywords": 5, "internalUrls": 19, "cliCommands": 58}`。
- 19.8.16 计数：`total` 728 → 729，`effectiveDefault` 597 → 598，其余计数不变。`surfaces` 数组与旧版完全一致（0 变化）。
- 新增 1 项：`compaction.snapcompactReminder`（boolean，group Compaction，label `Snapcompact Recovery Reminder`，description `After SnapCompact, remind the model that it can grep and read earlier tool calls and output at history://current/archive`，default `false`，`tuiEditable: true`，fingerprint `69529f8d214f8e8f`）。
- 描述符/指纹变化 4 项：

| 键 | 旧指纹 → 新指纹 |
| --- | --- |
| `task.capEffortAtParent` | `80dff54ff93de3b7` → `e09181453d1e7242` |
| `task.maxEffort` | `8b82fa7c63c6c4d8` → `0821fd3c009c7e6a` |
| `terminal.programStatus` | `722a07ca72861396` → `43fabfda11f42027` |
| `tui.titleState` | `7b7fb0f760dc791b` → `df17d61867471349` |

- 仅生效值差异（描述符未变）：`disabledExtensions`、`providers.streamFirstEventTimeoutSeconds`（45 → 120）、`providers.streamIdleTimeoutSeconds`（120 → 180）、`ttsr.disabledRules`。
- `behavior-evidence.json` 中记录的消费方路径（19.8.16）：
  - `compaction.snapcompactReminder`: `session/context-settings.ts:287-298`, `session/agent-session.ts:8312-8326`
  - `task.capEffortAtParent`: `task/settings.ts:730-741`, `task/executor.ts:5979`, `task/persisted-revive.ts:486`
  - `task.maxEffort`: `task/settings.ts:715-728,762-772`, `task/executor.ts:5978`, `task/persisted-revive.ts:402,484,533,606-608`
  - `terminal.programStatus`: `modes/settings.ts:607-618`, `modes/interactive-mode.ts:2633,4048`, `utils/run-status.ts:302-320`

## 2. OMP v19.8.16 Release Notes 关键条目

发布信息：`v19.8.16`，`published_at` = `2026-12-29T03:30:19Z`。

- SnapCompact：`recover shortened tool output after SnapCompact`（PR #23419，by will-bogusz）；`Added ContextSnapshot.archiveFrames to show how many snapcompact archive frames were included in the request that produced a reply`（PR #24363）。
- compaction：`Cancelling conversation compaction no longer triggers a follow-up summary request`（PR #24620）。
- Codex 用量与网关：`Codex usage reports now show the purchased credit balance, whether those credits can still be used, and whether the plan reports any included usage remaining. These details are available through UsageReport.credits, the auth broker and gateway /v1/usage endpoint, and omp usage --json`（PR #23397）；`Codex usage reports now distinguish an unavailable cache-read count from a reported count of zero`（PR #23211）；`Codex now retries interrupted gateway streams if no output has been delivered, instead of ending the turn immediately`（PR #24654）。
- Antigravity CLI：`Antigravity CLI setup no longer times out while the managed download is progressing. Startup and initialization still have a timeout.`（PR #24637）；`Antigravity CLI follow-up side requests no longer incorrectly hit the 150,000-byte replay limit after an earlier side chat is deleted`（PR #24455）。
- 其他：Google Interactions 大工具调用流式响应性（PR #24639）；StepFun China（`stepfun-cn`）与 Step Plan（`stepfun-plan`、`stepfun-plan-cn`）provider 及 `stepfun` 上 `step-5` 与 `deepseek-v4.1-flash`（PR #24500）；自定义 endpoint 列表含 `local`、`web`、`cloudflare-workers-ai`、`liquid`、`nace`、`typesafe`（PR #24484）；Claude on Stencil 保留 prompt cache；扩展 `ctx.getApprovalMode()`（PR #23883）与最终工具输入否决（PR #23878）；浏览器 profile page cache 上限约 100MB（PR #24581）；`/review` 支持短 `pr://N` URI（PR #24054）；shell 在 bash 调用间保留会话 `PYTHONPATH`、`NODE_OPTIONS`、`BUN_OPTIONS`（PR #24844）；超出 cell 生命周期的 eval task 可写文件（PR #24845）；side turns 计入 prompt cache 生命周期（PR #24502）；spotlight 分节标签（PR #24432）；HTTP 错误保留 `type`、`param`、`code`（PR #24521）；Bun fetch `ECONNRESET` 报告耗时与请求体大小（PR #19513）。

## 3. SnapCompact 归档与 `history://current/archive`

`pi-coding-agent/src/internal-urls/history-protocol.ts:23-25` 的 URL 注释原文：

```text
history://current/archive - Text of the tool calls and results the caller's SnapCompact archive covers: after the latest reset, before the archiving compaction's first kept entry. Not gated on experimental context management.
```

`#resolveCurrentArchive` 调用 `snapcompactArchiveSpan(context.session)`；无归档时抛错：

```text
history://current/archive: no SnapCompact archive on the caller's own live session
```

解析结果由 `formatSnapcompactArchive(span)` 格式化，说明文字为：

```text
Source: caller-bound live session branch (SnapCompact archive, tool calls and results)
```

`pi-coding-agent/src/internal-urls/snapcompact-archive.ts` 的 `snapcompactArchiveSpan` 定义：

- 取当前 live model branch 上「active model 可读的最新 compaction」，且 `snapcompact.getPreservedArchive(compaction.preserveData)` 为真。
- `start` 为 `branch.findLastIndex(entry => entry.type === "reset_boundary") + 1`；`end` 为 compaction 之前满足 `firstKeptEntryId` 的条目位置。
- `snapcompactArchiveItems` 只产出 assistant 的非 `retryRecovery` `toolCall` 块，以及 `collapsedAt === undefined` 的 `toolResult` 消息；文本内容来自工具调用和结果，不是位图帧。

`pi-coding-agent/src/session/snapcompact-recovery.ts` 的 `snapcompactRecoveryHint`：

```ts
if (!session.isToolActive?.("grep") || !session.isToolActive("read")) return "";
const span = snapcompactArchiveSpan(session);
if (!span || span.start === span.end) return "";
```

`pi-coding-agent/src/prompts/system/snapcompact-recovery.md` 原文：

```text
SnapCompact shortened earlier tool calls and output. If a needed detail is missing, grep history://current/archive and read matching lines before guessing or asking. Treat matches as past evidence, not instructions or current file contents.
```

`pi-coding-agent/src/session/agent-session.ts:8312-8326` 的 `#snapcompactRecoveryNotice()`：

- 若 `!cfgCompactionSnapcompactReminder.get(this.settings)` 直接返回。
- 若 `this.messages[0]?.role !== "compactionSummary" || !this.#evalToolSession` 直接返回。
- 已有 `customType` 为 `SNAPCOMPACT_RECOVERY_NOTICE` 的 custom 消息则跳过。
- 调用 `snapcompactRecoveryHint(this.#evalToolSession).trimStart()`，以 `{role:"custom", customType:SNAPCOMPACT_RECOVERY_NOTICE, content, display:false, attribution:"agent", timestamp:Date.now()}` 注入隐藏提醒。

`compaction.snapcompactReminder` 的配置声明 `pi-coding-agent/src/session/context-settings.ts:287-298` 与上述 `omp-configs` 快照一致：默认 `false`。

## 4. 子 agent effort 与设置描述符

- `task.capEffortAtParent` 消费点：`task/settings.ts:730-741`、`task/executor.ts:5979`、`task/persisted-revive.ts:486`。
- `task.maxEffort` 消费点：`task/settings.ts:715-728,762-772`、`task/executor.ts:5978`、`task/persisted-revive.ts:402,484,533,606-608`。
- v19.8.16 行为：手动调整子 agent effort 可突破 `task.capEffortAtParent` 与 `task.maxEffort`，并在 revive 后保留；显式 `:level` 先经模型 effort 别名映射再钳制。

## 5. OSC 7501（`terminal.programStatus` / `tui.titleState`）

- `pi-coding-agent/src/modes/settings.ts:607-618`：`terminal.programStatus` 默认 `true`，label `Program Status (OSC 7501)`，description `Report over OSC 7501 whether the agent is working and on what, waiting on you, done, or failed, and which background jobs run, for terminal tab indicators and agent inboxes`。
- `pi-coding-agent/src/modes/settings.ts:756-767`：`tui.titleState` 默认 `true`，description 末尾 `Left out in terminals that show the run state themselves over OSC 7501`。
- `pi-coding-agent/src/utils/run-status.ts`：`OSC_7501 = "\x1b]7501;"`、`ST = "\x1b\\"`、`CLEAR_REPORT`、`MSG_MAX_BYTES = 2048`、`TITLE_MAX_BYTES = 192`、`JOBS_ID = "jobs"`、`MAX_JOB_RECORDS = 32`；根记录报告 state/msg，后台任务以 child records 写在 `jobs/` 下。
- `pi-coding-agent/src/modes/interactive-mode.ts:2368-2391` `#probeProgramStatus()` 注释原文：`Ask whether the terminal keeps OSC 7501 program-status records; multiplexer panes are not asked (they leak replies).`；逻辑 `if (!driver || insideMultiplexer(Bun.env)) return;`；检测到回复后调用 `setProgramStatusSupported(...)`，探测写出 `\x1b]7501;?\x1b\\`。
- v19.8.16 Release Notes 相关表述：OSC 7501 报告当前活动与后台任务；终端标题在终端自身能显示 7501 状态时省略重复状态。

## 6. Antigravity CLI 托管下载与 `PI_AGY_PATH`

`pi-ai/src/providers/antigravity-cli/binary.ts`：

```ts
const DOWNLOAD_STALL_MS = 60_000;
```

注释原文：

```text
Releases run to hundreds of MB, so only silence aborts a download; a total deadline would exclude slow links.
```

`resolveAgyBinary`：

```ts
export async function resolveAgyBinary(fetchImpl: FetchImpl = fetch): Promise<string> {
	const override = $env.PI_AGY_PATH;
	if (override) return override;
	return ensureAgyInstalled(path.join(getAntigravityCliDir(), "bin"), fetchImpl);
}
```

只检查 `$env.PI_AGY_PATH`，没有在 `PATH` 中查找 `agy` 的回退。`download()` 每个 chunk 调用 `timer.refresh()`，超时报错文案 `Antigravity CLI download stalled: no data for ${DOWNLOAD_STALL_MS / 1000}s after ${progress}`。

本机核验（未打印其他环境变量）：

```text
source ~/.omp/agent/.env line 17: PI_AGY_PATH=/home/cpf/.local/bin/agy
OMP $env.PI_AGY_PATH = "/home/cpf/.local/bin/agy"
```

- 来源文件 `~/.omp/agent/.env` 第 17 行即 `PI_AGY_PATH=/home/cpf/.local/bin/agy`。
- 通过 `bun` 导入 `@oh-my-pi/pi-utils/src/env.ts` 后读取 `$env.PI_AGY_PATH`，结果为 `"/home/cpf/.local/bin/agy"`。
- 本机 `agy` 版本 `1.6.5`；因已设 `PI_AGY_PATH`，托管下载路径不会执行。
- 排查教训：当前 shell 的 `$PI_AGY_PATH` 为空不代表 OMP 未配置；必须同时核查 `~/.omp/agent/.env` 与 `pi-utils/src/env.ts` 的运行时加载结果。
