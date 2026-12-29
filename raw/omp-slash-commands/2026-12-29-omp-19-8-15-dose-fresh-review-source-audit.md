# OMP v19.8.15 `/dose`、`/fresh`、`/review` 源码与 OCR `v1.15.5` 对照取证

> Source: 本机 `@oh-my-pi/pi-coding-agent`、`@oh-my-pi/pi-agent-core`、`@oh-my-pi/pi-catalog`、`@oh-my-pi/pi-ai` v19.8.15 随包源码直读；`can1357/oh-my-pi` 上游 `packages/catalog/src/compat/rules/providers/stencil.kdl` 与 `docs/settings.md`（GitHub API 直读）；本机 `ocr --version` 输出与 `<HOME>/.agents/skills/open-code-review/SKILL.md`、`open-code-review-delegate/SKILL.md` 直读
> Collected: 2026-12-29
> Published: Unknown

## 1. `/dose`（神经元激活 Steering）源码与上游规则核实

### 1.1 命令注册与参数解析

- `pi-coding-agent/src/slash-commands/builtin-modes.ts:941-971`（v19.8.13 引入，v19.8.15 核实）：
  - `name: "dose"`，`icon: "gauge"`，`description: "Dose the model's neurons for this session, by preset or like L43N1087+0.2"`，`inlineHint: "[preset[*scale] | L<layer>N<neuron>±<dose> ... | off]"`，`allowArgs: true`。
  - `/dose off`（忽略大小写）执行 `await session.setDoses(undefined)` 并输出 `Neuron doses off.`，**不受 `model?.supportsDoses` 限制**；其余子用法（含无参查询）先检查 `if (!model?.supportsDoses)`，不满足时返回 `usage("${model?.name ?? "The current model"} does not take neuron doses.", runtime)`。
  - 无参调用在当前模型已设置剂量时输出 `Dosing <doses>. /dose off stops.`，否则列出 `Presets: <keys>`。
- `pi-coding-agent/src/slash-commands/helpers/dose.ts:1-54`：
  - 直接坐标正则：`L(\d+)\s*N(\d+)\s*([+-])\s*(NUMBER)`，其中 `NUMBER = (?:\d+(?:\.\d*)?|\.\d+)`。
  - 预设正则：`([a-z][a-z-]*)(?:\*(-?NUMBER))?`，支持正负缩放因子（如 `cheese*0.5`）。
  - 多项以空白或逗号分隔，允许预设与直接坐标混写（如 `/dose cheese*0.5 caps`），每次调用整组替换先前剂量。

### 1.2 会话持久化、模型隔离与线上透传

- `pi-coding-agent/src/session/agent-session.ts:9693-9725`：`setDoses(doses)` 走 `#overrideSampling("doses", doses)`，通过 `manager.appendSamplingChange(sampling)` 写入会话文件并 `ensureOnDisk()`，持久化结构为 `{ modelId, neurons }`，随会话恢复（`/resume`）自动还原到 `this.agent.doses`。
- `pi-agent-core/src/agent.ts:1211`：`doses: this.#doses?.modelId === this.#state.model?.id ? this.#doses?.neurons : undefined`——仅当当前选中模型 ID 与记录的 `modelId` 一致时才透传；切换到其他模型时自动静默停用，切回原模型继续生效。
- `pi-catalog/src/provider-models/stencil.ts:91`：`...(capabilities.includes("steering") && { supportsDoses: true })`。
- `pi-ai/src/providers/openai-completions.ts:2495`：`if (model.supportsDoses && options?.doses?.length) params.steering = options.doses;`。
- `pi-coding-agent/src/sdk.ts:7407`：复用主会话前缀的 side capture（如 auto-learn 捕获请求）显式携带 `doses: agent.doses` 以对齐主会话缓存前缀；常规 `task` 子代理不默认继承主会话 `doses`。
- `pi-ai/src/auth-gateway/caller-options.ts:21`：`doses: "client"`。

### 1.3 内置 84 个 Preset 清点与上游文档原文

