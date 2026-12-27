# APOSD 审查工具补查：公开资料、源码入口与本机原型记录

> Source: GitHub REST API 仓库、贡献者和发版快照；项目 README、声明文件与官方文档（见各节）；本机 Python/Git 只读原型输出
> Collected: 2026-12-27
> Published: Unknown

## 三款候选：采集快照与原文入口

以下元数据来自 GitHub API 快照，贡献数为 API 按账号返回的 `contributions`，与项目的总提交数口径不同。产品交互摘录来自 README 和源文件；本机未安装或运行这三款工具。

| 项目 | 建仓 | 发版快照 | 许可证 | 作者或维护者 |
|---|---|---|---|---|
| `deterministic-machines/deslop-please` | 2026-11-22 | v0.3.0，2026-12-17 | MIT | 首位贡献者 XiangpengHao；本人公开档案为 Xiangpeng Hao，Deterministic Machines, Inc. |
| `ast-metrics/ast-metrics` | 2023-11-03 | v0.45.0，2026-12-16 | MIT | 首位贡献者 Halleck45，Jean-François Lépine；贡献者 API 返回 `('Halleck45', 895)` |
| `MaibornWolff/codecharta` | 2017-03-14 | ana-2.5.0、vis-2.12.0，2026-12-18 | BSD-3-Clause | MaibornWolff Open Source Community（德国） |

