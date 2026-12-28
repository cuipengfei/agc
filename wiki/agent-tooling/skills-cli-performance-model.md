# skills CLI 性能模型：目录发现比安装数量更关键

> Sources: 本机 `skills` CLI 源码检查与命令实测, 2026-09-03; 批量卸载与锁定文件匹配实测, 2026-10-08; 全局 skill 更新与 lock 核对, 2026-10-24; 安装模式与同名换源实测, 2026-11-07; OMP skills 文档、skills CLI agent 定义与本机会话观察，2026-11-15；skill-lock hash 记法核对与上游 blob 比对，2026-12-20；GitHub Compare API 截断核验与双提交 contents 比对，2026-12-21; 本机 OpenCode/OMO 独立 skill 副本清理、断链治理与归档实测, 2026-12-29
> Raw: [skills CLI 性能模型调查](../../raw/agent-tooling/2026-09-03-skills-cli-performance-model.md); [skill 清理与锁定匹配实录](../../raw/skills-cli/2026-10-08-skill-cleanup-and-lock-matching.md); [空格名锁条目清理实录](../../raw/skills-cli/2026-10-08-lock-space-name-cleanup.md); [全局 skill 更新与 lock 核对](../../raw/skills-cli/2026-10-25-global-skill-update-and-lock-audit.md); [tdd 与 teach 四份 SKILL.md 全文与换源记录](../../raw/ai-coding-agents/2026-11-07-tdd-teach-dual-repo-versions.md); [OMP 共享 skill 目录发现证据](../../raw/agent-tooling/omp-agent-skills-discovery-evidence.md); [skill-lock hash 记法与内容变化取证](../../raw/agent-tooling/2026-12-20-skill-lock-hash-notation-vs-content-change.md); [alibaba/open-code-review --plan 改为显式开启与 Compare API 截断核验记录](../../raw/agent-tooling/2026-12-21-open-code-review-plan-optin-and-compare-api-truncation.md); [uv-bun 扩展、全量审计与 Skill 治理](../../raw/agent-tooling/2026-12-29-uv-bun-opencode-omo-audit-and-skill-cleanup.md)
> Updated: 2026-12-29

## Overview

`skills ls -g` 的耗时主要取决于 CLI 需要检查多少 agent skill 目录及其文件，而不只是用户真正使用了多少 skill。目录增殖、无用 agent 目录和软链会放大发现阶段的成本；`check`、`update`、`upgrade` 又共享同一更新路径，因此不能把 `check` 当作完全独立的廉价 dry-run。

## 发现阶段的成本模型

CLI 在源码中静态列出多个 agent skill 目录，例如 `.agents/skills`、`.claude/skills`、`.codex/skills`、`.opencode/skills` 和 `.pi/skills`。扫描候选目录时，CLI 会检查其中是否存在 `SKILL.md`。因此可以用下面的近似模型理解耗时：

```text
总耗时 ≈ 候选 agent 目录数 × 目录/文件状态检查成本
       + 实际 skill 数 × 元数据读取与解析成本
       + 软链、嵌套目录和更新检查的额外成本
```

这解释了为什么"安装了很多 skill"不是唯一问题：即使某些目录最终没有可用 skill，它们仍可能进入发现路径；软链也不是零成本引用。

## `check` 不是纯 dry-run

命令分派把 `check`、`update` 和 `upgrade` 都交给 `runUpdate()`。该函数根据 scope 运行 global 或 project skill 更新流程，并打印检查/更新结果。使用 `check` 做性能测试时，应把它看成共享更新管线的一种入口，而不是与 `update` 完全不同的实现。

## 清理的有效方向

前一轮本机记录显示，global skill 列表操作从超过 120 秒降至约 17.7 秒；本轮同一环境下 `skills ls -g` 返回成功，用时约 19 秒。记录中的另一个变化是 agent 目录从 77 个降至 8 个。两组旧数字属于本机历史测量，本轮没有完整重放，不能当作跨机器基准。

因此，最小有效优化顺序是：

