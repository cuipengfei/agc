# `info-tracker` 2026-12-23 运行记录、周边仓库 Releases 与 OpenCode Go 模型调整摘录

> Source: `.agents/skills/info-tracker/state/runs/20261223T143628.799863Z.json`（`run.py` 全量运行，`2026-12-23T14:36:28.799863+00:00`）与对应上游 GitHub Releases、`https://opencode.ai/go/`
> Collected: 2026-12-23
> Published: 2026-12-23

## 1. 运行总览与来源状态

- `run_at`: `2026-12-23T14:36:28.799863+00:00`；`result_path`: `/home/cpf/code-inside/agc/.agents/skills/info-tracker/state/runs/20261223T143628.799863Z.json`。
- 四个来源 `releases`、`github_copilot_pricing`、`opencode_go_pricing`、`github_copilot_changelog` 本次 `status` 均为 `ok`、`errors` 均为空（`0` 报错）。
- `sources.json` 监控的 release 仓库共 `14` 个。本次有新增 release 的仓库 `8` 个、共 `30` 个 release（`1+5+2+1+2+4+2+13 = 30`）；无变化的 `6` 个仓库为：`earendil-works/pi`、`sst/opencode`、`headroomlabs-ai/headroom`、`Yeachan-Heo/oh-my-claudecode`、`Gaurav-Gosain/tuios`、`Gaurav-Gosain/sip`。
- `github_copilot_pricing`（GitHub Copilot 定价 YAML）：`changes_count=0`（无变化）。`github_copilot_changelog`：`changes_count=0`（无变化）。

## 2. 8 个有更新仓库的 tag 清单与原文摘录

### `can1357/oh-my-pi`（2 个）
- `v19.8.10`（`2026-12-22T19:22:01Z`，https://github.com/can1357/oh-my-pi/releases/tag/v19.8.10）
- `v19.8.11`（`2026-12-23T01:57:50Z`，https://github.com/can1357/oh-my-pi/releases/tag/v19.8.11）
（正文见 `raw/omp/2026-12-23-omp-release-19-8-10-and-19-8-11.md`）

### `openai/codex`（13 个）
- 正式版 `rust-v0.180.0`（`2026-12-23T01:47:07Z`，https://github.com/openai/codex/releases/tag/rust-v0.180.0）
- alpha 打包 tag 12 个：`rust-v0.180.0-alpha.28`、`rust-v0.180.0-alpha.29`、`rust-v0.180.0-alpha.5.1`（`0.180.0` 系列 3 个）；`rust-v0.181.0-alpha.1` 至 `rust-v0.181.0-alpha.9`（`0.181.0` 系列 9 个）。合计 `3+9=12` 个 alpha。

`rust-v0.180.0` `New Features` 原文：

