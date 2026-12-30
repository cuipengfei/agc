# Poteto Pyramid（v1→v2）与软件工厂高信任循环

> Sources: Lauren Tan × Matt Palmer YouTube 直播（2026-12-10，经 Wayne Chiu 双 Whisper 模型交叉转录与截帧、PJFP、AI Heartland 整理）；poteto.fyi 非官方社区快照（2026-10-16 原帖与 2026-11-14 演讲纪要，快照 2026-12-06）；AI Heartland 演讲与门禁评述（2026-11-18、2026-12-14）；GitHub 第三方同名仓库检索（2026-12-20）
> Raw: [Poteto Pyramid v2 与软件工厂直播摘录](../../raw/software-factory/2026-12-10-poteto-pyramid-v2-software-factory-stream.md); [Poteto Pyramid 早期版本与第三方同名仓库核查](../../raw/software-factory/2026-11-14-poteto-pyramid-v1-and-all-code-is-slop.md)
> Updated: 2026-12-30

## Overview

**Poteto Pyramid**（倒金字塔信任模型）是 SpaceX SI / xAI Grok Bot 团队工程师 Lauren Tan（`@poteto`，`pstack` 作者）提出的**概念框架与白板图**，**不是**官方 skill 或可安装软件。它把提高 AI coding agent 可靠性的手段按从省钱、高确定性到高成本、难扩展排列，主张将约束尽可能从文字规则和人工审查往上推入代码库、静态分析与验证层。

所谓的 **v2** 并无软件意义上的正式版本号或独立发布页，而是她于 **2026-12-10** 在 Matt Palmer（`@mattyp`）的 YouTube 直播（`https://www.youtube.com/watch?v=7_kbBlaCQ9k`，章节 `39:25 The poteto pyramid v2`）白板上第三次展示该图。

## 形态与非官方同名项目区分

- **官方形态**：三次公开发布均是图文或演讲白板内容（2026-10-16 X 帖子、2026-11 演讲与 X 线程、2026-12-10 直播）。本仓 `wiki/ai-coding-agents/` 记录的 `pstack`（上游 `https://github.com/cursor/plugins/tree/main/pstack`）技能目录中检索 `pyramid` 为零命中，不存在官方 `poteto-pyramid` 或 `poteto-pyramid-v2` skill。
- **第三方同名项目**：GitHub 上可见 `hktitan/skills` 的 `khe-poteto-pyramid`（依据 2026-11-11 演讲与第三方学习指南制作）和 `MahdiHassanGo/poteto-pyramid`（个人仓库 4 层 ASCII 文档），均为网友自行编写，不归入 `pstack`。

## 三次演化对照

| 阶段与时间 | 层数 | 层级与标注变化 | 发布载体 |
| --- | --- | --- | --- |
| 初版（2026-10-16） | 4 层 | `verification (eg TLA+)` 合并在 `static analysis` 层内 | X 帖子（`poteto.fyi` 标注 `♥ 7K`、`👁 784.9K`） |
| 演讲版（2026-11） | 5 层 | 独立出 `verification` 层，标为 `(formal, empirical)` | AI Engineer 演讲《All Code Is Slop (Except Mine)》及 X 线程 |
| v2 直播版（2026-12-10，`39:47`） | 5 层 | 标题改为 `"how do i trust my agents more?"`；左侧现场画上红色成本递增箭头；`verification` 改标 `"(formal, runtime)"` | Matt Palmer × Lauren Tan 直播白板（`https://www.youtube.com/watch?v=7_kbBlaCQ9k`） |

部分二手文章（如 `https://ai-heartland.com/agent/software-factory/`）在图示排版时把 `prose` 与 `human review` 合并成 4 格，对照 Wayne Chiu 的直播截帧描述，原白板仍是 5 层。Lauren 在直播 `25:54` 提及更早版本漏了验证切片（`"was missing one slice, which was verification"`）。

## 五层结构与代表做法

1. **`codebase`（代码库改进）**：通过架构、清晰边界、强类型与不变量消除易错写法，让最省事的路径就是正确路径。例子：Grok Bot 客户端框架 **Dune** 在业务代码里禁用 React `useEffect`，仅允许框架内部 API 使用；用依赖图分析和 lint 规则隔离 `electron/renderer` 与 `electron/main`，禁止互相导入。
2. **`static analysis`（静态分析、测试与 CI）**：自定义 lint 规则、类型系统、编译器、单元测试与 CI。检查在 CI 中零 token 消耗、不挑人，即便同事没使用同一套 skill 提 PR 也会被拦住（`"the CI will catch it"`）。
3. **`verification`（验证：formal, runtime）**：让 agent 自己操作真实应用并结合形式化或属性测试。演讲与直播中举了四类手段：
   - 运行时验证：用户视角 `feature map` + 复用驱动的自定义 CLI，以及视频、截图等证据产物；
   - 发版前 fuzzing：Grok Bot 发版前启动多 agent 编排项目，在独立 VM 运行生产包并点击新功能，通过后才发版；
   - UI 属性测试：Antithesis 开源的 **Bombadil**（无模型运行器，随机点击、快速输入字符、尝试快捷键）；
   - 形式化验证：TLA+ 检查多端通知流程，Lean 验证自研虚拟化库。
