# 《Harness Patterns for Agentic AI with Claude Code and Hermes Agent》书目、分页实验与模板化核查（2026-12-30）

> Source: 公众号「老赵的重启人生」（https://mp.weixin.qq.com/s?__biz=MzAxNjg1MjQ5Nw==&mid=2247484710&idx=1&sn=4040f7345b19c32d9fd9e3a58e9171a9 ，2026-12-28）；Google Books（https://books.google.com/books/about/Harness_Patterns_for_Agentic_AI_with_Cla.html?id=lPSo0gEACAAJ ）；O'Reilly 章节目录（https://www.oreilly.com/library/view/harness-patterns-for/9781808822117/Text/Chapter_6.xhtml ）；Epubox 书页
> Collected: 2026-12-30
> Published: 2026-11-17

## 公众号桌垫分页模拟实验（2026-12-28）

- 公众号「老赵的重启人生」借「排查商城长桌垫错报运费」本地 Python 模拟演示 Harness 外围设计如何导致长任务漏单（纯数字比对，未调用模型，未接真实店铺）。
- 构造 500 条同款桌垫寄往杭州的模拟报价：应收 12 元，第 201 条和第 451 条错报为 0 元。
- 实验一（藏掉翻页位置）：每批取 100 条时，第一批读完第 1 到 100 条命中为空；若接口删掉「下次从第 101 条继续」的翻页游标只交回空列表，该有错数据与 500 条全对数据在第一页返回上完全一致，换更强模型或加裁判模型均看不到第 201 条。
- 实验二（把「本批为空」当成停止条件）：数据与顺序不变，每批读取条数从 1 试到 500，结果分成三段：
  - 每批 1 到 200 条：找到 0 笔（200 种设置）
  - 每批 201 到 225 条：找到 1 笔（25 种设置）
  - 每批 226 到 500 条：找到 2 笔（275 种设置）
  - 分界点在 225 与 226：每批 225 条时，第一批（1–225）找到 201 号，第二批（226–450）为空导致提前结束，漏掉第 451 行；每批 226 条则命中两笔。

## 书目元数据与章节结构（2026-12-30 核查）

- 全名：Harness Patterns for Agentic AI with Claude Code and Hermes Agent: Master 15 Proven Patterns for Engineering Secure, Observable, and Production-Ready AI Agents。
- 作者与出版：Ken Huang、Grace Huang 合著；Packt 于 2026-11-17 出版，全书 374 页，15 章，英文电子书约 40 美元、纸质版约 47 美元；公众号文末挂的 Epubox 书页卖 9.9 元，页面未标官方授权。
- 15 章按四大块组织（对比 TypeScript 版 Claude Code 与 Python 版 Hermes Agent，每章套入同一防守型网络安全智能体案例）：
  1. 工具收发、主循环、权限与安全 guardrail、工具并发/顺序执行（第 1–5 章）
  2. 上下文压缩管理、多智能体交接、记忆与状态持久化（第 6–8 章）
  3. 可观测与调试审计、生产部署（第 9–10 章）
  4. Hook、Skill、MCP、多模型路由、结构化 schema 输出（第 11–15 章）

## 流水线攒书信号与真实源码对照

- 出版频率：主作者 Ken Huang 在 2026-10-29 至 2026-12-28 两个月内于 Packt 名下连出 4 本厚书——2026-10-29 的 Graph Engineering for Agentic AI Systems（372 页）、2026-11-17 本书（374 页，间隔 19 天）、2026-12-24 合著 Harness Engineering、2026-12-28 的 LLM Design Patterns 第 2 版。
- 模板化结构：O'Reilly 公开目录显示每章均按固定 6 段骨架排列（模式摘要 → Claude Code 实现 → Hermes Agent 实现 → 并排对比 → 适用场景 → 防守型网络安全助手案例），示范代码被切分为 6.1 Imports...、6.2 Class Header... 等碎节，374 页共挂 355 个小标题。
- 真实源码底料：目录与公开片段准确引用了 Claude Code 内部符号（QueryEngine、submitMessage()、mutableMessages、buildTool、TOOL_DEFAULTS、maxResultSizeChars、canUseTool、The Seven Continue Sites）及 Hermes Agent 类与方法（AIAgent、IterationBudget、run_conversation()）。
- 核查缺口：序言 A note from us 全文未在公开检索中看到，无法确认作者是否披露 AI 辅助比例；正文代码未实测能否跑通。
