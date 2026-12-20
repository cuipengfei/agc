# OMP 历史会话续行实证与长时自主运行分析

> Sources: 本机 `/home/cpf/.omp/agent/sessions/` 历史 JSONL 全量清洗与父子树核验扫描, 2026-12-19; 本机安装包 `@oh-my-pi/pi-coding-agent` 19.8.4、`pi-agent-core` 19.8.4、`pi-ai` 19.8.4 源码直读, 2026-12-19; 当前会话与 `__advisor.default.jsonl` 旁路日志直读, 2026-12-20
> Raw: [本机 OMP 历史会话客户端续行与长时自主运行实证审计摘录](../../raw/omp-turn/2026-12-19-local-sessions-continuation-and-long-runs-audit.md); [OMP 19.8.4 客户端续行机制分类与持久化边界源码摘录](../../raw/omp-turn/2026-12-19-omp-19-8-4-continuation-pipeline-source.md); [OMP 19.8.4 内外双层循环源码摘录与单场 Advisor 分模型审查快照](../../raw/omp-turn/2026-12-20-omp-19-8-4-outer-inner-loop-and-advisor-model-audit.md)
> Updated: 2026-12-20

## Overview

对本机 2,629 个有效历史 OMP 会话（598 个主会话 + 2,031 个子代理与嵌套会话）的父子树核验审计显示：按触发子系统归类的 OMP `19.8.4` 客户端 6 大类、28 种续行机制中，有 **18 类在本地历史中查到无正常人工提问的真实案例**，**3 类写入 JSONL 且全库实证为 0 次**，**7 类因仅写入内存或缺乏专用持久化标记而无法单靠扫描 JSONL 判定发生次数**。在同一 2,629 个干净会话检出的 1,926 段连续 `>=20` 轮、严格零人工输入且树连贯的自主长跑中，单步转移有 **95.9%** 为模型主动输出工具调用，而在主会话片段中，有 **66.4%** 至少观察到 1 次非工具调用续行事件（包括错误重试、Advisor、判官调用后续行及未识别持久化触发源的停后续行）。

## 样本范围与 JSONL 取证边界

本次扫描覆盖 `/home/cpf/.omp/agent/sessions/` 全部 3,200 个 `.jsonl` 文件（约 9.5 GB），排除 568 个 Advisor 旁路日志与 3 个当前活跃会话相关文件后，保留 **2,629 个历史会话**（598 个主会话、2,031 个子代理与嵌套会话）。从历史日志反推续行原因时，必须守住三条取证边界：

1. **必须排除 `__advisor*.jsonl` 旁路日志与旧版 Advisor 影子会话**：此类文件会持续把主会话增量包装成 `synthetic: true` 的 `### Session update` 用户消息喂给 Advisor（此前未排除时曾混入 55,692 条此类伪用户记录），混入统计会直接扭曲「无人工输入续行」口径。
2. **多类续行提示只写入内存，不写入 JSONL**：`empty-stop-retry`、`unexpected-stop-retry`、`stream-stall-continue`、`malformed-function-call-retry`、`precise-mode`、`checkpoint-rewind-reminder`、`stalled-waiters` 均调用 `agent.appendMessage` 注入内存提示。事后取证必须联合 `id <- parentId` 树结构（例如同父节点的兄弟分叉、保留中断记录作父节点）以及中间插入的 `model_usage` 记录（如 `purpose: "unexpected-stop"`、`purpose: "ttsr"`、`purpose: "stream-retry:provider-error"`）交叉核对；本次在 2,629 个干净会话中仍有 257 次纯文字停后续行在 JSONL 中无可见持久化触发消息。
3. **`discarded-turn` 不能反推原回复内容**：`pi-coding-agent/src/session/session-manager.ts:185-187,5373-5390` 在删除一条 assistant 记录时，只写入携带用量与 `stopReason` 的 `model_usage(purpose="discarded-turn")` 和空摘要 `branch_summary`，不保存被删除回复的正文。全库 65 条 `discarded-turn` 中，即使看到某次耗费了 525 output tokens（如 `-code-inside-agc/2026-11-19T13-48-56-421Z_01a1f411-4ae5-7780-92fa-97c0e98c08e3.jsonl` L311–L314），也不能据此归类为空回复或猜测原文本。

