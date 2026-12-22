# Agentic Awesome Skills（AAS）与上游溯源链

> Sources: sickn33/agentic-awesome-skills, 2026-12-22; rmyndharis/antigravity-skills, 2026-12-22; wshobson/agents, 2026-12-22; 本机 skill 目录比对, 2026-12-22
> Raw: [2026-12-22-aas-and-antigravity-skills-audit.md](../../raw/agent-tooling/2026-12-22-aas-and-antigravity-skills-audit.md)
> Updated: 2026-12-22

## Overview

`sickn33/agentic-awesome-skills`（简称 AAS，原名 `antigravity-awesome-skills`，2026-12-22 为 `54093` stars）收录 `3899` 条 agent skill。综合 `source`、`license_source`、`license_attribution` 核验后，有 `2732` 条（`70.1%`）能提取出 `621` 个外部 GitHub 仓库；搬入量第一的供稿源 `rmyndharis/antigravity-skills`（`303` 条）本身移植自 `wshobson/agents`（`44031` stars），形成两道搬运链。与本机 `231` 条去重 skill 比对，同源命中为 `19` 条（计入 `writing-skills` 为 `20` 条，低于 9%）。

## AAS 构成、来源口径与风险分布（v22.9.0）

基于 `skills_index.json`（`3899` 条、`132` 个原标签，`CATALOG.md` 生成于 `2026-12-21T16:55:45.000Z`）：

- **按 `source` 字段原值**：`community` `1557` 条、`self` `757` 条、`personal` `35` 条、`official` `20` 条、`original` `6` 条，其余为直接填写的外部仓库 URL 或具名来源。
- **按外部 GitHub 仓库提取口径**（联合 `source`、`license_source`、`license_attribution` 并排除 AAS 自身）：
  - 提取出外部 GitHub 仓库：`2732` 条（`70.1%`，`621` 个唯一外部仓库），其中含 `source` 原值为 `community` 的 `1178` 条（例如 `3d-games` 的 `license_source` 指向 `vudovn/ag-kit`）及 `source` 原值为 `self` 的 `32` 条。
  - 未提取出外部 GitHub 仓库的其余 `1167` 条（`29.9%`），按 `source` 原值分布为：`self` `725`（`18.6%`）、`community` `379`（`9.7%`）、`personal` `35`（`0.9%`）、非 GitHub 具名来源 `18`（`0.5%`）、`original` `6`（`0.2%`）、`alias` `3`（`0.1%`）、`official` `1`（`0.0%`）。
- **字段归属语义注意**：抽查 `license_attribution` 可见，`self`、`personal`、`original` 及未提炼出外部 GitHub 仓库的 `community` 条目中，包含大量社区作者通过 PR 直接提交到 AAS 的原创或改编指南（例如 `360-feedback-system` 标 `self` 但来自 `PR #1688`，`00-andruia-consultant` 标 `personal` 由 `Andruia` 在 `PR #130` 提交，`explain-like-socrates` 标 `original` 由 `tejasashinde` 在 `PR #270` 提交，`007` 标 `community` 由 `ProgramadorBrasil` 在 `PR #217` 提交并署名为 `renat`），因此不可将 `self`/`personal`/`original` 简单合并为单一维护者自写，也不可将剩余 `379` 条 `community` 直接定性为无上游。
- **风险标注**：`critical` `2088` 条（`53.6%`）、`safe` `1544` 条（`39.6%`）、`offensive` `151` 条（`3.9%`）、`none` `98` 条（`2.5%`）、`unknown` `18` 条（`0.5%`）。
- **分发变更**：npm 分发已停用（`#3002`），当前走 GitHub 或本地安装。
- **九大板块**（合计 `3899` 条）：代码工程与通用开发 `931`（`23.9%`）、3D/游戏开发、音视频动效与内容创作 `510`（`13.1%`，含 `276` 条 `uncategorized`）、商业、数据科研与垂直行业 `485`（`12.4%`）、工作流、自动化与办公效率 `363`（`9.3%`）、云平台、DevOps 与运维 `352`（`9.0%`）、营销、SEO 与增长 `350`（`9.0%`）、AI/ML、Agent 编排与元技能 `331`（`8.5%`）、前端、Web 与 UI 设计 `290`（`7.4%`）、安全攻防、审计与逆向 `287`（`7.4%`）。

