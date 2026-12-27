# OMP Prewalk：规划后切换模型

> Sources: oh-my-pi 源码与官方文档，2026-08-24；GitHub、Hacker News、X、Reddit、掘金、V2EX、B站及中文博客公开资料，2026-08-24；Can Bölük (Stencil.so)，2026-07-13；本机源码 `@oh-my-pi/pi-coding-agent` v18.4.2 xdev 挂载与 approval 取证，2026-09-29；oh-my-pi 官方 docs/prewalk.md，2026-10-10; 本机 OMP 19.1.1 工具命令变更记录, 2026-11-23; 本机 OMP 19.8.14 源码与 cfg:// 取证, 2026-12-27
> Raw: [OMP Prewalk 机制调研](../../raw/omp-prewalk/2026-08-24-omp-prewalk-mechanism-investigation.md); [OMP Prewalk 社区反响调研](../../raw/omp-prewalk/2026-08-24-omp-prewalk-community-reception.md); [Stencil.so Prewalk 实验](../../raw/stencil/2026-08-30-prewalk.md); [xdev 挂载对 Prewalk 的影响与 False Positive 分析](../../raw/omp-prewalk/2026-09-29-xdev-mounting-prewalk-false-positive.md); [Prewalk /prewalk off、/prewalk restart 与 todo gate 机制官方摘录](../../raw/omp-prewalk/2026-10-10-prewalk-off-restart-todo-gate.md); [OMP 19.1.1–19.0.1 配置项增量](../../raw/omp-config/2026-11-23-omp-19-1-release-config-inventory.md); [Vibe fast/good 解耦、sonic 覆盖边界与 good prewalk 继承（OMP 19.8.14）](../../raw/omp-modes/2026-12-27-vibe-fast-sonic-override-and-good-prewalk.md)
> Updated: 2026-12-27

## Overview

Prewalk 是 oh-my-pi 的一次性模型交接功能：当前模型先规划，todo 规划开始落地后，第一次文件修改操作返回，在下一次模型请求前切换到便宜模型。它适合规划重、后续执行相对机械的任务，不保证便宜模型完成剩余项目，也不会自动切回当前模型。现有社区证据显示，少量重度用户认可这个思路，但尚未形成广泛采用或总体满意率证据。

## 用户看到的行为

开启 prewalk 后，OMP 会让当前模型先形成 todo 计划。当前模型执行第一次 edit/write 文件修改操作并返回后，切换在包含该操作的 assistant 消息及其工具批次结束时执行；同一消息中已经生成的其他工具调用仍由当前模型执行，下一次模型请求起才使用便宜模型。

触发条件只要求修改操作返回，不检查 `isError`。因此，失败的 edit/write 也会触发切换；失败后的实际影响没有实测，切换后出现的 checklist 只是给模型的验证提示，不构成正确性保证。

todo gate 机制：`todo` 工具激活时，任何成功的 `todo` 调用（含只读 `view` 操作）打开 handoff gate；无 `todo` 工具时 gate 本来就敞开。与 todo gate 不同，edit/write 触发不要求结果成功。

切换只发生一次。这里的“一次”是指 prewalk 自动切换机制：它切换后不再自动切回，也不会按剩余 todo 项逐项重新选择模型。用户仍可用 `/model` 手动切换；其他自动机制也可能改变模型。切换是当前会话级行为，不把模型选择写回配置；但 usage 统计仍可写入 settings storage。

如果任务始终是研究或问答，没有文件修改操作返回，触发条件不会满足，待处理状态会继续存在。

## 启用与目标模型

可用路径包括：

```text
omp --prewalk
omp --prewalk-into gpt-5.4-mini
omp --no-prewalk
```

也可在配置中启用 `prewalk.enabled: true`，或在会话中执行 `/prewalk`。`/prewalk` 固定使用 `@smol` 目标，已 armed 时保留现有 target 不变。会话中还有 `/prewalk off` 与 `/prewalk restart` 两个子命令：`/prewalk off` 取消 pending 的 handoff 并清除 planning steering，不改 active model、已保存配置或已交付的 continuation history，已 off 或 handoff 之后运行也安全、不会切回 planning model，取消仅对当前会话生效（`/new` 在配置启用时会重新 armed）；`/prewalk restart` 在 handoff 之后立即将会话回切到当前 `@default` 角色并重新武装指向 `@smol` 的 handoff，两个角色在命令运行时解析、循环不依赖具体模型名，也不改动任一角色的持久化配置，若已 armed 且现有 target 与当前 `@smol` 解析不同，restart 在改变 active model 之前被拒绝。恢复已有会话时，配置启用不会自动重新建立 prewalk 状态。

目标解析失败或目标没有可用凭证时，OMP 发出 warning 并跳过，不阻止会话继续。未发现 prewalk 专属环境变量；`PI_SMOL_MODEL` 可以间接改变默认目标。

## 子代理

