# OMP Antigravity ACP 现状、近期故障与 PR 21239 源码摘录

> Source: `can1357/oh-my-pi` Issue #21519、#19688、#20351、#20891、#21352、#21554、#21562，PR #21239 源码（`agy-cli-runner.ts` 与配置键 diff），`packages/ai/src/providers/antigravity-cli/host.ts`，2026-12-03 直读；2026-12-01 Antigravity 负责人公开说明与条款第 6 条摘录
> Collected: 2026-12-03
> Published: 2026-12-03

## 1. 现有 `antigravity-cli` 实现与淘汰表态

`packages/ai/src/providers/antigravity-cli/host.ts` 仍在 `can1357/oh-my-pi` 主分支，行为未变：启动 `agy acp --agent bridge ... --dangerously-skip-permissions`，经 `_meta.antigravity.systemPrompt.append` 注入 OMP 系统提示词，并使用 OMP 保存的 `agy` 凭据（`agyCredentialEnv()`）启动子进程。

维护者 `roboomp` 于 2026-11-27 在 Issue #19688（`https://github.com/can1357/oh-my-pi/issues/19688#issuecomment-7215612490`）与 #20351 中宣布停止继续修复现有 Antigravity 集成（retiring the Antigravity integrations rather than fixing them further），等待受支持的替代方案。Issue #19688 因集成淘汰关闭为 `NOT_PLANNED`，未对系统提示词注入或条款合规性作出裁决。

## 2. 条款争议与处罚范围（截至 2026-12-03）

2026-11-30 至 2026-12-01 版条款第 6 条同时写明禁止项与允许项：

- 禁止将 Antigravity 提供的 OAuth token 等凭据直接用于官方运行时之外的第三方程序，或修改、绕过运行时将其当作外部 agent 循环的模型代理。
- 允许以未修改的官方 harness 经受支持接口调用，例如由 ACP 包装、从另一个 harness 当作工具或子 agent 调用，或使用 `agy` 的 headless 模式。

Google 尚未对 OMP 现有 `antigravity-cli` provider 作出具体裁定。Issue #20891 的既有判断停在这一点：OMP 自行控制循环与工具执行属于 ACP 包装还是外部 agent 循环的模型代理，尚无官方结论。

Issue #21519（`https://github.com/can1357/oh-my-pi/issues/21519`，OPEN，截至 2026-12-03 10:07 UTC）询问现行 provider 在 2026-12-01 新条款下的合规性。仅有两条用户评论，无维护者回复，也无 Google 表态：一条用户评论认为不合规、仍使用 `agy` 的 OAuth token；另一条用户评论推测官方集成类似上游 `earendil-works/pi#12614` 正在开发中（"I believe an official integration similar to … is being worked on"），并提及 OMP 提交 `3c7c414` 与 `b883264`。维护者未确认该关联。

Antigravity 负责人于 2026-12-01 公开说明：违反条款只影响 AGY 访问，且提供申诉恢复路径，不影响整个 Google 账号。

## 3. 近期工程故障（2026-12-02 至 2026-12-03）

- Issue #21352（`https://github.com/can1357/oh-my-pi/issues/21352`，2026-12-02，OPEN）：`agy` 1.5.14 之后将 429 重试静默化，内部重试期间约 2 分 22 秒完全无 ACP 输出；`session/prompt` 缺少首事件与停顿超时，界面表现为长时间无响应。维护者回复称在没有维护者决定前不修改代码，并提到可留给替代集成处理。
- Issue #21554（`https://github.com/can1357/oh-my-pi/issues/21554`，2026-12-03，OPEN）：RPC 登录在 `open_url` 后立即失败，并将错误掩盖为“重新登录”。
- Issue #21562（`https://github.com/can1357/oh-my-pi/issues/21562`，2026-12-03，OPEN）：macOS 与 `agy` 1.5.23 环境下仍报“没有写出隔离凭据文件”。

## 4. OMP PR #21239 源码摘录（`agy-cli-runner.ts`）

PR #21239（`https://github.com/can1357/oh-my-pi/pull/21239`，OPEN，未合并）在 OMP 原生子代理层实现 `agy-cli-runner.ts`，通过官方 `agy` CLI 委派整个子代理任务，保留 `agy` 自己的提示词、工具与 agent 循环，不转存 `agy` 凭据，不剥离 `agy` 工具。

配置键（默认关闭）：

- `task.agySubagents`：将子代理角色映射到 `agy` 模型选择器（`default`、`off` 或具体模型如 `gemini-4-neon-medium`）。
- `task.agyBinary`：指定 `agy` 可执行文件路径。

路由守卫：`vibe` worker、只读、离线、设成本上限、依赖 OMP 专属工具的派发留在原生 OMP 执行；程序化调用支持 `disableAgySubagent` 强制回退原生执行。

进程启动参数（detached 进程，stdin/stdout 管道通信）：

```text
agy --input-format stream-json --output-format stream-json --dangerously-skip-permissions [--model <id>] [--conversation <id>] [--add-dir ...]
```

通信协议与生命周期：

- stdin 每次写入一行 JSON 用户消息：`{"event":"user","message":{"role":"user","content":"..."}}`。
- stdout 逐行输出 `init`、`step_update`、`result` 三类事件；`step_update` 含工具名、参数、输出、文本增量、耗时与 token 用量，`result` 含最终回复、状态、结构化输出与总用量，执行器将其映射到 OMP 的 `SingleResult`、`AgentProgress`、HUD、token 统计与结构化结果校验。
- 保留子会话 JSONL 记录、产物保存、`cancel_subagent`、SSE/IRC 进度、worker 重启保活恢复与进程树清理。
- 中途追加消息直接写入同一活跃 `agy` 进程的 stdin；立即插话时关闭 stdin、发送 `SIGINT`（`STEER_INTERRUPT_GRACE_MS = 500` ms 宽限），随后以 `--conversation <id>` 重启并续接同一会话。
- 权限边界：PR #21239 固定传入 `--dangerously-skip-permissions`，自动批准 `agy` 全部工具请求；`agy-delegate` skill 默认请求 `auto` 模式、不传跳过确认参数。

## 5. 证据边界

PR #21239 描述声称 lint、类型检查与 39 个测试通过（含 300 例模糊测试），Codex 自动评审因额度不足失败。本次未检出该分支运行，未实测 `agy` 1.5.23 的 `stream-json` 事件字段是否完全吻合，也未登录账号实测条款判定。
