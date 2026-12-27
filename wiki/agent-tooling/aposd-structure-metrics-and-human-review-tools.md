# APOSD 代码结构度量、`graphify` 审码边界与人类审查工具全景

> Sources: 本仓 `graphify-out/graph.json`（v0.9.112）实测、`src/agc_sync/` 与 `copilot-api/src` 只读原型实测、GitHub 元数据与 `deslop-please`/`CodeCharta`/`Archy` 源码核查，2026-12-27
> Raw: [APOSD 代码结构度量、graphify 审码实测与人类审查工具全景](../../raw/agent-tooling/2026-12-27-aposd-code-structure-metrics-and-review-tools.md)
> Updated: 2026-12-27

## Overview

在 AI 高速生成代码的场景下，逐行审查 diff 容易漏掉模块变浅、透传层堆叠、信息泄漏与隐性变更放大。基于《A Philosophy of Software Design》（APOSD）的结构标准，实测表明 `graphify` 不适合人类做代码结构审查；与本机现有 `ub-mode`（`crapper`/`dryer`/`mutator`）按短函数思路运作相反，直接按 APOSD「深模块、窄接口」构建的静态分析器 `deterministic-machines/deslop-please` 配合依赖结构矩阵（DSM）/ CodeCharta 及 Git 时间耦合，才能覆盖可客观度量的结构腐化信号。

## 一、为何 `graphify` 不适合人类审代码结构

结合本仓 `graphify-out/graph.json`（v0.9.112，16,320 个节点、21,318 条边）的直接检验与 [graphify 的图谱产物形态与导出限制](graphify-output-surfaces.md)，`graphify` 在人类代码结构审查上存在四项结构性缺陷：

1. **按语义社区聚类，打散模块边界**：图谱中 `code` 节点仅占 14.4%（2,343 / 16,320，其余为 `document` 8,077、`rationale` 3,707、`concept` 2,170、`paper` 23）。即使在纯代码目录 `src/agc_sync/`（38 节点、198 边）内，Leiden 聚类也将同文件 `src/agc_sync/manifest.py` 的 `FilePair` 与 `Entry` 分进 community 40 与 78，把 `src/agc_sync/cli.py` 的 `diff()` 与 `_diff_text()` 分进 community 207 与 40，把 `src/agc_sync/policy.py` 的 `Slot` 分进 community 596，破坏了模块封装墙视角。
2. **缺少 APOSD 核心信号**：边类型以 `contains`（8,968）、`references`（8,608）、`conceptually_related_to`（990）、`implements`（793）、`calls`（719）为主，不区分公开接口与内部私有实现，不算模块深度、透传包装、字段泄漏或 Git 共变，也不提供两次提交间的结构增量视图。
3. **大规模可读性与导出退化**：`graph.html` 默认 `--node-limit 5000`，超过阈值自动折叠成 1,347 个社区节点与 1,649 条跨社区边（且依赖外部 `unpkg.com` CDN）；`graph.svg` 耗时 265 秒、体积达 56,459,877 bytes 且缺失中文字形；`agc-callflow.html` 套用了默认模板分节名。
4. **构图成本偏高**：全仓语料在 `GRAPH_REPORT.md` 中消耗约 3,983 万 input tokens，不适合嵌入高频「AI 改码 → 人审结构 → 返工」循环。

分工界线：`codegraph` MCP 留给 LLM 查精确调用链与源码；`graphify` 留给文档、论文与代码混合仓的宏观漫游；人类审 AI 产出的代码结构需改用结构分析器与依赖矩阵工具。

## 二、APOSD 概念的可测性分诊与 `ub-mode` 冲突

| 可测档位 | APOSD 对应概念与危险信号 | 客观计算信号 | 误报盲区与 `ub-mode` 冲突 |
|---|---|---|---|
| **可直接计算** | 透传方法、透传参数、模块循环依赖、跨层违规、重复代码、变更放大 | AST 单跳转发、导入/调用图强连通分量、AST 相似度、`git log` 共变率 | 与 `dryer` 互补；纯静态导入图看不到无 import 的变更放大，须补 Git 共变 |
| **仅代理近似** | 深/浅模块、信息泄漏（`field-leak`）、联合方法（`tangle`）、过度暴露 | 对外暴露函数 vs 隐藏实现、外部操作内部字段、跨模块符号环、参数宽度 | 简单 `SLOC/export` 会误伤纯类型/常量文件，也可能把低内聚上帝文件误判为深模块 |
| **人审为主** | 通用 vs 专用边界、通过定义规避错误、注释信息增量、命名心智图像 | 静态工具仅能给长签名或位置提示，无法裁定语义优劣 | 靠结构视图缩小阅读范围，把判断权留给人 |

