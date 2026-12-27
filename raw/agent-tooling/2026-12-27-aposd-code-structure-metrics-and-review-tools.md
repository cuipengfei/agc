# APOSD 代码结构度量、graphify 审码实测与人类审查工具全景

> Source: 本仓 `graphify-out/graph.json`（v0.9.112）实测、`src/agc_sync/` 与 `copilot-api/src`（285 `.ts` 文件）内存只读原型实测、GitHub API 元数据与 `deterministic-machines/deslop-please`、`MaibornWolff/codecharta`、`hslee16/Archy`、`gabotechs/dep-tree` 一手源码及 README 核查（2026-12-27）
> Collected: 2026-12-27
> Published: 2026-12-27

## 1. 本仓 `graphify-out/graph.json`（v0.9.112）面向人类代码结构审查的实测数据

- 总规模：16,320 个节点、21,318 条边。
- 节点 `file_type` 分布：`document` 8,077、`rationale` 3,707、`code` 2,343（占 14.4%）、`concept` 2,170、`paper` 23。
- 边关系类型分布：`contains` 8,968、`references` 8,608、`conceptually_related_to` 990、`implements` 793、`calls` 719、`imports_from` 372、`imports` 252、`semantically_similar_to` 165、`rationale_for` 114、`cites` 96、`method` 79、`shares_data_with` 70、`declares` 53、`indirect_call` 14、`dynamic_import` 13。
- 边置信度分布：`EXTRACTED` 20,661、`INFERRED` 628、`AMBIGUOUS` 29。
- `src/agc_sync/` 目录在 `graph.json` 中共 38 个节点、198 条相关边（`calls` 78、`imports` 29、`references` 26、`imports_from` 26、`contains` 23、`rationale_for` 8、`uses` 8）。Leiden 社区聚类结果：
  - `FilePair`（`src/agc_sync/manifest.py`）-> community 40
  - `Entry`（`src/agc_sync/manifest.py`）-> community 78
  - `Slot`（`src/agc_sync/policy.py`）-> community 596
  - `diff()`（`src/agc_sync/cli.py`）-> community 207
  - `_diff_text()`（`src/agc_sync/cli.py`）-> community 40
- 既有产物观察：`graph.html` 默认 `--node-limit 5000`，超过 5,000 节点自动折叠为社区球体（16,320 节点折叠为 1,347 个社区节点、1,649 条跨社区边，且依赖外部 `unpkg.com` CDN）；`graph.svg` 导出耗时 265 秒、产物 56,459,877 bytes（约 54 MB）且 DejaVu Sans 缺失中文字形；`agc-callflow.html` 套用了默认模板分节名（「提取管线」「图谱构建」「分析聚类」「摄取与增量更新」）；`GRAPH_REPORT.md` 完整构图输入 token 约 3,983 万。

## 2. 候选工具 GitHub 元数据快照（2026-12-27）

| 仓库 | Stars | 最近推送 | 语言 | 许可证 | 定位摘要 |
|---|---:|---|---|---|---|
| `deterministic-machines/deslop-please` | 2,110 | 2026-12-17 | Rust | MIT | 基于 APOSD「deep modules, narrow interfaces」的确定性结构 linter，Tree-sitter 支持 9 门语言（Rust、TS、JS、Go、Python、Swift、Java、Kotlin、C++） |
| `sverweij/dependency-cruiser` | 7,579 | 2026-12-26 | JavaScript | MIT | JS/TS 依赖校验与目录级架构图（`archi`）、稳定性指标（Ca/Ce/I） |
| `tach-org/tach` | 2,912 | 2026-10-29 | Rust | MIT | Python 模块化依赖强制与严格公开接口声明 |
| `adamtornhill/code-maat` | 2,666 | 2025-07-03 | Clojure | None | 基于 `git log` 的变更热点与逻辑/时间耦合分析 |
| `thebjorn/pydeps` | 2,127 | 2026-12-21 | Python | BSD-2-Clause | Python 模块依赖图 |
| `gabotechs/dep-tree` | 1,728 | 2026-12-26 | Go | MIT | TS/JS、Python、Rust、Go 结构熵值 3D 力导向图与依赖规则检查 |
| `import-linter/import-linter` | 1,308 | 2026-12-22 | Python | BSD-2-Clause | Python 分层依赖规则校验 |
| `regexident/cargo-modules` | 1,301 | 2026-12-01 | Rust | MPL-2.0 | Rust crate 内部模块树与可见性可视化 |
| `glato/emerge` | 1,210 | 2026-08-07 | Python | MIT | 12 语言浏览器交互依赖图、Louvain 聚类与 Git 热点 |
| `antoine-coulon/skott` | 882 | 2026-09-11 | TypeScript | MIT | JS/TS 模块依赖分析与交互网页、环/死文件检测 |
| `MaibornWolff/codecharta` | 613 | 2026-12-24 | Kotlin | BSD-3-Clause | 3D 代码城市、分层依赖图、时间耦合连线与 Compare 前后版本对比（需 `ccsh` 生成 `.cc.json`） |
| `hslee16/Archy` | 13 | 2026-12-26 | Python | MIT | Python 架构传感器，支持 `diff --strict`、`coupling` 与 MCP 接入 |
| `olahol/deepmodules` | 2 | 2024-07-31 | Go | MIT | Go 包深度分析（SLOC/export） |
| `echohtp/deslop-please-ts` | 1 | 2026-11-24 | TypeScript | MIT | TS/JS 衍生版 |
| `KrzysztofStaron/deslop-please-py` | 1 | 2026-11-24 | Python | MIT | Python 衍生 fork |
| `PSilvestre/deslopy` | 0 | 2026-12-26 | Rust | MIT | Python 衍生版 |
| `skarm/deslop-please` | 0 | 2026-12-24 | Go | MIT | Go 衍生版 |

