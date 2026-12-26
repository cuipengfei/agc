# OMP eval commit 遇到共享暂存区旧基准时保留原 index 导致 MM 的实测摘录

> Source: 本会话 `eval` `commit.draft()` 提交 `f3e0464ca2` 输出（`local://17.log`）、`git show --stat`、`git status --short` 与 `git diff HEAD` 实测
> Collected: 2026-12-27
> Published: 2026-12-27

## 一、2026-12-27 前置状态与执行过程

- 为让独立评审员只对比本轮规则修改的 Before vs After，在编辑前对上一轮已改动的 5 个文件手动执行了 `git add`（记为旧基准 **V1**）：`claude/CLAUDE.md`、`claude/coding-rules.md`、`claude/workflow-rules.md`、`claude/writing-style-reference.md`、`omp/agent/rules/no-git-commit-without-explicit-request.md`。
- 随后完成本轮规则修改并执行 `./pull.sh`（磁盘工作树变为新版 **V2**；其中 `no-git-commit-without-explicit-request.md` 未再修改，故其暂存区与工作树同为 V2；`claude/style-eval-cases.md` 与 `omp/agent/WATCHDOG.md` 未手动暂存）。
- 收到 `/commit only our files` 后，通过 `eval` 调用 `d = await commit.draft()` 并仅对上述 7 个文件执行 `await d.take(path)`（排除同工作树下无关的 `bun/global-package.json`、`omp/plugins/omp-plugins.lock.json`、`omp/plugins/package.json`），生成提交 `f3e0464ca2`（完整 SHA `f3e0464ca23fe67f3fa43be08cb4805508ea3a32`，parent `2d5f3bb745`，`7 files changed, 135 insertions(+), 130 deletions(-)`）。

## 二、提交输出与实测观测

- `d.commit(...)` 在输出中打印 `indexNotes` 提示（原文）：
  - `claude/CLAUDE.md: its shared-index entry holds someone else's staged changes and was left as is; inspect git diff --cached before committing it.`
  - `claude/coding-rules.md: its shared-index entry holds someone else's staged changes and was left as is; inspect git diff --cached before committing it.`
  - `claude/writing-style-reference.md: its shared-index entry holds someone else's staged changes and was left as is; inspect git diff --cached before committing it.`
  - `Remaining` 报告 `Staged by others: 4 path(s), left staged.`
- 提交后立刻执行 `git status --short` 实测输出：
  - `claude/CLAUDE.md`、`claude/coding-rules.md`、`claude/workflow-rules.md`、`claude/writing-style-reference.md` 均呈 `MM`（同时出现在 `Changes to be committed` 与 `Changes not staged for commit`）。
  - `claude/style-eval-cases.md`、`omp/agent/WATCHDOG.md`、`omp/agent/rules/no-git-commit-without-explicit-request.md` 从 `git status` 彻底消失。
  - 无关的 3 个文件（`bun/global-package.json`、`omp/plugins/omp-plugins.lock.json`、`omp/plugins/package.json`）保持 ` M` 未被触动。
- 执行 `git diff HEAD -- claude/CLAUDE.md claude/coding-rules.md claude/workflow-rules.md claude/writing-style-reference.md | wc -l` 实测结果为 `0`（工作树与 `HEAD` `f3e0464ca2` 逐字节一致）。

## 三、三棵树成因、风险与清理命令

- 成因：`eval` 的 `commit` 在独立临时 index 上把 V2 提交进了 `HEAD`（`f3e0464ca2`），但将共享 index 里已存在的 V1 视为他人暂存内容而原样保留。此时三棵树状态为 `HEAD = V2`、`Index = V1`、`Working Tree = V2`：
  - `Changes to be committed` 对比 `HEAD (V2)` 与 `Index (V1)`，显示反向差异；
  - `Changes not staged for commit` 对比 `Index (V1)` 与 `Working Tree (V2)`，显示正向差异。
- 实务风险：若此时直接跑普通 `git commit`，Git 会把共享暂存区里的旧版 V1 提交上去，将本轮刚提交的 4 份规则倒退回旧版。
- 清理方式：执行 `git restore --staged claude/CLAUDE.md claude/coding-rules.md claude/workflow-rules.md claude/writing-style-reference.md`，仅用 `HEAD`（V2）刷新暂存区，不改动工作树文件。
- 证据边界：本例说明共享 index 已有旧暂存时为何出现 `MM` 且 `git diff HEAD` 为 0 行；与 2026-11-25 记录的「索引中出现 8 行重复副本」是否同源尚未核对源码，二者分列记录。