**与 `ub-mode`（`crapper`）的目标冲突**：`crapper` 要求把函数复杂度压低；当深模块内部逻辑复杂时，AI 为让 `crapper` 变绿最容易把内聚模块切成一堆无新抽象的浅包装方法，直接踩中 APOSD 的 `classitis` 与浅模块红灯。两者需要明确分工：`crapper` / `mutator` 盯测试覆盖缺口，APOSD 结构检查拦浅封装与字段泄漏。

## 三、本机双仓只读原型实测（2026-12-27）

### 1. `src/agc_sync/`（Python，155 ms）：实证 `crapper` 与 APOSD 的分歧

| 样例 | SLOC | 公开符号 | 分支数 | `SLOC / 公开` | 透传命中 | `crapper --no-coverage` 表现 |
|---|---:|---:|---:|---:|---:|---|
| `policy.py`（深模块正例） | 159 | 2 | 26 | 79.5 | 0 | `redact`（CC = 12）排风险第 2 |
| `manifest.py` | 94 | 5 | 11 | 18.8 | 0 | `_iter_files`（CC = 16）排风险第 1 |
| `cli.py` | 79 | 3 | 18 | 26.3 | 0 | `diff`（CC = 7） |
| `pull.py` | 39 | 1 | 8 | 39.0 | 0 | `run`（CC = 6） |
| `sync_plan.py` | 11 | 1 | 1 | 11.0 | 0 | CC = 2 |
| `SyncFacade`（构造 4 方法浅透传反例） | 11 | 1 类 4 方法 | 0 | 11.0 | 4 / 4 | 每方法 CC = 1，全绿放行 |

结论：单靠 `crapper` 会重点告警对外仅 1 参数、内部扛 26 分支的 `policy.py`，却放过纯转发参数的浅外壳；加入透传检测与接口/实现深度比才能区分两类设计。

### 2. `copilot-api/src`（TypeScript，285 `.ts` 文件，总耗时 303.9 ms）

1. **目录级 DSM vs 平铺连线图**：285 个文件存在 1,187 条内部导入边（平均节点度 8.3），平铺节点图已不可读；折叠到 41 个子系统目录组（252 条有向边）后，直接暴露 11 对双向循环依赖（如 `services <-> services/copilot` 3 vs 14 条导入、`lib/auth <-> lib/token-usage` 4 vs 8 条、`lib/http <-> lib/token-usage` 4 vs 5 条、`routes/messages <-> routes/provider` 2 vs 4 条）。
2. **简单深度比的双向误报**：按 `SLOC / export` 排序，排在最浅前列的几乎全是纯类型/常量文件（`services/telemetry/types.ts` 101 / 32 = 3.2、`lib/types/responses.ts` 569 / 81 = 7.0、`protocols/messages-responses/messages-adapter/constants.ts` 119 / 18 = 6.6）；排在最深前列的文件含 `protocols/messages-responses/messages-stream-to-responses.ts`（873 / 2 = 436.5）与 `routes/messages/api-flows.ts`（1,211 / 4 = 302.8），单看比值无法区分深模块与上帝文件。
3. **Git 时间耦合抓出零 import 隐性共变**（扫描最近 200 次提交、过滤 >25 文件大批量改动，耗时 135.7 ms）：在共变 >= 4 次、耦合率 >= 0.4 条件下检出 6 对无直接 import 的跨子系统共变文件对——`routes/admin/auth/route.ts` <-> `start.ts`（4 次，ratio = 1.00）、`lib/http/messages-safeguards.ts` <-> `routes/messages/handler.ts`（4 次，ratio = 1.00）、`routes/messages/handler.ts` <-> `routes/provider/messages/handler.ts`（4 次，ratio = 1.00）、`routes/messages/safeguards-route.ts` <-> `routes/provider/messages/handler.ts`（4 次，ratio = 0.80）、`lib/token-usage/runtime.ts` <-> `server.ts`（4 次，ratio = 0.67）、`routes/admin/api-keys/route.ts` <-> `start.ts`（4 次，ratio = 0.40）。静态依赖图工具无法发现这类隐性变更放大。

## 四、工具全景与选型矩阵（2026-12-27 快照）

### 1. APOSD 原生确定性分析器：`deterministic-machines/deslop-please`

