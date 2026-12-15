# Matt Pocock：The Home Repo Pattern（视频、配套文章与 agc 对照摘录）

- **Sources**:
  - https://www.youtube.com/watch?v=hWe-j78vNpc（Matt Pocock，《The Home Repo: The effortless multi-repo agent setup》，时长 8 分 54 秒，依据官方字幕、章节与简介整理）
  - https://www.aihero.dev/the-home-repo-pattern（Matt Pocock，《The Home Repo Pattern》，`updatedAt: "2026-11-12T10:30:12.788Z"`）
  - 本机 `/home/cpf/code-inside/agc/AGENTS.md` 与 `/home/cpf/.claude/CLAUDE.md` 现状对照（2026-12-15）
- **Published**: 2026-11-12
- **Collected**: 2026-12-15

## 一、核心定义与解决的问题

原文定义：

> "A Home Repo is one repository that holds your skills, your AGENTS.md and your shared docs. You run your agent in the Home Repo. Its AGENTS.md holds a navigation pointer to each of your other repos, so the agent can open or clone them as it needs to."

文章列出的三项收益：
1. One place for your steering files and tooling
2. One place to run all your agents
3. Sweeping changes across multiple repos from a single session

视频补充的多仓库痛点（以 storefront、payments API、admin dashboard 加 20 多个偶尔改动的仓库为例）：
- 把 skills、工具脚本、`AGENTS.md`/`CLAUDE.md` 和知识库链接复制到三四十个业务仓库中，同步维护痛苦。
- 放进本机用户目录对协作者不可见，容易落后于团队配置；作者认为用户目录应留给个人习惯，而非团队统一规范。

## 二、Home Repo 内部构成与延伸用法（视频与文章）

- **私有 skills**：放在 `.claude/skills` 下，保存紧贴业务、不对外公开的核心 skill，每次会话自动生效。
- **版本化设置**：用 `settings.json` 管理统一配置，提交后团队同步。
- **`AGENTS.md` / `CLAUDE.md` 充当导航地图**：每行一个指针，列出仓库名称、用途、本地路径、缺失时的 clone 地址及前置提示，例如：
  - `Storefront (Next.js app): ~/repos/acme/storefront. Clone from git@github.com:acme/storefront.git if missing.`
  - `Payments API: ~/repos/acme/payments-api. Read its AGENTS.md before changing it.`
  - `AI Hero: ~/repos/ai/ai-hero (git pull to view latest, likely out of date)`
- **按需拉取与并发隔离**：目标路径不存在时直接 clone；多 agent 同时改同一业务仓库时，在该克隆内开 git worktree 隔离。
- **Personal Wiki 与自定义 CLI**：作者把自己的 Home Repo 称为 Personal Wiki，内含 Karpathy 风格 LLM Wiki（`wiki/` 目录下的 Markdown 文件），并围绕业务搭建了 CLI 工具集（`wiki help`），接通 Gmail、Slack、Discord、YouTube、GitHub、Google Calendar、AI Hero、Cold Turkey、发布单页 HTML 报告、向 Buffer 追加内容等能力，单条指令可串联 Discord 查消息 → 切课程代码仓修问题 → 调 CVM（course video manager）更新课程。
- **推广与覆盖边界**：视频结尾推广作者自定进度课程 `https://www.aihero.dev/workshops/ai-coding-crash-course`；视频整理依据官方字幕、章节与简介，未逐帧查看录屏中的完整文件树与 `wiki help` 子命令细节。

## 三、四步初始化 Prompt（`aihero.dev/the-home-repo-pattern` 原文摘录）

文章 `Set one up` 节给出一次性初始化提示词，要求在存放业务仓库的父目录启动新会话：

### How to work

- Look up every fact yourself (filesystem, git, gh), using subagents for wide searches. Bring me only decisions.
- Put decisions to me in rounds. Number each question, give your recommended answer, and word it so "yes" accepts it. A question that depends on one still open waits for a later round.
- Until I approve the plan in Step 3, only read.
- Secrets stay where they are: leave .env and other secret files unread.