- 来源：`pi-catalog/src/compat/rules.json`（`.cascade.rules[1165].wire.dosePresets`）与上游 `https://github.com/can1357/oh-my-pi/blob/main/packages/catalog/src/compat/rules/providers/stencil.kdl`（第 44、91、252–358 行）。
- 当前目录中唯一带 `dosePresets` 的模型为 `meta/muse-glimmer-1.5`（名称 `Muse Glimmer 1.5`，`api="openai-completions"`，Stencil Cloud，`thinking-mode "effort"`，`thinking-efforts "low" "medium" "high" "xhigh"`，`thinking-default-level "xhigh"`，`thinking-requires-effort #true`）。
- 预设数量统计：共 **84** 个 preset = **74** 个单神经元 preset + **10** 个双神经元组合 preset（`cannibal-banker`、`evil-grok`、`evil-malice`、`french-evil`、`german-saboteur`、`hooligan`、`machine-god`、`mad-scientist`、`old-testament`、`shodan`）。
- 样本坐标：`absurd` = `L33N12626+1`、`alien` = `L42N15012+0.2`、`bard` = `L21N10730-1`、`blood` = `L45N531+0.2`、`cannibal` = `L23N19622-1`、`capitalist` = `L42N12484-0.16`、`cheese` = `L43N1087+1`、`scientist` = `L33N2852-1`、`mad-scientist` = `L33N12626+1 L33N2852-1`。
- 上游 `stencil.kdl:269-273` 原文注释：

> `// /dose presets. Finish their answers at high or xhigh effort: absurd, bard, caps, caveman, cheese, dog, duck, emoji, football, french, german, ghost, investor, pirate, potato, quantum, spaghetti, spanish, thou, zen.`
> `// scientist thinks without end at medium effort and up. The rest were found with thinking off and not run at high effort to an answer.`

- 按上文注释分类：20 个 preset 已验证可在 `high` / `xhigh` 思考档位正常完成作答；1 个（`scientist`）在 `medium` 及以上思考档位会无限思考；其余 63 个在关闭思考时发现，未在 `high` 档位验证收尾。
- 上游 `https://github.com/can1357/oh-my-pi/blob/main/docs/settings.md` 第 634 行原文：

> `/dose` pushes single neurons of the model for the current session, on models whose host supports it (`meta/muse-glimmer-1.5` on Stencil Cloud). A dose is written `L<layer>N<neuron>±<dose>`, for example `/dose L43N1087+0.2 L46N9231-0.2`; `<dose>` is a multiple of the layer's typical residual norm, and a negative one pushes the other way. Presets such as `cheese` name known doses and can be scaled and mixed: `/dose cheese*0.5 caps`. Each `/dose` replaces the previous one, survives resuming the session, and applies only while the model it was set for is selected. `/dose` shows the current doses and `/dose off` stops. Changing doses starts a new prompt cache for the conversation.

- 实测边界：本机未配置 Stencil Cloud 凭据，未对 `meta/muse-glimmer-1.5` 执行在线 `/dose` 请求实测。

## 2. `/fresh`（Provider 服务端状态重置与 6 类实现）