- AI 时代架构 diff 可视化新仓库（2026-12-27 快照均在 0–6 stars）：`mdhUser/diff-viz`（6）、`saurabh-oss/archilens`（3）、`lukisk/crgraph`（2）、`ioleit/nolli`（2）、`pablocm90/visual-review`（1）、`RaCzKoViC/CodeMap`（0）、`polymathik/FlowLens`（0）、`aiwithvd/svarupa`（0）。
- 经典桌面 / 商业 DSM 工具：
  - Sonargraph-Explorer（hello2morrow）：支持 Java、Kotlin、Python 3、TS/JS、C#、C++，提供二维 DSM 矩阵与循环依赖组；Explorer 版免费（含商业项目），架构 DSL 与 CI 门禁需付费 Architect。
  - Structure101：已被 SonarSource 收购，原独立产品停售。
  - Lattix、SciTools Understand（起价 $100/月按年付）、NDepend（限 .NET）：商业付费工具。

## 3. `deterministic-machines/deslop-please` 源码规则摘录（`src/lint/*.rs`）

- 共享常量：`HELD_IN_MIND: usize = 7`（引 George Miller 1956「7 ± 2」）；`MOST_MEMBERS: usize = 15`；`MOST_LINES: usize = 2_000`；`BREAK_EVEN: usize = 1`。
- 7 条确定性规则（无 LLM，支持 `--allow .deslop-please.allow` 基线、`--ignore`、文本/JSON/SARIF 输出及 `--write-ir` / `--from-ir` JSONL 中间表示）：
  1. `shallow-module`（`src/lint/shallow.rs`）：只统计真正干活的函数（排除透传 wrapper 与 trait `impl` 块），同时满足「对外暴露函数数 > `HELD_IN_MIND`（7）」「暴露数 >= 隐藏数（`BREAK_EVEN = 1`）」且至少有一张待记忆清单超 7 项时才告警；不惩罚内部实现较长的深模块。
  2. `field-leak`（`src/lint/leaks.rs`）：当 struct 至少隐藏一个字段且有带 `self` 方法守护状态时，外部模块对其字段执行写、借用、索引或方法调用（含经由 getter/setter）即判泄漏并画 ASCII 扇入图；纯值读取放行以压低误报。
  3. `tangle`（`src/lint/tangles.rs`）：跨模块或成员超过 7 个的符号级互相依赖圈（可抓到文件级无 import 环的联合方法）。
  4. `module-cycle`（`src/lint/cycles.rs`）：同级模块循环依赖。
  5. `wide-directory`（`src/lint/layout.rs`）：目录内源码文件与子目录总数 > 15。
  6. `long-file`（`src/lint/layout.rs`）：单文件总行数 > 2,000（刻意留足余量以免误伤深模块）。
  7. `time-in-test`（`src/lint/clocks.rs`）：测试中调用真实时钟或 sleep。

## 4. 本机两座真实仓库内存只读原型实测（2026-12-27）

### 实验 A：`src/agc_sync/`（Python，总耗时 155 ms）+ 构造的 4 方法浅透传壳对比 `crapper --no-coverage`