- **基础事实**：2,110 stars（2026-12-17 活跃），MIT，Rust 单二进制，基于 Tree-sitter 支持 Rust、TS、JS、Go、Python、Swift、Java、Kotlin、C++ 9 门语言，零 LLM，支持 `--allow .deslop-please.allow` 老债基线、`--ignore`、文本/JSON/SARIF 与 `--write-ir`/`--from-ir` JSONL。
- **7 条源码规则（`src/lint/*.rs`）**：
  - `shallow-module`：跳过透传 wrapper 与 trait `impl`，仅统计干活的函数；同时满足暴露数 > `HELD_IN_MIND`（7）、暴露数 >= 隐藏数（`BREAK_EVEN = 1`）且单张认知清单超 7 项才告警，避免误杀深模块或纯类型文件。
  - `field-leak`：针对至少隐藏 1 字段且有 `self` 方法守护状态的 struct，追踪外部写、借用、索引或方法调用（含经由 getter/setter），放行纯值读取以压低误报，并输出 ASCII 扇入图。
  - `tangle`：跨模块或超 7 成员的符号级循环依赖（可抓无文件级 import 环的联合方法）。
  - `module-cycle`（同级模块环）、`wide-directory`（目录成员 > 15）、`long-file`（单文件 > 2,000 行）、`time-in-test`（测试用 sleep 或真实时钟）。
- 同源低星衍生品仅作参考：`olahol/deepmodules`（2 stars）、`echohtp/deslop-please-ts`（1）、`KrzysztofStaron/deslop-please-py`（1）、`PSilvestre/deslopy`（0）、`skarm/deslop-please`（0）。

### 2. 依赖结构矩阵（DSM）、可视化与时间耦合工具

| 工具 | Stars / 授权（2026-12-27） | 语言范围 | 核心形态与 APOSD 对应点 | 边界 |
|---|---|---|---|---|
| **Sonargraph-Explorer** | 经典免费闭源桌面工具（hello2morrow） | Java、Kotlin、Python 3、TS/JS、C#、C++ | 标准二维 DSM 矩阵、循环依赖组、分层指标 | Explorer 免费含商用；架构 DSL 与 CI 门禁需付费 Architect |
| **Structure101** | 已停售（被 SonarSource 收购） | Java 等 | 原经典 DSM 标杆 | 独立产品已停售 |
| **Lattix / Understand / NDepend** | 商业付费（Understand 起价 $100/月按年付） | 多语言 / .NET | 成熟 DSM 与基线对比 | 个人高频审 AI 代码过重 |
| **CodeCharta**（`MaibornWolff/codecharta`） | 613 / BSD-3-Clause | 多语言 | 3D 代码城市 + 分层依赖图 + 时间耦合连线 + Compare 版本对比 | 需 `ccsh` 生成 `.cc.json` |
| **dependency-cruiser** | 7,579 / MIT | JS / TS | 目录级 `archi` 图、Ca/Ce/I 稳定性指标、自定义规则 | 仅 JS/TS |
| **tach** / **import-linter** / **Archy** | 2,912 / 1,308 / 13 | Python | `tach` 强制公开接口；`import-linter` 守分层；`Archy` 支持 `diff --strict`、`coupling` 与 MCP | 仅 Python；`Archy` 尚处早期 |
| **dep-tree** | 1,728 / MIT | TS/JS、Python、Rust、Go | 结构熵值 3D 图 + 规则校验 | 文件级，不算深浅模块或字段泄漏 |
| **code-maat**（`adamtornhill/code-maat`） | 2,666 / Clojure | 语言无关（读 `git log`） | 变更热点与时间耦合 | 纯 CLI 报表，无图形界面 |
| **emerge** / **skott** / **cargo-modules** | 1,210 / 882 / 1,301 | 12 语言 / JS-TS / Rust | 交互依赖图与可见性树 | 百文件以上节点连线仍易密集 |

另查 2025–2026 年新兴 PR/Diff 架构可视化仓库（`mdhUser/diff-viz` 6、`saurabh-oss/archilens` 3、`lukisk/crgraph` 2、`ioleit/nolli` 2、`pablocm90/visual-review` 1、`RaCzKoViC/CodeMap` 0、`polymathik/FlowLens` 0、`aiwithvd/svarupa` 0），目前均处于极早期个人实验阶段，暂不宜作为主力工具依赖。

## 五、未验证边界

- 上述外部工具（`deslop-please`、`CodeCharta`、`Sonargraph-Explorer`、`dependency-cruiser`、`tach`）本轮仅核查源码、文档与元数据，尚未在本机安装实跑。
- `copilot-api/src` 检出的 6 对无直接 import 共变文件仅证实了时间共变，未逐行区分必要路由注册布线（如 `start.ts`）与应重构的信息泄漏。

## See Also

- [graphify 的图谱产物形态与导出限制](graphify-output-surfaces.md) — `graphify-out/` 产物实测与导出阈值
- [codegraph 与 graphify 的分工边界](codegraph-vs-graphify.md) — 代码精确查询与知识图谱漫游的定位区分
- [ub-mode 配套质量工具链](ub-mode-companion-tools.md) — 本机 `crapper`、`dryer`、`mutator`、`uml-viewer` 的行为与限制
- [基本功重排的实证依据、核心矛盾与边界](../software-fundamentals-reading/evidence-contradictions-and-limits.md) — Ousterhout 与 Uncle Bob 路线分歧的实证背景
