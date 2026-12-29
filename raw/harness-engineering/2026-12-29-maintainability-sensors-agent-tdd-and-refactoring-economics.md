# 可维护性传感器、代理环内 TDD、重构经济学与黑板协作一手查证记录

- **Source**: Martin Fowler 博客系列《Exploring Generative AI》第 26–28、31–34 篇原文 + Uncle Bob 2026 公开言论与访谈 + GitHub 仓库源码与文档（`birgitta410/sensors-cli`、`sverweij/dependency-cruiser`、`vladikk/modularity`）+ Hacker News 作者回复 + Cargo / Claude API 官方文档 + Giles Edwards-Alexander 博客
- **Collected**: 2026-12-29
- **Published**: 2026-02-15 至 2026-12-29

## 一、可维护性传感器与静态边界核查（第 26–28 篇）

- **`dependency-cruiser` 语言边界**：直读 `https://github.com/sverweij/dependency-cruiser` 确认仅支持 JS/TS/CoffeeScript/LiveScript；跨语言对位工具包括 Python `tach` / `import-linter`、Java `ArchUnit` 等。
- **`birgitta410/sensors-cli` 源码核实**：直读 `https://github.com/birgitta410/sensors-cli`（Python，`28` stars），采用 Unix domain sockets 的定时轮询守护进程架构，作者仅测过 macOS，尚未解决无人监督自动触发与沙箱可用性问题；值得借鉴的是「报错附极简自纠文案」与「传感器命中率历史统计」两项轻量设计。
- **Uncle Bob 教条指标反噬**：第 28 篇实测 `max-lines` 与 `max-lines-per-function` 窄上限触发 React 组件过度拆碎与 `props drilling`，印证长度、参数个数与圈复杂度只宜作宽松防爆红线。
- **静态工具能力边界 RTFM 纠偏**：
  - 跨文件语义重复：SonarQube Server 10.7/10.8 重复检测基于词法/token 块匹配（CPD），可抓复制粘贴与改变量名的结构克隆，但无法识别语义等价但实现路径不同的跨文件重复；后者需靠周期性 AI 模块化审查（如 `vladikk/modularity`，`726` stars，CC BY-NC-SA 4.0）或人工审阅。
  - 多余抽象层与高扇入枢纽：纯扇入/扇出耦合报表无法区分「上帝类」与「合理的高导入量稳定基础设施枢纽（如共享 schema、统一日志器）」，单喂给 LLM 误报率高。

## 二、重构经济学实验与口径核查（第 31 篇）

- **实验对象与作者背景**：作者 Giles Edwards-Alexander 为 Thoughtworks 欧洲、中东与印度区 CTO；直查原文页面（`https://martinfowler.com/articles/exploring-gen-ai/refactoring-economic-benefit.html`）与作者在 Hacker News（`https://news.ycombinator.com/item?id=49111176`）的回复，未公开项目名与仓库；附录步骤 9 的 `17` 个存储 trait（含 `ThoughtworkerStore`、`PursuitStore`、`SalesforceSyncStateStore`、`PaperStore` 等）表明其为约 `150,000` 行代码（主体约 `120` kLoC Rust + Firestore）的私有内部业务与文献辅助系统。
- **两段机理与关键实测数**：
  - 对象为 `17,155` 行单文件 Rust 数据访问层，经 `15` 步重构变为 `19` 个 Rust 文件。
  - 前半段（第 1–6 步）在单文件内提纯 HTTP 请求、JSON 编解码与内存测试替身，总行数仅由 `17,155` 降至 `16,469`（减少约 `686` 行），单次代表性改动输入估算停在 `15.4` 万至 `17.1` 万区间。
  - 后半段（第 7–15 步）按职责拆出查询、接口、编解码、假数据与按领域划分的存储实现，最终总行数 `16,608` 行（仅减少 `3.2%`），但单次代表性改动输入估算从 `159,564` 降至 `27,360`（节省 `132,204` tokens，降幅 `83%`），证明省 token 机理是「缩小代理读取半径」而非减少总代码量。
- **实验局限与耗时反常**：
  - 测量口径：附录 A 靠子代理自报 `files_read` 字符数除以 `4` 估算输入 token，漏计多轮上下文重发、系统提示词、测试输出与 prompt cache 命中。
  - 数据异常：结果表步骤 5 与 6、步骤 8 与 9、步骤 12 与 13 的六列指标完全一致，且每步仅单次采样。
  - 耗时反常：基线单次改动耗时 `342` 秒，第 15 步重构完成后反升至 `454` 秒（慢 `33%`），步骤 5–6 飙至 `1,353` 秒；作者排查确认为 Cargo 临时构建缓存膨胀拖垮 `cargo test`（对照 The Cargo Book 构建性能指南 `https://doc.rust-lang.org/cargo/guide/build-performance.html` 与 matklad《Fast Rust Builds》`https://matklad.github.io/2021/09/04/fast-rust-builds.html`，同 crate 拆多文件仍属单一编译单元）。
  - `500` 万 token 上限核查：仅结果表 `16` 行测试子代理字符换算之和已达 `2,149,276` tokens（去重三组重复行后为 `1,741,387` tokens），尚未含 `5–6` 小时重构执行与两次 `Opus 4.8` 规划；对照 Claude API 用量文档（`https://fastero.com/blog/claude-api-usage`、`https://platform.claude.com/docs/en/about-claude/pricing`），`input_tokens` 不含 `cache_read_input_tokens`，`500` 万上限大概率剔除了缓存读取。按 `500` 万乐观上限除以单次省 `132,204` 输入 token，需后续对同一数据层做约 `38` 次同类改动才赚回 token（按 Sonnet 5 写作时 `$3/MTok` 单次省 `39.7` 美分，按 2026 年底 `$1/MTok` 仅 `13.2` 美分）。