- `policy.py`（深模块正例）：SLOC = 159、公开符号 = 2、私有 = 4、参数 = 1、分支 = 26、`SLOC/pub = 79.5`、`br/pub = 13.0`、透传 = 0；`crapper --no-coverage` 将 `redact`（CC = 12）排在风险第 2 位。
- `manifest.py`：SLOC = 94、公开 = 5、分支 = 11、`SLOC/pub = 18.8`、透传 = 0；`crapper` 将 `_iter_files`（CC = 16）排在第 1 位。
- `cli.py`：SLOC = 79、公开 = 3、分支 = 18、`SLOC/pub = 26.3`、透传 = 0；`diff` CC = 7。
- `pull.py`：SLOC = 39、公开 = 1、分支 = 8、`SLOC/pub = 39.0`、透传 = 0；`run` CC = 6。
- `sync_plan.py`：SLOC = 11、公开 = 1、分支 = 1、`SLOC/pub = 11.0`、透传 = 0；CC = 2。
- `transfer.py`：SLOC = 32、公开 = 3、分支 = 9、`SLOC/pub = 10.7`、透传 = 0。
- 构造反例 `SyncFacade`（`seeded_shallow_facade.py`）：SLOC = 11、1 类 4 方法、分支 = 0、透传命中 4 / 4（`run_pull`、`run_status`、`run_diff`、`load_manifest`）；`crapper` 下每方法 CC = 1 全绿放行。

### 实验 B：`copilot-api/src`（TypeScript，285 个 `.ts` 文件，总耗时 303.9 ms，其中 Git 共变耗时 135.7 ms）

- 文件级内部导入边：1,187 条（平均节点度 8.3）。
- 折叠到子系统目录组：41 个目录组、252 条有向边，检出 11 对双向子系统循环依赖（含 `services <-> services/copilot` 3 vs 14 条导入、`lib/auth <-> lib/token-usage` 4 vs 8 条、`lib/http <-> lib/token-usage` 4 vs 5 条、`routes/messages <-> routes/provider` 2 vs 4 条等）。
- 简单 `SLOC / export` 比值的双向误报实证：
  - 排在最浅前列的几乎均为纯类型或常量文件：`services/telemetry/types.ts`（SLOC 101 / 32 exports，比值 3.2）、`protocols/messages-responses/responses-adapter/shared.ts`（36 / 7，比值 5.1）、`lib/types/codex-models.ts`（135 / 21，比值 6.4）、`protocols/messages-responses/messages-adapter/constants.ts`（119 / 18，比值 6.6）、`lib/types/responses.ts`（569 / 81，比值 7.0）、`lib/types/decisions.ts`（153 / 21，比值 7.3）。
  - 排在最深前列的文件含 `protocols/messages-responses/messages-stream-to-responses.ts`（SLOC 873 / 2 exports，比值 436.5）与 `routes/messages/api-flows.ts`（SLOC 1,211 / 4 exports，比值 302.8），单靠该比值无法区分健康深模块与低内聚上帝文件。
- Git 时间耦合（扫描最近 200 次提交、过滤 >25 文件的大批量改动，阈值共变 >= 4 次且耦合率 >= 0.4）检出 6 对无直接 import 的跨子系统高频共变文件对：
  - `routes/admin/auth/route.ts` <-> `start.ts`（4 次，ratio = 1.00）
  - `lib/http/messages-safeguards.ts` <-> `routes/messages/handler.ts`（4 次，ratio = 1.00）
  - `routes/messages/handler.ts` <-> `routes/provider/messages/handler.ts`（4 次，ratio = 1.00）
  - `routes/messages/safeguards-route.ts` <-> `routes/provider/messages/handler.ts`（4 次，ratio = 0.80）
  - `lib/token-usage/runtime.ts` <-> `server.ts`（4 次，ratio = 0.67）
  - `routes/admin/api-keys/route.ts` <-> `start.ts`（4 次，ratio = 0.40）

## 5. 未验证边界

- `deslop-please`、`CodeCharta`、`Sonargraph-Explorer`、`dependency-cruiser`、`tach` 本轮仅查证源码、文档与 GitHub 元数据，均未在本机安装实跑。
- `copilot-api/src` 检出的 6 对无直接 import 共变文件仅证实了时间共变关系，未逐行核对其中哪些属必要路由注册布线（如 `start.ts`）、哪些属待重构的信息泄漏。
