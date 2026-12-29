# Coding Agent 的短反馈闭环：逐轮 Advisor

> Sources: OMP 源码调查，2026-09-05；Pi Advisor，Unknown；Pi OMP-like Advisor，Unknown；DSH Advisor，Unknown；联网调研与 GitHub CLI 直查（Codex Guardian、Claude Code /advisor、Pi/OpenCode 插件、Hermes PR 60798）, 2026-12-20; 本机 OpenCode V2 2.6.7 与 OMO Standalone 5.1.164 / Senpi 2026.12.19-12 逐轮 Advisor 源码核对及实机验证, 2026-12-29；`tanc/opencode-advisor` 推送/拉取双模式与模型回退实测, 2026-12-29；OmO 交互会话的 Advisor 送达实测, 2026-12-29
> Raw: [OMP Advisor 源码调查](../../raw/omp-slash-commands/2026-09-05-scout-collaboration.md); [OMP CLI Advisor 选项](../../raw/ai-coding-agents/2026-09-05-cli-help-recursive-survey.md); [Pi Advisor](../../raw/ai-coding-agents/2026-09-10-pi-advisor.md); [Pi OMP-like Advisor](../../raw/ai-coding-agents/2026-09-10-pi-omplike-advisor.md); [DSH Advisor](../../raw/ai-coding-agents/2026-09-10-dsh-advisor.md); [原生一等公民逐轮 Advisor 生态调研摘录](../../raw/ai-coding-agents/2026-12-20-first-class-per-turn-advisor-survey.md); [OMO Native Kibitzer 机制与模型路由直读证据](../../raw/oh-my-openagent-omo/2026-09-27-kibitzer-dream-mechanisms.md); [OpenCode V2 2.6.7 Provider 与 Advisor 实测](../../raw/opencode/2026-12-29-opencode-v2-provider-sync-and-advisor-plugins.md); [OMO Standalone 5.1.164 与 Senpi Advisor 实测](../../raw/oh-my-openagent-omo/2026-12-29-omo-standalone-senpi-providers-and-advisor.md); [OpenCode tanc/opencode-advisor 双模式与模型回退取证](../../raw/opencode/2026-12-29-opencode-advisor-dual-mode-and-model-fallback.md); [OmO 交互会话的 Advisor 送达实测](../../raw/oh-my-openagent-omo/2026-12-29-omo-advisor-interactive-session-evidence.md); [OpenCode V2 文本模型回退边界、限流重试缺口与技能调用语法](../../raw/opencode/2026-12-29-opencode-advisor-rate-limit-fallback-gap-and-v2-skill-syntax.md)
> Updated: 2026-12-29

## 概览

短反馈闭环指：主模型完成一轮工作后，第二模型自动审查这一轮，并把 advice 回流同一 session，供主模型下一轮修正。

2026-12-20 补充区分两种落地形态：**原生一等公民**（harness 内部自带）与**社区插件移植**（外部扩展实现）。原生内置且严格同类的，截至 2026 年底基本只有 OMP Advisor 一家；其余严格同类实现都在插件层，且多数直接移植 OMP 逻辑。

## 定义

只有同时满足以下条件，才算严格同类：

1. 主 agent 每轮完成后自动触发第二模型。
2. 第二模型负责审查主 agent 的本轮工作。
3. 审查建议回到同一 session。
4. 主 agent 可以在后续一轮使用该建议继续工作。

普通 reviewer、并行 subagent、一次性 diff/PR review、CI/test-only retry 不归入本模式。

## 严格同类实现：原生与插件两层

### 原生一等公民：基本只有 OMP

OMP 的 `/advisor` 描述为第二模型逐轮审查并注入 notes。`omp --advisor` 启用 Advisor runtime，CLI 描述同样明确为被动审查每一轮并注入 notes。Advisor 的角色是旁审者，主 agent 继续负责执行。

OMP 把 `/advisor` 与第二模型逐轮旁审做成 harness 内部能力。横向评测（State of CLI Coding Agents, Mid-2026）的 Second-model oversight 一行仅 OMP 标 Yes，多数主流 CLI 标 No。另有小众 Finch 自称内置「带收敛门的多角色对抗批评循环」，属单源自述，未读源码。

### 社区插件移植（严格同类但非原生）

#### Pi `pi-advisor`

`pi-advisor` 在每个主 agent turn 后运行第二模型。Advisor 可以读取用户提示、assistant 消息、工具调用和工具结果，并使用隔离的只读工具检查项目；它可以发出 `nit`、`concern` 或 `blocker` 建议，但不能编辑文件、执行命令或改变 session 状态。

#### Pi `pi-omplike-advisor`

