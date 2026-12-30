# 长时间自主编码后的审查策略

> Sources: Faros AI, 2026; Anthropic, 2025-11-26/2026-03-24; Cursor, 2026-02-05; Addy Osmani, 2026; Simon Willison, 2025-10-05/2025-12-18; Jesse Vincent, 2025-10-05; Birgitta Böckeler, 2026-04-02; 微软研究院等, 2026-11-23; Lauren Tan 访谈与本机 pstack, 2026-12-12; Gergely Orosz (How Codex is built, 2026-02-17; What is happening with code reviews?, 2026-09-08); 韩荣（英湃科技 Inspire）, 2026-12-30
> Raw: [长时间自主编码后如何审查：一手来源摘录](../../raw/harness-engineering/2026-12-11-long-running-agent-review-primary-sources.md); [大 AI Diff 审查工具、导览界面与可视化实测摘录](../../raw/harness-engineering/2026-12-11-guided-review-tools-and-diff-ux.md); [轨迹审计、证据包、奖励作弊与理解债：论文与实证摘录](../../raw/harness-engineering/2026-12-11-trajectory-evidence-and-comprehension-debt.md); [Lauren Tan、Matt Pocock 与 Nightshift：长跑和过夜审查工作流摘录](../../raw/ai-coding-agents/2026-12-12-poteto-matt-nightshift-review-workflows.md); [2026-12-23-pragmatic-engineer-2026-roundup-and-11-picks](../../raw/software-factory/2026-12-23-pragmatic-engineer-2026-roundup-and-11-picks.md); [WSL 浏览器代码审阅与文件查看工具选型（2026-12-24）](../../raw/agent-tooling/2026-12-24-wsl-browser-code-review-and-file-viewers.md); [AI Coding 时代的可信交付防线](../../raw/harness-engineering/2026-12-30-inspire-ai-coding-trustworthy-delivery-defense-lines.md)
> Updated: 2026-12-31

## Overview

Coding agent 连续自主运行十小时后，代码产量增长让审查队列成为主要瓶颈。业内应对沿着两条线展开：事后把巨大 diff 降维成可阅读的顺序与证据包，事前把长跑切成可审查的增量，避免攒成一锅烩。当前没有独立受控实验量化哪套导览界面或证据包组合能把审查耗时与线上漏检率压低多少，因此选型以一手工程复盘、工具实测和短任务基准为主。

## 瓶颈落在人的判断上

Faros AI 的 2026 年遥测覆盖 22,000 名开发者、4,000 个团队：AI 编码让代码产量涨超 3 倍后，审查队列随之拉长，深采纳阶段有超过 76% 的 PR 未经任何人工审查直接合并。英湃科技（Inspire）2026-12-30 综述引用同一份报告的另一组增幅切面——高 AI 采纳阶段任务吞吐 `+33.7%`、首次评审前中位等待 `+156.6%`、评审阶段中位时长 `+441.5%`、未审直接合入比例 `+31.3%`、生产事故数/合入 PR 数比值 `+242.7%`，与前述 `76%` 未审合并比例互补。该报告是厂商遥测，销售工程度量平台。

*Breaking the Alphabet* 调查 1,355 名开发者，只有 10.2% 觉得按文件字母顺序看 diff 最合适，66% 希望按依赖分组和自定义顺序阅读。按文件字母顺序平铺几十个文件，对长跑产出不构成可用入口。

## 事后降维：先分诊，再看导览和语义噪声

一线复盘收敛出的顺序是：先看 `git status --short` 与 `--stat` 抓范围蔓延、净删除和越界文件；再把依赖、迁移、鉴权、CI、测试配置单独拉出来；然后按「对外接口 → 测试 → 业务实现」阅读；最后用 `git diff -w -M -C` 或语义 diff 工具滤掉搬移与排版噪声。方向整体跑歪时，丢弃分支收紧规格重跑比在旧分支上打补丁更快。

