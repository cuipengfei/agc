# APOSD 代码结构度量、`graphify` 审码边界与人类审查工具全景

> Sources: 本仓 graphify v0.9.112 产物、双仓 Python/Git 原型，2026-12-27；deslop-please、AST Metrics、CodeCharta、Code Maat 等项目源码、官方文档、GitHub API 与发布公告，2026-12-27; 本机 WSL2 在 copilot-api 与 agc 上的 7 款工具同仓实测与隔离工作树注入实验, 2026-12-27
> Raw: [初查：本机产物、双仓原型与工具资料](../../raw/agent-tooling/2026-12-27-aposd-code-structure-metrics-and-review-tools.md); [多语言工具、三款候选与 Code Maat 核查](../../raw/agent-tooling/2026-12-27-aposd-polyglot-tools-deep-profiles-and-codemaat-audit.md); [7 款工具本机同仓实测与控制变量注入记录](../../raw/agent-tooling/2026-12-27-aposd-and-diff-review-7-tools-local-benchmark.md); [26 款工具盘点、公开采用实证与界面机制核查](../../raw/agent-tooling/2026-12-27-big-ball-of-mud-tools-26-inventory-and-adoption-audit.md)
> Updated: 2026-12-27

## Overview

AI 交付改动后，先找接口变宽、跨边界依赖增加或多个文件总得一起改的地方，再打开具体 diff。`codegraph` MCP 可以给 agent 查源码和调用链；本仓 `graphify` 混合图适合探索，缺少人类做结构审查需要的模块与基线视图。优先试跑三款纯本地、零 LLM 的多语言候选：`deslop-please` 查书中的结构坏味道，AST Metrics 查相对基线变差的地方，CodeCharta 把结构、热点和前后变化画出来。语言覆盖以每个解析器为准；Git 共变本身与语言无关。

## 一、本仓 `graphify` 图适合探索，难做结构审查

`graphify-out/graph.json`（v0.9.112）有 16,320 个节点、21,318 条边，其中 `code` 为 2,343 个，占 14.4%。同在 `manifest.py` 的 `FilePair` 与 `Entry` 被分到不同语义社区；这样的聚类有利于跨文件找主题，却不能原样展示模块封装边界。现有输出没有可直接用于审查的接口暴露、字段泄漏或基线增量视图。

这份图的 HTML 在节点上限 5,000 下折叠到 1,347 个社区节点，图形页面依赖 `unpkg.com` CDN；SVG 导出耗时 265 秒，文件为 56,459,877 bytes，并缺失中文字形。`agc-callflow.html` 也沿用了通用模板分节。完整构图报告记载约 3,983 万 input tokens。这些数字只描述本仓混合图与当时的导出设置；[产物专文](graphify-output-surfaces.md)记录具体入口。

## 二、哪些信号能算，哪些要读代码

| 审查问题 | 程序能提供的线索 | 人要决定什么 |
|---|---|---|
| 有没有循环、反向依赖、重复或透传 | AST（按语言语法组织的源码结构）、有向依赖图与引用计数 | 反向依赖是否违反团队边界，包装层有没有独立职责 |
| 模块有多深，有没有信息泄漏 | 暴露函数数量、外部字段操作、各模块经常一起改的记录 | 调用者要理解多少业务规则，共变是否源于重复私有知识 |
| 抽象是否通用、错误能否按正常结果定义 | 签名、异常路径和用法位置 | 入口语义、错误边界、注释与命名是否足够清楚 |

对外函数少、实现代码多，这两个容易统计的数字只能提示「可能是深模块」。类型声明和常量文件可能对外名字很多却很容易用；一个什么都往里塞的文件也可能只暴露少数入口。`crapper` 提示复杂度与覆盖率，`dryer` 找重复，`mutator` 测断言是否约束行为。只为降低复杂度分数把内聚逻辑拆成透传层，会增加阅读跳转；结构规则与测试度量各自提供线索。

依赖结构矩阵（DSM）把同一批模块放在行和列，交叉格记录从行模块到列模块的依赖。线条不会相互遮挡；模块很多时仍要先按目录或系统边界分组。Git 时间耦合看另一件事：哪些文件经常在同一次提交一起改，即便代码图里没有直接的边。最终应打开具体提交查原因。

## 三、本机两组只读原型观察

### Python：函数复杂度和透传分别测什么

| 输入 | 结果 |
|---|---|
| `crapper --no-coverage src/agc_sync` | `_iter_files` 的 CC 为 16，`redact` 为 12；覆盖率与 CRAP 均 `N/A` |
| Python `ast` 探针检查同一真实目录 | `policy.py` 没有命中单跳转发规则；以本探针口径计算的行数 / 公开符号为 79.5 |
| 同一探针检查内存 `SyncFacade` fixture | 4 个方法全命中只转发参数的规则；该 fixture 未传给 `crapper` |