## 三、代理环内 TDD 与 Uncle Bob 2026 一手原话（第 32 篇）

- **第 32 篇 5 批探索性对照（Birgitta Böckeler，`Sonnet 4.6` 生成、`Opus 4.8` 盲评）**：
  - 仅测「模式 3：完全在无人代理环内逐行 TDD」，对象为小型、中型（3 轮）与较大型绿地纯业务逻辑；小／中型多轮中非 TDD 方案排第 1、2 名，TDD 方案排第 3、4 名；变异测试得分无实质优势。
  - Token 倍数（`pi-coding-agent` `getSessionStats()` 计 `input + output + cacheRead + cacheWrite`）：小型 `8.50x`（`119,815` vs `1,018,245`）、中型 `2.96x`（`736,486` vs `2,181,105`）、大型 `4.89x`（`253,621` vs `1,239,408`）。
  - 同源误读实证：TDD 组同样出现把错误实现锁进测试（如 T2 将 `HEADCOUNT` 计入美元总额）及自我参照校验（T1/T2 拿输出与自身比对）。
- **Uncle Bob（Robert C. Martin）2026 年三处一手公开原话**：
  - 2026-02-15 X 原帖（整理见 `https://androidmalin.com/2026/08/05/uncle-bob-ai/`）："TDD is very inefficient for AIs. Testing is essential for them but not in the micro steps that the three laws of TDD recommend. Principles remain the same but techniques must be adjusted to fit the different 'mind' of the AI. Think of the AI as a highly focused idiot savant with a big short term memory and yet horribly absent minded."
  - 2026-04 视频 *Morning Bathrobe Rant: CRAP*（`https://www.24vids.com/video/morning-bathrobe-rant-crap-p-tw-2047661738456121506`）："Moreover the cognition of an AI is much greater than that of a human. The AI can keep more than 7+-2 simultaneous things in its 'mind'. So what is cognitively complex for us, is relatively easier..."（引用 George A. Miller 1956 米勒定律 `7±2`，即人类短期工作记忆一次最多同时端住约 5 到 9 样东西）。
  - 2026-08-19 直播访谈 *LIVE: Uncle Bob on Software Fundamentals in the Age of AI*（Matt Pocock 主持，提炼见 `https://www.akafred.com/knowledge/docs/extract-uncle-bob-software-fundamentals-age-of-ai.html`）：提炼为核心原则 `impose values, not disciplines`——逐行红绿交替是弥补人类有限短期记忆的脚手架，对代理应放弃强迫微步纪律，改用自动化约束流水线（单元测试、Gherkin 验收、CRAP 复杂度分析与无情变异测试）。
- **两种恐惧区分**：Kent Beck《TDD by Example》强调 TDD 缓解的是存量系统变更与上线恐惧；LLM 与 vibe coding 打消的是陌生技术栈的「开工恐惧」，在未亲读的大体量存量代码里反而可能把恐惧后移并放大成变更恐惧，需要独立于实现代理的预期源（人审场景／外部契约 + 变异测试）兜底。

## 四、黑板系统与第 34 篇对照组及商用边界补充（第 33–34 篇）

- **第 33 篇黑板系统与 `Talwrn`**：黑板系统（Hearsay-II, 1980）与元组空间（Linda, 1986）底层即共享全局状态，依赖原子原语（`out`/`rd`/`in`）、标签松耦合与独立控制调度器（Controller）防写冲突；第 33 篇借高频 Git push 计划文件误打误撞形成的黑板缺少上述护栏并压垮 CI。Giles 博客 `https://overwatering.org/blog/2026/08/talwrn-laying-the-foundation/`（2026-08）记录其拟构建独立黑板工具 `Talwrn`，但尚未公开代码仓。
- **第 34 篇两项边界补充**：
  - 对照组术语澄清：原文 `unharnessed` 并非裸调 HTTP `/v1/responses` API；两组均在隔离 Docker 容器内运行完整 **Codex CLI**，实际对比的是「裸跑 Codex CLI」与「Codex CLI + Specmatic OpenAPI/AsyncAPI 契约与下游 Mock 自检层」。
  - Specmatic 商用边界：核对官方版本对照页 `https://docs.specmatic.io/references/open-source-vs-enterprise` 确认，MIT 开源核心覆盖 OpenAPI 契约测试、Mock 与兼容检查，而第 34 篇实验所使用的 AsyncAPI/Kafka、以及 GraphQL/gRPC/stateful mock 均属企业版付费功能；另账面 `$0.273` 对 `$0.406` 为作者自述排除前期契约编写维护工时与失败返修后的纯生成估算，且未计入 harnessed Luna 平均多出的约 `28` 分钟等待时间（`35 mins` 对 `6 mins 51 secs`）。