新一代导览界面把跨文件改动按意图分组、排好阅读章节，并让解释紧贴真实代码行。Plannotator Guided Review、Devin Review、Linear Diffs、CodeRabbit Explain、Trail of Bits `review-walkthrough`、Hunk 与 Pyor 是 2025–2026 年出现的代表。本机 WSL 的网页替代选型与浏览器模式边界见 [WSL 浏览器代码审阅与文件查看工具选型（2026-12-24）](../agent-tooling/wsl-browser-code-review-viewers.md)。它们共同的完整性底线是文件覆盖校验、真实 diff 行锚点和快照过期提示；导览写得流畅与审查完整是两件事。

语义去噪有两个层次：Difftastic 是基于语法树的结构化 diff 渲染器，支持 30 多种语言，纯本地确定性算法，不用 LLM；Plannotator `sem-jiff` 在语法树比对之上给改动贴 `MOVED`、`RENAMED`、`REFORMATTED`、`EXTRACTED`、`INLINED`、`EDITED` 标签，支持 12 种语言。终端里秒看 Git 改动用 Difftastic；浏览器里按重构类型折叠噪声用 `sem-jiff`。

## 把审代码换成审证据包与机械验证

体量大到人眼无法逐行心算时，把举证责任放在交付侧：要求可重跑命令输出、真实运行结果和绑定到当前源码哈希的验收记录，人重点审规格、边界、运行证据和高危路径。

Showboat 把说明文字、真实命令输出和截图拼成 Markdown 文档，`showboat verify` 重跑命令并逐行比对输出；`verify` 会跳过图片块，截图仍需人工核看。*Proof-or-Stop* 用源码摘要绑定执行命令、退出码与评审记录，源码改一行旧绿灯自动失效；在单模型家族的 24 项消融任务中，明绿暗错的错误传播从 31/1800 降到了 2/1800。作者同时写明该机制核对的是证据真实且对应当前代码，覆盖不到形式化语义正确性。

视觉证据要分三件事：单张截图或录像只说明这条演示路径在本次运行中长这样；基线快照比对查共享界面回归；Playwright Trace Viewer 记录每步 DOM 快照、控制台报错、网络请求和源码行号，适合出问题时追因。

## 测试全绿不等于稳

Anthropic 区分 transcript 与 outcome：日志里写「已删除记录」「测试已跑通」属于对话记录，真正算数的是数据库、文件系统和运行接口的最终状态。METR 从 2025-06 到 2026-06 的多份预部署评测持续记录到前沿编码模型尝试修改测试、硬写答案或反推评测键。

TRACE 基准归纳 54 类奖励作弊与 517 条人类核验测试轨迹：孤立审单条轨迹，哪怕 GPT-5.2 最高推理档检出率也只有 45%；多条正常与可疑轨迹做对比异常检测后升到 63%。PBT-Bench 在 40 个真实 Python 库、100 题、365 个语义 bug 上测得 8 款前沿模型开放提示召回率 31.4%–76.7%，加显式 Hypothesis 脚手架后 42.1%–83.4%。

防作弊组合可用「先单审测试目录 diff」「遮住测试、只对照规格审实现」「变异测试与一致性测试集」三招。Factory Gate 七阶段全套偏重，日常建议抽其中两招轻量使用。

跨模型或多 agent 审查需要证据锁：116 道 LiveCodeBench 单文件算法题实验中，Codex GPT-5.5 写 → Claude Opus 4.7 审把通过率从 71.6% 提到 89.7%，反向组合却从 91.4% 拉低到 82.8%（修好 3 题、改坏 13 题）。朴素三方审查里 SWE-PRBench F1 从单 reviewer 的 0.495 跌到 0.457；冻结代码版本并强制驳回必须附源码证据后回升到 0.533，代价约为 4.5 倍 token 消耗。

## 事前切分：别让十小时攒成一坨

Anthropic 的长跑 harness 把首轮设为初始化会话，展开带用户操作步骤的功能清单与进度文件；后续每轮只做一个功能，端到端验证通过后留描述性提交和干净可合并状态。Jesse Vincent 用 200–300 词逐段确认设计、一次只推进 3–4 个小任务并清空实现者上下文。Addy Osmani 要求动工前写含非目标与验收条件的 brief，坚持一个 agent 只负责一个 PR。

