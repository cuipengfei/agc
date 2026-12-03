# OMP 宣布淘汰现有 Antigravity 集成与 Google AI Plan 渠道边界（2026-12-03 直读）

> Source: GitHub `can1357/oh-my-pi` Issue 19688、20351、20891、21491、21519；PR 21383 diff；Commit `3c7c41478809648fea3950f56f3b71dbcbb5cda9`、`b883264655a1e9594fbefa44dedfa4a58db876fb`；均于 2026-12-03 通过 `gh` 直读
> Collected: 2026-12-03
> Published: 2026-11-27 至 2026-12-03

## 一、维护者宣布淘汰现有 Antigravity 集成（Issue 19688 / 20351，2026-11-27）

`roboomp` 于 `2026-11-27T10:12:52Z`（Issue 19688）及 `2026-11-27T10:13:21Z`（Issue 20351）统一关闭 Antigravity 相关议题并回复：

> We're retiring the Antigravity integrations rather than fixing them further. A properly supported replacement is on the way, so we're closing Antigravity-specific reports in the meantime. Keep an eye on the release notes.

## 二、2026-12-01 条款更新后对现有 `antigravity-cli` 合规性的质疑（Issue 21519，2026-12-03）

- 状态：OPEN，`updatedAt: 2026-12-03T10:07:31Z`。
- 评论者 `patrickmanev`（`2026-12-03T07:26:53Z`）直接回答当前 `antigravity-cli` provider 是否符合新条款：

> It's not, still uses agy's OAuth token as opposed to an interop layer between OMP and agy-cli running in headless mode.

- 评论者 `azais-corentin`（`2026-12-03T10:07:31Z`）指出正在推进类似 `earendil-works/pi#12614` 的官方集成，并指向提交 `3c7c414` 与 `b883264`。

## 三、长对话摘要失效与尾部截断循环（Issue 21491，2026-12-03）

- 状态：CLOSED，`updatedAt: 2026-12-03T01:34:54Z`，环境为 `OMP 19.4.1` + `agy 1.5.21`（`agy acp --agent bridge`）。
- 现象：对话超过约 170 KB 后，`#pruneStaleToolResults()` 清理历史 `toolResult` 即使只节省 23 tokens，也会使 `planTurn()` 的 `transcriptDigest` 校验失败并退回 `fresh` 重放；`replayPrompt()` 将完整历史打包进单次 `USER_INPUT` 并把最新用户消息放在末尾，`agy` 在约 `168,471` 字符处硬截断尾部（`<truncated N bytes>`），导致最新用户指令被静默丢弃、模型重复执行旧轮次任务并无限循环。
- 临时规避：关闭 `compaction.supersedeReads: false` 与 `compaction.dropUseless: false`。
- 修复进展：`roboomp` 于 `2026-12-03T01:34:54Z` 将修复提交至分支 `farm/b04d282c/agy-tolerate-pruned-tool-results`（commit `d9bc1a2716`，让 `Ledger` 按消息存指纹并容忍带 `prunedAt` 的同一 `toolCallId` 裁剪结果），但 `gh_open_pr` 返回 `422 Validation Failed`，尚未合入 `main`。

## 四、`google-interactions` + DPoP 与 `PR #21383` 属于 Google AI Plan，非 Antigravity（Issue 20891 / `3c7c414` / `b883264` / `PR #21383`）

- Commit `3c7c41478809648fea3950f56f3b71dbcbb5cda9`（2026-11-27）新增 `packages/ai/src/providers/google-interactions.ts`：
  - `GOOGLE_INTERACTIONS_BASE_URL = "https://generativelanguage.googleapis.com/v1beta"`
  - `GOOGLE_INTERACTIONS_PATH = "/interactions:createPerUserQuota"`
  - 提交说明写明 `No built-in provider uses it yet.`
- Commit `b883264655a1e9594fbefa44dedfa4a58db876fb`（2026-12-03）恢复 `packages/ai/src/registry/oauth/dpop.ts`，实现 RFC 9449 ES256（P-256）DPoP 密钥生成与 `dpop+jwt` 签名，将 refresh token 绑定到设备密钥。
- Issue 20891（`roboomp` 于 `2026-11-28T03:19:39Z` 及 `2026-12-01T03:49:20Z` 回复）：
  - 明确澄清 `antigravity-cli` 从未向 `interactions:createPerUserQuota` 发送凭证；
  - 指出 Google OAuth client 的审批归属于申请该项目的应用本身，OMP 作为 `pi` 的 fork 不能继承或复用 `earendil-works/pi#12614` 的 OAuth client ID，必须由 OMP 自己向 Google 申请审批桌面端 OAuth client。
- PR 21383 diff 摘录（`OPEN` draft，`CONFLICTING`）：
  - `docs/providers.md` 登录入口描述为 `Google (Google AI Ultra plan or Gemini API key)`，列出模型为 `Gemini 4 Hydrogen, Gemini 4 Neon, Gemini 4 Carbon, and Gemini 3.5 Flash-Lite`（无 Claude/GPT）；
  - `packages/ai/src/error/flags.ts` 记录该 per-user quota 端点拒绝无资格订阅时的服务端原文：`Using your Google AI plan in third-party apps requires an active Google AI Pro or Google AI Ultra subscription`；
  - `packages/ai/src/registry/oauth/google-ai-ultra.ts` 对应 `google-ai-ultra` 登录与 7 天 DPoP 授权，`packages/ai/LICENSE` 新增条款要求 fork 必须替换 OMP 专用 OAuth client ID 与 secret。
