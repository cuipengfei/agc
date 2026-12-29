# AI 时代防大泥球（Big Ball of Mud）代码结构审查工具全景与同仓实测（26 款）

> Sources: 2026-12-27 GitHub API 元数据快照、开源项目一手 CI 配置、官方文档与无头浏览器公开样例实测; 2026-12-27 本机 WSL2 在 `copilot-api`（TS）与 `agc`（Python）上的 7 款工具同仓实跑与隔离工作树注入实验
> Raw: [26 款工具盘点、公开采用实证与界面机制核查](../../raw/agent-tooling/2026-12-27-big-ball-of-mud-tools-26-inventory-and-adoption-audit.md); [7 款工具本机同仓实测与控制变量注入记录](../../raw/agent-tooling/2026-12-27-aposd-and-diff-review-7-tools-local-benchmark.md)
> Updated: 2026-12-27

## Overview

在 AI 一次改动几十上百个文件、人类无法逐行通读 diff 的场景下，代码库退化为大泥球（Big Ball of Mud）主要通过三条路径：跨层依赖成环、同批文件隐性共变、以及复制粘贴膨胀。本文归档 26 款相关工具（21 款开源 + 5 款闭源商业）的语言覆盖、检测问题、可视化形态、2026-12-27 活跃度与采用边界，并记录 7 款纯本地零 LLM 工具在 `copilot-api` 与 `agc` 上的同仓盲测与控制变量注入结果，供后续先定度量指标再挑工具时直接查表。

核心实测结论：单靠全仓大图难以在 5 分钟内判断单次大 PR 变好还是变坏。通过人工注入跨层环与复制粘贴检验的日常三件套是 **`ast-metrics`（v0.45.0）+ `@ivlad003/archdiff`（0.9.0，注意其 0 star 极新成熟度风险）+ `jscpd` v5（5.4.4）**；长期硬门禁按语言补 `dependency-cruiser`（JS/TS）或 `tach`/`import-linter`（Python）；`crgraph`（0.6.0）因启发式假环且不认 `tsconfig` 别名被淘汰；`deslop-please`（0.3.0）在含 `workspaces` 的 TS 仓静默跳过根 `src/`，仅作辅助保留。

## 一、7 款本机同仓实测与控制变量注入结果

测试样本覆盖 `copilot-api`（`283a4ba7`）的 59 文件提交 `d2597485`、247 源码文件大合并 `91acc9d8`（633 变更路径）、171 文件区间 `61da785e..HEAD`、纯重命名重构提交 `199039f1` / `a5a63e85`，以及 `agc` 的 Python 区间 `c86dd68..a0b0a45`（11 文件）。控制变量实验在隔离工作树 `/tmp/aposd-eval/r3/wt-edge` 注入两处缺陷：① `src/lib/http/error.ts` 通过 `~/` 别名导入 `src/routes/token-usage/route.ts` 闭合 `src/lib ⇄ src/routes` 环；② 将 `src/services/providers/provider-proxy.ts` 231–262 行复制到新文件 `src/lib/http/eval-pasted-helper.ts`。