- [Deterministic Machines 的公开仓库列表 API](https://api.github.com/orgs/deterministic-machines/repos?per_page=100) 此次返回 `deslop-please`（2,116 stars）及 `sdk`（8 stars，`Deterministic, time traveling agent runtime`）。作者公开档案：[XiangpengHao](https://github.com/XiangpengHao)。
- [AST Metrics 贡献者 API](https://api.github.com/repos/ast-metrics/ast-metrics/contributors?per_page=5)；[Halleck45](https://github.com/Halleck45)；[PhpMetrics](https://github.com/phpmetrics/PhpMetrics)。
- [CodeCharta 发版记录](https://github.com/MaibornWolff/codecharta/releases)；[MaibornWolff 的开源组织](https://github.com/MaibornWolff)。README 快照读取时 GitHub API 返回 614 stars；已有 raw 中的 613 是较早一次采样。

### deslop-please

- [README](https://github.com/deterministic-machines/deslop-please/blob/main/README.md)：`It follows *A Philosophy of Software Design*: deep modules, narrow interfaces.` [Cargo.toml](https://github.com/deterministic-machines/deslop-please/blob/main/Cargo.toml) 声明 Rust Edition 2024、Tree-sitter 及各语言 grammar、Rayon 和 `oxc_resolver`。JS 与 TS 对应的语言解析与模块查找是不同步骤。
- [`src/main.rs`](https://github.com/deterministic-machines/deslop-please/blob/main/src/main.rs) CLI 帮助列出 Rust、TypeScript/JavaScript、Go、Python、Swift、Java、Kotlin、C++（把 TypeScript 和 JavaScript 分开数为 9 门）。`--allow <path> suppress listed existing debt; new errors still fail`；`--update-allow <path> write current diagnostics to <path>`；`--json`、`--sarif` 及 `--write-ir` / `--from-ir`。IR 即统一结构清单，JSONL 为每行一个 JSON 值。基线按诊断过滤，不等同于读取 Git diff。
- [`shallow.rs`](https://github.com/deterministic-machines/deslop-please/blob/main/src/lint/shallow.rs) 在浅模块判定中排除只转发的包装函数。CLI 帮助列出的规则为 `module-cycle, tangle, field-leak, shallow-module, wide-directory, long-file, time-in-test`，未列独立透传告警。其余规则和示例已在较早 raw 保存。

### AST Metrics

- [README](https://github.com/ast-metrics/ast-metrics/blob/main/README.md)：`Add --report-html=<dir> when you want a full report, or --tui to explore the results in a full-screen dashboard.` 文档示例 `ast-metrics analyze /path/to/your/code`、`ast-metrics review --base HEAD`、`ast-metrics review --base main --max-findings 3 src/`、`ast-metrics impact src/store.go` 与 `ast-metrics mcp .`。`review` 文档说明 `new or worsened issues`、默认 `--fail-on=never`、解析失败文件跳过文件指标；`impact --explain` 提供每个结果的一条依赖路径，Go 和 TS 有单列的导出声明检查，不能直接推到每门语言。
- 同一 README：`The cache lives in ast-metrics-review under the Git common directory (usually .git). It can contain identifiers and snippets from private or uncommitted code.` 禁用该缓存的环境变量为 `AST_METRICS_REVIEW_CACHE=off`；架构缓存另有 `AST_METRICS_ARCHITECTURE_CACHE=off`。`baseline` 保存已有规则违规，`lint` 可据此只拒绝新增。
- [go.mod](https://github.com/ast-metrics/ast-metrics/blob/main/go.mod) 声明 Go 1.26.0、`go-tree-sitter`、Bubble Tea、Lipgloss、Pongo2、`mcp-go`；语言 grammar 对应 Go、Python、Rust、TypeScript、Java、C#、C++、PHP、Ruby。Git 热点和总线系数指标与按文件对计算共变属于不同功能。

### CodeCharta

- [README](https://github.com/MaibornWolff/codecharta/blob/main/README.md) 将软件分为 CodeCharta Shell (`ccsh`) 分析端和 Visualization；npm 本机 Shell 路线列 `Node ≥ 22.19 and Java 22 or newer`。可先用 `ccsh analyse`，或用 `unifiedparser`、`gitlogparser repo-scan`、`dependencyparser` 分别产出文件，再用 `ccsh merge`。分析结果可以是 `.cc.json.gz`，由 Web Studio 加载。页面称 `There is no analytics, tracking or telemetry.` 这是维护方的产品声明，非本机抓包结果。
- [展示端依赖声明](https://github.com/MaibornWolff/codecharta/blob/main/visualization/package.json)：`@angular/core: ^22.2.3`、`three: ^0.182.0`、`d3: ^7.9.0`、`electron: 44.9.1`。Shell 为 Kotlin/JVM；上述 Node 与 Java 条件是分析端 npm 安装说明，不是浏览器打开报告的条件。[桌面应用](https://codecharta.com/docs/overview/getting-started/desktop/) 另有入口。
- [依赖解析器](https://codecharta.com/docs/parser/dependency/) 标作 `Experimental`；按文件和声明提供依赖边、环和按图推算的向上边，文档说明它是 DependaCharta 分析的移植。跨语言语义可以取决于解析器：文档举例，Python 名称与 SQL 表不会仅因同名而形成边。推算出来的层级不等于团队规定的层级。
- [Git Log Parser](https://codecharta.com/docs/parser/git-log/)：`The parser follows a file across renames, also on feature branches before they are merged, so renamed files show up once, under their current name.` 在 `repo-scan` 下读仓库历史，写出每文件热度及 `temporal_coupling` 边（文档列阈值 `>=35%`）。[Compare](https://codecharta.com/docs/visualization/user-controls/compare/) 加载两份地图；README 的原文是 `Green grew, red shrank`，颜色描述变化方向。

## 工具范围补查

下表的星数和状态用于记录此次 GitHub API 检索快照，保留已找到的不同机制。工具名链接为项目定位；此表不替代项目版本或运行核验。

| 用途 | GitHub 快照及说明 |
|---|---|
| 找未使用的代码和导出 | [Knip](https://github.com/webpro-nl/knip) 12,915（JS/TS 未使用文件、依赖与导出）；[ts-prune](https://github.com/nadeesha/ts-prune) 2,061（TS 导出）；[Vulture](https://github.com/jendrikseipp/vulture) 5,067（Python 未使用代码）。 |
| 读改动与影响面 | [Fallow](https://github.com/fallow-rs/fallow) 5,603（Rust 实现、面向 JS/TS）；[CodeBoarding](https://github.com/CodeBoarding/CodeBoarding) 2,740（README：`Static analysis extracts code relationships; language models help name and describe the components.`；浏览器可比较两个 `analysis.json`）；[CodeFlow](https://github.com/braedonsaunders/codeflow) 5,975（README：`Works offline — analyze local files without internet`）。 |
| 调用路径 | [AppMap](https://github.com/getappmap/vscode-appland) 162（应用运行时录制）；[AppMap Community](https://appmap.io/pricing) 原文 `For personal projects and student coursework. Noncommercial use only.`；[code2flow](https://github.com/scottrogowski/code2flow) 4,629、[Crabviz](https://github.com/chanhx/crabviz) 1,416（静态调用图）；[VizTracer](https://github.com/gaogaotiantian/viztracer) 7,819（Python 运行轨迹）。 |
| 执行架构边界规则 | [ArchUnit](https://github.com/TNG/ArchUnit) 3,948（Java）；[eslint-plugin-boundaries](https://github.com/javierbrea/eslint-plugin-boundaries) 1,036、[ts-arch](https://github.com/ts-arch/ts-arch) 676、[ArchUnitTS](https://github.com/LukasNiessen/ArchUnitTS) 550；[pytest-archon](https://github.com/jwbargsten/pytest-archon) 94（Python）。 |
| 生成或解释审查图 | [GitDiagram](https://github.com/ahmedkhaleel2004/gitdiagram) 20,705；[PR-Agent](https://github.com/The-PR-Agent/pr-agent) 17,297；[CodeRabbit](https://docs.coderabbit.ai/management/plans) 有云端审查与开源项目计划。 |
| 多语言度量与 Git 历史 | [Git Truck](https://github.com/git-truck/git-truck) 793（Git 可视化）；[ArchGuard](https://github.com/archguard/archguard) 681（Kotlin 架构工作台）；[jscpd](https://github.com/kucherenko/jscpd) 6,755（GitHub 描述含 `220+ languages, Rust engine`）；[Lizard](https://github.com/terryyin/lizard) 2,638（复杂度）；[Hercules](https://github.com/src-d/hercules) 2,810（Git 历史，采集时 `pushed_at` 为 2023-02-07）。 |
| 既有导航器 | [Sourcetrail 原仓](https://github.com/CoatiSoftware/Sourcetrail) 为 archived，采集时 `pushed_at` 2021-12-13；[社区分支](https://github.com/petermost/Sourcetrail) 780，`pushed_at` 2026-12-21；[GitHub repo-visualizer](https://github.com/githubocto/repo-visualizer) 为 archived；[Madge](https://github.com/pahen/madge) 10,198，仍提供 JS 模块依赖图。 |

下列是用 `language-agnostic`、`polyglot`、`pass-through`、`middle man`、架构 diff 等关键词搜到的部分仓库和计数：[`gosuda/sloplint`](https://github.com/gosuda/sloplint) 97、[`parcadei/tldr-code`](https://github.com/parcadei/tldr-code) 41、[`Exey/archscope`](https://github.com/Exey/archscope) 35、[`nikuscs/scanr`](https://github.com/nikuscs/scanr) 10、[`shellfu/sinter`](https://github.com/shellfu/sinter) 3、[`MohamedGamil/MapX`](https://github.com/MohamedGamil/MapX) 2、[`W-Mai/Cha`](https://github.com/W-Mai/Cha) 1、[`pedrohgoncalvess/tukey`](https://github.com/pedrohgoncalvess/tukey) 0、[`stratify-dev/stratify`](https://github.com/stratify-dev/stratify) 0。列表包含相关方向的搜索命中，各仓能力与语言覆盖不能从计数推得。

- [GitKraken 的 2024-05-14 新闻稿](https://www.gitkraken.com/press/gitkraken-acquires-codesee-launches-devex-platform)：GitKraken 宣布收购 CodeSee。[CodeSee 创始人 Shanea Leven 的公告](https://www.linkedin.com/posts/shaneak_update-codesee-has-been-acquired-by-gitkraken-activity-7163970333912289281-p4YG) 另外写到停止商业运营。新闻稿日期是收购公告日期。

### Structure101 与 SonarQube Cloud 的两条独立公告

- [hello2morrow，2024-11-24](https://www.hello2morrow.com/news)：`the tool has been acquired by SonarSource and is not available in its current form anymore`。同一页面 2023-10-03 的 Explorer 公告说免费版移除了 `cycle view` 与 `exploration view`，仍可检出循环依赖组。
- [SonarSource 社区，2026-03-19](https://community.sonarsource.com/t/architecture-is-now-available-for-everyone-on-sonarqube-cloud/179844)：`Architecture is available on all SonarQube Cloud plans, including the Free and Open Source plan.`

## Code Maat：命令、版本与三款历史工具的关系

- [Code Maat README](https://github.com/adamtornhill/code-maat/blob/master/README.md)：Adam Tornhill 称它为分析版本库数据的 CLI，配套 *Your Code as a Crime Scene* 与 *Software Design X-Rays*；`the analyses have evolved into CodeScene`。Clojure 工具可用预编译 JAR、Leiningen 或 Docker，读取导出的 Git、Mercurial、SVN、Perforce、TFS 历史，输出终端或文件报表。README 推荐的 `git2` 导出包含 `--no-renames`。本仓 [书目索引](../../wiki/software-fundamentals-reading/classified-master-reading-index.md) 收录前一本，编号 `B2`。
- [GitHub 发版列表](https://github.com/adamtornhill/code-maat/releases)：本次查到的最新正式发布是 v1.0.4（2023-02-20）；近期五条 [提交 API](https://api.github.com/repos/adamtornhill/code-maat/commits?per_page=5) 自 2024-10-03 到 2025-07-03，标题均与 README、链接或文档分支合并有关。
- [v1.0.4 的 `cmd_line.clj`](https://github.com/adamtornhill/code-maat/blob/v1.0.4/src/code_maat/cmd_line.clj) 列 `--min-revs`（`-n`）默认 5、`--min-shared-revs`（`-m`）默认 5、`--min-coupling`（`-i`）默认 30。由 `-m` 可推知共享修订只有 4 次的文件对会被默认筛掉；本次没有用 JAR 实跑。
- [CodeCharta 的 Code Maat Importer](https://codecharta.com/docs/importer/code-maat/) 接受 Code Maat `coupling` CSV，并将 `degree` 与 `average-revs` 转成 `pairingRate` / `avgCommits`。同一文档另链到不依赖 Code Maat 的 Git Log Parser。两条入口并存；此证据只覆盖数据互通与各自可作共变分析。另见 [CodeCharta #622](https://github.com/MaibornWolff/codecharta/issues/622)，该议题把时间耦合的定义归于 Tornhill 的两本书。[Archy 背景文档](https://github.com/hslee16/Archy/blob/main/docs/BACKGROUND.md) 另列 `change-coupling`，查阅片段未给出源代码或算法继承关系。

## 本机两段只读探针与改名复测

- Python 在内存用标准库 `ast` 解析本仓 `src/agc_sync/`，数顶层公开符号，并检查单条 `return` 转发参数的函数。构造的 `SyncFacade` fixture 有 4 个命中的透传方法。`crapper --no-coverage src/agc_sync` 的输出仅来自真实目录；其中 `_iter_files` 的 CC 为 16，`redact` 的 CC 为 12，覆盖率与 CRAP 均 `N/A`。该次 CLI 调用没有包含内存 fixture。
- TypeScript 原型用 Python 正则识别 `import` / `export`，解析相对路径与 `~/` 别名，按文件与目录分组，再用 `git log` 统计同次提交。样本的 285 个 `.ts` 文件与 1,187 条边是该提取器的输出；目录组双向关系不能当作已核实的文件级调用环。
- 复测命令用 `git log -n 200 -M --name-status`，由新往旧读，使用 Git 判为 rename 的路径记录将旧名接到较新路径。两份结果使用同一批日志，一份不归并旧路径、一份归并。脚本只算当前路径归入 `src/` 的 `.ts` 文件，跳过其中超过 25 个文件的提交；以共变次数除以两文件各自修改次数的较小者，筛共变次数至少 4、比值至少 0.4、不同目录组、无正则提取到的双向任一直接导入。
- 直接输出：`Renames tracked in last 200 commits: 87`；`Without -M rename merge: 6 cross-subsystem zero-import pairs`；`With    -M rename merge: 6 cross-subsystem zero-import pairs`；`Elapsed: 256.3 ms`。六对每对共变 4 次，所算比值依次为 1.00、1.00、1.00、0.80、0.67、0.40，与初查示例一致。耗时来自整个脚本的单次计时。
- 该脚本没有处理所有复杂 Git 文件身份情形，也不是 Code Maat、CodeCharta 或 Archy 的性能或算法对照。共变仅说明这个时间窗口的提交模式，未逐对确认是重复私有知识、必要布线还是其他共同原因。
