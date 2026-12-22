# info-tracker 2026-12-22 运行记录：Copilot 5.6/GPT-Ada、OpenCode Go 限额调整与上游发布

> Source: `.agents/skills/info-tracker/state/runs/20261222T152723.898934Z.json`（全量）、`20261222T152804.210561Z.json`（`Yeachan-Heo/oh-my-codex` 补采）、`20261222T153332.244750Z.json`（`github_copilot_changelog` 补采）与 `.agents/skills/info-tracker/state/opencode-go-pricing-monitor/pricing.baseline`
> Collected: 2026-12-22
> Published: 2026-12-22

## 1. 四源运行状态汇总

- `releases`：全量运行于 2026-12-22T15:27:23Z 抓到 8 仓增量，唯独 `Yeachan-Heo/oh-my-codex` 报 GitHub API `EOF` 错误；随后单独重跑 `--source releases --repo Yeachan-Heo/oh-my-codex` 成功补齐 `v0.27.2`–`v0.27.7`（6 条）。总计 9 个仓库有新发布，其余 5 仓（`headroomlabs-ai/headroom`、`PrimeIntellect-ai/prime-agent`、`deepseek-ai/deepseek-harness`、`Gaurav-Gosain/tuios`、`Gaurav-Gosain/sip`）0 变化：
  - `can1357/oh-my-pi`：`v19.8.7`–`v19.8.9`（3 条，详见 `raw/omp/2026-12-22-omp-release-19-8-7-to-19-8-9.md`）。
  - `anthropics/claude-code`：`v2.1.354`–`v2.1.355`（2 条，`https://github.com/anthropics/claude-code/releases/tag/v2.1.354`）：新增 Claude Opus 5.6（`claude-opus-5-6`，1M context，`$4/$20` per Mtok）与 Claude Sonnet 5.6（`claude-sonnet-5-6`，1M context，`$2/$10` per Mtok），作为多数套餐/provider 默认模型；原 5.5 账号选择迁往 5.6，effort 重置为 medium 需重设 `/effort` 或 `/autocompact`；企业版默认关闭；`v2.1.355` 为例行修复。
  - `earendil-works/pi`：`v1.11.0`（1 条，`https://github.com/earendil-works/pi/releases/tag/v1.11.0`）：支持在 `models.json` 声明 `"type": "classifier"` 与 `"type": "image"` 模型并支持 `classifierModelOverrides` / `imageModelOverrides`；新增 Claude Opus 5.6、Sonnet 5.6 与 Gemini Helium（Google AI Ultra 默认）。
  - `code-yeongyu/oh-my-openagent`：`v5.1.168`–`v5.1.182`（14 条，`https://github.com/code-yeongyu/oh-my-openagent/releases/tag/v5.1.182`）：持续升级内置 Senpi 至 `2026.12.22-5`（`v5.1.182` 为 Claude Opus 5.6 配独立 system prompt、默认 fallback 链与慢命令提醒）；`v5.1.175` 修复 reflection/dream 写隔离（`write-confinement.mjs` 约束写入自身工作树与 `MEMORY_DIR`）；`v5.1.172` 升 `omowright` 至 `0.5.4` 并原子发布 mailbox 锁；`v5.1.179` 改用侧载版本目录与原子 symlink 升级 OpenCode 沙盒插件。
  - `Yeachan-Heo/oh-my-claudecode`：`v5.26.0`–`v5.29.0`（4 条，`https://github.com/Yeachan-Heo/oh-my-claudecode/releases/tag/v5.29.0`）：新增 `omc term`、`omc ssh`、`omc skill-curator`、共享 LSP daemon、`local_worktree` sandbox，以及 opt-in `codegraph`、`archive_read`、`github_view`、`research_ledger`、只读 SQLite 校验与本地 `jev-onnx` 服务。
  - `Yeachan-Heo/oh-my-codex`：`v0.27.2`–`v0.27.7`（6 条，`https://github.com/Yeachan-Heo/oh-my-codex/releases/tag/v0.27.7`）：HUD 原生 subagent 改为对齐表格展示路径、耗时与 `turns:<N>` 并在后续 turn 恢复；限制 tmux 问答窗格最小高度至 18 行；强化 `analyze` skill 因果链规范；退出 resume 提示解析至 leader/root session。
  - `sst/opencode`：`v2.6.7` + `cli-rs-v0.1.0-preview.7`–`8`（3 条，`https://github.com/anomalyco/opencode/releases/tag/v2.6.7`）：Responses API 支持模型开放 `Persistent` 模式、支持导出会话为 Markdown/JSON、Desktop 内联 HTML 预览与屏幕阅读器模式；Rust 原生客户端新增 Quiet 精简转写、`Living 3×3` 指示器与 `Subagents` 内联代码查看。
  - `openai/codex`：`rust-v0.180.0-alpha.12`–`alpha.27`（15 个 prerelease，不含 `alpha.17`，正文仅版本号）。
  - `backnotprop/plannotator`：`v0.29.48`–`v0.29.51`（含 `rc.1`–`rc.3` 共 7 条，`https://github.com/backnotprop/plannotator/releases/tag/v0.29.51`）：支持拉起 Grok Build、Kiro、Devin、Copilot、Droid 会话，选区复制保留 Markdown，图片先走全屏 lightbox，修复 Inbox 重读线程卡顿。