## 28 种客户端续行机制的历史实证分布

### 有真实会话实证的 18 类机制

下列 18 类统计均来自同一 2,629 个干净会话，经 `id <- parentId` 父子树核验（跳过 56 次跨分支跳跃与 10,311 次正常人工提问）：

| 机制类别 | 2,629 干净样本树核验计数 | 代表历史案例（相对 `/home/cpf/.omp/agent/sessions/`） | 观察行为 |
|---|---|---|---|
| 正常 `toolUse` 与 `stop` 带完整 `toolCall` | `toolUse` 132,500（另 165 次无 `toolCall` 块）；`stop` 带 `toolCall` 3 | `-code-inside-agc/2026-09-09T15-33-13-791Z_01a086cd-41bf-74da-b4a6-25b10648841f.jsonl` L1814–L1818 | `k3-agent` 返回 `stopReason: "stop"` 并附带完整 `edit`，OMP 照常执行工具并进入下一轮 `write` |
| `stopReason: "length"` 截断 `toolCall` | 1 | `-code-inside-agc/2026-09-06T03-38-12-240Z_01a074cb-8d90-720a-b2dc-045e9014368d/KimiCodeComparison.jsonl` L65–L67 | `yield` 在 4,002 字符处截断；局部 JSON 解析器闭合了对象，截断调用与合成 `assistant_stop_length` 错误结果一起送回下轮重发 `yield` |
| TTSR 流中拦截与停后判官召回 | 流中 552；停后 141 | `-code-inside-agc/2026-09-27T15-02-22-932Z_01a0e363-7bd4-7292-b4dd-fa21bb0d1f09.jsonl` L220–L223；`-code-inside-agc/2026-11-19T13-48-56-421Z_01a1f411-4ae5-7780-92fa-97c0e98c08e3.jsonl` L32–L36 | 流中命中规则即中止重生成；停后案例 `glm-5.3` 完整停下后经 `gpt-6-luna-decisions` 判定违规，被 `ttsr-injection` 拉回调用 `web_search` |
| `StreamingEditGuard` 预览失败恢复 | 全样本报错 4（树连贯恢复 1） | `-code-inside-agc/2026-09-09T15-33-13-791Z_01a086cd-41bf-74da-b4a6-25b10648841f.jsonl` L3193–L3198 | `sensenova-6.8-flash-lite` 触发 `Streaming edit preview failed` 中止编辑并配发合成结果，下轮改调 `read` |
| 思考循环检测重定向 | 6 | `-code-inside-agc/2026-10-16T11-38-18-564Z_01a14481-7a44-73be-9471-7b3aa182f49d.jsonl` L357–L359 | `longcat-2.5-preview-free` 78 字符重复 15 次触发中断，经 `thinking-loop-redirect` 在下轮完成作答 |
| Prewalk 规划期防早停 | 40 | `-code-inside-copilot-api/2026-12-15T11-42-49-479Z_01a27983-2c87-71b9-94e7-185066a8762a/tdd-history-heal.jsonl` L35–L37 | `gpt-6.1-sol` 在 Step 1 汇报后停下，被 `prewalk-continue` 拉回继续 `read` |
| 可重试错误自动重试与备用链切换 | 同模型 2,793；备用链 4；`stream-retry` 21 | `-code-inside-agc/2026-10-12T12-12-21-567Z_01a13007-36bf-77c7-b8bb-64ac663101d9.jsonl` L51–L57 | `deepseek-v4-flash` 首次断流原模型重试，再次断流后经 `model_change(role="fallback")` 切换至 `c8787/gpt-5.6-luna` 续跑 |
| 已输出正文后断流续写 | 46 | `-code-inside-agc/2026-10-11T09-46-40-347Z_01a12a5b-795b-7129-95d5-ccdde4874ba7.jsonl` L339–L340 | `claude-opus-4-8` 在 `stream_interrupted_after_content` 后保留 L339 为 `parentId` 续写并调用 `write` |
| 空停止重试 | 兄弟分支 18；其他空停 52 | `-code-inside-prompts/2026-08-09T09-26-49-268Z_019fe5d8-a8b4-7000-b3dc-374129d89bf2.jsonl` L134–L136 | `deepseek-v4-flash-free` L135 产出空 `stop`，L136 作为同父节点 `901002d8` 兄弟分支重答 |
| 无工具 `length`、溢出压缩与压缩后 `auto-continue` | 无工具 `length` 7；溢出压缩 7；停后压缩 15；`auto-continue` 1 | `TernEvidence.jsonl` L78–L80；`01a18d38` L2745–L2748；`01a057df` L3474–L3477 | 纯思考耗尽后兄弟分支重试；310980 tokens 溢出压缩后重试；232181 tokens 压缩后经 `auto-continue` developer 消息拉回 |
| 伴随意外停止判官调用的停后续行 | 928（注：`model_usage` 仅记调用，不记判决字段） | `-code-inside-agc/2026-12-11T14-11-34-407Z_01a26571-eb87-751a-b31c-61effd3744d7.jsonl` L630–L632 | `gemini-4-neon` 纯文字停下后记录 `model_usage(purpose="unexpected-stop", model="microsoft-decision-1-1")` 且无其他持久化触发消息，下轮直接调 `bash`；JSONL 不保存判官判决原文与内存提示 |
| 未完成待办提醒 | 125 | `-.omp/2026-06-30T13-01-52-271Z_019f189f-2b0f-7000-a0c7-0dc89de6bdd9.jsonl` L97–L100、L661–L665 | 既能补勾遗忘的最后 1 项待办（L662），也会在用户要求先暂停时因 10 项未完成待办而强行拉回继续执行（L99–L100） |
| 子代理空转 / 未回收后台作业 `yield` 守卫 | 空转 124；未回收作业 2 | `advisor-policy-wiki.jsonl` L153–L155；`FontAssets.jsonl` L116–L123 | 子代理纯文字收尾被 `Reminder 1 of 3` 拉回 `yield`；自有后台作业 `bg_30` 未收完即 `yield` 时被拉回清理后再 `yield` |
| 残留后台进程提醒 | 5 停后触发 | `-code-inside-agc/2026-11-28T14-27-18-969Z_01a2228d-a939-743e-8c5a-99b1e4cb5cd1.jsonl` L2620–L2626 | 停下后检出 2 个残留进程（PID 12905 与 48397），拉回执行 `bash` 清理 |
| 运行中队列与旁白转发 | `steering` 停后 418（另中断中 9）；无 `steering` 标记的提前排队用户消息 74；`btw-inject` 1 | `019f189f` L890–L892；`01a1c0af` L2204–L2206；`148eaeb00b3ff7a3` L24–L25；`01a2891f` L342–L345 | JSONL 不记录专用 `followUp` 标记；`01a1c0af` L2205 的 `message.timestamp` 早于 L2204 响应开始约 198 秒、早于外层记录完成时间约 287 秒（L2204 开始与完成相差 88.65 秒），`148eaeb00b3ff7a3` L25 早于 L24 响应开始约 15 秒、早于完成写入约 22 秒，时间先后仅支持「提前排队」，单凭它不唯一确定队列类型；`btw-inject` 在停下后唤起 `grep` |
| Advisor 停后复核召回 | 3,624（另中断中 4） | `-.omp/2026-07-24T17-03-23-694Z_019f9514-ea2e-7000-a017-acddaeb69cfa.jsonl` L39–L41、L51–L53 | `deepseek-v4-pro` 两次纯文字停下均被 `advisor` 笔记拉回核对并修正 |
| `agent_pause` 异步唤醒源 | `irc:incoming` 117；`async-result` 80；`launch-completion` 3；`async-notify` 2 | `01a2183c` L7182–L7185；`01a01f96` L381–L383；`RegistryGlyphQA.jsonl` L329–L331 | 后台作业 `bg_2` 约 12 秒后唤醒、`WebScout` 子代理结果唤醒、停下后的子代理被 `irc:incoming` 唤醒 |
| 外层自主模式（`/goal`、`autolearn-nudge`） | 显式 `goal-continuation` 40（另 17 次仅 `mode_change: "goal"` 单列）；`autolearn-nudge` 45 | `01a057df` L5325–L5329；`01a0b93f` L2548–L2552；`019f41cf` L64–L69 | 未调 `goal` 完结被 `goal-continuation` 拉回；任务收尾后被 `autolearn-nudge` 拉回调用 `learn` |

