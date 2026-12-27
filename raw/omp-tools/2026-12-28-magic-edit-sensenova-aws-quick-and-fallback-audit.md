# OMP Magic Edit 增补四档实测（SenseNova / aws-quick-local）、回退链源码审计与上游 #23630 反馈

> Source: 本次会话实测脚本与结果文件（`/tmp/omp-edit-study.EU1VEcyn/{run-extra.mjs,pilot-extra.jsonl,round3-extra-main.jsonl,round3-extra-holdout.jsonl,round3-extra-holdout-summary.json}`）、本机 `@oh-my-pi/pi-coding-agent` 19.8.15 与 `@oh-my-pi/pi-ai` 源码直读、本仓 `omp/agent/{config,models}.yml`、GitHub `can1357/oh-my-pi` Issue #23630 / PR #24285 / PR #24200 / Release v19.8.15
> Collected: 2026-12-28
> Published: Unknown

## 1. 第三阶段增补实测背景与执行条件

- **复用冻结题库与实测框架**：复用 `/tmp/omp-edit-study.EU1VEcyn/cases.mjs`（12 道发现题 + 6 道盲测难题，其中本轮与前两阶段一致测 4 道盲测难题 `reminder`、`cleanup-order`、`path-order`、`replay`），编写 `run-extra.mjs` 接入 OMP 原生 `EditTool`（运行日志记录版本 `OMP 19.8.14`），并在开跑前通过 18 题 `verify` 正反例校验与隐蔽入口校验。
- **并发与限流节流**：`run-extra.mjs` 对 SenseNova 采用单并发（`lanes = 1`）+ 每次请求间 `500` ms 停顿（`pauseMs = 500`）以防 429；对 `aws-quick-local` 在 `pilot` 采用 1 并发、正式跑采用 2 并发（`quickLanes = 2`，`pauseMs = 0`）。
- **`opt` 单题冒烟（`pilot-extra.jsonl`）**：
  - `sensenova/sensenova-6.9-flash:low`：通过，6.76 秒，2 次调用。
  - `sensenova/deepseek-flash:low`：通过，23.415 秒，3 次调用。
  - `aws-quick-local/quick-balanced:low`：未写入（`no-write`），18.93 秒，3 次调用，报错 `The change to src/limits.js did not finish; the file is unchanged. Apply the requested changes with \`replace\` before replying \`DONE\`. Use \`read\` or \`search\` if needed.`。
  - `aws-quick-local/quick-fast:none`：未写入（`no-write`），18.472 秒，4 次调用，报相同 `DONE` 纠错。
- **正式运行与提前中止**：
  - 发现题（`round3-extra-main.jsonl`）：4 档 × 12 题 × 2 次，SenseNova 两档各收齐 24/24 后，按用户指示放弃 `aws-quick-local` 并提前中止，两档分别停在 19/24（`quick-balanced:low`）与 20/24（`quick-fast:none`）。
  - 盲测难题（`round3-extra-holdout.jsonl`）：仅对 SenseNova 两档跑完 4 题 × 2 次共 16 次编辑，总通过 13/16（3 次 `bad-write`），墙钟约 217 秒（`2026-12-27T16:51:56.094Z` 至 `2026-12-27T16:55:33.485Z`，217.4 秒）。

## 2. 四档实测统计明细与费用口径纠偏

### 2.1 分阶段统计

- **发现题（`round3-extra-main.jsonl`）**：
  - `sensenova/deepseek-flash:low`：24/24 通过，耗时中位数 5.968 秒（范围 1.922–36.687 秒），88 次调用（中位 3 次，2.796 秒/次），非缓存输入 56,206 tokens、缓存读 59,776 tokens、输出 13,803 tokens。
  - `sensenova/sensenova-6.9-flash:low`：24/24 通过，耗时中位数 7.362 秒（范围 2.426–28.987 秒），85 次调用（中位 3 次，2.644 秒/次），非缓存输入 93,932 tokens、缓存读 15,872 tokens、输出 15,172 tokens。
  - `aws-quick-local/quick-balanced:low`（提前中止）：9/19 通过（10 次 `no-write`），耗时中位数 23.478 秒（约 23.48 秒，通过中位 19.007 秒 / 约 19.01 秒，范围 17.747–44.607 秒），102 次调用（中位 4 次，5.236 秒/次 / 约 5.24 秒/次），非缓存输入 10,222 tokens、缓存读 3,568,629 tokens、输出 16,895 tokens。
  - `aws-quick-local/quick-fast:none`（提前中止）：10/20 通过（9 次 `no-write` + 1 次 `bad-write`），耗时中位数 22.284 秒（约 22.28 秒，通过中位 18.372 秒 / 约 18.37 秒，范围 17.056–95.394 秒），114 次调用（中位 4.5 次，5.385 秒/次 / 约 5.38 秒/次），非缓存输入 2,847 tokens、缓存读 4,515,979 tokens、输出 35,646 tokens。
