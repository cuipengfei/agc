# OMP 19.4.9–19.4.11 配置增量、本机应用与基线教训

> Sources: 本机 `@oh-my-pi/pi-coding-agent` 19.4.9 与 19.4.11 源码, 2026-12-10; `.agents/skills/omp-configs` 的 dump-settings/report-gaps/render-html 运行输出, 2026-12-10; `~/.omp/agent/config.yml` 与仓库副本, 2026-12-10
> Raw: [OMP 19.4.9→19.4.11 配置增量、本机应用与基线丢失](../../raw/omp-config/2026-12-10-omp-19-4-9-to-19-4-11-config-delta-and-local-apply.md); [OMP v19.4.10 与 v19.4.11 发布说明摘录](../../raw/omp/2026-12-10-omp-19-4-10-and-19-4-11-release-notes.md)
> Updated: 2026-12-10

## Overview

19.4.8 的 690 键到 19.4.11 的 696 键之间，OMP 新增 13 个配置键、移除 7 个，并改了 `disabledExtensions` 的跨层合并语义。新增键里有两项（`compaction.idleMethodOrder`、`compaction.spotlightTargetTokens`）没有出现在发布说明中，只能从快照 diff 与源码发现。移除的 7 个键集中在后台执行，19.4.10 把开关换成固定 60 秒前台窗口，所以显式配过这些键的用户升级后行为不变，只是留下失效残留。

## 键集合计数

| 版本 | 键数 | onDefault | customized | credentials |
|---|---|---|---|---|
| 19.4.8 | 690 | 566 | 124 | 9 |
| 19.4.9 | 692 | — | — | — |
| 19.4.11 | 696 | 569 | 127 | 9 |

19.4.11 的 `dump-settings.mjs` 输出行：`version=19.4.11 total=696 onDefault=569 customized=127 credentials=9`。

## 19.4.9：3 新增 1 移除

| 键 | 类型 | 默认 | 行为 |
|---|---|---|---|
| `relocateForeignReasoning` | boolean | `false` | 切到 Claude 后把其他模型推理里的代码块与技术笔记保留在原回合工具结果中，而不是丢弃 |
| `task.agentMcp` | record | `{}` | 按子代理名覆盖可见 MCP 服务，值可为 `"*"`、`"none"` 或服务器名数组；优先于代理 frontmatter 的 `mcp:` |
| `task.pendingJobs` | enum | `"handoff"` | 子代理结束时把仍在跑的后台 bash 作业交接给父会话；`block` 要求先等待或取消 |

移除 `encourageEdits`：单文件编辑固定改用 `edit`、劝阻 `bash` 跑 Python 改文件的指令成为常驻行为，`sed`/`perl` 仍允许。

## 19.4.10–19.4.11：10 新增 6 移除

| 键 | 类型 | 默认 | 作用 |
|---|---|---|---|
| `browser.relayBrowser` | enum | `"auto"` | `omp browser-relay install` 与 `chill` 的目标浏览器；可选 `auto`、`chrome`、`chrome-beta`、`chrome-dev`、`chrome-canary`、`chromium`、`brave`、`helium` |
| `compaction.idleMethodOrder` | array | `["spotlight","shake"]` | 空闲压缩的方式优先级；不依赖前缀缓存的方式推迟到冷恢复，依赖热前缀的方式（`remote`/`handoff`/`soft`）在空闲计时器触发 |
| `compaction.spotlightTargetTokens` | number | `64000` | Spotlight 上下文压缩与渐进裁剪的目标 token 预算 |
| `composer.predictionTimeoutMs` | number | `15000` | 输入预测等待上限，超时不再展示该次预测 |
| `dev.perfSampling` | boolean | `false` | agent 运行期间按随机间隔（平均每 2 分钟）开 5–20 秒窗口采样全线程 CPU 与事件循环停顿，写入 agent 目录下 `perf/perf.db`，供 `/perf` 查看 |
| `display.stepSummaries` | boolean | `false` | 在每个调用了工具的步骤用量行上方显示一行英文概括；依赖 `display.showTokenUsage` |
| `enabledExtensions` | array | `[]` | 即使被 `disabledExtensions` 列出也保持启用的扩展 id，用于项目层重新放行 |
| `hindsight.conversationTags` | array | `[]` | 给同步到 Hindsight 的对话附加标签 |
| `task.agentCacheRetentionOverrides` | record | `{}` | 按子代理精确名覆盖 `providers.cacheRetention`，覆盖其缓存预热与冷恢复，不向下继承 |
| `task.maxIdleAgents` | number | `16` | 常驻内存的已结束子代理上限，超出即 park，`0` 为不限 |

移除 6 键：`async.enabled`、`bash.autoBackground.enabled`、`bash.autoBackground.thresholdMs`、`bash.reapBackground`、`eval.autoBackground.enabled`、`eval.autoBackground.thresholdMs`。

替代行为：Bash 与 eval 固定共享 60 秒前台窗口，超过即转后台并返回 job id；Bash 工具去掉 `async` 参数，要立刻返回写 `cmd &`；交互会话结束时固定停止未登记的子进程（含 `nohup`），非交互会话不清理外部子进程。

## `disabledExtensions` 的合并语义变化

19.4.11 起 `disabledExtensions` 改为 `merge: "append"`：项目配置或 `--config` 的非空列表追加在全局之后，而不是整表替换；写 `[]` 仍清空。`enabledExtensions` 同层追加，生效集合为「禁用集合减去启用集合」（`src/extensibility/settings.ts:16-35`）。SDK 侧 `cfgDisabledExtensions` 变成只读的组合结果，写入改用 `cfgDisabledExtensionList`。

