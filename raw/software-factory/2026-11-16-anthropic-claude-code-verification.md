# How the Claude Code team thinks about verification（原文摘录与 39 项核对表核查）

> Source: https://claude.dev/blog/how-the-claude-code-team-thinks-about-verification/ (Addy Osmani, claude.dev); 公开渠道核查（2026-12-17，含 Medium / JIN 索引摘录与 HN Algolia 记录）
> Collected: 2026-12-17
> Published: 2026-11-16

## 一、claude.dev 原文关键摘录（Addy Osmani, Nov 16, 2026）

### 规模与验证闭环收益

- "On the Claude Code team, the vast majority of our code (~90%) is written and reviewed by Claude. At this scale, how we equip our agents to verify their work with evidence becomes extremely important."
- "Without them, you can really only run one or two Claudes at a time, because you have to check everything yourself. With them, you can run dozens or hundreds in parallel."
- "In internal testing around structured file generation, having a separate grader check Claude's work against a rubric improved task success by up to 10 points over a standard prompting loop, with the largest gains on the hardest problems."
- "What was once expensive to verify (tests, benchmarks, specs, real end-to-end runs) is now cheap to request from an agent. ... once generated, these tests and benchmarks run as software so they can be run frequently without using many additional tokens."
- 重复错误闭环：若 agent 反复失败某项检查（例如检查日志是否打印用户数据），可通过 hook 或在 `CLAUDE.md` 中写明确规则阻止再犯。

### 两种需要避开的测试失效模式

- **Flaky tests**："If your tests are flaky you'll train the agent to run them again rather than fixing the failing code."
- **Slow tests**："If your tests are slow, the agent will do fewer tests across batches which can make pinpointing issues difficult. Heavier tests are best deployed before you've committed the changes."

### 三类最值得投入的测试

1. **End-to-End (E2E) tests（首选）**
   - 模拟真实用户流程（如加入购物车、结账、跳转到确认页），很难糊弄：要么整个功能跑通，要么没通。
   - 失败证据丰富：单测可能只显示 `Error: Timeout after 30 seconds`，而 E2E 测试可以给出截屏和具体故障描述。
   - 给 agent 真实运行环境的「手和眼」：Web 用 Claude Chrome extension / CDP，移动端用 iOS/Android MCP 或模拟器，桌面端用 computer use，后端本地拉起服务发真实请求。
   - 维护 Feature Map（从用户视角列出路径、快捷键、selectors 与预期结果），同时充当实现指引和评分标准（grading rubric）。

2. **Property tests（属性测试）**
   - 先写出认为不可破坏的性质（statement），再用测试库（JS/TS 用 `fast-check`，Python 用 `Hypothesis`，Rust 用 `proptest`）生成数千组输入尝试反驳。
   - 四类通用属性：
     - **Round-trip encoding**：编码 X 再解码必须还原为 X（同样适用于解析与序列化）。
     - **Invariants**：永远必须为真的条件，如「账户余额不能变为负数」。
     - **Idempotency**：迁移、归一化、重试等操作执行两次与执行一次效果相同。
     - **Equivalence**：优化后的代码与朴素但正确的参考实现产生相同结果。
   - 优势：输入不带有编写代码同一个 agent 的偏见；在规范已与生产实际脱节的重构场景下尤为有用。

3. **Differential tests（差异测试）**
   - 适用于大规模迁移且行为预期保持不变的场景：把旧系统作为 oracle，向新旧系统喂入完全相同的随机输入或抽样生产流量，结果不同即为 bug 或破坏性变更。
   - 实操要点：归一化无关噪声（如空白字符），并维护一份已批准差异清单（list of approved changes）。

### Claude Code 团队日常验证实践

- **Verification means running the change**：在仓库 `.claude/skills/` 下放置名为 `verify` 的 skill（尽量靠近相关代码），写明如何启动模拟器、本地拉起服务并执行端到端冒烟测试；Claude 在提交前自动调用，且团队持续压测和优化 `verify` skill。
- **Failing tests require human attention**："If a check is still failing after three rounds, Claude stops and brings in a human."
- **Code owners write their own checks**：由代码负责人编写并调优检查，直到它能标出负责人自己会标出的问题；拉入人工审查时必须说明触发原因，避免人从原始 diff 反推。
- **Reliability checks trigger on the diff**："We maintain a reliability checklist with 39 items, each with a trigger that can be read from a diff, a check, and the incidents or PRs behind it. One is '--resume loads old transcripts.' When session storage or message types change, we ask whether a new field loads safely, since older transcripts won't have it. Claude reads the diff and checks only the items whose trigger matches--usually 3 to 10--so nobody has to memorize past outages."
- **One reviewer, multiple rounds**：不靠叠加更贵的第二个审查员，而是用 `REVIEW.md` 调优主审查员；多轮审查与验证继承前面轮次的上下文与失败记录。
- **Changes can't modify their own checks**：
  - Code Review 永远从 base / default 分支读取 `REVIEW.md`，绝不读 PR 自身分支的改动。
  - 审查绑定具体 commit SHA；审查期间若继续 push 新 commit，正在进行的审查作废。
  - 便宜检查先在本地跑：开 PR 前 Claude 本地跑测试、构建、linter（通过 hook 或 `/goal` 约束）。