- **盲测难题（`round3-extra-holdout.jsonl`，仅 SenseNova 两档）**：
  - `sensenova/deepseek-flash:low`：7/8 通过（1 次 `bad-write`：`replay#1`），耗时中位数 9.189 秒（通过中位 5.655 秒，范围 3.353–41.056 秒），35 次调用（中位 4 次，3.793 秒/次），非缓存输入 28,837 tokens、缓存读 22,400 tokens、输出 7,564 tokens。
  - `sensenova/sensenova-6.9-flash:low`：6/8 通过（2 次 `bad-write`：`replay#1`、`replay#2`），耗时中位数 9.501 秒（范围 5.566–13.079 秒），30 次调用（中位 3.5 次，2.552 秒/次），非缓存输入 31,258 tokens、缓存读 8,704 tokens、输出 5,673 tokens。

### 2.2 合并汇总与配对结果

| 模型与思考档位 | 合计通过 | 耗时中位数（范围） | 通过中位 | 总调用（单次均值） | 非缓存输入 / 缓存读 / 输出 tokens | `nanoAIU` |
|---|---:|---|---:|---|---|---|
| `sensenova/deepseek-flash:low` | 31/32（发现 24/24，盲测 7/8） | 6.025 秒 / 约 6.03 秒（1.922–41.056 秒 / 1.92–41.06 秒） | 5.655 秒 | 123（3.08 秒/次，中位 3 次） | 85,043 / 82,176 / 21,367 | 全 `null`（32/32） |
| `sensenova/sensenova-6.9-flash:low` | 30/32（发现 24/24，盲测 6/8） | 8.625 秒 / 约 8.63 秒（2.426–28.987 秒 / 2.43–28.99 秒） | 8.625 秒 | 115（2.62 秒/次，中位 3 次） | 125,190 / 24,576 / 20,845 | 全 `null`（32/32） |
| `aws-quick-local/quick-balanced:low` | 9/19（10 `no-write`，提前中止） | 23.478 秒 / 约 23.48 秒（17.747–44.607 秒） | 19.007 秒 / 约 19.01 秒 | 102（5.236 秒/次，中位 4 次） | 10,222 / 3,568,629 / 16,895 | 全 `null`（19/19） |
| `aws-quick-local/quick-fast:none` | 10/20（9 `no-write` + 1 `bad-write`，提前中止） | 22.284 秒 / 约 22.28 秒（17.056–95.394 秒） | 18.372 秒 / 约 18.37 秒 | 114（5.385 秒/次，中位 4.5 次） | 2,847 / 4,515,979 / 35,646 | 全 `null`（20/20） |

- **SenseNova 16 题配对中位数**：`sensenova/deepseek-flash:low` 赢 11 题，`sensenova/sensenova-6.9-flash:low` 赢 5 题。
- **费用口径纠偏**：`run-extra.mjs` 对非 Copilot provider 将 `nanoAIU` 记为 `null`，`round3-extra-holdout-summary.json` 中 `observedCredits` 计为 0、`aiuPerPass` 为 `null`、`missingCost` 等于总样本数（如 8/8、16/16）。若汇总脚本按 `nanoAIU || 0` 累加，会把「不消耗 Copilot AI Credits」误写成「零成本」。跨 provider 对比必须把 Copilot AI Credits 与第三方实际 token 消耗、各自账单单价分开列示。

## 3. 失败样本与尾延迟拆检

### 3.1 SenseNova 3 次 `bad-write`（全在盲测三文件题 `replay`）

`magic.ts` 对每个 `# path` 运行独立的单文件 apply 会话，修改 `src/endpoint.js` 时看不到另一个并行文件 `src/registry.js` 已改写为直接返回数值 `return revision;`：

- `sensenova/deepseek-flash` `replay#1`：`src/registry.js` 写为 `revision++; return revision;`；`src/endpoint.js` 却解构对象 `const { revision } = insert(normalized); return {id: normalized.id, revision};`，运行时 `revision` 为 `undefined` 导致 `behavior mismatch`。
- `sensenova/sensenova-6.9-flash` `replay#1`：`src/registry.js` 直接 `return revision;`；`src/endpoint.js` 取属性 `const result = insert(normalized); return {id: normalized.id, revision: result.revision};`，触发 `behavior mismatch`。
- `sensenova/sensenova-6.9-flash` `replay#2`：`src/registry.js` 直接 `return revision;`；`src/endpoint.js` 同样写为 `const { revision } = insert(normalized);`，触发 `behavior mismatch`。

### 3.2 SenseNova 尾延迟拆检

