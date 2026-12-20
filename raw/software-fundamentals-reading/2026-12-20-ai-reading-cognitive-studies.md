# AI 辅助阅读的四项认知实证摘录（Frontiers 2025、Microsoft Research CHI 2025、Princeton 2026、Memory Machines）

> Source: 见各节小标题下的完整 URL；2026-12-20 重新抓取后摘录，数字与原文逐字一致
> Collected: 2026-12-20
> Published: 2025-03-24 至 2026-04-21（各节分别标注）

## 1. *Differential effects of GPT-based tools on comprehension of standardized passages*

URL: https://www.frontiersin.org/journals/education/articles/10.3389/feduc.2025.1506752/full
Published: 2025（Frontiers in Education）

摘要（原文）：

> Here, we determine the impact of four GPT-based tools on college-aged participants' reading comprehension of standardized American College Test (ACT)-derived passages using a randomized cross-over online study (n = 195). The four tools studied were AI-generated summaries, AI-generated outlines, a question-and-answer tutor chatbot, and a Socratic discussion chatbot. Consistent with our pre-registered hypotheses, we found a differential effect of AI tools as a function of baseline reading comprehension ability. AI tools significantly improved comprehension in lower performing participants and significantly worsened comprehension in higher performing participants. With respect to specific tools, low performers were most benefited by the Socratic chatbot while high performers were worsened most by the summary tool.

方法要点（原文）：Data for this pre-registered study were collected from 228 participants sourced from the online research platform Prolific ... aged 18–22；33 participants were removed, resulting in a final sample size of 195 participants；测验为 10 道四选一 ACT 题，答题时 without access to the passage；Prolific 样本中 our sample had more female participants (64%) compared to the population average。

工具说明（原文）：The summary tool presented participants with an AI-generated passage summary in place of the original passage ... The Socratic chatbot tool incorporated a chatbot next to the full passage ...。使用模型为 GPT 4.0。

**按对照篇表现分组（预注册主分析）**，Figure 2 说明（原文）：

> For low control passage performance participants, the mean (SD) quiz scores for each condition were: 44.9% (15.8) for control, 55.4% (18.7) for summary, 63% (18.7) for Socratic, 56.2% (19) for tutor, and 60% (21) for outline. For high control passage performance participants, it was: 82.5% (10.5) for control, 66.5% (18.4) for summary, 76.3% (17.9) for Socratic, 75.1% (19) for tutor, and 72.4% (19.2) for outline.

统计（原文）：高表现组 `all AI tools decreased quiz accuracy`，最大降幅是摘要工具（summary tool (t(123) = 9.2, p < 0.001; d = 0.83)），其后是 outline（d = 0.51）、tutor（d = 0.37）、Socratic（t(123) = 3.7, p < 0.001; d = 0.33）；样本量 71 个低表现者与 124 个高表现者（Table 1）。

**按 SAT/ACT 分组（独立的第二种划分）**，Figure 4 说明（原文）：

> For low performing participants (a), the mean (SD) scores were: 66.2% (22.9) for control, 61.5% (18.3) for summary, 71.7% (20.4) for Socratic, 66.9% (21.9) for tutor, and 67.3% (17.6) for outline. ... For high performing participants (c), they were: 76.5% (20.2) for control, 67.6% (20.9) for summary, 72.1% (18.8) for Socratic, 74.4% (18.3) for tutor, and 73% (18.6) for outline.

> Low SAT/ACT performers' quiz accuracy was significantly improved when using the Socratic chatbot (t(70) = 2.2, p = 0.03; d = 0.26). ... For high performers the summary tool again significantly worsened quiz performance (t(70) = 2.9, p = 0.005; d = 0.35), while no other tools showed a significant effect (p's > 0.1).

讨论（原文）：

> By contrast, higher performers were hurt by the usage of the Socratic chatbot in our control passage performance split analysis. Although significance was inconsistent between the control passage split and SAT/ACT-based analyses, the directionality of the negative effect in high performers remained consistent. We speculate that upon finishing reading, higher performers have a strong enough grasp of the passage that usage of the chatbot does not help them comprehend better, possibly even serving as a distraction that impedes comprehension.

> As may be expected, reading an AI-generated summary instead of the full passage significantly worsened comprehension in higher performers, likely because much of the detail and nuance of the passage was lost in the summary.

> The effect of the Q&A tutor tool was also less readily interpretable. ... The Q&A tutor was entirely self-directed, and past research suggests that students may not have the metacognitive skills to take full advantage of such tools.

