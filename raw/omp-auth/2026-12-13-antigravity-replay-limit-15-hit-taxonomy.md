# antigravity-cli 的 150000 字节重放上限：15 次真实命中、五类触发路径与复现边界

> Source: 本机 `~/.omp/logs/omp.2026-12-09..13.*.log` 全量扫描；9 个会话的 `~/.omp/agent/sessions/**/*.jsonl`；`~/.omp/antigravity-cli/gemini/<account>/antigravity-cli/log/acp-server-*.log`、`conversations/*.db.checkpoints`、`brain/<cid>/.system_generated/logs/transcript_full.jsonl` 直读；OMP `19.6.0` 安装包 `packages/ai/src/providers/antigravity-cli/{reconcile.ts,host.ts,conversation-store.ts}`、`packages/coding-agent/src/session/{session-maintenance.ts,agent-session.ts,turn-recovery.ts,date-cwd-reminder.ts}` 直读；`bun` 调用真实 `SessionManager`／`convertToLlm`／`transcriptDigest`／`ledgerEntries`／`planTurn`／`replayPrompt` 的复现输出；`can1357/oh-my-pi` issue 与 PR 状态查询；2026-12-13
> Collected: 2026-12-13
> Published: Unknown

本文按三种证据等级分开记录：**已观察**（日志、会话文件、源码行、命令输出）、**合成复现**（用真实模块跑构造或重建的输入）、**待证实推断**（因果链未做单变量隔离）。不把第三类写成第一类。

## 一、已观察：报错文本与本地护栏

OMP 日志中出现的原始错误：

```text
Antigravity CLI conversation replay is <N> bytes, above the 150000-byte limit. Compact the conversation or start a new session; the prompt was not sent.
```

`packages/ai/src/providers/antigravity-cli/reconcile.ts:24`：

```ts
// agy 1.5.25 has truncated replay at 152,227 characters. Budget bytes and leave room for framing.
const REPLAY_TEXT_LIMIT = 150_000;
```

`replayPrompt()` 末尾按 UTF-8 字节累计所有 `text` 块（每块另加 2 字节），超过 `REPLAY_TEXT_LIMIT` 即抛错，`prompt` 不发送。

`packages/ai/src/providers/antigravity-cli/host.ts` 中：

```ts
const replay = plan.kind === "resume" ? undefined : replayPrompt(plan.replay);
```

以及 `#fail()`：

```ts
#fail(error: unknown): void {
    this.#ledger = undefined;
    const step = this.#step;
    if (step) { step.controller.abort(error); step.interrupted.reject(error); step.done.reject(error); }
    this.#stopProcess();
}
```

`step()` 的 `catch` 分支调用 `this.#fail(error)`。

## 二、已观察：15 次命中（2026-12-09 至 2026-12-13）

本机 `~/.omp/logs/` 中 `agent turn ended with provider error` 且 `errorMessage` 含 `150000-byte limit` 的记录共 **15 条，跨 9 个会话**，OMP 版本 19.4.9 / 19.5.0 / 19.5.1 / 19.6.0，模型 `gemini-4-neon` 与 `gemini-4-hydrogen`，字节数范围 172,835 至 978,235。

| # | 时间（UTC+8） | 会话前缀 | OMP | 字节 |
|---|---|---|---|---:|
| 1 | 2026-12-09 21:37:33 | 01a25ac1 | 19.4.9 | 978,235 |
| 2 | 2026-12-09 21:37:51 | 01a25ac1 | 19.4.9 | 440,284 |
| 3 | 2026-12-12 00:27:18 | 01a26587 | 19.5.0 | 653,403 |
| 4 | 2026-12-12 11:47:23 | 01a26571 | 19.5.1 | 232,930 |
| 5 | 2026-12-12 16:32:35 | 01a265d5 | 19.5.1 | 337,791 |
| 6 | 2026-12-12 18:57:45 | 01a269dc | 19.5.1 | 333,146 |
| 7 | 2026-12-13 00:19:52 | 01a26a8d | 19.5.1 | 352,843 |
| 8 | 2026-12-13 11:44:08 | 01a26a8d | 19.6.0 | 976,122 |
| 9 | 2026-12-13 12:46:41 | 01a26a8d | 19.6.0 | 263,520 |
| 10 | 2026-12-13 13:58:56 | 01a26db9 | 19.6.0 | 358,299 |
| 11 | 2026-12-13 20:13:08 | 01a26ee4 | 19.6.0 | 499,157 |
| 12 | 2026-12-13 20:13:28 | 01a26ee4 | 19.6.0 | 177,970 |
| 13 | 2026-12-13 20:37:46 | 01a26ee4 | 19.6.0 | 213,764 |
| 14 | 2026-12-13 21:47:51 | 01a26f69 | 19.6.0 | 172,835 |
| 15 | 2026-12-13 22:24:48 | 01a26f69 | 19.6.0 | 269,134 |