子代理可以单独配置 prewalk。优先级从高到低是：settings 中的 `task.agentPrewalk`，agent frontmatter 中的 `prewalk`，以及 bundled generic task 的 `task.prewalk` fallback。目标不可解析、没有可用凭证或同模型 no-op 时，子代理只收到 warning，不因此阻止启动。security-reviewer 被强制关闭 prewalk。

plan-mode 子代理会清除 agent frontmatter 的 prewalk 设置；源码没有专门证据证明 bundled task 的 fallback 也一定被清除，因此这部分仍是待验证推断。plan-yolo 与 prewalk 使用独立状态逻辑，源码未显示二者之间有互斥或排序保护。

在 OMP `19.8.14` 中，子代理还支持 `task.agentPrewalkAuto` 自动判定路径（`task/executor.ts:6058-6105`）：当无条件 `task.agentPrewalk` 未命中且满足 `canPrewalk && !restrictToolNames` 时，读取 `task.agentPrewalkAuto[agent.name]`，先通过 `prewalkWouldBeNoop` 排除模型与有效 `thinkingLevel` 均相同的空操作（仅降 effort 仍武装），再由 `judgeSubagentAutoPrewalk` 决定是否武装。对持久子代理（含 Vibe worker，首轮 `vibe/runtime.ts:1413, 1474-1487` 启用 `keepAlive: true` 且未设 `restrictToolNames: true`），后续唤醒 warm revive 会读取 `reopened.getSessionLocalModelChange()?.model` 并置于 `modelPattern` 首位（`task/executor.ts:5402-5434`），使已发生的 prewalk 切换在后续 `vibe_send` 回合中延续。本机当前 `cfg://task/agentPrewalkAuto` 为 `{"builder":"@balanced","frontend":"@designer","qa":"@task","task":"@task"}`（不含 `sonic`），因此 Vibe `good`（`agent="task"`）在写文件任务被武装后可能从 `copilot-api/gpt-6.1-sol:high` 切至 `copilot-api/gpt-6.2-sol:high`。

## 边界与使用风险

