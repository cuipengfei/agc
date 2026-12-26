# Ghostty AI 贡献治理与 Vouch 确定性信任机制

> Sources: ghostty-org/ghostty main 分支（AI_POLICY.md、CONTRIBUTING.md、.github/VOUCHED.td、PR #10412 与 #10559）；mitchellh/vouch 仓库文件树、README 与核心 Nushell 源码核查；相关开源生态仓库 GitHub API 与根目录 LICENSE 原件核查（2026-12-27）
> Raw: [Ghostty AI_POLICY.md、现行 Vouch 机制与本会话核验的开源工具快照](../../raw/agent-tooling/2026-12-27-ghostty-ai-policy-vouch-and-oss-tooling-audit.md)
> Updated: 2026-12-27

## Overview

`ghostty-org/ghostty`（65,480 stars，MIT）是 HashiCorp 联合创始人 Mitchell Hashimoto 开发的终端模拟器，其 `AI_POLICY.md` 被《No AI Slop Manifesto》列为开源项目反 AI 垃圾治理样板。Ghostty 明确不反 AI，而是通过五条外部贡献红线与后续孵化出的纯确定性信任工具 `mitchellh/vouch`（零 LLM 评判、纯人工白名单与公开黑名单），重建被 Agent 编程抹平的努力成本 `backpressure`。

## 背景与立场：不反 AI，防的是把验证转嫁给维护者

- **努力成本 `backpressure` 消失**：在 2026-01-22 合并独立 `AI_POLICY.md` 的 PR `#10412` 说明中，Mitchell 指出过去开源协作依赖一层天然的 effort-based backpressure，而 Agent 编程让低努力产出看似像样的内容变得极容易；按他在 PR `#10412` 中的个人估计，低质量 Issue 与 PR 的数量相比以往增加了 10 倍甚至更多，将验证负担全部压向维护者。
- **公开亲 AI 声明**：`AI_POLICY.md` 末尾专设「AI is Welcome Here」一节，坦承 Ghostty 自身在大量 AI 协助下开发（仓库内含 `AGENTS.md` 与 `.agents/`），严格政策绝非出于反 AI 立场，问题出在不合格的使用者身上，无关工具本身。`CONTRIBUTING.md` 同样写明允许用 AI 写代码、甚至借反复追问能读代码库的 Agent 来吃透全部边界条件，但严禁没搞懂代码就提交 slop。

## `AI_POLICY.md` 五条外部贡献规则与豁免范围

五条规则仅约束外部贡献者；已证明自身判断力的项目维护者获豁免，可自主决定 AI 用法：

1. **必须披露全部 AI 使用**：说明所用工具（如 Claude Code、Cursor、Amp）与 AI 协助程度。
2. **人类贡献者必须彻底理解每一行代码**：离开 AI 工具无法解释改动作用及对整体系统影响者，不得提交。
3. **Issue 与讨论须经人审校删减**：允许借助 AI，但必须由人核查并删去 AI 生成的冗长废话与噪音。
4. **禁止 AI 生成媒体素材**：美术、图片、视频、音频一律禁止 AI 生成，仅文本与代码可在守规前提下使用 AI。
5. **公开谴责名单与永久封禁**：提交明显 AI 垃圾者记入公开谴责名单，屏蔽后续全部贡献，名单对外开放供其他开源项目复用。文中同时说明项目依然乐意带新人开发者成长，但想学习不要用 AI 代写，维护者愿意直接帮扶。

## 从政策文档到现行 Vouch 自动 `gate`

