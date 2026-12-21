# CodeHealth MCP 与本机 ub-mode 配套工具：官方资料、本机 CLI 与 mutator 源码摘录

> Source: CodeScene 产品页（`https://codescene.com/product/code-health-mcp`）；CodeScene 开发者文档（`https://codescene.io/docs/developer-tools/mcp/codescene-mcp-server.html`）；`https://github.com/codescene-oss/codehealth-mcp`；本机 `skill://ub-mode`；本机可执行文件 `/home/cpf/.local/bin/crapper`、`/home/cpf/.local/bin/dryer`、`/home/cpf/.local/bin/mutator` 的 `--help` 输出；本机 `mutator` 源码 `/home/cpf/.local/share/uv/tools/mutator/lib/python3.13/site-packages/mutator/cli.py`
> Collected: 2026-12-21
> Published: 官方文档 Unknown（2026-12-21 读取）；本机 CLI 与源码为 2026-12-21 实测

以下按来源分组。数字与原话保持来源原样；方括号内是整理说明。

## 1. CodeHealth MCP：官方产品页与文档摘录

URL: `https://codescene.com/product/code-health-mcp`、`https://codescene.io/docs/developer-tools/mcp/codescene-mcp-server.html`、`https://github.com/codescene-oss/codehealth-mcp`

- 定位：CodeScene 的 MCP server，把 Code Health 分析接进 coding agent 的本地回路，支持 30+ 编程语言，兼容 Claude Code、Cursor、GitHub Copilot、Codex CLI、OpenCode、Windsurf、Kiro 等 MCP 客户端。
- 评分：按 1.0–10.0 分给代码健康度打分，检查 25+ 项与维护成本和缺陷率相关的结构问题。
- 官方阈值：9.0 以上算人好读；**9.5 以上（理想 10.0）算 AI 友好**；4.0 到 8.9 存在明显技术债；4.0 以下算严重不健康。
- 工具（官方文档列出）：
  - 本地分析（All Users）：`code_health_score`、`code_health_review`、`pre_commit_code_health_safeguard`、`analyze_change_set`、`code_health_refactoring_business_case` 等
  - 连接 CodeScene Core 后：`list_technical_debt_hotspots_for_project`、`list_technical_debt_hotspots_for_project_file`、`list_technical_debt_goals_for_project`、`list_technical_debt_goals_for_project_file`、`code_ownership_for_path` 以及团队采用率看板
  - 配置：`login`、`logout`、`switch_account`、`get_config`、`set_config`，支持用 `enabledTools` 裁剪暴露的工具
- 检查的坏味道（官方列举）：Low Cohesion（LCOM4）、Brain Class、Brain Method、Primitive Obsession、Complex Method、Deeply Nested Complexity、Bumpy Road、Code Duplication、Developer Congestion、Large Method、Large Assertion Blocks 等。
- 工作流建议：官方仓库提供 `AGENTS-full.md`、`AGENTS-standalone.md` 与 `skills/`，建议在写代码与重构时循环 `review → plan → refactor → re-measure`，提交前跑 `pre_commit_code_health_safeguard`，提 PR 前跑 `analyze_change_set`。
- 规则例外：函数上方可写 `// @codescene(disable:"Complex Method")`；仓库可放 `.codescene/code-health-rules.json` 调整权重。
- 官方 docs/tools.md 的 Summary 表：`code_health_refactoring_business_case` 为 All Users；`list_technical_debt_hotspots_for_project`、`list_technical_debt_hotspots_for_project_file`、`list_technical_debt_goals_for_project` 为 CodeScene Core users (cloud or on-prem)。
- 安装：`npx -y @codescene/codehealth-mcp`、Homebrew（命令名 `cs-mcp`）、Windows PowerShell 脚本、GitHub Releases 二进制、Docker（`codescene/codescene-mcp`）或 VS Code 扩展。

## 2. CodeHealth MCP：定价、授权与外联边界

