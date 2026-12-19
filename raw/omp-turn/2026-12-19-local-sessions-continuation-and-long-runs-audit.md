# 本机 OMP 历史会话客户端续行与长时自主运行实证审计摘录

> Source: 本机 `/home/cpf/.omp/agent/sessions/` 历史 JSONL 全量清洗与父子树核验扫描（2026-12-19）
> Collected: 2026-12-19
> Published: Unknown

## 1. 样本范围、清洗口径与脱敏说明

- 扫描目录：`/home/cpf/.omp/agent/sessions/`，全量 `.jsonl` 文件共 3,200 个（约 9.5 GB）。
- 排除对象：
  1. **568 个 Advisor 旁路日志文件**：所有 `__advisor*.jsonl`、`._advisor*` 文件，以及旧版首条用户消息为 `synthetic: true` 且以 `### Session update` / `**user**:` / `**agent**:` 开头的 Advisor 影子会话。此类文件持续将主会话增量包装为合成 `user` 消息喂给 Advisor（此前未排除时曾混入 55,692 条 `synthetic: true` 伪用户记录），不排除会直接污染客户端续行统计。
  2. **3 个当前活跃会话相关文件**（执行本次扫描时的当前会话 UUID 目录及文件）。
- 有效历史样本：**2,629 个会话**，其中 **598 个主会话**、**2,031 个子代理与嵌套会话**。
- 核验口径：所有轮间转移统计与长跑分段统计均在同一 2,629 个干净样本上执行，并校验 `id <- parentId` 父子关系（含兄弟重试分支、压缩重建与 `discarded-turn` 分支；跳过 56 次跨分支跳跃与 10,311 次正常人工提问）。自主长跑统计采用严格零人工输入口径，遇到任何非 `synthetic` 的 `role: "user"` 消息（含普通提问、`steering`、`followUp`）或跨分支跳跃一律断开分段。
- 脱敏处理：本摘录不保存任何凭据、token、cookie、Tailscale IP、主机名或一次性登录链接；会话路径只保留相对于 `/home/cpf/.omp/agent/sessions/` 的目录与文件名。

## 2. 28 种客户端续行机制的历史实证分级（2,629 个干净会话树核验）

### 2.1 有真实会话实证的 18 类机制（零正常人工提问，经 `id <- parentId` 树核验）