探针只识别单条 `return` 中直接转发了足量原参数的函数。这个小实验分别展示复杂度信号和透传形状，未测 `crapper` 会怎样报告这份样例。

### TypeScript：目录依赖与改名归并

Python 正则提取 `copilot-api/src` 内相对路径与 `~/` 别名导入。285 个 `.ts` 文件得到 1,187 条内部导入边；压缩到 41 个目录组后有 252 条目录有向边、11 对双向目录组关系。组间双向依赖可引导读者下钻，不等于已经查到文件级调用环。

用 `SLOC / export` 排序，`lib/types/responses.ts` 为 569 / 81 = 7.0，而 `routes/messages/api-flows.ts` 为 1,211 / 4 = 302.8。数字可以用来挑样本，不能单凭高低确定深浅。

复测取 `git log -n 200 -M --name-status`，从较新的提交往回，把 Git 识别为 rename 的旧路径归到较新路径。脚本只算归入 `src/` 的 `.ts` 文件，跳过其中超过 25 个文件的提交；以共变次数除以两文件各自修改次数的较小者。以共变至少 4 次且比值至少 0.4 筛选时，检测到 87 条改名，归并前后仍各有 6 对不同目录组、未匹配到直接导入的文件对，每对共有 4 次共同修订。复测脚本单次总耗时 256.3 ms。大批量迁移、必要路由注册和重复知识都可能产生共变，需逐对区分。复跑时应记录历史窗口、路径归并、分母与阈值。

## 四、按审查问题选工具

| 想找什么 | 相应工具 | 关键限制 |
|---|---|---|
| 浅模块、字段访问、符号纠缠 | `deslop-please` | 源码规则给出形状线索；没有独立透传告警 |
| 增量复核、沿依赖找影响 | AST Metrics；按语言也可看 Fallow | 导出与依赖解析能力随语言而异 |
| 架构图、共变、版本地图 | CodeCharta | 依赖解析为 Experimental；Compare 比较地图指标 |
| 分层准入、循环与接口边界 | `dependency-cruiser`、`eslint-plugin-boundaries`、`ts-arch`、`ArchUnitTS`（JS/TS）；`tach`、`import-linter`、`pytest-archon`（Python）；ArchUnit（Java） | 先定义实际模块与允许方向 |
| 未使用代码或导出 | Knip / Fallow（JS/TS）；Vulture（Python） | 库消费者与动态入口要另查 |
| 实际运行路径 / 静态调用导航 | AppMap、VizTracer / `code2flow`、Crabviz | 录制受运行路径限制，静态图受语言解析限制 |
| Git 历史和热点 | Git Truck、Code Maat、Hercules | 语言无关；单看历史无法读出接口 |

**还可交叉查看。** ArchGuard 是多语言架构工作台，jscpd 查重复，Lizard 查复杂度和参数；`dep-tree`、`emerge`、`skott`、`cargo-modules`、Madge 提供不同粒度的依赖导航。Sonargraph-Explorer 可检出循环依赖组；hello2morrow 公告称免费版移除了 `cycle view` 和 `exploration view`。Lattix、Understand、NDepend 是商业桌面方案，其中 NDepend 面向 .NET。按「透传方法」「多语言结构 diff」等关键词，也找到 `sloplint` 等小型项目；搜索命中与星数用来发现候选，不能裁定谁覆盖得更全。

