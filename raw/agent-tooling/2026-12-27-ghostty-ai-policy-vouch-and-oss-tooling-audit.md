# Ghostty AI_POLICY.md、现行 Vouch 机制与本会话核验的开源工具快照

> Source: ghostty-org/ghostty main 分支（https://github.com/ghostty-org/ghostty/blob/main/AI_POLICY.md、https://github.com/ghostty-org/ghostty/blob/main/CONTRIBUTING.md、https://github.com/ghostty-org/ghostty/blob/main/.github/VOUCHED.td、PR #10412 与 #10559）；mitchellh/vouch 仓库文件树、README 与源码（https://github.com/mitchellh/vouch）；各开源仓库 GitHub API 与根目录 LICENSE 原件核查（2026-12-27）
> Collected: 2026-12-27
> Published: 2026-02-15

## 一、Ghostty `AI_POLICY.md` 全文要点与背景（`ghostty-org/ghostty`，65,480 stars，MIT）

- 维护者：HashiCorp 联合创始人 Mitchell Hashimoto（Zig 编写的跨平台终端模拟器）。
- 出台动因（PR `#10412`，2026-01-22 合并）：Mitchell 指出 Agent 编程消除了原本限制低质量投稿的天然「努力成本 backpressure」（effort-based backpressure）；按他在 PR `#10412` 说明中的个人估计，低质量 Issue 与 PR 的数量相比以往增加了 10 倍甚至更多（"increased the 'bad' count by 10x if not more"），将验证成本转嫁给人类维护者。
- 亲 AI 立场声明（`AI_POLICY.md` 末尾「AI is Welcome Here」）：Ghostty 本身在大量 AI 协助下开发（仓库含 `AGENTS.md` 与 `.agents/`），严格条款并非反 AI，而是针对不合格的使用者（"It's the people, not the tools, that are the problem"）。`CONTRIBUTING.md` 同样写明允许用 AI 写代码、甚至通过反复追问 Agent 来吃透边界条件，但严禁没搞懂代码就提交 slop。
- **五条外部贡献者规则**（核心维护者已证明判断力，获豁免）：
  1. **必须披露全部 AI 使用**：注明所用工具（如 Claude Code、Cursor、Amp）与 AI 协助程度。
  2. **人必须彻底理解每一行代码**：脱离 AI 工具无法解释改动作用及对整体系统影响者不得提交。
  3. **Issue 与讨论须经人审校删减**：可用 AI 辅助，但必须由人查证并删去 AI 生成的冗长废话与噪音。
  4. **禁止 AI 生成媒体素材**：美术、图片、视频、音频一律禁止 AI 生成，仅允许文本与代码在守规前提下使用 AI。
  5. **公开谴责名单与永久封禁**：提交明显 AI 垃圾者将被列入公开谴责名单，屏蔽全部未来贡献，且名单可供其他项目采用。文中同时说明欢迎带新人开发者成长，但学习者不要用 AI 代写，维护者愿意直接帮扶。

## 二、从政策文档到现行 Vouch 自动拦截（`CONTRIBUTING.md` 与 `.github/VOUCHED.td`）

- 演进轨迹：2026-02-07 Mitchell 受 Pi（`badlogic/pi-mono`）启发开源 `mitchellh/vouch`；2026-02-15 通过 PR `#10559` 接入 Ghostty（初期方案为在 Issue 回复 `lgtm` 与 `denounce`），后续调整为当前 `main` 分支现行规则。
- **现行准入流程（`CONTRIBUTING.md`）**：
  - 首次贡献者（以及 Vouch 引入前曾贡献但未自动入表的老贡献者）须在 GitHub Discussions 的 **Vouch Request** 分类（`https://github.com/ghostty-org/ghostty/discussions/new?category=vouch-request`）发帖，简短、**用自己的话**说明想改什么和原因（禁止 AI 代写）。
  - 维护者认可后回复 **`!vouch`**，账号按字母序写入 `.github/VOUCHED.td`（每行一个无 `@` 用户名，可选 `platform:username`）。未获担保者提交的任何 PR 由机器人自动关闭。
- **现行谴责流程（`.github/VOUCHED.td`）**：
  - 维护者在讨论下回复 **`!denounce`** 或 **`!denounce [username]`**，账号以减号前缀（`-username` 或 `-platform:username`）记入公开名单，机器人自动关闭其后续全部 Issue、PR 等互动；文件格式平铺易解析，供信任 Ghostty 维护者判断的其他仓库复用。
