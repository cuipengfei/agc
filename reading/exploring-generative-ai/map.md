# Exploring Generative AI — Reading Map

- **Catalog ID**: `P9` / `P10`（全系列 34 篇：官方目录页 33 篇 + 第 26 篇官方后续 *Maintainability sensors for coding agents*；未整体单列主索引编号）
- **Author / Edition**: Birgitta Böckeler 等 10 位 Thoughtworks 作者（Martin Fowler 博客系列，2023-07-26 至 2026-10-13，在线抓取日 2026-12-28；单章审读阶段按中英上下对照 + Plannotator 原生提示框标记）
- **Source**: `local/reading/exploring-generative-ai/source/articles-md` (`markdown-dir`, 34 files + 93 local figures)
- **Re-split command**: `python3 .agents/skills/read-book/scripts/split_book.py local/reading/exploring-generative-ai/source/articles-md --slug exploring-generative-ai --overwrite`
- **Reader Ruler**:
  - 已熟领域：暂不预砍整章；若正文中存在复述前文、偏历史背景或偏离主线的段落，改为在阶段 1 译校时用 Plannotator 原生 Markdown Alert（`> [!WARNING]` / `> [!NOTE]`）行内标注，保留原文供读者自行快扫或跳过
  - 目标问题：AI 代码可维护性（ai code maintainability）
  - 时间预算：34 篇全部按时间顺序保留为 `A` 档，阅读时自行决定精读或快扫

## Chapter Triage

档位定义：`A` 精读/顺序审读原文 / `B` 留作备查 / `C` 跳过。状态：`todo` / `done` / `skipped`。
（以下均按用户要求暂全设为 `A` 档并按原序排列；「与 AI 代码可维护性相关度」写在理由栏，阶段 1 翻成中英对照时同步对非核心/复述段打行内提示框。）

