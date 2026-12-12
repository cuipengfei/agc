# 大 AI Diff 审查工具、导览界面与可视化实测摘录

> Source: 2026-12-11/12 官方仓库、文档与 GitHub API 实时查询
> Collected: 2026-12-11
> Published: Unknown

以下为会话中实际查询 GitHub 星数、直读官方 README/文档后保留的摘录。星数为 2026-12-11 至 2026-12-12 快照。闭源产品无公开仓库与开源星数，单独注明。

## 星数与开源状态

| 工具 | 仓库 | 星数 | 开源状态 |
|---|---|---:|---|
| Difftastic | `Wilfred/difftastic` | 26,430 | 开源 |
| Plannotator | `backnotprop/plannotator` | 17,195 | 开源 |
| Hunk | `modem-dev/hunk` | 9,982 | 开源 MIT |
| Trail of Bits skills | `trailofbits/skills` | 8,767 | 整套安全技能仓总星数 |
| Entire CLI | `entireio/cli` | 5,411 | 开源 Go |
| Crit | `tomasz-tomczyk/crit` | 1,405 | 开源 |
| Showboat | `simonw/showboat` | 1,271 | 开源 Go |
| orwa-mahmoud/nightshift | `orwa-mahmoud/nightshift` | 711 | 开源 Shell 插件 |
| antfu/pulls.review | `antfu/pulls.review` | 641 | 开发中 |
| mattpocock/skills | `mattpocock/skills` | 345,113 | 开源 |
| Jujutsu | `jj-vcs/jj` | 32,864 | 开源 |
| GitHub Spec Kit | `github/spec-kit` | 155,205 | 开源 |
| pstack | `backnotprop/pstack` | 6,899 | 开源 |
| Graphite CLI | 商业产品 | 无 | 闭源 |
| Devin Review | 无公开仓库 | 无 | 闭源免费产品 |
| Linear Diffs / Reviews | 无公开仓库 | 无 | 闭源商业 SaaS |
| CodeRabbit Explain | 无公开仓库 | 无 | 闭源商业 SaaS |
| Pyor 主应用 | `Pyor-review/pyor-cli` 辅助 CLI 3 stars | 3 | 桌面/网页主应用闭源 |
| Stage CLI | `ReviewStage/stage-cli` | 280 | 开源；托管版 2026-07-31 停运 |
| AkaraChen/guided-review | `AkaraChen/guided-review` | 4 | 开源 |
| ContextTrace | `aneskurtovic/ContextTrace` | 0 | 极早期个人工具 |
| AgentLens | `agent-lens/agent-lens-bench` | 11 | 开源 |
| keskinonur/nightshift | `keskinonur/nightshift` | 0 | 早期个人脚本，2026-04 后未更新 |
| Factory Gate / backlog-loop | `goossaert/backlog-loop` | 0 | 个人参考实现 |
| Playwright | `microsoft/playwright` | 102,346 | 开源 |

## 关键工具入口与能力

Difftastic: https://github.com/Wilfred/difftastic ; https://difftastic.wilfred.me.uk/zh-CN/ ; https://difftastic.wilfred.me.uk/git.html
- 基于语法树（tree-sitter）的结构化 diff 渲染器，支持 30 多种语言。
- 纯本地确定性算法，不用 LLM；输出只给人看，不能生成给 `git apply` 用的补丁。
- 安装：`brew install difftastic`，或 https://github.com/Wilfred/difftastic/releases/latest 下载 Linux x86_64 压缩包。

Plannotator: https://github.com/backnotprop/plannotator ; https://plannotator.ai/code-review/ ; https://plannotator.ai/sem-jiff/
- 本地浏览器审查层，支持 Claude Code、OMP、Codex、OpenCode、Copilot 等多宿主。
- Guided Review 按重要性把 changeset 分章，章概览与真实可批注 diff 并排。
- `sem-jiff` 是重构意图分类器，给改动贴 `MOVED`、`RENAMED`、`REFORMATTED`、`EXTRACTED`、`INLINED`、`EDITED` 标签，支持 12 种语言（TS/TSX/JS、Python、Go、Rust、Java、C#、PHP、Ruby、Kotlin、Swift）。
- 纯语法树比对不用 LLM；规则拿不准的候选重构可可选接入 Jev / Clef 判别模型。

Hunk: https://github.com/modem-dev/hunk ; https://hunk.dev/docs/agents/review-with-an-agent/
- 终端与本地浏览器 diff 查看器，OpenTUI + Pierre diffs，支持 `hunk diff --watch` 与 `hunk diff --web`。
- 安装：`curl -fsSL https://hunk.dev/install.sh | sh`；配套 skill：`npx skills add modem-dev/hunk -g --skill hunk-review`。
- 基础界面不用 LLM；agent 用 `hunk-review` skill 写内联备注时用你自己的 coding agent。
- Thoughtworks Technology Radar 2026-11-04 首次发布，Assess 环：https://www.thoughtworks.com/en-us/radar/tools/hunk