这些会话的 `.db` 与 `.db.checkpoints` 在 `~/.omp/antigravity-cli/gemini/<account>/antigravity-cli/conversations/` 下全部存在，未被删除。

## 三、已观察：三种恢复路径的判定

`reconcile.ts` 的 `planTurn()`：

- **`resume`**：`ledger.entries.every((entry, index) => holds(entry, messages[index]))` 且尾部新增消息都是 user/developer。
- **`restore`**：从后向前找 `providerPayload.type === "antigravityCli"` 且带 `checkpoint` 的 assistant，要求
  `transcriptDigest(messages.slice(0, index + 1)) === payload.digest`。
- **`fresh`**：以上都不成立，`replay = [...messages]`。

`holds()` 只放行两类历史改写：`toolResult` 带 `prunedAt` 且 `toolCallId` 相同；图片预算裁剪。其余走 `matchesParts()`：`text` 允许 `matchesShakenText()`，`thinking` 允许整体缺失，`image` 允许带省略标记的丢弃，**`toolCall` 要求 `stableStringifyJson({id,name,arguments})` 完全相等**。

`host.ts` 只在 `response.stopReason === "end_turn"` 时调用 `readConversationCheckpoint()` 落盘 checkpoint；连续 `toolUse` 步骤没有 checkpoint。

## 四、已观察：五类前置状态（逐案分类，含置信度）

| 类别 | 命中编号 | 依据 | 置信度 |
|---|---|---|---|
| A. 会话此前没有 `antigravity-cli` 的有效 payload，切回后无 checkpoint 可用 | 1、2、4、5 | 这些会话在命中前的 assistant 消息里 `providerPayload.type === "antigravityCli"` 数量为 0（或 6 次尝试全部失败、无 payload） | 高：没有 restore 来源，只能 `fresh` |
| B. 未持久化瞬态消息 | 3、11、14 | 见下节 | 中：checkpoint 失配是实测，注入与移除链路部分是推断 |
| C. TTSR 中断 + 长 `toolUse` 链零 checkpoint | 6 | 87 步连续 `toolUse`、0 个 `end_turn`；命中前 0.2 秒有 TTSR 规则命中与 `ttsr-interrupt` 续跑 | 中高：时间紧邻，未单变量隔离 |
| D. `/shake` 改写历史后 checkpoint 失配 | 7、8、9、10、13、15 | 命中前均有 `shake-delta-v1`，其中含 `thinking`、`toolCallArg`、`toolExchange`、`block` 操作 | 中：多因素同窗，未逐条隔离 |
| E. 承接前一次 `#fail()` 已杀进程/清账本 | 12 | #11 报错后 20 秒内 `acp-server` 新进程启动，且期间 3 次 `/shake` | 高：进程时间戳与日志顺序一致 |

### B 类的具体观察

**会话 01a26ee4（#11）**

- 该会话连续 182 轮 `antigravity-cli`，最后一条正常 assistant 在 2026-12-13T12:11:57.828Z 结束（`stopReason: "stop"`，`checkpoint.steps = 296`）。
- OMP 日志同一秒（20:11:58.441+08:00）记录 `Auto-compaction threshold decision`：`maintenanceTokensFreed: 48`、`shouldCompact: false`。
- 70 秒后（20:13:08.587+08:00）下一条用户消息立即报 499,157 字节。
- 该会话 `mode_change` 到 `vibe` 发生在 2026-12-13T10:14:05.634Z；`session.jsonl` 中**没有** `vibe-mode` 的 `custom_message` 条目（`agent-session.ts:5590-5597` 明确跳过持久化该类型）。
- 渲染后的 `prompts/system/vibe-mode-active.md`（`todoAvailable: true`）为 1,799 字节。

**会话 01a26587（#3）**

- 98 轮 `antigravity-cli`，8 个磁盘 checkpoint。
- 会话中断后重开（`session_exit` → `session_activation`），只有第 1 个 checkpoint（`digest` 前缀 `1a57e3c8`，`steps: 22`）与重建上下文匹配；第 2 至第 8 个全部不匹配。
- 第 1 与第 2 个 checkpoint 之间有一条 `model_usage`，`purpose: "unexpected-stop"`。
- `acp-server-20261212_002713-554532.log` 显示真实运行时 `Loading/Resuming session: 56b9bde8-...`，对应第 1 个 checkpoint 的 fork。

## 五、合成复现（真实模块，构造输入）

用 `bun` 直接调用 `ledgerEntries`／`planTurn`／`transcriptDigest`／`replayPrompt`：

| 用例 | 结果 |
|---|---|
| 有活跃 `ledger`，只对一条 `toolCall.arguments` 做 `[shaken ~...]` 替换 | `fresh` |
| 有活跃 `ledger`，`toolResult` 带 `prunedAt` 且内容被替换 | `resume` |
| 无 `ledger`（走 `restore`），同一条带 `prunedAt` 的 `toolResult` | `fresh` |
| 有活跃 `ledger`，`developer` 消息被整条移除 | `fresh` |