| # | Chapter | File | 篇幅 | 核心概念清单 | 与已熟/备查重叠处 | 档位与理由 | 状态 |
|---|---|---|---|---|---|---|---|
| 01 | The toolchain（Birgitta，2023-07） | `01-the-toolchain.md` | 1.4% | 生成式 AI 编码工具分类模型、IDE 插件与聊天工具谱系 | 2023 早期工具快照 | **A** — 顺序起读；早期工具基线，可快扫看演进起点 | done |
| 02 | Median - A tale in three functions（Birgitta，2023-07） | `02-median-a-tale-in-three-functions.md` | 1.5% | Copilot 生成中位数三版缺陷、测试先行 vs 代码先行 | 早期 Copilot 实例 | **A** — 顺序起读；直观呈现 AI 产出隐蔽边界缺陷，与代码质量相关 | done |
| 03 | In-line assistance - when is it more useful?（Birgitta，2023-08） | `03-in-line-assistance-when-is-it-more-useful.md` | 1.6% | 行内补全提效条件：主流栈、小块改动、资深开发者、高容错率 | 2023 行内补全视角 | **A** — 顺序起读；界定安全区与经验前提，可快扫 | done |
| 04 | In-line assistance - how can it get in the way?（Birgitta，2023-08） | `04-in-line-assistance-how-can-it-get-in-the-way.md` | 1.2% | 坏模式放大、阻碍重构、审阅疲劳与自满 | 无 | **A** — **直击可维护性**：首次点出 AI 放大历史烂代码与审码麻木 | done |
| 05 | Coding assistants do not replace pair programming（Birgitta，2023-08） | `05-coding-assistants-do-not-replace-pair-programmin.md` | 0.8% | 结对编程知识共享与集体代码所有权 | 偏团队协作 | **A** — 顺序起读；篇幅极短，点出知识同步与可维护性关系 | done |
| 06 | TDD with GitHub Copilot（Paul Sobocinski，2023-08） | `06-tdd-with-github-copilot.md` | 1.7% | TDD 红/绿/重构三阶段与 AI 适配度、测试反馈环 | 与第 32 篇前后对照 | **A** — **相关**：提出重构阶段仍是 AI 短板，为第 32 篇埋伏笔 | done |
| 07 | How is GenAI different from other code generators?（Birgitta，2023-09） | `07-how-is-genai-different-from-other-code-generator.md` | 1.0% | 模型驱动开发（MDD）对照、非确定性生成与抽象层 | 与第 19 篇呼应 | **A** — **相关**：解释为何生成代码无法像编译产物那样直接忽略 | done |
| 08 | How to tackle unreliability of coding assistants（Birgitta，2023-11） | `08-how-to-tackle-unreliability-of-coding-assistants.md` | 2.2% | 置信度评估维度、代码寿命、时间盒与“驴子”人设 | 无 | **A** — **相关**：给出按代码生命周期区分审查投入的雏形 | done |
| 09 | Onboarding to a 'legacy' codebase with the help of AI（Birgitta，2024-08） | `09-onboarding-to-a-legacy-codebase-with-the-help-of.md` | 2.5% | 遗留代码库阅读、检索盲区、复现与补测试 | 偏代码理解实录 | **A** — 顺序起读；观察 AI 理解陌生大仓时的遗漏边界 | done |
| 10 | Building an AI agent application to migrate a tech stack（Birgitta，2024-08） | `10-building-an-ai-agent-application-to-migrate-a-te.md` | 2.4% | Autogen 迁移测试框架、确定性脚手架与工具执行 | 偏早期代理实现 | **A** — 顺序起读；看清早期代理做存量迁移的失败模式 | done |
| 11 | Expanding the solution size with multi-file editing（Birgitta，2024-11） | `11-expanding-the-solution-size-with-multi-file-edit.md` | 2.0% | 多文件编辑、提交粒度膨胀、回滚风险与审码体验 | 无 | **A** — **直击可维护性**：改动跨多文件后审查与反馈环如何恶化 | done |
| 12 | What role does LLM reasoning play for software tasks?（Birgitta，2025-02） | `12-what-role-does-llm-reasoning-play-for-software-t.md` | 2.2% | 推理模型（R1 等）、上下文前提、规划与排错适用边界 | 2025 初模型快照 | **A** — 顺序起读；区分推理步骤与工具反馈的职责边界 | done |
| 13 | The role of developer skills in agentic coding（Birgitta，2025-03） | `13-the-role-of-developer-skills-in-agentic-coding.md` | 3.1% | AI 失误三层影响半径（提交、迭代、长期可维护性）与防线 | 无 | **A** — **直击可维护性**：按长期维护半径分类 AI 典型坏味道 | done |
| 14 | Guiding an LLM for Robust Java ByteBuffer Code（Unmesh Joshi，2025-04） | `14-guiding-an-llm-for-robust-java-bytebuffer-code.md` | 2.0% | 绝对偏移、面向对象封装与人类引导重构对话 | Java 底层案例 | **A** — **相关**：实录“功能正确但设计脆弱”时人类如何掰回架构 | done |
| 15 | Building TMT Mirror Visualization with LLM（Unmesh Joshi，2025-04） | `15-building-tmt-mirror-visualization-with-llm-a-ste.md` | 1.8% | 逐步迭代画六边形阵列、陌生平台学习 | 偏教学演示案例 | **A** — 顺序起读；与可维护性弱相关，阶段 1 标注可快扫段 | done |
| 16 | Coding Assistants Threaten the Software Supply Chain（Jim Gumbley & Lilly Ryan，2025-05） | `16-coding-assistants-threaten-the-software-supply-c.md` | 1.3% | Agent 循环攻击面、MCP、规则文件投毒与权限升级 | 偏安全供应链 | **A** — 顺序起读；补充安全边界视角，篇幅短 | done |
| 17 | Building Custom Tooling with LLMs（Unmesh Joshi，2025-05） | `17-building-custom-tooling-with-llms.md` | 4.0% | PlantUML 自定义工具、代码作唯一真相源、重构洞察 | 偏工具开发实录 | **A** — 顺序起读；后半节讨论代码作真相源与人类重构洞察 | done |
| 18 | Autonomous coding agents: A Codex example（Birgitta，2025-06） | `18-autonomous-coding-agents-a-codex-example.md` | 4.6% | 后台自主代理日志、暴力文本检索、方案质量与沉没成本谬误 | 含长日志摘录 | **A** — **相关**：看清后台 agent 产出质量与“沉没成本”审码陷阱 | done |
| 19 | I still care about the code（Birgitta，2025-07） | `19-i-still-care-about-the-code.md` | 0.9% | LLM 是推断器而非编译器、值班排障视角、持续风控 | 呼应第 7 篇 | **A** — **直击可维护性**：短篇立论，回应“是否不再需要看代码” | done |
| 20 | Partner with the AI, throw away the code（Matteo Vaccari，2025-07） | `20-partner-with-the-ai-throw-away-the-code.md` | 3.0% | 采纳率指标陷阱、逆向理解、基准与测试安全网、推倒重写 | 无 | **A** — **相关**：反驳“代码留存率”，示范何时直接丢弃 AI 烂代码 | done |
| 21 | To vibe or not to vibe（Birgitta，2025-09） | `21-to-vibe-or-not-to-vibe.md` | 1.8% | 出错概率 × 影响半径 × 可检测性三维风险滑尺 | 延续第 8/19 篇 | **A** — **直击可维护性**：决定哪类改动必须严审、哪类可放手 | done |
| 22 | Anchoring AI to a reference application（Birgitta，2025-09） | `22-anchoring-ai-to-a-reference-application.md` | 1.2% | 黄金路径参照应用、代码模式漂移检测 | 无 | **A** — **直击可维护性**：用参照应用对抗跨服务模式漂移 | done |
| 23 | Understanding Spec-Driven-Development: Kiro, spec-kit, and Tessl（Birgitta，2025-10） | `23-understanding-spec-driven-development-kiro-spec-.md` | 5.8% | 规格驱动开发（SDD）、三款工具拆解与重型流程边界 | 工具界面细节较长 | **A** — **相关**：评估写规格能否保住长期可维护性，工具细节可快扫 | done |
| 24 | Assessing internal quality while coding with an agent（Erik Doernenburg，2026-01） | `24-assessing-internal-quality-while-coding-with-an-.md` | 3.0% | CCMenu 真实加功能、vibe fix vs 真正修复、内部质量退化 | 无 | **A** — **核心直击可维护性**：真实开源仓逐行拆解 AI 如何破坏内部质量 | done |
| 25 | Context Engineering for Coding Agents（Birgitta，2026-02） | `25-context-engineering-for-coding-agents.md` | 3.0% | 上下文接口、加载时机归属、极小上下文与 Rules/Skills | Claude Code 案例 | **A** — **核心相关**：第 26 篇 Harness 的上下文前置底座 | done |
| 26 | Harness engineering for coding agent users（Birgitta，2026-04） | `26-harness-engineering-for-coding-agent-users.md` | 4.6% | Guides（前馈）与 Sensors（反馈）、Computational vs Inferential、质量左移与漂移监控 | 取代 2026-02 memo | **A** — **核心必读**：全系列可维护性治理与工具分工总纲 | done |
| 27 | Humans and Agents in Software Engineering Loops（Kief Morris，2026-03） | `27-humans-and-agents-in-software-engineering-loops.md` | 2.7% | 人在环外 / 环内 / 环上、人成为审码瓶颈、代理飞轮 | 无 | **A** — **核心相关**：厘清人类在高速产码中的高杠杆位置 | done |
| 28 | Maintainability sensors for coding agents（Birgitta，2026-05） | `28-maintainability-sensors-for-coding-agents.md` | 9.9% | ESLint 自纠引导、`dependency-cruiser`、耦合数据局限、AI 模块性审查与变异测试 | 第 26 篇官方后续 | **A** — **全系列最核心**：9.9% 最长篇，逐项实测可维护性传感器 | done |
| 29 | Viability of local models for coding（Birgitta，2026-07） | `29-viability-of-local-models-for-coding.md` | 3.4% | 内存带宽、量化、工具调用与本地模型可行性因子 | 偏本地硬件选型 | **A** — 顺序起读；与可维护性弱相关，可快扫 | done |
| 30 | Experiences with local models for coding（Birgitta，2026-07） | `30-experiences-with-local-models-for-coding.md` | 3.5% | 可行性漏斗、两项编码实测与日常审码负担 | 偏本地模型实录 | **A** — 顺序起读；重点看末尾模型变弱如何推高人类审码负担 | done |
| 31 | The Economic Benefit of Refactoring（Giles Edwards-Alexander，2026-07） | `31-the-economic-benefit-of-refactoring.md` | 5.8% | 17,155 行单文件 15 步拆分实验、估算输入 token 降幅与重构引导难点 | 含长附录 prompt | **A** — **核心直击可维护性**：量化巨型文件对 AI 后续修改成本的影响 | done |
| 32 | TDD inside the agent loop - theater or actual value?（Birgitta，2026-08） | `32-tdd-inside-the-agent-loop-theater-or-actual-valu.md` | 6.5% | Agent 环内 TDD 对照实验、结果传感器 vs 过程指令、变异测试 | 呼应第 6 篇 | **A** — **核心相关**：检验过程规矩在无人环里是否依然保质量 | done |
| 33 | An Accidental Blackboard（Giles Edwards-Alexander，2026-09） | `33-an-accidental-blackboard.md` | 1.7% | 多代理共享 git 仓库黑板协作、涌现式架构协同 | 偏团队多代理实验 | **A** — 顺序起读；观察仓库产物如何支撑多代理长期协作 | done |
| 34 | Are Harnesses Worth the Cost?（Naresh Jain，2026-10） | `34-are-harnesses-worth-the-cost.md` | 5.8% | 前沿模型 vs 低成本模型的行为 Harness 对照实验、token/时间/可靠性权衡 | 呼应第 26/28 篇 | **A** — **核心反证**：给 Harness 热泼冷水，核查投入产出边界 | done |
