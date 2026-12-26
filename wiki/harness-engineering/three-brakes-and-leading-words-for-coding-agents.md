# Coding Agent 三层刹车、测试反作弊与 Leading Words

> Sources: Matt Pocock（React Advanced London《Why Software Fundamentals Still Matter》，经微信公众号「钉子之家」2026-11-21 整理与原演讲信息核对）；相关开源仓库 GitHub API 与根目录 LICENSE 原件核查（2026-12-27）
> Raw: [Matt Pocock《Why Software Fundamentals Still Matter》三层刹车与 Leading Words 摘录及配套工具核查](../../raw/harness-engineering/2026-11-21-matt-pocock-three-brakes-and-leading-words.md)
> Updated: 2026-12-27

## Overview

Matt Pocock 在 React Advanced London 演讲《Why Software Fundamentals Still Matter》中指出，AI 时代软件工程基础反而更值钱：生成代码变便宜了，但代码库本身是 Agent 最主要的 prompt 与运行环境。要在软件工厂里提速，首要工作是装好三层刹车（确定性自动检查、独立上下文子 Agent 自动评审、人工评审向上游固化），并用深模块、集中式纯函数状态与精准术语（leading words）堵住测试作弊和注意力稀释。

## 软件工厂的三层刹车分工

Matt 将软件工厂分为自动触发产出的「加速器（油门）」与保障质量的「刹车」。只有刹得住，团队才敢把速度放开；三层刹车共同指向同一目标——拦截冗余代码，把最昂贵的人工评审压缩到最少、最快。

| 刹车层级 | 执行载体 | 核心职责与做法 |
|---|---|---|
| 1. Automated Checks（自动检查） | 确定性工具链 | 主要耗 CPU、几乎不耗 Token；借高速工具把规则拉满，利用强约束缩小 Agent 的设计选择空间 |
| 2. Automated Review（自动评审） | 独立子 Agent | 上下文干净、仅读 `diff` 与 `CODING_STANDARDS.md`，接管 linter 覆盖不到的架构与业务规范检查 |
| 3. Human Review（人工评审） | 工程师本人 | 既审代码，更审产出代码的系统；同一条 PR 意见绝不写第二遍，经 `/retro` 向上游固化进前两层 |

## 刹车一：把 Lint 拉满、识别三类坏测试与深模块设计

- **Agent 从严格 lint 的摩擦中受益**：对人写过于严苛的自定义 lint 容易破坏团队社交默契，但 Agent 没有情绪，窄边界反而能稳定提升产出质量。随着 TypeScript 移植 Go 与 Oxlint 等高速工具成熟，Matt 当前并行启用四层检查：**Oxlint**、**React Doctor**、**React Compiler 规则**与**自定义 lint 规则**。
- **绿色 CI 不等于可以合并（三类坏测试）**：lint 与类型检查只看源码，只有测试会运行代码，但 Agent 极易写出假绿灯测试（整理稿记其调侃「Opus 5 迷上了这种测试」）：
  - **Tautological（同义反复）**：只把实现复述一遍，如 `expect(X_POST_CHARACTER_LIMIT).toBe(280)` 直接断言常量自身，不验证任何行为。
  - **Structure Sensitive（结构敏感）**：直接读取源码文件检查两个按钮在源码里的先后顺序，提取常量或挪动位置即误报。
  - **Cannot Fail（不可能失败）**：例如测试 `useAudioBoost` hook 时用假 `AudioContext` 顶替浏览器真实对象，绕开浏览器对调用时机与状态的严格限制，缺陷全部留到线上爆发。
  - 对应排查 prompt："Explore my test suite and identify tests or groups of tests that are tautological, too structure sensitive, or whether mocks don't match reality."
- **深模块与集中式状态机**：引用 John Ousterhout《软件设计的哲学》，主张减少 Agent 爱写的浅模块（导出每个内部函数与常量），转向类似 `JSON.parse` 的**深模块**（极简接口藏住复杂实现），从结构上堵住测试伸手碰内部细节的通道。针对 React 组件组合天然诱发分散 `useState` 的问题，Matt 主张将状态收进纯函数 **reducer 或状态机**（不碰 DOM、不发网络请求），借**局部性**让 Agent 无需起浏览器即可通读单文件、补全测试，并以 `/improve-codebase-architecture` skill 将混乱的 vibe-coded 前端改造成深模块与状态机。

## 刹车二：把规范移出 `AGENTS.md`，交给干净上下文子 Agent 自建评审

- **实现者与评审者解耦**：实现阶段的主 Agent 同时背负探索代码库、写代码、调试与修报错，上下文严重过载，往往忽略每次会话全量加载的 `AGENTS.md` 中的编码规范。Matt 的 `/code-review` skill 另起一个上下文干净的子 Agent（比喻《记忆碎片》主角醒来），手里只有当前 `diff` 及附近代码，专读独立的 `CODING_STANDARDS.md`。对应 TDD 节奏：实现阶段负责从 red 到 green（跑通），评审阶段负责 refactor（改好）。
- **不外包给通用评审工具**：明确反对把自动评审外包给 Cursor BugBot、CodeRabbit 这类通用产品，理由是它们不贴合团队自身应用的特有踩坑点；自建评审门槛很低，直接把团队反复遇到的失误（合理用 effects、状态归入 reducer、Server/Client Components 边界规则）沉淀进 `CODING_STANDARDS.md` 即可。

