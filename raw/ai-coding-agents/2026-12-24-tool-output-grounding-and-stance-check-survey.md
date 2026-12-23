# 工具输出原文验真与规划立场自洽校验跨生态反向核查摘录

> Source: NVlabs/SoL-Pi（https://github.com/nvlabs/sol-pi）、GreyDGL/PentestGPT（https://github.com/GreyDGL/PentestGPT）、chu0119/pojun（https://github.com/chu0119/pojun）、mecha-core 0.1.25（https://docs.rs/mecha-core/latest/src/mecha_core/grounding.rs.html）、1solomonwakhungu/handoff-verify（https://github.com/1solomonwakhungu/handoff-verify 与 https://handoff-verify.harlo.dev/）、Kiro Blog 与 Issue #12891（https://kiro.dev/blog/validation-agent/ 与 https://github.com/kirodotdev/Kiro/issues/12891）、angel291592/Intent-Router（https://github.com/angel291592/Intent-Router）
> Collected: 2026-12-24
> Published: 2026-12-20

## 一、工具返回原文验真机制（反向核查证据）

### 1. NVlabs `SoL-Pi`：`Evidence-Preserving Reducer`（MIT）

- 文件路径：`src/sol-pi/extensions/evidence-preserving-reducer/index.ts` 与 `receipt.ts`。
- 机制原文（`index.ts:10-14`）：对长诊断命令输出先归档原文，再交给配置的 reducer 模型生成 JSON 回执，「accepts the resulting receipt only when every quoted line is found byte for byte in the archive. A receipt that cannot be checked is discarded and the original output reaches the frontier agent untouched.」
- 代码级校验（`receipt.ts:82-120`）：`validateReceipt` 校验 JSON 结构、`schema === REDUCER_RECEIPT_SCHEMA`、`parsed.source_sha256 === archive.hash`、`parsed.status === expectedStatus`（匹配 `isError`），并在遍历 `evidence` 数组时强制校验每条 `quote` 长度在 1 到 `MAX_QUOTE_CHARS` 之间且 `!body.includes(quote)` 为假，同时用 `lineNumberOf` 定位行号与计算 `quoteSha256`。

### 2. `GreyDGL/PentestGPT` 及其 Go 衍生实现 `ToolOutputLedger`（MIT）

- 原仓路径：`pentestgpt_agent/src/pentestgpt_agent/agents.py:79-85` 与 `execution.py:66-140`。
- 机制要求（`agents.py:79-84`）：「For evidence_excerpt, copy one verbatim contiguous substring from exactly one successful command or tool output. Do not add labels, prefixes, summaries, or combine outputs. ... For done, evidence_excerpt is required」。
- 代码级校验（`execution.py:66-140`）：`ExecutionDelta` 携带 `evidence_excerpt`，由 `_exact_receipt_slice`（精确或 `\r\n` 归一化子串查找）、`_ordered_exact_line_span`（跨多行有序精确行窗口，上限 `4_000` 字符）及 `_unique_line_envelope` 对照运行时 `EpisodeTrace` 校验，未命中抛出 `ExecutionValidationError`。
- 衍生 Go 实现（`chu0119/pojun` `v0.4.131` `agent/tool_outputs.go`）：明确注释「来源：PentestGPT 新版 agent 的 evidence_excerpt 机制（MIT，机制自研重写）」，构建 `ToolOutputLedger`（上限 200 条 / 4MB、单条 16KB），去除 ANSI 转义并压缩空白后，`VerifyEvidence` 逐行核对证据是否为工具输出的子串，并跳过 `< 20` 字符的短行防通用行误命中，支持 `off` / `warn` / `block` 三档拦截。

### 3. `mecha-core` 0.1.25：`grounding.rs`

- 来源：`https://docs.rs/mecha-core/latest/src/mecha_core/grounding.rs.html`。
- 模块文档（第 40–45 行与第 256 行）：明确界定「A citation is not entailment」「Containment is an anti-fabrication check」，并说明 `calls()` 过滤掉错误调用与被压缩置换的 `[stale:` 标记（stale 结果不作证据）。
- 校验函数 `admit()`（第 273–299 行）：校验 `Claim { statement, id, quote }` 中 cited `id` 存在于 `packet` 中，剥离首尾引号后的 `quote` 长度必须达到 `min_quote_chars`（拒绝 `min_quote_chars == 0` 或过短引述，返回 `Refusal::QuoteTooShort`），且必须满足 `referent.text().contains(quote)`（否则返回 `Refusal::QuoteNotInReferent`）；另提供 `carries_over()` 与 `holds()` 做整词连续窗口检查，避免把普通正文当来源复制。

