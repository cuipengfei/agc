# 读书类 Agent Skill 与 NotebookLM 生态对照

> Sources: skills.sh（`npx skills find` 10 组关键词，2026-12-20）；GitHub API 与各仓库 `SKILL.md`（2026-12-20）；Google Blog & Workspace Updates（2025-04-03 至 2026-06-08）；University of Pittsburgh（2026-02-17）；Zenn（kauchi）；Learn With Darin；Open Notebook Discussions #132；MarginNote 5 官方对比页；Liuhuo Stack（Heptabase 介绍，2026-09-19）
> Raw: [读书类 agent skill 生态核查记录](../../raw/agent-tooling/2026-12-20-book-reading-skills-ecosystem-audit.md); [NotebookLM 功能更新、使用批评与同类阅读产品摘录](../../raw/agent-tooling/2026-12-20-notebooklm-features-critiques-and-alternatives.md)
> Updated: 2026-12-20

## Overview

在为本仓库搭建 [read-book 精读技能](../software-fundamentals-reading/read-book-skill-design-rationale.md) 后，为核查是否重复造轮子，2026-12-20 对 `skills.sh` 生态、GitHub 读书类仓库、Google NotebookLM（本仓另文记作 Gemini Notebook）及其同类阅读工具做了横向核查。结果显示：高安装量社区读书 skill 多数走「AI 替人读并出摘要」或「给 agent 提规则」路线；同时具备切章、标尺砍页、Plannotator 原文批注闭环、仓库代码对照与双层 Git 边界的组合尚未见到现成替代品。本文只记核心定位、可吸收机制与证据边界；安装量与 GitHub stars 为 2026-12-20 快照，不作长期不变事实。

## 一、社区读书类 Agent Skill 横向对照

| Skill（仓库） | 2026-12-20 快照 | 实际定位（源码核实） | 相对 `read-book` 的核心差别与去留 |
|---|---|---|---|
| `book-study`（`sanyuan0704/sanyuan-skills`） | `4K` installs / `4012` stars | 伴读教练：读前引导、人去读、编译入独立 `book-wiki/`、4 维掌握度测验（`>= 3/4` 且 `>= 80%`）、流畅错觉校准（Bjork `1994`）、实践任务与 `1/3/7/14/30/60` 天间隔重复；`pedagogy.md` 引 Rohrer & Taylor `2007` 交错练习 `~43%` 留存收益 | 最相近的竞品。缺 EPUB/PDF 切章脚本、按标尺砍页、Plannotator 批注闭环与代码对照，且另建 `book-wiki/` 与本仓冲突；只吸收其反例预测法与交错回测思路 |
| `socratic-tutor`（`janestreet/agent_skills`） | `4.2K` installs / `20745` stars | 通用苏格拉底导师：`3–5` 题摸底定级、0–5 级子技能图谱（默认目标 `4/5`）、一次一问、严禁奉承、答对偶发反方施压、`2+` 次独立验证才升级、不打招呼抽查降级；默认分支是 `master`（`blob/main/...` 返回 `404`） | 与整书阅读流程正交，适合卡在硬核理论难点时切出去压测。已于 2026-12-20 全局安装（commit `45a7e47ad18b692e0df94df5619bc38b482f3d51`，评估 `Gen Safe`、`Socket 0 alerts`、`Snyk Low Risk`）；同时吸收其禁止脑补与反方施压规则 |
| `ljg-book`（`lijigang/ljg-skills`） | `4.2K` installs / `7922` stars | 面向没读过原书的读者重建全书主线，输出 `~/Context/` 下的 Org 笔记，附 `validate_note.ts` | 高质量 AI 讲书与代读，非人读原文流程 |
| `read-book`（`coreyhaines31/makerskills`） | `577` installs / `996` stars | 按章或每 50 页由 AI 自动提取 TL;DR、概念、金句、行动项与问答卡，写入 second-brain `raw/highlights-*.md`；EPUB 依赖本机未装的 `pandoc` 或 `ebook-convert` | 同名但属 AI 批量抽笔记，无人读原文与反方对线 |
| `strategic-reading`（`garrytan/gbrain`） | `254` installs / `34549` stars | 围绕单一战略问题先读每章 `first 2000 chars` 分 HIGH/MEDIUM/LOW，再由 AI 深读 HIGH 章节产出 playbook（耦合 `gbrain` 存储） | 章节分级思路相近，但由 AI 替人读核心章并直接下结论 |
| `agent-rules-books`（`ciembor/agent-rules-books`） | 单书 `830–944` installs / `3531` stars | 把 *Clean Code*、*Refactoring*、*DDIA*、*APOSD* 等经典预制成 coding agent 规则 | 消费者是 coding agent，非人读原书 |
| `deep-reading-coach`（`FanPUYen/deep-reading-coach`） | `24` installs / `115` stars | Adler 15 条规则路由器，配 PDF 体检与多路 OCR 脚本（含 Windows OCR、Vision OCR、Tesseract） | 侧重 AI 按模板产检视与分析报告；无 EPUB 切章与 Plannotator 闭环 |
| 本机已装 `book-to-skill` | — | 把电子书或文档提炼成供各宿主 agent 调用的 `SKILL.md` 工具包（`Extract structure, not summaries.`） | 面向 agent 复用作者框架，与本机精读闭环分工不同 |