| 序号 | 机制类别 | 2,629 干净样本树核验计数 | 代表历史会话（相对路径与行号） | 核验摘要 |
|---|---|---|---|---|
| 1 | 正常 `toolUse` 与 `stop` 带完整 `toolCall` | `toolUse` 132,500 次（另 165 次 `toolUse` 无 `toolCall` 块）；`stop` 带 `toolCall` 3 次 | `-code-inside-agc/2026-09-09T15-33-13-791Z_01a086cd-41bf-74da-b4a6-25b10648841f.jsonl` L1814–L1818 | `k3-agent` 在 L1814 返回 `stopReason: "stop"` 并附带完整 `edit` 调用，OMP 照常执行 `edit`（L1815–L1816）并进入 L1818 下一轮 `write` |
| 2 | `stopReason: "length"` 截断 `toolCall` | 1 次 | `-code-inside-agc/2026-09-06T03-38-12-240Z_01a074cb-8d90-720a-b2dc-045e9014368d/KimiCodeComparison.jsonl` L65–L67 | `k3-agent` 的 `yield` 调用在 4,002 字符处触发 `stopReason: "length"`；局部 JSON 解析器闭合了对象，L66 写入合成 `assistant_stop_length` 错误结果，截断调用与错误结果一并送回 L67 模型重新 `yield` |
| 3 | TTSR 流中拦截重发与停后判官召回 | 流中拦截 552 次；停后召回 141 次 | 流中：`-code-inside-agc/2026-09-27T15-02-22-932Z_01a0e363-7bd4-7292-b4dd-fa21bb0d1f09.jsonl` L220–L223；停后：`-code-inside-agc/2026-11-19T13-48-56-421Z_01a1f411-4ae5-7780-92fa-97c0e98c08e3.jsonl` L32–L36 | 流中案例 L220 以 `TTSR matched rule: verify-before-mechanism-claims` 中止并重生成 L223；停后案例 `glm-5.3` 在 L32 正常 `stop`，经 L33 `model_usage(purpose="ttsr", model="gpt-6-luna-decisions")` 与 L34–L35 `ttsr-injection` 拉回 L36 调用 `web_search` |
| 4 | `StreamingEditGuard` 预览失败恢复 | 全样本记录 4 次报错（其中 1 次构成树连贯恢复转移） | `-code-inside-agc/2026-09-09T15-33-13-791Z_01a086cd-41bf-74da-b4a6-25b10648841f.jsonl` L3193–L3198 | `sensenova-6.8-flash-lite` 在 L3193 报 `Streaming edit preview failed` 中止两个 `edit`，配发合成结果后 L3198 改调两个 `read` |
| 5 | 思考循环检测重定向 | 6 次 | `-code-inside-agc/2026-10-16T11-38-18-564Z_01a14481-7a44-73be-9471-7b3aa182f49d.jsonl` L357–L359 | `longcat-2.5-preview-free` 在 L357 报 `Thinking loop detected`（78 字符重复 15 次），L358 写入 `thinking-loop-redirect`，L359 完成最终回复 |
| 6 | Prewalk 规划期防早停 | 40 次 | `-code-inside-copilot-api/2026-12-15T11-42-49-479Z_01a27983-2c87-71b9-94e7-185066a8762a/tdd-history-heal.jsonl` L35–L37 | `gpt-6.1-sol` 在 L35 汇报 Step 1 后 `stop`，L36 注入 `prewalk-continue`，L37 立即继续 `read` |
| 7 | 可重试错误自动重试与备用链切换 | 同模型重试 2,793 次；备用链切换 4 次；`model_usage(purpose="stream-retry:provider-error")` 21 次 | `-code-inside-agc/2026-10-12T12-12-21-567Z_01a13007-36bf-77c7-b8bb-64ac663101d9.jsonl` L51–L57 | `deepseek-v4-flash` 在 L51 流提前关闭后于 L52 原模型重试；L55 再次断开后 L56 写入 `model_change(role="fallback", model="c8787/gpt-5.6-luna")`，L57 由备用模型续跑 |
| 8 | 已输出正文后断流续写（`stream-stall-continue`） | 46 次 | `-code-inside-agc/2026-10-11T09-46-40-347Z_01a12a5b-795b-7129-95d5-ccdde4874ba7.jsonl` L339–L340 | `claude-opus-4-8` 在 L339 已输出正文后停在 `stopDetails.type: "stream_interrupted_after_content"`，L340 保留 L339 为 `parentId` 续写并调用 `write` |
| 9 | 空停止重试（`empty-stop-retry`） | 兄弟分支空停重试 18 次；其他空文本停后续行 52 次 | `-code-inside-prompts/2026-08-09T09-26-49-268Z_019fe5d8-a8b4-7000-b3dc-374129d89bf2.jsonl` L134–L136 | `deepseek-v4-flash-free` 在 L135 产出空 `stop`，L136 作为同父节点 `901002d8` 的兄弟分支重新生成完整回答 |
| 10 | 无工具 `length` 重试、溢出压缩续行与压缩后 `auto-continue` | 无工具 `length` 7 次；溢出压缩 7 次；停后压缩续行 15 次；显式 `auto-continue` developer 消息 1 次 | 无工具 `length`：`-code-inside-agc/2026-10-13T12-31-28-534Z_01a1353f-1316-7664-968e-9211aa859fa0/TernEvidence.jsonl` L78–L80；溢出压缩：`-code-inside-agc/2026-10-30T14-31-24-492Z_01a18d38-fc4c-7716-b940-b368c96554d3.jsonl` L2745–L2748；压缩后 `auto-continue`：`-code-inside-copilot-api/2026-08-31T12-50-32-474Z_01a057df-139a-7063-9af6-85e11bc4c3c2.jsonl` L3474–L3477 | `TernEvidence.jsonl` 中 L79 纯思考耗尽 `length`，L80 挂在同一父节点 `f37536f6` 改调 `write`；`01a18d38` L2745 溢出报错后在 L2746 以 `tokensBefore: 310980` 压缩并于 L2748 重试；`01a057df` L3474 以 `tokensBefore: 232181` 压缩后由 L3475 `auto-continue` developer 消息拉回 L3477 |
| 11 | 伴随意外停止判官调用的停后续行（`unexpected-stop`） | 928 次（注：`model_usage` 仅记调用、不记判决字段） | `-code-inside-agc/2026-12-11T14-11-34-407Z_01a26571-eb87-751a-b31c-61effd3744d7.jsonl` L630–L632 | `gemini-4-neon` 在 L630 纯文字 `stop`，L631 记录 `model_usage(purpose="unexpected-stop", model="microsoft-decision-1-1")` 且中间无其他持久化触发消息，随后 L632 直接调用 `bash`；JSONL 不记录判官判决文本与内存提示，仅可观察到「调用判官后即续行」 |
| 12 | 未完成待办提醒（`todo-reminder`） | 125 次 | `-.omp/2026-06-30T13-01-52-271Z_019f189f-2b0f-7000-a0c7-0dc89de6bdd9.jsonl` L97–L100 与 L661–L665 | L661 忘勾最后 1 条 todo 被 L662 提醒后勾完收尾；L97 用户要求先暂停并列出后续步骤，L98 暂停后仍被 L99（10 条未完成 todo 提醒）拉回 L100 继续读文件 |
| 13 | 子代理空转 / 未回收后台作业 `yield` 守卫 | 纯文本空转 124 次；未回收作业 `yield` 2 次 | 空转：`-code-inside-agc/2026-09-18T14-47-41-235Z_01a0b4fc-cbb3-748e-8c65-0540bd1911cc/advisor-policy-wiki.jsonl` L153–L155；未回收作业：`-code-inside-agc/2026-10-13T12-31-28-534Z_01a1353f-1316-7664-968e-9211aa859fa0/FontAssets.jsonl` L116–L123 | `advisor-policy-wiki` L153 直接纯文字结束，被 L154 `Reminder 1 of 3` 拉回 L155 调 `yield`；`FontAssets` L116 提交 `yield` 时自有后台作业 `bg_30` 仍在运行，经清理回收（L120–L122）后于 L123 重新 `yield` |
| 14 | 残留后台进程提醒（`leftover-processes`） | 5 次停后触发 | `-code-inside-agc/2026-11-28T14-27-18-969Z_01a2228d-a939-743e-8c5a-99b1e4cb5cd1.jsonl` L2620–L2626 | L2620 正常收尾后，L2622 注入 developer 提醒指出残留 2 个进程（PID 12905 与 48397），L2623 调 `bash` 清理后于 L2626 结束 |
| 15 | 运行中队列与旁白转发（`steering` / 提前排队非 `steering` 用户消息 / `btw → main`） | `steering` 停后 418 次（另中断恢复中 9 次）；无 `steering` 标记且 `message.timestamp` 早于上轮响应开始的提前排队用户消息 74 次（JSONL 无专用 `followUp` 标记，时间先后支持提前排队，单凭时间戳不唯一确定队列类型）；`btw-inject` 1 次 | `steering`：`-.omp/2026-06-30T13-01-52-271Z_019f189f-2b0f-7000-a0c7-0dc89de6bdd9.jsonl` L890–L892；提前排队：`-code-inside-copilot-api/2026-11-09T14-21-57-939Z_01a1c0af-ef33-701c-85ca-89419786eee5.jsonl` L2204–L2206 与 `-code-inside-cuipengfei.github.com/2026-03-11T15-30-35-692Z_148eaeb00b3ff7a3.jsonl` L24–L25；`btw-inject`：`-code-inside-agc/2026-12-18T12-28-04-955Z_01a2891f-afdb-761e-863c-87fa76a73059.jsonl` L342–L345 | `01a1c0af` L2204 外层记录完成时间比 `message.timestamp`（响应开始时间）晚 88.65 秒，L2205 Plannotator 反馈早于 L2204 响应开始约 198 秒、早于完成写入约 287 秒；`148eaeb00b3ff7a3` L24 外层记录晚于开始 6.62 秒，L25 人工消息早于 L24 开始约 15 秒、早于完成写入约 22 秒；两例均无专用 `followUp` 字段；`01a2891f` L344 `btw-inject` 在 L343 停下后直接唤起 L345 调 `grep` |
| 16 | Advisor 停后复核召回 | 3,624 次停后拉回（另中断恢复中 4 次） | `-.omp/2026-07-24T17-03-23-694Z_019f9514-ea2e-7000-a017-acddaeb69cfa.jsonl` L39–L41 与 L51–L53 | `deepseek-v4-pro` 两次纯文字 `stop`（L39、L51），两次均被紧跟的 `customType: "advisor"`（L40、L52）拉回继续查证与修正 |
| 17 | `agent_pause` 异步唤醒源 | `irc:incoming` 117 次；`async-result` 80 次；`launch-completion` 3 次；`async-notify` 2 次 | 后台作业：`-code-inside-agc/2026-11-26T14-22-22-668Z_01a2183c-6bcc-7594-8603-961b1c853e37.jsonl` L7182–L7185；子代理结果：`-code-inside-copilot-api/2026-08-20T14-32-50-610Z_01a01f96-c8b2-7000-bc92-de1782c8665d.jsonl` L381–L383；子代理 IRC：`-code-inside-agc/2026-10-13T12-31-28-534Z_01a1353f-1316-7664-968e-9211aa859fa0/RegistryGlyphQA.jsonl` L329–L331 | `01a2183c` 后台作业 `bg_2` 约 12 秒后以 `async-result` 唤醒；`01a01f96` 由 `WebScout` 子代理结果唤醒；`RegistryGlyphQA` 在 L329 停下后被 L330 `irc:incoming` 唤醒进入 L331 `wait` |
| 18 | 外层自主模式（`/goal` 与 `autolearn-nudge`） | 显式 `goal-continuation` 40 次（另 17 次仅有 `mode_change: "goal"` 无显式续行消息，单列不混入）；`autolearn-nudge` 45 次 | `/goal`：`-code-inside-copilot-api/2026-08-31T12-50-32-474Z_01a057df-139a-7063-9af6-85e11bc4c3c2.jsonl` L5325–L5329 与 `-code-inside-agc/2026-09-19T10-38-55-740Z_01a0b93f-68fc-747b-8ad6-442457a7654d.jsonl` L2548–L2552；`autolearn`：`--mnt-d-code-prompts--/2026-07-08T12-58-33-389Z_019f41cf-022d-7000-a35d-7a99cff640c3.jsonl` L64–L69 | `01a057df` L5325 未调 `goal` 完结被 L5328 `goal-continuation` 拉回 L5329；`019f41cf` L64 收尾后被 L65 `autolearn-nudge` 拉回 L66 调用 `learn` |

