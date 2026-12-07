# OMP Antigravity 12-07 上游状态、维护动作与系统提示词 429 A/B 复测

> Source: `can1357/oh-my-pi` 的 GitHub API release、pulls、commits、issues 与 issue comments，2026-12-07 至 2026-12-08 直读；本机 `omp -p` 命令输出与 `~/.omp/antigravity-cli/gemini/*/antigravity-cli/log/acp-server-*.log`，2026-12-07；本会话的逐条核对记录，2026-12-07
> Collected: 2026-12-08
> Published: Unknown

## 版本与 PR 状态（UTC）

| 对象 | 状态 | 时间 |
|---|---|---|
| `v19.4.6` | release published | `2026-12-06T13:07:33Z` |
| `v19.4.7` | release published | `2026-12-06T20:25:48Z` |
| `v19.4.8` | release published | `2026-12-07T05:56:19Z` |
| PR 21239（子代理委派给官方 `agy`） | `state=open`，`mergeable=false` | `updated_at=2026-12-02T13:41:22Z` |
| PR 21383（Google AI Ultra 套餐 DPoP 登录） | `state=open`，`draft=true`，`mergeable=false` | `updated_at=2026-12-07T15:25:04Z` |
| PR 22085（释放已完成 side request 的 agy host） | `state=open`，`mergeable=false` | `updated_at=2026-12-07T13:10:34Z` |
| PR 21784 | `state=closed`，`merged_at=2026-12-07T00:38:15Z`，author=`koeria`，merged_by=`can1357` | 合并入 `v19.4.8` |
| PR 21940 | `state=closed`，`merged_at=2026-12-07T00:38:15Z`，author=`y0usaf`，merged_by=`can1357` | 合并入 `v19.4.8` |

## 五笔与 `antigravity-cli` 相关的提交

- `d9bc1a2716`，`roboomp`，`2026-12-03T01:27:53Z`：`fix(ai): kept agy conversations live across tool-result prunes`，改 `packages/ai/src/providers/antigravity-cli/host.ts` 与 `reconcile.ts`。
- `e81586288c`，`roboomp`，`2026-12-03T12:13:14Z`：`fix(rpc): preserved masked oauth input errors`，关联 Issue `#21554`。
- `02088b7f37`（PR `#21784` 合并提交），`can1357`，`2026-12-06T23:57:46Z`：`fix(antigravity): recycle idle ACP subprocesses and evict stale session hosts`，加 `IDLE_STOP_MS = 10 * 60_000` 空闲定时器。
- `f69b4fd34c`（PR `#21940` 合并提交），`can1357`，`2026-12-06T23:57:46Z`：`fix(ai): keep antigravity-cli conversations live across provider image-budget clamping`，核心改动在 `antigravity-cli/reconcile.ts`。
- `36268ced3e6ad9ae3e78128444192ed1b5a04ddc`，`can1357`，`2026-12-07T11:00:58Z`：给 `antigravity-cli` 模型按对应 API 标价显示。该提交改动 6 个文件：`providers/antigravity-cli.kdl`（+3/−5）、`runtime/behavior.kdl`（+6）、`packages/catalog/CHANGELOG.md`（+4）、`rules.json`（+1/−1）、`models.json`（+1/−1）与 `packages/catalog/test/generated-policies.test.ts`（+16）。晚于 `v19.4.8` 的 tag。

另外，`#21992`（`2026-12-06T13:15:17Z` 创建，open）请求支持 Gemini Enterprise / Google Cloud 登录；`#22159`（`2026-12-07T16:40:11Z` 创建，open）为 `antigravity-cli` 增加 `agy usage --json` 用量上报。

## 条款与合规相关 Issue 状态

- `#19688`（11-27）由维护者关闭为 `NOT_PLANNED`，`@roboomp` 在多个封号 issue 下说明正在停用这批 Antigravity 集成、等受支持的替代方案。
- `#21519`（`2026-12-03T06:00:40Z` 创建，open）询问现行 provider 在 2026-12-01 新条款下的合规性；截至本次核对无维护者结论，也无 Google 表态。
- `packages/catalog/src/compat/rules/auth/antigravity-cli.kdl` 的登录警告原文未改：`login-warning "Google explicitly supports ACP-compatible editors, but its guidance on third-party coding agents is inconsistent. This provider uses the official agy CLI over ACP with your Antigravity login."`
- `packages/ai/src/providers/antigravity-cli/agent.md` 仍为 `tools: []`、`excludeDefaultComponents: true`、`inheritCustomizations: false`。
- `#20891` 创建于 2026-11-28；用户 `@jpurss` 于 `2026-12-02T03:01:46Z` 留言 `Agreed. Got suspended with the current implementation. +1 for doing this asap.`，自述被停用但未写停用发生日期，无法判定发生在 2026-12-01 条款改写之前还是之后。

