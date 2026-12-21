# CodeHealth MCP：CodeScene 的代码健康度检查接进 Agent

> Sources: CodeScene 产品页与开发者文档, 2026-12-21; codescene-oss/codehealth-mcp, 2026-12-21; 本机 ub-mode skill 与 crapper/dryer/mutator CLI, 2026-12-21; 本机 mutator cli.py, 2026-12-21
> Raw: [CodeHealth MCP 与本机 ub-mode 配套工具：官方资料、本机 CLI 与 mutator 源码摘录](../../raw/agent-tooling/2026-12-21-codehealth-mcp-vs-ub-mode-tools.md)
> Updated: 2026-12-21

## Overview

CodeHealth MCP 是 Adam Tornhill 创办的 CodeScene 推出的本地 MCP server，把 Code Health 分析接进 coding agent 的回路：agent 写完或改完代码，当场跑结构体检，分数掉下来就先重构再交差。它支持 30+ 编程语言，按 1.0–10.0 分检查 25+ 项与维护成本和缺陷率相关的结构问题。它是商业工具，独立版只开放本地分析，团队级 git 热点与 ownership 要 CodeScene Core。

## 它查什么

- **模块层**：低内聚（LCOM4）、上帝类（Brain Class）、文件过大、多人反复改同一文件的拥挤热点（Developer Congestion）。
- **函数层**：上帝函数（Brain Method）、重复逻辑、圈复杂度过高（Complex Method）、过度使用基础类型（Primitive Obsession）、过长函数、深层嵌套、函数内多段不连贯逻辑（Bumpy Road）、复杂布尔条件。
- **测试层**：过长或复制粘贴的断言块。

官方阈值分四档：9.0 以上算人好读；9.5 以上（理想 10.0）算 AI 友好；4.0 到 8.9 存在明显技术债；4.0 以下算严重不健康。实际防护时，核心要求通常是「改动不能让现有分数往下掉」，而不是要求老文件一步到 9.5。合理例外可在函数上方写 `// @codescene(disable:"Complex Method")`，或在仓库放 `.codescene/code-health-rules.json` 调整权重。

## 工具与跑法

MCP 协议只提供工具，不规定工作流，所以官方另发 `AGENTS-full.md`、`AGENTS-standalone.md` 与 `skills/`，教 agent 在什么节点调哪个工具：

- 写代码与重构：`code_health_score` 查分，`code_health_review` 拉出具体坏味道与修改方向，按 `review → plan → refactor → re-measure` 循环；`code_health_refactoring_business_case` 属 All Users，可生成本地重构商业论证。
- 提交前：`pre_commit_code_health_safeguard` 检查未提交和已暂存文件的健康度退化。
- 提 PR 前：`analyze_change_set` 对比整个分支与 base 分支。
- 连上 CodeScene Core 后：`list_technical_debt_hotspots_for_project`、`list_technical_debt_hotspots_for_project_file`、`list_technical_debt_goals_for_project`、`list_technical_debt_goals_for_project_file`、`code_ownership_for_path` 与团队采用率看板。
- 配置：`login`、`logout`、`switch_account`、`get_config`、`set_config`，可用 `enabledTools` 裁剪工具数量以节省上下文。

## 定价与隐私

- 独立版 8 欧元/月（美国区 9 美元/月，年付九折），只开放本地分析工具；CodeScene Core（Cloud 或 On-Prem）才解锁全部团队与项目级工具。
- 官网对试用期口径不一致：套餐卡片写 14 天免信用卡试用，FAQ 写 30 天自动续费试用。
- 源码扫描、打分与增量审查在本机执行，源码不上传云端或模型厂商；OAuth 登录和启动版本检查需要联网；连 CodeScene 实例时会读取仓库 git remote，并发送防护事件遥测（文件哈希、健康度分数、坏味道类别、哈希后的邮箱和时间戳）。

## 局限

- **只守结构，不管业务对错**：删掉失败测试或写空断言，结构照样可以拿 10 分；需要另配测试覆盖率与变异测试。
- **依赖模型听话**：MCP 挂在会话里，模型可能跳过检查；官方自己提醒旧模型很难稳定遵守 MCP 约束，推荐配前沿模型，并建议外层再加 CodeScene CLI 与 PR gate。
- **厂商口径**：官网宣称的「多修 2–5 倍问题」「不健康代码缺陷风险高 60%」「烂代码多烧 35%–45% token」「比 SonarQube 准 6 倍」来自 CodeScene 自家论文或自家基于 25,000 份竞赛题的 benchmark，尚无独立第三方大样本复现。

## 与本机 ub-mode 三件套的对照

本机已安装 `crapper`、`dryer`、`mutator`（uv 工具，命令行入口在 `/home/cpf/.local/bin/`），ub-mode skill 要求用它们把函数 CRAP 压到 10 以下、处理相似度 0.8 以上的重复、覆盖未覆盖位置并杀掉幸存变异体。

| 维度 | ub-mode 三件套 | CodeHealth MCP |
|---|---|---|
| 核心信号 | CRAP（圈复杂度 + 覆盖率）、AST 重复度、变异测试杀伤率 | 25+ 项结构坏味道合成 1–10 分 |
| 测试有效性 | 有变异测试，但需正确使用（见下） | 纯静态，不验证断言 |
| 速度 | 较慢：跑覆盖率、按变异体反复跑测试 | 快：静态秒级出分 |
| 语言 | 7 种（Clojure、Java、Go、TypeScript、Rust、Python、Swift） | 30+ 种 |
| 团队 / git 历史 | 无 | 独立版无；CodeScene Core 有热点、ownership、看板 |
| 上下文开销 | 普通 CLI，按需调用 | MCP server，工具 schema 常驻会话，可用 `enabledTools` 裁剪 |
| 价格 | 免费开源 | 独立版 8 欧元/月；团队工具需 Core |

**mutator 的正确用法。** 本机 `mutator/cli.py` 显示：`--changed` 只保留发生改动的生产源码，只改测试文件时选不出文件；有快照时默认 `--since-last-run`，只跑幸存变异体和新增/重写函数，会沿用旧的 killed 记录。要防「AI 删改测试」，应显式指定受影响的生产源码并加 `--mutate-all`（与 `--since-last-run` 互斥），同时查看 `uncovered` 项与测试文件的 diff；幸存变异体也要人工判断是缺断言、无用代码还是等价变异。

## 选型建议

个人开发、主力语言在 ub-mode 支持的 7 种之内时，先用本机三件套；只有需要模块级设计坏味道、秒级静态 gate、30+ 语言，或团队已有 CodeScene Core 时才考虑 CodeHealth MCP。独立版拿不到团队工具，单买它对个人项目的增量有限。

## See Also

- [ub-mode 配套工具：安装、升级与项目运行方式](ub-mode-companion-tools.md)
- [Clojure CLI 与 uml-viewer 的运行环境](clojure-cli-and-uml-viewer-runtime.md)