补充长尾统计：在 2,629 个干净会话中还检出 **257 次**纯文字停下后无可见持久化触发消息的续行（`E0b_stop_no_visible_trigger`），以及 **94 次**其他原因 `aborted` 后恢复（`D6_aborted_other`），集中反映了仅写入内存的续行提示在 JSONL 中的不可见性。

### 2.2 写入 JSONL 且全库实证为 0 次的 3 类机制

- `pause_turn`：2,629 个干净会话中未检出 `stopDetails.type === "pause_turn"`。
- `plan-mode-reminder`：2,629 个干净会话中未检出对应提醒触发记录。
- `session-stop-continuation`：2,629 个干净会话中未检出 `customType: "session-stop-continuation"` 记录。

### 2.3 仅存内存或无专用持久化标记、日志无法单独判定次数的 7 类机制

- `precise-mode`：2,629 个干净会话中共检出 11 条 `model_usage(purpose="precise-stop")`，全部位于 `-code-inside-agc/2026-12-11T14-11-34-407Z_01a26571-eb87-751a-b31c-61effd3744d7.jsonl`（如 L883–L886、L915–L918），逐条核对均未触发续行；但续行提示本身仅写入内存，早期或未记 `model_usage` 的版本无法排除。
- `softRequiredTool` 升级：检出 2 次 `resolve-reminder` 均当轮遵从，改调旁路工具的 `assistant_stop_skipped` 为 0 次，但零工具调用违规不写专用标记。
- `checkpoint-rewind-reminder`：仅调用 `agent.appendMessage` 注入内存。
- `stalled-waiters`：仅调用 `agent.appendMessage` 注入内存。
- `HarmonyLeakInterruption`：流内截断重发，不保留被截断记录。
- `malformed-function-call-retry`：提示仅存内存，按关键字检索 `errorMessage` 未命中，不能排除其他报错措辞。
- 外层脚本与工作池循环（`/loop --until`、`/green`、`workflowz`、`autoresearch`）：缺乏统一自动重发标记（检出的 190 条 `manual-continue.md` 来自人工 `/continue`）。

