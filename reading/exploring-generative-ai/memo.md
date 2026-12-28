# Exploring Generative AI — Session Memo

## Ch 01–05: 工具链基线、中位数案例、行内辅助利弊与结对编程 (2026-12-28)

- **澄清盲区**：2023 年 Copilot 拼接上下文并非向量语义 RAG，而是基于已打开同语言文件的滑动窗口词法相似度启发式；今日 agent 改为全仓工具检索，但按相似性捞旧代码的惯性未变。
- **核心争论**：相比 2023 年小步手审，如今测试与实现多由 AI 同步生成、大改动无法逐行读；用户主张把资深经验压到「极左（事前边界与规范）+ 极右（事后验证）」两端，旧模式迁移按规模与排期量化后用 Strangler Fig 渐进替换。
- **带去下一章的未决问题**：把精力只放在极左与极右两端、跳过中间逐行阅读时，靠什么机制防止同源生成的测试与实现共享同一业务盲区？

## Ch 06–08: TDD 反馈环、抽象距离与应对助手不可靠 (2026-12-28)

- **澄清盲区**：MDD 是以元模型（形式语法 schema）+ 确定性代码生成器为核心的旧范式（含外部/图形 DSL，语言工作台如 MPS/Xtext 专做造 DSL 底座），因工具与维护成本高仅在嵌入式等稳定领域存活；`pass@1` 为单次生成直接跑通测试的概率；CSP（Content-Security-Policy）是浏览器资源白名单 HTTP 响应头；D&D 高 INT 低 WIS（番茄段子）指 LLM 读过海量文本（含公开事故复盘）却缺乏当前仓库私有上下文与现场情境判断；`touch the hot stove` 在英语中有马克·吐温热炉盖典故，德语也有近似的 *heiße Herdplatte* / *gebranntes Kind* 意象，意在吃亏练出手感而非因噎废食。
- **核心争论与查证**：外部研究支持 06 篇「单元测试反馈比小时级评审/易过时文档更快更准」的限定前提，但 06 篇把人按在每步红绿中间与用户「极左 + 极右」主张存在张力；针对 AI 测试有效性，补充了测试结果参照物／测试预言（Test Oracle）、Meta ACH 定向变异测试，以及 PBT、蜕变测试、差分测试与 Contract/Stateful PBT 工具箱（详见 `takeaways.md`）；用户确认测试与变异测试主要管行为正确性，拦不住坏模式与高耦合架构。
- **带去下一章的未决问题**：在不逐行读中间代码的前提下，极右端行为测试（含变异测试）挡不住 AI 悄悄引入并复制扩散的坏架构模式，需要怎样的自动化静态结构 `guardrail` 把架构与设计约束也搬进快速反馈环？

## Ch 09–11: 遗留仓上手、早期迁移代理与多文件编辑 (2026-12-28)

- **澄清盲区与查证**：2024-08 跨仓提问缺口指多仓微服务/插件体系下 IDE 工具仅见单仓、难以跨仓定位工单对应仓库；Ch 10 公开 Gist 实证 Birgitta 使用 `pyautogen`（非裸调 HTTP）配 `gpt-4`，未挂载 AutoGen 0.2 的可选 `TransformMessages` 截断能力，且 `modify_code` 采用脆弱行号硬切片；核实了 Function Calling（2023-06-13）、Anthropic Tool Use GA（2024-05-30）、Copilot Edits（2024-10-29）、Windsurf/Cursor Agent（2024-11）、Copilot Agent Mode（2025-02-06）、Claude Code（2025-02-24）、Codex CLI（2025-04-16）、Codex 云端（2025-05-16）、OpenCode（2025-05-14）、OMO（2025-12-04）与 OMP（2026-01-02，分叉自 pi-mono）的一手发布时间线。
- **核心争论**：SWE-Bench Pro（前沿模型从 Verified >70% 掉至 ~23%）提示万能解题器仍受限于复杂仓库与反馈质量；用户提出两大边界修正——① 环境卡点只在「真值不可达」时才成立（可达 `.m2/settings.xml` 与私仓/JAR 可由终端 agent 自查）；② 人负责圈定边界，确定性工具与验证脚手架也可让 AI 自己搭建，但业务真值（Test Oracle）与规则底线须由人把守，防止 AI 放松规则骗过检查。此外辨析了 Ch 11「先聊方案再选文件」属低抽象层的 Plan-then-Execute，而非高抽象层 Spec-Driven。
- **带去下一章的未决问题**：工具动作空间（magic/sloppy/hashline/AST/LSP）、格式 linter 与多层行为测试已能拦住语法、风格和部分行为回归，且可让 AI 协助搭建；但面对「行为测试全绿、格式合规、却悄悄破坏架构边界或复制坏模式」的改动，需要怎样的自动化静态结构 `guardrail` 与架构审查机制？

