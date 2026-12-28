# OMP `19.8.14 → 19.8.15` 配置与交互面增量、`/extended-context` 双档窗口源码核查与同步验收记录

> Source: 本机 `.agents/skills/omp-configs/` 在 `/tmp` 探测目录对 OMP `19.8.14`（`cache/settings-prev.json`）与 `19.8.15`（`cache/settings.json`）的快照对比（用户配置目录 `/home/cpf/.omp/agent`）、本机 `@oh-my-pi/pi-coding-agent@19.8.15` 与 `@oh-my-pi/pi-catalog` 源码直读、`omp/` 自建扩展 `grep` 核查及 `omp-configs` 单测/渲染输出
> Collected: 2026-12-28
> Published: 2026-12-28

## 1. 快照计数与七类对象总览（`OMP_PROBE_CWD=/tmp`，`OMP_AGENT_DIR=/home/cpf/.omp/agent`）

- 升级路径：`19.8.14` → `19.8.15`
- 设置计数：
  - `19.8.14`（`cache/settings-prev.json`）：`total=727`, `effectiveDefault=596`, `customized=131`, `credentials=9`, `configOnly=218`
  - `19.8.15`（`cache/settings.json`）：`total=728`（`+1` 新增、`0` 移除、`2` 指纹变化），`onDefault=597`, `customized=131`, `credentials=9`, `configOnly=218`
- 六类交互面计数：
  - `slashCommands`: `97` → `97`（`added: []`, `removed: []`, `fingerprintChanged: ["extended-context", "reload"]`）
  - `keybindings`: `103` → `103`（`keybindingsCustomized=0`，无变化）
  - `mentions`: `9`（无变化）
  - `magicKeywords`: `5`（无变化）
  - `internalUrls`: `19`（无变化）
  - `cliCommands`: `58`（无变化）

## 2. `report-gaps.mjs` 输出对比

- 同步前（刚生成 `19.8.15` 快照时）：`added: ["btw.ternActions"]`, `removed: []`, `fingerprintChanged: ["images.questionRouting", "images.questionTimeoutMs"]`, `missingTranslations: ["btw.ternActions"]`, `staleEvidence: 90`。
- 同步 `translations.json` 与 `behavior-evidence.json` 后重跑 `bun .agents/skills/omp-configs/scripts/report-gaps.mjs --old .agents/skills/omp-configs/cache/settings-prev.json .agents/skills/omp-configs/cache/settings.json`：
  - `previousVersion: "19.8.14"`, `newVersion: "19.8.15"`
  - `freshKeys: 728`, `baselineKeys: 727`, `added: 1`, `removed: 0`, `fingerprintChanged: 2`
  - `staleEvidence: 89`, `needsReviewOnVersionBump: 89`
  - `missingTranslations: 0`, `missingGroups: 0`, `staleTranslations: 0`, `surfaceMissingTranslations: 0`, `surfaceStaleTranslations: 0`

## 3. 设置项变更与消费方源码证据（`19.8.15`）

### 3a. 新增：`btw.ternActions`

- 描述符：`type: "boolean"`, `group: "Input"`, `label: "/btw and Aside Tern Actions"`, `default: true`, `tuiEditable: true`, `fingerprint: "67809fc64e9d5882"`, 本机 `status: "unset"`, `effective: true`。
- 英文描述：`"In Tern, let /btw and aside answers open new blocks, tabs, sessions and files when you ask. They never launch a command in them, or type into, move or close blocks"`。
- 源码消费路径：
  - `modes/settings.ts:1267-1278`：注册 `cfgBtwTernActions`。
  - `modes/controllers/btw-controller.ts:1949-1951`：`ternActions: sideTernExe() !== undefined && cfgBtwTernActions.get(this.ctx.settings)`。
  - `modes/rpc/rpc-btw.ts:228-230`：RPC 路径同样按 `sideTernExe() !== undefined && cfgBtwTernActions.get(this.#session.settings)` 门控。
  - `session/btw-turn.ts:79-80,170-180`：传入 `readTools: { names: BTW_READ_TOOLS, tern: args.ternActions ? "actions" : "look" }`。
  - `session/agent-session.ts:17863-17874`：仅当 `declared.has("bash")` 时挂接 `#sideTernTool(ternActions)`，并在提示词提醒中透传可用命令与 `pane`。
  - `tools/side-tern.ts:31-33,96-97,163-165`：`command.adds && !actions` 时拒绝并返回 ``Opening blocks from a side turn is off (`btw.ternActions` in /settings).``；`approval: "read"`，同时受 `tools.approval.bash` 策略约束。

