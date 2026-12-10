# OMP `google-ai-ultra` 白名单通道与 `antigravity-cli` 现状（2026-12-10）

> Source: https://github.com/can1357/oh-my-pi/blob/main/packages/catalog/src/compat/rules/auth/google-ai-ultra.kdl ；https://github.com/can1357/oh-my-pi/blob/main/packages/catalog/src/compat/rules/providers/google-ai-ultra.kdl ；https://github.com/can1357/oh-my-pi/blob/main/packages/catalog/src/compat/rules/auth/antigravity-cli.kdl ；https://github.com/can1357/oh-my-pi/blob/main/packages/ai/src/registry/oauth/google-ai-ultra.ts ；https://github.com/can1357/oh-my-pi/blob/main/docs/providers.md ；can1357/oh-my-pi Issue #21519、#22207，PR #22386、#22434、#22388、#22362（`gh` 直读）
> Collected: 2026-12-10
> Published: Unknown

## `google-ai-ultra` 的授权地位

`packages/ai/src/registry/oauth/google-ai-ultra.ts:38-53` 的注释与常量：

```
 * Sign-in is a loopback PKCE flow (RFC 8252, RFC 7636) with omp's allowlisted
 * Desktop OAuth client on an OS-assigned `127.0.0.1` port. Each sign-in
 * generates a DPoP key (RFC 9449) that Google binds the refresh token to, so
 * the code exchange and every refresh carry a signed proof, and refreshes
 * answer Google's `use_dpop_nonce` challenge.
...
// Desktop app client of the `stencil-omp` Google Cloud project, the one Google
// allowlisted for omp. Google treats a Desktop client secret as public
// (RFC 8252), so the client-specific parts are encoded to keep literal-pattern
// secret scanners quiet. Forks must register their own client.
```

授权范围：`openid email profile https://www.googleapis.com/auth/generative-language.peruserquota`（`:50-53`）。`SCOPES` 注释说明只取 plan scope，其他 `generative-language.*` scope 会用客户端自己的项目配额而不是套餐配额。Grant 在登录 7 天后失效，刷新返回 `invalid_grant`（`:15-16`）。

`rules/auth/google-ai-ultra.kdl` 的关键字段：

- `name "Sign in with Google (AI Ultra)"`；登录后菜单显示 `Google AI Ultra plan`。
- `login-notice` 原文：`Google AI Ultra requests follow the Gemini API Unpaid Services Terms: Google may use your prompts, code, and responses to improve its products, and human reviewers may read them. Don't use it for confidential code: https://ai.google.dev/gemini-api/terms#unpaid-services`
- `manage-url "https://myaccount.google.com/connections"`。
- `required-scope` 同上；`device-bound #true`（凭据不进入 auth broker）；`sign-out` 标签 `Disconnect Google Account`，在 Google 端撤销。
- 注释：Google 可随时在服务端关掉 omp 的 OAuth client（请求随后 403），omp 用 `disabled "<reason>"` 在某个版本关闭该 provider。

`rules/providers/google-ai-ultra.kdl` 的部署契约：

- `default-model "gemini-4-neon"`；`web-search "gemini"`、`web-search-model "gemini-3.5-flash-lite"`。
- 四个模型 `gemini-4-hydrogen`、`gemini-4-neon`、`gemini-4-carbon`、`gemini-3.5-flash-lite`，均 `context=1048576`、`max-tokens=65536`、`cost 0`。
- 图像预算：`official-image-count-budget 200`、`inline-image-byte-budget 120000000`；每个模型 `image-tokenization` 为 `fixed`、`verified`、`tokens 1089`。
- 思考档位：Hydrogen/Neon 为 `low/medium/high/xhigh`（默认 high）；Carbon 为 `low/medium/high`（默认 medium）；Flash-Lite 为 `minimal/low/medium/high`（默认 low，且思考不能关闭）。
- 注释：per-user quota 的 scope 只授权生成，`models.list` / `models.get` 返回 403；plan 不提供图像模型。

`docs/providers.md` 对用户的说明：

> The plan includes Gemini 4 Hydrogen, Gemini 4 Neon, Gemini 4 Carbon, and Gemini 3.5 Flash-Lite. These models share one monthly allowance for third-party apps such as omp. It is separate from your Google AI Ultra limits in AI Studio and Antigravity. Cached input uses the allowance at a lower rate, and larger reasoning models use it up faster than smaller ones. When the allowance runs out, omp pauses every plan model on that account…

## `antigravity-cli` 的授权警告未变

`rules/auth/antigravity-cli.kdl`（2026-12-10 直读）：

```
auth "antigravity-cli" {
	name "Antigravity CLI (Gemini, Claude, GPT-OSS)"
	logo "google-antigravity"
	login-warning "Google explicitly supports ACP-compatible editors, but its guidance on third-party coding agents is inconsistent. This provider uses the official agy CLI over ACP with your Antigravity login."
	login "custom" hook="antigravity-cli"
	refresh hook="antigravity-cli"
	api-key-format "structured"
}
```