### 2.4 误判撤销记录（`discarded-turn`）

- 2,629 个干净会话中共检出 65 条 `model_usage(purpose="discarded-turn")`。以 `-code-inside-agc/2026-11-19T13-48-56-421Z_01a1f411-4ae5-7780-92fa-97c0e98c08e3.jsonl` L311–L314 为例，`model_usage(purpose="discarded-turn", model="gemini-4-argon")` 记有 output 525 tokens 与空摘要 `branch_summary`。对照 `session-manager.ts:5373-5390` 源码确认其不保留被删除消息正文，撤销此前将其当作空回复案例的归类。

## 3. 1,926 段长时自主运行（`>=20` 轮、严格零人工输入、树连贯）统计

在同一 2,629 个干净历史会话中，统计连续 `>=20` 轮、期间无任何人工消息（不含普通输入、`steering` 或 `followUp`）且保持树连贯的自主运行片段：

| 维度 | 全量（1,926 段） | 主会话（1,371 段） | 子代理（555 段） |
|---|---|---|---|
| 总轮间转移次数 | 79,294 | 58,133 | 21,161 |
| 模型工具调用自推进 | 76,061（95.9%） | 55,392（95.3%） | 20,669（97.7%） |
| 非工具调用续行总次数（含未识别触发源项） | 3,233（4.1%） | 2,741（4.7%） | 492（2.3%） |
| 全程纯工具调用（0 次非工具调用续行） | 850 段（44.1%） | 460 段（33.6%） | 390 段（70.3%） |
| 至少观察到 1 次非工具调用续行 | 1,076 段（55.9%） | 911 段（66.4%） | 165 段（29.7%） |
| 观察到纯文字停下后续行 | 885 段（46.0%） | 795 段（58.0%） | 90 段（16.2%） |