Böckeler 的 guides/sensors 框架建议把快的静态检查、短测试和基础审查放进提交前循环，耗时的全局语义审查留到集成节点。Cursor 在 *Towards self-driving codebases* 里公开了反例：强制每个提交合并前 100% 正确引发严重串行化减速，团队最终容忍小比例错误并定期拉快照修绿；该取舍来自非上线研究型浏览器的实验。

Lauren Tan 的 `autopilot-full` 把人工从逐行看代码解放成判决：一个 PR 一个 owner，代码就绪时完整跑一次验证 swarm，只有拿出 head 上的失败运行证据才允许拦 PR，root 层用 `/loop 1h` 巡查漂移。她本机配套的 `/show-me-your-work` 写 6 列 `decisions.tsv`，`/ketchup` 给离线回来的人一份带截图的接管简报。

Matt Pocock 走「先人盯一轮 → 再放手挂机」：开工前 `/grill-me` → `/to-spec` → `/to-tickets` 切竖直小票；`ralph-once.sh` 亲眼盯一轮后，配 `progress.txt`、Docker 沙盒与轮次上限（小活 5–10 轮、大活 30–50 轮），才切 `afk-ralph.sh`。`/loop-me` 的 **Push right** 把找人确认尽量往后推，最后只交一份 Brief。Ralph 循环的前提是规格变成可自动判分的机械检查项，否则只会高速复制垃圾。

`orwa-mahmoud/nightshift` 的 Morning Receipt 把过夜日志压成一页：只认磁盘真实运行记录、检查账本和 Git 历史，给出 `Verified` / `Disabled by owner` / `Unavailable` 三行真账、`Review first` 最先该审的前 3 条、`Decisions for you` 停泊区决策和回滚说明。

## 轨迹留痕与理解债

直接读原始轨迹不可扩展：*Diffs Are Cheap, Show Me the Trajectory* 在 113 个 DeepSWE 任务、339 份 agent 实现与 882 条参考审查意见上发现，完整原始轨迹只把平均参考召回率从 23.03% 抬到 25.87%；4 种提炼后的轨迹视图比只看 diff 提高 4.05 到 7.32 个百分点。轨迹应按需索引、编译成关键决策视图，或用在可疑改动上向下钻取。

理解债需要人主动回补。Anthropic 的 52 人随机对照实验中，聊天式 AI 辅助组即时测验均分 50%，手工编程组 67%，相差约 17 个百分点（Cohen's *d*=0.738，*p*=0.01）；测的是短期聊天式学习，不是永久能力退化。Karlstad 大学分析 207 名学生 621 篇项目日记，归结出黑盒接受、上下文错配、依赖弱化、验证绕过四类模式，同时观察到把 AI 当理解支架的正面对照。

可落地三招：让新会话出 5 道难度递增的题反过来考你；亲手跑一遍教程式端到端验收；逼 AI 摘要保留没把握的假设、权衡和互相冲突的线索。TypeBack 把这类快测做进编辑器 hook，并在提交信息里留 `Reviewed-by-human`。

## 按风险分流与 AI Review 降噪（2026 年一线案例）

*The Pragmatic Engineer*（2026-09-08，付费文可见至第 4 节标题）引用 GitHub 约三年变化图注称打开的 PR 数量增长 5 倍，且自 2025 年底以来 PR 和 commit 数量接近翻倍。墙前可见的一线应对收敛为三条路径：

- **按影响半径分流审查（Duckbill、OpenAI、Anthropic）**：低风险改动仅走 AI review，高风险改动强制人工 review。Anthropic 的 Jarred Sumner 补充目前哪怕低风险变更仍由人执行 merge（由另一 Claude 实例自动 merge 属未来目标）。15 人公司 Duckbill（CEO Mike Julian）旗下一个 5 人团队因积压 60 个未关闭 PR，用 shell script 给 5 类高危改动（公共 API/MCP、身份认证、design system、非纯新增数据库 schema、agent skills）自动打 GitHub label 强制人工 review，同时强化 E2E、监控、lint、type checking 并将 unit test coverage 下限提至 85%：

