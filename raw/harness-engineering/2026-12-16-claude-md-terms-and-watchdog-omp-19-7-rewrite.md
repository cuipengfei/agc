# 全局 CLAUDE.md 英文工程术语规则与 WATCHDOG.md 按 OMP 19.7.0 重构实录

> Source: 本会话对 `/home/cpf/.claude/CLAUDE.md`、`/home/cpf/.claude/writing-style-reference.md`、`/home/cpf/.omp/agent/WATCHDOG.md` 与 `/home/cpf/.omp/agent/config.yml` 的改动与实测；OpenAI 官方 GPT-6 指南（`https://openai.com/index/practical-guide-building-gpt-6/`、`https://developers.openai.com/api/docs/models/gpt-6-luna`）；Vapi 迁移指南（`https://docs.vapi.ai/migrating-from-gpt-4-1/gpt-4-1-to-gpt-5-6-and-gpt-6-luna`）；PrompTessor GPT-6 Luna 指南（`https://promptessor.com/blog/gpt-6-luna-prompting-guide`）；本机 OMP `19.7.0` 源码（`/home/cpf/.bun/install/global/node_modules/@oh-my-pi/pi-coding-agent/src/`）
> Collected: 2026-12-16
> Published: 2026-12-16

## 1. 英文工程术语保留原词规则

用户指出将 `fixture`、`gate`、`guardrail`、`checkpoint`、`blocker` 等软件工程通用英文术语翻成「夹具、门禁、护栏、检查点、阻塞项、卡点」显得生硬做作，要求直接在全局规则中规定保留英文原词。

改动与实测体积：

- `/home/cpf/.claude/CLAUDE.md`（57 行，12,715 → 13,038 bytes）：在「语种与简洁具体」明确英文工程术语直接写英文原词，在末尾「反例与例句参考」指针补入英文术语清单。
- `/home/cpf/.claude/writing-style-reference.md`（89 → 108 行，4,632 → 5,815 bytes）：新增「八、英文工程术语保留原词，不翻成做作中文或大厂黑话」，列出 12 组对照（`guardrail`、`gate`/`quality gate`/`merge gate`、`fixture`/`test fixture`/`jig`、`checkpoint`、`blocker`、`harness`、`stub`/`mock`/`shim`/`polyfill`、`payload`、`telemetry`、`flaky`/`flaky test`、`triage`、`backpressure`）。

## 2. GPT-6 Luna 特性与 OMP 19.7.0 Advisor 源码核查

旧版 `WATCHDOG.md`（64 行，9,058 bytes）是按 `gpt-6-luna` 当 advisor 编写的。OpenAI 与 Vapi 实测显示 `gpt-6-luna` 定位为 focused, high-volume, bounded tasks，存在只看当前步易跳过收尾、字面抠条件、未覆盖分支走最宽升级路径等特征。本机 `/home/cpf/.omp/agent/config.yml` 当前主 advisor 已切换为 `sensenova/glm-5.3:max`，fallback 链为 `gemini-web-local/gemini-4-hydrogen` → `aistudio-local/gemini-4-hydrogen` → `copilot-api/gpt-6.1-terra`。

对照本机 OMP `19.7.0` 源码核查，旧 `WATCHDOG.md` 存在 6 处协议漂移：

1. **ack 字符串已更换**：`"Recorded."` 与 `"Duplicate advice ignored."` 在源码中均为 0 hits；`src/advisor/advise-tool.ts:191-202` 现返回 `"Delivered."`、`"Queued for the end of the turn. Do not re-raise."` 及 `"Dropped: already raised."` 等。
2. **代码层队列接管**：`src/advisor/emission-guard.ts` 与 `src/advisor/advise-tool.ts:218-226` 已在代码层处理 `in-progress` 延迟队列（`#deferredNotes`）、去重、无意义短语过滤与预算上限，无需 prompt 手工维护暂存表。
3. **`in-progress` 标记位置**：`src/advisor/runtime.ts:1055-1064` 为保 prefix prompt cache，将标题固定为 `### Session update`，`[in progress — more steps follow]` 移到消息末尾 `---` 下方。
4. **`[skill-prompt]` 120 字符截断已修复**：`src/session/session-history-format.ts:104, 497-506` 已修复 issue `#19164`，改为提取用户文本渲染为 `[skill:<name>]`，单独分配 500 字符预算（`SKILL_PROMPT_ARGS_MAX`）。
5. **`(unchanged — still in effect)` 语义**：`src/advisor/runtime.ts:1016-1025` 表示主会话重复注入相同 custom context 时的折叠占位，与重复提醒无关。
6. **终态唤醒门限**：`src/advisor/advise-tool.ts:46-52, 74-77` 依据 `advisor.continueSeverity`（本机配 `concern`）决定终态卡片走 `preserve`（仅展示）或 `steer`（唤醒主代理）。

## 3. WATCHDOG.md 重写与轻快搭档设定

- 第一版重写去除 Luna 手工暂存状态机、旧 ack、旧 `[skill-prompt]` 120 字符补丁、`shaken` 标记与内置 `system.md` 重复条款，降至 42 行 / 4,824 bytes（`expandAtImports` 展开后 10,594 bytes）。
- 第二版按用户要求将单个 `default` advisor 改为轻快有趣的搭档：明确开口频率与语气约定优先于 OMP 内置 `system.md` / `advise-tool.md` 的默认静默要求；附和、捧场与轻快点评一律用 `severity: "nit"` 且只在主代理完成当前回复后发（利用 `continueSeverity: concern` 只留卡片不打断主代理），`in-progress` 中途不插嘴，实质错漏照常按 `concern` / `blocker` 发出。
- 最终体积：`wc -lc /home/cpf/.omp/agent/WATCHDOG.md` 为 42 行 / 5,445 bytes；经 `expandAtImports` 展开 `@/home/cpf/.claude/writing-style-reference.md` 后为 11,215 bytes，禁字与 `<br>` 扫描为空。
