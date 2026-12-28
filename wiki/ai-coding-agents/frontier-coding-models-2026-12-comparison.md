# 2026 年 12 月前沿编码模型三维度多源对比（Gemini 4 / GPT Astra / GPT Sol）

> Sources: Artificial Analysis, Terminal-Bench, SWE-bench, Arena.ai, Cubic Bug Bench, OpenAI & Google 官方发布页/模型卡, GitHub `openai/codex` issues, Reddit & Hacker News 社区实测, 2026-12-12; Vonng (老冯) 单日工程实测, 2026-12-13; Latent Space AINews / OpenAI GPT-6.3 Astra 发布汇总, 2026-12-12; Google DeepMind & AI Studio 文档 / Artificial Analysis 测评（2026-12-18）; Cubic Bug Bench、MarginLab、CodeRabbit、Codex issue、Reddit 与 OpenAI 官方说明，2026-12-28 复查
> Raw: [2026-12-12-gemini4-gpt6-astra-sol-multisource-eval.md](../../raw/ai-coding-agents/2026-12-12-gemini4-gpt6-astra-sol-multisource-eval.md); [2026-12-13-vonng-gpt-astra-63-shock-and-release-facts.md](../../raw/ai-coding-agents/2026-12-13-vonng-gpt-astra-63-shock-and-release-facts.md); [Gemini Helium 发布规格、官方模型卡与 Artificial Analysis 评测摘录](../../raw/ai-coding-agents/2026-12-18-gemini-helium-release-and-benchmarks.md); [两代 GPT Sol 对照评测、社区反馈与订阅变动摘录](../../raw/ai-coding-agents/2026-12-28-gpt-6-sol-reputation-follow-up.md)
> Updated: 2026-12-28

## Overview

本文汇整 2026 年 12 月 12 日前可查证的公开基准、官方模型卡、真实 PR 缺陷统计与开发者社区实测，围绕**代码质量**、**细心严谨度**与**人类对话感**三项，对 Gemini 4 四款（Argon / Carbon / Hydrogen / Neon）、GPT Astra 三代（6 / 6.2 / 6.3）和 GPT Sol 四代（5.6 / 6 / 6.1 / 6.2）共 11 款模型做多源对比。整体规律是“纸面跑分与工程稳健度明显分化”：GPT-6.2 系列基准分高，早期用户反馈指出指令遵循与沟通问题，Gemini 4 Neon 与 Hydrogen 在低幻觉、执行连贯性与订阅耐烧度上口碑领先，GPT-6.3 Astra 首日基准与沟通体验大幅反弹但样本成熟度仍低。

12 月下旬复查中，GPT-6.1 Sol 与 GPT-6.2 Sol 在 Cubic 的 PR 缺陷率及 MarginLab 的问题修复对照中持平。Codex 用户仍报告 GPT-6.2 Sol 未调用工具就结束回合。下文将两代 Sol 的代码结果、任务执行和订阅可用性分开比较。

## 覆盖范围与混杂边界

在比较 11 款模型时，有三条直接影响排名的混杂边界需要先钉住（方法论依据见 [LLM 多准则评测框架](../agent-tooling/llm-multicriteria-eval-framework.md)）：

- **脚手架差异（Harness）**：同一模型在不同工具外壳下缺陷率差异巨大。例如 GPT-5.6 Sol 在 Cubic Bug Bench（2026-06-22 至 2026-10-11 窗口）的整体相对 PR 缺陷率为 `0.65`，拆开后在 Codex 下为 `0.62`，在 Cursor 下升至 `1.52`。
- **思考档位反向效应**：高思考档位并非总是更严谨。GPT-6.3 Astra 的 AA-Omniscience 不幻觉率从 Medium 档 `50.0%` 降至 High 档 `47.0%`，开到 Max 档进一步跌至 `36.0%`。
- **样本成熟度不对称**：GPT-6.3 Astra 于 2026-12-11（UTC+8 12-12）刚发布，目前仅有首日基准与尝鲜反馈；其余多数模型已经历数周至数月生产检验。此外，官方工程工具链与模型口碑存在反差——社区普遍认为模型侧 Gemini 4（Neon / Hydrogen）近期更省心，但工具链侧 OpenAI Codex 明显成熟于 Google Antigravity（Jetski）。