对 6 个真实会话重建上下文后调用 `replayPrompt()`，与日志字节数对比：

| 会话 | 复现字节 | 日志字节 | 差值 |
|---|---:|---:|---:|
| 01a26587 | 653,228 | 653,403 | 175 |
| 01a269dc | 332,980 | 333,146 | 166 |
| 01a26db9 | 358,132 | 358,299 | 167 |
| 01a26ee4 | 496,525 | 499,157 | 2,632 |
| 01a26f69 | 172,676 | 172,835 | 159 |
| 01a26a8d | 435,500 | 352,843 | 82,657 |

前 5 个落在 0.05% 至 0.5%，第 6 个不吻合，原因未查明。

**摘要比对（精确）**

- 01a26ee4：把 1,799 字节的 `vibe-mode` 文本作为 `developer` 消息插到重建上下文第 0 位后，首条 assistant 的 `transcriptDigest` 与保存值 `f8e90e626a43f1d50b6d077922338ad46067eb38604174c73190be9c5ac44501` 的 64 位十六进制完全一致。
- 01a26587：第 1 个 checkpoint 的 `transcriptDigest` 与保存值 `1a57e3c8...` 一致；第 2 个起不一致。

## 六、待证实推断（未做单变量隔离）

1. **01a26ee4 的活会话暴毙链路**：源码上 `#pruneStaleToolResults()` 命中后会调 `#persistPrune()`，后者用 `buildDisplaySessionContext()` 与 `replaceMessagesFromSessionContext()` 从 `session.jsonl` 重建 `agent.state.messages`（`session-maintenance.ts:1058-1064`），未持久化的 `vibe-mode` 消息因此从内存消失，下一条用户消息的 `messages[0]` 变成 `user`，`#ledger.entries[0]` 仍是 `developer`，`holds()` 失败。**已证实的是**：`vibe-mode` 未持久化、摘要是按含它的上下文算的、`maintenanceTokensFreed: 48` 发生在报错前 70 秒。**未证实的是**：在该进程内直接观察到 `replaceMessagesFromSessionContext()` 移除了这条消息。
2. **01a26587 的第 2 至第 8 个 checkpoint 失配原因**：`turn-recovery.ts:1485-1491` 的 `unexpected-stop` 续接提示只调 `agent.appendMessage()`，不写 `session.jsonl`；若该消息进入 `#ledger`，则后续 checkpoint 全部失配。**已证实的是**：checkpoint 1 匹配、2 至 8 不匹配、两者之间有一次 `unexpected-stop`。**未证实的是**：该次 `unexpected-stop` 确实注入了续接消息并进入摘要。
3. **逐案单一触发因**：上表 A–E 是按命中前最近事件分类，不是单变量实验；D 类尤其混杂了模型切换、进程空闲回收与多次 `/shake`。
4. **`/shake` 的 `toolExchange` 改写**：`holds()`／`matchesParts()` 中没有 `toolExchange` 分支，最小复现只覆盖了 `toolCallArg` 与整条 `developer` 移除；`toolExchange` 的具体失效形态未单独复现。

## 七、已观察：上游状态（2026-12-13 查询）

- 新开：#22793（未持久化瞬态消息与 `#persistPrune`／重启摘要不一致）、#22790（`restore` 严格全量摘要 + `holds()` 缺 `toolCallArg`／`toolExchange`）、#22791（TTSR `abort` 与发送前 `replayPrompt()` 拒收都调 `#fail()`）。
- 已有开放 PR：#22615（超限后压缩恢复）、#22553（按 provider 选择保留上下文以限制重放）、#22689（摘要自身超限分窗）、#22321（stateful provider compaction 契约）、#21322（`#persistPrune` 原地更新）。
- 已合并：#22434（macOS WAL sidecar 导致 checkpoint 读取失败）、#22492（mid-turn compaction 后补续跑指令）、#22442（`toolExchange` 折叠注记写入 assistant 文本）。
- 已在 #22615 与 #21322 下补评论，附本次现场数据与交叉链接。

## 八、用户侧处置

- 报错后执行 `/shake` 不能解除 150 KB 上限：文本总量可能仍超限，且会改写历史、使更多 checkpoint 失配。
- 可用手段是 `/compact` 或新开会话；跨 provider 长会话切回 `antigravity-cli` 时，因无可用 checkpoint，必然走全量重放。

## 证据边界

- 15 条命中来自本机单一环境（WSL2、`agy` 1.5.30），未在其他平台复测。
- 五类分类为事后归类，非隔离实验；B 类与 C 类的完整因果链仍是推断。
- 字节数复现 6 例中 1 例不吻合，说明重建上下文与真实请求仍有未建模的差异。
- 未核对 OMP `main` 分支在本轮之后是否已合入相关修复；PR 状态为查询时状态。
