# Multica v0.14.3 架构、权限治理、局限与许可证核验摘录

- **Sources**:
  - https://github.com/multica-ai/multica/blob/v0.14.3/README.md
  - https://multica.ai/docs/self-host-quickstart
  - https://multica.ai/docs/compare/worktree-managers
  - https://multica.ai/docs/compare/linear-jira
  - https://multica.ai/docs/team-agent-pool
  - https://multica.ai/docs/daemon-runtimes
  - https://multica.ai/docs/squads
  - https://multica.ai/docs/providers#steer-a-running-run
  - https://multica.ai/docs/security-model
  - https://multica.ai/docs/analytics#how-cost-is-calculated
  - https://github.com/multica-ai/multica/releases/tag/v0.13.0
  - https://github.com/multica-ai/multica/releases/tag/v0.14.3
  - https://github.com/multica-ai/multica/blob/5258ad93a0001852ce81596c5bafcce2adaec56f/packages/views/common/task-transcript/trace-event-presenter.ts#L230-L252
  - https://github.com/multica-ai/multica/blob/5258ad93a0001852ce81596c5bafcce2adaec56f/LICENSE#L24-L90
  - https://github.com/multica-ai/multica/blob/5258ad93a0001852ce81596c5bafcce2adaec56f/server/ee/LICENSE#L1-L37
  - https://github.com/multica-ai/multica/pull/2724
  - https://github.com/multica-ai/multica/pull/11607
  - https://github.com/multica-ai/multica/pull/11846
  - https://github.com/multica-ai/multica/issues/9701
- **Published**: 2026-11 to 2026-12-09
- **Collected**: 2026-12-09

## 版本、架构与 CLI 支持

- 截至 2026-12-09 最新版本为 v0.14.3（v0.13.0 于 2026-11 加入工单阻塞依赖及自动唤醒；v0.14.3 新增 steering 附件与文档 block editor 增强）。
- 架构由 Next.js 16（Web）、Electron（桌面）、Expo / React Native（iPhone/iPad，iOS 端目前需从源码构建）、Go（Chi + WebSocket）后端、PostgreSQL 17 以及本机/远端 Agent daemon 构成；需要账号登录，支持云端或 Docker Compose / Helm 自托管。
- 工作单位为共享 Issue 与多次 run；执行机器通过 daemon 运行，单机默认并发上限 20 个 run、单 agent 6 个 run，使用受管 checkout、Git worktree 或本地目录。
- 支持 31 个本机已安装并登录的 agent CLI：Claude Code (`claude`)、OpenAI Codex (`codex`)、Cursor Agent (`cursor-agent`)、GitHub Copilot CLI (`copilot`)、OpenCode (`opencode`)、OpenClaw (`openclaw`)、Hermes (`hermes`)、Pi (`pi`)、Antigravity (`agy`)、CodeBuddy、DevEco Code、Grok、Kimi、Kiro CLI、Qoder CLI、Qoder CN、Qwen Code、QwenPaw、Reasonix、Trae CLI、DeepSeek Harness (`dsh`)、Oh-My-Pi (`omp`)、MiniMax Code (`mcode`)、Dim、Huawei Cloud CodeArts、ZeroClaw、Muse Code、Devin CLI、Amp、Factory Droid、ZCode。Gemini CLI 已从内置工具移除。
- IM 触发通道支持 Slack、Feishu/Lark（新接入目前仅限中国大陆飞书）、DingTalk、WeCom、Telegram、WeChat（后四者为社区维护，微信仅接受扫码绑定账号的私聊）。

## 团队权限治理与两道隔离门

- 工作区角色包含 `owner`、`admin`、`member` 以及项目范围 `guest`（guest 不能运行 agent）。
- 两道独立权限门：
  1. 按 agent 设置 `Access`（仅自己、整个工作区或指定成员）；文档明确说明管理员可管理 agent，但不能绕过 `Access` 直接运行。
  2. 按 runtime 机器设置私有、公开或指定成员共享。
- 撤销权限会取消相关运行并暂停 autopilot，但离线机器上已在运行的进程可能继续执行直到重新连上服务器。
- Squad 协作机制先唤醒 leader 路由任务，而非默认全员并行，并支持成员直接交接。

## 功能边界、安全模型与成本口径

- 官方对比页明确说明没有应用内完整 diff 审阅器或每任务交互式终端（审阅留在外部 Git PR）。
- 源码与 PR 核对：
  - `trace-event-presenter.ts` 支持在执行日志中将部分工具事件渲染成 diff，不等于完整变更集审阅。
  - 交互式终端 PR `#2724` 已关闭未合并。
  - 完整 run diff PR `#11607` 与行级批注 PR `#11846` 仍处于 open 状态，未发布。
  - 独立代码编辑器需求 `#3213` 仍 open（v0.14.3 的文档 block editor 不是仓库代码编辑器）；可控浏览器需求 `#9701` 仍 open；未见原生 Design Mode 或原生桌面 Computer Use。
- 规划限制：具备项目、Gantt 和子工单，但官方明确说明没有 sprint、cycle、roadmap，也没有与 Linear/Jira 自动同步。
- runtime 局限：agent 绑定具体 runtime 机器，机器离线时排队任务不会自动转移到其他机器。
- 安全边界：默认执行进程拥有 daemon 所属操作系统用户的权限，worktree 隔离不等于安全沙箱；共享机器需使用专用用户、容器或 VM；工单、日志、上下文及自定义环境变量/MCP 配置会存储在服务器。
- 成本口径：按工单、agent、squad 汇总的是估算值；未上报 token 或缺定价的模型会低估甚至显示 `$0`，自定义价格仅保存在当前设备。

## 许可证边界

- v0.14.3 根 `LICENSE` 在 Apache License 2.0 原文之外增加了附加条件：组织内部使用免费；向第三方提供托管服务（即使免费）或将其嵌入对外商业产品均需商业许可；不得随意移除界面品牌和版权展示，无界面使用后端、daemon 或 CLI 时需按条款署名。并非纯 MIT 或纯 Apache 2.0。
- `server/ee/LICENSE` 与 `packages/ee/` 采用临时许可：当前版本免许可密钥和费用，未来版本可能收费，已取得版本继续按其附带条款使用。