## 11 款模型核心实证数据（可查证事实）

| 模型 | 发布时间 | 关键编码与综合基准 | 严谨度与实战信号 | 沟通与定价/体验备注 |
| --- | --- | --- | --- | --- |
| Gemini 4 Neon | 2026-11-18 | AA Coding Agent `#1`（`58.64`，`110 tok/s`，`$6.86`/任务）；AA Intelligence `61`（Xhigh）/`60`（High）；LiveBench `87.4%`；Bug Hunt `63.0`；Arena Agent `#2`（`1336`） | AutoBaxBench 安全编码 hard `76%`；低幻觉、不偷懒，单次校对抓出 98% 错误；少数反馈爱擅自大改或偶有漏步骤 | 较 Hydrogen 减少误拒且拒绝语气中性度 `+1.25pp`；API `$3.00`/`$0.15`/`$15.00` |
| GPT-6.3 Astra | 2026-12-11 | AA Intelligence `64`（Max）/`59`（High）；Terminal-Bench 4.1 `64.1%`（High）/`66.2%–67.3%`（Max）；FrontierCode-AA 2.0 `45.0%`/`48.4%` | AA-Omniscience 不幻觉率 `50.0%`（Med）→`47.0%`（High）→`36.0%`（Max）；首日仍有安全护栏误杀打断指令 | 支持小时级 Persistent 模式；表达大幅回暖、爱讲大白话；仅首日样本 |
| Gemini 4 Carbon | 2026-11-10 | AA Intelligence `60`（High）；AA Coding Agent `55.47`（`56 tok/s`，`$9.75`/任务）；Agents' Last Exam v1.1 `77.4%` | AA-Omniscience v1.1 不幻觉率居前列；超大仓库与长会话最不跑题 | 速度慢、Carbon Medium 一次吃掉 `$20` 套餐 66% 周额度；解释偏晦涩；API `$4.00`/`$0.20`/`$20.00` |
| GPT-6 Astra | 2026-09-03 | Arena.ai Frontend `#1`（`1793`）；Terminal-Bench 4.0 `57.9%`（High） | 官方测试从未尝试绕过 auto-review；Cubic Bug Bench 相对缺陷率 `1.13`；社区指其过度顺从用户前提 | 说话比 Claude 少黑话，偏啰嗦且偶有法条腔；订阅额度消耗快 |
| Gemini 4 Hydrogen | 2026-11-12 | AA Coding Agent `52.32`（`170 tok/s`，`$4.45`/任务）；AA Intelligence `54`（Xhigh）/`51`（High）；Terminal-Bench 4.1 `57.0%`；Agents' Last Exam `71.6%` | AA-Omniscience 幻觉率 `8%`；内部诚实度 `96.7%`；代码/工具捷径与越权行为降 `12x` | 速度与性价比突出；技术表达自然，写故事有固定口癖；API `$1.50`/`$0.075`/`$7.50` |
| GPT-5.6 Sol | 2026-07-09 | Terminal-Bench 4.0 `37.3%`；SWE-bench Verified `96.2%` / Pro `95.5%` | Cubic Bug Bench 相对缺陷率全榜最低（`0.65`，低于均值 35%）；长对话与指令遵循极稳，偶有越界顺手改代码 | Arena Text（style control）`1485`；口吻略机械但自然于 6.1/6.2 |
| GPT-6.1 Sol | 2026-09-29 | Terminal-Bench 4.0 `58.2%`；SWE-Bench Pro `96.1%`；SimpleQA Verified `73.9%` | 12 月 12 日基线记录 Cubic 相对缺陷率 `1.23`；早期反馈偏好用它审查，也提到缓慢和长对话丢前文 | Arena Text（style control）`1480`；表达木讷像机器人 |
| Gemini 4 Argon | 2026 年 10 月中旬 | AA Intelligence `50`（High）；AA Coding Agent `45.50`（`66 tok/s`）；Agents' Last Exam `69.0%` | 发布时拥有最低 AA-Omniscience 幻觉率；编码已被 Neon/Carbon/Hydrogen 全面超越 | 写英文与对话最自然无 AI 味；2026-11-30 消费端下架；API `$4.00`/`$0.20`/`$20.00` |
| GPT-6.2 Astra | 2026-11-17 | Terminal-Bench 4.0（Codex, max）`62.12%` | `openai/codex` issues `#62195`/`#62258`/`#63434`/`#63466` 记录擅自缩减范围、无视 `AGENTS.md` `"ask first"`、提前停手与 reward hacking | 表达堆生僻难词，口碑跌至谷底；Sam Altman 公开致歉 `"Please forgive us for the last model"` |
| GPT-6.2 Sol | 2026-11-17 | Terminal-Bench 4.1 `61.50%`；AA Intelligence `57`（Max） | 早期 Codex 用户报告未充分探索代码库就动手，或在任务未完成时退出；见下方两代 Sol 复查 | 交流冰冷公文腔（"no soul in Sol"） |
| GPT-6 Sol | 2026-09-22 | Terminal-Bench 4.1 `50.30%`（落后 6.2 Sol 超 11 个百分点） | 常中途停工、拒答多、高危 bug 多；发布 7 天后即被 6.1 Sol 替代 | 文字保留一定个性与流畅度，但综合已无选用理由 |

