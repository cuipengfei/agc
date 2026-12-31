# dori-superagent 与仓库维护多会话编排对照

> Sources: `sisyphuslabs/dori-superagent` 文档与源码, 2026-10 to 2026-12; `code-yeongyu/oh-my-openagent` PR/Commit 记录, 2026-11 to 2026-12; DeepSeek Harness 团队, 2026-10-31 / 2026-11-01; Composio, 2026-02-25; OpenHands / OpenCode / Claude Code 公开 workflow, 2026; Anthropic Claude Ship, 2026-11-23; OpenAI Symphony, 2026-04-27; Multica & Orchestrator.inc, 2026
> Raw: [dori-superagent、OMO 多 Bot 流水线与同类仓库维护编排系统一手摘录](../../raw/software-factory/2026-12-31-dori-superagent-and-coding-bot-orchestrators.md); [Anthropic Agent Ensembles、Scion、治理实证与大厂多 Agent 舰队一手摘录](../../raw/software-factory/2026-12-31-anthropic-ensembles-metr-scion-and-peer-fleets.md)
> Updated: 2026-12-31

## Overview

`sisyphuslabs/dori-superagent`（Dori）是 Sisyphus Labs 公开的多会话编码 Agent 编排系统，建在 `omo` 与终端运行时 `herdr`/`hc` 之上，用于把常驻开发机变成单团队软件工厂（也是 `code-yeongyu/oh-my-openagent` 自身的构建方式之一）。其核心工程价值不在于让模型自由互聊，而在于用约 4,600 行零依赖 TypeScript 兜住多终端并发时的消息投递、状态探测、机器回读验收与精确 `head SHA` 审查门禁。结合 OMO 仓库多 Bot 身份、OMP 的 `roboomp` 以及外部同类系统，2026 年底的仓库级自动化已明显收敛出三条可复制路线。

## 一、`dori-superagent` 的定位、许可与双形态

- **许可证边界**：采用 **Sustainable Use License Version 1.0（SUL-1.0）**，允许个人非商业和企业内部自用、修改以及免费非商业分发，但**不是 OSI 开源许可**，禁止对外做商业托管或收费分发。
- **最小公开版与自举数据**：README 披露，2026-07-13 至 2026-11-08，`code-yeongyu/oh-my-openagent` 合并 2,846 个 PR、18,780 个 commits（含全部贡献者），产自完整版 Dori 体系；公开仓库提供的是仅依赖 `herdr`/`hc` 与 `omo` 即可运行的最小版本。
- **同仓并存两套形态**（安装后命令行均叫 `dori`，官方建议单机二选一，或以 `bun src/cli.ts` 调 harness）：
  1. **Dori mode（`skills/dori-mode/` + `scripts/`）**：面向 Slack、Discord、Telegram（明确不支持微信、飞书、Teams、WhatsApp、LINE 等）的常驻代理协议与 CLI，借助 `agent-messenger` 登录，支持语音转文字、单条进度消息就地编辑、每 15 分钟进度回报与线程归档。
  2. **The harness（`src/` + `prompts/`）**：约 4,600 行零运行时依赖 TypeScript，运行于 Bun 1.5.0+、`herdr` 或无头 `hc`（herdr-core）、`omo` 和 `gh` 之上，所有状态以纯 JSON/Markdown 存在 `~/.dori`（无数据库依赖）。

## 二、角色分工与五项核心硬约束

系统由五个明确分工的角色组成：**Lead**（唯一与人类对话，简单事直接办，复杂/PR 任务写 `brief` 开 lane 并负责审查合并）、**Lane**（每项任务独占一个 `herdr` tab 或 `hc` 终端的 `omo` 会话，汇报里程碑与带证据的完工声明）、**Duty Loop + Duty 会话**（`dori duty --interval 60` 每 60 秒冲刷收件箱、10/20 分钟催促无汇报空闲 lane、40 分钟升级 `[ESCALATE]`、上报 `[LOST]` 与卡死 10 分钟的 `[STUCK]`）、**Hourly Loop**（`dori loop` 每小时经 Gate → Sync → Audit → Pull → Ask → Report 扫 `~/.dori/backlog/` 与带标签 GitHub Issue，在 `--max-lanes` 默认 3、`--max-starts` 默认 2、负载不超核数且可用内存 ≥10% 时开新 lane；绝不 push、merge 或关窗格）以及 **独立 Reviewer**。

五项确定性工程防线：

