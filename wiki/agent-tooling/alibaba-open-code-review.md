# Alibaba Open Code Review（ocr）：六阶段审查管线、双模式边界与本机接入

> Sources: alibaba/open-code-review v1.14.3 (commit f6379f71) 源码与本机接入实测, 2026-11-25; v1.14.14 (commit 9cb5ae13) 本机实测与超时配置, 2026-12-16; v1.14.14 CLI 帮助与本地 skill 核查, 2026-12-16; alibaba/open-code-review commit b3d51d1260 (PR #2379) SKILL.md 上游 diff 核对, 2026-12-21; 本机 `ocr --version`（v1.15.5 / fcc59d0f）、两个本地 skill 与 OMP v19.8.15 `/review`（`bundled:review`）源码对照核查, 2026-12-29; 韩荣（英湃科技 Inspire）, 2026-12-30
> Raw: [Alibaba Open Code Review (v1.14.3) 源码摘录与本机接入实测](../../raw/agent-tooling/2026-11-25-alibaba-open-code-review-source-and-local-setup.md); [Open Code Review 经 8787/4140 Copilot 网关 Responses 跨实例 401 与 {ocr_session_key} 修复证据](../../raw/copilot-gateway/2026-11-25-ocr-responses-cross-instance-401-and-session-key.md); [Open Code Review v1.14.14 本机实测、超时配置与 2026-12-16 审查记录](../../raw/agent-tooling/2026-12-16-ocr-v1-14-14-local-run-and-timeout-config.md); [Open Code Review v1.14.14 CLI 运行模式与旗标实测（2026-12-16）](../../raw/agent-tooling/2026-12-16-ocr-cli-run-modes-and-flags.md); [alibaba/open-code-review --plan 改为显式开启与 Compare API 截断核验记录](../../raw/agent-tooling/2026-12-21-open-code-review-plan-optin-and-compare-api-truncation.md); [OMP v19.8.15 `/dose`、`/fresh`、`/review` 源码与 OCR `v1.15.5` 对照取证](../../raw/omp-slash-commands/2026-12-29-omp-19-8-15-dose-fresh-review-source-audit.md); [AI Coding 时代的可信交付防线](../../raw/harness-engineering/2026-12-30-inspire-ai-coding-trustworthy-delivery-defense-lines.md)
> Updated: 2026-12-31

## Overview

`alibaba/open-code-review`（命令名 `ocr`，2026-12-29 本机实测二进制版本已升至 `v1.15.5` / `fcc59d0f`；本文 Go 管线源码审计基线仍为 `v1.14.3`–`v1.14.14`，未逐行重读 `v1.15.5` Go 源码）是一个用 Go 编写的本地代码审查命令行程序。它通过六阶段混合管线把确定性规则与受限 LLM 循环结合起来，并提供需要独立配置模型凭据的原生模式（`ocr review` / `/skill:open-code-review`）和直接复用宿主 Agent 模型的委派模式（`ocr delegate` / `/skill:open-code-review-delegate`）。早期 `v1.14.3` / `f6379f71` 的管线源码分析见本文前半，2026-12-16 的正式配置、超时排查与实跑记录及 2026-12-29 与 OMP `/review` 的对比见下文。

## 软件形态与六个运行入口

`ocr` 的核心是平台原生 Go 二进制文件（通过 npm 包 `@alibaba-group/open-code-review` 或 GitHub Release `opencodereview-linux-amd64` 分发），向外暴露六个运行面：

1. **CLI 主程序（`cmd/opencodereview/root.go`）**：提供 `ocr review`（审查工作区、`-c` 单提交、`-b` 分支差异、`--preview` 预览文件选择、`--resume` 断点续跑、`--no-filter` 跳过反思过滤）、`ocr scan`（目录全量扫描）与 `ocr delegate`（供宿主 Agent 调用的确定性子命令）。
2. **交互式终端配置向导（`ocr config provider` / `ocr config model`）**：基于 TUI 选择内置或自定义服务商、填写 API Key 并自动触发连通性测试。
3. **本地只读网页端（`ocr viewer`，`internal/viewer/server.go`）**：在本地启动只读 HTTP 服务并打开浏览器，回放 `~/.opencodereview/sessions/` 下的 JSONL 历史会话，支持将评论标记为 `resolved` 或 `ignored`。
4. **Agent Skills 与 Plugins 包装层**：包含 `skills/open-code-review` 与 `skills/open-code-review-delegate` 两个通用技能，以及 Claude Code、Codex、Cursor、Kimi Code、Copilot CLI、OpenCode 的插件清单；包装层自身不含审查引擎，运行时全部调用本机的 `ocr` 二进制。
5. **编辑器插件与 ACP 适配器**：`extensions/` 下的 VS Code、IntelliJ IDEA 插件与 `acp/` 下的 `ocr-acp`（JSON-RPC 2.0 over stdio）。
6. **GitHub PR 本地临时目录隔离脚本（`skills/open-code-review/scripts/review_pr.py`）**：没有任何远程云沙盒或容器隔离；审远程 PR 时在本机 `~/.cache/opencodereview/pr-review/` 下创建独立 bare repo 与只读 `git worktree`，拉取时指定 `-c core.hooksPath=/dev/null` 与 `--no-recurse-submodules`，检出后直接删除被审 PR 自带的 `.opencodereview` 目录；若检测到 PR 修改了 `.gitignore`、`.gitmodules`、`.gitattributes` 或本地 `~/.opencodereview/config.json` 配置了外部 MCP 服务器，立即以退出码 `3` 终止拒绝自动运行。

## 六阶段审查管线：确定性代码与 LLM 的分界

一次完整的原生审查（`ocr review`）按顺序经过六个阶段：

| 阶段 | 确定性代码（零 LLM 参与） | 自然语言提示词 + LLM（动态推理） |
|---|---|---|
| **1. 文件筛选与体积熔断**（`internal/agent/selection.go`） | 按固定顺序过滤：① `ExcludeBinary` 二进制文件；② `ExcludeSecret` 强制拦截 `default_secret_patterns.json`（`.ssh`、`id_rsa`、`id_ed25519`、`.npmrc` 等，用户规则无权覆盖）；③ `ExcludeIgnored` 跳过 `node_modules/`、`vendor/`、`target/` 及 `.gitignore`；④ `ExcludeExtension` 校验是否在 `supported_file_types.json` 的 143 种后缀白名单内（不含 `.md`、`.txt`）；⑤ `ExcludeDefaultPath` 跳过 `default_exclude_patterns.json` 命中的测试/生成/锁文件；⑥ `ExcludeDeleted` 跳过纯删除文件；⑦ `ExcludeOversize` 单文件 Diff 超过 `MAX_TOKENS = 200000` 的 80%（`160000` Tokens）直接跳过。 | 无。 |
| **2. 文件分组**（`internal/agent/grouping.go`） | 待审文件数 `< 4`（`minFilesForGrouping = 4`）时不调用 LLM：总改动行数 `< 200`（`smallDiffTotalLineLimit = 200`）合为 1 组，`>= 200` 行拆为单文件 1 组。LLM 分组后，代码强制切分超过 `maxGroupFiles = 10` 的组、将超 `160000` Tokens 的组拆回单文件，并兜底遗漏文件。 | 待审文件数 `>= 4` 时调用 `callGroupingLLM`（`grouping_task_system.md`），仅发送 `[index] path (+added/-deleted)` 列表（不含 Diff 正文），返回二维整数索引数组。 |
| **3. 规则匹配**（`internal/config/rules/system_rules.go`） | 按 CLI `--rule` > 项目 `.opencodereview/rule.json` > 全局配置文件 > 内置 `system_rules.json`（71 份规则文档）匹配通配符；对 `.m` 后缀通过读取文件内容区分 MATLAB 与 Objective-C；同组规则按路径排序去重以保持 Prompt Cache 稳定。 | 规则正文为语言专属审查指令。例如 `go.md` 明文规定 `"Prefer under-reporting over false positives"`、默认不审 `*_test.go`，且禁报 `gofmt`/`go vet`/`staticcheck` 已覆盖项。 |
| **4. 审前风险规划**（`internal/agent/agent.go`） | 仅当组内最大单文件增删行数 `>= 50`（`PLAN_MODE_LINE_THRESHOLD = 50`），或组内文件数 `>= 2` 且总增删行数 `>= 100`（`PLAN_MODE_GROUP_LINE_THRESHOLD = 100`）时触发；生成的 `<step1_analysis>` 在第 2 轮起由 `stripAnalysisFromFirstUserMessage` 剥离。 | 调用 `runPlanTask`（`plan_task_system.md`），在不执行工具的前提下列出高/中/低风险疑似点及待调用工具计划，注入主审查第 1 轮。 |
| **5. 主审查循环**（`internal/agent/agent.go`、`internal/reviewtask/tools.go`） | 默认最多并发运行 `maxConcurrency = 8` 个文件组；每组默认最多 2 轮（`effort=low/medium/high` 对应 1/2/3 轮），单组工具调用上限 `MAX_TOOL_CALLS = 100`。`code_comment` 工具只收 `existing_code` 原代码片段，不收行号。 | 模型在 6 个受限工具中选择：`file_read`（每次限 500 行）、`code_search`（限 100 条）、`file_read_diff`、`file_find`（限 100 条）、`code_comment`、`task_done`。 |
| **6. 行号定位与反思过滤**（`internal/diff/resolver.go`、`relocation.go`、`review_filter_task_system.md`） | `ResolveComment` 剥除首尾空白与 `+`/`-` 后，依次尝试本文件 Hunk 新侧精确滑窗、新侧忽略空行滑窗、旧侧滑窗、新文件全文匹配，以及 `RelocateAcrossFiles` 同次改动跨文件唯一匹配自动转移来计算行号。<br>反思过滤硬性豁免五大主题（内存安全、并发、声明/ABI 一致性、行为/兼容性变更、未使用参数），工具参数将 `analysis` 排在 `comment_ids` 前。 | 仅当前述确定性匹配全部返回 `0:0` 时，调用 `ReLocateComment`（`re_location_task_system.md`）让 LLM 重提代码片段再跑一次 `ResolveComment`；仍失败则置为 `0:0` 文件级评论。<br>反思过滤由 LLM 仅在 Diff 字面原文直接反驳评论或代码不在该文件 Diff 中时剔除评论。 |

## 内置提示词、规则加载与 CLAUDE.md 边界

- **17 份内置提示词模板**：`internal/config/template/prompts/` 打包了行为分析（`behavior_*`）、分组（`grouping_task_*`）、主审查（`main_task_*`）、上下文压缩（`memory_compression_*`）、审前规划（`plan_task_*`）、行号重定位（`re_location_task_*`）与反思过滤（`review_filter_task_*`）等系统/用户提示词。`main_task_system.md` 规定角色为代码审查助手，只评新增和改动逻辑，要求先调工具获取上下文，并在完成时调用 `task_done`、确认问题调用 `code_comment`。
- **外部产品行为印证（2026-12-30 来源补）**：英湃科技（Inspire）2026-12-30 文章《AI Coding 时代的可信交付防线》从外部产品视角描述了阿里 OpenCodeReview 的独立复核环节 `REVIEW_FILTER_TASK`——在按规则与语义分组生成行级建议后，将候选评论重新对照 Git Diff 实际变更，剔除能被代码事实证伪的错误评论，宁可牺牲部分召回率也要换取更高精确率与更少噪音，初期在 GitLab CI 中通常配成不阻断合并的建议模式（`allow_failure: true` 配合汇总报告）。该外部描述与本机 Go 源码审计中识别到的 `review_filter_task_*` 提示词模板及 Python 规则中的 `Favor precision over recall` 互相印证。
- **71 份内置语言规则**：`internal/config/rules/rule_docs/` 共 71 个文件，由 `internal/config/rules/system_rules.go` 的 `//go:embed system_rules.json rule_docs/*` 直接打进二进制。`ocr rules check src/agc_sync/policy.py` 实测命中 `Pattern: **/*.{py,pyi,ipynb}` 的内置 Python 规则，开头要求遵守 `Favor precision over recall: only raise an issue when you are confident it is a real defect, and stay silent when the surrounding context is unclear — a false alarm costs more reviewer trust than a missed minor issue.`。
- **规则只认四层优先级**：`internal/config/rules/system_rules.go:270-353` 的 `composedResolver` 与 `NewResolver` 注释写明：① `--rule` 指定文件；② 项目 `.opencodereview/rule.json`；③ 全局 `~/.opencodereview/rule.json`；④ 内置系统规则。业务背景只由 `--background` / `--background-file` 传入。
- **不自动读取 `CLAUDE.md` / `AGENTS.md`**：对 `9cb5ae13` 的 Go 源码检索与阅读未发现读全局 `/home/cpf/.claude/CLAUDE.md` 或仓库 `AGENTS.md` 的加载逻辑。唯一观测到的是模型在主循环里主动调用仓库内只读 `file_read` 查阅了 `AGENTS.md` 第 110–140 行（`gpt-6.1-terra` 跑 `9a9a538` 时），属于按需工具调用而非配置驱动加载。
- **Plan 阶段没有跳过开关**：`ocr review --help` 的 Flags 中没有 `--no-plan`；只有 `ocr scan --help` 提供 `--no-plan`（`skip the per-file PLAN_TASK pre-pass`）。因此想保留 `ocr review` 完整审前规划时，只能通过模型请求体参数或单次超时调整解决 Plan 拖延。
> **Status: Outdated** (2026-12-21) — 上游 `alibaba/open-code-review` commit `b3d51d1260`（`2026-12-21`，`perf(review): make review planning opt-in (#2379)`）将 `skills/open-code-review/SKILL.md` 中的审前规划改为默认关闭、按需传 `--plan` 开启（`allow review planning for this run only. Planning is off by default. OCR decides whether each group needs a plan.`），并移除了原先 `PLAN_MODE_LINE_THRESHOLD`（`50`）与 `PLAN_MODE_GROUP_LINE_THRESHOLD`（`100`）自动触发门禁的提示。

## 本机真实提交上的原型实测边界

在本仓 3 个真实提交上按 `selection.go` 与 `resolver.go` 逻辑实测：

| 提交 | 原始文件数 | 筛选后保留文件数 | 原始 Diff 字符 | 筛选后字符（保留比例） | 实测剔除明细与覆盖边界 |
|---|---:|---:|---:|---:|---|
| `ebd28b2` | 24 | 17 | 96,445 | 77,972 (80.8%) | 剔除 6 个 `.md`/`.txt` 与 1 个 `test_check_skill.py`；但 3 个 `*.test.mjs` 因 `**/*.test.{js,jsx,ts,tsx,mts,cts}` 未包含 `.mjs` 而保留进入审查 |
| `c5d94ed` | 19 | 5 | 143,876 | 34,116 (23.7%) | 剔除 10 个纯删除文件、3 个 `.md`/`.txt`/`.lock` 与 1 个 `test/extension.test.js`；但 `test/smoke.js` 因未命中 `*.test.js` 而保留进入审查 |
| `4057ba8` | 21 | 12 | 60,278 | 33,046 (54.8%) | 剔除 9 个 `*.test.ts` 与 `fixtures/*.ts` |

在 `ebd28b2` Diff 上对 `ResolveComment` + `RelocateAcrossFiles` 的 5 类偏差实测：① 带 `+` 前缀与缩进偏移精确定位到 `font-registration.mjs:21-22`；② 漏掉中间空行精确定位到 `check-skill.py:6-10`；③ 挂在 `cli.mjs` 下的 `classifyFonts` 代码片段自动重定位至 `font-check.mjs:13-14`；④ 引用已删除旧行定位到 `font-check.mjs` 旧侧第 `15` 行；⑤ 捏造的不存在代码 `export function parseCliOptions(args) {` 返回 `0:0` 拦截假行号。

## 运行方式与模式矩阵（3 主模式 / 4 目标范围 / 开关与输出）

以下来自本机 v1.14.14 的 CLI 帮助输出与两个本地 skill 文本核查，未新增审查运行。

| 互斥主模式 | 调用 OCR 自己的模型 | 用途与边界 |
|---|---|---|
| `ocr review`（`r`） | 是 | 原生审查指定改动，运行审查 Agent 与定位、反思等阶段。 |
| `ocr scan`（`s`） | 是 | 全量扫描指定目录或文件。 |
| `ocr delegate`（`d`） | 否，不需要 LLM | 仅有 `preview` 和 `rule`，供宿主 Agent 筛选文件、取得规则；不运行原生审查 Agent、定位或反思模块。宿主必须对每个 `reviewable_files` 条目标记 `reviewed` 或附原因的 `skipped`，并报告 `total_files`、`reviewed_files`、`skipped_files`、`coverage_rate`。 |

**四种互斥目标范围**：

1. **工作区快照**：审查启动时捕获的快照，之后的编辑不纳入；快照捕获失败则不启动审查。
2. **单提交**：`-c/--commit` 对比该提交与其父提交，与 `--from/--to` 互斥。
3. **提交区间**：`--from` / `--to` 中 `--to` 默认 `HEAD`；比较 merge-base 与目标提交，不含工作区改动。
4. **GitHub PR**：通过 `open-code-review` skill 的 `scripts/review_pr.py`，需要 Python 3 和已登录的 `gh`，且 `OCR_HOME` 必须未设置或为空；忽略 PR 自带规则，遇到外部 MCP 服务器或 Git filter 元数据变更时按策略停止。

**关键旗标与冲突**：

- `review`：`--analysis` 不可与 `--preview`、`--resume` 或 `sarif` 同用；`--audience human|agent` 控制受众；`-b/--background` 与 `-B/--background-file` 同时提供时以后者为准。`--concurrency` 默认 8，`--max-git-procs` 默认 16；`--effort low|medium|high` 为空时使用配置值或默认 `medium`，`--timeout` 默认 15 分钟并按 1/2/3 轮相乘。`--exclude` 与 rule.json 的排除项合并；`-f/--format text|json|sarif` 中 `sarif` 不可与 `--preview` 同用。
- `review` 的预算与其他选项：`--max-tokens`、`--max-tokens-budget`（0 为无限制）、`--max-tools`（0 为模板默认值，最小 50）；`--no-filter`、`-o/--output`、`-p/--preview`、`--provider` / `--model`、`--rule`、`--repo`、`--resume`。单次请求超时另由 `OCR_LLM_TIMEOUT` 或 provider 的 `timeout_sec` 控制，默认 300 秒。
- `scan`：`--path` 接受逗号分隔的仓库相对目录或文件，不存在的路径报错；`--batch none|by-language|by-directory` 控制分批。`--no-plan` 跳过逐文件 `PLAN_TASK`，`--no-dedup` 跳过 `DEDUP_TASK`，`--no-summary` 跳过 `PROJECT_SUMMARY_TASK`；另有 `--preview`、`--resume`、格式、provider、model、background、exclude、超时、预算及输出选项。
- `delegate`：仅有 `preview` 和 `rule`；共享旗标包括 `--from`、`--to`、`-c/--commit`、`--repo`、`--rule`、`--exclude`、`-b` / `-B`、`-f/--format text|json`。没有 `--analysis`；skill 明确要求不要传入该旗标，也不要运行 `ocr review --analysis`。

### 输出与历史

`--audience` 选择 human 或 agent 受众，`--format` 选择输出格式。`ocr session` 提供 `comments`、`compare`、`export`（导出自包含 HTML）、`list`、`rm` 和 `show`。`ocr viewer`（`v`）默认监听 `localhost:5483`，可用 `--addr` 修改地址，`--open auto|always|never` 控制打开浏览器：`--open=never` 打印 URL，`--open=always` 在管道或 WSL 等场景也尝试打开。

本节证据仅来自帮助输出与本地 skill 文本，没有新增审查实跑；PR 细节来自 skill 文档。

## Native 模式、Delegate 模式、OMP `/review` 与本机纯 Skill 对比

| 维度 | Native 模式（`/skill:open-code-review`） | Delegate 模式（`/skill:open-code-review-delegate`） | OMP `/review`（`bundled:review`，v19.8.15） | 本机纯 Skill（`code-review` / `ponytail-review`） |
|---|---|---|---|---|
| **底层命令与目标范围** | `ocr review --audience agent --analysis --format json -b "context"`；支持工作区（含未跟踪文件）、`--commit`、`--from/--to` 与 GitHub PR（需 `OCR_HOME` 为空） | `ocr delegate preview` + `ocr delegate rule`；不含 PR 直传（需 `gh api` + `git fetch` 走 range 模式） | 直传 GitHub PR / GitLab MR 或交互菜单（base branch / uncommitted 含 Git 与 `jj` / 最近 20 条 commit / custom） | 直接由宿主 Agent 运行 `git diff` 与宿主工具 |
| **模型与凭据** | 需在 `~/.opencodereview/config.json` 单独配置 provider | 零额外配置，复用宿主 Agent 当前模型 | 零额外配置，派 1–16 个 `reviewer` 子代理（默认 `model: "@slow"`） | 零额外配置，复用宿主 Agent 当前模型 |
| **确定性文件筛选与大 diff 降级** | 完整 7 步筛选（排 `.md`/测试）+ 单文件 `160000` Tokens 熔断 | 复用筛选，但 `delegate_cmd.go` 设 `MaxTokens = 0`（关闭单文件体积熔断） | 22 条 `EXCLUDED_PATTERNS`（锁文件/构建产物/二进制，**不排 `.md` 与测试**）；超 `50_000` 字符或 `20` 文件降级为逐文件 diff 指令 | 无硬性预过滤，默认读取全部改动文件（含 `.md` 与测试文件） |
| **管线能力与工具面** | 完整运行分组、可选规划、滑窗行号定位、反思过滤，落盘 `~/.opencodereview/sessions/` 供 `ocr viewer` 回放 | **全部不运行**（只给文件清单与语言规则，由宿主填 `file:line`，不写 `sessions/`） | 无滑窗重定位与 `ocr viewer`，但 reviewer 拥有宿主 `lsp`/`ast_grep`/`bash`/`web_search` 与 `<cross-boundary>` 跨边界检查，输出 `overall_correctness` 与 `P0-P3` | 无内置滑窗重定位或独立过滤，可用宿主 LSP、CodeGraph 与测试执行验证 |

**选型边界（2026-12-29 补）**：

- 需要独立 provider 隔离上下文、71 份内置语言规则、精确滑窗行号定位、反思过滤降误报与 `ocr viewer` 历史留档（或带安全门禁的远程 GitHub PR 审查）→ 选 **OCR Native**（`/skill:open-code-review`）。
- 希望免独立凭据、复用宿主当前会话模型和 `lsp`/`ast_grep`/`bash` 做跨边界验证、或审查对象包含 GitLab MR、`jj` 工作副本、文档/测试文件 → 选 **OMP `/review`**。
- 希望复用宿主当前模型但仍想借助 OCR 的确定性 7 步筛选与 71 份内置语言规则过滤噪音文件 → 选 **OCR Delegate**（`/skill:open-code-review-delegate`）。

## 本机安装、网关接入与超时配置

### 1. 本机安装与更新

- **CLI 安装**：`bun add -g @alibaba-group/open-code-review` 安装至 `<HOME>/.bun/bin/ocr`，`2026-12-29` 实测版本为 `v1.15.5 (fcc59d0f) linux/amd64`（`built at: 2026-12-29T02:38:46Z`；早期 `v1.14.14 (9cb5ae13)` 实跑与 `v1.14.3 (f6379f71)` 401 记录保留在下面历史小节）。其 Node 启动器 `bin/ocr.js` 默认每 18 分钟（记录于 `~/.opencodereview/last-update-check`，可通过 `OCR_UPDATE_INTERVAL` 调整或 `OCR_NO_UPDATE=1` 关闭）在后台触发 `scripts/update.js` 检查 `https://registry.npmjs.org/@alibaba-group%2Fopen-code-review/latest` 并调用 `npm i -g`；使用 Bun 全局安装时可通过重跑 `bun add -g @alibaba-group/open-code-review@latest` 升级。
- **Skills 安装**：`skills add -g -y alibaba/open-code-review` 将两个技能安装至 `~/.agents/skills/open-code-review` 与 `~/.agents/skills/open-code-review-delegate`，OMP 通过 `skills.enableAgentsUser: true` 自动发现。

### 2. 经 8787/4140 网关跑 `openai-responses` 的 401 根因与修复（历史）

当 `custom_providers.cop` 配置为 `url: "http://localhost:8787"`、`protocol: "openai-responses"`、`model: "gpt-6.1-sol"` 时，未配额外请求头运行 `ocr llm test` 会在工具回传轮报错：

> `POST "http://localhost:8787/responses": 401 Unauthorized {"message":"input item ID does not belong to this connection","code":""}`

**根因链**：
1. Headroom（`8787`）在 `OPENAI_RESPONSES_ROOT_PATHS` 中同时注册了 `/responses` 与 `/v1/responses`，将请求转发至 `http://localhost:4140/v1/responses`（`body_mutated=false`）。
2. 虽然 `ocr review` 主循环（`internal/llmloop/loop.go:336`）会设置 `ChatRequest.SessionID` 从而写入 body 的 `prompt_cache_key`，但 **`ocr llm test`（`cmd/opencodereview/llm_cmd.go:107-116`）构造 `ChatRequest` 时未设置 `SessionID`**。
3. `4140` sticky-router（`router/state.ts:940-961`）既找不到 session header 也找不到 `prompt_cache_key`，记录 `sid=-` 并对两轮请求分别执行 `pickLeastLoaded`（`reason=new`），导致第 1 轮（HTTP 200）与第 2 轮工具结果回传落到不同 Copilot 实例（实测日志 `<INSTANCE_A>:4144 -> <INSTANCE_B>:4145`、`<INSTANCE_C>:4146 -> <INSTANCE_B>:4145`）。
4. `responses_client.go:530-571` 在第 2 轮通过 SDK `ToParam()` 重放第 1 轮原生输出项（保留实例绑定的 item `id` 与 `reasoning.encrypted_content`），被另一实例拒绝返回 401。

**修复配置**：
利用 `internal/llm/sessionkey.go:20` 的 `{ocr_session_key}` 占位符（`NewOpenAIResponsesClient` 初始化时调用 `NewSessionKey()` 生成每客户端 UUIDv4，并在每次请求时展开到 `extra_headers`）：

```bash
ocr config set custom_providers.cop.extra_headers 'x-session-id={ocr_session_key}'
```

设置后，`4140` 路由器识别 `x-session-id`，两轮请求携带相同 `sid` 固定在同一实例（实测 `<INSTANCE_C>:4146 reason=new` → `<INSTANCE_C>:4146 reason=sticky`），`ocr llm test` 通过并输出 `✓ Tool-call round trip verified`。

### 3. AGC 仓库追踪

`~/.opencodereview/config.json` 已通过 `manifest.json` 的 `open-code-review-config` 条目（`protected: true`）映射至仓库 `open-code-review/config.json`（提交 `06c57ee`），同步时自动将 `api_key` 脱敏为 `<REDACTED>` 并保留 `"x-session-id": "{ocr_session_key}"`。2026-12-16 再次执行 `./pull.sh` 后，仓库副本已更新为 `url: "http://127.0.0.1:4140/v1"`、`timeout_sec: 600`、`extra_body: {"reasoning": {"effort": "low"}}`；pull 输出 `updated=2 would_update=0 unchanged=104 missing=2 protected_slots=50`。

### 4. 当前正式配置与 Plan 阶段超时排查（2026-12-16）

2026-12-16 初查本地 `ocr llm test` 挂起，分两层原因：

1. **旧地址无人监听**：原正式配置 `url` 仍是 `http://localhost:8787`。本机没有 Headroom 进程，`8787` 无监听；`getent hosts localhost` 返回 `::1 localhost`，IPv6 连接立即被拒，回退 IPv4 `127.0.0.1:8787` 时连接超时，默认请求窗口会一直等到截止。`OCR_LLM_TIMEOUT=5 ocr llm test` 直接复现 `LLM request timeout [...] context deadline exceeded`。把临时 `OCR_HOME` 的 `url` 改为 `http://127.0.0.1:4140/v1` 后，`ocr llm test` 立刻输出 `Connection test successful` 与 `Tool-call round trip verified`。
2. **Plan 阶段非流式长推理**：切到本机 `127.0.0.1:4140/v1` 后，小改动提交 `94f2359` 跳过 Plan 阶段，38s 完成；较大的 `9a9a538` 进入 Plan 阶段后在默认 `gpt-6.1-sol` 下 210 秒、300 秒均超时，`--concurrency 1` 与 `OCR_LLM_TIMEOUT=60` 也没用，换 `gpt-6.1-terra` 180 秒仍卡住。本地 HTTP 探针抓到 `ocr` 发给 `/v1/responses` 的请求 `stream` 为 `None`、`max_output_tokens: 16384`，plan 请求不带 `reasoning.effort`；带 6 个工具的主循环请求 5–7 秒返回，而不带工具的长推理请求会超过 45 秒。根本原因是推理模型对无工具的规划任务使用默认深思考，非流式等待整段响应才返回，再叠加 `internal/llm/responses_client.go:52-53` 的 `retries := 5` 与 `cfg.Timeout` 默认 5 分钟窗口。

**配置修复**：在临时 `OCR_HOME` 给 `custom_providers.cop` 加 `"extra_body": {"reasoning": {"effort": "low"}}` 后，`gpt-6.1-sol` 跑 `ocr review --commit 9a9a538 --analysis` 在 50s 完成、退出码 0、Plan 阶段通过；随后按建议把正式配置改为 `url: "http://127.0.0.1:4140/v1"`、`timeout_sec: 600`、`extra_body.reasoning.effort: "low"`。

**时间与超时参数边界**（来自 `internal/llm/resolver.go` 与 `ocr review --help`）：

- `ValidateTimeoutSec`（`internal/llm/resolver.go:229-240`）对 `0` 返回默认值，对负数报错，上限仅检查 `math.MaxInt64 / int64(time.Second)` 溢出，没有 300 秒硬上限；因此 `timeout_sec` 设成 `600` 或更长都合法，写入 `~/.opencodereview/config.json` 后持久生效。
- `OCR_LLM_TIMEOUT` 是全局环境变量覆盖，必须为整数秒，在 `finalizeResolvedEndpoint` 中覆盖配置文件里的 `timeout_sec`，只在当次命令生效。
- `ocr review` 的 `--timeout` 是整组任务总预算（默认 15 分钟），会按 `--effort` 的轮数乘以 `low/medium/high = 1/2/3`，即默认 15/30/45 分钟；它与单次 HTTP `timeout_sec` 是两个不同旋钮。
- 本机 `4140` 侧 `router/sticky-router.ts:68-69` 与 `src/start.ts:276-277` 的 Bun 服务均设 `idleTimeout: 0`，不会提前掐断本地连接；远端 Copilot 上游仍可能自行超时。
- `ocr review --help` 无 `--no-plan`，不能靠参数跳过 Plan 阶段；`--effort low` 控制审查轮数，模型思考深度由 `extra_body.reasoning.effort` 控制，两者配合。
> **Status: Outdated** (2026-12-21) — 上游 `b3d51d1260`（`perf(review): make review planning opt-in (#2379)`）已将审前规划改为默认关闭、显式传 `--plan` 启用，详见上文 `SKILL.md` 变更注记。

### 5. 2026-12-16 正式配置实跑记录

用落盘后的正式配置（无临时 `OCR_HOME`、无覆盖参数）直接运行 `ocr review --commit c5d94ed --analysis --audience human --format json`：

- 19 个文件变化，+445 / -2321；筛选后审查 5 个核心文件（`.gitignore`、`.vscodeignore`、`extension.js`、`package.json`、`test/smoke.js`），排除 14 个文档、删除文件、锁文件和单测。
- 退出码 0，耗时 66s；Plan 阶段一次通过，第 2 轮 `Round 2/2 added no new findings ... stopping early` 早停。
- `summary`：`files_reviewed: 5`、`comments: 3`、`total_tokens: 186916`、`input_tokens: 185319`、`output_tokens: 1597`、`cache_read_tokens: 129802`、`elapsed: "1m6s"`；工具调用 9 次（`code_comment: 1`、`code_search: 1`、`file_find: 2`、`file_read: 5`），失败 0。
- `analysis_meta.usage`：`total_tokens: 114027`、`input_tokens: 112227`、`output_tokens: 1800`、`cache_read_tokens: 57799`；`execution_status: "completed"`、`declared_completion: "complete"`。
- 会话 ID：`f92aa33e-21ce-4b0f-8873-24863901bf86`。

3 条评论经 `git show c5d94ed` 与当前 HEAD `fa5a6f5` 逐条核对，均属实（仅核对源码存在，未执行修复验证）：

1. `tools/vscode-remote-file-picker/extension.js:31`（`bug` / `medium`）：`const usable = current && current.scheme !== 'untitled';`。无工作区时 `git:` 等虚拟文档会被当成文件系统基准 URI，导致终端 cwd 或选中文件 URI 出错。
2. `tools/vscode-remote-file-picker/extension.js:121-122`（`bug` / `medium`）：`cleanup()` 先 `await rm(session.directory, ...)` 再清 `activeSession`；`rm` 抛错会让 `activeSession` 永远不清空，后续唤起只会显示已关闭终端直到重新加载窗口。
3. `tools/vscode-remote-file-picker/test/smoke.js:82`（`bug` / `medium`）：`const parent = new URL(folder).pathname;` 保留百分号编码，工作区路径含空格或 Unicode 时 `mkdtemp` 直接失败。

另一次在临时 `OCR_HOME` 的基线记录：`94f2359`（2 个文件、审查 1 个、跳过 Plan）38s 完成、0 条评论、8 次工具调用、`total_tokens: 48542`、`cache_read_tokens: 35317`；`9a9a538` 加 `reasoning.effort: "low"` 后 50s 完成、`comments: 1`（`.github/workflows/skills.yml` 第 36 行 `astral-sh/setup-uv@v6` 建议锁定 commit SHA，已对照 `git show 9a9a538` 核实）、`total_tokens: 78376`、`cache_read_tokens: 44442`。

## See Also

- [OMP 动态 Session Identity 与 Sticky Routing](../omp-config/dynamic-session-identity-sticky-routing.md)
- [本机 sticky-router：模型目录与重启状态](../copilot-gateway/sticky-router-model-discovery-and-restart.md)
- [Reverify：确定性验证的适用边界与 rollover 实际价值](reverify.md)
- [OMP 内置 slash 命令全表](../omp-slash-commands/builtin-slash-commands.md) — OMP `/review`（`bundled:review`）与其余内置命令边界
- [四层 Harness 防线：2026 年一线工程实践与行业数据](../harness-engineering/four-layer-harness-defense-2026-industry-survey.md) — 外部文章对 `REVIEW_FILTER_TASK` 的行为印证及与阿里云 Kitta 的区分