| 工具（实测版本） | TS 大改 / Python 耗时 | 注入跨层环 | 注入复制粘贴 | 实测关键命中与暴露短板 | 判定 |
|---|---|---|---|---|---|
| **`ast-metrics`** `v0.45.0` | `review` 3.23 s–7.65 s / 0.54 s | **命中**（`architecture --strict` EXIT 1） | **命中**（报 19 行重复自 `provider-proxy.ts:231`） | 唯一单工具双杀两处注入缺陷；`review` 压老债准。短板：`v0.45.0` 无 `impact` 命令；HTML 加载外网 CDN 与 Gravatar 邮箱哈希；`architecture`/`who-uses` 在 `.git/ast-metrics-architecture/` 留缓存 | **主力（已装）** |
| **`@ivlad003/archdiff`** `0.9.0` | `review` 8.57 s–17.50 s，`impact` 1.66 s，`cycles` 1.24 s / 1.71 s | **命中**（`review --base HEAD` EXIT 1） | 不适用 | 903 文件仅 1 处未解析 import；跟进 `tsconfig` 别名与 `new Worker(new URL("./worker.ts", import.meta.url))` 真环；提供 `impact --changed` 0–100 风险分、免费 DSM 矩阵（`diagram matrix`）和 291 ms 冷启动 `web`（20 视图）。短板：0 star 个人极新项目，根留 `.archdiff/`，重命名按增删计 | **主力候选** |
| **`jscpd` v5** `5.4.4` | 1.03 s–2.37 s / 0.08 s（仅 `src/agc_sync` 47.366 ms） | 不适用 | **命中**（EXIT 1，38 克隆中 1 new） | `--baseline-from-ref` 用临时 worktree 比对去空白/注释/行号指纹，纯重命名 `199039f1` 报 0 克隆；`61da785e..HEAD` 截获 20 个新 TS 克隆。短板：必须带 `--format` 排除 JSON 夹具与测试样板，CI 须先拉齐基线 ref 且禁留 `threshold: 0` | **主力推荐** |
| **`deslop-please`** `0.3.0` | 全仓 6.21 s / 0.15 s | **漏报**（EXIT 0） | 不适用 | 唯一查 APOSD 浅模块与字段泄漏，输出 ASCII 环图，`agc` 零误报。**致命盲区**：`--write-ir` 证实遇到含 `workspaces` 的 TS 仓只扫 `desktop`/`packages`/`website`（343 文件），根 `src/` 扫描数为 0；必须先 `cd` 进仓库根 | **辅助保留（已装）** |
| **`CodeCharta`** `2.5.0` | 全仓 13.54 s / 3.96 s | 未入工作树注入 | 不适用 | 唯一自带 Git 隐性 `temporal_coupling`（2008 条边）与 3D 代码城市全景。短板：`Compare` 仅限 Metric 视图，`Dependencies` 一次只能看单张地图，无法直接 diff 两次提交的新增边 | **低频保留（已装）** |
| **`diff-viz`** `1.12.1` | 0.85 s（59 文件 + 120 下游） / 未单测 | 未入工作树注入 | 不适用 | 扫描最快，依赖拓扑与并排代码 diff 同屏。短板：`meta.reviewOrder` 基本按目录字母序排列，不做风险排序与越界门禁，启本地 hub 并写 `.diff-review-data.json` 与 `~/.diff-viz/` | **备选（读 diff 辅助）** |
| **`crgraph`** `0.6.0` | 18.09 s–18.61 s / 2.42 s | **漏报**（红灯 0，EXIT 0） | 不适用 | 离线单页 HTML 与 `Start here` 前 5 文件排序体验好，可识别文件/符号移动。**致命缺陷**：不解析 `tsconfig` `~/*` 别名漏掉真环；且跨文件调用靠名称启发式猜，在 `91acc9d8` 把只导入 `node:crypto`/`zod` 的 `shared-oauth-document.ts` 误连到桌面端文件，编出 224 文件假环 | **淘汰** |

## 二、26 款工具分类速查表（2026-12-27 快照）

开源仓库 Stars、实现语言、SPDX 许可、建仓与最近推送日期均在 2026-12-27 经 `gh api` 实测拉取。

### 1. 主力候选（3 款，均已实测）