- **Start a new gate in observe mode**：
  - 每次 commit 打验证标记（包含 `"none"`，便于查询未验证提交）。
  - commit gate 检查会话是否包含 `/code-review` 或 `/verify`，分 `off`、`observe`、`enforce` 三态。
  - `observe` 模式只记录会被拦截的提交以便排查误报；`enforce` 模式下允许在 commit message 写明绕过理由，且同一会话连续拦截 2 次后第 3 次放行（避免 Claude 卡死）。
- **Test your checks on what actually matters**：
  - 追踪合并后回滚率（reverts）、维护者合并前打回率、以及规模匹配的长期稳定干净提交对照集。
  - 正式评测：还原历史事故 PR 审查时的仓库状态，配单句标准答案（one-sentence answer key）；仅准确描述目标 bug 才得分；用稳定合并提交作对照防过度告警；tuning set 与 fixed test set 隔离。
  - 分三阶段单独测召回率：raw findings、post-verification、final review，防止已发现的真 bug 在过滤中丢失。
  - 严重度分级：`Important`（必修）、`Nit`（小建议）、`Pre-existing`（历史遗留，不归责当前作者）。
- **Turn misses into rules**：
  - 通道一：从人工审查评论与 PR 回滚中提取高频问题，须至少在 2 个 PR 中出现且可从 diff 识别；由 `Three agents` 尝试推翻候选规则，通过后由人类在 PR 中审阅批准。
  - 通道二："replaying three bug finders against a PR that is associated with a known incident. If at least two find the bug, it's a detectable bug. If the bug is missed on a small diff, this is a gap that is worth turning into a rule in REVIEW.md."（原文未具名是哪三个工具）。
  - Flaky test 纪律：禁止跳过、禁止加 `sleep`、禁止重试刷绿；找不到根因就删除该测试并写明删除原因。
  - 定期清理测试套件、验证步骤与 `.md` 规则文件，防止只增不减。

## 二、39 项可靠性核对表公开渠道核查记录（2026-12-17）

- **原文边界**：`claude.dev` 2026-11-16 博文仅公开 1 条具体条目（`--resume loads old transcripts`），未公开其余 38 条，也未写明该核对表存放的具体文件名或仓库是否公开；文中未提及 mutation testing。
- **多渠道核查结果**：
  - Addy Osmani X 文章（`https://x.com/addyosmani/article/2122590683055993308`）与 blogs 全文一致；其 10 月姊妹篇（`https://x.com/addyosmani/article/2114604912520921136`）未提及该 39 项核对表。
  - `anthropics/claude-code` 公开仓库无 `REVIEW.md`，`.claude/commands/` 仅含 `commit-push-pr.md`、`dedupe.md`、`triage-issue.md`，代码搜索 `reliability` 为 0 命中。
  - Hacker News 原帖（Algolia 口径：300 分、42 条评论）与 Claude Code 官方文档均未列出完整 39 条。
  - Google 原生搜索（覆盖全网、GitHub、Gist、X、Reddit、HN）结果：Medium 上 JIN（2026-11-17，`https://medium.com/jin-system-architect/how-the-claude-code-team-verifies-ai-written-code-from-39-reliability-checks-to-a-self-correcting-a96d532bbb5b`）在索引摘录中明确写出："As summarized, the full list of 39 is not published, and neither are the specific incidents or PRs behind each item." 其余解读（OPC Community、Superpower Daily、clauding.de、ben-chen.com、nosov.ai 等）均仅转述 `--resume` 这 1 条例证。
- **未查尽项**：Addy Osmani 在 AI Engineer 大会的 18 分钟视频字幕抓取返回空；X 完整回复串受限于搜索引擎收录；grep.app 遇 Vercel 验证页；Tavily 遇限额。