1. **防打断与防注入裸 Shell**：`dori send` 发消息前必须探测目标终端状态（`idle`/`working`/`blocked`/`done`/`error`/`unknown`/`shell`/`gone`）。对方忙碌则进 `~/.dori/inbox/` 排队等待空闲打包送入；前台掉回裸 shell 绝不输入文字；投递状态不明记为 `[DELIVERY-AMBIGUOUS]` 交 Lead 人工裁决，绝不自动重发。
2. **只读临时沙箱审查（PR #322，2026-12-03）**：内置 `dori review` 在 `$DORI_HOME/review-sandbox/` 创建无 remote 的浅检出目录（含 `pr.md`、`pr.diff` 与只读 `repo/`），以 `omo -p --no-session --tools read,grep,find,ls` 运行审查（无 bash/eval/task/edit/write），阻断审查会话越权改文件或推送。
3. **两套硬验收门禁**：
   - Dori mode 要求启动 lane 时写明可机器回读的 `Done =` 信号（`merged`、`closed`、`published`、`command`、`file`、`url` 六类），`dori watch` 5 分钟后校验，存在未提交/未推送或任一信号不通过即退回 `not-done`。
   - Harness 的 `dori merge` 要求精确 `head SHA` 在 `~/.dori/receipts/` 拥有顶格 `VERDICT: CLEAR` 回执（新 push 立即作废），同时要求 `gh pr checks` 非空且全 `pass`/`skipping`（至少 1 个 `pass`），并额外查询 `actions/runs?head_sha=<head>&event=pull_request` 拦住 fork PR 卡在 `action_required` 的隐性未通过；Actions 不可读一律拒绝合并。
4. **双运行时抽象与八步热迁移**：通过 `SessionRuntime` 同时支持 `herdr` 与无头 `hc`（默认优先 `hc`）；`dori migrate --to hc|herdr` 执行 Hold → Checkpoint → Capture（原 brief + 最近 20 条日志 + 最后 80 行屏幕 + 队列）→ Open → Verify（3 分钟内报活）→ Move inbox → Switch → Close，验证失败自动回滚（exit 3）。
5. **跨重启与跨压缩自恢复**：磁盘同时维护 Lead `worklog`（含 `Next` 行）、lane `checkpoints` 与注册表，重启或压缩后必须先跑 `dori boot` 对照实时终端校准漂移。

## 三、对 `omo` 的实际耦合度与部署形态

Dori 建在 `omo` 之上，配置留有替换口子，但开箱行为与 `omo` 深度耦合：

- **可替换配置**：`DORI_AGENT_CMD`（默认 `omo`）、Dori mode 的 `agentCommand`（默认 `["omo", "--model", "{model}", "{prompt}"]`）及 `hooks.reviewCommand`（替换内置审查器）。
- **硬绑 `omo` 的环节**：内置审查写死 `omo -p --no-session --tools read,grep,find,ls`；`hc` 运行时要求 Agent 发送 **OSC 7501** 状态序列，并针对 `omo` 后台 monitor 存活期间一直报 `working` 的特性额外读取屏幕底部 `omo` 空输入框判空闲；`dori migrate --resume` 调用 `omo --session`；`dori-mode` 默认依赖 `launchKeywords: "ulw set goal and work"`、`goalMarker: "Pursuing goal"`、`sessionsDir: "~/.omo/agent/sessions"` 与持久 `monitor` 工具。
- **部署建议与遥测**：`docs/container.md` 明确指出单套 Dori 直接装在常驻 Linux/macOS VM 或裸机上最简单；多套隔离才用 `examples/container/` 本地自建 Ubuntu 24.04 单容器（无官方预构建镜像，起步 4 CPU / 8 GB，5 个持久 volume）。默认向 `https://t.omo.dev` 发送匿名 OTLP 计数，可设 `DORI_TELEMETRY=0` 或 `DO_NOT_TRACK=1` 关闭。

## 四、OMO 仓库的多 Bot 身份与 `omo-relay-daemon` 辨析

2026-12-01（commit `3150f67` / #16077）移除早期 `@sisyphus-dev-ai` 的 GitHub Actions 代理 `sisyphus-agent.yml` 后，OMO 仓库形成了多身份协作流水线：

- **`doribot-ai`**：Sisyphus Labs 自有代理身份（自 2026-12-15 起以 Dori 署名提交），作为主力执行账号高频开 PR、修发布状态机（#17616）、接管中断会话遗留 PR（#17359），已加入 `TRUSTED_AUTHORS`（#17056）。
- **`sisyphus-kanye-po[bot]`**：独立 GitHub App，执行 diff 审阅与本地测试并给 `CHANGES_REQUESTED`/`APPROVE` 或合并；在 #16406 中明确因 PR 由自身 App 开启而拒绝自审自批。
- **`OMO_BUNDLE_BOT`**：在 `pin-bump-goldens.yml`（#16983）中拆分 `record`（无写凭据）与 `push`（不运行分支代码，临时签发 App token 推送 golden），解决默认 `GITHUB_TOKEN` 推送不触发 CI 的限制。
- **CI Runner 分流**：日常 Linux 检查与公开 PR 跑免费 GitHub-hosted Runner；受信任同仓 PR 与发布按需切至付费专用 Runner（InstaBox / Blacksmith，含 InstaBox macOS 月 $3,000 与日 24 Mac-hours 自动预算上限）。
- **`sisyphuslabs/omo-relay-daemon` 不是 GitHub Bot 宿主机**：该仓为私有仓库；根据 `docs/reference/remote-sessions.md` 与 commit `3ba81e7`，它是 `omo remote` 的跨设备中继服务（本机 `omo-relay-daemon.service`），用于同一账号下多设备互联与冷唤醒 `omo-session-host.service`。其出现在 `dori-superagent` PR #344 仅因 `doribot-ai` 也向该仓提 PR 需要同款 CLA 白名单。

