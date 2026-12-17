# antigravity-cli 的 150000 字节重放上限：五类触发路径与恢复语义

> Sources: 本机 OMP 19.6.0 安装包源码与 `~/.omp` 日志、会话文件、`agy` ACP 日志，2026-12-13；`can1357/oh-my-pi` issue 与 PR 状态查询，2026-12-13; OMP v19.7.1 Release Notes, 2026-12-17
> Raw: [15 次命中与五类触发路径](../../raw/omp-auth/2026-12-13-antigravity-replay-limit-15-hit-taxonomy.md); [ProviderHooks.stream 与按 api 判定逻辑](../../raw/omp-extensibility/2026-12-13-provider-hooks-stream-and-api-keyed-consumers.md); [OMP 19.7.1 `antigravity-cli` 凭据托管、自刷新归属与 14 天清理源码摘录](../../raw/omp-auth/2026-12-17-antigravity-cli-grant-staging-and-sweep.md)
> Updated: 2026-12-17

## Overview

`Antigravity CLI conversation replay is <N> bytes, above the 150000-byte limit` 是 OMP 在发送前主动拒绝超长重放的保护，不是根因。它出现的前提是会话被迫走 `fresh` 全量重放或大段 `restore`。本机 2026-12-09 至 2026-12-13 共记录 15 条命中、跨 9 个会话，字节数 172,835 至 978,235。事后归类出五类前置状态，其中只有「没有可用 checkpoint」与「承接上一次 `#fail()`」两类达到高置信度，其余仍是未隔离的推断。

## 报错机制

`reconcile.ts` 的 `REPLAY_TEXT_LIMIT = 150_000`，`replayPrompt()` 按 UTF-8 字节累计所有 `text` 块，超限即抛错且不发送。注释给出的理由是 `agy` 在约 152,227 字符处静默切尾。因此抬高上限会重新引入静默截断，而不是解决问题。

同一文件里 `#fail()` 会置 `this.#ledger = undefined` 并 `#stopProcess()`；`step()` 的 `catch` 会调用它。这意味着「发送前被本地拒收」也会连带杀掉仍健康的 `acp-server` 并清空活账本。

## 三种恢复路径

`planTurn()` 的输出决定后续成本：

| 路径 | 判定条件 | 失败后的代价 |
|---|---|---|
| `resume` | 活 `ledger` 的每条 entry 都被 `holds()` 接受，尾部新增都是 user/developer | 无重放 |
| `restore` | 某条带 `checkpoint` 的 assistant 满足 `transcriptDigest(messages.slice(0, index + 1)) === payload.digest` | 只重放该 checkpoint 之后的尾部 |
| `fresh` | 以上都不成立 | 全量重放，最容易撞上限 |

`holds()` 只放行 `prunedAt` 的 `toolResult` 与图片裁剪；文本允许 `/shake` 的 `matchesShakenText`，`thinking` 允许整体缺失，但 `toolCall` 要求 `arguments` 完全相等。`host.ts` 只在 `stopReason === "end_turn"` 时写 checkpoint，连续 `toolUse` 期间没有 checkpoint。

## 五类触发路径

### A. 会话此前没有可用的 antigravity-cli payload（命中 1、2、4、5）

跨 provider 长会话切回 `antigravity-cli` 时，历史里没有任何 `providerPayload.type === "antigravityCli"` 的 assistant，也就没有 `restore` 来源，必然 `fresh`。这类是设计使然，只能靠压缩或新开会话解决。置信度高：0 个 payload 即可判定。

### B. 未持久化瞬态消息（命中 3、11、14）

`vibe-mode`、`plan-mode` 与 `unexpected-stop` 续接提示只存在于内存：`agent-session.ts` 明确跳过持久化前两类，`turn-recovery.ts` 的续接提示只调 `agent.appendMessage()`。它们却进入 `#ledger` 与 `providerPayload.digest`。

会话 01a26ee4 的实测：把渲染后的 `vibe-mode-active.md`（1,799 字节）作为 `developer` 消息插回重建上下文第 0 位，首条 assistant 的 `transcriptDigest` 与保存值 64 位完全一致；不插则不一致。该会话连续 182 轮，最后一条正常 assistant 的 checkpoint 为 `steps: 296`，同一秒日志记录 `maintenanceTokensFreed: 48`，70 秒后下一条用户消息报 499,157 字节。