### 其余 10 类机制的可观测性分级

未在历史案例里查到命中记录的 10 类机制按日志是否持久化分为两档：

- **写入 JSONL 且全库实证为 0 次（3 类）**：`pause_turn`、`plan-mode-reminder`、`session-stop-continuation`。
- **仅写入内存或缺乏统一持久化标记，单靠历史 JSONL 无法判定真实次数（7 类）**：
  - `precise-mode`：全库检出 11 条 `model_usage(purpose="precise-stop")`（全部在 `01a26571` 会话，逐条核对均未触发续行），但续行提示本身仅存内存，早期或未记 `model_usage` 的版本无法排除。
  - `softRequiredTool` 升级：2 次 `resolve-reminder` 均当轮遵从，改调旁路工具的 `assistant_stop_skipped` 为 0 次，但零工具停下不留专用标记。
  - `checkpoint-rewind-reminder`、`stalled-waiters`、`HarmonyLeakInterruption`、`malformed-function-call-retry`（按关键字扫 `errorMessage` 为 0，不能排除其他错误措辞）、以及外层脚本循环（`/loop --until`、`/green`、`workflowz`、`autoresearch`，检出的 190 条 `manual-continue.md` 均来自人工 `/continue`）。

## 1,926 段自主长跑的推进结构