其余低星标或不可达项目未采纳：`silentdog918/book-reader-skill`（`45` stars，纯 prompt 版 Adler 规则与四件套模板）、`insaneyilin/deep-reading-skill`（`0` stars，要求人先读 AI 生成的「章节精读稿」且耦合外部 `check_map.py`）、`qeesung/how-to-read-book-plugin`（`0` stars）、`abutlabs/marginalia`（`0` stars）、`jarodise/how-to-read-a-book`（`1` star，面向 NotebookLM）、`yutaoshao/agent-skills`（`1` star），以及 GitHub 返回 `404` 无法核验源码的 `trevors/dot-claude`。

## 二、Google NotebookLM（Gemini Notebook）机制与批评证据

Google 在 2025–2026 持续强化 NotebookLM 的封闭语料问答与多模态 Studio 产物（官方公告仍称 `NotebookLM`，本仓 [Google AI Pro 权益与 LLM Provider 边界](../ai-coding-agents/google-ai-pro-agent-integration-and-llm-provider-boundaries.md) 记有其亦称 `Gemini Notebook` 及官方远程 MCP 端点）：

- **Mind Maps（2025-04-03）**：自动把来源与笔记画成可缩放的交互式导图，点节点查看摘要。
- **Flashcards / Quizzes / Learning Guide / 多模式 Audio Overviews（2025-09-08）**：新增带原出处引用的闪卡与测验、用开放问题逐步引导的 Learning Guide，以及 `Brief`、`Critique`、`Debate` 三种音频模式。
- **跨会话进度与 EPUB 导入（2026-03）**：闪卡与测验可跨会话保存进度并标 `Got it` / `Missed it` 重练；新增 Cinematic Video Overviews、`EPUB as a source` 与 `PPTX export`。
- **Agentic 能力升级（2026-06-08，页标 Updated July 16, 2026）**：引入更强推理与 agentic 对话能力，首批面向 Google AI Ultra 与 Workspace AI Expanded Access 推出。

### 反方证据与使用边界