- **Cursor 通道不应假定支持 prewalk。** [Issue #6075](https://github.com/can1357/oh-my-pi/issues/6075) 仍是 open 并带 wontfix label；维护者评论认为 Cursor 服务端单次请求运行完整 agent loop，使当前实现收不到触发 handoff 所需的工具结果。这是 issue 评论中的架构判断，不是正式关闭定案。
- **不能把失败编辑当成成功交付。** 失败 edit/write 也会触发切换；后续便宜模型只是继续尝试处理剩余项目，checklist 只是提示验证。
- **模型质量不会按 todo 难度自动升级。** 如果剩余项目需要更强推理，用户必须手动 `/model` 切换；prewalk 没有按项目自动回升的机制。
- **handoff 前后的 Esc 不承担模型回切。** handoff 前中断会保留当前模型和待处理状态；handoff 后中断会保留当时模型。该行为的完整交互尚未做专门运行时实验。
- **xd:// 挂载导致 false positive 切换。** `tools.xdev: true`（默认）时，可挂载的 `loadMode = "discoverable"` 工具（即不在 `XDEV_KEEP_TOP_LEVEL` 且非 read/write 传输工具者）挂载到 `xd://` 设备下，模型通过 `write xd://<device>` 分发调用。此时 `toolName` 为 `write`，进入 `PREWALK_ACTION_TOOLS` 判定；MCP 工具的 `approval` 统一为 `"write"`（`tool-bridge.ts:656`），不论语义是否只读（如 `ctx_search`、`headroom_stats`、`deep_wiki_ask_wiki_question`），全部触发切换。`bash` 命中 allow 规则时 tier 也为 `write`（`bash.ts:583,585`），同样触发。设为 `tools.xdev: false` 可消除这些 false positive——可挂载工具回到顶层，`toolName` 为各自名字，不在 `PREWALK_ACTION_TOOLS`（仅 `edit`/`write`）中，不触发切换。代价是全部工具 schema 进入每次 API 请求；prefix cache 是否能吸收增量取决于 provider 和请求前缀条件，本机未实测。`xd://resolve`、`xd://reject`、`xd://propose`、`xd://report_issue` 不依赖 `session.xdev`，关闭 `xdev` 后仍可用（`xd-protocol.ts:84-123`）。

> **Status: Outdated** (2026-11-23)
>
> v19.1.0 已用 bash tool commands 取代 xd:// 工具设备，并将 `tools.xdev` 改名为 `tools.commands`。本条的挂载链路和 `tools.xdev: false` 缓解属于旧版本，不能据此断言新 tool commands 仍有同一 false positive。

## 社区反响

当前证据支持的结论是：**概念受到小范围认可，功能尚未得到广泛口碑验证。**

正面信号主要来自少量重度用户：HN 用户称 prewalk 是 “cool new ideas”；另一位称 OMP 是 “most advanced, configurable and capable harness”；Elves 工具作者称 prewalk 是 “great idea”；Pi 扩展作者把类似方法移植到 pi-prewalk，并称获得 “huge amount of success”。这些是个例，且最后一条评价的是方法移植，不是 OMP 本体。

负面信号集中在具体问题：[#6174](https://github.com/can1357/oh-my-pi/issues/6174) 抱怨无法关闭 armed 状态和重复提示，并称其为 “terrible user experience”；[#7312](https://github.com/can1357/oh-my-pi/issues/7312) 讨论过早降级的风险；[#6659](https://github.com/can1357/oh-my-pi/issues/6659) 报告合法配置静默失效。社区成员为相关问题提交修复 PR，证明有人实际关注，但不等于总体满意率。

中文材料主要是教程和 OMP 泛介绍。掘金教程列出了 prewalk 命令，但没有作者运行记录或主观评价；B站 OMP 视频的播放和互动说明 OMP 话题有传播，不说明 prewalk 采用量或好评。未发现本次覆盖范围内中文社区对 prewalk 的多用户实测口碑。

HN 的批评还指出跨模型切换的 KV cache 冷启动、计划可审阅性和缺少代码质量比较数据。这些是方法论层面的有效保留，不是独立的 OMP prewalk 失败复现。

## 适用判断

适合：规划复杂但实现阶段主要是按计划修改、批量处理或样板化执行的任务；用户愿意接受一次性切换，并会检查便宜模型的结果。

不适合：实现过程中仍需要频繁重新设计、剩余 todo 难度差异很大、需要自动按项目切回强模型、或使用 Cursor 通道的任务。

## 历史与当前状态

Prewalk 从 v16.5.0 引入，后续经历了循环处理、只读 xd:// 排除、one-shot 生命周期、DeepSeek 兼容和文档化等修正。相关历史问题包括：[#5551](https://github.com/can1357/oh-my-pi/issues/5551) 已由 [PR #5553](https://github.com/can1357/oh-my-pi/pull/5553) 修复；只读 xd:// 行为由 [PR #7314](https://github.com/can1357/oh-my-pi/pull/7314) 修复；one-shot 生命周期由 [PR #7785](https://github.com/can1357/oh-my-pi/pull/7785) 修复；DeepSeek reasoning 问题对应 [commit 54ce9e47fc](https://github.com/can1357/oh-my-pi/commit/54ce9e47fc6e)。

## 外部实验数据

OMP 创始人 Can Bölük 在 Stencil.so 发布的自测数据（作者自测，非独立第三方评测）：

**GPT-5.6 Sol → GPT-5.6 Luna：**

| 方案 | pass | cost | duration |
|---|---|---|---|
| Luna oneshot | 77% | $0.60 | 570s |
| /prewalk | 85% | $1.04 | 300s |
| Sol oneshot | 88% | $1.71 | 372s |

/prewalk 达到 Sol 独做 97% 的 pass rate，61% 的成本，且是最快的。

**Opus 4.8 → Gemini Flash 3.5：**

| 方案 | pass | cost | duration |
|---|---|---|---|
| Flash oneshot | 60% | $1.16 | 360s |
| /prewalk | 78% | $1.46 | 402s |
| Opus oneshot | 85% | $2.78 | 606s |

/prewalk 达到 Opus 独做的 pass rate，更低的成本，更快的速度。

**注意**：作者/OMP 维护者自测，非独立第三方评测。

## 未决问题

- plan-mode 子代理清除 frontmatter 后，bundled task fallback 是否仍可能启用 prewalk，尚未运行时验证。
- prewalk 与 plan-yolo 同时启用时的交互，尚未运行时验证。
- 失败 edit/write 后切换对实际交付质量的影响，尚未实测。
- 社区没有足够样本支持采用率、满意率或“广泛喜爱”的统计结论。
- `tools.xdev: false` 后全部可挂载工具 schema 进入每次 API 请求，对计费的实际影响取决于 provider 的 prefix cache 命中条件，本机未实测。
- 新 tool commands 对 prewalk 的影响未在本次会话单独实测。
- Vibe good（agent="task"）在写文件任务中触发 judgeSubagentAutoPrewalk 武装、切换并在后续 vibe_send 延续模型的行为，本次仅做源码核对与零工具调用冒烟，尚未做写文件多轮实测。

## See Also

- [OMP 工作模式与 Magic Keywords](../omp-modes/modes-and-magic-keywords.md) — Prewalk 在 OMP 工作模式中的定位及组合建议。
- [Harness 格式与上下文载体](../harness-engineering/harness-formats-and-context-carriers.md) — 模型切换时机的 harness 优化与编辑格式对比
- [OMP xd:// 虚拟协议全集与选择性提交 ChangeJournal](../omp-tools/xd-protocol-and-selective-commit-journal.md) — `xd://` 三类入口全集、顶层保留集合与 `tools.xdev` 挂载边界
- [OMP 19.1.1–19.0.1 配置项增量](../omp-config/release-config-changes-19-1-1-to-19-0-1.md)