在同一 2,629 个干净历史会话中统计连续 `>=20` 轮、期间零任何人工消息（不含普通提问、`steering` 与 `followUp`）且树连贯的自主片段，共检出 **1,926 段**（主会话 1,371 段、子代理 555 段），覆盖 79,294 次轮间转移：

| 指标 | 全量（1,926 段） | 主会话（1,371 段） | 子代理（555 段） |
|---|---|---|---|
| 总轮间转移 | 79,294 | 58,133 | 21,161 |
| 模型工具调用自推进占比 | 95.9%（76,061） | 95.3%（55,392） | 97.7%（20,669） |
| 非工具调用续行占比（含未识别触发源项） | 4.1%（3,233） | 4.7%（2,741） | 2.3%（492） |
| 全程纯工具调用（0 次非工具调用续行） | 44.1%（850 段） | 33.6%（460 段） | 70.3%（390 段） |
| 至少观察到 1 次非工具调用续行 | 55.9%（1,076 段） | 66.4%（911 段） | 29.7%（165 段） |
| 观察到纯文字停下后续行 | 46.0%（885 段） | 58.0%（795 段） | 16.2%（90 段） |

按日志证据分层看这 3,233 次非工具调用续行：

- **有明确持久化触发记录的客户端介入**：错误重试 1,245、Advisor 1,105、TTSR 流中拦截 135、断流续写 23、显式 `/goal` 续行 21、异步结果唤醒 20、待办提醒 20、TTSR 停后召回 17、IRC 唤醒 17、`autolearn` 12。
- **伴随 `unexpected-stop` 判官调用（仅记调用，不记判决字段）**：429 次。
- **日志未识别明确持久化触发源（单列，不计为已证实客户端推动）**：无可见持久化标签的停后续行 130、其他原因 `aborted` 后续行 36、仅有 `mode_change: "goal"` 无显式消息的停后续行 12。

上述分布呈现清晰的结构差异：**单步转移有 95.9% 为模型自主发出工具调用**（OMP 外层 `while (true)` 没有预设步数上限）；而在**主会话长跑片段中，66.4%（911 段）至少观察到 1 次非工具调用续行或客户端介入**（仅反映历史发生率，缺少对照实验用于判定若无该介入是否必将中途终止）。子代理任务边界更窄且较少挂载主会话外围守卫，全程零非工具调用续行的比例达到 70.3%，高于主会话的 33.6%。

## 6 场代表长跑复盘

以下 6 场均经逐行复核确认窗口内零额外人工提示、零 `skill-prompt` 注入：