1. **Audio Overview 会出现「无依据外推」**：University of Pittsburgh 报道（2026-02-17）汇总 Flynn 与 Peters 的评估，指出播客虽流畅易懂，但每期结尾都出现了错误，包括把火山地貌特征外推成原论文根本没说的液态水与火星生命可能性；非专业听众很难察觉细微错漏，研究者建议始终回到原文核对。（对应 Wiley 期刊 2025 年论文页本次未直读。）
2. **厚技术书整本上传会失焦**：Zenn 开发者（kauchi）实测将整本 O'Reilly 技术书直接喂入后，摘要准确度下降且幻灯片/测验失焦，需要用 Python 按章切分后再分别喂入。
3. **不擅长公式、代码与冲突来源**：Learn With Darin 指南指出，音频形式无法呈现公式与代码，遇到短而碎的资料会凑时长，遇到彼此矛盾的来源时主持人倾向于强行调和并变得含糊。
4. **检索摘要可见但本次未直读的两项学术批评**：ACM SIGDOC 2025（`10.1145/3711670.3764628`）摘要片段指向统计词压缩与概括较为平淡；TESL-EJ 摘要片段提醒学习者容易把播客延伸内容误归因为原文。因未直读全文，此处仅作辅助线索。

## 三、同类产品单点机制与对 `read-book` 的取舍

| 工具 | 核验状态 | 值得参考的单点机制 | 面向 95 本技术书的限制 |
|---|---|---|---|
| **Open Notebook**（`lfnovo/open-notebook`） | 公开 Discussion #132（单用户对比） | 开源自托管、多模型；支持按来源控制共享范围 | 单用户同 prompt 对比报告其输出（`321 words`、无回链）弱于 NotebookLM（`926 words`、带引用链接）；Discussion #1315 仅有检索摘要片段 |
| **MarginNote 5 / LiquidText** | MarginNote 官方对比页（立场倾向自家产品） | MarginNote 将摘录同步挂接在「书 → 章 → 思维导图节点 → 原段」链路上；LiquidText 支持捏合相隔百页的页面并排对照 | 以 iPad/Mac（LiquidText 另有 Windows）GUI 为中心，脱离终端与代码仓库；MarginNote 无官方原生 Windows/Android 客户端 |
| **Heptabase** | 第三方介绍页（标注 `2026-09-19`） | 白板与原子卡片复用，适合跨多本书整理空间关系 | 侧重手动整理；PDF 高亮卡片与按页区间提问的官方文档本次未直读 |
| **Readwise Reader（Ghostreader）** | 未直读官方文档 | （仅在聚合检索摘要中见到划词解释与跨书检索能力，未在本文采信为已核实事实） | — |

### 用于 `read-book` 与现有工具链的分工（推断）

- **吸收进 `read-book` 的机制**：来自 `book-study` 与 `socratic-tutor` 的 4 条对线细则（禁止替用户脑补、反例预测法、答对偶发反方施压、跨章交错回测），以及受 NotebookLM 原段角标与辩论启发的行号锚点与可选读前立场卡；跨书子集对读暂缓至读完第 2 本同主题书后再补。
- **不搬进 `read-book` 的机制**：批量 AI 闪卡、用音频播客替代代码与公式章精读、以及整本电子书一次喂入上下文。
- **辅助定位**：本机 `read-book + Plannotator` 保持 95 本书主力精读闭环；已有 Google AI Pro 权益下的 Gemini Notebook 只适合在大部头砍页前辅助看 Mind Map，或把用户写好的 `memo.md` 与 `takeaways.md` 丢进去生成通勤回响音频（未在本机实测其 2026 版效果）。

## See Also

- [read-book 技能的设计依据与验证边界](../software-fundamentals-reading/read-book-skill-design-rationale.md) — 本次调研直接影响到的规则改动与提交状态
- [AI 辅助读书：重度读者做法与认知实证边界](../software-fundamentals-reading/ai-assisted-book-reading-practices-and-evidence.md) — 认知红线与一线读者实践
- [Google AI Pro 权益的 Coding Agent 集成与通用 LLM Provider 边界](../ai-coding-agents/google-ai-pro-agent-integration-and-llm-provider-boundaries.md) — Gemini Notebook（原 NotebookLM）官方远程 MCP 与社区封装边界
