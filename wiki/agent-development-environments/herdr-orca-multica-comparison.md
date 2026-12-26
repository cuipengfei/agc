# Herdr、Orca 与 Multica：定位、用户画像与开箱真实功能差距

> Sources: Herdr 官方文档与源码（v0.9.5 / v0.1.21 / v0.1.23）及第三方扩展 README，2026-12-09 核对；Orca 官方文档与发布记录（v1.4.300），2026-12-09 核对；Multica 官方文档、源码、PR 与许可证（v0.14.3），2026-12-09 核对
> Raw: [herdr-app-core-mods-and-security](../../raw/herdr-plannotator/2026-12-09-herdr-app-core-mods-and-security.md); [orca-v1-4-300-surfaces-bots-computer-use](../../raw/agent-development-environments/2026-12-09-orca-v1-4-300-surfaces-bots-computer-use.md); [multica-v0-14-3-governance-limits-and-license](../../raw/software-factory/2026-12-09-multica-v0-14-3-governance-limits-and-license.md)
> Updated: 2026-12-13

## Overview

Herdr、Orca 与 Multica 都能同时驱动多个 coding agent，但三者处在不同的产品层级：Herdr 是终端原生工作区与可改写桌面壳（含 Herdr TUI 与 Herdr App / herdr-core 两条互不联通的产品线），Orca 是单人重交互的本地视觉 Agent IDE，Multica 是多人共享的异步工单与 Agent 权限治理平台。截至 2026-12-09 的版本快照（Herdr TUI v0.9.5、Herdr App v0.1.21、herdr-core v0.1.23、Orca v1.4.300、Multica v0.14.3），三家在开箱可用的真实功能上存在明确错位。

## 定位与典型用户画像

| 维度 | Herdr（TUI + App / herdr-core） | Orca（v1.4.300） | Multica（v0.14.3） |
|---|---|---|---|
| 最小工作单元 | 终端会话 / pane | Git worktree / 多仓库工作区 | 团队看板上的共享 Issue 与多次 run |
| 主要使用者 | 习惯终端与 SSH 的单人开发者 | 提交前密集审代码和调页面的单人开发者 | 多人共用机器与 agent 的研发团队 |
| 基础设施门槛 | 单二进制，零数据库、零网页服务、零账号 | 桌面 Electron 包或 Linux 无头服务端 | Next.js 16 + Go + PostgreSQL 17 + daemon，需账号 |
| 审阅与交互方式 | 实时进真实终端；App 默认只读预览与 `git add -A` 提交 | 官方应用内编辑器、批量行级 diff 批注、内置浏览器 | 看执行日志与中途纠偏，完整审阅在外部 Git PR |

- **Herdr** 适合常驻终端模拟器或远端 Linux SSH、希望零账号零数据库且随时接回活终端的个人开发者，也适合想让 agent 直接改本地文件定制桌面界面的用户。
- **Orca** 适合一个人同时跑多条 worktree、需要在本地提交 PR 前一边看网页效果、一边改代码并批量批注改动的前端与全栈开发者。
- **Multica** 适合需要多人共享机器与 agent、按角色和按 agent 管权限、把需求、依赖、交接和执行日志留在团队工单里的中小团队。

## 开箱即用的四项真实功能差距

把官方开箱可用与第三方扩展拼装、未合并 PR、外部机器人中转分开后，三家的真实功能边界如下：

| 真实功能 | Herdr | Orca | Multica |
|---|---|---|---|
| 纯 SSH 接回活着的交互终端 | 官方原生支持 | 无（Linux 无头包只是服务端） | 无（PTY PR `#2724` 已关闭未合并） |
| 提交前应用内改代码 + 批注 diff + 点网页调试 | 默认只有只读预览与提交，其余靠第三方 mods 拼装 | 官方原生打通，开箱即用 | 无（diff PR `#11607` 与批注 `#11846` 仍 open） |
| 多人分角色权限 + 按 agent 管谁能调用 | 无（herdr-core 明确不做权限隔离） | 无（Bot 使用机主个人机器与权限） | 官方原生支持 |
| 让 agent 直接改文件热更新应用界面 | Herdr App 原生支持 | 无 | 无 |

## 各自站得住的架构级独有优势与真实边界

### Herdr