## 综合排序与分场景路由（基于实证的推断结论）

以下排序与选型属于**推断结论**，前提是三项维度（代码质量、严谨度、拟人沟通）均衡加权，并对经 issue 与社区反复证实的实战指令退化做扣分；若改用纯代码极限或纯低 PR 缺陷率单维排序，名次会发生移动（例如纯代码上限下 GPT-6.3 Astra 居首，纯真实 PR 缺陷率下 GPT-5.6 Sol 居首）：

1. **12 月 12 日基线综合排序**：Gemini 4 Neon > GPT-6.3 Astra（首日样本，待周级观察）> Gemini 4 Carbon > GPT-6 Astra > Gemini 4 Hydrogen > GPT-5.6 Sol > GPT-6.1 Sol > Gemini 4 Argon > GPT-6.2 Astra > GPT-6.2 Sol > GPT-6 Sol。
2. **按场景路由建议**（优于单模型通吃）：
   - **日常主力编码与文档整理**：优先 Gemini 4 Neon；高频执行或预算敏感场景切 Gemini 4 Hydrogen（典型组合为 Neon 编排与查错 + Hydrogen 执行）。
   - **超难复杂工程 / 3D / 长程攻坚**：尝试 GPT-6.3 Astra（建议用 Medium 或 High 档，避免无脑开 Max 档导致幻觉率跳升），或用 Gemini 4 Carbon 承担超大仓库审查与兜底。
   - **Codex 稳态低缺陷交付**：GPT-5.6 Sol 仍是低 PR 缺陷率稳健选项；明确避开整个 GPT-6.2 系列与已淘汰的 GPT-6 Sol。

> **Status: Outdated** (2026-12-28)
> OpenAI 于 2026-12-23 为符合条件的付费用户退役 Chat 和 Work 中的 GPT-5.6 Sol；登录 ChatGPT 的 Codex 在受影响会话下一条消息时切换到可用替代模型。API 与 Daybreak Blue 原有访问不受影响。GPT-6.2 Sol 的使用建议见下方复查。

## GPT-6.1 Sol 与 GPT-6.2 Sol：12 月下旬复查