Trail of Bits `review-walkthrough`: https://github.com/trailofbits/skills/tree/main/plugins/review-walkthrough ; https://blog.trailofbits.com/2026/12/08/a-patching-playbook-built-from-500-merged-fixes/
- 把已提交分支整理成单文件交互式 HTML 步骤导览，含风险分级、代码行锚点、阅读进度条。
- 渲染器校验所有步骤拼回去必须完整保留原 diff，且每条问题指的行号必须真实存在。
- 组织内容与写设计解释依赖你的 coding agent（LLM）；Python 3.11 渲染与校验不用 LLM。
- 官方提供 Claude Code 与 Codex 插件市场入口；本质是标准 `SKILL.md` 加无第三方依赖渲染器。

Entire CLI: https://github.com/entireio/cli ; https://docs.entire.com ; https://docs.entire.com/agents/agent-integration-protocol/overview
- 前 GitHub CEO Thomas Dohmke 创办；通过 agent hooks 与 Git hooks 把提示词、对话、工具调用和行级归属存进 `refs/entire/checkpoints/...`（Checkpoint），多条汇总成 Trail。
- 安装：`curl -fsSL https://entire.com/install.sh | bash`。
- 内置 9 家适配器：Claude Code、Codex、Cursor、Copilot CLI、OpenCode、Antigravity、Factory AI Droid、Pi、Vogon。
- 本地 Checkpoints 留痕不用 LLM；Trails 审查面板与 `dispatch` 汇总使用 Entire 平台评估 agent 或本地 agent CLI。
- 官方 README 提醒：会话完整记录默认会随 `git push` 以 checkpoint refs 传到 Git 远端；公开仓库应改推私有仓或关掉推送。
- Thoughtworks Radar 2026-04-15 首次发布 Assess，2026-11-04 更新后仍是 Assess：https://www.thoughtworks.com/en-us/radar/tools/entire-cli

Showboat: https://github.com/simonw/showboat ; https://simonwillison.net/2025/Dec/18/code-proven-to-work/
- `showboat init` 建文档、`showboat note` 写解释、`showboat exec` 真跑命令并把真实输出抓进文档、`showboat image` 贴截图。
- `showboat verify demo.md` 重跑所有命令并逐行比对输出；`verify` 会跳过图片块，截图仍需人工核看。
- 纯工具执行，不用 LLM；文档文字由 agent 写。

Devin Review: https://cognition.com/blog/devin-review ; https://docs.devin.ai/work-with-devin/devin-review
- 免费无注册审查 GitHub PR；按逻辑关系重排跨文件代码块，自动标记复制和搬移。
- 2026-01 发布；文档明确说明受 GitHub 过大 diff 截断限制，自动生成文件可能跳过分析。

Linear Diffs / Reviews: https://linear.app/now/code-review-should-be-fast ; https://linear.app/now/reviewing-code-in-the-agent-era
- Guided Review 固定三段阅读顺序：核心变化 → 后续影响 → 辅助与胶水代码；把需求工单和客户反馈贴在代码旁边。

CodeRabbit Explain（原 Change Stack）: https://www.coderabbit.ai/blog/introducing-change-stack-the-first-ai-native-code-review-interface ; https://docs.coderabbit.ai/change-stack
- 先按独立意图分组，再按依赖排成叠层；三栏同步导航、diff 和逐范围解释，附时序图/状态机/ER 图与 semantic diff。
- 现行文档标为 preview；只覆盖其分析范围内的文件，重跑可能改变分组。

TypeBack: https://typeback.dev/
- 免费 VS Code 扩展，官网标为 Coming soon，支持 Claude Code / Copilot / Codex / Pi。
- agent 改过的每个 hunk 进侧栏队列，不阻塞 agent；用 Predict、Trace、Spot the bug、Type it back 考开发者。
- 超过 20 个 hunk 或 600 行的大改动会合成一张 Large change 卡；`git commit` 时提交信息里记 `Reviewed-by-human`。

## LLM 参与分界（会话中实测/文档核对结论）

- Difftastic：完全不用 LLM。
- Hunk：基础界面不用 LLM；内联改动理由靠你自己的 coding agent。
- Trail of Bits `review-walkthrough`：LLM 负责分步骤、写设计解释与风险发现；Python 渲染与行号校验不用 LLM。
- Plannotator `sem-jiff`：语法树标签不用 LLM；可选外部判别模型处理拿不准的候选重构。
- Entire CLI：本地 Checkpoints 不用 LLM；Trails 审查面板与摘要用 LLM。
- Devin Review / Linear / CodeRabbit / Pyor：分组、解释、图表或摘要依赖各自服务端的 LLM 或分析管线。

## Thoughtworks Radar 核对

访问 `https://www.thoughtworks.com/en-us/radar/tools/<slug>` 核对：
- `entire` 与 `hunk` 页面返回 HTTP 200，时间线 ring 均为 Assess。
- Plannotator、Crit、Stage CLI、Showboat、TypeBack、AgentLens、ContextTrace 对应 slug 返回 301，跳回 `/radar/tools`。
- Radar 是 Thoughtworks 基于项目经验的观点清单，不是基准测试；环位高低不等于工具质量高低。