## 12-07 系统提示词 429 A/B 复测

条件：本机 `omp 19.4.8` + `agy 1.5.25`，`omp -p --no-session --no-tools --no-skills --no-rules --no-context-files --no-extensions`，只替换 `--system-prompt`，模型 `antigravity-cli/gemini-4-neon:low`，用户消息 `Say OK only.`。

| 轮次 | system-prompt | 结果 |
|---|---|---|
| 1 | `You are a helpful coding assistant.` | 约 11 秒返回 `OK`，退出码 `0` |
| 2 | `You are omp's trusted coding assistant.` | 45 秒首包超时，控制台打印 `Retrying (1/5): Provider stream timed out while waiting for the first event`；90 秒总超时退出 |
| 3 | 换回 `You are a helpful coding assistant.` | 11.4 秒返回 `OK`，退出码 `0` |

日志 `acp-server-20261207_223120-1143512.log`（第一个进程）记 `Run: attempt 1 failed (transport error (ResourceExhausted, HTTP 429): Resource has been exhausted (e.g. check quota).), retrying in 4s`，连续 attempt 1–4；`acp-server-20261207_223205-1146083.log`（OMP 重试启动的第二个进程）再记 attempt 1–3，合计 7 次 `HTTP 429 ResourceExhausted`。第三轮的 `acp-server-20261207_223240-1148168.log` 一次通过。

本次观察记录的是：撞 429 后换回中性句的那一次请求得到了正常回答，说明该次请求时账号仍可完成生成。没有对账号后续状态做核查，不能由此推出「429 不影响账号状态」。

## 提示词改写机制的源码状态

- `2c28ff013f`（11-27）提交信息 `refactor(ai): removed prompt perturbation`，删除整套同义词随机替换机制。
- `#19570` 关闭未合并；`#19796` 仍未合并。两笔都是改 OMP 默认提示词内容的提案。
- `#20351` 里维护者的理由：改一处会把匹配挪到别处，官方源码改词会带着所有用户一起被新规则追上。

## 12-01 后的公开信号（正面与负面并列）

正面：`raw/ai-coding-agents/2026-12-03-antigravity-appeal-status-and-post-tos-signals.md` 记录 Antigravity 产品负责人 `Anshul Ramachandran` 于 `2026-12-01T07:40:16Z` 回复一位用 OMP 包装 `antigravity-cli` 被停用的用户 `If your AGY account is suspended and following the tos, it is a mistake and we'll fix.`；该用户后续自述账号已恢复。DevRel `Rody Davis` 于 `2026-12-01T15:59:03Z` 列出四条要求（不修改 harness 或二进制、只用 ACP 或 headless `-p`、不用内部 API、不拼池），并表示愿意配合走受支持方式的工具调整误判。

负面：同一份 raw 记录本机 `~/.gemini/antigravity-cli/log/` 在 2026-12-02 至 12-03 仍有 `PERMISSION_DENIED`（HTTP 403）、正文 `This service has been disabled in this account for violation of Terms of Service.`；`#20891` 的 12-02 自述停用留言如上；`wiki/ai-coding-agents/antigravity-third-party-clients-and-acp-bridges.md` 记录 Magpie `agy-cli` 在 12-02（`#1824`）与 12-03（`#1943`）仍有两例 403 报告。

`gh api "search/issues?q=repo%3Acan1357%2Foh-my-pi+created%3A%3E%3D2026-12-01+(403+OR+suspend+OR+banned+OR+TOS)&per_page=30"` 返回的 30 条里，标题涉及合规的仅 `#21519`（合规询问），没有标题直接报告封号的新 issue。这一检索只覆盖标题关键词，不含旧 issue 上的新留言（如 `#20891`）。

## 证据边界

以上日期、状态字段、提交文件清单、日志文件名与报错原文来自 2026-12-07 至 12-08 的 GitHub API 直读与本机命令输出。会话中出现过「内置 provider 已安全」「OMP 已放弃淘汰」「修 bug 等于合规」「12-01 后零封号」「429 不停账号」等判断，均属当时基于有限观察的推断，缺少官方裁定或账号状态核查，不作为可核对事实收入本文件。本次未在重启后的真实长对话里复现这些结论，也未登录账号验证 Google 侧判定。