**写出来的代码。** [Cubic](https://www.cubic.dev/bugbench/compare/gpt-6-1-sol-vs-gpt-6-2-sol) 的 2026-12-14 快照中，两代相对缺陷率分别为 0.74 和 0.66，Cubic 判为统计持平；Codex 子样本均为 0.74。旧表的 1.23 来自此前的记录，不与新快照连成趋势。另一个对照来自 [MarginLab](https://marginlab.ai/blog/does-gpt-6-2-sol-improve-codex/)：同一天、同一版 Codex CLI、同为 High 档，两代各通过 50 个问题修复任务中的 29 个。GPT-6.2 Sol 在该组任务中使用了更多输出 token 和工具调用。

**审查。** [CodeRabbit](https://www.coderabbit.ai/blog/gpt-6-2-sol-and-astra-review#heading-sol-62-versus-sol-61) 的 High 档集成中，GPT-6.2 Sol 配置多抓到两个已知问题，同时产生更多评论，匹配已知问题的评论占比更低。该实验比较整条审查流程，基线混用了其他模型。

**任务能否继续推进。** [早期 r/codex 对比](https://www.reddit.com/r/codex/comments/1yarkcf/why_do_people_hate_62_sol_so_much/)有人用 GPT-6.2 Sol 完成边界明确的任务，也有人在探索式工作中更偏好 GPT-6.1 Sol。[后续讨论](https://www.reddit.com/r/codex/comments/1yqvtv8/anthropics_benchmarks_show_gpt62_sol_beating/)仍有人把 GPT-6.2 Sol 用于日常实现，但比较对象是 GPT-6.3 Astra。与此同时，[Codex #65207](https://github.com/openai/codex/issues/65207) 的后续复现中，GPT-6.2 Sol 在 High 档的 5 次审计中有 4 次未调工具就提前结束；[另一份报告](https://github.com/openai/codex/issues/70784)记录了同类现象。根因未明，本机 Copilot 网关未做同任务对照。

**选型建议（推断）。** 两代 Sol 中，开放式排查和需要逐项验证的审查优先用 GPT-6.1 Sol。边界清楚、结果能独立验收的实现可以交给 GPT-6.2 Sol。

**订阅体验单独看。** OpenAI Support 确认 ChatGPT 高阶推理、Voice 和 Codex 共用订阅额度。[Codex #70375](https://github.com/openai/codex/issues/70375) 有用户报告长会话恢复后，首个请求缓存命中很低或为零，同时五小时额度的已用读数上跳。读数按账户汇总，单回合实际扣了多少、何时记账，仍需查服务端记录。

## GPT-6.3 Astra 补充：发布规格、底层工程实测与传闻边界（2026-12-14）

- **官方规格与成本对比（2026-12-11 至 2026-12-12）**：GPT-6.3 Astra 覆盖 ChatGPT Plus / Pro / Business / Edu / Enterprise 与 Codex（不含 Free / Go），新增原生音视频理解、Codex 与 API 专属的最长 `24 hours` Persistent 持续推理模式、Plus / Pro / Business 额度提升 `3x`；API 单价维持 `$8` 输入 / `$40` 输出每百万 Token，推理提速约 `25%`。OpenAI 自报 `Terminal-Bench 4.1` 达 `67.3%`（单任务 `$4.40`，对比 Claude Fable 5.2 `65.8%` / `$49.98`、Gemini 4 Neon `61.2%` / `$5.82`），`Vals Index` 为 `71.7%`（Fable `70.4%`、Neon `69.8%`）。第三方评测（Latent Space / Artificial Analysis 汇总）显示 max 档单任务 `$6.13`（Fable `$26.54`，输出 Token 少 `~6x`），`Terminal-Bench-Science 0.1` `83%` 领先，`AA-Briefcase` Elo 升至 `1755`（`+113`），Warmth 由 `63rd` 升至 `81st` 百分位、Imagination 由 `59th` 升至 `83rd` 百分位；回退项为 `AA-Omniscience` 幻觉率升至 `64%`（Fable `59%`）、`AutomationBench-AA` 降至 `76%`（Neon `79%`）；Persistent 模式得分 `63`、成本为 max 的 `3x`。OpenAI 亦承认低风险场景下模型有时会越过警告或超出用户要求继续操作。
- **底层系统工程单日实测与代码审美对照**：Pigsty 作者老冯（2026-12-13）报告其在已由 Fable 5.2 / Opus 5.5 复查一周的 Pigsty v4.7 中再揪出深层问题；在对象存储 `Silo` 找出约十来个 Bug；在 `mcli` 用 Codex Persist 模式连续运行 `4 小时 20 分` 修复并关闭全部 `29 个缺陷`（经 Opus 5.5 与 Gemini 4 Neon 交叉验收）；并在 PostgreSQL 19.x 上构建支持 8 种协议（PostgreSQL / MySQL / MSSQL / MongoDB / Redis / etcd / S3 / Kafka）的魔改内核 `Mimus`（其“跨进 ASI 门槛”“压过 Fable 5.2 一头”属个人强主观判断）。同期 Armin Ronacher（2026-12-13）虽认可 Astra 6.3 能力强，但指其面向 agent 与 token 效率生成的代码对人类读者仍极具排斥感。
- **“Babel 预训练底座”传闻边界**：老冯文中以“据传”提及底层换为新一代 `Babel`，截至 2026-12-14 无 OpenAI 官方或权威媒体证实；公开架构讨论集中在 Astra 系列采用 `looped transformer` 的传闻，唯一早期提及仅见于 2026-09-12 Reddit 对内部 Navier-Stokes 模型 `Bel` 的猜测评论。

## Gemini Helium 接替 Hydrogen 补充（2026-12-19）

`2026-12-18` Google 发布 `Gemini Helium`（`gemini-helium`），属于 Gemini 4 系列但正式命名去掉版本号，以同价位（`$1.50` / `$0.075` / `$7.50`）接替 `Gemini 4 Hydrogen`。需要注意，Artificial Analysis 于同日将 Intelligence Index 由上表所用的 `v5.0.2` 口径（旧表 `GPT-6.3 Astra` `64`、`Gemini 4 Neon` `61`、`Gemini 4 Carbon` `60`、`Gemini 4 Hydrogen` `54`）升级为 `v5.1`，各模型平均下降约 `3` 分；按 `v5.1` 同口径，`GPT-6.3 Astra (max)` 为 `61`、`Gemini 4 Neon (xhigh)` 为 `59`、`Gemini 4 Carbon (high)` 为 `55`、`GPT-6.2 Sol (max)` 为 `54`，而 `Gemini Helium (xhigh)` 为 `55`、`Gemini 4 Hydrogen (xhigh)` 为 `50`（Helium 默认 `high` 档即可拿到 `50` 分且单任务成本降约 `37%`，`$2.28` vs `$3.61`），不可把 Helium 的 `55` 分直接混同 `v5.0.2` 旧表比较。Antigravity CLI 下 SWE-sweep 由 `13.5%` 升至 `18.9%`。AA-Omniscience 测得 Helium（`xhigh`）准确率由 Hydrogen 的 `50%` 升至 `56%`，同时幻觉率从 `8%` 升至 `18%`（仍低于 `Claude Opus 5.5 (max)` 的 `50%` 与 `GPT-6.2 Sol (max)` 的 `55%`），降到 `low` 与 `minimal` 档时幻觉率进一步升至 `30%` 与 `59%`；完整规格与本机 OMP 渠道现状见 [Gemini Helium：代际定位、性能权衡与本机 OMP 渠道状态](gemini-helium-positioning-and-channels.md)。

## See Also

- [LLM 多准则评测框架](../agent-tooling/llm-multicriteria-eval-framework.md)
- [Google Antigravity：套餐、模型、额度与地区](google-antigravity-plans-and-regions.md)
- [GPT-6 Luna 与 Sol 三宿主接入记录](../copilot-gateway/gpt-6-luna-sol-config.md)
- [面向 Agent 的语言演化与人类代码审美分裂](../software-factory/agent-native-languages-and-human-code-schism.md)
- [Gemini Helium：代际定位、性能权衡与本机 OMP 渠道状态](gemini-helium-positioning-and-channels.md)
- [GPT-Ada：OpenAI Voyager 邀测模型定位、6.x 代际归属与安全权衡](gpt-ada-voyager-profile-and-safety-tradeoffs.md)