- 外部复用例证：2026-10-26 `humanlayer/humanlayer` 同样启用了 Vouch（`.github/VOUCHED.td` 与 `vouch-app-token`）。

## 三、`mitchellh/vouch` 源码零 LLM 核查（5,258 stars，MIT，pushed 2026-10-11）

- 仓库共 59 个文件，主体实现为 Nushell 脚本（`vouch/lib.nu`、`cli.nu`、`file.nu`、`github.nu`、`codeowners.nu`）加 GitHub Actions（`check-pr`、`check-issue`、`check-user`、`manage-by-discussion`、`manage-by-issue`、`setup-vouch`、`sync-codeowners`）与 GraphQL 模板。
- 扫描五个核心 `.nu` 源码文件（`lib.nu` 7,776 字符、`cli.nu` 6,672 字符、`file.nu` 4,019 字符、`github.nu` 42,370 字符、`codeowners.nu` 1,339 字符）：仅包含本地名单文件解析与 GitHub REST/GraphQL API 调用，**不含任何 LLM / AI 模型调用或内容自动评分逻辑**。
- 信任判断全部由人类维护者完成，工具仅执行确定性名单维护与自动关闭动作。未逐行核查 `action/` 目录下的全部 YAML 定义。

## 四、本会话同步核验的相关开源工具与许可证原件快照（2026-12-27）

- **AI 代码归属与工程效能**：
  - `git-ai-project/git-ai`：3,091 stars，Apache-2.0，pushed 2026-12-21（开源 Git 扩展，代码行级绑定 Agent、模型与 prompt，支持跨 Git worktree 与 bash 修改追踪，对应自建 Code Survivorship 底座）。
  - `apache/devlake`：3,228 stars，Apache-2.0，pushed 2026-12-23（聚合 GitHub/GitLab/Jira/CI 计算 DORA 等指标）。
- **CLI 封装 MCP 与语义检索**：
  - `openclaw/mcporter`：5,190 stars，MIT，pushed 2026-12-25（将 MCP Server 封装为 TypeScript API 或轻量化 CLI 以节省上下文 Token）。
  - `oraios/serena`：32,542 stars，pushed 2026-12-23；直读根目录 `LICENSE` 确认为按组件分授许可——**Serena 应用本体 GPL-3.0-or-later，SolidLSP 组件 MIT**（合并分发整体受 GPL-3.0-or-later 约束，单独提取 SolidLSP 可按 MIT 使用）。
  - `yamadashy/repomix`：30,150 stars，MIT，pushed 2026-12-26（打包仓库为紧凑 LLM 上下文）。
- **多 Agent 编排与软件工厂参考实现**：
  - `openai/symphony`：28,673 stars，Apache-2.0，pushed 2026-09-15（将工单转为隔离自主实现运行的编排框架）。
  - `strongdm/attractor`：1,393 stars，Apache-2.0，pushed 2026-03-17（非交互式软件工厂 NLSpec，Graphviz DOT 定义流水线；社区 CLI 实现 `danshapiro/kilroy` 225 stars，MIT，pushed 2026-04-27）。
  - `BloopAI/vibe-kanban`（29,081 stars，Apache-2.0，pushed 2026-12-05）、`ParadevAI/Paradev`（原 `superset-sh/superset`，17,724 stars，MIT，pushed 2026-12-26）、`gastownhall/gastown`（19,202 stars，MIT，pushed 2026-12-18）与 `gastownhall/gascity`（1,714 stars，MIT，pushed 2026-12-26）。
- **代码演化与终端基准**：
  - `SprocketLab/slop-code-bench`：397 stars，MIT，pushed 2026-12-24（SlopCodeBench，测量多轮需求演化下的代码腐化）。
  - `harbor-framework/harbor`（原 `laude-institute/harbor`）：8,431 stars，Apache-2.0，pushed 2026-12-25，当前运行 **Terminal-Bench 2.0** 的新主框架；旧仓 `harbor-framework/terminal-bench-1`（2,638 stars，Apache-2.0，pushed 2026-07-11）为 1.x 旧线，README 公告新用户迁移至 Harbor。
- **代码驱动视频渲染**：
  - `remotion-dev/remotion`：81,665 stars，pushed 2026-12-25；直读根目录 `LICENSE.md` 确认为 **Remotion License 双轨许可**——个人、非营利组织、评估期及 3 人及以下营利公司可免费商用，超过 3 人的营利组织须购置 Company License（开源界复现 Story Factory 思路的代表路线为 Remotion + Playwright）。