会话 01a26587 的实测：8 个 checkpoint 中只有第 1 个（`1a57e3c8`，`steps: 22`）匹配，其余 7 个不匹配；第 1 与第 2 个之间有一次 `unexpected-stop`；`acp-server` 日志显示真实运行时 resume 的正是第 1 个 checkpoint 对应的会话。

> **Status: 待证实**
> 「`#persistPrune()` 在活进程内移除 `vibe-mode` 消息」与「`unexpected-stop` 续接消息进入摘要」这两步是源码路径推断，未在进程内直接观察。已证实的是：该类消息不落盘、摘要按含它的上下文计算、checkpoint 匹配与不匹配的分界点。

### C. TTSR 中断与零 checkpoint 长工具链（命中 6）

`onAbort` 直接调 `#fail()`，而连续 `toolUse` 期间没有 `end_turn` checkpoint。会话 01a269dc 连续 87 步 `toolUse`、0 个 `end_turn`，TTSR 规则命中后 0.2 秒触发 `ttsr-interrupt` 续跑，续跑时既无活账本也无磁盘 checkpoint，只能 `fresh`，177 条消息算出 332,980 字节（日志 333,146）。置信度中高：时间紧邻，但未做单变量隔离。

### D. `/shake` 改写历史（命中 7、8、9、10、13、15）

`restore` 用严格全量摘要，前缀里任何被 `/shake` 改写的消息都会让该 checkpoint 及其之后的 checkpoint 失配；更早的 checkpoint 仍可能匹配。最小复现显示：同一条带 `prunedAt` 的 `toolResult`，有活账本时 `planTurn` 返回 `resume`，无活账本走 `restore` 时返回 `fresh`；对一条 `toolCall.arguments` 做 shake 替换，有活账本也直接 `fresh`。

实际后果是用户在报错后反复 `/shake`，把仍可 `restore` 的 checkpoint 也一并废掉，同时文本总量仍可能超限。置信度中：这些命中同时伴随模型切换与进程空闲回收。

### E. 承接上一次 `#fail()`（命中 12）

命中 11 的 `#fail()` 已杀掉 `acp-server` 并清空账本；20 秒内的重试自然没有 `resume` 或 `restore` 来源。置信度高：进程启动时间与日志顺序一致。

## 复现与证据等级

| 等级 | 内容 |
|---|---|
| 已观察 | 15 条日志、9 个会话的 checkpoint 匹配情况、`agy` 侧 `transcript_full.jsonl`、源码行号 |
| 合成复现 | `planTurn` 三个最小用例的返回值；6 个会话重建上下文的 `replayPrompt` 字节数，其中 5 个与日志相差 0.05% 至 0.5%，1 个不吻合 |
| 待证实推断 | B 类的进程内移除链路、C 类的注入链路、逐案单一触发因、`toolExchange` 的具体失效形态 |

## 用户侧处置

- 报错后不要用 `/shake` 试图解除上限：它改历史、破坏 checkpoint，且文本总量未必降下来。
- 有效手段是 `/compact` 或新开会话。
- 跨 provider 长会话切回 `antigravity-cli` 时没有 checkpoint 可用，必然全量重放。

## 上游状态

2026-12-13 查询：新开 #22793（未持久化消息与摘要不一致）、#22790（`restore` 严格摘要与 `holds()` 缺 `toolCallArg`／`toolExchange`）、#22791（TTSR `abort` 与发送前拒收都调 `#fail()`）。开放 PR 有 #22615（超限后压缩恢复）、#22553、#22689、#22321、#21322。已合并 #22434、#22492、#22442。

2026-12-17 补充：OMP `v19.7.1` Release Notes 声明修复了账号轮换或重启后超过约 150 KB 回放上限的已保存会话恢复（上游声明，本机尚未复测），原 15 例历史归类不变。

## See Also

- [OMP antigravity-cli：把 Google Antigravity CLI 包装成 ACP provider](antigravity-cli-acp-provider.md)
- [Extension 与 Hook 的职责边界](../omp-extensibility/hooks-vs-extensions.md)