### 3b. 指纹变化：`images.questionRouting`

- `19.8.14` 指纹 `831907bd15956c7b` → `19.8.15` 指纹 `eeb6822e6dc5fb71`；`type: "enum"`, `enumValues: ["auto", "active"]`, `default: "auto"`, `tuiEditable: true`, 本机 `status: "unset"`, `effective: "auto"`。
- 新英文描述：`"Which model answers read's ?q= image questions and writes its :transcript of a recording. Auto sends images to the vision role, the default role, the active model, then any available vision model, possibly on another provider; recordings go to the active model, else only to a model you set for the vision or default role. Active only uses the active model and fails if it cannot."`
- 源码消费路径：`tools/settings.ts:1155-1179`、`tools/read.ts:2224-2228`、`utils/image-question.ts:84-96,235-238`（`declaredOnly` 类别对录音/视频转写仅尝试当前活跃模型，否则只回退到 `modelRoles` 或 `retry.fallbackChains` 中显式设置的 `vision` 或 `default` 角色）。

### 3c. 指纹变化：`images.questionTimeoutMs`

- `19.8.14` 指纹 `2f3028592ec8d59b` → `19.8.15` 指纹 `98291f22e6cba817`；`type: "number"`, `default: 300000`, `tuiEditable: true`, 本机 `status: "default-explicit"`, `configured: true`, `effective: 300000`。
- 新英文描述：`"Per-request timeout for the model call behind read's ?q= image questions and :transcript, in milliseconds. A stalled provider fails fast with a timeout error instead of blocking until manual abort. Set to 0 to disable the timeout."`
- 源码消费路径：`tools/settings.ts:1135-1153`、`config/settings.ts:3502-3505`（旧键 `inspect_image` 迁移）、`utils/image-question.ts:251-259`。

### 3d. 复核刷新：`steeringTarget`

- `19.8.15` 源码路径：`modes/settings.ts:1280-1292`（`default: "steer"`）、`modes/default-changes.ts:92-97`（`previous: "aside"`）、`modes/controllers/input-controller.ts:1848-1861,2088-2114`（双击 Enter 竞争 `DIRECT_DOUBLE_ENTER_MS`、排除审批/ask 等待/音频/命令草稿）、`modes/controllers/btw-controller.ts:972-975`。

## 4. 斜杠命令指纹变化与 `/extended-context` / `extendedContext` 双档窗口源码核查

### 4a. `/extended-context` 与 `extendedContext`

- 斜杠命令指纹：`cb14f44380c9cad0` → `0b1fe7d33ba72fa1`；描述由 `"Toggle extended context windows"` 改为 `"Toggle extended context windows for this session"`；子命令维持 `on`、`off`、`status`。
- 设置 `extendedContext` 快照：`type: "boolean"`, `group: "General"`, `label: "Extended Context"`, `default: false`, `tuiEditable: true`, 本机 `status: "unset"`, `effective: false`, `fingerprint: "d91748d042626dc3"`。
- 源码机制（`19.8.15`）：
  - `slash-commands/builtin-modes.ts:700-721`：执行 `cfgExtendedContext.override(settings, enabled)`，注释写明 `// Session-scoped override: a persisted write would resize every running instance's window.`，返回 `Extended context enabled|disabled for this session.`。
  - `config/settings-ui.ts:109-112`：在 `/settings` 修改或重置设置时执行 `setting.set(settings, value); setting.clearOverride(settings);`（注释直指 `/extended-context` 的会话级覆盖），确保设置页改动立即覆盖会话级临时开关。
  - `session/context-settings.ts:107-118`：注册 `cfgExtendedContext`，默认 `false`。
  - `config/model-registry.ts:4846,4892-4945,5002-5105`：
    - `#contextWindowResolution` 与 `#resolveContextWindowPolicies` 为每个模型计算 `standard` 与 `extended` 两档窗口：
      - 若模型带 `contextWindowAuthoritative`，跳过推断策略直接返回原行。
      - `extendedContext` 关闭（`false`）且 `model.longContextWindowUncapped !== true` 时，若存在 `model.cost.longContext?.inputThreshold` 且 `model.contextWindow > threshold`，将运行时 `contextWindow` 压帽到 `threshold`（例如源码注释所举 GPT-5.6 在 272K 以上输入按 2x 计费），让自动压缩在跨入溢价档前触发；同时不使用更高的 `maxContextWindow`。
      - `extendedContext` 开启（`true`）或 `compaction.modelThresholds` 对该模型设定的压缩点越过 `standard` 窗口时，放开到 `extended` 窗口（解除标准价压帽，或切至 `Math.max(standardWindow, maximum)`）。
      - `#applyConfiguredExtendedWindow`：`models.yml` 中若为模型显式设置了 `contextWindow`（`pinned: true`），则不再适用 catalog 策略两档；除非同时配置了 `maxContextWindow`。本机 `omp/agent/models.yml` 中 `copilot-api` / `copilot-api-chat` 下的自定义模型均显式写死了 `contextWindow` 且未设 `maxContextWindow`。
      - `fitContextWindow(model, scope)` 让不同设置作用域（如带独立压缩阈值的子代理）按自身 `scope` 选择对应档位，不串用其他作用域的 opt-in。
  - `session/agent-session.ts:4077-4082,17000-17005`：监听 `extendedContext` 或 `compaction.modelThresholds` 变更后重建模型目录并重绑活跃模型，上下文百分比与压缩阈值即时刷新；同模型重绑跳过 provider-session 重置。

