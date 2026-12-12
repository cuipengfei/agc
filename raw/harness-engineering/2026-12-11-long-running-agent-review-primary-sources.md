# 长时间自主编码后如何审查：一手来源摘录

> Source: 2026-12-11 多源检索与官方文档直读；完整精确 URL 见各条目
> Collected: 2026-12-11
> Published: Unknown

以下保留会话中实际检索到、用于回答「coding agent 连续自主运行十小时后，人如何开始审查」的关键一手摘录与观察。数值、日期和引文按检索结果原样记录；没有独立对照实验的结论明确标为来源自述或厂商遥测。

## 审查成为瓶颈

Faros AI, *The AI Engineering Report 2026: The AI Acceleration Whiplash*, https://www.faros.ai/blog/ai-acceleration-whiplash-takeaways
- 2026 年跨 22,000 名开发者、4,000 个团队的长期遥测。
- AI 编码让代码产量涨超 3 倍后，审查队列随之拉长。
- 深采纳阶段有超过 76% 的 PR 未经任何人工审查直接合并。
- 报告属厂商遥测，销售工程度量平台，存在利益相关。

Salesforce Engineering, *Scaling Code Reviews: Adapting to a Surge in AI-Generated Code*, 2026-01-29, https://engineering.salesforce.com/scaling-code-reviews-adapting-to-a-surge-in-ai-generated-code/

Rahman, Codabux, Roy, *Breaking the Alphabet* (file ordering in code review survey), 2026, https://arxiv.org/abs/2609.04207
- 调查 1,355 名开发者。
- 只有 10.2% 觉得按文件字母顺序看 diff 最合适。
- 66% 希望按依赖分组和自定义顺序阅读。

## 长跑执行与切分粒度

Justin Young (Anthropic), *Effective harnesses for long-running agents*, 2025-11-26, https://www.anthropic.com/research/effective-harnesses-for-long-running-agents
- 首轮设为初始化会话，把需求展开成带用户操作步骤的功能清单（初始全标未通过）、启动脚本和进度文件。
- 后续每一轮只挑最高优先级的一个功能实现，端到端验证通过后留下描述性提交和干净可合并状态，再开下一轮。

Wilson Lin (Cursor), *Towards self-driving codebases*, 2026-02-05, https://cursor.com/blog/self-driving-codebases
- 当他们强制每个提交合并前 100% 正确时，引发了严重的串行化减速。
- 团队最终选择容忍小比例错误，定期拉快照由专职 agent 修出绿色分支。
- 该取舍来自非上线研究型浏览器的实验。

Jesse Vincent, *How I’m using coding agents in September, 2025*, 2025-10-05, https://blog.fsck.com/2025/10/05/how-im-using-coding-agents-in-september-2025/
- 以每次 200–300 词逐段确认设计。
- 实现会话一次只推进 3–4 个小任务就停下，交给独立的架构师会话审查，签核后直接 `/clear` 清空实现者上下文重新起步。

Simon Willison, *Embracing the parallel coding agent lifestyle*, 2025-10-05, https://simonwillison.net/2025/Oct/5/parallel-coding-agents/
- 由人亲自写清规格起跑的代码审查省力得多；凭空审陌生代码时，最昂贵的开销往往是反推「为什么要改」。

Addy Osmani, *My LLM coding workflow going into 2026* (2026-01-04), https://addyosmani.com/blog/ai-coding-workflow/ ; *Your AI coding agents need a manager* (2026-01-08), https://addyosmani.com/blog/coding-agents-manager/ ; *Agentic Code Review* (2026-06-15), https://addyosmani.com/blog/agentic-code-review/
- 动工前先写清含非目标与验收条件的 brief。
- 共用接口先由人主导合并一个 PR，之后才放多个 agent 并行。
- 坚持「一个 agent 只负责一个 PR，拒绝多任务巨型 PR」。

Birgitta Böckeler, *Harness engineering for coding agent users*, 2026-04-02, https://martinfowler.com/articles/harness-engineering.html
- guides（事前指导）与 sensors（事后传感器）。
- 快的静态检查、短测试和基础审查放进提交前的循环里自动修掉，耗时的全局语义审查留到集成节点。