### 4. `1solomonwakhungu/handoff-verify` v0.1.1（MIT）

- 来源：`https://github.com/1solomonwakhungu/handoff-verify` 与 `https://handoff-verify.harlo.dev/`（截至 2026-12-20 为 0 stars / 0 forks，Python ≥ 3.11 零三方依赖）。
- 机制：作为 Claude Code `Stop` / `SubagentStop` hook 或本地 CLI 零 LLM 运行，解析 Claude Code 与 Codex CLI 的 JSONL transcript，执行三类 12 个错误/警告码校验：
  - 文件指针与读取窗口：`UNREAD_FILE`、`LINE_OUT_OF_READ_WINDOW`、`STALE_FILE_READ`、`FILE_NOT_FOUND`、`LINE_OUT_OF_BOUNDS`。
  - 原文代码与输出引用：`QUOTE_NOT_FOUND`、`QUOTE_MISMATCH`。
  - 缺失与范围回执：`NO_SEARCH_EVIDENCE`、`TRUNCATED_SEARCH_OUTPUT`、`NARROW_SEARCH_SCOPE`、`UNREAD_PAGINATION_CURSOR`、`EXCLUDED_SEARCH_DIRS`。
- 公开边界：README 第 29 行注明「Verifies transcript grounding only — does not judge code correctness, architecture, or security, and does not run unit tests」。

## 二、规划立场与依据矛盾校验（反向核查证据）

### 1. Kiro（Validation Agent 与 Issue `#12891`）

- 交付验收（`https://kiro.dev/blog/validation-agent/`，2026-12-17）：推出基于 Functional Task Alignment（FTA）的 Validation Agent，独立上下文将用户需求拆成逐条 claims，通过确定性命令/搜索/测试或 LLM 判断逐项取证验收，失败允许一轮修复。
- 规划矛盾缺口（`https://github.com/kirodotdev/Kiro/issues/12891`，2026-12-20 创建，2026-12-21 维护者标为 feature request）：用户反馈「Kiro regularly writes requirements and acceptance criteria that contradict each other, or that contradict a later bugfix or design. Nothing detects this until a task fails or execution stops for clarification.」，请求新增变更时自动检查 `requirements.md`、`bugfix.md` 与 `design.md` 矛盾的门禁。

### 2. `dsh-myintent`（`angel291592/Intent-Router`）

- 来源：`https://raw.githubusercontent.com/angel291592/Intent-Router/main/README.md`（v3.0.0 DeepSeek Harness 插件 + Skill）。
- 机制：包含 `PROBE`（先读仓库代码、git 历史、ADR 等核实前提，不询问已可查明事项）、识别矛盾指令与被仓库证伪的前提、发射带证据指针的 `.intent/*.intent.yaml` 工件（Skill 通道），以及 DSH 侧边栏展示用户要求/AI 理解/未确认猜测与人工改写；明确声明不自动拦截动作、不代跑测试，核心依赖模型流程执行与人工侧边栏确认，未实现针对单次规划 JSON 中「立场与自报事实/异议」字段互相冲突的代码归约函数。

### 3. 全 GitHub 代码与主流提示词对照检索结果（2026-12-24）

- 经 `grep.app` 搜索 `"stance" "objections" "assumptions"` 返回 `No results found for your query.`，搜索 `parseJudgment` 仅命中不相关的 `garrytan/gbrain` 内容修复解析。
- 经网页检索 Claude Code、Codex CLI、Cursor Plan Mode 及 `anti-sycophancy`、`doubt-driven-development`、`validate-plan`、`contrarian` 等 Skill，主流做法为只读探索 + 自然语言计划展示或提示词约束模型自我质疑，未见在规划 JSON 产出后由宿主代码强行把缺少事实支撑的 `support` 或缺少异议的 `challenge` 降级为 `uncertain` 的等价代码门禁。