这是 OMP Advisor 在 Pi 公共 extension 接口上的移植版。它按每轮 transcript delta 审查主 agent，并将建议放入 pending queue，在 turn 边界或 review 完成时 flush。高严重度建议会先暂存并由下一次 review 重新确认，以降低异步建议过时的风险。

另有 `@ian-pascoe/pi-advisor`：`"turn"` 默认模式在每次非只读 turn 后审查，支持 `nit` / `concern` / `blocker` 三档，Concern 与 Blocker 可在 agent 仍运行时转向。

##### OMO Standalone（Senpi 2026.12.19-12）异步契约与零补丁落地方案

上游 `#12112` / `PR #12114` 于 2026-11-02 关闭，转至 StormCode。Senpi `2026.12.19-12` 将 `SessionManager` 的 `getBranch()`、`getEntries()`、`buildSessionContext()` 改为返回 `Promise`，导致依赖同步契约的 Pi 1.x 扩展在运行时失败：`Scott-Meyer/pi-omp-advisor@0.8.0`、`ian-pascoe/pi-advisor@0.8.9`、`hazrid93/pi-advisor@0.8.0`、`philipbrembeck/pi-advisor@0.19.1`。

`pasky/pi-omplike-advisor@1.0.2` 不调用同步 `getBranch()` / `getEntries()`；当 `PI_CODING_AGENT_DIR` 未设置时，通过 `~/.pi/agent/modes.json` 和 `~/.pi/agent/system-prompts/advisor.md` 可零补丁运行，RPC `/advisor status` 与 `omo -p` 均通过（后者 `41.70s`，rc=0）。

`sameAsPrimary` 也有路由边界：在 `omo-ai@5.1.164` 上，`resolved.model === ctx.model` 为 `false`，因为两者是不同对象引用；主模型与 Advisor 同用 `sensenova/deepseek-flash` 时仍留在该模型。但 `modes.json` 缺失或损坏、或模型缺失时，会静默回退到硬编码的 `openrouter/z-ai/glm-5.2`；若 OpenRouter auth 为 `ready`，可能产生费用。

**验证当前交互会话是否收到意见。** 插件包元数据可确认本机安装的版本。要确认意见是否送回正在使用的会话，只读检查 `PI_SESSION_FILE` 指向的 JSONL：找出 `type` 为 `custom_message`、`customType` 为 `advisory` 的记录，再核对意见是否针对主 agent 的回复。Kibitzer 的记忆提醒应单独识别。

本机安装 `pi-omplike-advisor` 1.0.2 时，交互会话收到了一条 `concern`，指出主 agent 混淆了记忆召回与逐轮旁审。原会话的记录确认这条意见已送达。本次未逐轮核验触发情况，也未读取 Advisor 的实际模型路由。

#### DSH `dsh-advisor`

`dsh-advisor` 是 DeepSeek Harness plugin。它为每个 session 使用独立 reviewer model，审查每个 stepped turn，并把 `nit`、`concern` 或 `blocker` 注入原 session。它只提供建议，不批准或拒绝主 agent 动作，也不会递归审查自己的 advice。

#### OpenCode V2 `Kayphoon/opencode-advisor`

自称「OMP-style Watchdog Advisor plugin for OpenCode V2 with read-only tools and anti-loop safety」，按每轮或每 N 轮审查增量 delta。对照 `hareeshkar/opencode-advisor` 只在被问时运行，不自动逐轮，不计入严格同类。

> **Status: Disputed**
>
> `Kayphoon/opencode-advisor`（`opencode-superadvisor@0.3.3`）绕过 OpenCode 的 provider 与 auth 系统，依据独立的 `advisor.json`（`baseURL` / `apiKey`，默认 `127.0.0.1:8084/v1`）直接使用 `fetch`，并调用子进程 `opencode api put`。

##### OpenCode V2（v2.6.7）实测对比与选型边界

