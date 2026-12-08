# WATCHDOG.md 体量压缩、发送路径闭合与跨文件冲突矩阵

> Source: 本机 `~/.omp/agent/WATCHDOG.md` 改前与改后全文；`git show HEAD:omp/agent/WATCHDOG.md`（205 行基线）；本会话结构度量与跨文件冲突核查输出；`claude-md-refactor-review` 第三轮审查结论；`~/.omp/agent/config.yml` 第 91 行
> Collected: 2026-12-08
> Published: 2026-12-08

## 改前度量

`~/.omp/agent/WATCHDOG.md` 为 205 行、19,061 bytes。字节位置分布：

| 章节 | 行范围 | 字节 | 占比 | 位置区间 |
|---|---|---|---|---|
| 开头 | L1-L2 | 25 | 0.1% | 0.0%-0.1% |
| 你要做什么 | L3-L23 | 1,872 | 9.8% | 0.1%-10.0% |
| 高危情况 | L24-L27 | 249 | 1.3% | 10.0%-11.3% |
| 常见信号 | L28-L47 | 1,306 | 6.9% | 11.3%-18.1% |
| 证据怎么看 | L48-L84 | 3,325 | 17.4% | 18.1%-35.6% |
| 判级 | L85-L131 | 5,175 | 27.1% | 35.6%-62.7% |
| 提醒怎么写 | L132-L174 | 4,604 | 24.2% | 62.7%-86.9% |
| 什么时候提醒 | L175-L202 | 2,287 | 12.0% | 86.9%-98.9% |
| 项目特定 | L203-L205 | 218 | 1.1% | 98.9%-100.0% |

审查模型：`~/.omp/agent/config.yml` 第 91 行为 `advisor: sensenova/glm-5.3:low`，属轻量档位。

结构问题：

- 决定「发不发」的 `## 什么时候提醒` 排在 86.9%-98.9% 的末尾。
- 「提醒怎么写」里混进约 2.5 KB 的硬性禁令与验证规则，三职责未分开。
- 「高危直通」与「用户直接叫你」散落多处；「增加目标、理由、限制、冲突、成本或已排除的选择」重复 3 次（L10、L43、L108）。
- L127 单行 794 字符。
- 正文自踩禁字禁词：「确实」「拆成」「硬套」。

## 十条发送路径（改前逐条去处）

1. 高危直通（L24-L27，另 L179-L180 有 in-progress 重复表述）
2. 用户直接呼叫走 `advise`
3. 非高危 blocker 确认一次后发送
4. 证据不足 concern：主代理向用户给出结论后确认一次
5. 其他 concern：第一个完成态记暂存，下一个完成态仍在则发
6. 重复抑制：同一问题已提醒过且无新证据不发
7. 普通 nit：当前完成态后发送，同一轮最多一条
8. 未验证观察：验证成本低且一经坐实即达 concern
9. in-progress 挂起
10. 最终回复前复核合并，最终回复后静默

## 跨文件冲突矩阵（6 处）

| # | 冲突 | 位置 |
|---|---|---|
| 1 | 下一步建议新口径未同步到 Advisor | `CLAUDE.md` L45 对 `WATCHDOG.md` L40、L43-L44 |
| 2 | AI 禁用词数量与内容不同步，并多出单侧禁令 | `CLAUDE.md` L25 的 25 组对 `WATCHDOG.md` L127 的 18 组；`WATCHDOG.md` 多出「三点排比」 |
| 3 | 模糊归因约束单侧存在 | `WATCHDOG.md` L117 有，`CLAUDE.md` 无 |
| 4 | Ponytail 结尾跳过项与两条规则正面冲突 | Ponytail 要求结尾报跳过项，`CLAUDE.md` L82 与 `WATCHDOG.md` L165 禁止 |
| 5 | `CLAUDE.md` 与 `@CLAUDE-omc.md` 委派倾向无裁决 | OMC 倾向委派多文件与审查，`CLAUDE.md` L54 要求最小流程 |
| 6 | `WATCHDOG.md` 正文自踩禁用词 | L127、L142、L152、L170、L181 |

## 拦截层核查

- OMP：`~/.omp/agent/config.yml` 为 `approvalMode: yolo`，仅 `security_scan` 询问、`mcp__context_mode_ctx_fetch_and_index` 拒绝；`~/.omp/agent/rules/` 既有 5 条规则，未覆盖 `git` 回滚、`--no-verify`、十句免责短语与 `<br>`。
- Claude Code：`~/.claude/settings.json` 的 `permissions.deny` 为空，`permissions.ask` 含 `Bash(git*reset*--hard*)`、`Bash(git*checkout*--*)`、`Bash(git*clean*)`、`Bash(git*commit*)`、`Bash(git*push*)`，缺 `git restore`、`git revert` 与 `--no-verify`。

## 改后结构与度量

2026-12-08 改写为 59 行、9,239 bytes。四项结构动作：

1. 「先决定发不发」提到最前，按顺序短路：用户直接点名 → 高危直通 → 最终回复后静默 → 没达标或已提醒过就闭嘴 → 按状态与严重度卡门槛。
2. 「暂存记录与最终回复前复核」单列为独立收尾动作，不再落在顺序短路的分支里。
3. 重复抑制加回「已经发过提醒的」前提，只进过暂存的项不受该条限制。
4. 十句免责禁语与 25 组 AI 禁用词与 `CLAUDE.md` 对齐；删掉孤立的「三点排比」；明文放行主代理答完纯提问后用 1-2 句陈述句写下一步。

## 第三轮审查（4 项 findings）

Reviewer 裁定 `overall_correctness: incorrect`，confidence 0.97，`WATCHDOG.md` 与 `CLAUDE.md` 之外的部分共 4 项，其中 `CLAUDE.md` 零问题。

| # | 文件 | 问题 |
|---|---|---|
| 1 | `WATCHDOG.md` L10-L15 | 第 4 项普通分支已覆盖全部剩余情况，第 5 项的最终复核与终态静默没有独立可达路径，属互吞 |
| 2 | `WATCHDOG.md` L9 | 重复抑制漏掉「已提醒过」前提，只进暂存的 concern 会在第二个完成态被错误挡住 |
| 3 | `no-git-rollback-or-no-verify.md` L5-L8 | 正则要求 `git` 后立刻出现子命令，漏掉 `git -C` 等全局选项；checkout 只认 `--`，漏掉 `git checkout .` |
| 4 | `block-cya-and-br.md` L8 | `question` 整段门禁在混合内容下正反条件同时成立，缺逐处排除口径 |

四条全部修复：终态静默提到普通分支之前、复核单列；重复抑制补「已经发过提醒的」；正则补 Git 全局选项前缀与 `checkout .`；`question` 改为逐处排除。

## 证据边界

- 从 19,061 bytes 压到 9,239 bytes 后对 `glm-5.3:low` 的实际遵循率未实测。
- 十条路径闭合靠人工逐条走查，未跑真实 advisor 会话。
- 冲突矩阵基于本机三份配置文件与既有 wiki 记录，未重跑宿主加载验证。
