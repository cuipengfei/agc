# OMP 19.4.9→19.4.11 配置增量、本机应用与基线丢失

> Source: 本机 `@oh-my-pi/pi-coding-agent` 19.4.9 与 19.4.11 安装包源码；`.agents/skills/omp-configs` 的 `dump-settings.mjs` / `report-gaps.mjs` / `render-html.mjs` 运行输出；`~/.omp/agent/config.yml` 与仓库副本 `omp/agent/config.yml`；`./pull.sh --dry-run` 与 `./pull.sh` 输出
> Collected: 2026-12-10
> Published: Unknown

## 快照与差异计数

`dump-settings.mjs` 在 19.4.11 下的输出行：

```
wrote /home/cpf/code-inside/agc/.agents/skills/omp-configs/cache/settings.json: version=19.4.11 total=696 onDefault=569 customized=127 credentials=9
```

`report-gaps.mjs --old cache/settings-prev.json cache/settings.json` 的计数（基线同为 19.4.11）：

```
freshKeys 696, baselineKeys 696, added 0, removed 0, fingerprintChanged 0,
staleEvidence 43, needsReviewOnVersionBump 0, missingTranslations 10, missingGroups 0, staleTranslations 6
```

补齐翻译层与证据文件后再跑：

```
missingTranslations 0, missingGroups 0, staleTranslations 0
```

## 基线丢失经过

- `cache/settings-prev.json` 的 `generatedAt` 为 `2026-12-10T13:37:03.115Z`（UTC，本机东八区 21:37:03），`version` 为 `19.4.11`，`total` 为 696。
- `cache/settings.json` 的 `generatedAt` 为 `2026-12-10T13:39:29.543Z`（本机 21:39:29）。
- 本会话在 21:35 左右检查时，`cache/settings.json` 仍是 12-08 的 19.4.9 快照；21:37:03 已出现 19.4.11 快照，早于本会话 21:39 的采集。
- 本会话执行 `cp cache/settings.json cache/settings-prev.json` 前，用于打印版本的前置 `node -e` 命令因环境变量写法失败退出，`cp` 仍执行，于是把已存在的 19.4.11 快照拷成 `settings-prev.json`。
- `cache/` 被 `.gitignore` 忽略，19.4.9 快照无法从 Git 恢复。
- 同一工作目录当时存在另一个活跃 OMP 会话（`agent://peers` 列出 `agent://4126517`，cwd 为 `/home/cpf/code-inside/agc`）；该会话在同日 21:41–21:42 写了 `wiki/log.md` 与 `raw/omp-config/2026-12-10-omp-status-line-compaction-count.md`。谁写入了 21:37 的快照，本会话没有直接记录，只有时间先后与同目录活跃会话这两项间接证据。

后果：`report-gaps` 的 `added/removed/fingerprintChanged` 变成同版自比（全 0），19.4.9→19.4.11 的既有键指纹变化未通过新旧快照自动比对；新增与移除键改由 `translations.json` 的缺项/冗余项、19.4.11 源码与上游发布说明核出。

## 19.4.9 的键变动（已装版本，对比 19.4.8 的 690 键）

新增 3 键：

| 键 | 类型 | 默认 | 本机生效 | 源码位置与行为 |
|---|---|---|---|---|
| `relocateForeignReasoning` | boolean | `false` | `false`（`unset`） | `src/session/settings.ts:355-367`；切到 Claude 后把其他模型推理里的代码块与技术笔记保留在原回合工具结果中 |
| `task.agentMcp` | record | `{}` | `{}`（`unset`） | `src/task/settings.ts:786-806`、`src/task/executor.ts:5912-5934`、`src/discovery/helpers.ts:239-241`；按子代理名覆盖可见 MCP 服务（`"*"`/`"none"`/服务器名数组） |
| `task.pendingJobs` | enum | `"handoff"` | `"handoff"`（`unset`） | `src/task/settings.ts:581-609`、`src/task/executor.ts:3053-3068,3374-3404,5473,4847`、`src/session/agent-session.ts:4217-4220`；`block` 改为要求子代理先等待或取消后台作业 |

移除 1 键：`encourageEdits`（原 boolean，默认 `true`；改为固定指令，单文件编辑用 `edit`，劝阻 `bash` 跑 Python 改文件，`sed`/`perl` 仍允许）。