1. 删除或移走不再使用的 phantom agent 目录。
2. 清理无用的 skill 软链，避免让发现路径反复检查它们。
3. 再测量 `skills ls -g`，确认清理是否真的减少了耗时。
4. 只有在目录规模已经受控后，才考虑更换 CLI 或修改扫描算法。

## 锁定文件结构与批量卸载

`.skill-lock.json`（version 3）的 `skills` 映射以 skill 名为 key，每个条目含 `source`（owner/repo）、`sourceType: "github"`、`skillPath`（如 `skills/<name>/SKILL.md`）、`skillFolderHash`、`installedAt`、`updatedAt`。key 可以是显示名（如 `Poteto Mode`），而磁盘目录名取自 skillPath 末级（`poteto-mode`）；核对锁定状态时应按 skillPath 而非 key 字符串匹配，否则会把这两条误报为 untracked。

`skills remove -g -y <name...>` 按 key 精确匹配卸载，CLI 报告成功移除的 skill 数等于传入的 name 数；误卸可用 `skills add -g -y <repo> -s <skill>` 按原 repo 恢复。卸载对锁文件的净效果可由 git HEAD 快照对比验证：168 条减 16 条至 152 条，无新增 key。

插件自带但未经安装器的 skill（googleworkspace/cli 的 gws-\*、recipe-\*、persona-\* 家族）不进锁文件，其 frontmatter 带 `version: 0.22.5` 与 `openclaw` metadata 块，与已锁定条目同版本同 schema——这是判断同源的文件级证据。删除这类目录不影响锁文件；卸载对应的 bun 全局 CLI 用 `bun remove -g @googleworkspace/cli`，`which gws` 无输出即生效。

## 空格名 key 的卸载语义

锁 key 含空格的显示名（`Poteto Mode`、`Make Bot UI`）在卸载时表现特殊（2026-10-08 实测案例，根因未证实）：

- `skills remove -g -y "Poteto Mode" "Make Bot UI"`（位置参数）不匹配任何锁 key，输出 `No matching skills found`，锁与磁盘均不变。shell 引号会把 `"Poteto Mode"` 作为单个参数传入，CLI 是否按空格拆词未读源码证实。
- `skills remove --skill "Poteto Mode" --skill "Make Bot UI" -g -y` 报告 removed 2，但删除对象是**磁盘安装**：若锁中旧显示名条目与新 slug 条目共享同一 `skillPath`，删除会连带删掉 slug 条目实际使用的技能目录，而锁记录本身不变化。
- locked 条目与磁盘目录名可以不同（key `Poteto Mode` → 目录 `poteto-mode`）。是否能用 `skills ls -g` 核对锁 key 与磁盘目录对账，本次未验证。
- 本次案例的恢复路径：手工编辑 `~/.agents/.skill-lock.json` 精确删键（原子写回：tempfile + os.replace），再用 slug 名 `skills add -y -g <repo>@<slug>` 重装；`backnotprop/pstack` 的 `poteto-mode`/`make-bot-ui` 重装后恢复。这是用户批准的单次操作，非验证过的通用流程。

## 全局更新检查与仓库安装记录

2026-10-24，对照本仓库 35 项 skill、全局 CLI 清单、`~/.agents/skills/` 与 `~/.agents/.skill-lock.json`：18 项有来自 `cuipengfei/prompts` 的全局安装记录，其中 8 项随仓库路径更新，另 10 项已有安装；本次核对时安装内容与仓库源文件逐文件一致。另 17 项未出现在该 CLI 清单、共享安装目录或 lock 中；这不排除机器其他位置存在手动副本。

18 项记录的 `source`、`sourceType`、`sourceUrl` 和 `skillPath` 均与提交后的仓库来源相符。每项 `skillFolderHash` 均与对应 Git tree hash 相等，安装文件与仓库内容一致。（2026-12-20 复核：这只是 2026-10-24 的时点观察，并不保证长期成立。）`restating-complete-answers` 的 `skillPath` 从旧插件路径改为 `skills/restating-complete-answers/SKILL.md`；正文未变，因此 hash 保持一致。会话未保留完整更新前 lock 快照，无法据此声称掌握整份 lock 的所有变化。