全量 3,233 次非工具调用续行按日志证据分层构成：

- 有明确持久化触发记录的客户端介入：错误重试 1,245、Advisor 1,105、TTSR 流中拦截 135、断流续写 23、显式 `/goal` 续行 21、异步结果唤醒 20、待办提醒 20、TTSR 停后召回 17、IRC 唤醒 17、`autolearn` 12。
- 伴随 `unexpected-stop` 判官调用（`model_usage` 仅记调用不记判决字段）：429 次。
- 日志未识别明确持久化触发源（单列，不归作已证实客户端推动）：无可见持久化标签的停后续行 130、其他原因 `aborted` 后续行 36、仅有 `mode_change: "goal"` 无显式消息的停后续行 12。

## 4. 6 场代表长跑逐案核对与前 3 场 Advisor 介入档案

所有 6 场均已逐行核对窗口内零额外人工输入、零 `skill-prompt` 注入。

1. **案例 1：`rigor` 536 轮 / 214.4 分钟（3 小时 34 分），2026-07-26，`gpt-5.6-terra`**
   - 会话：`-code-inside-rigor/2026-07-26T16-36-25-951Z_019f9f48-f2df-7000-bf31-4ae0f6538307.jsonl` L4073–L6251（起始提示 `'continue'`）。
   - 结构：536 轮（534 次工具调用、1 次 L4647 socket 错误、末尾 1 次正常收尾）；3 次上下文压缩（L4557 `223002`、L5243 `225212`、L5963 `228589` tokens）；11 次 `async-result`、2 次 `irc:incoming`。
   - Advisor 介入：窗口内直接送达 **121 条**意见，全部出现在 `toolUse` 回合间隙，严重度分布为 **34 `blocker`、71 `concern`、16 `nit`**。典型拦截点：L4152（`blocker`，`.rigor.json` 尾逗号）、L4209（`concern`，`.gitignore` 误撤）、L4259（`blocker`，测试超时参数位置写错）、L4713（`blocker`，重复文件未替代旧文件）、L4731（`blocker`，缺失配置导致确定性失败）、L6174（`concern`，symlink 逃逸边界）、L6217（`concern`，拦住 Round 12 范围扩张）。

2. **案例 2：`copilot-api` 466 轮 / 243.2 分钟（4 小时 03 分），2026-10-07，`gpt-6-sol`**
   - 会话：`-code-inside-copilot-api/2026-10-07T12-02-35-686Z_01a1163e-7a26-7644-872f-3c3d68b7ea02.jsonl` L1859–L3582（起始提示 `'go, continue'`，实现 5 张 Auto 模型覆盖工单并跑通 1,974 项测试）。
   - 结构：466 轮（464 次工具调用、1 次 L3474 纯思考 `length` 截断、末尾 1 次正常收尾）；1 次压缩（L2857 `263422` tokens）；36 次 `async-result`。
   - Advisor 介入：窗口内共 **14 次**消息投递（合计 117 条意见）：运行中第 1984 至 3470 行共投递 **12 次单条 `blocker`**（逐条拦截缺少边界核查、使用 mock 替换真实逻辑、外部抓取风险、吞掉刷新失败、违规 `lint:all --fix`、凑测试覆盖率等红线问题）；L3475 在收尾阶段一次性放出暂存的 **104 条非阻断意见**（**51 `concern` + 53 `nit`**，单条消息 24,307 字符）；L3487 再送 1 条 `concern`。

