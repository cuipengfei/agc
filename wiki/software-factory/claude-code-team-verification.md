# Claude Code 团队验证体系与 39 项可靠性核对表边界

> Sources: Addy Osmani (claude.dev), 2026-11-16; Medium / JIN, 2026-11-17; 公开渠道核查记录, 2026-12-17
> Raw: [Claude Code 验证体系原文摘录与 39 项核对表核查](../../raw/software-factory/2026-11-16-anthropic-claude-code-verification.md)
> Updated: 2026-12-17

## Overview

Anthropic 的 Claude Code 团队由 Claude 编写并审查约 90% 的代码。面对这一产出速度，团队把工程师的工作从逐行读 diff 转为定义验收标准并运行自动化证据闭环：没有验证闭环时，一个人只能盯 1 到 2 个 Claude；有了验证闭环，可以并行驱动数十甚至数百个。在结构化文件生成的内部测试中，另设独立 grader 对照 rubric 检查产出，使任务成功率相对标准提示循环最高提升 10 points，难题收益最明显（该数字限定于这一内部任务，不是所有编码场景的通用统计）。

## 两种需要避开的测试失效模式

- **Flaky tests**：测试偶发失败会训练 agent 反复重试刷通过，而不是修复失败代码。
- **Slow tests**：测试过慢会迫使 agent 减少验证频次、把更多改动打成大包一起测，加大定位故障难度；较重的测试更适合放在提交前的阶段执行。

## 三类优先投入的测试

1. **End-to-End (E2E) tests（首选）**：模拟真实用户流程（如加购物车、结账、进入确认页），很难糊弄，且失败证据比单测更具体（单测可能只报 `Error: Timeout after 30 seconds`，E2E 能提供截屏与具体故障说明）。团队为 agent 接通真实运行环境：Web 用 Claude Chrome extension 或 CDP，移动端用 iOS/Android MCP 或模拟器，桌面端用 computer use，后端本地拉起服务发真实请求，并维护面向用户视角的 Feature Map（路径、快捷键、selectors 与预期结果）同时充当实现指引和评分标准。
2. **Property tests（属性测试）**：先写不可破坏的性质，再用 `fast-check`（JS/TS）、`Hypothesis`（Python）或 `proptest`（Rust）生成数千组输入尝试反驳。原文列出四类通用属性：Round-trip encoding、Invariants、Idempotency、Equivalence。由于随机输入不带编写代码的同一 agent 的思维盲区，适合在规范与线上实际脱节的重构中保底。
3. **Differential tests（差异测试）**：在大规模迁移且预期行为不变时，把旧系统当作 oracle，向新旧两套系统喂入相同的随机输入或抽样生产流量，发现差异即视为 bug 或破坏性变更；实操上需先归一化空白字符等无关噪声，并维护已批准差异清单（list of approved changes）。

原文未提及 mutation testing。

## 团队日常验证与规则治理

