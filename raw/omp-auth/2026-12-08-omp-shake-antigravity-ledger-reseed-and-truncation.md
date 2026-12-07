# `/shake`、`antigravity-cli` 账本失配与超长重放截断：观测与合成重现

> Source: 本机 OMP 19.4.8 安装包源码（`packages/ai/src/providers/antigravity-cli/reconcile.ts`、`host.ts`，`packages/coding-agent/src/session/session-maintenance.ts`，`packages/agent/src/compaction/shake.ts`）与 `bun` 直接调用 `ledgerEntries`／`planTurn`／`applyShakeRegions` 的合成重现输出，2026-12-08；本机会话 `~/.omp/agent/sessions/-code-inside-agc/2026-12-07T13-47-53-495Z_01a250c2-cd17-746c-8fb4-880d63fb0916.jsonl`、`~/.omp/antigravity-cli/gemini/<account>/antigravity-cli/log/acp-server-20261208_010629-1704003.log` 与 `brain/<conversation>/.system_generated/logs/transcript_full.jsonl`，2026-12-08 直读；`can1357/oh-my-pi` Issue #22164（本会话提交），2026-12-08
> Collected: 2026-12-08
> Published: Unknown

三类材料要分开读：**日志观测**（发生过什么）、**合成重现**（`planTurn` 对各改写类型如何判定）、**因果推断**（真实会话里是哪一条触发了重开）。本文按此顺序记录，不把推断写成观测。

## 一、日志观测（未经推断）

会话 `01a250c2-cd17-746c-8fb4-880d63fb0916`（时间戳为 UTC，本地为 UTC+8）。`acp-server-20261208_010629-1704003.log` 记录的会话生命周期：

| 时间 | 记录 | 会话 id | `items` |
|---|---|---|---|
| 01:08:02 | `session/prompt` | `aaa79e68` | 2865 |
| 01:10:20 | `session/close` → `session/new` → `session/prompt` | `e925e717` | 3021 |
| 01:10:49 | `session/new` | `b0516439` | 3082 |
| 01:11:19 | `session/new` | `37b2b26c` | 3147 |
| 01:11:43 | `session/new` | `2821e6b8` | 3220 |
| 01:12:09 | `session/new` | `9b47dd03` | 3327 |
| 01:12:52 | `session/new` | `469122c1` | 3423 |
| 01:16:12 – 01:29:07 | 5 次 `session/prompt`，期间无 `session/new` | `469122c1` | 1 或 2 |
| 01:34:09 | `session/close` → `session/new` → `session/prompt` | `8fdbca26` | 4431 |
| 01:34:31 | `session/close` → `session/new` → `session/prompt` | `ab5e998b` | 4468 |

对应 `brain/<conversation>/.system_generated/logs/transcript_full.jsonl` 步 0 的长度与截断标记：

| 会话 | 步 0 字符数 | 截断标记 |
|---|---:|---|
| `d2100e0b` | 未记 | `<truncated 342180 bytes>` |
| `a61f45a7` | 未记 | `<truncated 508335 bytes>` |
| `aaa79e68` | 未记 | `<truncated 878528 bytes>` |
| `e925e717` | 152,227 | `<truncated 543301 bytes>` |
| `b0516439` | 未记 | `<truncated 600705 bytes>` |
| `37b2b26c` | 未记 | `<truncated 647945 bytes>` |
| `2821e6b8` | 未记 | `<truncated 682052 bytes>` |
| `9b47dd03` | 未记 | `<truncated 845740 bytes>` |
| `469122c1` | 152,228 | `<truncated 1034631 bytes>` |
| `8fdbca26` | 152,227 | `<truncated 718181 bytes>` |
| `ab5e998b` | 152,227 | `<truncated 733399 bytes>`、`<truncated 156774 bytes>`、`<truncated 250330 bytes>`、`<truncated 327482 bytes>` |

被截断的步 0 结尾均为 `<truncated N bytes>` 加一行 `NOTE: The output was truncated because it was too long. Use a more targeted query or a smaller range to get the information you need.`

`152,227`／`152,228` 是本样本里出现的步 0 字符长度，不是经官方文档确认的固定阈值。

同一时间窗内的其他可观测事件：

- `01:09:45` 的 `/shake` 产物 `local/32.log` 含 59 个区域，全部是 `toolResult`，无 `custom_message`／`user`／`assistant` 块区域。
- `01:33:48` 的 `/shake` 产物 `local/35.log` 含 220 个 `toolResult` 区域与 4 个 `ttsr-injection` 区域；会话文件里对应 `local://35.log (region 13/25/55/72)` 的条目是 `custom_message`，即该次 `/shake` 命中了非 `toolResult` 的 XML 块。
- `17:33:56.247Z` 与 `17:34:08.666Z` 各有一条 `model_change` 记录（均为 `antigravity-cli/gemini-4-neon`），夹在 `01:34:09` 的 `session/new` 之前。
- `session.jsonl` 中 L2455 之前的 `assistant` 消息 `thinking` 块计数为 0，L2455 之后为 30；`agy` 侧 `aaa79e68` 有 6 个 `thinking` 字段、`469122c1` 有 47 个。