**图、录制与叙述各有所长。** CodeFlow 可在浏览器选本地文件看文件依赖。CodeBoarding 先静态抽关系，再用 LLM 给组件命名和描述；可以比较两份分析，但不满足零 LLM。GitDiagram、PR-Agent 与 CodeRabbit 属相邻的图或 PR 审查工具。Sourcetrail 原仓及 GitHub `repo-visualizer` 已归档；本次采样时社区分支 `petermost/Sourcetrail` 仍有推送。 [CodeSee 创始人](https://www.linkedin.com/posts/shaneak_update-codesee-has-been-acquired-by-gitkraken-activity-7163970333912289281-p4YG)另行公布停止商业运营；[GitKraken](https://www.gitkraken.com/press/gitkraken-acquires-codesee-launches-devex-platform)于 2024-05-14 发布收购公告。AppMap Community 的当前定价页仅列个人项目、学生作业和非商业使用。

**两则独立公告。** [hello2morrow](https://www.hello2morrow.com/news) 于 2024-11-24 称 Structure101 已被 SonarSource 收购，且原形态不再提供。[SonarSource 社区](https://community.sonarsource.com/t/architecture-is-now-available-for-everyone-on-sonarqube-cloud/179844) 于 2026-03-19 宣布 SonarQube Cloud 全部套餐均可使用 Architecture 功能，包括 Free 和 Open Source。

> **Status: Disputed**
>
> 2026-03-19 社区公告称 SonarQube Cloud 全部套餐（含 Free 和 Open Source）可用 Architecture；但 2026 年 12 月官方文档将 Architecture 归在 Team（34 美元/月起）和 Enterprise 套餐，且架构图仅支持 C#、Java、JS、Python、TS 五门语言。私有仓接入前需在控制台核对当前套餐权限。

### Code Maat 什么时候值得保留

Adam Tornhill 为《Your Code as a Crime Scene》和《Software Design X-Rays》配套开发 Code Maat。它读导出的版本库历史，输出 CSV；不读源码，也没有图形界面。它仍适合已有 CSV 流程或需要 Git 以外的版本库分析。作者在 README 指向后续演进的 CodeScene；本次查到的最新正式版为 v1.0.4（2023-02-20），近期可见提交以 README 为主。前一本书见[书目索引](../software-fundamentals-reading/classified-master-reading-index.md)。

CodeCharta 有两条路：用自己的 Git Log Parser 扫仓库，或把已经算好的 Code Maat CSV 导入地图。Archy 的文档也提到共变分析。三者的共变公式、过滤与改名口径应分别核查。Code Maat v1.0.4 默认 `-n 5 -m 5 -i 30`，分别约束文件修订、共同修订与耦合百分比。按共同修订默认门槛，本机原型的六对各只有 4 次，会被该项筛掉；这是源码推断，本机没有运行 JAR。README 推荐的 `git2` 导出还显式用了 `--no-renames`，与本机归并旧路径的实验设定不同。

## 五、三款本地候选：从命令到人看到的结果

### `deslop-please`：在终端找结构告警

Xiangpeng Hao 是 GitHub API 所列首位贡献者，项目由 Deterministic Machines 维护。发版快照为 v0.3.0。README 明说遵循 Ousterhout 的深模块、窄接口思想。分析端用 Rust、Tree-sitter 和 Rayon 扫源码，JS/TS 的模块路径交给 `oxc_resolver`。内置解析覆盖 Rust、TS、JS、Go、Python、Swift、Java、Kotlin、C++；静态运行，无须模型或执行业务代码。

CLI 的七条规则分别处理浅模块、字段泄漏、符号依赖纠缠、模块环、目录过宽、文件过长，以及测试使用真实时钟。浅模块规则跳过纯转发后统计函数暴露情况；字段泄漏规则关心外部对内部状态的操作。终端文字可带 ASCII 关系图，同一次检查也可输出 JSON 或 SARIF。`--write-ir` / `--from-ir` 可交换统一的模块、符号与关系清单，格式是每行一条 JSON；给其他语言接入仍需自己的解析和映射。

接入已有项目时，先审查一次全量结果，再用 `deslop-please --update-allow .deslop-please.allow` 保存准备接受的旧告警。后续跑 `deslop-please --allow .deslop-please.allow`，查看其余告警及位置。这一步按诊断基线过滤，不计算 Git diff；也不出浏览器架构总图。维护组织的公开仓库列表另有 `sdk`，定位为可回放的 agent 运行时。

本机 0.3.0 实测确认必须先 `cd` 进目标仓根目录执行（位置参数仅接受包或模块名，仓外传路径以退出码 2 失败）；`agc` Python 0.15 s 零误报；但在含 `workspaces` 的 `copilot-api` 注入测试中漏报了 `src/lib → src/routes` 反向环，`--write-ir` 证实其仅扫描 `desktop`、`packages`、`website` 三个子包共 343 文件，根 `src/` 扫描数为 0。

### AST Metrics：先看这次改动，再追波及范围

核心作者 Jean-François Lépine（`Halleck45`）也做过 PhpMetrics。发版快照为 v0.45.0。工具由 Go 与 Tree-sitter 采集结构指标，Bubble Tea/Lipgloss 提供全屏终端 TUI，Pongo2 生成静态 HTML；同一个 CLI 还有可选 MCP 入口。语法解析覆盖 Go、Python、Rust、TS、Java、C#、C++、PHP、Ruby；各语言提供的精细影响结果不同。

未提交改动可用 `ast-metrics review --base HEAD`：默认给建议，列新增或恶化的复杂度、耦合等发现，解析失败的受改动文件会另列。用 `ast-metrics impact --explain` 沿依赖看可能受影响的文件与测试；Go 和 TS 的导出声明检查不应外推到每种语言。想看全仓，用 `ast-metrics analyze . --tui` 或 `ast-metrics analyze . --report-html=report`。需要存量基线和固定规则时再用 `baseline` / `lint`。

README 明说 `review` 缓存在 Git 公共目录下的 `ast-metrics-review`，可能留有未提交代码的标识符和片段。需要跳过该缓存时设 `AST_METRICS_REVIEW_CACHE=off`。其复杂度、耦合与 Git 热点有助于定位，和 APOSD 专用的浅模块/字段规则、按文件对计算的 Git 共变是不同指标。

> **Status: Outdated** (2026-12-27)
>
> 本机 `go install` 编译实测 v0.45.0 证实四处与主分支 README 的差异：① `impact` 子命令尚未进入 v0.45.0（已发布为 `review`、`architecture`、`who-uses`、`analyze`、`lint`、`baseline`、`mcp`）；② 二进制中无 `AST_METRICS_REVIEW_CACHE`，且设 `AST_METRICS_ARCHITECTURE_CACHE=off` 仍会在 `.git/ast-metrics-architecture/` 写入缓存（不脏 `git status`）；③ `ruleset add architecture` 仅补耦合与可维护性阈值，未启用 `no_community_cycles`（社区间环）与 `max_responsibilities`，需在 `.ast-metrics.yaml` 显式配置；④ `--report-html` 虽存在本地磁盘，但页面加载 Tailwind、jsDelivr 与 Google Fonts 外网资源并向 `www.gravatar.com` 请求 Git 提交者邮箱 MD5 头像，纯离线或敏感私有仓应改用 `--tui` 或 `--report-json`。

### CodeCharta：采集成地图，再用浏览器或桌面查看

德国 MaibornWolff 的开源项目，2017 年建仓；分析端发版快照 ana-2.5.0，展示端 vis-2.12.0。Kotlin/JVM 的 `ccsh` 读源码与 Git，生成地图文件；npm 安装 Shell 的说明要求 Node ≥ 22.19 和 Java 22 或更新。Angular、Three.js、D3 的展示端可在 Web Studio 或 Electron 桌面版使用，这两项帮浏览地图的人无需直接操作 JVM Shell。维护者声明不上传数据或采集遥测，本机未抓包验证。

从 `ccsh analyse` 开始，或分别跑源码、Git 与依赖解析后合并；用 Web Studio 的文件入口加载 `.cc.json.gz`。Metric View 把文件画成楼，选择面积、高度和颜色分别显示体积、复杂度与热度。Dependency View 在地图包含相应数据时可看环和推算出的反向边；若要判定违反团队规定，仍需拿它与明示的允许方向对照。Git Log Parser 可追踪改名并给出时间耦合边。前后各做一份地图，用 Compare 查看指标上升或下降：绿色为增长、红色为缩减，颜色不代表好坏。官方文档与无头浏览器实测（vis-2.12.0）确认 `Compare` 仅限 Metric 视图，`Dependencies` 视图一次只能看单张地图，无法直接 diff 两次提交的新增依赖边。

## 六、首轮试跑结果与 26 工具扩展对照

三款候选均已完成本机全局安装与双仓只读试跑（`deslop-please 0.3.0`、`ast-metrics v0.45.0`、`ccsh 2.5.0`），并与新补入的 `@ivlad003/archdiff 0.9.0`、`jscpd 5.4.4`、`diff-viz 1.12.1`、`crgraph 0.6.0` 完成同仓大改动及控制变量注入盲测。`ast-metrics` 是唯一单靠自身同时拦截人工注入跨层环与 19 行复制粘贴的工具（`architecture --since HEAD --strict` 退出码 1）；`deslop-please` 在单包仓准确但在含 `workspaces` 的 TS 仓静默跳过根 `src/`；`CodeCharta` 全仓 13.54 s 生成 1371 叶子与 2008 条时间耦合边，更适合季度全仓盘点而非单次 PR 快审。完整 26 工具分类表、7 工具横向实测与控制变量对比见[AI 时代防大泥球代码结构审查工具全景与同仓实测（26 款）](ai-era-big-ball-of-mud-review-tools-catalog.md)。

## See Also

- [AI 时代防大泥球（Big Ball of Mud）代码结构审查工具全景与同仓实测（26 款）](ai-era-big-ball-of-mud-review-tools-catalog.md)
- [《A Philosophy of Software Design》精读：深模块、设计取舍与事实核查](../software-architecture/aposd-critical-synthesis-and-fact-checks.md)
- [graphify 的图谱产物形态与导出限制](graphify-output-surfaces.md)
- [codegraph 与 graphify 的分工边界](codegraph-vs-graphify.md)
- [ub-mode 配套质量工具链](ub-mode-companion-tools.md)
- [基本功重排的实证依据、核心矛盾与边界](../software-fundamentals-reading/evidence-contradictions-and-limits.md)
- [《Exploring Generative AI》全系列人物工具与模式库盘点（43 人回扫）](exploring-genai-series-person-tools-catalog.md)