3. **案例 3：`agc` Tern `0.9.30` 287 轮 / 119.1 分钟（1 小时 59 分），2026-11-21，`kimi-code/k3.1-pro`**
   - 会话：`-code-inside-agc/2026-11-21T06-04-34-614Z_01a1fcb4-dfb6-7381-bafb-8505b28f29d2.jsonl` L1965–L3096。
   - 结构：287 轮（286 次工具调用、0 错误、0 压缩、0 自发停顿，直至 L3096 人工按 Esc 产生 `stopReason: "aborted"` 才停）；20 次 `async-result`。
   - Advisor 介入：主会话在 2 小时窗口内收到 **0 条** Advisor 消息。同目录旁路日志 `__advisor.default.jsonl` 在同一时间窗口内实际运行 **257 轮**，工具调用含 `read` 40 次、`grep` 13 次、`glob` 6 次、`bash` 2 次、`advise` **7 次**（**3 `concern` + 4 `nit`、0 `blocker`**），全程未打断主线程。用户稍后手动 `/continue` 后，Advisor 于 L3219 发出首个 `blocker` 拦住未授权的线上服务热替换。

4. **案例 4：`buntoolbox` `/goal` 297 轮 / 102.7 分钟（1 小时 43 分），2026-08-01，`kimi-code/k3-256k`**
   - 会话：`abs-buntoolbox-45ec206caa5fdeb8e171d054364701d98a07d90c22fce9b2d5ef897f4819f72d/2026-08-01T00-31-32-901Z_019fbabb-ba25-7000-870c-fdb19c36c18b.jsonl` L4890–L6062（排查修复 OMP `17.2.2` advisor 缓存失效）。
   - 结构：297 轮（263 次工具调用、34 次 `stop`，含末尾停下等待用户及此前 **33 次想停被拉回**）；2 次压缩（L4941 `231292`、L5740 `230715` tokens）。
   - 33 次停后推回的精确构成：**19 次**显式 `/goal` 续行（`goal-mode-context` + `goal-continuation`）、**8 次**仅记录 `mode_change: "goal"` 状态更新（记录 `tokensUsed` 与 `timeUsedSeconds`）而无持久化续行消息的拉回（例如 L5070–L5072、L5861–L5863、L5966–L5968、L6056–L6058，下轮模型思考中出现 `"Continue with a tool call"` 与 `"Per unexpected-stop memory"` 表述，日志侧无持久化触发消息，不直接归入 `goal-continuation`）、**5 次** `advisor`、**1 次** `todo-reminder`。第 21 轮（L4974）首次交出本地阶段报告后被 `todo-reminder` 拉回，第 23 轮（L4981）再次想停被显式 `goal-continuation` 拉回；后期推翻早期归因并补全集成测试，但在本地全部任务耗尽、剩余外部动作等待用户批准后，仍持续被拉回轮询直至 L6065 用户输入 `"brief me , catch me up"`。

5. **案例 5：`buntoolbox` 独立代码可视化调研 37 轮 / 11.9 分钟，2026-08-09，`gpt-5.6-luna`**
   - 会话：`-code-inside-buntoolbox/2026-08-09T01-55-29-575Z_019fe43b-74a7-7000-9518-6fceb6896f14.jsonl` L40–L183（起始提示 `'go'`）。
   - 结构：37 轮（26 次工具调用、11 次 `stop`，其中交出初稿后经历 **10 次停后唤醒**）。
   - 10 次唤醒构成：5 次纯 `irc:incoming`（4 次单条 + 1 次 4 条合并）、3 次 `irc:incoming` 与 `async-result` 同批送达、2 次 `advisor`。

6. **案例 6：`agc` 会话问题汇总 17 轮 / 9.0 分钟，2026-09-12，`kimi-claw/k3-agent`**
   - 会话：`-code-inside-agc/2026-09-09T15-33-13-791Z_01a086cd-41bf-74da-b4a6-25b10648841f.jsonl` L2631–L2665。
   - 结构：17 轮、0 次工具调用、全为纯文字 `stop`，前 16 次结束后均被 `advisor` 拉回（最后于 L2666 用户发新指令）。前 14 轮持续修正遗漏与混并；L2661 与 L2663 两条 `severity="nit"`（「已满足当前回顾目标，建议停止继续修订」）在当时的 OMP 版本下仍各拉起一轮礼貌回复（L2662、L2664），引发 L2665 `concern` 批评重复空转。
