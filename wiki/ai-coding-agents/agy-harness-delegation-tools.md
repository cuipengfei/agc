# 在任意 coding agent 里调用完整 agy：三种通用委派方案

> Sources: GitHub API 仓库元数据，2026-12-02 快照；amElnagdy/delegate-skills（README、skills/agy-delegate/SKILL.md、references/dispatch-and-poll.md、Issue 149）、scarletkc/agents（skills/antigravity-cli/SKILL.md、references/client.md）、andreilungeanu/agy-delegate-mcp（README、TECHNICAL.md、SECURITY.md、src/spawn.js、src/acp-client.js），2026-12-02 直读；can1357/oh-my-pi PR 21239
> Raw: [在任意 coding agent 里调用完整 agy：三种通用委派方案](../../raw/ai-coding-agents/2026-12-02-agy-harness-delegation-tools.md); [条款改写：允许跨 harness 调用 AGY](../../raw/ai-coding-agents/2026-12-01-antigravity-terms-harness-update.md)
> Updated: 2026-12-02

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

## 与 OMP 原生方案的关系

OMP 的 PR 21239 做同一件事：把子任务交给官方 `agy` 的 `stream-json` 会话，`agy` 使用自己的工具与循环。差别是它额外提供子代理界面、进度、取消、会话恢复与结果校验，并绑定 OMP 的子代理机制。上面三种方案可用于任何能执行命令或接 MCP 的宿主。

选型上，宿主已有后台命令与审查流程时，`agy-delegate` 的接入成本最低；需要按任务 ID 管理多任务时用 `scarletkc`；需要跨多个 MCP 客户端复用时才考虑 MCP 版本，同时接受它的默认放权。

## 证据边界

星标为实时 API 值；机制来自各仓库文档与源码直读，未在本机安装或运行任何方案，未发送真实模型请求。三个方案的默认权限差异来自各自文档，未实测拦截效果。

## See Also

- [Antigravity 第三方客户端政策、执行范围与计费边界](antigravity-third-party-policy.md) — 2026-12-01 改写后的允许与禁止边界
- [Gemini 网页池反代项目对照与工具调用机制](gemini-web-reverse-proxy-ecosystem.md) — 另一条「借网页额度」的路线及其限制