## 二、合成重现（不受真实会话影响）

用 `bun` 直接调用 OMP 19.4.8 的 `applyShakeRegions`（`packages/agent/src/compaction/shake.ts`）、`ledgerEntries`／`planTurn`／`transcriptDigest`（`packages/ai/src/providers/antigravity-cli/reconcile.ts`）。基线消息为 `user → assistant(toolCall, 含 thinking) → toolResult → developer(XML 块) → assistant(thinking + 文本, 带 antigravityCli providerPayload)`，再追加一条新 `user`：

| 用例 | 结果 `plan.kind` |
|---|---|
| 只对 `toolResult` 做 `elide`（写入 `prunedAt`） | `resume` |
| `elide` 命中 `developer`／`custom_message` 里的 XML 块 | `fresh` |
| `elide` 命中 `user` 消息里的代码块 | `fresh` |
| `elide` 命中 `assistant` 消息里的代码块 | `fresh` |
| `thinking` 模式删除 `assistant` 的 `thinking` 块 | `fresh` |

这组结果只证明 `planTurn` 对各改写类型的判定行为，不代表真实会话里出现的是哪一个。

## 三、源码定位

- `reconcile.ts` 的 `holds()`（`117-130`）只放行两类历史改写：`message.role === "toolResult"` 且 `prunedAt !== undefined` 且 `toolCallId` 相同；以及图片预算裁剪（`imageClamping` 比对）。其余一律要求 `entry.digest === transcriptDigest([message])`。
- `planTurn()`（`74-86`）的 `restore` 分支要求 `transcriptDigest(messages.slice(0, index + 1)) === payload.digest`；任一被改写消息之后的所有 checkpoint 因此全部失配，最终落到 `{ kind: "fresh", replay }`。
- `packages/agent/src/compaction/shake.ts`：`collectShakeRegions()` 对 `message`／`custom_message` 调用 `collectBlockRegions`（`363-365`）；块扫描只认 ≥ `fenceMinTokens`（默认 400）的成对代码围栏与顶格小写 XML 块（`scanTextForBlockRanges`，`154-247`）。`applyShakeRegion` 的 block 分支（`448-464`）把占位符写进文本块但不设置 `prunedAt`，只有 `toolResult` 分支（`445`）会设置。
- `session-maintenance.ts` 的 `#replaysNativeHistory()`（`1139-1141`）只委托 `openAIResponsesReplaysNativeHistory`；`shake("thinking")` 在 `1200-1203` 用它决定是否跳过删除，因此对 `antigravity-acp` 不生效。其 JSDoc 写明：请求会原生重放的轮次不应删除 `thinking`，那些块不在线路上，删了省不下 token。
- 整段历史拼成 `<conversation-checkpoint>` 重放只出现在 `antigravity-cli`：`reconcile.ts` 的 `replayPrompt()`（`132-176`）与 `host.ts` 的 `fresh` 分支（`311-369`）。本机 `packages/ai/src/providers/` 下检索 `conversation-checkpoint` 只命中 `antigravity-cli/`。

## 四、因果推断（未隔离）

- `01:10:20` 的重开：该次 `/shake` 的区域全是 `toolResult`，而合成重现显示只剪 `toolResult` 时应判 `resume`。因此这次重开不能用「`/shake` 命中块区域」解释，触发条件尚未定位（可能来自 `thinking` 清除、`items` 规模或其他路径），需要逐条隔离验证。
- `01:34:09` 的重开：`01:33:48` 的 `/shake` 确实命中 4 个 `custom_message` XML 块（合成重现判 `fresh`），但同一窗口还有两条 `model_change`，模型切换本身也会让 `parkedTurnMoves` 或 `conversation.model` 不符而重置。现有日志不足以把两者分开。
- 「截断导致最近对话整段消失」是「步 0 恒为约 15.2 万字符 + 存在截断标记 + 模型随后重复旧任务」的联合推断，未取得 `agy` 服务端回执。
- `thinking` 块被清零的时点由前后计数差推断，未找到 `/shake thinking` 的独立命令记录。

## 五、已提交上游

`can1357/oh-my-pi#22164`：`bug(antigravity-cli): /shake (block elision & thinking) breaks live ledger -> fresh replay exceeds agy ~152 KB USER_INPUT cap and drops recent history + latest prompt`。正文附上述 5 用例合成重现与三处源码定位，并明确区分「合成重现」与「真实会话观测」。建议：（1）`holds()` 兼容块改写与 `thinking` 移除；（2）`#replaysNativeHistory()` 纳入活跃 `antigravity-acp`；（3）`replayPrompt()`／`AgyHost` 按低于 `agy` 截断线的预算裁剪或分段发送，并保证最新用户输入不被静默丢弃。

## 证据边界

源码行号、合成重现结果、日志与 `transcript_full.jsonl` 数字均来自 2026-12-08 本机直读与实跑。真实会话的两次重开均未做到单变量隔离：`01:10:20` 缺少可解释的触发因，`01:34:09` 与模型切换混杂。其他带状态 provider（`cursor`、`devin`、`factory-droid`、`kiro`、`openai-codex`）未逐个核查，结论只覆盖 `antigravity-cli`。