- **纯 SSH 真实终端多路复用**：后台运行时持有真实终端，客户端断开后程序继续运行，电脑与手机均经 SSH 直连 herdr-core，无需厂商账号或中转。herdr-core v0.1.23 还支持符合 OSC 7577 的程序重启后恢复。
- **界面即本地可热改文件**：Herdr App 把布局、侧栏、标签与 JS mods 存成可编辑文件，支持热重载，可由 agent 直接改写界面。
- **真实边界**：Herdr TUI 与 Herdr App / herdr-core 服务器不互通、不共享 agent；App 默认 `Files` 为只读预览，`Changes` 提交会执行 `git add -A`；编辑器（`werlang/herdr-file-editor`）、行级 diff 批注（`derangga/herdr-review-annotate`）、浏览器元素拾取（`MattJColes/herdr-web-browser`）与 macOS 桌面操控（`jhionan/herdr-computer-use`）均属第三方扩展，未在本机实测；`herdr-core` 明确不是沙箱也不是权限代理；官方无 Web 客户端（社区存在 `dissonantP/herdr-web`）。

### Orca

- **官方开箱整合的本地视觉调试台**：在同一个本地 worktree 上下文内整合 Monaco 编辑器、内置 Chromium 浏览器、Design Mode、应用内批量行级 diff 批注、v1.4.294（2026-12-07）新增的多仓库联合工作区（每仓库一 worktree + 共享 Source Control 视图）以及 Beta 级 `orca computer`。
- **真实边界**：Orca 内置 GitHub Projects 与 Linear 看板视图，但工单与权限归属外部服务；Bot 新会话默认继承 `Full access` 且使用机主个人权限；Design Mode 源码定位仅在存在开发模式 source map 时可用；`orca computer` 在 Linux Wayland 原生窗口下不接受模拟键鼠，GNOME Wayland 截图报错，Linux 不支持 `launch-app`；Linux 无头服务包自身不含浏览器 pane 与配对 Web 客户端；多 agent 编排仍标为 Experimental。

### Multica

- **原生多人权限治理与两道隔离门**：具备 `owner`、`admin`、`member` 与项目范围 `guest`（guest 不能运行 agent）；按 agent 设 `Access`（管理员不能绕过 `Access` 直接运行），按 runtime 机器设私有/公开/指定成员共享。
- **以共享工单为核心的持久上下文与接力**：支持 31 个本机已装 CLI（含 `omp`、`agy`、`dsh`、`kimi`、`qwen` 等；Gemini CLI 已移除）、v0.13.0 工单阻塞依赖与自动唤醒、Squad leader 路由与成员交接，以及 Slack、中国大陆飞书、社区维护的钉钉/企微/Telegram/微信触发通道。
- **真实边界**：agent 绑定具体 runtime，机器离线时排队任务不会自动转移到其他机器；成本统计仅为估算值，未上报 token 或缺定价的模型会显示 `$0`；worktree 隔离不等于安全沙箱（进程拥有 daemon 所在 OS 用户权限），撤权对离线机器上已在跑的进程要等重连才生效；无 sprint/cycle/roadmap 与 Linear/Jira 自动同步；根许可证在 Apache License 2.0 外附加了商业托管（即使免费向第三方提供托管）与商业嵌入限制，并非纯 MIT，`server/ee/` 与 `packages/ee/` 采用临时免费许可。

## 跨层参照：HumanLayer

HumanLayer 与 Multica 同属多机 daemon 加数据库同步的协作平台层，与本文中的单人工作台不同层。它以跨会话 task 文档与 RPI 阶段流为主轴，基础设施为 Postgres + Electric + Redis + MinIO + Durable Streams + oRPC API + daemon，官方主推云端账号；机制与 WSL2 试用路径见同目录的 [HumanLayer 协作工作台](humanlayer-collaboration-workspace.md)。

## 证据边界

- 本文全部结论来自 2026-12-09 对三家官方文档、固定版本源码、changelog、PR 状态、许可证原文及第三方扩展 README 的核对，未在本机对三家全部功能做安装实测。
- 单人场景下 Multica 后台服务与权限层的运维负担属于架构推断。

## See Also

- [T3 Code、Orca 与 Herdr TUI 的运行形态和本地化边界](t3code-orca-herdr-run-surfaces.md)
- [Herdr App、herdr-core 与手机](../herdr-plannotator/herdr-app-core-mobile.md)
- [AI Software Factory 概念与真工厂短名单](../software-factory/ai-software-factory-landscape.md)
- [HumanLayer 协作工作台：多机 daemon 与 WSL2 试用](humanlayer-collaboration-workspace.md)
- [多 Agent 黑板交接、反编排论点与基础软件信任瓶颈](../harness-engineering/blackboard-handover-and-verification-bottleneck.md) — 多仓库基础设施场景下弃用 Orca/T3 Code、退回原生 CLI 加共享文档黑板的反方视角