全局检查曾报告 `restating-complete-answers` 的本地路径无法自动检查。按 CLI 输出手动安装后，八个本次更新项均有 GitHub 来源记录。该安装日志还报告 PromptScript 不支持全局安装，但 Claude Code 与共享目录的安装成功。对当次检查进程启用 TLS 证书验证后，`skills check -g` 输出 `All global skills are up to date`。

## skillFolderHash 的记法不固定

2026-12-20 核对 `~/.agents/.skill-lock.json` 时发现，`skillFolderHash` 既可能是 skill 目录的 Git tree SHA，也可能是 commit SHA 本身，所以单个 hash 变化不能当作「技能已更新」的证据。例如 `karpathy-llm-wiki` 的旧值 `305d3c1974158554a9019f99303fd83f29f7fc34` 正是其 commit `eafcc77001e496cc43499e4923b663aec722c813` 的 tree SHA，新值就是 commit SHA；`mao-zedong-perspective` 同样由 tree SHA `7da35ba15cfa2045e9cdfffb3a82f7aef7625b31` 归一为 commit `4376a65020b1fd96af65052ccd30accaddedc3f1`。这两项本机 `SKILL.md` 的 blob 与上游 commit 一致，内容并没有变化。同期真正变了的只有 `ultrawork`（commit `79a0efa5…` → `23afabd6…`，`ref: dev`），其 `SKILL.md` 的实际改动是：跨文件架构分析与外部调研统一改为后台并行 `explore` 任务并去掉 `librarian` 选项。核验顺序应该是先看 `commit` 是否变化；未变时比对 tree/commit SHA；最后用本机文件 blob 与上游 blob 对照内容。

2026-12-21 核验 `alibaba/open-code-review`（`c1786c228e...b3d51d1260`，`skillFolderHash` 由 `ed5a262e1b95f559c5287da34949a1cfa5aeef40` 变为 `70e7a984b21ada51a031529171018bfda4110107`）时发现另一处接口陷阱：直接调 GitHub Compare API（`gh api repos/alibaba/open-code-review/compare/c1786c228e...b3d51d1260`）因大响应体截断，将 `skills/open-code-review/SKILL.md` 报告成 `modified +0/-0` 且无 patch；改调 `repos/alibaba/open-code-review/contents/skills/open-code-review/SKILL.md?ref=<sha>` 拉取双提交原始文件并在本地执行 `difflib.unified_diff` 后，才还原出实际的 `+1/-1` 变更（`scripts/` 目录 tree SHA `9bc7583286965bc858643d08b61eea2365ae9ae1` 未变）。

## 安装模式与共享存储

`skills add` 的安装形态由三个条件决定，源码在 `dist/cli.mjs`：

1. 默认 `installMode = options.copy ? "copy" : "symlink"`，即默认符号链接，`--copy` 强制复制。
2. 仅在 `!options.copy && !options.yes && uniqueDirs.size > 1` 时弹交互选择；带 `-y` 就不会走到这一步。
3. `else if (uniqueDirs.size <= 1) installMode = "copy"`，目标目录只有一个时直接改成复制。

第 3 条是容易踩的地方：`skills add <repo> -g -s <name> -a claude-code -y` 只指定一个 agent 时，skill 会落成 `~/.claude/skills/<name>` 真实目录，`~/.agents/skills/<name>` 不生成，与其他 skill 的共享结构不一致。要拿到符号链接，需要让目标 agent 覆盖两个不同目录，例如同时给 `claude-code` 与 `codex`。

共享存储位置由 `getCanonicalSkillsDir(global)` 决定，等于 `join(homedir(), ".agents", "skills")`。`codex` 的 `globalSkillsDir` 就是 `~/.agents/skills`，`claude-code` 的是 `~/.claude/skills`。因此让 codex 参与安装时，它的目标目录本身即存储目录，claude 侧得到指向该目录的符号链接。