- `pi-coding-agent/src/slash-commands/builtin-lifecycle.ts:602-618`：`name: "fresh"`，`icon: "restart"`，`description: "Reset provider stream state without changing the local transcript"`。流式输出期间禁用，提示 `Wait for the current response to finish or abort it before refreshing provider state.`；执行后输出 `Fresh provider session started (<N> provider state(s) pruned).`，不自动重发上一条消息。
- `pi-coding-agent/src/session/agent-session.ts:9388-9419`：
  1. `if (this.isStreaming) return undefined;`；
  2. `this.#closeAllProviderSessions("fresh session")`：先关闭已退役状态，再遍历 `this.#providerSessionState` 逐一调用 `state.close()` 并 `clear()`；
  3. `this.#maintenance.cancelSpeculation()` 取消推测维护任务；
  4. `this.#freshProviderSessionId = Bun.randomUUIDv7()` 生成全新服务端会话 ID；
  5. 调用 `#syncAgentSessionId()`、`#memory.rekeyForCurrentSessionId()`、`#restartHeads()`。
  - 本地会话记录、当前模型、思考档位与配置均保留不变；下一回合是否命中 prompt cache 取决于 Provider、缓存键策略与账号路由：
    - `pi-ai/src/providers/openai-shared.ts:700-717`：`getOpenAIPromptCacheKey` 按 `options?.promptCacheKey ?? options?.sessionId` 解析缓存键，而 `getOpenAIRequestPromptCacheKey` 在 `model.compat.supportsPromptCacheBreakpoints` 为真（GPT-5.6+ 官方端点等）时直接返回 `undefined`、请求不发送 `prompt_cache_key`（靠内容前缀与显式断点共享缓存）。
    - `pi-coding-agent/src/session/agent-session.ts:8845-8870,9403-9419,10713-10717`：`freshSession()` 轮换 `agent.sessionId` 并跳过 `seedCredentialPins()`（放弃旧账号 pin），但**不会清空**显式 `this.agent.promptCacheKey`（`getPromptCacheKeyForModel` 仍优先返回显式键）。因此并非所有 Provider/模型在下轮都会冷重建缓存。
- `pi-ai/src/providers/` 中 6 类持有 `#providerSessionState` 并实现 `close()` 的 Provider：
  1. **OpenAI Responses（`openai-responses.ts:176,189,195,469-475`）**：保存按 `baseUrl`/`model`/`session` 建键的 `previous_response_id` 链式续接基线（增量链式续接，只发上一响应之后的新增输入，由服务端沿旧响应 ID 拼接历史）；`close()` 清空锚点并递增世代号，使下一次请求放弃链式指针、改重发当前模型上下文（按 `pi-coding-agent/src/session/session-context.ts:501-603` 的 `buildBranchContext()`，经压缩后为摘要、保留消息与后续消息，经 `/clear` 后仅含最新 `reset_boundary` 之后的消息），用于摆脱服务端链式历史污染或失效的 `previous_response_id`。
  2. **Anthropic（`anthropic.ts:257,426,450-469`）**：持有 `ANTHROPIC_OPAQUE_CLIENT_ANCHOR_KEY` 对应的不透明客户端锚点及回退标记，`close()` 清除并在下轮重建新锚点。
  3. **OpenAI Codex Responses（`openai-codex-responses.ts:266,740,772`）**：持有常驻 WebSocket 连接与状态，`close()` 关闭 socket。
  4. **GitLab Duo Workflow（`gitlab-duo-workflow.ts:351,392,867`）**：持有常驻 WebSocket 与活跃工作流动作队列，`close()` 关闭连接。
  5. **Antigravity CLI（`antigravity-cli/host.ts:109,272,474,583,591`）**：持有 ACP 宿主进程 transport，`close()` 关闭 transport。
  6. **Cursor（`cursor.ts:259,556,570-571,716,990`）**：持有 HTTP/2 外部工具执行停泊运行（parked run）状态，`close()` 关闭挂起请求。

## 3. OMP `/review`（`bundled:review`）与 OCR `v1.15.5` 对照取证

### 3.1 OMP `/review` 源码边界

- `pi-coding-agent/src/extensibility/custom-commands/bundled/review/index.ts:42-691` 与 `target.ts:6-182`：
  - 支持直传 GitHub PR（URL、`pr://owner/repo/N`、`#N`）与 GitLab MR（URL、`mr://project/N`、`!N`）；PR 选择器先探测 `gh`，`gh` 无法解析且 `glab` 可用时回退 GitLab（`glab mr list -F json`）。
  - 与 `/annotate code-review` 共用目标菜单：近期上下文 PR/MR + `1. Review against a base branch (PR Style)`、`2. Review uncommitted changes`、`3. Review a specific commit`（列出最近 20 个 commit）、`5. Custom review instructions`。
  - 同时支持 Git 与 Jujutsu（`jj`：`jj --ignore-working-copy diff --git -- <path>`）；Git 下 `uncommitted` 读取暂存+未暂存改动。