- **`verify` skill 实跑**：在仓库 `.claude/skills/` 下放置贴近相关模块的 `verify` skill，写明启动应用和冒烟测试方法；Claude 提交前自动调用，且团队持续压测与提速该 skill。
- **三轮自修上限与 code owner 自写检查**：测试失败后由 Claude 尝试修复，若连续 3 轮仍未通过则立即停手拉入人工。检查逻辑由代码负责人编写并调优；拉人介入时必须明确说明触发原因，不让人从原始 diff 反推。
- **单一主审查员多轮继承上下文**：团队不靠叠加更贵的第二个审查员，而是通过 `REVIEW.md` 调优主审查员，且每轮审查继承前几轮的上下文与失败记录。
- **规则与待审代码隔离**：Code Review 永远从 base / default 分支读取 `REVIEW.md`，绝不采纳 PR 自身分支里的规则修改；审查绑定具体 commit SHA，审查期间若继续推送新 commit 则当前审查作废；开 PR 前先在本地通过测试、构建与 linter（通过 hook 或 `/goal` 约束），省去无谓的共享 CI 消耗。
- **分阶段启用 commit gate**：每次 commit 均打上验证标记（含 `"none"`，方便检索未验证提交）。commit gate 检查会话是否运行过 `/code-review` 或 `/verify`，按 `off` -> `observe` -> `enforce` 推进：`observe` 仅记录不拦截以便排查误报；`enforce` 允许在 commit message 写明绕过说明，且同一会话连续拦截 2 次后第 3 次放行，防止 agent 卡死。
- **考核审查员本身**：团队持续追踪合并后回滚率、维护者合并前打回率与规模匹配的稳定干净提交对照集；正式评测通过还原历史事故 PR 审查时的仓库状态、对照单句标准答案（one-sentence answer key）打分，并隔离 tuning set 与 fixed test set。召回率按 raw findings、post-verification、final review 三阶段分别计量，避免真 bug 在中间过滤流失；问题按 `Important`、`Nit`、`Pre-existing` 分级，历史遗留不归责当前作者。
- **漏网 bug 转规则与定期清理**：
  - 通道一：从人工审查评论和 PR 回滚中提取至少在 2 个 PR 出现且可从 diff 识别的模式，交由 `Three agents` 尝试推翻，通过后由人类审阅合入。
  - 通道二：拿 `three bug finders`（原文未具名具体工具）重跑关联历史事故的 PR，若至少 2 个检出且属于 small diff 的漏报，则补成 `REVIEW.md` 规则。
  - Flaky test 纪律：禁止跳过、禁止加 `sleep`、禁止重试刷绿；找不到根因就删除测试并写明原因；测试套件、验证步骤与 `.md` 规则文件定期清理防膨胀。

## 39 项可靠性核对表的结构与公开边界

团队维护一份 39 项可靠性核对表，每项由三部分组成：可从 diff 识别的触发器、具体检查动作、以及对应的历史事故或 PR 链接。Claude 读完 diff 后只激活命中的条目（通常 3 到 10 条），无需人记忆全部历史故障。

公开渠道核查（2026-12-17）表明，**该清单完整内容未公开，全网仅见原文举出的 1 条例证**：

- **唯一公开条目**：`--resume loads old transcripts`（当会话存储或消息类型发生变化时，检查新字段在加载不含该字段的旧记录时能否安全兼容）。
- **核查覆盖范围**：`claude.dev` 2026-11-16 原文、Addy Osmani X 文章与 10 月代码审查姊妹篇、`anthropics/claude-code` 公开仓库（无 `REVIEW.md`，`.claude/commands/` 仅含 `commit-push-pr.md`、`dedupe.md`、`triage-issue.md`，`reliability` 代码搜索 0 命中）、Claude Code 官方文档、Hacker News 原帖（Algolia 口径：300 分、42 条评论）、GitHub/Sourcegraph 与 Google 原生搜索。Medium 上 JIN（2026-11-17）亦在索引摘录中明确指出完整 39 条清单与对应事故均未公开。
- **未查尽边界**：Addy Osmani 在 AI Engineer 大会的 18 分钟视频字幕抓取为空；X 完整回复串受限于搜索引擎收录；grep.app 遇 Vercel 验证页；Tavily 遇限额。

## See Also

- [Verification Engineering：六级完成度与 maker/checker 工作流](verification-engineering-levels-of-done.md)
- [Factory Gate 参照标准](factory-gate-reference.md)
- [PBT、差异测试与 Golden Fixture 工程实践](../software-testing/pbt-differential-testing-and-golden-fixtures.md)
- [四层 Harness 防线：2026 年一线工程实践与行业数据](../harness-engineering/four-layer-harness-defense-2026-industry-survey.md) — 面向外部用户的 GitHub PR 套件 Claude Ship 对照（与本文内部研发体系属不同产品）
