# info-tracker 上游版本与定价增量摘录（2026-12-11T14:40Z 至 2026-12-12T04:32Z）

> Source: 本仓库 `.agents/skills/info-tracker/state/release-tracker/`、`.agents/skills/info-tracker/state/opencode-go-pricing-monitor/` 与 `https://blog.github.com/changelog/` 列表页直查，2026-12-12
> Collected: 2026-12-12
> Published: 2026-12-12

## 1. 对比起点

上一次成功汇总文件 `state/runs/20261211T144010.932441Z.json`，`run_at 2026-12-11T14:40:10.932441+00:00`。以 `published_at >= 2026-12-11T14:00:00Z` 且不在上次 change 集合中筛出 7 条新 release；14 个跟踪仓库的 `state.json` 与 `repos/*.json` 在 2026-12-12 11:57 前后刷新。

## 2. 7 条 release

| 仓库 | 标签 | 发布时间 | 预发布 | URL | 要点 |
|---|---|---|---|---|---|
| `openai/codex` | `rust-v0.177.3` | 2026-12-11T23:26:08Z | false | https://github.com/openai/codex/releases/tag/rust-v0.177.3 | 内置目录默认 GPT-6.3 Astra，上线 Amazon Bedrock 与 Google Vertex AI；隐藏两平台不支持的 Persistent reasoning 与 Fast mode |
| `sst/opencode` | `process-daemon-v0.6.1` | 2026-12-11T22:48:24Z | false | https://github.com/anomalyco/opencode/releases/tag/process-daemon-v0.6.1 | 发布 `@opencode/pty@0.6.1`（protocol 9） |
| `earendil-works/pi` | `v1.10.0` | 2026-12-11T22:48:19Z | false | https://github.com/earendil-works/pi/releases/tag/v1.10.0 | `openai`/`openai-codex` 上线 GPT-6.3 Astra；从 chat template 读取 thinking 档位；5 万行会话帧渲染 57ms → 8ms；破坏性变更：`codemode` 的 `reachesTools` 返回空 |
| `anthropics/claude-code` | `v2.1.346` | 2026-12-11T19:54:56Z | false | https://github.com/anthropics/claude-code/releases/tag/v2.1.346 | macOS 新增 `sandbox.allowNewRepositories`；插件卸载凭据残留提示；`OTEL_LOG_SYSTEM_PROMPTS`、`error.type`、失败回合 error 状态；`metadata.user_id` 增加 `cc_entrypoint`；修复 Esc 中断 `/compact` 或 `!` 命令后忽略下条消息 |
| `sst/opencode` | `cli-rs-v0.1.0-preview.6` | 2026-12-11T19:49:29Z | true | https://github.com/anomalyco/opencode/releases/tag/cli-rs-v0.1.0-preview.6 | Rust 客户端 `opencode-native`，子代理浮窗四标签（Subagents / Shell / Scripts / Terminals）、子会话面包屑与嵌套权限提升 |
| `PrimeIntellect-ai/prime-agent` | `bots-dogfood-5` | 2026-12-11T18:37:14Z | true | https://github.com/PrimeIntellect-ai/prime-agent/releases/tag/bots-dogfood-5 | 内部 Hosted Bots dogfood 预发包，不影响稳定通道 |
| `can1357/oh-my-pi` | `v19.5.1` | 2026-12-11T18:01:07Z | false | https://github.com/can1357/oh-my-pi/releases/tag/v19.5.1 | 本机已安装版本，详见 `raw/omp/2026-12-12-omp-19-5-1-release-and-handoff-attach.md` |

2026-12-12T04:32Z 的端到端运行另抓到 1 条新 release：`code-yeongyu/oh-my-openagent v5.1.107`，`2026-12-12T04:26:18Z`，https://github.com/code-yeongyu/oh-my-openagent/releases/tag/v5.1.107 。

## 3. OpenCode Go 定价

`pricing.baseline` 备份 `pricing.baseline.20261212T035748.607172Z.bak` 与当前基线 diff 只有一处新增行：

```text
+DeepSeek V4.1 Flash FastNewLimited time | 4,330 17,300 Go: 4,330; Go Plus: 17,300 | $20 $80 Go: $20; Go Plus: $80
```

`DeepSeek V4.1 Flash Fast` 标记 `New · Limited time`，Go 档 4,330 请求 / $20，Go Plus 档 17,300 请求 / $80。其余模型额度与价格未变。

## 4. GitHub Copilot 定价

三份官方文档 `data-tables-copilot-models-and-pricing.yml`、`data-tables-copilot-model-supported-plans.yml`、`content-copilot-models-and-pricing.md` 无变化。单独调用 `copilot_pricing.collect` 输出 `1.8 s status=ok changes=0 errors=[]`；端到端运行时 `github_copilot_pricing status=ok changes=0 errors=[]`。

## 5. GitHub Copilot changelog 列表页直查

`https://blog.github.com/changelog/` 第一页 200、3.76s、867669 B。自 `2026-12-08` 起有 7 篇尚未入库的 `copilot` 标签公告：

- 2026-12-11 — GPT-6.3 Astra in GitHub Copilot — https://github.blog/changelog/2026-12-11-gpt-6-3-astra-in-github-copilot/
- 2026-12-11 — Improvements to GitHub Copilot usage reporting — https://github.blog/changelog/2026-12-11-two-fixes-to-copilot-usage-reporting-ga/
- 2026-12-10 — Programmatic tool calling in GitHub Copilot — https://github.blog/changelog/2026-12-10-programmatic-tool-calling-in-github-copilot/
- 2026-12-10 — GitHub Desktop 4.0: Copilot-assisted and per-account commits — https://github.blog/changelog/2026-12-10-github-desktop-4-0-account-aware-authorship-and-copilot-assisted-commits-ga-ga/
- 2026-12-10 — Image generation in GitHub Copilot is generally available — https://github.blog/changelog/2026-12-10-image-generation-in-copilot-ga/
- 2026-12-09 — Work with Word, Excel and PowerPoint files in the GitHub Copilot app — https://github.blog/changelog/2026-12-09-create-and-edit-word-excel-and-powerpoint-files-in-the-github-copilot-app/
- 2026-12-09 — Severity filters for GitHub Copilot code review — https://github.blog/changelog/2026-12-09-filter-comments-by-severity-in-copilot-code-review-ga/

隔离基准中的 8 条 `changelog` change 覆盖上述 7 篇，并多一条 `2026-12-07-github-copilot-in-visual-studio-november-update-2`（发布日期 `2026-12-07T23:47:58Z`）。真实 `state/` 单独调用 `github_copilot_changelog.collect` 后 `state.json` 更新，端到端运行时该来源 0 条 change（上一轮已入库）。

## 6. 边界

发布日期来自 GitHub Releases 与 GitHub Blog 的 `published_at` / `datePublished`，不是本地入库时间。定价条目来自 OpenCode Go 页面 diff，没有独立调用该服务验证价格。预览版 release 不代表稳定通道。
