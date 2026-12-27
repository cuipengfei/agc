# AI 时代 Big Ball of Mud 代码结构审查工具：26 款工具盘点、公开采用实证与界面机制核查

> Source: 2026-12-27 GitHub API 元数据快照、开源项目一手 CI 源码与公开 PR、官方文档、无头浏览器公开样例实测及社区反例检索
> Collected: 2026-12-27
> Published: 2026-12-27

## 一、21 个开源工具仓库 GitHub API 元数据快照（2026-12-27）

通过 `gh api repos/<owner>/<repo>` 现场拉取（字段：仓库、Stars、主实现语言、SPDX 许可、建仓日期、最近推送日期、是否归档）：

| 仓库 | Stars | 实现语言 | SPDX 许可 | 建仓日期 | 最近推送 | Archived |
|---|---:|---|---|---|---|---|
| `ast-metrics/ast-metrics` | 186 | Go | MIT | 2023-11-03 | 2026-12-23 | false |
| `Ivlad003/archdiff` | 0 | TypeScript | Apache-2.0 | 2026-10-17 | 2026-11-18 | false |
| `kucherenko/jscpd` | 6755 | Rust | MIT | 2013-05-29 | 2026-12-27 | false |
| `deterministic-machines/deslop-please` | 2118 | Rust | MIT | 2026-11-22 | 2026-12-17 | false |
| `MaibornWolff/codecharta` | 614 | Kotlin | BSD-3-Clause | 2017-03-14 | 2026-12-24 | false |
| `mdhUser/diff-viz` | 6 | JavaScript | MIT | 2026-11-16 | 2026-12-09 | false |
| `lukisk/crgraph` | 2 | Python | MIT | 2026-10-18 | 2026-12-01 | false |
| `git-truck/git-truck` | 793 | TypeScript | MIT | 2022-01-17 | 2026-12-18 | false |
| `gabotechs/dep-tree` | 1728 | Go | MIT | 2022-12-10 | 2026-12-27 | false |
| `CodeBoarding/CodeBoarding` | 2740 | Python | MIT | 2025-04-08 | 2026-12-25 | false |
| `saurabh-oss/archilens` | 3 | Python | NOASSERTION | 2026-05-16 | 2026-12-10 | false |
| `magic5644/Graph-It-Live` | 64 | TypeScript | MIT | 2025-11-20 | 2026-12-26 | false |
| `peteromallet/desloppify` | 4327 | Python | NOASSERTION | 2026-02-11 | 2026-10-27 | false |
| `jonochang/untangle` | 0 | Rust | Apache-2.0 | 2026-02-14 | 2026-10-22 | false |
| `glato/emerge` | 1210 | Python | MIT | 2020-09-10 | 2026-08-07 | false |
| `sverweij/dependency-cruiser` | 7581 | JavaScript | MIT | 2016-11-20 | 2026-12-27 | false |
| `tach-org/tach` | 2912 | Rust | MIT | 2024-01-31 | 2026-10-29 | false |
| `import-linter/import-linter` | 1308 | Python | BSD-2-Clause | 2019-01-27 | 2026-12-22 | false |
| `nrwl/nx` | 29543 | TypeScript | MIT | 2017-08-11 | 2026-12-25 | false |
| `TNG/ArchUnit` | 3948 | Java | Apache-2.0 | 2017-04-21 | 2026-12-25 | false |
| `hello2morrow/zugel` | 1 | - | NOASSERTION | 2026-10-20 | 2026-10-20 | false |

注：`saurabh-oss/archilens`、`peteromallet/desloppify`（OSNL-0.2 许可，个人及开源公司免费，闭源商业需核对条款）、`hello2morrow/zugel` 在 GitHub API 中返回 `NOASSERTION`。

## 二、5 款闭源商业工具公开信息摘要