2026-02-07 Mitchell 受 Pi（`badlogic/pi-mono`）启发开源 [`mitchellh/vouch`](https://github.com/mitchellh/vouch)（5,258 stars，MIT，pushed 2026-10-11），并于 2026-02-15 通过 PR `#10559` 引入 Ghostty（初期版本为在 Issue 回复 `lgtm` 与 `denounce`）。按当前 `main` 分支的 `CONTRIBUTING.md` 与 `.github/VOUCHED.td`，现行流程已演进如下：

| 机制 | 现行入口与触发方式 | 自动执行结果 |
|---|---|---|
| 准入担保（Vouch） | 首次贡献者（及 Vouch 引入前曾贡献但未自动入表的老贡献者）在 GitHub Discussions 的 **Vouch Request** 分类发帖，用自己的话简述改动内容与原因（禁 AI 代写）；维护者认可后回复 `!vouch` | 账号按字母序写入 `.github/VOUCHED.td`（每行一个无 `@` 用户名，可选 `platform:username`）；未获担保者提交的任何 PR 由机器人自动关闭 |
| 公开谴责（Denounce） | 维护者在讨论下回复 `!denounce` 或 `!denounce [username]` | 账号以减号前缀（`-username` 或 `-platform:username`）记入公开名单，机器人自动关闭其未来全部 Issue、PR 等互动；平铺文本格式便于其他信任 Ghostty 维护者判断的仓库引入屏蔽 |

跨项目复用例证：`humanlayer/humanlayer` 同样接入了 Vouch（2026-10-26 提交记录含 `.github/VOUCHED.td` 与 `vouch-app-token`）。

## `mitchellh/vouch` 零 LLM 源码核查

核查 `mitchellh/vouch` 仓库全部 59 个文件树、README 与五个核心 Nushell 源码文件（`vouch/lib.nu` 7,776 字符、`cli.nu` 6,672 字符、`file.nu` 4,019 字符、`github.nu` 42,370 字符、`codeowners.nu` 1,339 字符）：

- **纯确定性查表实现**：代码只做两类确定性动作——解析维护本地纯文本名单文件 `VOUCHED.td`，以及通过 GitHub REST/GraphQL API 执行评论、加反应与自动关闭 Issue/PR，配合 7 个开箱即用 GitHub Actions（`check-pr`、`check-issue`、`check-user`、`manage-by-discussion`、`manage-by-issue`、`setup-vouch`、`sync-codeowners`）。
- **无任何 LLM 裁判**：源码中不含任何模型 API 调用或内容自动打分逻辑，信任决策百分之百留给人类维护者。

## 相邻开源治理、归属与上下文工具快照（2026-12-27）

同轮会话核验了一组与 AI 工程治理、代码留存归属、上下文省 Token 及基准评测互补的开源仓库：

| 类别 | 仓库 | 星标 / 最近推送 | 许可证（标注原件核对项） | 核心用途 |
|---|---|---|---|---|
| 代码归属与效能 | [`git-ai-project/git-ai`](https://github.com/git-ai-project/git-ai) | 3,091 · 2026-12-21 | Apache-2.0 | 开源 Git 扩展，行级绑定 AI 代码对应的 Agent、模型与 prompt，支持跨 worktree 追踪留存率 |
| 代码归属与效能 | [`apache/devlake`](https://github.com/apache/devlake) | 3,228 · 2026-12-23 | Apache-2.0 | 聚合 GitHub/GitLab/Jira/CI 计算 DORA 指标 |
| 上下文与 CLI | [`openclaw/mcporter`](https://github.com/openclaw/mcporter) | 5,190 · 2026-12-25 | MIT | 将 MCP Server 封装成 TypeScript API 或轻量化 CLI，降低工具清单 Token 占用 |
| 上下文与 CLI | [`oraios/serena`](https://github.com/oraios/serena) | 32,542 · 2026-12-23 | **应用 GPL-3.0-or-later，SolidLSP 组件 MIT**（直读 `LICENSE`） | 基于 LSP 的语义代码检索与编辑工具包 |
| 上下文与 CLI | [`yamadashy/repomix`](https://github.com/yamadashy/repomix) | 30,150 · 2026-12-26 | MIT | 打包仓库为紧凑 LLM 上下文 |
| 编排与软件工厂 | [`openai/symphony`](https://github.com/openai/symphony) / [`strongdm/attractor`](https://github.com/strongdm/attractor) | 28,673 / 1,393 · 2026-09-15 / 03-17 | Apache-2.0 | 自主工单编排与 Graphviz DOT 非交互软件工厂规范（社区 CLI 实现 `danshapiro/kilroy` 225 stars，MIT） |
| 编排与软件工厂 | [`BloopAI/vibe-kanban`](https://github.com/BloopAI/vibe-kanban) / [`ParadevAI/Paradev`](https://github.com/ParadevAI/Paradev) / [`gastownhall/gastown`](https://github.com/gastownhall/gastown) / [`gascity`](https://github.com/gastownhall/gascity) | 29,081 / 17,724 / 19,202 / 1,714 · 2026-12-05 / 2026-12-26 / 2026-12-18 / 2026-12-26 | Apache-2.0 / MIT | 看板驱动、隔离 worktree 桌面与终端多 Agent 调度方案（Paradev 原名 `superset-sh/superset`） |
| 评测基准 | [`harbor-framework/harbor`](https://github.com/harbor-framework/harbor) | 8,431 · 2026-12-25 | Apache-2.0 | 原 `laude-institute/harbor`，当前运行 **Terminal-Bench 2.0** 的新主框架（旧仓 `harbor-framework/terminal-bench-1` 2,638 stars 为 1.x 旧线，已公告迁移） |
| 评测基准 | [`SprocketLab/slop-code-bench`](https://github.com/SprocketLab/slop-code-bench) | 397 · 2026-12-24 | MIT | 测量多轮需求演化下的代码腐化 |
| 代码驱动视频 | [`remotion-dev/remotion`](https://github.com/remotion-dev/remotion) | 81,665 · 2026-12-25 | **Remotion License 双轨许可**（直读 `LICENSE.md`：个人/非营利/评估期/3 人及以下营利公司免费商用，超过 3 人需 Company License） | React 编程生成视频（复现 Story Factory 思路的开源代表路线：Remotion + Playwright） |

## 证据边界

- `AI_POLICY.md`、`CONTRIBUTING.md`、`.github/VOUCHED.td` 头部与 `mitchellh/vouch` 五个核心 `.nu` 文件均为 2026-12-27 GitHub API 直读；未逐行核查 `mitchellh/vouch` `action/` 目录下的全部 YAML 配置，也未统计 `.github/VOUCHED.td` 中已担保/已谴责账号总数及启用 Vouch 前后的 PR 关闭率变化。
- 「低质量贡献增长 10 倍」属 Mitchell 在 PR `#10412` 中的个人估计，非第三方统计审计。
- 附表中 `oraios/serena` 与 `remotion-dev/remotion` 许可条款已直读根目录原件，其余仓库许可字段来自 GitHub API 识别。

## See Also

- [HumanLayer 协作工作台：多机 daemon 与 WSL2 试用](../agent-development-environments/humanlayer-collaboration-workspace.md) — Vouch 在 HumanLayer 仓库中的实际用法与 Factory 收购演进
- [Software Factory 防 Slop、验证边界与 Trash Mountain 教训](../software-factory/software-factory-slop-and-verification-limits.md) — 《No AI Slop Manifesto》与验证防线
- [AI Software Factory 概念与真工厂短名单](../software-factory/ai-software-factory-landscape.md) — OpenHands、Multica、Superplane 与 Mission Control 短名单对照
- [代码智能工具全景与选型](code-intelligence-tool-landscape.md) — CodeGraph、Semble、Graphify 与 SpannerCG 对照