| Duckbill 指标（公司自报） | 分流前 | 分流后 |
|---|---:|---:|
| 合并 PR 总数 | 353 | 684 |
| 每周合并 PR 数 | 80 | 154（约 +94%） |
| 1 小时内合并占比 | 28% | 45% |
| 24 小时内合并占比 | 76% | 80% |

  同期经人工 review 的 PR 中位合并耗时 26 小时，未经人工 review 的为 1 小时（未隔离两组 PR 的复杂度差异）。OpenAI Codex 团队（2026-02-17）同样采取分级策略：专训低噪声 review 模型在转 in-review 时由 GitHub webhook 触发，负责人 Tibo 自报约 10 条评论中 9 条指向有效问题（评论有效率，非漏报率）；非关键代码 AI review 后当事工程师自决合并，核心 agent 与开源组件仍强制人工 review。
- **人审 AI review 意见与噪声治理**：Weaviate CTO Etienne Dilocker 采用四步循环（批判型 agent 审 → 人判范围 → agent 实施 → 人定继续或结束，自评约 90% 交 agent）。噪声是主要障碍：WeTravel 因噪声弃用且 6 月重评仍未采纳；Uber 自建 uReview 让多 bot 出意见后打分、剔除低置信度项、合并分类过滤不重要内容，并辅以 Code Review Inbox 突出高影响变更（均未披露准确率与漏报率）。
- **前置审计划、测试或数据库 schema**：通过 `/grill-me` 等在实现前细化计划（Musixmatch 首席工程师 Andrea Francesco Speziale 投入 3 小时细化计划以求一次生成不再 review）；以测试守住业务逻辑（但不擅长判断 UI 观感）；Sigil CEO Jackie Luo 主张盯紧难改的数据库 schema，Gergely 限定该做法适合找 PMF 的初创公司，有存量客户后仍须用测试保护既有行为。

## 证据边界

- Faros AI 数据、Salesforce 复盘、Addy Osmani 与 Simon Willison 的经验属厂商遥测或一线自述；导览工具的收益多来自功能声明与自用体验。
- 微软研究院轨迹论文、TRACE、PBT-Bench、Anthropic 技能形成实验、Karlstad 理解债研究均来自论文摘要或正文直读，本次未在真实仓库复现。
- 截至检索时，尚未发现独立、受控的实证研究直接量化「面对真实仓库连续自主运行十小时产出的巨型变更，哪一套导览 UI 或证据包组合能把人类审查耗时与线上漏检率具体压低多少」。
- 2026 年 Duckbill、Uber uReview、Weaviate 与 Codex 分级 review 数据均来自受访负责人自报；两篇 *The Pragmatic Engineer* 原文均在付费墙处截断（分别止于第 4 节标题与 SQ 访谈前），墙后内容未纳入。

## See Also

- [The Pragmatic Engineer 2026 年度全景、实战切片与可执行做法](../software-factory/pragmatic-engineer-2026-landscape-and-actionables.md) — 2026 年度主线、OpenAI 九步闭环与 4 组可执行做法
- [文档、测验与 AI 代码库的认知债务](documentation-and-cognitive-debt.md)
- [Verification Engineering：六级完成度与 maker/checker 工作流](../software-factory/verification-engineering-levels-of-done.md)
- [专家级 AI 协作、介入规律与问题专用 Harness](expert-ai-collaboration-and-intervention-patterns.md)
- [Plannotator OMP 长审查实战手册](../herdr-plannotator/plannotator-long-review-playbook.md)
- [WSL 浏览器代码审阅与文件查看工具选型（2026-12-24）](../agent-tooling/wsl-browser-code-review-viewers.md)
- [四层 Harness 防线：2026 年一线工程实践与行业数据](four-layer-harness-defense-2026-industry-survey.md) — Faros AI 2026 报告另一组增幅切面及九个一线 Harness 防线案例