换源（同名 skill 从另一个仓库重装）走两次调用：`skills remove <name> -g -y` 与 `skills add <repo> -g -s <name> -a claude-code codex -y`。核对口径是 lock 的 `source` 与 `skillPath` 两项，加上目录内文件与上游仓库树的字节比对。同名遮蔽与两版内容差别见 [同名 skill 的遮蔽与选型](../ai-coding-agents/same-name-skills-tdd-teach.md)。

## Pi 安装目标与 OMP 发现路径

2026-11-15 查看 `vercel-labs/skills` 的 agent 定义时，`pi` 条目引用 badlogic/pi-mono 文档，项目目录为 `.agents/skills`，用户目录为 `~/.agents/skills`。OMP 文档将 `.agent[s]/skills` 列为独立的 `agents` provider，并提供 `enableAgentsUser` 与 `enableAgentsProject` 两个开关。目录能否被 OMP 扫描取决于 provider 与相关开关；CLI 条目引用的项目和 OMP 的发现能力需分别核对。

本机会话的技能清单包含 pstack、mattpocock 与 ub-mode 的部分 skill；未逐项核实其最终 provider 或运行技能。`omp skill search` 对 `pstack`、`mattpocock`、`ub-mode`、`poteto` 四个关键词各返回零条结果，这是当次查询的范围。已有 [graphify 集成记录](graphify-mechanics.md) 还描述了 OMP 对 Pi skill 目录的扫描。

## 锁定文件变更的粗粒度确认

锁 mtime 与条目 `installedAt`/`updatedAt` 都不足以单独断言某条命令写了锁：`installedAt` 只记录条目何时加入，`updatedAt` 未必随每次写入刷新；区分「命令是否修改锁」应以命令前后的锁文件快照 diff 为准（会话内用备份文件对比）。要判断装的是哪个来源的版本，锁字段只是第一层，更强的是把目录内文件与候选上游仓库树的字节逐个比对：本机因 `tdd` 目录含 `tests.md` 2214 与 `mocking.md` 1481、`teach` 目录只有 `SKILL.md` 5623，才确认前者是 mattpocock 版、后者是 pstack 版。

## 多宿主独立副本分裂与归档治理（2026-12-29）

- **断链治理**：`~/.omo/agent/skills/` 积累了 5 条指向已删除共享目录的断链：`caveman`、`clean-ddd-hexagonal`、`council`、`systematic-debugging`、`test-driven-development`。删除这些断链后，发现路径恢复干净。
- **锁记录与独立副本分裂**：`hughyau/qiushi-skill` 在 `~/.agents/.skill-lock.json` 中有 11 个条目，但 OpenCode 和 OMO 各自持有内容分叉的独立目录。将宿主副本替换为指向 `~/.agents/skills/<name>` 的相对符号链接，使其与 `skills update -g -y` 更新的共享副本保持一致。
- **工具管理与共享 skill**：`graphify` 在 OMO 为 `0.9.69`，在 OpenCode 和共享目录为 `0.9.137`。由于 `graphify` 使用平台专属的 `SKILL.md` 模板（`skill-agents.md` 与 `skill-opencode.md`），且 CLI 运行时会自动刷新带版本标记的副本，OMO 可链接到 `~/.agents/skills/graphify`，而 OpenCode 保留官方 `0.9.137` 副本。参见 [graphifyy 工作机制](graphify-mechanics.md)。
- **未管理残留与外部仓库副作用**：将没有活跃安装器或 CLI 管理的残留目录归档到权限为 `700` 的 `/home/cpf/.local/share/uv-bun-archive/skill-migration.AAQwmQGi/`，使其不再被宿主发现：每个宿主各 9 个 Cloudflare 目录，以及 OMO 中 2 个 `0.22.5` 版 `gws-gmail*` 目录。`~/.config/opencode` 自身有 `.git` 仓库，跟踪了 63 个 Cloudflare 文件，因此移出后该仓库出现删除记录是预期结果。

## 证据边界

前一轮采样记录中 futex 等待约占 CPU 的 84%，软链单条检查约 80–100 ms。这些数字用于解释本机瓶颈，不是普适基准。若要比较不同机器或版本，必须固定 agent 目录数量、软链数量、文件系统和 CLI 版本后重新测量。
