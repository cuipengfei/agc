# OMP 命令的等价与不等价

> Sources: `@oh-my-pi/pi-coding-agent` 19.6.0 随包源码直读（2026-12-13）; `@oh-my-pi/pi-coding-agent` 19.8.6 与 `@oh-my-pi/pi-agent-core` 源码直读及本机配置核对（2026-12-20）
> Raw: [OMP 19.6.0 命令语义与等价关系源码取证](../../raw/omp-tips/2026-12-13-omp-command-semantics-source-audit.md); [OMP 19.8.6 `/compact <text>` 与 `/handoff <text>` 源码与本机路由取证](../../raw/omp-slash-commands/2026-12-20-compact-vs-handoff-with-text-source-audit.md)
> Updated: 2026-12-20

## 这篇讲什么

五组看起来能互替、实际边界不同的命令：`/fast` 家族、`/branch` 与双击 Esc、`/fresh` 与 `/retry` 与 `F5`、`/queue` 与直接回车、带文字的 `/compact <text>` 与 `/handoff <text>`。另附 `/dirs` 与「模型本来就能读任意路径」的区别。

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

## 证据边界

前五节来自 19.6.0 源码直读，`/compact` 与 `/handoff` 一节来自 19.8.6 源码直读与本机配置文件核对，均未在 TUI 中逐项实操，也未对两者摘要质量做双盲评测。`/fast` 系命令的计费影响与 `workflowz` 注入体量未在本轮量化。

## See Also

- [OMP Compaction Methods & History URI Tool Support](../omp-config/compaction-methods-and-history-uri.md) — 压缩方法 fallback 链、rollover 门控与 `soft` vs `handoff` 细节
- [OMP 会话内导航：/branch 与 /tree](branch-vs-tree-navigation.md) — 选择器内部条目、过滤档位与摘要条件
- [OMP 内置 slash 命令全表](builtin-slash-commands.md) — 95 条命令的模块计数与子命令
- [OMP 配置语义手册](../omp-config/config-semantics.md) — `streamingAbort`、双击 Escape 与审批边界
- [OMP 快捷键与 `@` 引用面](../omp-config/keybindings-and-mentions.md) — `app.retry` 等默认绑定
