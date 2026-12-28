# GPT-6.1 Sol 与 GPT-6.2 Sol：对照评测、社区反馈与订阅变动摘录

> Source: 2026-12-28 公开资料复查；各节链接指向原始出处。
> Collected: 2026-12-28
> Published: 多来源，各节注明原文发布日期或页面更新日期。

## Cubic Bug Bench：真实 PR 相对缺陷率

[GPT-6.1 Sol vs GPT-6.2 Sol](https://www.cubic.dev/bugbench/compare/gpt-6-1-sol-vs-gpt-6-2-sol)，页面标注 Updated Dec 14, 2026（2026-12-14）。

> GPT-6.1 Sol (0.74) and GPT-6.2 Sol (0.66) are statistically tied on Bug Bench.

页面按编码工具分组的 Codex 行对两款模型均列 `0.74`，标为统计持平。页面指标说明：`1.00 = average · lower is better · = statistically tied`。

## MarginLab：同一天、同一 Codex 设置的问题修复对照

[Does GPT-6.2 Sol Actually Improve Codex?](https://marginlab.ai/blog/does-gpt-6-2-sol-improve-codex/)，2026-12-07 发布，对照于 2026-12-03 执行。

> We evaluate Codex (CLI 0.173.0, high reasoning) on the 50 SWE-Bench-Pro tasks our tracker runs every day. Each task comes from a real change in an open-source repository, and the agent’s fix is graded by hidden tests.

> We compare two configurations that are identical except for the model.

| 原表指标 | GPT-6.1 Sol | GPT-6.2 Sol |
| --- | ---: | ---: |
| Pass Rate | 29 / 50 (58.0%) | 29 / 50 (58.0%) |
| Output tokens（每任务中位数） | 7,969 | 11,050 |
| Tool calls（每任务中位数） | 16.5 | 26 |
| Runtime（每任务中位数） | 5.7 min | 6.6 min |

## CodeRabbit：产品审查流程对照

[GPT-6.2 Sol and Astra review: should you switch?](https://www.coderabbit.ai/blog/gpt-6-2-sol-and-astra-review#heading-sol-62-versus-sol-61)，2026-11-19 发布。

> We tested Sol on 81 known issues across 42 pull requests. The table brings together coverage, comment volume, recorded cost, and review time. The Sol 6.1 baseline also uses other models in the pipeline. The low- and high-reasoning runs replaced different models in different parts of that pipeline, so they don’t isolate the effect of reasoning level.

| 原表指标 | Sol 6.1, high reasoning | Sol 6.2, high reasoning |
| --- | ---: | ---: |
| Known issues caught, full 81-issue set | 58 of 81 (71.6%) | 60 of 81 (74.1%) |
| Regular actionable comments | 187 | 290 |
| Benchmark precision | 35.3% | 25.9% |
| Mean recorded cost per review | $0.772 | $1.146 |

> Sol 6.2 at high reasoning caught two more known issues across the full set. Each configuration ran once, and the gain includes changes outside the part where we replaced Sol, so it does not establish a reliable model-only improvement.

## r/codex：任务边界影响用户评价

[早期讨论：Why do people hate 6.2 sol so much?](https://www.reddit.com/r/codex/comments/1yarkcf/why_do_people_hate_62_sol_so_much/) 用户回帖摘录（同帖，非独立调查）：

> However a well structured set of instructions or clearly scoped task it will one shot no problem.

> But fit example I'm building a VFX pipeline with a lot of trial and error and iteration and 6.2 is horrible for more open ended experimentation compared to Astra 6 and Sol 6.1.

[后续讨论：Sol 6.2 与 Astra 6.3 的使用反馈](https://www.reddit.com/r/codex/comments/1yqvtv8/anthropics_benchmarks_show_gpt62_sol_beating/)，回帖在采集页显示为 6d ago；以下分别是两位用户的原话，比较对象是 Astra，非 GPT-6.1 Sol。

> I’m finding that there’s no point in using Astra for anything but review and implementation of tasks that SOL demonstrably can’t do. If it’s a task that SOL can do, then Astra won’t do any better.

> I will say that 6.3 is good. 6.2 high is such a nice sweet spot, in my opinion, though.

## Codex issue：GPT-6.2 Sol 未调用工具即结束回合

[openai/codex#62195](https://github.com/openai/codex/issues/62195)，2026-11-18 开帖。原作者在 Codex/Work 中与 GPT-6.1 Sol 比较：

> With GPT-6.1 SOL, this workflow felt more capable and required less supervision. GPT-6.2 SOL has made it considerably more laborious.

[openai/codex#65207](https://github.com/openai/codex/issues/65207)，2026-12-02 开帖，2026-12-19 有新增复现。原帖描述 Responses API 的 `medium` 档有回合使用 `0` 推理 token，也没有发出工具调用。后续用户在 Linux 的 Codex CLI 0.178.0 上报告：

> The affected sessions return a final response acknowledging that the requested files and diff were not inspected, then terminate normally with zero reasoning tokens and zero tool calls.

| Effort | Successful audits | Premature termination |
| --- | ---: | ---: |
| Medium | 0/5 | 5/5 |
| High | 1/5 | 4/5 |

[openai/codex#70784](https://github.com/openai/codex/issues/70784)，2026-12-26 开帖。另一位用户在 macOS 的 Codex CLI 0.179.0 上报告同一会话从 GPT-6.2 Sol 切到 GPT-6.3 Astra 后恢复工具调用，切回后再次停在纯文本回复；追评称 GPT-6.1 Terra 也恢复。这条报告未拿 GPT-6.1 Sol 做切换对照。

## 订阅额度：官方说明与账户读数是两种证据

[OpenAI Support 在官方论坛的说明](https://community.openai.com/t/feedback-on-december-2026-update-shared-usage-pool-rapid-credit-depletion/1447526/3)，2026-12-25：

> With shared usage, higher reasoning, Voice, and Codex draw from the same allowance. Instant text replies remain unlimited, subject to abuse safeguards.

[openai/codex#70375](https://github.com/openai/codex/issues/70375)，2026-12-23 开帖。原作者比较同一 ChatGPT Plus / GPT-6.2 Sol High 会话中，首个请求缓存命中为零的两组回合。`4.15×` 是按估算 Standard credits 归一化的回合内额度读数变化之比；原表每 10 个估算 credits 的五小时读数变化为 `1.18` 与 `4.89` 个百分点，两组各 10 个回合。原作者在 2026-12-27 追评写道：

> The 4.15× figure above describes **movement between local readings**. It should not be read as a verified change in the price of a prompt.

> The first reading may already include work. The previous one can be hours old and include activity outside these logs. […] Neither method establishes the true debit. Can the team compare the server charge and posting time for the first request after a break?

2026-12-28 的 Windows 追评覆盖 GPT-6.2 Sol 和 GPT-6.3 Astra，两款模型的样本合计观察到五小时已用读数增加 `+5 to +12 percentage points`。原表中 GPT-6.2 Sol 行为 `+7 pp` 和 `+9 pp`，该会话与另一会话有重叠。追评注明：

> Meter snapshots are account-wide (`rate_limits` updates on the next response).

## OpenAI Model Release Notes：GPT-5.6 Sol 退役范围

[Model Release Notes](https://help.openai.com/en/articles/9624314-model-release-notes)，2026-12-23 条目：

> We’ve retired GPT-5.6 Sol in Chat and GPT-5.6 Sol and Terra in Work for eligible paid users. If you’re signed in with ChatGPT and have access to a supported replacement, Codex switches models when you send your next message in an affected thread.

> GPT-5.6 Luna remains available in Work and Codex. Daybreak Blue users and workspaces keep their existing access to GPT-5.6 Sol and GPT-5.6 Terra. Workspaces with UAE inference residency keep GPT-5.6 Terra for now. This change doesn’t affect the OpenAI API.