## 19.4.10 与 19.4.11 的键变动（快照 696 键）

新增 10 键（描述符与默认值取自 19.4.11 快照）：

| 键 | 类型 | 默认 | 分组 / label | 本机 |
|---|---|---|---|---|
| `browser.relayBrowser` | enum | `"auto"` | Grep & Browser / Browser Relay Browser | `unset` |
| `compaction.idleMethodOrder` | array | `["spotlight","shake"]` | Compaction / Idle Compaction Method Order | `unset` |
| `compaction.spotlightTargetTokens` | number | `64000` | Compaction / Spotlight Target Tokens | `unset` |
| `composer.predictionTimeoutMs` | number | `15000` | Input / Prediction Timeout | `unset` |
| `dev.perfSampling` | boolean | `false` | Developer / Background CPU Sampling | `unset` |
| `display.stepSummaries` | boolean | `false` | Display / Step Summaries | **`true`（customized）** |
| `enabledExtensions` | array | `[]` | 无分组 | `unset` |
| `hindsight.conversationTags` | array | `[]` | 无分组 | `unset` |
| `task.agentCacheRetentionOverrides` | record | `{}` | 无分组 | `unset` |
| `task.maxIdleAgents` | number | `16` | Subagents / Max Idle Agents | `unset` |

移除 6 键：`async.enabled`、`bash.autoBackground.enabled`、`bash.autoBackground.thresholdMs`、`bash.reapBackground`、`eval.autoBackground.enabled`、`eval.autoBackground.thresholdMs`。

`browser.relayBrowser` 的 `enumValues`：`auto`、`chrome`、`chrome-beta`、`chrome-dev`、`chrome-canary`、`chromium`、`brave`、`helium`。`compaction.spotlightTargetTokens` 的 UI 选项：32000、48000、64000、96000、128000。`composer.predictionTimeoutMs` 的校验要求为正数毫秒。

`disabledExtensions` 在 19.4.11 改为 `merge: "append"`（`src/extensibility/settings.ts:16-35`），并由 `cfgDisabledExtensions = combine({disabled, enabled})` 得到生效集合：`enabledExtensions` 中列出的 id 从禁用集合中剔除。SDK 侧 `cfgDisabledExtensions` 变为只读组合结果，写入改用 `cfgDisabledExtensionList`。

## 消费方证据（写入 `behavior-evidence.json` 的 11 项，版本 19.4.11）

| 键 | 路径 |
|---|---|
| `browser.relayBrowser` | `tools/browser/settings.ts:75-97`、`cli/browser-relay-cli.ts:22,87,118` |
| `compaction.idleMethodOrder` | `session/context-settings.ts:351-370,473`、`session/idle-maintenance.ts:23,67`、`session/compaction/registry.ts:208-235`、`modes/interactive-mode.ts:430,535` |
| `compaction.spotlightTargetTokens` | `session/context-settings.ts:435-445,478`、`session/session-maintenance.ts:1557-1565` |
| `composer.predictionTimeoutMs` | `modes/settings.ts:1540-1555`、`modes/controllers/composer-prediction-controller.ts:13,161,341` |
| `dev.perfSampling` | `perf/settings.ts:8-20`、`perf/sampler.ts:24,186`、`slash-commands/builtin-session.ts:11,647,657` |
| `display.stepSummaries` | `modes/settings.ts:996-1010`、`modes/interactive-mode.ts:329,555`、`modes/controllers/event-controller.ts:75,2223`、`modes/utils/ui-helpers.ts:65,505` |
| `disabledExtensions` | `extensibility/settings.ts:16-35`、`modes/components/extensions/dashboard-runtime.ts:16,32-65` |
| `enabledExtensions` | `extensibility/settings.ts:24-35`、`modes/components/extensions/dashboard-runtime.ts:16,45-52` |
| `hindsight.conversationTags` | `hindsight/settings.ts:189-193`、`hindsight/config.ts:17,99-103` |
| `task.agentCacheRetentionOverrides` | `task/settings.ts:784-795`、`config/cache-retention.ts:1-35`、`task/structured-subagent.ts:85,220,560-564`、`task/executor.ts:694,1405,1417`、`session/session-entries.ts:499` |
| `task.maxIdleAgents` | `task/settings.ts:640-655`、`task/executor.ts:187,5573` |