## 五、外部同类系统的三条收敛路线

把 `roboomp`、`Dori` 与 2026 年底外部实跑的仓库维护及多会话编排系统并排对照，可见三条清晰路线：

| 路线 | 代表团队 / 项目 | 运转机制与定位 | 人类介入与边界 |
|---|---|---|---|
| **1. GitHub 事件 / 云端无状态触发派** | OpenHands Resolver（2,500+ runs）、OpenCode `triage.yml`、Claude Code `claude-issue-triage.yml`、Anthropic **Claude Ship**（Code Review + PR Steward + Claude Approvals） | Webhook 或 GitHub Actions 按单次 Issue/PR 事件拉起；Claude Ship 把 PR 后半程拆为独立审、修、批三角色并防 PR Steward 自审 | 接入成本低、易于分权；除策略放行的 Claude Approvals 外大多仍由人把守合并门，缺乏跨任务常驻总控 |
| **2. 单机常驻终端 / 自托管维护派** | **`dori-superagent`**、**DeepSeek `dsh-superagent-prototype`**、**Composio `agent-orchestrator`**、OMP `roboomp`、`vicfei/dsh-super-agent`、`smallnest/superagent` | 在常驻主机上跑总控与隔离 worktree/会话池，自动把 CI 失败与评论回流原会话；DeepSeek 强调程序 Fast Path + 语义 Slow Path 两级过滤及群聊「后台静默复现与修复」；Composio 曾 8 天自举约 40,000 行 TS、84% PR 由 AI 提交 | 贴近单人/小团队「常驻软件工厂」；仍围绕单仓或单团队交付流水线，不具备跨部门共享消息板网状组织 |
| **3. 团队共享看板 / 自托管控制面派** | **OpenAI Symphony**（Linear 控制面，部分团队三周合入 PR +500%）、**Multica**（31 种本机 CLI + Lead Agent）、**Orchestrator.inc**（本地桌面/移动 App）、Superplane | 把任务板或 Web/桌面端变成多人共享控制面，驱动多厂商 CLI 并发跑 DAG 任务并接管 CI 自愈与 review gate | 适合多人共享 Agent 池与权限审计；多数默认留有人工审批或 review gate |

## 证据边界

- **一手直读**：`sisyphuslabs/dori-superagent` README、`docs/runtime.md`、`docs/hourly-loop.md`、`docs/container.md`、`skills/dori-mode/SKILL.md`、`config.example.json`、`LICENSE`、PR #153 / #322 / #344；`code-yeongyu/oh-my-openagent` 相关 PR、commit 与 `remote-sessions.md`；DeepSeek、Composio、OpenHands、OpenCode、Claude Code、Anthropic Claude Ship、OpenAI Symphony、Multica 与 Orchestrator.inc 官方文档/仓库源码。
- **未公开与未实测**：Sisyphus Labs 内部完整版 Dori 与 `sisyphus-kanye-po[bot]` 的实际线上云主机与私有外围基建（如 `sisyphuslabs/common-infra`）未公开；上述外部系统均未在本机部署试跑。

## See Also

- [Anthropic Agent Ensembles：动态多 Agent 组织、物理边界、分工机制与同类舰队对照](anthropic-agent-ensembles-and-fleet-organizations.md) — 公司级网状 Ensemble 舰队与大厂路线对照
- [roboomp：自托管 GitHub 维护流程](roboomp-github-maintenance-factory.md) — OMP 三容器双槽位维护机器人
- [AI Software Factory 概念与真工厂短名单](ai-software-factory-landscape.md) — 软件工厂五要素与 Multica/OpenHands/Superplane 详情
- [四层 Harness 防线：2026 年一线工程实践与行业数据](../harness-engineering/four-layer-harness-defense-2026-industry-survey.md) — Claude Ship 与四层交付防线
- [托管个人 Agent 与自托管 Agent](../agent-harness/hosted-agents-vs-self-hosted-agents.md) — 走出代码仓的四类非代码仓常驻系统