### 四个步骤与验收标准（`Done when`）

1. **Step 1: Inventory the repos**：扫描主目录下所有 git 仓库（跳过依赖目录），记录路径、remote、public/private 与 last commit date。第一轮问 4 题：纳入哪些仓（推荐近期有提交的）、Home Repo 位置与新建/复用（推荐在旁新建私有仓）、个人还是团队共享、harness 启动加载 `AGENTS.md` / `CLAUDE.md` 或两者。验收：`Done when every repo found is marked in or out, and the other three questions are answered.`
2. **Step 2: Inventory the shared material**：跨选中仓库与用户级技能目录（如 `~/.claude/skills`）列出所有含 `SKILL.md` 的 skill、`AGENTS.md`/`CLAUDE.md` 及 coding standards、glossaries、ADRs，全部归入 4 类之一：`shared`、`duplicate`（diff 后标出最新）、`repo-specific`、`installed`。验收：`Done when every item sits in exactly one bucket.`
3. **Step 3: Agree the plan**：展示每项的现位置与去向表（`shared`/`duplicate` 迁入 Home Repo 留最新一份，`repo-specific` 留原仓，`installed` 保持安装态），并草拟 Home Repo 的 `AGENTS.md`（超过约 20 仓按业务域分文件）。验收：`Done when I approve the table and the AGENTS.md.`
4. **Step 4: Apply the plan**：建仓并写 `AGENTS.md`（若 harness 读别的文件则加一行指针）；拷入共享项并保持 skill 目录完整；在每个子仓新开本地分支删掉已迁走的副本；只在 Home Repo 提交，push 由用户决定。验收：`Done when every row of the table is applied. Report each row's outcome, the branches you created in each repo, and anything you skipped, with the reason.`

## 四、FAQ 规模分层、替代方案与工具边界

- **规模分层**：
  - 扁平清单：文章称 "About 20 repos works fine"，视频口径约 20–40 个仓库。
  - 中大规模（约 400 个仓库）："At around 400, one pointer per repo is too many decisions for the agent. Use progressive disclosure instead: point at one file per area of the business, and list that area's repos in its file."（示例：`repos/billing.md`、`repos/storefront.md`、`repos/internal.md`）。
  - 超大规模（上千仓）："At thousands of repos, the skills have so many consumers that a skills marketplace makes more sense."
- **git submodules**：5–10 个仓库可用，但纯文本指针更轻。
- **Monorepo**：能合单仓就用 monorepo；因公私混杂或团队不愿合仓时，Home Repo 是替代方案（作者曾在 Vercel 负责 Turborepo 开发者关系）。
- **工具与环境变量**：起步无需自定义 CLI；后续若在 Home Repo 放对接外部服务的 CLI，文章原文允许 "with the environment variables it needs kept in the same repo"。
- **CI / Software Factory**：在 software factory 沙盒里以 Home Repo 为入口，按需 clone 其他仓库。

## 五、对照本机 `/home/cpf/code-inside/agc` 现状（2026-12-15）

- **数据流方向**：`agc` 严格单向（本机来源 → 仓库备份），由 `manifest.json` 与 `./pull.sh` 控制，仓库只读备份不写回来源。
- **全局规则与 Skills**：`/home/cpf/.claude/CLAUDE.md` 为唯一实体共享规则，靠 symlink 分发给 Codex/OMP/Gemini；skills 集中在 `/home/cpf/.agents/skills/` 并由 `skill-lock.json` 追踪。
- **知识库**：`agc` 已有 `raw/`、`experiments/`、`wiki/` 与 `tools/wiki-check/check_evidence.py` 字面证据校验。
- **凭据边界**：`policy.py` 脱敏、`.gitignore` 二道闸、`gitleaks` pre-commit，且要求替换 Tailscale IP 与主机名，严禁在仓库内存放明文环境变量。
- **跨仓导航现状**：`/home/cpf/.claude/CLAUDE.md`「本机环境备忘」已记录 `copilot-api`（`/home/cpf/code-inside/copilot-api`）与 `OMP` 源码入口，尚未系统列出其他高频跨仓仓库。
