# Open Code Review v1.14.14 CLI 运行模式与旗标实测（2026-12-16）

- Source: 本机 `ocr v1.14.14` 的 `ocr review --help`、`ocr scan --help`、`ocr delegate --help`、`ocr viewer --help`、`ocr session --help` 输出；本地 skill `/home/cpf/.agents/skills/open-code-review/SKILL.md` 与 `/home/cpf/.agents/skills/open-code-review-delegate/SKILL.md`
- Collected: 2026-12-16
- Published: Unknown

## 1. 三种互斥的核心审查模式

| 模式 | 命令（别名） | 是否调用 OCR 自带模型 | 实测帮助说明与适用场景 |
|---|---|---|---|
| 差异审查 | `ocr review`（`r`） | 是 | 针对 git diff 跑完整原生审查管线，可选附带行为影响分析（`--analysis`）。 |
| 全文件扫描 | `ocr scan`（`s`） | 是 | 不依赖 diff，直接对整仓或 `--path` 指定目录/文件做全量扫描；支持按语言或目录分批、批内去重和整仓总结。 |
| 宿主代理委派 | `ocr delegate`（`d`） | 否（帮助原文：`no LLM required`） | 只做 `preview` 挑可审文件和 `rule` 按规则分组输出检查清单，审查交给当前宿主 Agent 用其自己的模型完成。 |

skill 文本补充：delegate 模式下 OCR 的原生 review agent、行号定位和反思过滤模块不运行；宿主 Agent 必须对 `preview` 输出的每个 `reviewable_files` 条目标记 `reviewed` 或带理由的 `skipped`，并给出 `total_files`、`reviewed_files`、`skipped_files`、`coverage_rate`。

## 2. 四种互斥的目标范围（适用于 `review` 与 `delegate`）

1. **工作区模式（默认，不传版本参数）**：审查当前已暂存、未暂存和未跟踪文件；`ocr review --help` 写明 `Workspace reviews capture changes once at startup. Later edits are not included; if capture fails, the review does not start.`
2. **单次提交模式（`-c`/`--commit <hash|tag>`）**：`single commit hash or tag to review (vs its parent; mutually exclusive with --from/--to)`。
3. **分支/区间模式（`--from <ref>` / `--to <ref>`）**：`--from` 与 `--commit` 互斥；仅给 `--from` 时 `--to` 默认 `HEAD`；range 模式比较 merge-base 到目标提交，排除工作区改动。
4. **GitHub PR 模式**：通过 `open-code-review` skill 的 `scripts/review_pr.py` 封装，传 PR 编号或 URL；skill 说明其需要 Python 3 与已登录的 `gh`，并要求 `OCR_HOME` 未设置或为空；PR 模式只用内置与用户规则，忽略 PR 自带规则；检测到 MCP 服务器或 PR 改动 Git 过滤元数据即策略停止。

## 3. 关键旗标与互斥约束

### `ocr review`

- `--analysis`：附带 Behavior/Impact 与维护者决策报告，仅 `review` 支持；不支持 `--preview`、`--resume`、`--format sarif`。
- `--audience human|agent`：`human` 默认带进度；`agent` 只输出最终摘要。
- `-b/--background`、`-B/--background-file`（后者优先于前者）。
- `-c/--commit`、`--from`、`--to`：`--commit` 与 `--from/--to` 互斥。
- `--concurrency int`（默认 8）、`--max-git-procs int`（默认 16）。
- `--effort low|medium|high`：`""` 表示用配置或默认 `medium`；`--timeout` 帮助写明 `review multiplies it by the configured effort's review rounds (low/medium/high = 1/2/3), so the default 15 becomes 15/30/45 minutes`。
- `--exclude <comma-separated gitignore-style patterns>`：与 `rule.json` 的 exclude 合并。
- `-f/--format text|json|sarif`（默认 `text`；`sarif` 不支持 `--preview`）。
- `--max-tokens int`、`--max-tokens-budget int`（整个 review 的 input+output 上限，0 为不限）、`--max-tools int`（0 用模板默认，最小 50）、`--no-filter`。
- `-o/--output` 写 UTF-8 文件；`-p/--preview` 只预览待审文件不调 LLM。
- `--provider`、`--model`：单次覆盖配置；`--rule`、`--repo`、`--resume <session-id>`。
- `--timeout int`：并发任务总预算分钟数（含 LLM 请求与重试，0 不限）；独立单请求超时为 `OCR_LLM_TIMEOUT` 或 provider `timeout_sec` 秒数（默认 300）。

### `ocr scan`

- `--path`：逗号分隔的仓库相对目录或文件（默认全仓；不存在路径会报错）。
- `--batch none|by-language|by-directory`：覆盖 `BATCH_STRATEGY`。
- `--no-plan`：跳过每文件 `PLAN_TASK` 预检；`--no-dedup`：跳过批内 `DEDUP_TASK`；`--no-summary`：跳过跑后 `PROJECT_SUMMARY_TASK`。
- `--preview`、`--resume`、`--format text|json|sarif`（`sarif` 不支持 `--preview`）、`--provider`/`--model`、`--rule`、`--repo`、`--background`、`--exclude`、`--timeout`。
- `--concurrency`（默认 8）、`--max-git-procs`（默认 16）、`--max-tokens`、`--max-tokens-budget`、`--max-tools`、`-o/--output`。

### `ocr delegate`

- 子命令只有 `preview` 与 `rule`；`rule <path...>` 按规则内容分组输出。
- 共享旗标（来自 skill 文档）：`--from`、`--to`、`-c/--commit`、`--repo`、`--rule`、`--exclude`、`-b/--background`、`-B/--background-file`、`-f/--format text|json`。
- 不支持 `--analysis`；skill 明确要求不要给 `ocr delegate` 传 `--analysis`，也不运行 `ocr review --analysis`。

## 4. 输出、历史会话与只读查看

- `--audience human|agent` 与 `-f/--format` 分布在 `review` 与 `scan`；`delegate` 只支持 `text|json`。
- 原生审查结果自动存档，`ocr session` 提供子命令：`comments`（查看某会话记录的评论）、`compare`（对比两个会话的发现）、`export`（导出独立 HTML）、`list`（列出当前仓库最近会话）、`rm`（删除一个会话）、`show`（查看元数据与每文件条目）。
- `ocr viewer`（别名 `v`）：启动只读 WebUI，默认监听 `localhost:5483`；`--addr` 可改监听地址，`--open auto|always|never` 控制是否打开浏览器。帮助里的示例：`--open=never` 只打印 URL，`--open=always` 在管道输出或 WSL 下强制打开。

## 5. 证据边界

以上均为本机 `ocr v1.14.14` 的帮助输出和本地 skill 文本可核对的事实；本轮没有新跑审查任务，不包含新的模型实测数据。PR 模式细节来自 skill 文档而非本次重跑。