## 2. GitHub Copilot 定价增量（`github_copilot_pricing`）

来源：`https://raw.githubusercontent.com/github/docs/main/data/tables/copilot/models-and-pricing.yml` 与 `https://raw.githubusercontent.com/github/docs/main/data/tables/copilot/model-supported-plans.yml`（`content-copilot-models-and-pricing.md` 0 变更）：

- **新增 Claude Opus 5.6**：`provider: anthropic`、`release_status: GA`、`category: Powerful`；`input: $4.00`、`cached_input: $0.20`、`output: $20.00`、`cache_write: $5.00`；支持计划：`pro: false`、`pro_plus: true`、`max: true`、`business: true`、`enterprise: true`。
- **新增 Claude Sonnet 5.6**：`provider: anthropic`、`release_status: GA`、`category: Versatile`；`input: $2.00`、`cached_input: $0.10`、`output: $10.00`、`cache_write: $2.50`；支持计划：`pro: true`、`pro_plus: true`、`max: true`、`business: true`、`enterprise: true`。

## 3. OpenCode Go 页面使用额度变更（`opencode_go_pricing`）

来源：`https://opencode.ai/go/` 与 `.agents/skills/info-tracker/state/opencode-go-pricing-monitor/pricing.baseline`：

- 表格列名结构：`Model | Relative request allowances | Est. requests / 5 hr | Monthly limit`。
- `Step 5` 变更：条目名由 `Step 5NewLimited time` 改为 `Step 5New`（移除 `Limited time` 标签）；`Est. requests / 5 hr` 由 `1,700`（Go）/ `5,110`（Go Plus）降至 `426` / `1,700`；`Monthly limit` 由 `$60`（Go）/ `$180`（Go Plus）降至 `$15` / `$60`。两列均为使用额度上限，非订阅套餐价格。

## 4. GitHub Copilot Changelog（`github_copilot_changelog`）

全量运行时报 `<urlopen error [SSL: UNEXPECTED_EOF_WHILE_READING] EOF occurred in violation of protocol (_ssl.c:1032)>`，单源重试于 2026-12-22T15:33:32Z 恢复 `ok`，新增 2 篇（2026-12-21 发布）：

1. **`GPT-Ada is now in private preview for GitHub Copilot`**（`2026-12-21T14:43:59Z`，`https://blog.github.com/changelog/2026-12-21-gpt-ada-is-now-in-private-preview-for-github-copilot/`）
   - OpenAI 的 GPT-Ada 面向部分 Copilot Business 与 Enterprise 客户开启私有预览，定位为复杂长耗时编码工作（当常规路线卡住时挑战假设、探索替代方案并协调多个 agent 定位隐蔽缺陷、对照真实约束迭代）。
   - 覆盖客户端：VS Code、Visual Studio、Copilot CLI、Copilot cloud agent、GitHub Copilot app、github.com、GitHub Mobile（iOS/Android）、JetBrains IDEs、Xcode、Eclipse。组织管理员通过 Copilot settings 的 model policy 控制，须联系 GitHub 客户团队申请。
2. **`Claude Opus 5.6 and Claude Sonnet 5.6 in GitHub Copilot`**（`2026-12-21T22:00:36Z`，`https://blog.github.com/changelog/2026-12-21-claude-opus-5-6-and-claude-sonnet-5-6-in-github-copilot/`）
   - 两款模型在 Copilot 全客户端 GA，按 provider 牌价通过 usage-based billing 计费；Opus 5.6 开放给 Pro+、Max、Business、Enterprise，Sonnet 5.6 开放给 Pro 至 Enterprise。
   - **企业/商业数据留存开关差异**：对于已获批 Zero Data Retention（ZDR）的企业，Opus 5.6 跟随正常默认模型开启策略；**其余未纳入 ZDR 的组织，Claude Opus 5.6 默认关闭**，管理员必须在 Copilot 设置中审阅数据留存说明并手动开启。非 ZDR 模式下，Anthropic 默认留存含 prompt 与 output 的数据以运行安全分类器（不用于训练模型）。Claude Sonnet 5.6 沿用常规默认启用策略。