| 案例 | 轮数 / 时长 / 日期 / 模型 | 推进方式与客户端动作 | 关键观察 |
|---|---|---|---|
| 1. `rigor` 迭代改进（`019f9f48` L4073–L6251） | 536 轮 / 214.4 分 / 2026-07-26 / `gpt-5.6-terra` | 534 次工具调用、1 次 socket 重试、3 次压缩（223002–228589 tokens） | 模型自己沿明确文档步骤持续推进至 Round 10–11，中途未主动停下 |
| 2. `copilot-api` 五张工单（`01a1163e` L1859–L3582） | 466 轮 / 243.2 分 / 2026-10-07 / `gpt-6-sol` | 464 次工具调用、1 次压缩（263422 tokens）、1 次纯思考 `length` 截断 | 持续驱动编码、测试与 1,974 项用例校验，未主动停下 |
| 3. `agc` Tern `0.9.30` 验证（`01a1fcb4` L1965–L3096） | 287 轮 / 119.1 分 / 2026-11-21 / `kimi-code/k3.1-pro` | 286 次工具调用、0 错误、0 压缩、0 自发停顿 | 直到 L3096 人工按 Esc 产生 `aborted` 才停下 |
| 4. `buntoolbox` `/goal` 排障（`019fbabb` L4890–L6062） | 297 轮 / 102.7 分 / 2026-08-01 / `kimi-code/k3-256k` | 263 次工具调用、**33 次想停被拉回**（19 次显式 `/goal` 续行、8 次仅 `mode_change: "goal"` 无显式消息的停后续行、5 次 Advisor、1 次待办提醒）、2 次压缩 | 双面效应明显：第 21 轮（L4974）首次交出阶段报告被拉回后，后期推翻早期错误归因并补全集成测试；但本地工作穷尽、剩余动作等待用户批准后，仍持续被拉回轮询直至 L6065 用户叫停（其中 8 次仅记 `mode_change: "goal"` 且无持久化触发消息，下轮模型思考含 `"Continue with a tool call"` / `"Per unexpected-stop memory"`，不直接归入 `goal-continuation`；若无第 21 轮拉回是否当时结束属反事实推断，无对照实验） |
| 5. `buntoolbox` 可视化调研（`019fe43b` L40–L183） | 37 轮 / 11.9 分 / 2026-08-09 / `gpt-5.6-luna` | 26 次工具调用、交出初稿后经历 **10 次停后唤醒**（5 次纯 `irc:incoming`、3 次 `irc:incoming` + `async-result`、2 次 Advisor） | 模型认为回答已完成而停下，后台子代理回报与 Advisor 持续唤醒它合并修订 |
| 6. `agc` 问题汇总（`01a086cd` L2631–L2665） | 17 轮 / 9.0 分 / 2026-09-12 / `kimi-claw/k3-agent` | 0 次工具调用、**16 次纯文字停下后被 Advisor 拉回** | 前 14 轮持续修正遗漏；L2661 与 L2663 两条 `severity="nit"`（建议停止修订）在当时版本下仍各拉起一轮礼貌回复（L2662、L2664），引发 L2665 `concern` 批评空转，与 OMP `19.8.4` 的 `advisor.continueSeverity` 门控形成直接对照 |

## 纯工具长跑中的 Advisor 介入演变

前 3 场看似全程「模型自己在调工具」的长跑，实际呈现出三种截然不同的 Advisor 介入形态：

| 场次与日期 | 主会话窗口内收到的 Advisor 消息 | 实际介入内容与后台状态 |
|---|---|---|
| 案例 1（2026-07-26，`rigor` 536 轮） | **121 条**随行投递（34 `blocker`、71 `concern`、16 `nit`），全部在 `toolUse` 间隙即时送达 | 高频结对审查：拦下 `.rigor.json` 尾逗号（L4152）、`.gitignore` 误撤（L4209）、测试超时写错位置（L4259）、重复文件与配置缺失（L4713、L4731）、symlink 越界（L6174），并在 L6217 叫停 Round 12 范围扩张 |
| 案例 2（2026-10-07，`copilot-api` 466 轮） | **14 次**消息共 117 条意见：运行中 **12 次单条 `blocker`**（L1984–L3470），收尾 L3475 一次放出暂存的 **104 条非阻断意见**（51 `concern` + 53 `nit`），L3487 再送 1 条 `concern` | 运行期只放红线：拦住 mock 替换、外部抓取风险、吞掉刷新失败、违规 `lint:all --fix`、凑覆盖率等问题；把非阻断意见全部留到收尾阶段集中释放 |
| 案例 3（2026-11-21，`agc` Tern 287 轮） | 主会话 2 小时内 **0 条** | 旁路日志 `__advisor.default.jsonl` 证实 Advisor 在后台同步跑了 **257 轮**（`read` 40、`grep` 13、`glob` 6、`bash` 2）并产出 **7 条非阻断意见**（3 `concern` + 4 `nit`、0 `blocker`），全程未打断主线程；用户稍后手动 `/continue` 时，Advisor 在 L3219 发出首个 `blocker` 拦住未授权的线上服务热替换 |

