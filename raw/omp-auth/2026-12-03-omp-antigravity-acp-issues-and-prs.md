# OMP Antigravity ACP 相关提案与议题现状（2026-12-02 至 2026-12-03）

> Source: GitHub can1357/oh-my-pi PR 21239、PR 21383、Issue 21331、Issue 21352、Issue 21048；google-antigravity/antigravity-cli Issue 1890 评论；均以 `gh` 于 2026-12-03 直读
> Collected: 2026-12-03
> Published: 2026-12-03

## 1. PR 21239：把子代理委派给官方 agy

- 标题：`feat(coding-agent,utils): delegate subagents to the official Antigravity CLI (agy)`
- 状态：OPEN，未合并；`mergeable: CONFLICTING`；`updatedAt: 2026-12-02T13:41:22Z`
- 说明正文摘录：

> Adds an opt-in subagent executor (`packages/coding-agent/src/task/agy-cli-runner.ts`) that delegates configured OMP subagent roles to the official Google Antigravity CLI (`agy`) as a full native harness (`agy -p --output-format stream-json --input-format stream-json`), keeping `agy`'s own tools and agent loop intact while integrating cleanly with OMP's task lifecycle

> Opt-in per-role routing (`task.agySubagents` + `task.agyBinary`) … (disabled by default …)

该提案把 `agy` 作为完整 harness 运行，保留其工具与 agent 循环；它与现有把 `agy` 当模型来源的 `antigravity-cli` provider 是两条路径。

## 2. PR 21383：Google AI Ultra 计划登录

- 标题：`feat(ai): added Google AI Ultra plan sign-in with DPoP-bound OAuth credentials`
- 状态：OPEN，draft；`mergeable: CONFLICTING`；`updatedAt: 2026-12-02T13:41:21Z`
- 正文为空（抓取时 body 为空字符串）。

提案文字只写 Ultra；未提及 Google AI Pro 是否可用。

## 3. Issue 21331：同账号原生可用、经 OMP 反复 429

- 状态：CLOSED，`closedAt: 2026-12-02T11:13:15Z`（关闭为议题管理动作，正文未记录修复结论）
- 正文摘录：

> With the `antigravity-cli` provider, `gemini-4-hydrogen` turns fail with `RESOURCE_EXHAUSTED (code 429)` from the very first attempt. The same account, the same `agy` binary and the same model answer immediately when `agy` runs without omp's context in the same minute.

> omp 19.4.1 (installed by Tern), Linux x64 (Arch)
> agy 1.5.21, managed by omp in `~/.omp/antigravity-cli/bin/`
> One `antigravity-cli` account (consumer OAuth), no ToS block

## 4. Issue 21352：429 后 agy 静默重试导致 omp 看似卡死

- 状态：OPEN，`updatedAt: 2026-12-02T01:31:30Z`
- 正文摘录：

> On `omp 19.4.1` with `agy 1.5.21`, when `agy acp` hits repeated HTTP 429 responses it runs 8 internal retries over about 2m22s with no ACP stdout or stderr output. Because `session/prompt` in `packages/ai/src/providers/antigravity-cli/host.ts` has no first-event or prompt timeout (and the `API error (attempt N):` fast-fail check no longer fires since `agy 1.5.14` silenced per-attempt banners, as noted in #20247), `omp` appears completely frozen for over two minutes before any error surfaces.

> Filing mainly so the missing prompt-level timeout is on record for the replacement ACP integration mentioned in #20351, even if `antigravity-cli` itself is being retired.

## 5. Issue 21048：ToS 停用通知被保存为普通回复

- 状态：CLOSED，`closedAt: 2026-12-02T11:13:17Z`（关闭不表示行为已修复）
- 正文摘录：

> When the Google account behind an `antigravity-cli` credential has been disabled for a Terms of Service violation, agy ends the turn with one notice line:
> `⚠ This service has been disabled in this account for violation of Terms of Service. Please submit an appeal to continue using this product.`
> omp saves this line as a normal assistant reply (`stopReason: "stop"`), not as an error.

> The credential stays enabled (`auth_credentials.disabled_cause` stays `NULL`) and selectable until it is removed by hand.

## 6. agy issue 1890：自定义 agent 的 4 倍额度消耗已撤销

- 2026-11-30T06:49:00Z 的评论引用维护者说明：

> We have reverted this change, no update required on your end.

引文前一段为：「we initially made this change to combat abuse and the analytics suggested this would not have a meaningful impact to what our users could get done, but analytics don't replace user feedback.」

- 2026-12-01T03:23:17Z 另一用户请求对 2026-11-26 至 11-30 期间被多扣的额度做追溯重置，称该窗口记录为 `608.28M tokens / 3,137 requests`，缓存命中率 `91.2%`。该请求截至抓取时未见官方答复。

## 7. 抓取边界

所有状态字段的最后更新时间均为 2026-12-02（`updatedAt`）。

以上状态与时间为 `gh` 在 2026-12-03 的直接输出；PR 与 Issue 正文只取开头片段，未逐条阅读评论串。未运行任何 PR 分支代码。

补充：Issue 20891 在 2026-12-02T07:03:07Z 关闭，其抓取到的正文讨论上游 PR（earendil-works/pi#12614，「Google AI plan」）与 per-user quota 端点，与本节 ACP 提案无直接对应关系，故不并入。