- `tanc/opencode-advisor`（`0.1.0`，commit `ccd35d1`，`package.json` 标 `private: true`）：使用无状态 `ctx.generate.text`（已确认 `v2.6.7` 保留）、JSON 只读工具循环及 `WATCHDOG.yml` / `WATCHDOG.md`；测试 `163/163` 通过，通过 `github:tanc/opencode-advisor` 引用，不创建子 session（0 个）。
- `tanc/opencode-advisor` 在 `v2.6.7` 中同时提供两条通道：后台评审向会话推送 `<advisory>`，并把意见写入 `~/.cache/opencode-advisor/notes/` 下的 JSONL 文件。同一插件还注册按需调用的 `advisor` 工具。2026-12-29 本会话收到 `concern` 与 `nit` 各一条。配置模型匹配失败时，插件回退到当前目录默认模型（仅取 `providerID` 与 `id`，不带 `variant`）。调用期 429、超时或 502 不会触发回退。
- 该插件 `TRANSIENT_FAILURE` 只做同一模型的一次重试且漏掉 `tpm exhausted` / `rate limit` / `quota` 措辞，所以实际限流错误会直接报 `(one attempt; not retried: not a transient failure)`。OpenCode V2 宿主的 `ctx.generate.text` 是单模型调用，没有通用文本模型 fallback chain 可供借用；本机已把 advisor 模型改为 `copilot-api/gpt-6.1-terra`，并在 [`tanc/opencode-advisor#1`](https://github.com/tanc/opencode-advisor/issues/1) 提了 `fallbackModels` 功能请求。
- `@vocweb/opencode-advisor`（`0.2.0` / `0.3.0`）：使用带 `parentID` 的子 session，在 `v2.6.7` 中触发父 session 无限自动唤醒循环。
- `SivanCola/opencode-advisor-plugin`（`1.0.0`）：`proactive` 模式仅有文本，不提供只读工具。
- `gsottnick/opencode-advisor`（`0.2.1`）：仅按需运行，不是自动逐轮审查。

#### Claude Code 外挂 Kibitz

在后台跑 Codex 盯 Claude Code 的工具调用与 diff，往对话丢非阻断评论，不做裁决、不阻断，由 Claude 自己决定取舍。属外挂而非原生。

#### Hermes Agent PR 60798（已关闭未合并）

`feat(plugins): add advisor plugin — persistent second-model review` 想把逐轮三档 Advisor 做成官方内置插件，但 GitHub CLI 直查状态为 `CLOSED`、`mergedAt: null`（创建于 2026-07-08），不能算已有原生实现。PR 正文描述的 advisor 为无状态 reviewer，每轮后跑独立模型，`[NIT]` / `[CONCERN]` / `[BLOCKER]` 三档，concern 与 blocker 用 hold-and-reconfirm 模式。

## 共同结构

```text
主模型执行一轮
       ↓
第二模型读取本轮 transcript
       ↓
生成 review advice
       ↓
advice 回流同一 session
       ↓
主模型下一轮修正
```

共同点有四个：

- **逐轮触发**：反馈延迟短，不等到任务结束才审查。
- **独立模型**：reviewer 与 executor 分离，可以使用不同模型。
- **建议回流**：结果进入原 session，而不是只写到外部报告。
- **旁审而非接管**：Advisor 不能编辑文件、执行命令或替主 agent 做决定。

## 不纳入的相邻机制

- **Claude Code `/advisor`（Advisor Tool）**：关键时刻的按需咨询，不是每轮自动审查；且官方已标注 deprecated，2027 年 1 月起下线。
- **OpenAI Codex CLI Guardian**：`approvals_reviewer = "auto_review"` 确为原生内置双模型审查，但只审命令执行、文件改动、网络/MCP 授权与委派子代理审批等权限安全问题，出错 fail-close；不审代码逻辑、不逐轮挑错。
- **OMO Native Kibitzer**：原生常驻第二 agent loop，但 5 个只读工具、Nudge ≤200 字符、只陈述笔记事实、禁指示 agent、禁评论决策，注入块明写「仅供参考，你当前的任务不变」——是记忆召回助手，不是代码审查 Advisor。
- **Finch**：小众 harness 自称内置对抗批评收敛循环，单源未核实源码，单列不并入严格同类。
- **Amp Oracle**：卡壳时手动咨询强模型，非自动逐轮盯梢。
- **Aider Architect Mode**：两模型顺序分工（出方案 / 改代码），无逐轮复核。
- OpenHands Critic、MetaGPT 阶段级 code review、Codex / Cursor / Junie / Devin 的一次性 diff / PR / hook / 显式 review、普通 reviewer、并行 subagent 与 CI/test loop，均不满足逐轮第二模型回流的定义。

## 结论

OMP Advisor 不是唯一实现，但把逐轮第二模型审查做成原生一等公民的，截至 2026 年底仍基本只有 OMP。严格同类其余实现集中在 Pi、OpenCode、DSH 与 Claude Code 外挂层，多数直接移植 OMP 逻辑；主流 harness 更多提供一次性 review、按需咨询、审批守门、任务级 critic 或确定性测试反馈。

## See Also

- [OpenCode V2 迁移](../opencode/opencode-v2-migration.md)
- [2026 年 Coding Agent 循环与外层调度架构对照](coding-agent-loop-architectures-2026.md)
- [OMP 历史会话续行实证与长时自主运行分析](../omp-turn/session-history-continuation-and-long-runs.md)
- [OMO 独立版与插件版（Kibitzer 定位）](omo-native-vs-plugin.md)
- [OMP 内置 Slash 命令全表](../omp-slash-commands/builtin-slash-commands.md)
- [Reviewer Blind Spots](../harness-engineering/reviewer-blind-spots.md)
- [四 Agent CLI 能力面对比](cli-capability-surface.md)