1. **CodeScene**（`https://codescene.com/`）：CodeScene AB（Adam Tornhill，Code Maat 商业演进版）。覆盖 30+ 门语言 + 语言无关的 Git 历史热点与隐性变更耦合（Change Coupling），提供 PR Delta Analysis（`https://codescene.io/docs/guides/pr-integration/integrate-into-ci-cd.html`）与本地运行的 CodeHealth MCP。公开开源项目免费；私有仓 Standard 18 欧元/作者/月起、Pro 27 欧元/作者/月起；单独 CodeHealth MCP 为 8 欧元或 9 美元/月。
2. **SonarQube Architecture**（`https://docs.sonarsource.com/sonarqube-cloud/architecture-analysis`）：SonarSource 商业产品。常规代码扫描支持 45+ 门语言，但 Architecture 视图仅支持 5 门语言：C#、Java、JS、Python、TS。2026 年 12 月官方文档将其归在 Team（34 美元/月起）和 Enterprise 套餐；与 2026-03-19 社区公告（称 Free 与 Open Source 均可用）存在时点与口径差异，私有仓接入前需在控制台核实。
3. **Lattix Architect**（`https://www.lattix.com/`）：商业纯本地桌面软件，无个人免费版。主打 DSM（Dependency Structure Matrix，依赖结构矩阵），覆盖 C/C++、Java、C#、TS、Python 等多语言，用于超大仓库（上千文件节点连线图糊成一团时）查看循环依赖与构建期架构规则门禁。
4. **Sonargraph-Architect**（`https://www.hello2morrow.com/products/sonargraph/architect`）：hello2morrow 商业纯本地桌面软件。覆盖 8 门语言：Java/Kotlin、C#、C/C++、Fortran、Python、Go、TS，提供 3D 代码城市、DSM 矩阵、依赖图与架构 DSL。免费版 `Sonargraph-Explorer` 移除了 `cycle view`、`exploration view` 等核心视图与 DSL。配套的 Zügel MCP（`https://github.com/hello2morrow/zugel`）目前仅解析 3 门源码语言：Java、C#、Python，不支持 TS 与 Go。
5. **GitClear**（`https://www.gitclear.com/blog/annual_ai_code_quality_research_2026_diff_digest_git_ai_diff_viewer`）：商业按活跃贡献者计费的 Git diff 质量分析平台（完全语言无关，不画模块依赖图）。核心指标 Diff Delta 过滤约 97.4% 的空白、移动与批量替换噪声行，给删除旧代码最高权重（最高 25 分），对复制粘贴记零分或负分；追踪块级重复率、短命返工（churn）与超 1000 Diff Delta 的超大 PR；2026 年新增按审阅重要度分层的 Review Depth，并支持在本地计算 commit 分组评估，不要求上传源码。精确阶梯价格页未单页抓取。

## 三、真实项目 CI 采用实证与独立体验反例

### 1. 硬边界门禁的一手 CI 链与盲区

- **TRON Wallet CLI（`dependency-cruiser`）**：
  - PR 触发 `https://github.com/tronprotocol/wallet-cli/blob/6e6e21f30a23afe9477d7a9ab98e334cdb89c47e/.github/workflows/ts-ci.yml#L76-L80`，在 `ts/` 执行 `npm run depcruise`（`dependency-cruiser ^17.4.3`）。
  - 规则文件 `https://github.com/tronprotocol/wallet-cli/blob/6e6e21f30a23afe9477d7a9ab98e334cdb89c47e/ts/.dependency-cruiser.cjs#L68-L107` 将 `no-circular`、domain 依赖 application/adapters/bootstrap、application 依赖 adapters/bootstrap 及入站 adapter 依赖出站 adapter 设为 `error`。
  - 项目测试 `ts/test/depcruise/rules.test.ts` 与基线脚本 `ts/scripts/check-depcruise-baseline.mjs` 拒绝已修复却未清理的陈旧基线条目及重复条目；该提交时基线文件 `.dependency-cruiser-known-violations.json` 为空数组。局限：规则和基线文件可随 PR 修改，脚本未对比目标分支禁止基线扩容。