- Set reasoning effort with `--effort` in `codex exec` and `codex review`. Local runs also support `--verbosity` and `--reasoning-summary`. (#68370, #68374, #68378)
- Control service tier, approval reviewer, web search, and memory reads directly from local `codex exec` commands. (#68914, #68935, #68944, #68947)
- Eligible `workspace-write` sessions now default to automatic approval review, while respecting explicit reviewer choices and managed policies. (#68884)
- Codex can follow long-running MCP tasks to completion and display live progress in the TUI and `codex exec`. (#68372, #68972)
- Start a new session, resume a thread by name or ID, or open settings while a turn is running. (#68939)
- Open file links from either chat in split view, with local documents and media opening in their desktop apps and source locations staying in the sidebar. (#68566, #68986, #68987)

### `Yeachan-Heo/oh-my-codex`（5 个）
- `v0.27.8`（`2026-12-22T17:44:55Z`）、`v0.27.9`（`2026-12-23T02:11:11Z`）、`v0.28.0`（`2026-12-23T03:45:17Z`）、`v0.28.1`（`2026-12-23T08:18:16Z`）、`v0.28.2`（`2026-12-23T13:39:19Z`）。

`v0.28.0` Highlights 首条原文：
> **Native SessionStart hooks as the single leader session-context channel:** default `-c model_instructions_file` injection is removed so Codex keeps its own base prompt and shared background server; the native `SessionStart` hook now delivers standing directives, active modes, priority notes, project memory, native subagent routing, Team overlay, Ralph Ralplan-First Gate, compaction protocol, launch appendix, and dirty-worktree guidance across `startup`, `resume`, `clear`, `compact`, and `fork` (#4808).

### `code-yeongyu/oh-my-openagent`（4 个，API 本次返回 tag）
- `v5.1.183`（`2026-12-22T18:42:04Z`）、`v5.1.184`（`2026-12-23T01:05:57Z`）、`v5.1.187`（`2026-12-23T06:49:26Z`）、`v5.1.188`（`2026-12-23T09:43:19Z`）（注：`info-tracker` 本次 `changes` 列表包含上述 4 个 tag，版本号中间跳过 `v5.1.185`/`v5.1.186`）。

`v5.1.188` Release Notes 原文：

> **Sessions with pictures keep working.** A session no longer fails every turn after another process opened it, and a session reopened after a refusal answers again.
>
> **Less memory with a large memory store.** With 160 MB of notes, a session at rest used about 1 GB; now it uses about half of that, and several sessions share one copy on disk.
>
> **Better on Windows.** Commands run without Git Bash, also when WSL has no Linux distribution, and Ctrl+V attaches a clipboard image in Windows Terminal.

同页 Pin Senpi 段落原文摘录：`Pin Senpi 2026.12.23-4`；`when a provider stays silent, the wait before the fallback model is bounded (retry.maxSameModelWaitMs, 5 minutes by default)`；`Claude Opus 5.6 no longer looks for extra work while it waits on CI or a review`；`The default installer ... no longer stays on an old release while the omo-ai npm package is suspended`；页末注明 `omo-ai remains on 5.1.164 pending npm review.`。

### `deepseek-ai/deepseek-harness`（2 个）
- `dsh-v0.3.0-rc.5`（`2026-12-23T08:32:45Z`）
- `dsh-v0.4.0-alpha.1`（`2026-12-23T13:50:08Z`，https://github.com/deepseek-ai/deepseek-harness/releases/tag/dsh-v0.4.0-alpha.1）

`dsh-v0.4.0-alpha.1` 中文 Release Notes 原文（关键行）：
- 新增功能：`新增辅助模型配置，可在标题、翻译、时间线和自动审查功能中按任务选择模型，迁移方式见升级指南。`；`工作区支持配置多个本地目录。`
- 体验优化：`改进 MCP 服务器导入：新增 Kimi Code、ZCode 和 Antigravity 来源，并优化导入列表的展示与提示。`
- 其他变更（接口与移除项）：`调整 Cordis 关联服务键名分隔符由 . 改为 :，历史写法仍兼容，请按升级指南迁移。`；`调整 Cordis 事件监听选项，ctx.on() 和 ctx.once() 仅接受 EventOptions 对象`；`升级 pi-ai 依赖至 1.11.0。`；`Agent 重构启动接口至 AgentFactory.start`；`移除 workflow 和 Ralph 工具，相关自定义配置需按升级指南适配。`；`移除子代理结构化输出协议，调用方改为读取最终回复，迁移方式见升级指南。`；`Windows 桌面端支持 ARM64 原生打包、签名与更新。`；`侧边栏文件预览实现切换至 CodeMirror`。

### `backnotprop/plannotator`（1 个）
- `v0.29.52`（`2026-12-22T17:32:21Z`，https://github.com/backnotprop/plannotator/releases/tag/v0.29.52）

Release 顶部 highlights 原文：
`<!-- highlights: The Inbox no longer freezes while it cleans up old uploads, Background work stays small however many agents you started, Start Claude Code, Codex and Pi from the Inbox on Windows, Search no longer stalls on messages full of brackets, Pictures on a file comment reach the agent -->`

### `PrimeIntellect-ai/prime-agent`（1 个）
- `bots-dogfood-6`（`2026-12-23T00:41:59Z`，https://github.com/PrimeIntellect-ai/prime-agent/releases/tag/bots-dogfood-6）

Release Notes 原文：
- `Team dogfood pre-release bots-dogfood-6 (non-v* pre-release; does not modify Latest or latest.json).`
- `Latest public PrimeIntellect-ai/prime-agent main (v0.10.10, b386e18e8).`
- `Full unified linear Hosted Bots stack C1–C59 (Stack #4593, 34 PRs through #4689)`（含 `30m automatic filesystem checkpoints` 与 `Global persistent task register`：`tasks_list`, `tasks_get`, `tasks_create`, `tasks_update`）。

### `anthropics/claude-code`（2 个）
- `v2.1.356`（`2026-12-22T18:45:18Z`）与 `v2.1.357`（`2026-12-23T03:05:04Z`）：`info-tracker` 抓取正文为例行修复说明（无新模型/功能标题变更）。

## 3. OpenCode Go 额度页变化（`opencode_go_pricing`）

来源 URL：`https://opencode.ai/go/`，本次 `opencode_go_pricing` diff 原文：

```diff
--- pricing.baseline
+++ opencode-go.current
@@ -1,22 +1,26 @@
 Model | Relative request allowances | Est. requests / 5 hr | Monthly limit
 Kimi K3 | 98 392 Go: 98; Go Plus: 392 | $15 $60 Go: $15; Go Plus: $60
+GLM-5.3 FastNew | 105 418 Go: 105; Go Plus: 418 | $20 $80 Go: $20; Go Plus: $80
+Kimi K3.1 Pro FastNew | 117 468 Go: 117; Go Plus: 468 | $20 $80 Go: $20; Go Plus: $80
 Gemini 4 Argon | 142 566 Go: 142; Go Plus: 566 | $15 $60 Go: $15; Go Plus: $60
 Qwen3.8 Max | 162 647 Go: 162; Go Plus: 647 | $15 $60 Go: $15; Go Plus: $60
-Grok 4.7 | 169 676 Go: 169; Go Plus: 676 | $15 $60 Go: $15; Go Plus: $60
-GLM-5.4New | 198 792 Go: 198; Go Plus: 792 | $15 $60 Go: $15; Go Plus: $60
-Step 5New | 426 1,700 Go: 426; Go Plus: 1,700 | $15 $60 Go: $15; Go Plus: $60
+Grok 4.7Limited regions | 169 676 Go: 169; Go Plus: 676 | $15 $60 Go: $15; Go Plus: $60
+GLM-5.4 | 198 792 Go: 198; Go Plus: 792 | $15 $60 Go: $15; Go Plus: $60
+Step 5 | 426 1,700 Go: 426; Go Plus: 1,700 | $15 $60 Go: $15; Go Plus: $60
 Qwen4 Max | 463 1,850 Go: 463; Go Plus: 1,850 | $15 $60 Go: $15; Go Plus: $60
 Kimi K3.1 Pro | 588 1,180 Go: 588; Go Plus: 1,180 | $60 $120 Go: $60; Go Plus: $120
-MiniMax M4New | 790 3,160 Go: 790; Go Plus: 3,160 | $15 $60 Go: $15; Go Plus: $60
+MiniMax M4 | 790 3,160 Go: 790; Go Plus: 3,160 | $15 $60 Go: $15; Go Plus: $60
 DeepSeek V4 Pro | 1,040 4,180 Go: 1,040; Go Plus: 4,180 | $15 $60 Go: $15; Go Plus: $60
 GPT-5.6 Luna | 2,050 8,200 Go: 2,050; Go Plus: 8,200 | $15 $60 Go: $15; Go Plus: $60
 GLM-5.3 | 2,640 5,280 Go: 2,640; Go Plus: 5,280 | $200 $400 Go: $200; Go Plus: $400
+Kimi K3.2 FlashNew | 2,650 10,600 Go: 2,650; Go Plus: 10,600 | $15 $60 Go: $15; Go Plus: $60
 Hy4 | 2,710 10,800 Go: 2,710; Go Plus: 10,800 | $60 $240 Go: $60; Go Plus: $240
 MiniMax-M3 | 3,210 9,620 Go: 3,210; Go Plus: 9,620 | $60 $180 Go: $60; Go Plus: $180
 MiMo-V2.6-Pro | 3,260 13,000 Go: 3,260; Go Plus: 13,000 | $15 $60 Go: $15; Go Plus: $60
 Claude Haiku 5.5 | 3,850 15,400 Go: 3,850; Go Plus: 15,400 | $15 $60 Go: $15; Go Plus: $60
 MiniMax M3.1 Flash | 3,880 15,500 Go: 3,880; Go Plus: 15,500 | $20 $80 Go: $20; Go Plus: $80
 GPT-6 Luna | 4,230 16,900 Go: 4,230; Go Plus: 16,900 | $15 $60 Go: $15; Go Plus: $60
+DeepSeek V4.1 Flash 1214 FastNew | 4,300 17,200 Go: 4,300; Go Plus: 17,200 | $20 $80 Go: $20; Go Plus: $80
 Qwen3.7 Plus | 4,310 12,900 Go: 4,310; Go Plus: 12,900 | $60 $180 Go: $60; Go Plus: $180
 Qwen3.8 Flash | 5,400 16,200 Go: 5,400; Go Plus: 16,200 | $30 $90 Go: $30; Go Plus: $90
 GLM-5.3-Flash | 6,320 18,900 Go: 6,320; Go Plus: 18,900 | $60 $180 Go: $60; Go Plus: $180
@@ -24,10 +28,8 @@
 MiMo-V2.6-Flash | 30,100 60,200 Go: 30,100; Go Plus: 60,200 | $60 $120 Go: $60; Go Plus: $120
 Muse Ember 1.1NewLimited regions | 41,200 165,000 Go: 41,200; Go Plus: 165,000 | $60 $240 Go: $60; Go Plus: $240
 DeepSeek V4.1 Flash 1214New | 43,300 86,700 Go: 43,300; Go Plus: 86,700 | $100 $200 Go: $100; Go Plus: $200
-Muse Spark 1.2 ContributorLimited regions | 45,300 90,600 Go: 45,300; Go Plus: 90,600 | $60 $120 Go: $60; Go Plus: $120
-Muse Spark 1.3 ContributorLimited regions | 45,300 90,600 Go: 45,300; Go Plus: 90,600 | $60 $120 Go: $60; Go Plus: $120
 Hy4 flash | 60,700 121,000 Go: 60,700; Go Plus: 121,000 | $100 $200 Go: $100; Go Plus: $200
-Beam ContributorNewLimited regionsLimited time | ∞ ∞ Go: ∞; Go Plus: ∞ | ∞ ∞ Go: ∞; Go Plus: ∞
+Beam ContributorLimited regionsLimited time | ∞ ∞ Go: ∞; Go Plus: ∞ | ∞ ∞ Go: ∞; Go Plus: ∞
 Iceman Contributor FreeLimited time | ∞ ∞ Go: ∞; Go Plus: ∞ | ∞ ∞ Go: ∞; Go Plus: ∞
-SubQ Savant 1.4 FreeNewLimited regionsLimited time | ∞ ∞ Go: ∞; Go Plus: ∞ | ∞ ∞ Go: ∞; Go Plus: ∞
+SubQ Savant 1.4 FreeLimited regionsLimited time | ∞ ∞ Go: ∞; Go Plus: ∞ | ∞ ∞ Go: ∞; Go Plus: ∞
```

本次新增 4 行额度明细（数值不含代码围栏，便于核对）：

| 模型 | Est. requests / 5 hr (Go; Go Plus) | Monthly limit (Go; Go Plus) |
| --- | --- | --- |
| GLM-5.3 Fast | 105; 418 | $20; $80 |
| Kimi K3.1 Pro Fast | 117; 468 | $20; $80 |
| Kimi K3.2 Flash | 2,650; 10,600 | $15; $60 |
| DeepSeek V4.1 Flash 1214 Fast | 4,300; 17,200 | $20; $80 |

Step 5 前序变动（`2026-12-22` 采集批次）记录：条目名由 `Step 5NewLimited time` 改为 `Step 5New`（移除 `Limited time` 标签），`Est. requests / 5 hr` 由 `1,700`（Go）/ `5,110`（Go Plus）降至 `426` / `1,700`，`Monthly limit` 由 `$60`（Go）/ `$180`（Go Plus）降至 `$15` / `$60`。

口径说明：表头为 `Model | Relative request allowances | Est. requests / 5 hr | Monthly limit`。第 3 列 `Est. requests / 5 hr` 是每 5 小时预估请求次数（如 `105 418` 对应 Go `105` 次、Go Plus `418` 次），第 4 列 `Monthly limit` 是月度使用金额上限（如 `$20 $80` 对应 Go `$20`、Go Plus `$80`），均不是订阅售价。上一批 12-22 采集已将 `Step 5` 从 `New`（再早为 `Limited time`）更新到 `426 / 1,700` 与 `$15 / $60`；本次 12-23 diff 显示 `Step 5` 的 `New` 标签被移除（额度数值不变）。