对本机的影响：全局禁用的 16 个 `omp-kit-companion` 扩展不需要改动；以后某个项目追加禁用项不会再顶掉全局 16 条，单独放行只需在项目配置写 `enabledExtensions`。

## 步骤摘要的请求语义

`display.stepSummaries` 不是本地字符串拼接，而是每个工具步骤结束后发一次 side request：

- 模型角色 `tiny`，`maxTokens` 512，`temperature` 0，`disableReasoning: true`。
- 摘要输入是步骤文本加工具调用与结果，经脱敏后截到 6,000 字符，不含用户原提问与模型 thinking。
- 整条候选链共用一个 15 秒超时；超时即放弃该步摘要，不切换候选。只有候选在 15 秒内明确报错才继续下一个。
- 被 `providers.maxInFlightRequests` 限流的 provider 直接跳过，不抢主对话的并发槽。
- 成功时只把回复存成 `purpose: "step-summary"` 的 `model_usage` 条目，`--resume` 复用不再重调；失败、超时、aborted 不写条目也不显示。

`tiny` 角色未配 `retry.fallbackChains.tiny` 时走 `rolePriorityDefaults("tiny")`（`claude-haiku-5-5`、`gemini-3.8-flash`…`gpt-5.3-codex-spark`），不会继承 `modelRoles.smol`。`ROLE_PRIORITY_ALIAS` 里的 `tiny: "smol"` 只影响角色优先级别名，不改变未配置时的默认表。

## 本机应用

`~/.omp/agent/config.yml` 与仓库副本同步改了三处：

1. `display:` 下加 `stepSummaries: true`。
2. 删掉 `bash.autoBackground`、`eval.autoBackground`、`async.enabled` 三处失效键，保留 `async.maxJobs`、`async.pollWaitDuration`、`async.widgets`、`async.printWake`。
3. `retry.fallbackChains` 下加 `tiny: [copilot-api/gpt-6.1-terra]`。

升级前本机显式配过被删的三个键且都是 `true`，与 19.4.10 的新默认一致，所以删除不改变行为。

## 基线教训：同版自比不是版本对比

`report-gaps` 依赖 `cache/settings-prev.json` 与 `cache/settings.json` 两份快照。本次两份都是 19.4.11：

- `settings-prev.json` 的 `generatedAt` 为 `2026-12-10T13:37:03.115Z`（本机 21:37:03），`settings.json` 为 `2026-12-10T13:39:29.543Z`。
- 本会话 21:35 检查时 `cache/settings.json` 还是 12-08 的 19.4.9 快照；21:37:03 已出现 19.4.11 快照，早于本会话 21:39 的采集。同目录当时有另一个活跃 OMP 会话（`agent://peers` 列出 `agent://4126517`），该会话在 21:41–21:42 写了 `wiki/log.md` 与一份 raw 文件。谁写入了 21:37 的快照没有直接记录，只有时间先后与同目录活跃会话这两项间接证据。
- 备份命令的前置版本检查 `node -e` 因环境变量写法失败退出，`cp` 仍执行，把已存在的 19.4.11 快照拷成 `settings-prev.json`。`cache/` 被 `.gitignore` 忽略，19.4.9 快照无法从 Git 恢复。

后果：`report-gaps` 报 `added 0`、`removed 0`、`fingerprintChanged 0`，属同版自比；既有 686 个键在 19.4.9→19.4.11 之间的描述符指纹变化没有自动比对。新增 10 键与移除 6 键改由 `translations.json` 的缺项/冗余项、19.4.11 源码与上游发布说明核出。

可复用做法：备份与采集必须在同一条命令里完成版本校验（例如先 `dump` 到临时文件、确认版本后再 `mv`），不要让检查失败后继续执行覆盖式 `cp`；`cache/` 不进 Git，旧快照一旦被覆盖就没有恢复来源。

## `pull.sh` 的范围

`./pull.sh --dry-run` 在升级后报告三项 `would-update`：`omp-config`（`config.yml`）、`agents-skill-lock`（`agents/skill-lock.json`）、`bun-global-packages`（`bun/global-package.json`）。`pull` 后 `updated=3`，两个与本次任务无关的文件被一并同步（3 个 skill 的 commit/hash/updatedAt、8 个全局包版本）。这两份文件运行前与 `HEAD` 一致、没有未提交改动，随后用文件编辑工具逐项改回，`git status --short` 只剩预期的三份改动。

结论：`pull.sh` 按 manifest 更新全部条目，不会只更新指定文件；需要单文件同步时用 `sync.py diff`/`status` 先看范围，或同步后逐项还原。

## 验收

- `report-gaps`：`missingTranslations 0`、`missingGroups 0`、`staleTranslations 0`（另有 43 条历史 `staleEvidence`，本次未逐条重核）。
- `render-html.mjs` 生成 `cache/settings.html`（558,974 / 559,041 字节两次运行）。
- `bun test ./omp-configs.test.ts`：14 pass、0 fail、286 expect。
- `./sync.py status`：`omp-config` 为 `unchanged`。

## See Also

- [OMP 19.4.8 配置项增量、本机变动与 19.4.9 预告](release-config-changes-19-4-8.md)
- [OMP 配置键全量清单、指纹与凭据遮蔽边界](config-key-census.md)
- [OMP retry 预算与 fallback 链语义](retry-budget-and-fallback-chain-semantics.md)
- [OMP 19.4.10–19.4.11：按使用行为看变化](../omp/release-19-4-10-to-19-4-11.md)