4. **`prose`（文字说明）**：注释、`AGENTS.md`、rules、skills 等无法完全写成确定性检查、需模型判断的少数说明。Grok Bot 选择禁用 `99%` 的注释（应对此前在 Cursor 中模型用 `setTimeout` / `requestAnimationFrame` / `requestIdleCallback` 加辩护注释掩盖架构冲突的做法）。固定格式的幻灯片等重复任务则建议改成 script 或 generator，减少 tool call。
5. **`human review`（人工审查）**：最窄、最难扩展的一层，留给最后把关、验证产物审阅与回推改善上层环境。

## v2 重点：底部两层为什么最贵

直播 `39:25–47:40` 花主要篇幅说明底部两层的持续开支（回应社区称其为 `"token princess"` 的质疑）：

- **每次会话的上下文税**：harness 会把 `AGENTS.md` 与所有 skill 的 description 拼进新对话初始上下文。Lauren 举自己遇到的情况，开局就可能占去约 `10%` 上下文窗口，仓库里每个协作者每次开对话都在重复消耗。
- **新模型发布后重跑 eval**：检验规则或 skill 是否有效依赖 eval（示例为 LLM as a judge with a rubric），每出新模型都需重跑。
- **人工审查的薪资成本**：按工程师年薪除以年工时计算审一个 PR 一小时的成本，通常高于消耗一批 token。

## 在「软件工厂」里的位置与推进顺序

Lauren 在直播中表示自己反对的是 `"software factory"` 这个模糊营销词，不是反对概念本身，更倾向直呼其为自动化（`"an automation"`）：**触发器（trigger，如 email、Slack、webhook、crash、cron、监控告警）+ 循环（loop）**。

- **低信任循环勿自动化**：若 agent 产出低质量代码仍靠人逐条点击和审码，直接接自动触发器只会把问题放大成 `"a thousand pull requests that are all crap"`。
- **高信任循环的信号**：能够 `"one shot things"`、低人工介入（low touch）、agent 可自行验证并合并 PR，此时才适合接入自动触发器。
- **`buyhards` 陷阱与先后顺序**：还没作出产品、未收到真实用户反馈就沉迷搭工厂，被比作刚学网球就买 `5,000` 美元球拍。早期应先由自己充当人工工厂（收集反馈 → 让 agent 修复 → 发布），等到 `"bottlenecked by velocity"` 再引入自动化。
- **编程语言也是 harness**：她认为工程师的影响力正下移到框架、库与语言层（如 Dune 和 Rust 强制内存安全），因为 `"the language you choose is a form of agent harness"`。

## 与 `pstack` 工具入口的归纳映射

以下为按本仓既有 `pstack` 文档与倒金字塔定义做的归纳，非直播原话：

| 金字塔层级 | 对应的 `pstack` 技能或原则入口 |
| --- | --- |
| `codebase` | `/architect`、`principle-encode-lessons-in-structure`、`principle-type-system-discipline` |
| `static analysis` / `prose` 收缩 | `/correct`、`/no-comments`、`/no-prose`、`playbooks/eval.md` |
| `verification` | `create-formal-verification-skill`、`maintain-formal-verification-skill`、`statechart` |

## 证据边界

- **二手转录限制**：YouTube 直播 `7_kbBlaCQ9k` 无官方字幕，本机未收听音轨；白板标题、红色箭头、`"(formal, runtime)"` 与时间戳原话均引自 Wayne Chiu 的截帧与双 Whisper 模型交叉转录，存在识别与整理损耗的可能。`poteto-club.betterazalea.chatgpt.site` 返回 HTTP 403 未读。
- **缺少对照实测数字**：`ai-heartland.com/agent/judgement-last-job/`（2026-12-14）指出，该直播没有提供迁移前后的审查时长或漏检率对照数据；`10%` 上下文占用、`1,000` 个 PR、1 小时审查与延迟从 100ms 压到 10ms 均是例示或经验估计。
- **PR 数字与既有争议**：11 月演讲报告团队月 `11,000` PR、本人月 `3,000` PR、`227` 名贡献者、relative revert rate 约 `0.5%`（仅计 revert，不含后续 PR 修复的 bug），均来自社区整理页，无外部原始统计后台。与 7–10 月个人数据及 distort 说法的冲突记录见 [Verification Engineering：六级完成度与 maker/checker 工作流](verification-engineering-levels-of-done.md)。

## See Also

- [Verification Engineering：六级完成度与 maker/checker 工作流](verification-engineering-levels-of-done.md) — Lauren Tan 月 PR 数量的 `Status: Disputed` 记录与完成度分级
- [软件工厂应该低产出：Goedecke 的判断力优先论](low-output-volume-software-factory.md) — Ryo Lu 屏蔽 Lauren 与低产出/品味路线对照
- [Software Factory 防 Slop、验证边界与 Trash Mountain 教训](software-factory-slop-and-verification-limits.md) — Dex Horthy、Armin & Mario 与 Steve Yegge 的验证边界与失控教训
- [中文社区转述的 poteto 提示词与 pstack 技能映射](../ai-coding-agents/poteto-prompt-plays-and-pstack-mapping.md) — 社区提示词与 `pstack` 具体技能对照
- [PBT、差异测试与 Golden Fixture 工程实践](../software-testing/pbt-differential-testing-and-golden-fixtures.md) — 属性测试通用框架与实践边界
- [Poteto 三个 Elemental Skills：上游发布核查与本机缺口对照](../ai-coding-agents/poteto-three-elemental-skills-status-and-local-gap.md) — 2026-12-28/29 三个新基础 skill 的上游核验与本机缺口