| 工具与仓库 | Stars（建仓 / 最近推送） | 语言覆盖 / 是否语言无关 | 检测什么问题 | 可视化形态 | 推荐理由与主要边界 |
|---|---|---|---|---|---|
| [`ast-metrics`](https://github.com/ast-metrics/ast-metrics) | 186（2023-11-03 / 2026-12-23）· Go · MIT | 9 门语言（Go、Python、Rust、TS、Java、C#、C++、PHP、Ruby） | 函数复杂度退化、新增组件环、代码块拷贝、库波及范围 | 终端摘要、全屏 `--tui`、本地多页 HTML（联网资源） | 唯一单工具双杀注入环与克隆；`ruleset add architecture` 不含环与职责数须显式配置 |
| [`@ivlad003/archdiff`](https://github.com/Ivlad003/archdiff) | 0（2026-10-17 / 2026-11-18）· TS · Apache-2.0 | 8 门（TS/JS、Python、Rust、PHP、Go、Java、C#） | PR 新增跨层边、改动波及风险分、文件/函数环与最小割边、覆盖盲区 | Excalidraw 本地 `web` 画布、Mermaid、免费 DSM 矩阵 | 实测解析精度与视图最全；风险是 0 star 个人极新仓、无外部采用实证 |
| [`jscpd` v5](https://github.com/kucherenko/jscpd) | 6755（2013-05-29 / 2026-12-27）· Rust · MIT | 220+ 门语言（近乎语言无关） | 新增复制粘贴克隆；v5 另附死代码（JS/TS/Py）、复杂度与健康分 | 终端清单、HTML 报告、SARIF | 13 年老牌 Rust 重写单二进制，重命名零误报；需 `--format` 避开 JSON 夹具 |

### 2. 备用、全景体检与语言硬门禁（8 款）

| 工具与仓库 | Stars（建仓 / 最近推送） | 语言覆盖 / 是否语言无关 | 检测什么问题 | 可视化形态 | 定位与边界 |
|---|---|---|---|---|---|
| [`deslop-please`](https://github.com/deterministic-machines/deslop-please) | 2118（2026-11-22 / 2026-12-17）· Rust · MIT | 8 门（Rust、TS/JS、Go、Python、Swift、Java、Kotlin、C++） | APOSD 浅模块、内部字段泄漏、符号纠缠、模块环 | 终端 ASCII 环图与条形图、JSON/SARIF | 单包仓零误报；TS `workspaces` 仓静默跳过根 `src/`，不做全仓兜底 |
| [CodeCharta](https://github.com/MaibornWolff/codecharta) | 614（2017-03-14 / 2026-12-24）· Kotlin · BSD-3-Clause | Git 热点/共变语言无关；源码依赖 17 门语言 | 全仓复杂度热点、Git 隐性时间耦合、分层与环 | 浏览器/桌面 3D 代码城市、分层依赖图、领域词云 | 适合季度盘点与指标 Compare；依赖图不支持双版本 diff |
| [`dependency-cruiser`](https://github.com/sverweij/dependency-cruiser) | 7581（2016-11-20 / 2026-12-27）· JS · MIT | 仅 JS / TS / CoffeeScript | 事前硬拦循环依赖、跨层导入与未声明依赖 | `archi` 目录图、SVG、HTML、Mermaid（`-A/--affected` 追 Git 改动，`--focus` 按正则） | 已核实 TRON Wallet CLI 与 lastminute.com 生产 CI 落地；JS/TS 硬门禁首选 |
| [`tach`](https://github.com/tach-org/tach) | 2912（2024-01-31 / 2026-10-29）· Rust · MIT | 仅 Python | 毫秒级硬拦越界导入、循环依赖与私有模块接口穿透 | 本地导出 GraphViz DOT 图 | Python 硬门禁主力；慎用 `--web`（会将 `tach.toml` 发往远端） |
| [`import-linter`](https://github.com/import-linter/import-linter) | 1308（2019-01-27 / 2026-12-22）· Python · BSD-2-Clause | 仅 Python | 模块独立、分层与禁止导入契约 | 无内建图，纯终端红绿灯 | 已核实 Open edX 与 Dify PR CI；Dify `#49551` 报告缺 `__init__.py` 目录存在漏检 |
| [Nx](https://github.com/nrwl/nx) | 29543（2017-08-11 / 2026-12-25）· TS · MIT | JS/TS + 跨语言 monorepo（Java、Python、PHP 等） | 按 `scope:*`/`type:*` 标签跨语言锁死子项目依赖图 | 浏览器交互 `nx graph` | `@nx/conformance` MIT 开源；仅适合大型多包 monorepo，单仓过重 |
| [ArchUnit](https://github.com/TNG/ArchUnit) | 3948（2017-04-21 / 2026-12-25）· Java · Apache-2.0 | 仅 Java / JVM（另有 .NET 移植 ArchUnitNET） | 把分层方向、禁环与包可见性写成单元测试 | 无内建图，走测试框架报错 | Java 生态最硬约束，非 JVM 栈不适用 |
| [`diff-viz`](https://github.com/mdhUser/diff-viz) | 6（2026-11-16 / 2026-12-09）· JS · MIT | 9 组内置（JS/TS/Vue/Svelte、Py、Go、Java、Kt、C#、Rust、Ruby）+ 自定义正则 | 沿 import 链标出变更文件波及的未改动下游文件 | 本地网页：左清单 + 中拓扑 + 右并排 diff | 0.85 s 最快且图与代码同屏；但不做风险排序与越界门禁，tsconfig 只读仓根 |

### 3. 不建议纳入日常栈（10 款）

| 工具与仓库 | Stars（建仓 / 最近推送） | 语言覆盖 | 检测问题与可视化形态 | 不建议理由 |
|---|---|---|---|---|
| [`crgraph`](https://github.com/lukisk/crgraph) | 2（2026-10-18 / 2026-12-01）· Python · MIT | 6 门（Kt、Swift、TS/JS、Py、Go、PHP） | PR 结构 diff + `Start here` 前 5 文件；离线单页 HTML（不显源码） | 实测既误报（224 文件假环）又漏报（不认 `tsconfig` 别名），淘汰 |
| [CodeBoarding](https://github.com/Codeboarding/CodeBoarding) | 2740（2025-04-08 / 2026-12-25）· Python · MIT | 10+ 门（Py、TS/JS、Java、Kt、Go、PHP、Rust、C#、Dart 等） | 静态分析 + LLM 聚成高层组件变动图；网页图 + PR Mermaid | 依赖 LLM（私有仓需本地 Ollama）；公开 PR #586 需登录，非确定性门禁 |
| [`desloppify`](https://github.com/peteromallet/desloppify) | 4327（2026-02-11 / 2026-10-27）· Python · NOASSERTION（OSNL-0.2） | 29 门语言 | 全仓死代码、重复、复杂度 + LLM 主观打分；无图，终端任务循环 | 不支持纯 PR diff 增量，无图形拓扑，闭源商用需核对许可 |
| [`dep-tree`](https://github.com/gabotechs/dep-tree) | 1728（2022-12-10 / 2026-12-27）· Go · MIT | 5 门（Py、JS/TS、Go、Rust） | 模块粘连度与越界规则；浏览器 3D 力导向熵图 | 仅全仓快照无 PR diff，与已装 CodeCharta 重叠 |
| [Git Truck](https://github.com/git-truck/git-truck) | 793（2022-01-17 / 2026-12-18）· TS · MIT | 完全语言无关（只读 `.git`） | 文件修改热度、单点维护者分布；本地浏览器泡泡图/树图 | 不解析代码依赖；作者 18 人评估中工业仓仅 3/8 发现新信息 |
| [`emerge`](https://github.com/glato/emerge) | 1210（2020-09-10 / 2026-08-07）· Python · MIT | 多语言（完整列表未逐项重核） | 全仓依赖、复杂度与社区聚类；本地 D3 力导向图 | 最近正式版停在 2024 年 7 月，迭代基本停滞 |
| [Graph-It-Live](https://github.com/magic5644/Graph-It-Live) | 64（2025-11-20 / 2026-12-26）· TS · MIT | 多语言（已见 TS/JS，完整列表未逐项核对） | 前后架构 SVG 对比与交互视图点边查文件对 | 与实测胜出的 `archdiff` 定位重叠，PR 侧仅输出静态 SVG artifact |
| [ArchiLens](https://github.com/saurabh-oss/archilens) | 3（2026-05-16 / 2026-12-10）· Python · NOASSERTION | 5 门解析 import（Py、JS/TS、Java、Kt、Go；不含 Rust/C#） | PR 新增/删除/增重模块边；PR 评论 Mermaid 图 | 源码把边聚合为模块权重，图上反查不到文件对；超 30 模块或 40 边跳过画图 |
| [`untangle`](https://github.com/jonochang/untangle) | 0（2026-02-14 / 2026-10-22）· Rust · Apache-2.0 | 4 门（Python、Ruby、Go、Rust） | `libgit2` 对比两版依赖与 SCC 环；终端文本 + DOT 图 | 不支持 TypeScript / JavaScript |
| [Zügel MCP](https://github.com/hello2morrow/zugel) | 1（2026-10-20 / 2026-10-20）· NOASSERTION | 仅 3 门（Java、C#、Python） | 复用 Sonargraph DSL 供 coding agent 写前自查；无图 | 仅覆盖 3 门语言，不支持 TS 与 Go |

### 4. 闭源商业平台（5 款）

| 产品 | 定价形态与厂商 | 语言覆盖 | 检测问题与可视化形态 | 取舍与适用条件 |
|---|---|---|---|---|
| [CodeScene](https://codescene.com/) | CodeScene AB；公开开源免费，私有仓 Standard 18 欧元 / Pro 27 欧元每作者每月；本地 CodeHealth MCP 8 欧元或 9 美元/月 | 30+ 门语言 + 语言无关 Git 历史 | 代码健康度 × Git 热点、隐性变更耦合、PR Delta 拦截；热点圆图 + 耦合弧线 + PR 审查卡片 | 体验最完整，有预算且想一套替代多工具时首选；测试与源码同改会触发共变噪声需手动配过滤 |
| [Lattix Architect](https://www.lattix.com/) | Lattix；企业商业许可，无个人免费版 | 多语言（C/C++、Java、C#、TS、Python 等） | 超大仓库深层循环依赖与构建期规则；DSM 方阵矩阵 | 文件破千、节点连线图糊成毛线球且有预算时才考虑 |
| [Sonargraph-Architect](https://www.hello2morrow.com/products/sonargraph/architect) | hello2morrow；商业许可（免费 Explorer 砍掉核心视图与 DSL） | 8 门（Java/Kt、C#、C/C++、Fortran、Py、Go、TS） | 依赖环、架构违规与技术债；3D 城市 + DSM + 依赖图 | 企业重武器；注意配套 Zügel MCP 仅支持 Java/C#/Python |
| [GitClear](https://www.gitclear.com/blog/annual_ai_code_quality_research_2026_diff_digest_git_ai_diff_viewer) | GitClear；按活跃贡献者商业订阅（精确阶梯未抓取） | 完全语言无关（基于 Git diff） | Diff Delta 滤掉约 97.4% 格式/移动噪声、复制粘贴与短命 churn、Review Depth 分层审阅；趋势看板与 PR 导览（支持本地分组计算） | 专治 AI 大 PR 质量度量，但不画模块依赖拓扑图 |
| [SonarQube Architecture](https://docs.sonarsource.com/sonarqube-cloud/architecture-analysis) | SonarSource；2026 年 12 月文档列 Team（34 美元/月起）与 Enterprise | 常规 45+ 语言，但架构图仅 **5 门**（C#、Java、JS、Py、TS） | 预期架构与实际依赖偏差、循环依赖；云端架构对照图 | 架构图语言面窄且强依赖云端；与 2026-03-19 社区全套餐公告存在时点口径差异 |

## 三、真实采用实证与信号误判边界

1. **硬边界门禁能跑在真实 PR CI 里，但“CI 绿”不等于绝对安全**：TRON Wallet CLI（`dependency-cruiser`）与 Open edX（`import-linter`）均在 PR 阶段拦死跨层导入，lastminute.com 采用逐模块 opt-in + `danger.js` 贴评论；但规则与基线文件可随 PR 修改，通配符例外与缺少 `__init__.py` 目录（Dify `#49551`）都会留盲区。审查大 PR 时必须把规则与基线文件 diff 列为必看项。
2. **全仓热度图与 Git 共变只是优先排查线索，不是大泥球判决书**：CodeCharta 德铁复盘由开发商 MaibornWolff 架构师撰写，文中明言仅凭代码地图无法判断模块划分是否合理；Git Truck 教学案例由作者团队主导且曾把误删重加仓库算成“头号贡献者”，18 人调查中工业仓仅 3/8 发现新信息；CodeScene 访谈与 HN 讨论均指出活跃重构、功能提交下健康分层以及测试与源码同改都会制造预期内高分或共变。
3. **验证边界**：26 款中仅第 1 节 7 款完成本机双仓同台实跑，其余 19 款来自源码、官方文档、公开 PR、论文或无头浏览器公开演示核对；`emerge` 与 `Graph-It-Live` 的完整支持语言清单及 GitClear 精确阶梯价格未单页抓取；`archdiff web` 仅通过无头浏览器 DOM 与交互点击核验冷启动与 20 视图，未做画布像素级视觉评审。

## See Also

- [APOSD 代码结构度量、`graphify` 审码边界与人类审查工具全景](aposd-structure-metrics-and-human-review-tools.md)
- [CodeScene CodeHealth MCP 与 ub-mode 工具对照](code-health-mcp.md)
- [代码智能工具全景与选型](code-intelligence-tool-landscape.md)
- [graphify 的图谱产物形态与导出限制](graphify-output-surfaces.md)
- [WSL 浏览器代码审阅与文件查看工具选型（2026-12-24）](wsl-browser-code-review-viewers.md)
- [《Exploring Generative AI》全系列人物工具与模式库盘点（43 人回扫）](exploring-genai-series-person-tools-catalog.md)