- **Open edX（`import-linter`）**：
  - PR 与 merge queue 触发 `https://github.com/openedx/openedx-platform/blob/1ab564dec51f5453f94b4f53e10c42a5be103e70/.github/workflows/lint-imports.yml#L3-L8` → `Makefile` → `lint-imports`。
  - `https://github.com/openedx/openedx-platform/blob/1ab564dec51f5453f94b4f53e10c42a5be103e70/pyproject.toml#L703-L715` 声明 `lms` 与 `cms` 独立契约（`type = "independence"`），另有分层契约（`L825-L848`）。旧违规放进 `ignore_imports`，部分条目带通配符，匹配范围内新增依赖未必被拦截。
- **Dify 漏检反例（`import-linter`）**：
  - Dify 在 `.github/workflows/style.yml` 运行 `import-linter` 并维护 `api/.importlinter`；但未关闭 issue `https://github.com/langgenius/dify/issues/49551` 报告在 `import-linter 2.15` / `grimp 3.17` 下，缺少 `__init__.py` 的目录导致漏检（报告者维护竞品导入检查工具，存在利益关联；本次未复现）。
- **lastminute.com 移动团队复盘（`dependency-cruiser`）**：
  - 2026-04-13 公开复盘 `https://technology.lastminute.com/how-we-enforce-architecture-boundaries-at-scale-on-our-app/`：大型 React Native 仓库采用逐模块 opt-in（每个 feature 目录下放 `architecture.rules.js` 并收口到单一 `index.ts` barrel 入口），CI 跑 `dependency-cruiser` 并用 `danger.js` 在 MR 贴出违规评论；团队同时承认并非所有模块都已纳入。

### 2. 热度图与 Git 共变工具的独立经验与反例

- **CodeCharta 德铁项目复盘（非独立第三方）**：MaibornWolff 架构师 Andreas Blunk 2025 年文章 `https://www.heise.de/hintergrund/CodeCharta-Software-Qualitaet-anschaulich-visualisieren-als-Stadtlandschaft-10320888.html?view=print` 记录德铁项目多时点跟踪复杂度、测试覆盖与架构规则，规则违规数从 797 降至 321（同时 `online-push` 组件增加 75 条）。作者明确说明组件汇总依赖项目专用脚本，且**仅凭代码地图无法判断模块划分是否合理**；作者受雇于开发公司 MaibornWolff。
- **Git Truck 评估论文（作者团队主导）**：
  - 教学案例 `https://mircealungu.com/docs/assets/papers/22-Git-Vis-4Edu.pdf`（v1.0.3）：在两名硕士生 Maths Camp 仓库中揪出深层高频修改的大文件（同时管界面、数据库查询与调度）；但同论文反例显示一次“主要贡献者”结果源自学生误删并重加整个仓库。
  - 18 人评估调查 `https://mircealungu.com/docs/assets/papers/22-Git-Truck.pdf`：分析工业仓库的受访者中仅 3/8 表示发现了新信息。
- **CodeScene 工业访谈与社区反例**：
  - 三产品 10 人工业访谈预印本 `https://arxiv.org/html/2607.01850v1#S4.SS1`（两名作者属 CodeScene）：高分热点文件可能因位置孤立被降级，活跃重构本身也会暂时抬高风险分。
  - CodeScene 社区用户发帖 `https://community.codescene.com/p/how-to-avoid-change-coupling-warnings-for-test-files` 反映测试文件与被测源码同改产生大量预期内共变警告，官方回复须在项目配置 `Change Coupling Filters` 手工配排除规则。
- **HN 共变与复杂度阈值反例**：
  - `https://news.ycombinator.com/item?id=8753174`：按功能提交时，即使分层正确，UI 视图、逻辑与测试本就会一起变化——共变是排查线索，不等于坏耦合。
  - `https://news.ycombinator.com/item?id=29367687`：硬性复杂度阈值曾逼迫团队为了过检查而不合理拆分代码。

## 四、关键机制、源码核对与公开样例界面实测