### 4b. `/reload`（别名 `/refresh`）

- 斜杠命令指纹：`5dc19a3bf77a9c0a` → `fe6fbf431370a980`（`slash-commands/builtin-lifecycle.ts:652-674`）。
- 描述由 `"Reload everything that reaches the context (prompt files, rules, skills, agents, commands, MCP) and apply it now; breaks the prompt cache once"` 改为 `"Reload extensions and everything that reaches the context (prompt files, rules, skills, agents, commands, MCP) and apply it now; may break the prompt cache once"`。
- `keep` 子命令描述由 `"Reload without breaking the prompt cache; changes apply at the next prompt refresh"` 改为 `"Reload without breaking the prompt cache; tools update now where possible, the rest at the next prompt refresh"`；`tree` 子命令保持 `"Also reload every live subagent below this session"`。

## 5. 本机扩展兼容性扫描与同步验收结果

- 破坏性导出 `grep`（扫描 `omp/` 下 `hasError|ANTHROPIC_OAUTH_GRANT_TTL_MS|splitPathAndSel|splitInternalUrlSel|splitUrlScheme|LINE_RANGE_CHUNK_SOURCE`）：
  - 仅命中 `omp/agent/extensions/agy-sensitive-guard.ts` 与 `omp/agent/extensions/deny-mnemopi-grep.ts` 中仍在 `@oh-my-pi/pi-coding-agent/tools/path-utils` 的 `splitPathAndSelPreferringLiteral` / `splitPathAndSelPreferringLiteralSync`，未命中任何移除或迁移的导出符号。
- 本机配置相关值（`omp/agent/config.yml`）：`compaction.methodOrder: [shake, handoff, soft]`（自定义，不受 `v19.8.13` 默认调序影响）；`images.questionTimeoutMs: 300000`（`default-explicit`）；`extendedContext`、`btw.ternActions`、`images.questionRouting`、`steeringTarget` 均未显式配置（`unset`）。
- `omp-configs` 同步验收：
  - 更新 `.agents/skills/omp-configs/translations.json`（+`btw.ternActions`，更新 `images.questionRouting`、`images.questionTimeoutMs`、`/extended-context`、`/reload`）与 `.agents/skills/omp-configs/behavior-evidence.json`（+4 条 `19.8.15` 证据并刷新 `steeringTarget`）。
  - `bun .agents/skills/omp-configs/scripts/render-html.mjs`：退出码 `0`，写出 `cache/settings.html`（`754403` bytes）。
  - `(cd .agents/skills/omp-configs/tests && bun test ./omp-configs.test.ts)`：`24 pass, 0 fail`，`543 expect() calls`，`666.00ms`。
  - 凭据与脱敏检查：`cache/settings.json` 全部 `9` 项 `credential: true` 均为 `status: "unset"`、`configured: false`，值为 `None`/`null` 或 `'<redacted>'`；对 `cache/settings.html` 执行四类正则扫描（`sk-`、GitHub `gh*` token、`Bearer`、Tailscale CGNAT IP）命中 `0` 条；`.agents/skills/omp-configs` 下 symlink 为 `0` 个。
- 未实测边界：`behavior-evidence.json` 其余 `89` 条旧版本条目未逐一按 `19.8.15` 重审；`v19.8.15` 的音视频直传、`:transcript`、扩展热重载、`/extended-context` 会话隔离与 `--untrusted-project` 未在真实交互会话中端到端实测；`cache/settings.html` 未在浏览器目视抽检。
