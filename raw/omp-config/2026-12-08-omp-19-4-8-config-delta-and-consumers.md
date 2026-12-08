# OMP v19.4.8 配置增量与新增键消费方源码核查摘录

> Source: 本机 `@oh-my-pi/pi-coding-agent` 19.4.8 源码直读与 `.agents/skills/omp-configs/{cache/settings-prev.json,cache/settings.json,translations.json,behavior-evidence.json,scripts/report-gaps.mjs,scripts/render-html.mjs,tests/omp-configs.test.ts}`（2026-12-08）
> Collected: 2026-12-08
> Published: 2026-12-08

## 1. 快照对比元信息与验证结果

- 旧基线快照（`cache/settings-prev.json`）：version `19.4.5`，generatedAt `2026-12-06T10:07:31.271Z`，counts：`total: 688`、`effectiveDefault: 564`、`customized: 124`、`credentials: 9`。
- 当前快照（`cache/settings.json`）：version `19.4.8`，generatedAt `2026-12-07T14:08:43.048Z`，`OMP_AGENT_DIR=$HOME/.omp/agent`，`OMP_PROBE_CWD=/tmp`，counts：`total: 690`、`effectiveDefault: 566`、`customized: 124`、`credentials: 9`。
- 2026-12-08 重新运行 `dump-settings.mjs` 探测当前 `$HOME/.omp/agent`（`OMP_PROBE_CWD=/tmp`），输出：`version=19.4.8 total=690 onDefault=566 customized=124 credentials=9`，与 `cache/settings.json` 差异为 `diffCount: 0`。
- `report-gaps.mjs --old cache/settings-prev.json cache/settings.json` 输出：
  - `versionComparison`: `"upgraded"`（`previousVersion: "19.4.5"` → `newVersion: "19.4.8"`）
  - `added`: `["exa.searchMode", "input.continueShortcuts"]`（2 项）
  - `removed`: `[]`（0 项）
  - `fingerprintChanged`: `[]`（0 项）
  - `staleEvidence`: 34 项（分别标在 `18.20.3`、`19.4.1`、`19.4.5`）
  - `missingTranslations`: 0、`missingGroups`: 0、`staleTranslations`: 0
- `behavior-evidence.json`：v2 schema，更新后共收录 40 条配置键证据（含新增的 `exa.searchMode` 与 `input.continueShortcuts`）。
- `render-html.mjs`：退出码 0，写入 `cache/settings.html`（`548997` bytes）。
- `(cd .agents/skills/omp-configs/tests && bun test ./omp-configs.test.ts)`：`14 pass`，`0 fail`（`457.00ms`）。

## 2. 19.4.8 新增配置键描述符与翻译

### `exa.searchMode`

- `type`: `"enum"`
- `group`: `"Services"`
- `label`: `"Exa Search Mode"`（中文译名：`Exa 搜索模式`）
- `description`: `"How Exa searches with an API key"`（中文说明：`使用 API 密钥调用 Exa 时的搜索模式（默认 lite，可选 lite 或 full）。`）
- `default`: `"lite"`
- `enumValues`: `["lite", "full"]`
- `effective`: `"lite"`，`configured`: `false`，`isDefault`: `true`，`status`: `"unset"`
- `fingerprint`: `"492c8661ad0e1273"`

### `input.continueShortcuts`

- `type`: `"array"`
- `group`: `"Input"`
- `label`: `"Continue Shortcuts"`（中文译名：`继续快捷输入`）
- `description`: `"Submitting exactly one of these resumes the agent without sending a message, interrupting a running turn; unselected ones are sent as normal messages"`（中文说明：`提交与列表中完全一致的短文本时直接恢复 agent 运行而不发送消息，并中断正在运行的回合；未入选的字符按普通消息发送。`）
- `items`: `{"values": [".", "c"], "label": "continue shortcut"}`
- `default`: `[".", "c"]`
- `effective`: `[".", "c"]`，`configured`: `false`，`isDefault`: `true`，`status`: `"unset"`
- `fingerprint`: `"1ecabdf69b0e02b1"`

## 3. 本机配置取值与状态变动（`19.4.5` → `19.4.8`）