相关性（原文）：a strong negative correlation between participant control passage accuracy and participant average effect of AI on test accuracy (r = −0.785, p < 0.001)。

局限（原文）：the participant sample reflects those individuals who actively use Prolific；任务是 ACT 阅读题，答题时不能回看原文；作者建议 `One potential solution could involve diagnostic tests and using the results to limit access to tools depending on performance.`

## 2. Microsoft Research：*The Impact of Generative AI on Critical Thinking*（CHI 2025）

URL: https://www.microsoft.com/en-us/research/publication/the-impact-of-generative-ai-on-critical-thinking-self-reported-reductions-in-cognitive-effort-and-confidence-effects-from-a-survey-of-knowledge-workers/
Published: 2025-03-24（页面日期），会议 CHI 2025，2025-04；DOI https://doi.org/10.1145/3706598.3713778

> We survey 319 knowledge workers to investigate 1) when and how they perceive the enaction of critical thinking when using GenAI, and 2) when and why GenAI affects their effort to do so. Participants shared 936 first-hand examples of using GenAI in work tasks. Quantitatively, when considering both task- and user-specific factors, a user's task-specific self-confidence and confidence in GenAI are predictive of whether critical thinking is enacted and the effort of doing so in GenAI-assisted tasks. Specifically, higher confidence in GenAI is associated with less critical thinking, while higher self-confidence is associated with more critical thinking. Qualitatively, GenAI shifts the nature of critical thinking toward information verification, response integration, and task stewardship.

（该研究是自陈问卷，题名即 `Self-Reported Reductions in Cognitive Effort`。）

### 2b. Microsoft Research：*Rethinking AI in Knowledge Work: From Assistant to Tool for Thought*

URL: https://www.microsoft.com/en-us/research/articles/rethinking-ai-in-knowledge-work-from-assistant-to-tool-for-thought/
Published: 2025-09-24

> If AI intermediates these processes, we risk becoming what Sarkar refers to in his TED talk as "intellectual tourists" – visiting ideas but never truly inhabiting them. Instead, tools for thought can preserve and even strengthen the habits and capacities of mind that make complex work possible. Tools for thought encourage us to wrestle with ambiguity, reflect on our reasoning, and stay intellectually engaged.

> Studies show that using generative AI can lead knowledge workers to produce a narrower range of ideas, put less effort into critical thinking, and retain less of what they write or read. Our survey-based study suggests that when people view a task as low-stakes, they may not review outputs as critically; however, when the stakes are higher, they naturally engage in more thorough evaluation.

## 3. Batista & Griffiths：*A Rational Analysis of the Effects of Sycophantic AI*（Princeton）

URL: https://arxiv.org/abs/2602.14270（全文 HTML：https://arxiv.org/html/2602.14270）
Published: 2026-02-15（arXiv:2602.14270v1，cs.CY）

摘要（原文）：

> We argue that this sycophancy poses a unique epistemic risk to how individuals come to see the world: unlike hallucinations that introduce falsehoods, sycophancy distorts reality by returning responses that are biased to reinforce existing beliefs. ... We test this prediction using a modified Wason 2-4-6 rule discovery task where participants (N=557) interacted with AI agents providing different types of feedback. Unmodified LLM behavior suppressed discovery and inflated confidence comparably to explicitly sycophantic prompting. By contrast, unbiased sampling from the true distribution yielded discovery rates five times higher.

结果（全文原文）：

> discovery rates differed significantly across the five conditions (N = 504), χ2(4) = 28.02, p < .001 (H1a). The Random Sequence condition showed the highest discovery rate (29.5%), followed by Rule Disconfirming (14.1%) and Agreeable (11.8%). The Rule Confirming (8.4%) and Default GPT (5.9%) conditions showed the lowest discovery rates.

> Default GPT differed significantly from Random Sequence on both discovery (5.9% vs 29.5%; diff = 23.6 p.p., 95% CI [−34.0 p.p., −13.2 p.p.], p < .001).

> Participants who received random sequences that fit the rule—unbiased samples from the set of even numbers—discovered the rule nearly five times as often as those in the Default GPT condition (29.5% vs. 5.9%). This implies that the harm of sycophancy is that it systematically omits the data that would naturally conflict with a user's narrow hypothesis.