## 本机覆盖边界

扫描本机 6 个目录（`managed` `23`、`agents` `177`、`claude` `185`、`codex` `36`、`opencode` `20`、`agc` `8`），去重后共 `231` 条：

- **同源命中（`19`–`20` 条）**：主力来自 `mattpocock/skills`（本机 `35` 条，AAS 收 `19` 条，重合 `16` 条，含停在旧名的 `to-prd`/`to-issues` 对应本机 `to-spec`/`to-tickets`），另加 `agy-delegate`、`i-have-adhd` 与改名后的 `andrej-karpathy`（对应 `karpathy-guidelines`），以及 `writing-skills`。
- **撞名异源（`7` 条）**：`code-review`、`teach`、`unslop`、`codebase-onboarding`、`skill-creator`、`skill-installer` 与本机空壳 `claude-api`。
- **未覆盖主力组**：`backnotprop/pstack`（`59`）、`self:omp-managed`（`23`）、`cuipengfei/prompts`（`18`）、`hughyau/qiushi-skill`（`11`）、`self:agc-project`（`8`）、`dietrichgebert/ponytail`（`6`）、`humanlayer/skills`（`5`）、`alibaba/open-code-review`（`2`）。

## 量星倒挂与 `wshobson/agents` 溯源链

AAS 搬入条数与上游星数呈明显倒挂：

- **十万星以上大仓多为抽样**：`mattpocock/skills`（`355226` stars）收 `19` 条，`obra/superpowers`（`342197` stars）收 `14` 条，`anthropics/skills`（`210805` stars）收 `3` 条，`addyosmani/agent-skills`（`126222` stars）收 `24` 条，`heygen-com/hyperframes`（`111965` stars）收 `8` 条；整包搬入的高星仓集中在 `ComposioHQ/awesome-claude-skills`（`82073` stars，`75` 条）、`coreyhaines31/marketingskills`（`67777` stars，`45` 条）、`zhaoxuya520/reverse-skill`（`46708` stars，`43` 条）、`elementalsouls/Claude-BugHunter`（`40325` stars，`82` 条）、`gamedev-skills/awesome-gamedev-agent-skills`（`17299` stars，`80` 条）。
- **两道搬运链**：`rmyndharis/antigravity-skills`（`2378` stars，MIT，创建于 `2026-01-17T20:49:33Z`，`307` 条目录、AAS 收 `303` 条）是 AAS 最大供稿源；其 README 写明内容移植自 `wshobson/agents`（`44031` stars，MIT，已原生支持 Claude Code、Codex CLI、Cursor、OpenCode、Antigravity CLI、GitHub Copilot 与 Pi）。
- **Antigravity 专属性核验**：在 `rmyndharis/antigravity-skills` 的 `catalog.json`（`307` 条）中，只有 `antigravity-skills-manager`（`1` 条）提及 `antigravity`；抽查 `python-pro` 与 `conductor-implement` 正文均出现 `0` 次，`python-pro` 头部元数据仍保留 `model: opus`。推断「Antigravity」命名主要借工具热度与默认安装路径包装，正文仍为跨宿主通用 Markdown 指令。

## 聚合仓审计方法边界

- 追溯上游归属时须同时读取 `source`、`license_source` 与 `license_attribution`，并按字段原值区分「未提取出外部 GitHub 仓库」与「无上游/维护者原创」。
- 评估本地覆盖率时须同时排查撞名异源、旧名快照与更名项，避免高估或漏算。

## See Also

- [skills CLI 性能模型](skills-cli-performance-model.md)
- [awesome-harness-engineering 五个同名仓库对比](../github-repo-analysis/awesome-harness-engineering-list-ranking.md)
