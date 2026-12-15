# Home Repo 模式与 agc 仓库架构对照

> Sources: Matt Pocock YouTube 视频《The Home Repo: The effortless multi-repo agent setup》（8 分 54 秒，依据官方字幕、章节与简介）, 2026-11-12; Matt Pocock 文章《The Home Repo Pattern》（aihero.dev）, 2026-11-12; mattpocock/skills `grilling` 文档与原文, 2026-12-15; 本机 `/home/cpf/code-inside/agc/AGENTS.md` 与 `/home/cpf/.claude/CLAUDE.md` 现状对照, 2026-12-15
> Raw: [Matt Pocock Home Repo 模式与 agc 对照摘录](../../raw/harness-engineering/2026-11-12-matt-pocock-home-repo-pattern.md); [mattpocock/skills grilling 协议与 Home Repo Prompt 护栏对照](../../raw/ai-coding-agents/2026-12-15-mattpocock-grilling-skill-and-frontier-protocol.md)
> Updated: 2026-12-15

## Overview

Home Repo 是 Matt Pocock 提出的多仓库 agent 工作流组织方式：单独建立一个 git 仓库，集中保存跨仓库复用的 skills、`AGENTS.md`、共享文档与工具脚本，并在 `AGENTS.md` 中写入其他业务仓库的本地路径与 clone 指针；日常启动 agent 固定在这个主仓库里，由它按指针跨目录读写业务仓库或按需 clone。

对照本机 `/home/cpf/code-inside/agc` 现状，两者的核心方向相反：`agc` 是严格单向（来源 → 仓库）的脱敏配置备份与 Karpathy LLM Wiki，而全局规则和 skills 已通过 `/home/cpf/.claude/CLAUDE.md`（symlink 分发）与 `/home/cpf/.agents/skills/` 统一管理。结论是保持 `agc` 现有定位不变，只吸收 Home Repo 中成本最低的「跨仓导航指针」和按需约定，把它们补进 `/home/cpf/.claude/CLAUDE.md` 再单向同步回 `agc` 备份。

## Home Repo 的结构与运行方式

多仓库团队常见两种同步痛点：把 skills、`AGENTS.md` 和脚本复制到三四十个业务仓库会导致维护漂移；放在本机用户目录则对协作者不可见，容易过时。Home Repo 用一个版本化主仓库收拢共享资产，包含四部分：

- **私有 skills**：放在 `.claude/skills` 下，存放贴合自家业务的内部 skill，每次会话自动生效。
- **版本化配置**：通过 `settings.json` 统一团队设置，提交即可同步。
- **`AGENTS.md` / `CLAUDE.md` 仓库地图**：每行记录一个业务仓库的名称、用途、本地路径、缺失时的 clone 地址及前置提示（如先读目标仓 `AGENTS.md` 或先 `git pull`）。
- **按需拉取与并发隔离**：目标路径不存在时由 agent 直接 clone；多个 agent 同时修改同一业务仓库时，在该克隆内建立 git worktree 隔离。

在此之上，Matt Pocock 在自己的 Home Repo（称为 Personal Wiki）中同时维护了 Karpathy 风格 LLM Wiki（`wiki/` 目录下的 Markdown 文件）以及业务自定义 CLI（`wiki help`），接通 Gmail、Slack、Discord、YouTube、GitHub、Google Calendar、AI Hero、Cold Turkey、单页 HTML 报告发布与 Buffer，以便在单次会话中串联多系统动作。FAQ 说明起步阶段无需自建 CLI，纯指针配合现有工具即可运行；在 software factory CI 沙盒里，也可以把 Home Repo 当入口再按需 clone 业务仓库。

## 规模分层与替代方案

| 仓库规模 / 场景 | 文章与视频建议 | 理由与边界 |
| --- | --- | --- |
| 5–10 个仓库 | 纯文本指针或 git submodules | submodules 可行，但纯文本指针更轻 |
| 约 20 仓（视频口径 20–40 仓） | `AGENTS.md` 扁平指针列表 | 单次会话可直接决策，维护成本低 |
| 约 400 个仓库 | 按业务域建二级索引文件（渐进式披露） | 单文件逐仓列出选择过多；改为指向 `repos/billing.md`、`repos/storefront.md` 等域文件 |
| 上千个仓库 | 改用 skills marketplace | skills 消费方过多，单仓分发不再顺手 |
| 可合仓的项目 | 优先用 Monorepo | 仅在公私仓混杂或团队不愿合仓时，用 Home Repo 替代 |

## 四步初始化 Prompt 与工程护栏

配套文章 `Set one up` 节提供了一段一次性初始化 prompt，要求在业务仓库父目录启动会话，引导 agent 按 4 步完成迁移：