## 刹车三：`/retro` 向上游固化与 Leading Words

- **一条评论只写一次**：每次人工评审中投入的品味与直觉，通过 `/retro` skill 向上游回流，转化为 `CODING_STANDARDS.md` 规则或自定义 lint 规则，形成越跑越省人的正循环。
- **Leading Words（引导词）**：精准的软件工程与 React 术语是知识的压缩包，Agent 会在思考轨迹中捕捉并持续强化这些术语，而冗长大白话容易被忽略或跑样：

| 冗长大白话 | 替换为精准 Leading Words |
|---|---|
| 用户点赞时立刻更新计数，别等服务器返回… | `Likes, follows, and saves are optimistic updates.` |
| `Long lists are slow to scroll` | `Virtualize the list` |
| `If one widget throws, the rest shouldn't go blank` | `Every dashboard widget sits inside its own error boundary` |

- **从历史 PR 评论冷启动规则**："Take a look at as many GitHub PR comments as you have access to from my team. Create suggestions for automated checks and updates to CODING_STANDARDS.md."

## 配套开源工具与许可核查（2026-12-27 快照）

| 仓库 | 星标 / 最近推送 | 许可证（含原件核对） | 对应环节 |
|---|---|---|---|
| [`mattpocock/skills`](https://github.com/mattpocock/skills) | 357,905 · 2026-12-23 | MIT | Matt 演讲涉及的开源 Agent skill 集合（分 `engineering`、`productivity` 等目录） |
| [`oxc-project/oxc`](https://github.com/oxc-project/oxc) | 24,047 · 2026-12-26 | MIT | Rust 高速 JS/TS 工具链（含 Oxlint） |
| [`millionco/react-doctor`](https://github.com/millionco/react-doctor) | 15,373 · 2026-12-21 | **Modified MIT**（直读 `LICENSE`：禁用于 AI/ML 训练、微调、评测数据或自动训练管线，且禁止作为付费/托管/SaaS/API 出售） | 专抓 Agent 写出的 React 反模式 |
| [`Factory-AI/eslint-plugin`](https://github.com/Factory-AI/eslint-plugin) | 301 · 2026-09-30 | Apache-2.0 | 自定义 lint 规则示范仓 |
| [`stryker-mutator/stryker-js`](https://github.com/stryker-mutator/stryker-js) | 3,542 · 2026-12-26 | Apache-2.0 | JS/TS 变异测试，从机械层面克制 `Tautological` 与 `Cannot Fail` 测试 |
| [`antithesishq/bombadil`](https://github.com/antithesishq/bombadil) | 4,373 · 2026-12-25 | MIT | Web 与终端 UI 属性测试 |
| [`statelyai/xstate`](https://github.com/statelyai/xstate) | 30,702 · 2026-12-26 | MIT | 状态机与状态图库，承接集中式前端状态 |

工具链底座注记：微软原生 Go 版 TypeScript 7.0 已完成移植并合并回主仓 `microsoft/TypeScript`（原过渡仓 `microsoft/typescript-go` 26,003 stars，Apache-2.0，pushed 2026-08-31，已于 2026 年 9 月永久归档）。

## 证据边界

- 演讲主体内容源自微信公众号「钉子之家」2026-11-21 的中文二次整理笔记，未逐句比对 YouTube 原视频字幕（`https://www.youtube.com/watch?v=n_5EDfJ6-uA`）；其中「Opus 5」提法出自整理稿原文。
- 将全部编码规范移出 `AGENTS.md`、专供评审子 Agent 消费的做法，在实现阶段是否会增加“先写歪再返工”的迭代轮次与成本，演讲未提供对照实验数据，属于 Matt Pocock 基于个人经验提出的工程取舍。

## See Also

- [指令文件的结构审计：字节位置、跨文件冲突与拦截分流](instruction-file-structure-and-attention-budget.md) — 常驻规则注意力预算与按需外置对照
- [专家级 AI 协作、介入规律与问题专用 Harness](expert-ai-collaboration-and-intervention-patterns.md) — 前期追问式词汇表（Ubiquitous Language）与测试安全网
- [Home Repo 模式与 agc 仓库架构对照](home-repo-pattern-and-agc-comparison.md) — Matt Pocock 的多仓治理模式对照
- [Software Factory 防 Slop、验证边界与 Trash Mountain 教训](../software-factory/software-factory-slop-and-verification-limits.md) — 反 Slop 宣言、状态机控制流与大厂防线
- [Poteto Pyramid（v1→v2）与软件工厂高信任循环](../software-factory/poteto-pyramid-and-software-factory-loop.md) — Bombadil 与多层验证成本金字塔