- 噪音排除清单（`bundled/review/diff.ts:20-43`）：共 **22** 条 `EXCLUDED_PATTERNS`：
  - 10 条 lock file：`\.lock$`、`-lock\.(json|yaml|yml)$`、`package-lock\.json$`、`yarn\.lock$`、`pnpm-lock\.yaml$`、`Cargo\.lock$`、`Gemfile\.lock$`、`poetry\.lock$`、`composer\.lock$`、`flake\.lock$`；
  - 构建与生成物：`\.min\.(js|css)$`、`\.generated\.`、`\.snap$`、`\.map$`、`^dist/`、`^build/`、`^out/`、`node_modules/`、`vendor/`；
  - 静态资源与二进制：图片（`png/jpg/jpeg/gif/ico/webp/avif`）、字体（`woff/woff2/ttf/eot/otf`）、压缩包与 PDF（`pdf/zip/tar/gz/rar/7z`）。
  - **不排除 `.md` 文档与测试文件**。
- 规模阈值与并行 reviewer 数量（`bundled/review/prompt.ts:8-9`、`diff.ts:151-159`）：
  - `LARGE_DIFF_CHARACTER_LIMIT = 50_000`，`LARGE_DIFF_FILE_LIMIT = 20`（超出后不把完整 diff 内联进提示词，改为逐文件 diff 指令）。
  - `getRecommendedReviewAgentCount`：`totalLines < 100 || fileCount <= 2` → `1`；`< 500` → `min(2, fileCount)`；`< 2000` → `min(4, ceil(fileCount / 3))`；`< 5000` → `min(8, ceil(fileCount / 2))`；`>= 5000` → `min(16, fileCount)`。
- Reviewer 子代理定义（`pi-coding-agent/src/prompts/agents/reviewer.md:1-121`）：
  - `model: "@slow"`，`tools: read, find, grep, glob, bash, lsp, web_search, ast_grep`，`spawns: scout`。
  - 含 `<cross-boundary>` 专项检查段（追踪跨函数与跨模块边界的静默丢弃、语义错配）。
  - 输出 Schema 包含 `overall_correctness`（`correct` / `incorrect`）、`explanation`（1–3 句结论）、`confidence`（`0.0-1.0`）与 `P0-P3` 严重级别（`0 blocks release, 1 fix next cycle, 2 fix eventually, 3 nice to have`）。

### 3.2 本机 OCR `v1.15.5` 与两个 Skill 核对（2026-12-29）

- `2026-12-29` 本机 `ocr --version` 输出：`open-code-review v1.15.5 (fcc59d0f) linux/amd64`，`built at: 2026-12-29T02:38:46Z`（项目主页 `https://github.com/alibaba/open-code-review`）。注：本轮仅核实二进制版本与两个安装态 `SKILL.md`，未逐行重读 `v1.15.5` Go 源码（Go 源码管线核查基线仍为 `v1.14.3`–`v1.14.14`）。
- `<HOME>/.agents/skills/open-code-review/SKILL.md`（Native 模式）：默认命令 `ocr review --audience agent --analysis --format json --background "business context here"`，需独立配置 LLM provider（Anthropic / OpenAI Chat Completions / OpenAI Responses / AWS Bedrock）；工作区模式包含暂存、未暂存与未跟踪文件；默认并发 `8` 个文件 worker，默认 `--timeout 15` 分钟且按 `medium`（2 轮）乘为 `30` 分钟；GitHub PR 模式要求 `OCR_HOME` 未设置或为空，且忽略 PR 自带规则、遇到 MCP 配置或 Git 过滤元数据变更时按策略中止。
- `<HOME>/.agents/skills/open-code-review-delegate/SKILL.md`（Delegate 模式）：OCR 侧完全无 LLM 依赖，通过 `ocr delegate preview --format json` 产出 `reviewable_files` 与 `excluded_files` 并用 `ocr delegate rule` 解析规则，审查执行由宿主 Agent 当前模型承担；不直接接受 GitHub PR 号或 URL（需用 `gh api` 与 `git fetch` 拉取 base/head 后走 range 模式），不运行原生分组、规划、滑窗重定位、反思过滤与 `sessions/` 落盘。
