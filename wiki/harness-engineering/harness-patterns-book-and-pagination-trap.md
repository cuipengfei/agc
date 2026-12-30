# 《Harness Patterns》新书评估与分页停止条件陷阱

> Sources: 公众号「老赵的重启人生」（2026-12-28）；Google Books 与 O'Reilly 公开目录核查（2026-12-30）
> Raw: [Harness Patterns 书目、分页实验与模板化核查](../../raw/harness-engineering/2026-12-30-harness-patterns-book-and-pagination-experiment.md)
> Updated: 2026-12-30

## Overview

本文精简记录 2026-12-30 对 Packt 新书 *Harness Patterns for Agentic AI with Claude Code and Hermes Agent*（Ken Huang & Grace Huang，2026-11-17，374 页，15 章）的书目评估，以及荐书文演示的「分页游标与停止条件」Harness 漏单陷阱。

## 分页游标与停止条件：为什么换强模型救不了漏单

公众号用 500 条模拟报价（应收 12 元，第 201 条和第 451 条错报 0 元）做纯数字比对，拆出两处与模型能力无关的 Harness 缺陷：

- **丢掉翻页游标**：每批取 100 条时，第一批（1–100）命中为空；若工具接口删掉「下次从第 101 条继续」的游标而只返空列表，含错数据与 500 条全对数据在第一页返回完全一致，换模型或加裁判模型均看不到第 201 条。
- **把「本批为空」当停止条件**：遍历每批 1 到 500 条，找到 0 笔占 200 种（1–200）、找到 1 笔占 25 种（201–225）、找到 2 笔占 275 种（226–500）。分界卡在 225 与 226：每批 225 条时第二批（226–450）为空而提前停机，漏掉第 451 行。

结论：工具返回契约必须把「本页无命中」与「已到达数据末尾」拆成独立字段，循环终止只能依据游标耗尽而非筛选结果为空。

## Packt 新书评估：模板化攒书信号与参考边界

- **书目定位**：15 章对照 TypeScript 版 `Claude Code` 与 Python 版 `Hermes Agent`，覆盖工具循环、权限 guardrail、上下文压缩、多智能体交接、持久化、审计部署及 Hook/Skill/MCP/路由/schema，英文电子书约 40 美元、纸质版约 47 美元（Epubox 9.9 元中文版未标官方授权）。
- **AI 流水线攒书信号（best guess）**：主作者 Ken Huang 在 2026-10-29 至 2026-12-28 两个月内于 Packt 连出 4 本厚书（2026-10-29 的 372 页与 2026-11-17 本书 374 页仅隔 19 天）；O'Reilly 目录显示全书机械套用 6 段固定模板、374 页挂出 355 个小标题。
- **源码底料与缺口**：正文并非凭空编造，准确点出了 `Claude Code`（`QueryEngine`、`submitMessage()`、`mutableMessages`、`buildTool`、`TOOL_DEFAULTS`、`maxResultSizeChars`、`canUseTool`、`The Seven Continue Sites`）与 `Hermes Agent`（`AIAgent`、`IterationBudget`、`run_conversation()`）真实符号。但序言 `A note from us` 未见全文且代码未实测，适合当目录级架构对照清单，不建议冲着原创深度购入。

## See Also

- [双层循环操控模型](dual-loop-steering-model.md)
- [Behavioral Harness 的成本收益实验](behavioral-harness-cost-experiment.md)