- `retry.fallbackChains`（`customized` → `customized`）：`web` 链中的 `"copilot-api/gpt-6-luna"` 变为 `"copilot-api/gpt-6.1-terra"`（`advisor` 与 `judge` 链未变）。
- `ttsr.disabledRules`（`customized` → `customized`）：由 8 条变为 14 条。
  - 上次（8 条）：`kit-solo-review-not-review`, `kit-structure-not-truth`, `kit-commit-preflight`, `kit-frontend-foundations`, `kit-no-gh-poll`, `kit-test-source-runtime`, `kit-rea-heavy-summary`, `kit-rea-runtime-shipped`
  - 本次（14 条）：`kit-structure-not-truth`, `kit-commit-preflight`, `kit-frontend-foundations`, `kit-no-gh-poll`, `kit-test-source-runtime`, `kit-rea-runtime-shipped`, `kit-probe-readable-facts`, `kit-settings-mutation`, `kit-tool-route`, `kit-tool-route-search`, `kit-tool-route-edit`, `kit-tool-route-wait`, `kit-ast-parsing-engineering`, `kit-regex-engineering`
- `disabledExtensions`（`customized` → `customized`）：由 15 项变为 16 项，新增 `"extension-module:install-ancestor-prefix"`。
- `skills.ignoredSkills`（`customized` → `customized`）：由 6 项变为 7 项，新增 `"backend-foundations"`。
- `task.crossInstance`：`unset`（`true`）→ `default-explicit`（`true`）。
- `task.peerMessaging`：`unset`（`true`）→ `default-explicit`（`true`）。

## 4. 源码消费摘录（`@oh-my-pi/pi-coding-agent` 19.4.8）

### `exa.searchMode`

- `src/web/settings.ts:20-41`：注册 `cfgExaSearchMode`（无 `env` 字段）；选项 `lite` 说明为 `"Low-latency search with query-relevant highlights as snippets"`，`full` 说明为 `"Auto search with per-result summaries and a synthesized answer; Exa bills each summary"`。
- `src/web/search/providers/exa.ts:22,107-108,239-268,383-437,463-475`：
  - `MAX_EXA_SNIPPET_CHARS = 500`（line 26），`MAX_ANSWER_SUMMARIES = 3`（line 216）。
  - `ExaProvider.search` 传入 `mode: cfgExaSearchMode.get(settings)`（line 468）。
  - `searchExa` 在解析到 `AuthStorage` 或 `EXA_API_KEY` 时调用 `callExaSearch`，否则调用 `callExaMcpSearch`。
  - `buildExaRequestBody`（仅由 `callExaSearch` 调用）：`params.mode === "full"` 发送 `{ type: "auto", contents: { summary: { query: params.query } } }`，否则发送 `{ type: "lite", contents: { highlights: { maxCharacters: MAX_EXA_SNIPPET_CHARS } } }`；`callExaMcpSearch` 与 `buildExaMcpArgs` 不读取 `mode`。

### `input.continueShortcuts`

- `src/modes/settings.ts:1368-1398`：定义 `CONTINUE_SHORTCUTS = [".", "c"]` 与 `cfgContinueShortcuts`（无 `env` 字段）；`isContinueShortcut(settings, text, answering)` 在 `answering && /[\p{L}\p{N}]/u.test(text)` 时返回 `false`，否则判断 `cfgContinueShortcuts.get(settings).includes(text)`。
- `src/config/registry.ts:724-768`：`assertWritable()` 对非 `items.values` 的写入抛错（`Unknown continue shortcut`）；`checkConfigured()` 在加载现有配置文件时对未知数组元素仅打印一次 `logger.warn`。
- `src/modes/controllers/input-controller.ts:103,1588-1603,2103-2108`：主输入路径检查 `isContinueShortcut(this.ctx.settings, text, this.ctx.isGuidedGoalInterviewActive())` 触发 `resume: true` 或 `session.resume()`；聚焦会话路径在 `streamingBehavior === "steer" && !images && isContinueShortcut(this.ctx.settings, text, false)` 时调用 `target.resume()`。
- `src/collab/host.ts:25,1421` 与 `src/modes/rpc/rpc-mode.ts:94,2690`（`rpc-types.ts:213-214`）：在 `CollabSessionState` 与 `RpcSessionState` 中广播 `continueShortcuts: [...cfgContinueShortcuts.get(...)]`。