注释说明：登录跑 `agy acp --login`，把消费级 OAuth grant 导出到 omp 加密凭据库，推理时导入独立的 `--gemini-dir`，不替换用户全局 agy/keychain 账号。

## Issue #21519：合规争议与新增停号报告

- 标题：Is the current `antigravity-cli` provider compliant with the updated Antigravity ToS?
- 创建 2026-12-03T06:00:40Z；状态 CLOSED，`state_reason` COMPLETED，关闭时间 2026-12-10T06:10:26Z。事件流显示 `closed by @triet4p`（原发帖人），没有维护者关闭记录。
- 评论 `@patrickmanev`（2026-12-03T07:26:53Z）：认为该 provider 仍用 agy 的 OAuth token 而非 interop 层。
- 评论 `@azais-corentin`（2026-12-03T10:07:31Z）：提到 `3c7c414`、`b883264` 与 pi#12614 方向的官方集成。
- 评论 `@SebastianRohner`（2026-12-04T13:59:22Z）：称 PR 在等 #21383。
- 评论 `@FoodGoods`（2026-12-08T04:57:29Z）原文要点：

> Date: 2026-12-07, approximately 21:47 local time
> OMP: 19.4.9 on Windows
> agy: 1.5.21
> Session: Tern agent launched through an omp-gemini wrapper, using OMP's antigravity-cli/gemini-4-neon provider
> Result: Google returned exactly: "This service has been disabled in this account for violation of Terms of Service. Please submit an appeal to continue using this product."
> … The local wrapper also supplied a custom OMP system prompt, which had previously been used to avoid the provider's gateway 429 behavior.

该评论同时要求 OMP 在新替代方案可用前 fail closed 或禁用该 provider。

## Issue #22207：提示词触发的假 429

- 标题：antigravity-cli: a prompt rejection is retried as quota exhaustion; agy usage --json can tell them apart
- 创建 2026-12-08T00:32:43Z，关闭 2026-12-08T20:27:03Z，`state_reason` NOT_PLANNED，标签含 `wontfix`。
- 正文要点：omp 19.4.1 + agy 1.5.25 下，第一行 `You are omp's trusted coding assistant.` 仍触发后端拒绝，agy 报 `RESOURCE_EXHAUSTED (code 429)`，omp 当成配额耗尽重试；一个子代理在 `antigravity-cli/gemini-4-carbon` 上连续 6 次，每次约 2.5 分钟，账号配额全程剩 95–100%。
- 复现步骤给出 `agy usage --json` 的 `.command.data.groups` 结构（`remaining_fraction` 与 `reset_time`），提议用它在 429 时区分「提示词被拒」与「真配额耗尽」。

## 相关 PR 状态

| PR | 状态 | 内容 |
|---|---|---|
| #22386 | merged 2026-12-09T22:44:10Z | `omp --from-agy` / `/resume @agy` 导入 agy 会话；agy 1.5.27 存储经反向工程（`transcript_full.jsonl`、`conversation_summaries.db`、`conversations/<id>.db`） |
| #22434 | merged 2026-12-10T12:28:30Z | 用共享 `openSqliteReader` 修复 agy 退出后 `-wal`/`-shm` 缺失时 macOS（Apple SQLite）`SQLITE_CANTOPEN`，避免 `--resume`/`/fork`/`/tree`/`/btw`/`--from-agy` 退化成全量重放 |
| #22388 | merged 2026-12-10T12:18:23Z | `google-ai-ultra` 图像预算与每图 1,089 视觉 token 计费 |
| #22362 | open | 给 agy spawn 传 `AGY_CLI_DISABLE_AUTO_UPDATE=true` 与 `windowsHide` |
| #22159 | open | 走 `agy usage --json` 汇报配额 |
| #21239 | open，`mergeable=false`，updated 2026-12-02T13:41:22Z | 子代理委派给官方 `agy -p`（`task.agySubagents`、`task.agyBinary`） |
| #21383 | draft，updated 2026-12-07T15:25:04Z | Google AI Ultra DPoP 登录草案（已被 19.4.10 的内置实现取代） |

## 两条通道的边界（本会话结论）

- 19.4.11 的 `google-ai-ultra` 走 `generativelanguage.googleapis.com` 的 per-user quota，凭 Google 为 `stencil-omp` 放行的 Desktop client 授权；与 `agy`、Antigravity 额度、AI Studio 额度均分开计量。
- `antigravity-cli` 走本地 `agy acp` 子进程与消费级 Antigravity 订阅额度；OMP 主导 agent 循环与系统提示词，属条款 6(b) 的争议区。
- 12-01 新条款允许「未修改的 harness 经受支持接口运行、被其他 harness 当作工具或子代理调用、无头 CLI」；禁止「把 harness 当作外部 agent 循环的裸模型代理」。