- `sensenova/deepseek-flash:low` 在 32 轮中有 5 轮出现 6 次发出请求但未收到 HTTP 200 的掉线重连（`wireEfforts` 长度大于 `statuses` 中 200 次数，触发 `retryTransientCompletion` 重试）：
  - `no-legacy#1`：36.69 秒（7 次请求 / 6 次 HTTP 200；同题 `#2` 仅 3.395 秒）。
  - `gallery#2`：30.52 秒（6 次请求 / 5 次 HTTP 200）。
  - `profile#2`：25.73 秒（8 次请求 / 6 次 HTTP 200）。
  - `reminder#1`：32.22 秒（6 次请求 / 5 次 HTTP 200）。
  - `reminder#2`：28.44 秒（5 次请求 / 4 次 HTTP 200）。
  - 上述 5 轮将尾延迟拉至 25.73–36.69 秒（约 25.7–36.7 秒）。此外 `path-order#1` 在 3 次调用全 HTTP 200 下耗时 41.056 秒（约 41.06 秒），同题 `path-order#2` 仅 3.353 秒（约 3.35 秒，2 次调用），同题最大差 37.703 秒。
- `sensenova/sensenova-6.9-flash:low` 在 32 轮中出现 0 次掉线重试，同题最大差 11.355 秒（约 11.36 秒，`reconcile` 28.987 秒 vs 17.632 秒）。

### 3.3 `aws-quick-local` 20 次失败拆检（`DONE` 协议冲突）

- `quick-balanced:low` 10 次 `no-write` 与 `quick-fast:none` 9 次 `no-write` + 1 次 `bad-write`（合计 20 次失败）全部满足 `calledReplace: true`、全部 `lastText` 包含 `DONE`、且全部收到同一纠错 `Apply the requested changes with \`replace\` before replying \`DONE\``。
- 典型 `lastText` 包括 `DONE. The change was already in the draft from my previous reply...`、`DONE\n\nThe edit is already in the draft...`、`The change is already applied.\n\nDONE`：模型已完成 `replace`，但在 `DONE` 前后附带说明文字，未能通过 `magic.ts` 的 `/^DONE[.!]?$/i` 严格正则；收到纠错后仍带解释文字，触发 `correction === lastFeedback` 提前中止并丢弃草稿。
- 20 次失败总轮次为 4–14 轮：其中 19 次 `no-write` 为 4–13 轮；1 次 `bad-write` 落在 `quick-fast:none` 的三文件题 `profile#1`（共 14 轮），其中 `src/shape.js` 与 `src/service.js` 成功落盘，而 `src/parse.js` 因 `DONE` 协议冲突未写入，导致三文件联动仅部分应用。

## 4. Magic Edit 单模型绑定与不读 `retry.fallbackChains` 源码审计

以下行号直读自本机当前安装的 `@oh-my-pi/pi-coding-agent` 19.8.15 与 `@oh-my-pi/pi-ai` 源码（`19.8.15` 合入 `#24285` 新增 `SectionSession` 与 `closeSectionSession`，行号较 `19.8.14` 略移，单模型绑定与重试逻辑未变）：