- 独立版（Standalone CodeHealth MCP）：**8 欧元/月**（美国区 **9 美元/月**，年付九折），只开放本地分析工具；依赖 CodeScene 服务端 API 的热点、团队目标、ownership 和看板工具会自动隐藏。
- 完整版（CodeScene Core，Cloud / On-Prem）：解锁全部团队和项目级工具。
- 试用期口径不一致：套餐卡片写 14 天免信用卡试用，同一页 FAQ 写 30 天自动续费试用。
- 隐私：代码扫描、打分和增量审查在本机执行，源码不上传云端或模型厂商；OAuth 登录和启动版本检查需要联网（版本检查可关）；连接 CodeScene Cloud / On-Prem 时，MCP 会读仓库 git remote 匹配项目，并发送防护事件遥测（文件哈希、健康度分数、命中的 smell 类别、哈希后的邮箱和时间戳）。
- 厂商宣称（CodeScene 自家论文或自家 benchmark，未经独立复现）：引导 Claude Code 多修 **2–5 倍**问题；不健康代码缺陷风险高 **60%**；烂代码多烧 **35%–45%** token；比 SonarQube 准 **6 倍**；benchmark 基于 **25,000** 份竞赛题。

## 3. 本机 ub-mode 配套工具：`--help` 实测（2026-12-21）

`crapper --help`：

- 「Detect the language of each source file and score it with the CRAP metric CRAP = CC² × (1 − coverage)³ + CC. Writes .metrics/crap.edn...」
- 语言：Clojure、Java、Go、TypeScript/JavaScript、Rust、Python、Swift。
- 选项：`--changed`（分析 git status 中新增和修改的源文件）、`--no-coverage`（只算复杂度）、`--use-existing-coverage`、`--coverage-command`、`--threshold`（最差 CRAP 高于阈值时退出 2）。

`dryer --help`：

- 「Find candidate duplicate code... The score is Jaccard similarity of those structural fingerprints...」
- 语言：Clojure、Java、Go、TypeScript、Rust、Python、Swift；不认 `.js`/`.jsx`/`.mjs`/`.cjs`。
- 默认阈值 `--threshold` 为 0.82。

`mutator --help`：

- 「Discover mutation sites... run the project's tests against each one...」
- `--changed`：只处理 git status 中新增和修改的源文件。
- `--since-last-run`：「Run survivors and sites in new or rewritten functions. This is the default when a snapshot exists.」
- `--mutate-all`：运行每个已覆盖的位置，包括上一次快照已 kill 的。
- `--no-coverage`、`--use-existing-coverage` / `--reuse-coverage`、`--coverage-command`、`--test-command`、`--lines`。

本机 `skill://ub-mode` 原文要点：

- 「Reduce each function under CRAP 10 by splitting it, by testing it, or both.」
- 「Use the dryer tool to eliminate duplication that rank 0.8 or above.」
- 「Use the mutator tool: Cover the uncovered. Kill the survivors. Delete dead code.」

## 4. mutator 源码：`--changed` 与快照复用（2026-12-21 本机直读）

文件：`/home/cpf/.local/share/uv/tools/mutator/lib/python3.13/site-packages/mutator/cli.py`

- `_changed_sources`：
  ```python
  def _changed_sources(root: Path, crapper) -> list[Path]:
      return [path for path in _changed_files(root) if is_mutable_source(path, root, crapper)]
  ```
  即 `--changed` 只保留「可变源文件」；`_explicit_sources` 对显式传入的测试文件打印 `Skipping test file ...`。
- `_choose_files`：
  ```python
  if options.changed:
      return _changed_sources(root, crapper)
  ```
  只改测试、不改生产源码时，`--changed` 选不出文件，`run()` 打印 `No source files to mutate.` 并返回 0。
- `_mutate_files` 把 `mutate_all=options.mutate_all` 传给 `mutate_file`；帮助文本说明有快照时 `--since-last-run` 是默认行为，只跑幸存变异体和新增/重写函数里的位置。
- `parse_args` 明确拒绝 `--mutate-all` 与 `--since-last-run` 同时出现（`--mutate-all cannot be combined with --since-last-run`），也拒绝 `--scan` 与 `--mutate-all` 同时出现。
- `_finish`：baseline 失败返回 2；存在幸存变异体返回 3；否则返回 0。
- `_record`：若 `result.skipped` 打印跳过原因；若 `result.baseline_failed` 打印 baseline 信息。
