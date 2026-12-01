# 在任意 coding agent 里调用完整 agy：三种通用委派方案（2026-12-02）

> Source: GitHub API 仓库元数据，2026-12-02 快照；skills.sh 目录页 `https://skills.sh/amelnagdy/delegate-skills/agy-delegate` 与 `https://skills.sh/scarletkc/agents/antigravity-cli`；GitHub amElnagdy/delegate-skills（README、skills/agy-delegate/SKILL.md、references/dispatch-and-poll.md、Issue 149）、scarletkc/agents（skills/antigravity-cli/SKILL.md、references/client.md）、andreilungeanu/agy-delegate-mcp（README、TECHNICAL.md、SECURITY.md、src/spawn.js、src/acp-client.js）；can1357/oh-my-pi PR 21239
> Collected: 2026-12-02
> Published: 各仓库无统一发布日期，标 Unknown

## 1. 三者对照

| 项目 | 形态 | 仓库 stars/forks | 宿主依赖 | 默认权限 |
|---|---|---:|---|---|
| amElnagdy/delegate-skills 的 `agy-delegate` | skill + Node 脚本 | 2685 / 227（整个技能合集） | Shell、文件读写、Node、Git | 继承 `agy` 自身权限，不自动跳过审批 |
| scarletkc/agents 的 `antigravity-cli` | skill + Python CLI | 232 / 14 | Shell、Python 3.12+（标准库） | 继承 `agy` 自身权限 |
| andreilungeanu/agy-delegate-mcp | MCP 服务 | 2 / 0 | MCP 客户端、Node 20+ | 自动批准全部工具请求，含 `ask` 与 `plan`；工作目录不构成访问边界 |

skills.sh 目录页显示 `agy-delegate` 约 6.8K 次安装，`scarletkc` 的 antigravity-cli 为 1 次。

## 2. `agy-delegate` 的工作方式

流程为：宿主写任务说明文件 → 调用附带脚本 → 脚本启动官方 `agy --print` → 读取结果文件 → 宿主检查修改、跑验证、决定是否提交。

skill 文档要求宿主具备执行命令与读写文件的能力，安装时可只装单个 skill：`bunx skills add amElnagdy/delegate-skills --skill agy-delegate`。

作者在文档中写明 Claude Code 已实际使用，其他宿主属「设计上支持、未逐一验证」。

已知问题：Issue 149 报告 Windows 高负载下版本探测超过十秒，会在正式派发前失败。

默认要求宿主审查后再提交，实际提交授权仍应沿用宿主自身的规则。

## 3. `scarletkc/agents` 的 antigravity-cli

提供任务级接口：`start` 拿到任务 ID，`status` / `wait` 查进度，`reply` 在当前轮结束后继续交代，`cancel` / `close` 终止或关闭。

实现为每个任务一个后台管理进程：执行一轮时启动 `agy`，结束后收集结果；收到后续任务时重启 `agy` 并恢复同一会话。因此续聊保留上下文，但每轮都有 CLI 启动开销。

依赖 Python 3.12+ 标准库，不引入 MCP 服务。文档说明取消不会回滚已修改的文件。

## 4. `agy-delegate-mcp`

以 MCP 服务形式暴露委派能力，底层同样启动官方 `agy acp` 并把完整任务交给它执行（`src/spawn.js` 与 `src/acp-client.js`）。

`SECURITY.md` 的权限说明是：自动批准全部工具请求，包括 `ask` 与 `plan` 模式；工作目录不构成访问范围限制。项目仓库仅 2 stars，属新项目。

## 5. 与 OMP PR 21239 的差别

OMP 的 PR 21239 做的是同一件事（把子任务交给官方 `agy` 的 `stream-json` 会话），额外提供子代理界面、进度展示、取消、会话恢复与结果校验。差异在于它绑定 OMP 的子代理机制；上面三个方案可用于任何能执行命令或接 MCP 的宿主。

## 6. 证据边界

星标为实时 API 值；机制来自各仓库文档与源码直读，未在本机安装或运行任何方案，未发送真实模型请求。三个方案的默认权限差异来自各自文档，未实测拦截效果。`agy` 账号处于停用状态时，这些方案都需先恢复权限才能使用。