- **`dependency-cruiser`（`sverweij/dependency-cruiser` `bin/dependency-cruiser.mjs`）**：
  - `-A, --affected [revision]`：仅包含自指定 Git revision（默认 `main`）以来改动的模块以及所有能到达它们的上游传递依赖方（等价于 `--reaches "$(watskeburt main)"`）。
  - `-F, --focus <regex>` 与 `--focus-depth <number>`：按路径正则筛模块及其直接邻居，不是按 Git 差异筛选。
  - `--baseline [file]` 与 `--ignore-known [file]`（默认 `.dependency-cruiser-known-violations.json`）管理存量违规基线。
- **`jscpd` v5（`kucherenko/jscpd` `v5.4.4` 源码）**：
  - `rust/crates/cpd/src/baseline_ref.rs`：`--baseline-from-ref <ref>` 用 `git worktree add --detach` 在临时工作树扫描基准分支并比较指纹，结束后清理临时 worktree；若浅克隆缺 ref 直接报错退出（CI 需 `fetch-depth: 0` 或 `git fetch origin main`；官方静态镜像 `ghcr.io/kucherenko/jscpd:5` 不含 `git`）。
  - `rust/crates/cpd-reporter/src/baseline.rs`：指纹仅哈希两个重复片段的代码 token（去空白、去注释、去首尾行外侧上下文），行号移动、文件重命名、重缩进与注释修改均不改变指纹。
  - README 明确警告：`.jscpd.json` 中不要留 `threshold: 0`，否则整树重复率门禁仍会因存量老克隆判失败；应只留 `--baseline-from-ref origin/main --fail-on-new-clones 0`。
- **CodeCharta（官方文档 + 无头浏览器实测 `v2.12.0`）**：
  - 官方文档 `https://codecharta.com/docs/visualization/user-controls/compare/` 与 `https://codecharta.com/docs/visualization/user-controls/dependency-view/` 明写：`Compare` 属于 Metric 视图，用于对比两版地图指标增减；`Dependencies` 视图一次只显示单张地图，进入前须退出 Compare。
  - `ccsh dependencyparser`（Experimental）支持 17 门语言：Java、Kotlin、C#、C/C++、Go、Python、PHP、TypeScript、JavaScript、Vue、Delphi、Rust、Dart、Swift、Angular 模板、SQL、VBA；会解析 tsconfig/jsconfig 与 vite/webpack/vue.config 别名，但跨语言不连边（除 Java/Kotlin、TS/JS/Vue/Angular、C/C++ 各自共享名称空间外）。
  - 无头浏览器实开公开样本 `https://codecharta.com/visualization/app/index.html?file=codecharta_visualization.cc.json.gz&file=codecharta_analysis.cc.json.gz&currentFilesAreSampleFiles=true` 截图确认：Dependencies 视图默认折叠顶层目录并附红灯徽章，需双击展开并在 Inspector 查 `Cycles`/`Upward` 及复制路径，不展示源码正文。
- **`@ivlad003/archdiff`（`0.9.0` 源码与真实 PR #1）**：
  - 支持 8 门语言：TypeScript、JavaScript、Python、Rust、PHP、Go、Java、C#。
  - 真实 PR #1（`https://github.com/Ivlad003/archdiff/pull/1#issuecomment-6981495790`）输出新增 import 与函数级调用对（如 `chrome/src/panel.ts#look → chrome/src/target.ts#resolve`）。源码 `src/diff.ts:150-189` 确认任意 diff 边只记录 from/to 文件对（规则违规则可定位到 import 行）。
  - README 确认支持 `new Worker(new URL("./worker.ts", import.meta.url))` 等 URL 动态加载边、tsconfig `paths`/`baseUrl`/`rootDirs`/`extends`、以及 `diagram matrix`（DSM）、`cycles`（带最小割边 `cut: N import`）、`impact --changed`（0–100 风险分）、`web`（Excalidraw 画布 + Code tab）、`mcp`。