## 步骤摘要的 side request 语义（19.4.11 源码）

`src/step-summary/step-summarizer.ts`：

- `MAX_TOKENS = 512`，`TIMEOUT_MS = 15_000`，`DIGEST_MAX_CHARS = 6_000`（摘要输入截到 6,000 字符）。
- 请求走 `completeSideRequest`，`role: "tiny"`，`temperature: 0`，`routingSessionId: ${sessionId}-step-summary`，`oneshotKind: "step_summary"`，`localBoundary: true`，`avoidCappedProviders: true`，`AbortSignal.timeout(15_000)`。
- `src/session/side-request.ts:127` 固定传 `disableReasoning: true`；`:138-140` 在 provider 被 `providers.maxInFlightRequests` 限流时跳过该候选。
- 失败、超时或无可用模型时不生成摘要，不写会话条目；成功时只把回复存成 `purpose: "step-summary"` 的 `model_usage` 条目。

`tiny` 角色的候选链解析（`src/config/model-resolver.ts:1828-1873`）：`configuredFallbacks = cfgRetryFallbackChains.get(settings)[role]`；未配置时用 `rolePriorityDefaults(role)`，而不是 `modelRoles.smol`。`ROLE_PRIORITY_ALIAS` 中 `tiny: "smol"` 只用于角色优先级别名，不改变未配置时的默认优先表。

`bun -e` 直接调用 `rolePriorityDefaults("tiny")` 的前 15 项输出：

```
claude-haiku-5-5, claude-haiku-5.5, haiku-5-5, haiku-5.5, gemini-3.8-flash, gemini-3-8-flash,
gemini-3.7-flash, gemini-3-7-flash, gemini-3.6-flash, gemini-3-6-flash, gemini-3.5-flash,
gemini-3-5-flash, openai-codex/gpt-5.3-codex-spark, gpt-5.3-codex-spark, 5.3-spark
```

因为 15 秒超时信号由整条候选链共用，超时中止后不会切到下一个候选；只有候选在 15 秒内明确返回错误才继续下一个。

## 本机配置改动

`~/.omp/agent/config.yml` 与仓库副本 `omp/agent/config.yml` 同步做了三处改动：

1. `display:` 下新增 `stepSummaries: true`（第 215 行）。
2. 删除 `bash.autoBackground`（两行）、`eval.autoBackground`（两行）、`async.enabled`（一行）；保留 `async.maxJobs`、`async.pollWaitDuration`、`async.widgets`、`async.printWake`。
3. `retry.fallbackChains` 下新增 `tiny: [copilot-api/gpt-6.1-terra]`（第 288-289 行）。

升级前本机显式配过被删的 3 键（`bash.autoBackground.enabled: true`、`eval.autoBackground.enabled: true`、`async.enabled: true`），与 19.4.10 的新默认一致，所以删除不改变行为。

## pull.sh 的范围与还原

`./pull.sh --dry-run` 在升级后报告：

```
pull: would-update: omp-config: .../omp/agent/config.yml
pull: would-update: agents-skill-lock: .../agents/skill-lock.json
pull: would-update: bun-global-packages: .../bun/global-package.json
pull: updated=0 would_update=3 unchanged=103 missing=0 protected_slots=45
```

`./pull.sh` 后 `updated=3`，两个无关文件被一并同步：`agents/skill-lock.json` 有 3 个 skill 的 `commit`/`skillFolderHash`/`updatedAt` 变化，`bun/global-package.json` 有 8 个全局包版本变化（如 `@oh-my-pi/pi-coding-agent` 19.4.9→19.4.11、`@opencode/cli` 2.5.0→2.5.1）。随后用文件编辑工具把两份文件逐项改回原值，`git status --short` 只剩预期的三份改动（另有两项仓库原有未提交文件），`git diff --check` 与 JSON 解析检查通过。

## 验收

- `render-html.mjs`：生成 `cache/settings.html`，两次运行分别为 558,974 与 559,041 字节。
- `(cd .agents/skills/omp-configs/tests && bun test ./omp-configs.test.ts)`：14 pass、0 fail、286 expect、413 ms。
- `./sync.py status` 中 `omp-config` 为 `unchanged`（来源与仓库字节一致）。
