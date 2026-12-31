# dori-superagent、OMO 多 Bot 流水线与同类仓库维护编排系统一手摘录

> Source: `sisyphuslabs/dori-superagent` (`https://github.com/sisyphuslabs/dori-superagent`, `docs/runtime.md`, `docs/hourly-loop.md`, `docs/container.md`, `skills/dori-mode/SKILL.md`, `skills/dori-mode/references/config.example.json`, `LICENSE`, PR #153, PR #322, PR #344); `code-yeongyu/oh-my-openagent` (commit `3150f67` / #16077, #16406, #16983, #17056, #17159, #17359, #17616, `docs/reference/remote-sessions.md`, commit `3ba81e7`); `deepseek-ai/dsh-superagent-prototype` (`https://github.com/deepseek-ai/dsh-superagent-prototype/`, ChinaModelAPI 2026-11-02 全文英译); `ComposioHQ/agent-orchestrator` (`https://composio.dev/blog/the-self-improving-ai-system-that-built-itself`); `OpenHands/OpenHands` (`openhands-resolver.yml`); `anomalyco/opencode` (`triage.yml`); `anthropics/claude-code` (`claude-issue-triage.yml`); Anthropic Claude Ship (`https://code.claude.com/docs/en/claude-ship`, `https://code.claude.com/docs/en/pr-steward`, `https://claude.com/resources/articles/introducing-claude-ship`); `multica-ai/multica`; `OrchestratorInc/agent-orchestrator`; `vicfei/dsh-super-agent`; `smallnest/superagent`
> Collected: 2026-12-31
> Published: 2026-02-25 to 2026-12-23

## 1. sisyphuslabs/dori-superagent（Dori）

- 许可证：**Sustainable Use License Version 1.0（SUL-1.0）**。允许个人非商业或企业内部业务自用与修改、免费非商业分发；不属于 OSI 开源协议，禁止对外提供商业托管或收费分发。
- 仓库组成（两套并列，安装后 CLI 均命名为 `dori`，官方建议单机二选一，或用 `bun src/cli.ts` 调 harness）：
  - **Dori mode（`skills/dori-mode/` + `scripts/`）**：面向聊天软件（Slack、Discord、Telegram，明确不支持 Teams/WhatsApp/LINE/WeChat/iMessage/KakaoTalk/Lark）的常驻 skill + CLI，通过 `agent-messenger` 登录，支持语音转文字、单条状态消息就地编辑、每 15 分钟进度回报与线程归档。
  - **The harness（`src/` + `prompts/`）**：约 4,600 行零运行时依赖 TypeScript，运行在 Bun 1.5.0+、herdr 或 hc（herdr-core）、omo 与 `gh` 之上。
- 自举记录（README 原文）：2026-07-13 至 2026-11-08，`code-yeongyu/oh-my-openagent` 共合并 2,846 个 PR、18,780 个 commits（含全部贡献者），由完整版 Dori 体系产出；本仓库是仅靠 `herdr` 与 `omo` 即可运行的最小版本。
- 五个核心角色与状态存储：
  - 状态全部以纯 JSON/Markdown 存在 `~/.dori`（`$DORI_HOME`）：`lanes/`、`inbox/`、`briefs/`、`receipts/`、`backlog/`、`loop/`、`duty/`。
  - **Lead**：唯一与人类对话的 `omo` 会话；简单查询/小改动直接办，需提 PR 或长耗时/并行任务写 `brief` 后开 lane，收到 `[READY]` 后走 review 与 merge。
  - **Lane**：每项任务独占一个 `herdr` tab 或一个 `hc` 终端，运行独立 `omo` 会话；通过 `dori report` 报进度、`dori ready` / `dori claim-done` 附证据交差。
  - **Duty Loop + Duty 会话**：`dori duty --interval 60` 每 60 秒运行，向变为空闲的窗格批量投递 `~/.dori/inbox/` 排队消息、10/20 分钟催促无汇报的空闲 lane、40 分钟升级 `[ESCALATE]` 给 Lead、窗格消失报 `[LOST]`、卡在 `blocked`/`error` 满 10 分钟报 `[STUCK]`；绝不合并、绝不直接找人类。
  - **Hourly Loop**：`dori loop` 每小时运行一次，顺序执行 Gate（停机文件/硬链接锁/时间间隔）→ Sync（对照 GitHub 同步已合入 PR 与已关 Issue，失联条目最多重试 2 次后转决策问题）→ Audit（3 小时静默、2 小时未关 READY、失联窗格）→ Pull（按 `--max-lanes` 默认 3、`--max-starts` 默认 2、1 分钟负载不超核数且可用内存 ≥10% 拉起无待决策的高优条目）→ Ask（`[DECIDE]` 经 Lead 问人，6 小时最多提醒 1 次）→ Record & Report。只开 lane 和发消息，从不 push、merge 或关窗格。
  - **独立 Reviewer（`dori review`）**：PR #322（2026-12-03）将其加固为在 `$DORI_HOME/review-sandbox/` 临时无 remote 检出目录中运行 `omo -p --no-session --tools read,grep,find,ls`（无 bash/eval/task/edit/write），仅读取准备好的 `pr.md`、`pr.diff` 与只读代码。
- 关键硬约束：
  - **防打断与防注入裸 shell**：发送前探测状态（`idle`、`working`、`blocked`、`done`、`error`、`unknown`、`shell`、`gone`）；忙时入队，前台为 shell 绝不输入；发送结果不明标记 `[DELIVERY-AMBIGUOUS]` 交 Lead 人工处理，绝不盲目重发。
  - **`Done =` 六类机器回读信号（Dori mode）**：`merged <owner/repo>#N`、`closed <owner/repo>#N`、`published <pkg>@<version>`、`command`、`file`（存在/sha256/JSON 字段）、`url`（HTTP 状态/正文正则）；`dori watch` 在 5 分钟后结算，存在未提交/未推送或任一信号失败即退回 `not-done`。
  - **`dori merge` 门禁（Harness）**：要求精确 `head SHA` 的 `~/.dori/receipts/` 存在顶格 `VERDICT: CLEAR`（新 push 立刻失效），且 `gh pr checks` 非空且全 `pass`/`skipping`（至少 1 个 `pass`），同时额外查询 `gh api repos/<owner>/<repo>/actions/runs?head_sha=<head>&event=pull_request` 拦截 fork PR 卡在 `action_required` 等无 check run 的情况；Actions 不可读一律拒绝合并。
- 双运行时与热迁移（`docs/runtime.md`）：通过 `SessionRuntime` 统一抽象 `herdr` 与无头 `hc`（默认优先 `hc`）；`dori migrate --to hc|herdr` 按 Hold → Checkpoint → Capture（原 brief + 最近 20 条日志 + 最后 80 行屏幕 + 队列）→ Open → Verify（3 分钟内报状态）→ Move inbox → Switch → Close 八步热迁移，失败自动回滚（exit 3）；支持 `--resume` 直接以 `omo --session` 续接。
- 对 `omo` 的实际耦合边界：
  - 可替换处：环境变量 `DORI_AGENT_CMD`（默认 `omo`）、Dori mode 配置 `agentCommand`（默认 `["omo", "--model", "{model}", "{prompt}"]`）及 `hooks.reviewCommand`（替换内置审查器）。
  - 强绑定处：内置审查写死 `omo -p --no-session --tools read,grep,find,ls`；`hc` 运行时依赖 agent 发送 **OSC 7501** 状态序列，并针对 `omo` 后台 monitor 存活期持续报 `working` 的现象额外读取屏幕底部 `omo` 空输入框判空闲；`dori migrate --resume` 调 `omo --session`；`dori-mode` 默认依赖 `launchKeywords: "ulw set goal and work"`、`goalMarker: "Pursuing goal"`、`sessionsDir: "~/.omo/agent/sessions"` 与持久 `monitor` 工具。
- 部署与遥测（`docs/container.md`）：单套 Dori 官方推荐直接跑在常驻 Linux/macOS VM 或裸机；多套隔离可用 `examples/container/` 本地自建 Ubuntu 24.04 单容器（无官方预构建镜像），持久化 5 个 volume（`~/.dori`、`~/.omo`、`~/.config/gh`、`~/.config/agent-messenger`、`~/projects`），起步配置 4 CPU / 8 GB 内存。默认向 `https://t.omo.dev` 发送匿名 OTLP 计数，可设 `DORI_TELEMETRY=0` 或 `DO_NOT_TRACK=1` 关闭。

## 2. OMO 仓库（`code-yeongyu/oh-my-openagent`）多 Bot 分工与 `omo-relay-daemon` 辨析

- 旧 GitHub Actions 代理 `sisyphus-agent.yml`（`@sisyphus-dev-ai` 评论触发）已于 2026-12-01 在 commit `3150f67`（#16077）移除；保留手动 `workflow_dispatch`（限定 `code-yeongyu` 触发）的机械合并工作流 `bot-merge.yml`。
- 2026 年 12 月公开 PR/提交显示多身份分工：
  - **`doribot-ai`**：Sisyphus Labs 组织自有代理身份（自 2026-12-15 起以 Dori 名义提交，见 `dori-superagent` PR #344），负责开主力 PR、修复发布状态机（#17616）、接管中断会话遗留 PR（#17359），并加入 `TRUSTED_AUTHORS`（#17056）。
  - **`sisyphus-kanye-po[bot]`**：独立 GitHub App，对 PR 做 diff 审阅与本地测试验证，给出 `CHANGES_REQUESTED` 或 `APPROVE` 并执行合并；在 #16406 中明确因 PR 由自身 App 开启而拒绝自审自批。
  - **`OMO_BUNDLE_BOT`（GitHub App）**：在 `pin-bump-goldens.yml`（#16983）中用短生命周期 App token 推送 golden 更新，解决默认 `GITHUB_TOKEN` 推送不触发 CI 的问题，且严格拆分 `record`（无写凭据）与 `push`（不执行分支代码）两个 job。
- CI Runner 路由（#17056、#17359）：日常 Linux 检查与公开 PR 跑免费 GitHub-hosted Runner；受信任同仓 PR 与发布流程按需切到付费专用 Runner（InstaBox `instabox-macos` / `instabox-large`、Blacksmith Windows/macOS，其中 InstaBox macOS 设月费 $3,000 与日 24 Mac-hours 自动预算上限）。
- **`sisyphuslabs/omo-relay-daemon` 辨析**：该仓库为私有（公开访问 404）；根据 `docs/reference/remote-sessions.md` 与 commit `3ba81e7`（2026-11-14），它是 `omo remote` 的跨设备中继服务（本机 `omo-relay-daemon.service` / `ai.omo.relay-daemon`），负责多设备会话连接与冷唤醒 `omo-session-host.service`，并非 GitHub bot 编排宿主。

## 3. 外部同类仓库维护 Bot 与多会话编排系统（2026）

### GitHub 仓库维护 Bot 实跑案例

- **OpenHands Resolver**（`OpenHands/OpenHands/.github/workflows/openhands-resolver.yml`）：`fix-me` 标签或 `@openhands-agent` 触发，跑在 GitHub Actions `ubuntu-latest`，已运行 2,500+ 次，账号为 `openhands-agent` / `all-hands-bot`，自动开 Draft PR 或推分支。
- **OpenCode Triage**（`anomalyco/opencode/.github/workflows/triage.yml`）：非团队成员新开 Issue 自动跑 `opencode run --agent triage`，运行在 `blacksmith-4vcpu-ubuntu-2404`，账号 `opencode-agent[bot]`。
- **Claude Code Issue Triage**（`anthropics/claude-code/.github/workflows/claude-issue-triage.yml`）：基于 `anthropics/claude-code-action@v1` 跑 `/triage-issue`，同 Issue 并发取消旧运行。
- **Anthropic Claude Ship**（2026-11-23 发布，Team/Enterprise）：将 GitHub PR 后半程拆为三个云端 Agent——**Code Review**（GA，多视角对抗验证）、**PR Steward**（Beta，自动修 CI/冲突/评论，故意不能审批或合并）与 **Claude Approvals**（Beta，按默认分支 `.claude/approvals.yml` 与自定义自然语言分类器决定人工或自动放行，支持 observe mode）。
- **社区自托管维护 Bot**：`vicfei/dsh-super-agent`（MIT，执行器无关，强宿主准入控制 `off → observe → auto` 与哈希链账本，已实跑合入 PR）；`smallnest/superagent`（Apache-2.0，无数据库单目录状态，盯 GitHub/GitLab/飞书/X，只读分拣后 worktree 实现，自动维护 `LESSONS.md` 并把 `Seen >= 3×` 规则晋升至 `AGENTS.md`）。

### Dori 同类常驻多会话编排系统

- **DeepSeek `dsh-superagent-prototype`**（2026-10-31 开源研究原型，配 2026-11-01 团队长文《Exploring Super-agent Design》）：盯 GitHub 与飞书，面向单仓库，核心哲学为尽量少占人类注意力、单工单单会话独立目录、原会话汇报；文章强调四特性（Continuous/Efficient/Proactive/Persistent）、两级事件过滤（程序 Fast Path + 语义 Slow Path）与「后台静默复现与修复」（群聊见报 Bug 不被 `@` 即先后台复现，确认有简单修复才交付，否则全程沉默）。
- **Composio `agent-orchestrator`**（2026-02-25 开源）：作者团队内部用于每人管 30 个并发 agent，8 天内由被编排的 Claude Code 会话自举写出约 40,000 行 TypeScript、17 个插件、3,288 测试，84% PR 由 AI 会话创建；8 个可插拔槽位（runtime/agent/workspace/tracker/scm/notifier/terminal/lifecycle），CI 失败与 review 评论自动注入原会话自愈。
- **Multica**（`multica-ai/multica`，2026-12 达 62,592 stars）：团队共享看板 + Lead Agent 拆目标成子工单 + 自托管驱动 31 种本机 CLI + Autopilot 定时任务 + Review gate。
- **Orchestrator.inc**（`OrchestratorInc/agent-orchestrator`，Apache-2.0，15,557 stars）：本地桌面与移动 App，主 Agent 拆活，每任务独立分支/worktree/浏览器预览，CI 与 review 自动回流 worker，含独立 reviewer agent。
