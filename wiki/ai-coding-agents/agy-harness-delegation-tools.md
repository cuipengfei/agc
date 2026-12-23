# 在任意 coding agent 里调用完整 agy：三种通用委派方案

> Sources: GitHub API 仓库元数据，2026-12-02 快照；amElnagdy/delegate-skills（README、skills/agy-delegate/SKILL.md、references/dispatch-and-poll.md、Issue 149）、scarletkc/agents（skills/antigravity-cli/SKILL.md、references/client.md）、andreilungeanu/agy-delegate-mcp（README、TECHNICAL.md、SECURITY.md、src/spawn.js、src/acp-client.js），2026-12-02 直读；can1357/oh-my-pi PR 21239；本机 `agy-delegate` 0.5.0 冒烟测试，2026-12-03（`agy` 1.5.22 与 1.5.23）；can1357/oh-my-pi PR 21239 源码，2026-12-03 直读；`simplybychris/antigravity-plugin-cc` 与 `Besty0728/sub-agy` 仓库 README，2026-12-04 抓取；`can1357/oh-my-pi` PR #21239 与 #21240 只读状态与评审记录，2026-12-05 采集；can1357/oh-my-pi PR #21239 状态 API、Pi Packages 的 agy-acp-pi 页面，2026-12-23 直读
> Raw: [在任意 coding agent 里调用完整 agy：三种通用委派方案](../../raw/ai-coding-agents/2026-12-02-agy-harness-delegation-tools.md); [条款改写：允许跨 harness 调用 AGY](../../raw/ai-coding-agents/2026-12-01-antigravity-terms-harness-update.md); [agy-delegate 冒烟测试与 Headroom MCP 卡住回合](../../raw/ai-coding-agents/2026-12-03-agy-delegate-smoke-test-and-mcp-stall.md); [OMP Antigravity ACP 现状、近期故障与 PR 21239 源码摘录](../../raw/omp-auth/2026-12-03-omp-antigravity-acp-status-and-pr21239.md); [官方 FAQ、ACP 文档与第三方客户端机制](../../raw/ai-coding-agents/2026-12-03-antigravity-faq-acp-docs-and-third-party-clients.md); [OMP PR #21239 与配套 PR #21240 状态快照（2026-12-05）](../../raw/omp-auth/2026-12-05-omp-pr21239-and-21240-status.md); [pi-native-agy 与 Pi 生态桥接/委派摘录](../../raw/ai-coding-agents/2026-12-23-pi-native-agy-and-hybrid-acp-bridges.md); [OMP antigravity-cli 合规时间线与 19.8.11 摘录](../../raw/omp-auth/2026-12-23-omp-antigravity-cli-tos-timeline-and-19-8-11.md)
> Updated: 2026-12-23

## Overview

2026-12-01 条款改写把「未修改的 harness 经受支持接口运行」写进允许清单后，不绑定 OMP 也能用官方 `agy` 的通用方案有了明确落点。现有三种形态：skill 加脚本、skill 加 Python CLI、MCP 服务。三者都把完整任务交给 `agy` 执行，差别在宿主依赖、后台任务能力和默认权限。

## 三种形态

| 项目 | 形态 | 宿主依赖 | 默认权限 |
|---|---|---|---|
| amElnagdy/delegate-skills 的 `agy-delegate` | skill + Node 脚本 | Shell、文件读写、Node、Git | 继承 `agy` 自身权限 |
| scarletkc/agents 的 `antigravity-cli` | skill + Python CLI | Shell、Python 3.12+ | 继承 `agy` 自身权限 |
| andreilungeanu/agy-delegate-mcp | MCP 服务 | MCP 客户端、Node 20+ | 自动批准全部工具请求，含 `ask` 与 `plan`；工作目录不构成边界 |

`agy-delegate` 所在的技能合集仓库 2685 星，该 skill 在目录站约 6.8K 次安装；`scarletkc` 的仓库 232 星，该 skill 安装量为 1；`agy-delegate-mcp` 仅 2 星。

## 各自的工作方式

`agy-delegate` 把任务写成说明文件，脚本启动官方 `agy --print`，`agy` 自己读代码、选工具、完成任务，结果落盘后由宿主检查修改并决定是否提交。可只装单个 skill。作者写明 Claude Code 已实际使用，其他宿主属设计上支持。已知问题：Windows 高负载下版本探测超过十秒会在派发前失败。

`scarletkc` 的 CLI 提供任务级接口：`start` 返回任务 ID，`status` / `wait` 查进度，`reply` 在当前轮结束后追加要求，`cancel` / `close` 终止。实现为每个任务一个后台管理进程，续聊时重启 `agy` 并恢复同一会话，因此保留上下文但有启动开销；取消不回滚已改文件。

`agy-delegate-mcp` 以 MCP 工具暴露委派，底层启动官方 `agy acp` 并交出完整任务。它的 `SECURITY.md` 写明自动批准全部工具请求、工作目录不构成访问范围限制——接进日常流程前需要知道这一点。

## 本机实测（2026-12-03）

在隔离 Git 仓库派发一个小型 Python 任务，首次用 `--print-timeout 2m --timeout 3m`，`agy` 在 `headroom` MCP 持续连接期间耗尽回合，日志连续出现 `MCP: 1 server(s) still connecting after 30s/1m0s/1m30s/2m0s: headroom`，随后 `Failed to append MCP servers from specs: context canceled` 与 `print timeout after 2m0s ... (printed=0)`，`result.json` 为 `failed`、退出码 3、没有生成目标文件。移除该 MCP 并改为 `--print-timeout 10m --timeout 11m` 后同一任务 `completed`、退出码 0，宿主侧计时 `[took 31.39s]`，默认模型标签为 `Gemini 4 Hydrogen (Medium)`；宿主独立复跑 3 个验收测试全部通过。说明 2 分钟来自本次显式参数，`relay.mjs` 默认传 `30m`，`agy` 自身 `--print-timeout` 默认 0s 表示不设上限。

## 与 OMP 原生方案的关系

OMP 的 PR 21239 做同一件事：把子任务交给官方 `agy` 的 `stream-json` 会话，`agy` 使用自己的工具与循环。差别是它额外提供子代理界面、进度、取消、会话恢复与结果校验，并绑定 OMP 的子代理机制。上面三种方案可用于任何能执行命令或接 MCP 的宿主。按 PR 21239 源码（`agy-cli-runner.ts`），两者在协议、干预方式与权限上存在差异：`agy-delegate` 以阻塞方式运行 `agy --print` 处理单次 brief，结束后靠 `--resume-last` 续聊，默认请求 `auto` 模式而不自动跳过确认；PR 21239 通过 `task.agySubagents` 与 `task.agyBinary` 启用（默认关闭），启动 detached 的 `agy --input-format stream-json --output-format stream-json --dangerously-skip-permissions` 长驻会话，解析 `init`、`step_update`、`result` 事件，支持中途写 stdin 追加消息以及发 `SIGINT`（`STEER_INTERRUPT_GRACE_MS = 500` ms 宽限）后以 `--conversation <id>` 原地续接，并提供 `cancel_subagent` 与进程树清理；路由守卫会把 `vibe` worker、只读、离线、设成本上限及依赖 OMP 专属工具的派发留在原生 OMP，但进入 `agy` 的子代理会固定携带 `--dangerously-skip-permissions` 自动批准全部工具请求。

截至 2026-12-05，PR `#21239` 仍处于 `OPEN` 状态（`Draft: false`），总计 1 个 commit、涉及 12 个文件；作者 `@jerryfane` 于 `2026-12-01 05:57` 将分支由 `0663041` 强推至 `2edbc72` 后再无新提交，最后更新时间为 `2026-12-02T13:41:22Z`。页面显示无评审（`No reviews`）、无标签、无负责人，参与者仅有 `@jerryfane` 一人，`@chatgpt-codex-connector` 自动评审因额度用尽失败；2026-12-02 第三方 fork `eggpeat/oh-my-pi` 的两个 open PR（`#277` 与 `#278`）引用了 `#21239`。与之形成对照的是配套统计 PR `#21240`（`feat(stats): ingest Antigravity CLI (agy) usage into omp stats`，同于 `2026-12-02T13:41:22Z` 更新）：`#21240` 已挂 6 个标签（含 `triaged` 与 `review:p3`），并由维护者 `@roboomp` 于 `2026-12-01T05:59:50Z` 给出 `P3` 级评审，指出 `db.ts` 里的定价策略应迁入 KDL 规则且依赖 `#21239` 的 `agy_session` 镜像去重在 `main` 上尚无调用方；作者于 `2026-12-01T06:59:52Z` 回复清理计划并向维护者询问定价口径（`pricing-status "included"` 还是 KDL `pricing-peer`）及默认开启还是 opt-in。维护者已评审配套统计 PR，但尚未对 `#21239` 本身表态。

> **Status: Outdated** (2026-12-23)
> PR `#21239` 已于 `2026-12-21T05:13:19Z` 被关闭，GitHub API 显示 `merged_at=None`（未合入）。此前 12-05 快照中「仍为 OPEN」的记录已失效。该提案关闭后，OMP 内按 §6 允许范围让原版 `agy` 自跑完整循环的可用路径仍是下述 skill/工具级任务委派或外部 ACP 界面壳。

选型上，宿主已有后台命令与审查流程时，`agy-delegate` 的接入成本最低；需要按任务 ID 管理多任务时用 `scarletkc`；需要跨多个 MCP 客户端复用时才考虑 MCP 版本，同时接受它的默认放权。面向 Claude Code 与 Codex 的同类开源方案还有 `simplybychris/antigravity-plugin-cc`（Bash 封装 `agy -p` 与 `agy:runner` 子代理）以及 `Besty0728/sub-agy`（Python CLI 编排官方 `agy` 并在隔离 git worktree 中以 `--dangerously-skip-permissions` 运行）。

## 2026-12-23 补充委派形态与 OMP 可用入口

- **`ke4989/agy-acp-pi`（Pi 扩展 + Skill，`0.1.3`）**：提供 `/agy` 控制面板和 `agy_delegate`、`agy_usage` 工具，底层调用官方未修改的 `agy acp` 执行完整委派任务（由 `agy` 自己维护上下文与循环，满足条款第 6 条允许「把 harness 当工具或子代理调用」的形态）。首次安装默认权限为 `Preauthorize + Agent`（先出任务白名单再由 Approval Agent 审未覆盖项），也可切到 `strict` 或 `sandbox`；支持 `newSession: true` 隔离新任务上下文。它作为 Pi 包发布并依赖 Pi 提供的 peer host 模块与 `~/.pi/agent` 配置目录，判断 `[likely]` 不能免改直接装进 OMP。
- **OMP 内直接可用的合规 `agy` 入口**：本机已装 `agy-delegate` skill（本文前述 `amElnagdy/delegate-skills`，主 agent 写 brief、后台跑 `agy` 完成后审 diff）以及本机扩展 `agy_web_search`（调用官方 `agy` 自带的原生联网搜索，明确不附带 OMP 对话上下文，适合纯搜索查询）。想在 OMP 里白用 Antigravity 订阅额度又不碰 §6(b) 外部循环灰区，优先用这两类整任务/单功能委派，而不是把 `agy` 扒光挂进 OMP 主对话循环。

## 证据边界

星标为实时 API 值；机制来自各仓库文档与源码直读。`agy-delegate` 已在本机完成一次真实派发与验收，另外两种方案未运行。本次只观察到一个 MCP 阻塞案例，未排查 Headroom 服务端为何没有完成握手。2026-12-05 补充的 PR `#21239` 与 `#21240` 状态来自页面与只读详情抓取，未在本地检出分支运行，`eggpeat/oh-my-pi` `#277` 与 `#278` 仅核对标题与状态。

## See Also

- [Antigravity 第三方客户端政策、执行范围与计费边界](antigravity-third-party-policy.md) — 2026-12-01 改写后的允许与禁止边界
- [Antigravity 第三方客户端与 ACP 桥接对照](antigravity-third-party-clients-and-acp-bridges.md) — ADE/编辑器/CLI 插件实现机制及 Magpie `agy-cli` 403 案例
- [Gemini 网页池反代项目对照与工具调用机制](gemini-web-reverse-proxy-ecosystem.md) — 另一条「借网页额度」的路线及其限制