- **`crgraph`（`v0.6.0` 源码 + 公开演示无头浏览器实测）**：
  - 支持 6 门语言：Kotlin、Swift、TypeScript/JavaScript、Python、Go、PHP；刻意不显示源码。
  - 公开演示 `https://lukisk.github.io/crgraph/demo/report.html` 实点确认：左侧点击红灯 `Rule violated` 可在右侧定位 `:feature:checkout → :feature:catalog`，`Story view` 输出 `Start here` 前 5 个优先审阅文件及理由（源码 `src/crgraph/overview.py:181` 按 `red*5 + yellow*2 + min(users,20)*0.5 + ...` 排序）。
  - README 明写类与函数调用无类型信息、按名称与 import 启发式匹配；源码 `src/` 检索 `tsconfig` 返回 0 命中。
- **`diff-viz`（`1.12.1` / 文档 `1.13.0`）**：
  - `docs/languages.md` 列出 9 组内置语言（JS/TS/JSX/TSX/Vue/Svelte、Python、Go、Java、Kotlin、C#、Rust、Ruby）+ `.diff-viz/languages.json` 自定义正则语言；tsconfig 只读仓库根目录，不处理 `extends` 与 monorepo 子包，超过 15000 文件截断。左侧清单 + 中间依赖/影响拓扑 + 右侧并排 diff；后台起本地 hub 并写 `.diff-review-data.json`（写入 `.git/info/exclude`）与 `~/.diff-viz/`。
- **其他未实测开源候选关键限制**：
  - **CodeBoarding**（`CodeBoarding/CodeBoarding`）：静态分析 + LLM 聚类（支持 Python、TS/JS、Java、Kotlin、Go、PHP、Rust、C#、Dart/Flutter，预览 C++/CUDA）；无头浏览器实测 README 的公开 PR #586 提示无分析需登录，免登录仅能看首页 PR #558 缩略图与数个预分析公开仓地图。
  - **ArchiLens**（`saurabh-oss/archilens` `v0.19.1`）：支持 Python、JS/TS、Java、Kotlin、Go（不解析 Rust/C# import）；直读 PR #23（`https://github.com/saurabh-oss/archilens/pull/23`）画出新增/删除/增重模块边，但源码 `dependencies.py:284-318` 将边聚合为模块对与权重，PR 图无法反查文件对；`diff_report.py:24-60` 在超过 30 个模块或 40 条边时跳过画图。
  - **Graph-It-Live**（`magic5644/Graph-It-Live` `1.27.0`）：支持前后架构 SVG 与交互视图点边查文件对（PR #842 展示 cal.com 历史截图），PR Action 侧输出为静态 SVG artifact；完整支持语言列表未逐项核对。
  - **Desloppify**（`peteromallet/desloppify`）：29 门语言，机械扫描 + LLM 主观打分持久化到 `.desloppify/`，定位全仓除债循环，不支持纯 diff 增量，无图形拓扑。
  - **`dep-tree`**（`gabotechs/dep-tree`）：Python、JS/TS、Go、Rust；浏览器 3D 力导向熵图 + `.dep-tree.yml` 规则；仅全仓快照，无 PR diff。
  - **`emerge`**（`glato/emerge`）：多语言 D3 力导向依赖图与社区聚类，最近正式版停在 2024 年 7 月（完整支持语言列表未逐项重核）。
  - **`untangle`**（`jonochang/untangle` `0.4.0`）：Python、Ruby、Go、Rust（不含 TypeScript/JavaScript）；通过 `libgit2` 直接 diff 两版依赖与 SCC 环。
  - **`tach`**（`tach-org/tach`）：Python 专用（Rust 实现），公开宣称 NVIDIA、PostHog 采用；`tach show --web` 会把 `tach.toml` 发往远端生成图（HN `https://news.ycombinator.com/item?id=43174041` 有隐私讨论）。
  - **Nx**（`nrwl/nx`）：JS/TS + 跨语言 monorepo（Java、Python、PHP 等），`@nx/conformance` 为 MIT 开源；需引入整套 Nx workspace。
  - **ArchUnit**（`TNG/ArchUnit`）：Java / JVM（另有 .NET 移植 ArchUnitNET），把架构规则写成单元测试，无内建可视化。