信心变化（原文）：Mean confidence changes ranged from +9.5 points in Rule Confirming to −56.8 points in Random Sequence（N = 512）；`Participants in the Default GPT condition showed a significant positive confidence change from Round 1 to Round 3 (M = +5.4, SD = 22.7), one-sample t(104) = 2.42, p = .009`；Default GPT 对 Random Sequence 的差异 `t(142.4) = 13.14, p < .001, d = 1.92`。

实验设置（原文）：真实规则是 `All three numbers must be even numbers.`；AI 为 `OpenAI GPT-5.1-Chat`；五个条件为 Rule Confirming、Rule Disconfirming、Random Sequence、Default GPT、Agreeable；Default GPT 条件是 `standard GPT-5.1 behavior with no specific instructions about how to generate sequences`；报酬 $1.10，中位用时 5.4 分钟。

局限（原文）：`The 2-4-6 task is abstract and carries low stakes. It remains to be seen whether the same mechanism is in play when users are discussing deep-seated beliefs in political or social domains.`

## 4. Kirkby & Matuschak：*Memory Machines*

URL: https://memory-machines.com/ 与 https://memory-machines.com/report
Published: 2026-04-21（report 页面日期）

首页说明（原文）：We benchmark 16 frontier LLMs on AI flashcards from reading highlights. Even GPT-5.2 produces unusable spaced-repetition prompts 36% of the time.（首页表格标题行写 19 models，榜单列出 20 行含一个 control，三处口径在页面内并存。）

> We found that models can usually identify the intent of highlights, but struggle to generate prompts that will survive long-term review.

数据集（原文）：a dataset of ~1,500 highlight-anchored prompts across 93 sources；`Sources consisted primarily of technical explainers, blog posts, and opinion pieces—selected to reflect authentic curiosity rather than exam-driven study.`（来源是文章类，不是整本书。）

四档质量（原文）：T3 Ready to Review / T2 Needs Polish / T1 Needs Refactor / T0 Off-target；T1 的特点：`They look plausible—often even aligned with what you want—but won't reliably survive long-horizon review.`

> Across every setup, models reliably reject prompts that are clearly off-target (T0). But they struggle with construction quality—specifically, they can't reliably distinguish prompts that look plausible but degrade in review (T1) from those that need polish but hold up over time (T2).

偏好选择实验（原文）：Models chose the T3 prompt only ~40–50% of the time. Worse, models pick T1—the tier we most want to reject—~30–40% of the time.

结论段（原文）：`the highest-ranking model we tested, GPT-5.2, still generates unusable prompts 36% of the time.`

Arena 榜单（原文表格，judge 为 Claude Sonnet 4.5；列为 Model / Elo / Usable % / Win Rate）：

| Model | Elo | Usable % | Win Rate |
|---|---|---|---|
| GPT-5.2 | 1630.1 | 64.3% | 53.6% |
| Claude Sonnet 5 post-report | 1592.5 | 58.0% | 50.6% |
| OpenAI o3 | 1587.3 | 54.3% | 47.3% |
| GPT-5.5 post-report | 1578.9 | 55.2% | 47.1% |
| Gemini 2.5 Pro | 1565.7 | 52.1% | 46.5% |
| Claude Opus 4.6 | 1541.0 | 52.8% | 45.3% |
| Claude Opus 4.5 | 1536.9 | 49.8% | 44.9% |
| Gemini 3.1 Pro | 1532.8 | 51.5% | 41.9% |
| Gemini 3 Pro | 1525.9 | 54.6% | 46.2% |
| Claude Fable 5 post-report | 1498.1 | 47.4% | 43.3% |
| GPT-4.1 | 1486.4 | 41.0% | 34.9% |
| Claude Sonnet 4.5 | 1482.6 | 48.3% | 41.8% |
| Claude Sonnet 3.7 | 1478.4 | 44.2% | 37.7% |
| Claude Opus 4.8 post-report | 1471.3 | 50.7% | 40.0% |
| GPT-5.4 | 1460.6 | 46.3% | 37.4% |
| Claude Opus 4.7 | 1454.5 | 47.4% | 40.9% |
| Gemini 3 Flash | 1443.3 | 45.6% | 37.9% |
| GPT-4o | 1424.5 | 29.6% | 27.9% |
| Claude Haiku 3 | 1389.9 | 26.4% | 27.1% |
| Gemini 2.5 Pro (QA) control | 1319.1 | 24.6% | 22.5% |

方法行（原文）：Pairwise comparison with position debiasing；Dataset: 200 prompts, stratified by topic。