上述 7 月、10 月、11 月三场表现出的中途打断门槛收紧，在时间线上与 [OMP Advisor Concern 投递策略](../omp-config/advisor-concern-delivery-policy.md) 记录的 8–9 月 `deferredNotes` 暂存与 blocker-only 演进相呼应；本次未回查 11 月 21 日进程当时生效的 `advisor.*` 用户配置快照，因此仅记为时间线与现象呼应，不把该单场零打断直接归因于某一项单独配置。

## 单场对照组：同一 Advisor 上下文下的分模型审查表现

对上述三场之外的本次会话（`/home/cpf/.omp/agent/sessions/-code-inside-agc/2026-12-19T04-36-11-185Z_01a28c96-0331-7507-a035-3668b88ad78f.jsonl`），直读主会话与其 `__advisor.default.jsonl` 旁路日志，得到一组同任务、同增量喂料下的分模型对照。

> 快照时点会话尚未结束，此后新增的 advise 与投递不计入本节；用终局日志复核时若数字更大属预期漂移，不是矛盾。

快照时刻为 `2026-12-20T04:02:04Z`。

| 模型 | 旁路 assistant 轮次 | `advise` 严重度分布 | 主要工具动作 |
|---|---|---|---|
| `copilot-api/gpt-6.1-terra` | 45 | 4 `blocker` + 1 `concern`，0 `nit` | `read` 19、`grep` 11 |
| `sensenova/glm-5.3` | 55 | 4 `nit` | `grep` 2、`read` 2 |
| `aistudio-local/gemini-4-hydrogen` | 24 | 2 `nit` | `read` 16、`eval` 1 |
| `gemini-web-local/gemini-4-hydrogen` | 12 | 1 `concern` | `read` 3 |

快照时刻旁路 `advise()` 共 12 次，主会话收到 `custom_message(customType="advisor")` 投递 12 条。四位 `blocker` 全部由 `gpt-6.1-terra` 发出，先后拦截统计口径混用、源码六阶段顺序写反、观测写成因果与时间戳语义写串；它发的另 1 条 `concern` 拦的是 `followUp` 证据强度。`gemini-web-local/gemini-4-hydrogen` 的 1 条 `concern` 纠正了 Ralph 循环 token 数字的出处归属。`nit` 全部来自 `sensenova/glm-5.3` 与 `aistudio-local/gemini-4-hydrogen`，内容多为点评或迟到建议。

这是单场实证，只记录投递与采纳事实（每条 `blocker` 后主会话都实际改动了对应内容），没有关闭 Advisor 的对照实验，不对模型能力作普遍化结论。行业层面的同类机制格局见 [逐轮 Advisor 短反馈闭环](../ai-coding-agents/short-feedback-loop-advisors.md)。

## See Also

- [OMP Turn、Run 与中途消息投递模式](turn-run-and-midrun-messaging.md)
- [OMP Advisor Concern 投递策略](../omp-config/advisor-concern-delivery-policy.md)
- [OMP session JSONL 格式与第三方 pi 解析器兼容性](../omp-sessions/jsonl-format-and-third-party-parsers.md)
- [OMP retry 预算与 fallback 链语义](../omp-config/retry-budget-and-fallback-chain-semantics.md)
- [OMP 工具调用循环防护与 exemptTools](../omp-config/tool-call-loop-guard.md)
- [Auto-Learn capture 管线与可观测产物](../omp-config/autolearn-capture-pipeline.md)