---

## 第 12–14 篇: 推理边界、代理式编码影响半径与人工引导成本 (2026-12-28)

### 盲区与背景澄清

- 第 12 篇的「模式匹配」指大模型依据统计规律预测下一词的概率拟合，不同于 Scala 或 SML 的编译期确定性语法匹配。

- 第 13 篇的「二阶后果」指改动合入主干后拖慢团队协作流的连锁代价（如拆碎启动命令、破坏热重载）；「手作编程（artisanal coding）」是同事对关掉 AI 亲手写码的戏称。

- 本仓知识库已收录第 13 篇提及的监控工具与本机复盘工具对应关系，见[大泥球审查工具目录](../../wiki/agent-tooling/ai-era-big-ball-of-mud-review-tools-catalog.md)、[CodeHealth MCP 对照](../../wiki/agent-tooling/code-health-mcp.md)与[两族技能选型](../../wiki/ai-coding-agents/pstack-vs-matt-skill-selection.md)。

### 核心争论与查证

- 2025 年初推理中途无法调用工具源于后训练未覆盖交错调用与旧版无状态 API 限制；随后 [OpenAI Responses API](https://openai.com/index/new-tools-and-features-in-the-responses-api/)（2025-04-16 `o3`）、[Claude 4 交错思考](https://www.anthropic.com/news/claude-4)（2025-05-22）与 [DeepSeek-V3.2 工具文档](https://api-docs.deepseek.com/guides/tool_calls/)（[R1-0528 公告](https://deepseek.com/news/r1-0528) 时尚不支持 thinking 中调工具）相继补齐。

- 2026 年底 SOTA 旗舰已合流为可调强度的混合推理架构，[Thinking Inertia 研究](https://arxiv.org/html/2610.11765v2) 实测关掉思考开关后开放题仍有 99.9% 保留显式推理；[多框架对照研究](https://arxiv.org/html/2610.04433v2) 显示复杂编排未稳胜极简循环，主要差距落在续跑与反馈底座。

- 长会话退化除中段遗忘外，更受失败日志累积引发的上下文污染与指令稀释影响；误诊钻死胡同偏自回归锚定（宜清上下文重开），暴力压报错偏局部奖励捷径（可用硬规则禁止改松阈值）。

- 核对第 13 篇影射的 2025-03 [Dario Amodei 发言](https://www.cfr.org/event/ceo-speaker-series-dario-amodei-anthropic)、[Redwood Research 估算](https://blog.redwoodresearch.org/p/is-90-of-code-at-anthropic-being)与 [METR 随机对照实验](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/)：头部团队 AI 辅助写码占比确已逼近 80%–90%，但全自主生产交付尚未实现，人类仍卡在审码与架构兜底环节。

- 针对第 14 篇达成共识：逐类多轮人工微调在当下已失去经济可行性，且 `ponytail` 等散文指令会随长会话衰减，须以静态规则、并发测试与核心代码分级精审替代。

### 带去下一章的问题

静态结构规则只能拦住已写成条文的已知坏模式；当代码出现尚未规则化的新型设计腐化、人类又读不过来全量 diff 时，确定性检查与低成本 AI 架构审查之间该如何划线？