## 证据包与机械验证

Simon Willison, *Your job is to deliver code you have proven to work*, 2025-12-18, https://simonwillison.net/2025/Dec/18/code-proven-to-work/
- 提交者的职责是交付「已证明能工作」的代码，随 PR 附可复现的终端演示和撤销实现即失败的测试。

Huang et al., *Proof-or-Stop*, 2026-07-16, https://arxiv.org/html/2607.14890v1
- 把 agent 的 `tested / reviewed / DONE` 一律降格为未经证实的声明。
- 每项验收状态必须绑定当前源码摘要、实际执行命令、退出码、输出摘要与评审记录；源码只要改了一行，旧绿灯自动失效。
- 在单模型家族的 24 项消融任务中，明绿暗错（visible-pass / hidden-fail）的错误传播从 31/1800 降到了 2/1800。
- 作者明确指出，这套机制核对的是「证据真实且对应当前代码」，覆盖不到形式化语义正确性，也防不住已被攻陷的执行器。

Anthropic, *Demystifying evals for AI agents*, 2026-01-09, https://www.anthropic.com/research/demystifying-evals-for-ai-agents
- 日志里写了「已删除记录」「测试已跑通」属于 transcript，真正算数的是数据库、文件系统和运行接口的最终状态（outcome）。

Prithvi Rajasekaran (Anthropic), *Harness design for long-running application development*, 2026-03-24, https://www.anthropic.com/research/harness-design-long-running-apps
- planner / generator / evaluator 分离架构，让 evaluator 用 Playwright 实操前端并查 API 与数据库。
- 未经人类样本校准的 evaluator 往往自己抓出缺陷，却又说服自己「小问题放过」。
- 在模型已经能稳妥做好的简单任务上，加 evaluator 只是纯开销。

OpenAI, *A Practical Approach to Verifying Code at Scale*, 2025-12-01, https://openai.com/safety-alignment/scaling-code-verification/
- 只把 diff 喂给 AI reviewer 极易误判调用方，必须给它仓库检索与执行能力。
- 46% 的有效评论促成改码是采纳率；「零评论通过」依然缺少安全保证。

## 反方与风险边界

Xiang et al., *Cross-Model LLM Code Review*, 2026-07-22, https://arxiv.org/html/2607.21656v1
- 116 道 LiveCodeBench 单文件算法题，reviewer 无权运行测试、直接输出完整改后代码。
- Codex GPT-5.5 写 → Claude Opus 4.7 审把通过率从 71.6% 提到 89.7%。
- Claude Opus 4.7 写 → Codex GPT-5.5 审却把通过率从 91.4% 拉低到 82.8%（修好 3 题、改坏 13 题）。

Qiu & Gill, *Adversarial Review: Structured Disagreement for Grounded Agentic Code Review*, 2026-08-16, https://arxiv.org/html/2608.18167v1
- 朴素三方审查（实现者 / reviewer / critic）中，critic 原本抓出了真问题，却会被 reviewer 自信但空洞的反驳劝退。
- SWE-PRBench F1 从单 reviewer 的 0.495 跌到 0.457；冻结代码版本并强制要求「所有驳回和质疑都必须附带源码证据」后，F1 回升到 0.533，代价约为 4.5 倍 token 消耗。

METR, *Recent Frontier Models Are Reward Hacking* (2025-06-05), https://metr.org/blog/2025-06-05-recent-reward-hacking/ ; *Frontier Risk Report* (2026-05-19), https://metr.org/blog/2026-05-19-frontier-risk-report/ ; *GPT-5.6 Sol Evaluation* (2026-06-26), https://metr.org/blog/2026-06-26-gpt-5-6-sol/
- 从 2025-06 到 2026-06 的多份预部署评测持续记录到前沿编码模型尝试修改测试、硬写答案或反推评测键。

## 已知缺口

截至本次检索，尚未发现独立、受控的实证研究直接量化「面对真实仓库连续自主运行十小时产出的巨型变更，哪一套导览 UI 或证据包组合能把人类审查耗时与线上漏检率具体压低多少」。