- **实时模式读取与直调入口**（`src/edit/index.ts:609-611, 813-822`）：`get #magic()` 每次通过 `resolveEditMode(this.session) === "magic"` 动态判断，命中后直接调用 `runMagicEdit(...)`。
- **严格 `DONE` 校验与重复纠错中止**（`src/edit/magic.ts:55, 301, 314-320`）：`MAX_TURNS = 12`；完成判定为 `/^DONE[.!]?$/i.test(text) && working !== content`（第 301 行）；若 `turn === MAX_TURNS || correction === lastFeedback`（第 317 行）即抛 `ToolError` 并保持原文件不变。
- **单模型解析、不调用 `resolveRoleChain`**（`src/edit/magic.ts:367-389, 521`）：`runMagicEdit` 每次调用 `resolveApplier(session, signal)`（第 521 行）。`resolveApplier` 读取 `cfgEditMagicModel.get(session.settings)`（`edit.magic.model`）；有值时调用 `resolveModelRoleValue`（`src/config/model-resolver.ts:1720`），无值时调用 `resolveRoleSelection(["smol"], session.settings, pool)`（`src/config/model-resolver.ts:2138`，内部经 `resolveConfiguredRolePattern` 第 1426 行）。两者均只返回单个 `model`，**不调用**读取 `retry.fallbackChains` 的 `resolveRoleChain`（`src/config/model-resolver.ts:1834`）。
- **候选池不过滤 429 冷却模型**（`src/edit/magic.ts:371`、`src/config/model-registry.ts:5608`）：`registry.getAvailable()` 仅基于静态配置与可用凭据构造列表，不剔除运行期处于 429 冷却状态的模型。
- **单模型瞬态重试与长时间 429 退出**（`src/edit/magic.ts:58, 396-445`、`pi-ai/src/oneshot-retry.ts:34-44, 165-168, 200-235`）：每次补全外包 `retryTransientCompletion`，默认 `maxAttempts = 3`、`baseDelayMs = 500`、`maxDelayMs = 30_000`（30 秒）；当响应头 `retry-after`/`x-ratelimit-reset*` 或错误文本提示的等待时长 `hintMs > maxDelayMs`（超过 30 秒）时直接放弃重试并返回/抛出错误（`oneshot-retry.ts:229-232`）。整次 `resolveApplier` 另设 `APPLY_TIMEOUT_MS = 120_000`（120 秒，第 58、396 行）；失败抛 `ToolError`，原文件保持不变。由于每次 `edit` 都会重新读取 `edit.magic.model` / `smol` 与 `edit.mode`，遇持续数小时 429 需改配置（如切换 `edit.magic.model`、`smol` 或 `edit.mode`）恢复。
- **本仓配置核对**：
  - `omp/agent/config.yml:466-476`：`edit.mode: magic`，未设置 `edit.magic.model`；第 91 行 `modelRoles.smol: copilot-api/gpt-6.1-terra:low`。
  - `smol` 在本仓还被 `cycleOrder`（`omp/agent/config.yml:108-109`）、`retry.fallbackChains.judge`（`omp/agent/config.yml:291`）、`mnemopi.llmMode`（`omp/agent/config.yml:412`）复用；因此单独替换 Magic Edit 辅助模型应配置 `edit.magic.model`，避免牵连其他消费方。
  - `omp/agent/models.yml:376-446`：`aistudio-local` 声明了 `gemini-4-neon`、`gemini-helium`、`gemini-4-hydrogen`、`gemini-nano-banana-3`；`gemini-web-local` 仅声明 `gemini-4-neon`、`gemini-4-hydrogen`、`gemini-4-carbon`，不含 `helium`。

## 5. 上游 `can1357/oh-my-pi` Issue #23630 状态与现场报告

- **唯一匹配 Issue**：`https://github.com/can1357/oh-my-pi/issues/23630`，标题 `feat(edit): support model fallback chains and switch to a direct edit mode after repeated Magic Edit failures`，作者 `xiongyang`，创建于 `2026-12-20T13:19:01Z`，状态 `OPEN`，标签 `enhancement`、`tool`、`triaged`。
- **上游评估回复**：`@roboomp`（`https://github.com/can1357/oh-my-pi/issues/23630#issuecomment-7887432996`，`2026-12-20T13:19:55Z`）指出这是两阶段增强，确认 `packages/coding-agent/src/edit/magic.ts` 绑定单个 apply model 并在该模型上重试；Stage 1（按所选模型或 `smol` 角色在 Magic Edit 局部遍历 `retry.fallbackChains`）可局部实现，Stage 2（连续失败后切直接编辑模式）改动面更大。
- **版本与近期 PR 状态**：截至 `v19.8.15`（`https://github.com/can1357/oh-my-pi/releases/tag/v19.8.15`，发布于 `2026-12-27T16:19:23Z`）尚无实现回退链的 PR。近期 `magic.ts` 相关 PR 仅有已合并的 `#24285`（`https://github.com/can1357/oh-my-pi/pull/24285`，`2026-12-25T15:38:51Z`，`fix(coding-agent): give each magic edit file its own provider session`）与仍 `OPEN` 的 `#24200`（`https://github.com/can1357/oh-my-pi/pull/24200`，`fix(coding-agent): honor text tool call permissions in magic edit`）。
- **已提交反馈**：本会话为 `#23630` 点 `+1`（👍）并发布全脱敏英文实测评论 `https://github.com/can1357/oh-my-pi/issues/23630#issuecomment-8125959145`（`2026-12-27T17:15:15Z`，北京时间 `2026-12-28 01:15:15`），补充 32 题基准中对 Stage 1（单模型限流/断连）与 Stage 2（`DONE` 协议冲突导致重复失败）的现场数据。

## 6. 推断与未测边界

- R3 与 R1/R2 Copilot 实测属不同时间窗口的跨批次对比，非同轮交错。
- 未对 SenseNova 做多并发 RPM 压测、真实大型仓库文件测试或每题 5 次以上重复；未拉取 SenseNova 真实账单单价换算单次成本。
- 未实测 `aistudio-local`（Hydrogen / Helium）或 `gemini-web-local` 跑 Magic Edit 的通过率与延迟。
- 未实测主模型遇到 `edit` 持续 429 时是否自动改用 `write`/`bash`/`ast_edit`，也未实测 `/settings` UI 写入后下一次 `edit` 的实时切换体验。
- 未核查本机自定义本地扩展是否对 `edit` 工具做了额外拦截或包装。
