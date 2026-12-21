# mattpocock/skills ea 技能演进、与 chief-of-staff 差异及编排边界摘录

> Source: /home/cpf/.agents/skills/ea/SKILL.md、/home/cpf/.agents/skills/chief-of-staff/SKILL.md、https://github.com/mattpocock/skills（PR #1612 / #1363 / #1304）与 skills/in-progress/README.md
> Collected: 2026-12-21
> Published: 2026-12-15

## 1. 上游演进与 PR 摘要

- `2026-10-19` PR `#1304`（`5beb35b040`）：`chief-of-staff: keep memory in a dated, commit-cited wiki`，基于 Karpathy gist，保留 `raw`/`wiki`/`index.md` 与 `Ingest`/`Query`/`Lint`，去掉 `log.md`，要求所有代码声明附 `repo@sha` 与日期，变更时追加新条目并将旧条目置为 superseded。
- `2026-10-31` PR `#1363`（`5ae481693d`）：`chief-of-staff: shared wiki first; retro and implement-spec as procedures`，优先复用已有共享 wiki 并遵循其既有规范；以相对路径直读 `../retro/SKILL.md`、`../to-spec/SKILL.md`、`../to-tickets/SKILL.md`、`../implement-spec/SKILL.md`（四者保持 `disable-model-invocation: true`）。
- `2026-12-15` PR `#1612`（`4cf254eb8a`）：`Rename the chief-of-staff skill to ea`，目录由 `skills/in-progress/chief-of-staff/` 更名为 `skills/in-progress/ea/`。PR 记录 Sonnet 5.5 各 3 次对照：常规任务（读 `src/` 写并提交 README）新旧均 3/3 派给 subagent；单一问题（查单文件行数）新版 3/3 直接答，旧版委派了 1 次。
- 上游 `skills/in-progress/README.md`（commit `6634aff341`）：`ea` 仍在 beta 测试目录，排除在 plugin 与顶层 README 之外，可无预警变动或移除；同目录已无 `chief-of-staff`。

## 2. 本机文件与锁状态核对（2026-12-21）

- `/home/cpf/.agents/skills/ea/SKILL.md`：`disable-model-invocation: true`，lock commit `6634aff3416b6cd9cc6ac825ab68349096ff35eb`，`installedAt: 2026-12-21T09:54:53.581Z`。
- 与 `/home/cpf/.agents/skills/chief-of-staff/SKILL.md`（lock commit `d65391149dbb5fe76478e76fa8d5122b2aa5a70e`，`updatedAt: 2026-11-24T16:01:48.480Z`）的 unified diff 仅在前 10 行（`name`、`description` 与开场段），其余 `Delegate`、`Remember`、`After friction` 章节完全一致。
- 相对路径验证：`/home/cpf/.agents/skills/ea/../{retro,to-spec,to-tickets,implement-spec}/SKILL.md` 四者均存在。
- `/home/cpf/.agents/skills/ea/agents/openai.yaml`：`display_name: "EA"`，`allow_implicit_invocation: false`。

## 3. 内置机制与两处注意点

- 上下文减负机制：`ea` 本身是加载进对话的提示词，不阻止上下文窗口上限或自动压缩；它通过把重活派给全新 context window 的后台 subagent（仅传 context pointers），以及把决定与事实写进本地 dated wiki 供跨会话查询，减少手动 `/clear`、`/compact`、`/handoff` 频次。
- 与 `ask-matt` 并行关系：`/ask-matt` 面向单次主线与手工管理 `smart zone`（约 150k tokens）；`ea` 是跨全生命周期的托管总控模式，两套无需混用。
- 说明文本内部口径冲突：`After friction` 要求所有环境改动都先向用户提议、同意后再派工；`Procedures -> Retro` 则要求约每 5 次 subagent 会话抽 1 次（优先出问题的）跑 `retro`，并由 `ea` 自行决定哪些候选值得做后直接执行。
- OMP 嵌套上限：OMP 默认 `task.maxRecursionDepth` 为 `1`，`implement-spec` 内部本身会并发拉起 implementer 与 merger subagent，若再套一层 subagent 调度会触顶，应由 `/ea` 主会话直接驱动 `implement-spec`。