1. **盘点本机仓库**：扫描主目录下的 git 仓库（跳过依赖目录），记录路径、remote、公开/私有状态与最近提交时间，第一轮确定纳管范围、Home Repo 位置、个人或团队共享及入口文件名。
2. **归类共享材料**：跨选中仓库与用户级目录（如 `~/.claude/skills`）收集所有含 `SKILL.md` 的 skill、`AGENTS.md`/`CLAUDE.md`、coding standards、glossaries 与 ADRs，逐项归入 `shared`、`duplicate`（diff 选最新）、`repo-specific`、`installed` 四类之一。
3. **确认迁移表与导航文件**：输出每项的现位置与去向表，并草拟 Home Repo 的 `AGENTS.md`（超过约 20 仓改为按域分文件），待用户批准。
4. **获批后执行**：建仓并写 `AGENTS.md`，完整拷入共享项，在各子仓新建本地分支删除已迁走副本，只在 Home Repo 提交，是否 push 留给人决定。

该 prompt 的核心交互机制直接复用了 `mattpocock/skills` 的 `grilling` 分轮决策树协议（详见 [mattpocock/skills：两轴分类的工程 skill 集](../ai-coding-agents/mattpocock-skills-system.md)），并额外叠加了 3 条面向大范围文件整理的工程护栏：

- **明确只读边界**：`Until I approve the plan in Step 3, only read.`
- **敏感文件禁区**：`Secrets stay where they are: leave .env and other secret files unread.`
- **分步 `Done when` 验收标准**：每一步结尾写明过关条件，防止漏仓、漏归类或遗漏子仓分支汇报。

## 对照 `/home/cpf/code-inside/agc` 的评估与取舍

| 维度 | Matt 的 Home Repo | 当前 `agc` 与本机配置 | 取舍结论 |
| --- | --- | --- | --- |
| 数据流与定位 | 运行态主控入口，可反向在子仓建分支删副本 | 严格单向（来源 → 仓库）脱敏备份，由 `manifest.json` 与 `./pull.sh` 控制 | 保持单向备份，不把 `agc` 改为运行态 Home Repo |
| 全局规则与 Skills | 放进 Home Repo 统一版本化 | `/home/cpf/.claude/CLAUDE.md` 靠 symlink 分发；skills 集中在 `/home/cpf/.agents/skills/` 并由 `skill-lock.json` 追踪 | 个人多宿主体系已完整，无需迁移 |
| 个人知识库 | 建议在 Home Repo 内维护轻量 Markdown Wiki | 已有 `raw/`、`experiments/`、`wiki/` 与 `tools/wiki-check/check_evidence.py` 校验 | 现有体系更完整，保持现状 |
| 凭据与环境变量 | FAQ 允许将 CLI 所需环境变量留在同一仓库 | `policy.py` 脱敏、`.gitignore` 二道闸、`gitleaks` pre-commit，替换 Tailscale IP 与主机名 | 绝不采纳同仓存环境变量，守住现有隔离边界 |
| 跨仓库导航 | `AGENTS.md` 按统一格式列出路径、clone 地址与前置提示 | `/home/cpf/.claude/CLAUDE.md`「本机环境备忘」仅记了 `copilot-api` 与 `OMP` 源码 | 最值得吸收：补全常改仓库指路清单，按需附自动 clone 与并发开 worktree 约定 |
| 分轮决策交互法 | 网页 prompt 复用 `grilling` 加 3 条工程护栏 | 本机已装 `grilling` skill，无需另建模板 | 大范围整理时直接调 `grilling` 并口头附加只读与密钥禁区要求 |

不建议直接运行文章里的 4 步初始化 prompt，因为它面向多仓散落重复副本的团队场景，在本机个人多宿主环境下会与现有 symlink、`skill-lock.json` 以及 `agc` 单向同步边界冲突。只有当同时维护的业务仓库增至十几个以上、需要成套跨仓自定义 CLI，或需要与团队共享私有 skills 时，才适合在 `/home/cpf/code-inside/` 下另建独立的运行态 Home Repo，且应继续与 `agc` 脱敏备份仓分开。

## 证据边界

- 视频内容依据官方字幕、章节与简介整理，未逐帧核对录屏中的完整文件树与 `wiki help` 具体子命令；视频结尾包含课程 `https://www.aihero.dev/workshops/ai-coding-crash-course` 推广。
- 与 `agc` 的对照判断基于 2026-12-15 当天的仓库规则与本机配置结构。

## See Also

- [mattpocock/skills：两轴分类的工程 skill 集](../ai-coding-agents/mattpocock-skills-system.md)
- [指令文件结构与注意力预算](instruction-file-structure-and-attention-budget.md)
- [Agent 凭据隔离层级与方案选型](../agent-auth-boundary/agent-key-isolation.md)
- [脱敏与扫描边界](../agent-auth-boundary/redaction-and-scan-boundaries.md)
