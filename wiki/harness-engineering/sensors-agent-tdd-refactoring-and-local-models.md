# 编码代理的质量传感器、环内 TDD、重构经济学与本地模型边界

> Sources: Martin Fowler 博客系列《Exploring Generative AI》第 26–34 篇（2026-04 至 2026-10）；Robert C. Martin（Uncle Bob）2026 公开言论与访谈；Qwen3.6-35B-A3B 官方博文、Qwen3-Coder-Next 技术报告与 Google DeepMind Gemma 4 页面（2026）；Giles Edwards-Alexander 博客与 Hacker News 回复；Cargo / Claude API 官方文档
> Raw: [可维护性传感器、代理环内 TDD、重构经济学与黑板协作一手查证记录](../../raw/harness-engineering/2026-12-29-maintainability-sensors-agent-tdd-and-refactoring-economics.md); [消费级本地编码模型可行性、MoE 内存误区与 2026 一手基准对照](../../raw/harness-engineering/2026-12-29-local-coding-models-viability-and-moe-benchmarks.md)
> Updated: 2026-12-29

## 概览

本文汇总精读《Exploring Generative AI》后半程（第 26–34 篇）时独立核查的五组跨会话工程结论：可维护性传感器的静态边界、巨型文件重构的 token 经济学与耗时反常、代理环内 TDD 的局限与 Uncle Bob 2026 年转向、多代理黑板协作的共享状态护栏，以及消费级本地编码模型的能力断层与 MoE 内存纠偏。逐章阅读记录存于仓库 `reading/exploring-generative-ai/`，此处只留可跨项目复用的事实与验证边界。

## 一、可维护性传感器与静态工具能力边界

- **目录依赖门禁跨语言边界**：直读 `sverweij/dependency-cruiser` 确认仅支持 JS/TS/CoffeeScript/LiveScript；Python 侧对应 `tach` / `import-linter`，Java 侧对应 `ArchUnit`。
- **`birgitta410/sensors-cli` 源码核实**：Python、`28` stars，基于 Unix domain sockets 的定时轮询守护进程，仅测过 macOS，尚未解决无人监督自动触发与沙箱可用性；更值得吸收的是「报错附极简自纠文案」与「传感器命中率历史统计」两项轻量模式（完整工具化实现见 [全系列人物工具盘点](../agent-tooling/exploring-genai-series-person-tools-catalog.md) 中的 `Habit Hooks` 与 `Warp`）。
- **机械指标反噬**：第 28 篇实测 `max-lines` 与 `max-lines-per-function` 窄上限诱发 React 组件过度拆碎与 `props drilling`，印证长度、参数数与圈复杂度只宜设宽松防爆红线。
- **静态分析的硬边界（RTFM 核对）**：SonarQube Server 10.7/10.8 重复检测基于词法/token 块匹配，抓不到语义等价但实现不同的跨文件重复；纯扇入／扇出耦合报表也无法区分「上帝类」与「合理的高导入量稳定基础设施枢纽（如共享 schema、统一日志器）」，仍需低频 AI 模块化审查（如 `vladikk/modularity`，`726` stars，CC BY-NC-SA 4.0）或人工判断。

## 二、重构经济学：读取半径缩减 vs 成本与耗时反常

第 31 篇（Giles Edwards-Alexander，Thoughtworks 欧洲、中东与印度区 CTO，私有约 `150,000` 行应用，主体约 `120` kLoC Rust + Firestore，未公开源码仓）对单个 `17,155` 行 Rust 数据访问层做了 `15` 步重构，拆成 `19` 个文件：

- **真正省 token 的机理是缩小读取半径，而非减少代码量**：前半段（第 1–6 步）在单文件内提纯 HTTP、JSON 与假数据底座，总行数仅降至 `16,469`（少约 `686` 行），输入估算停在 `15.4` 万至 `17.1` 万；后半段（第 7–15 步）按职责划清目录边界后，总行数 `16,608`（仅少 `3.2%`），但单次局部改动输入估算由 `159,564` 跌至 `27,360`（省 `132,204` tokens，降幅 `83%`）。
- **三处度量缺口与耗时反常**：
  - 附录 A 靠子代理自报 `files_read` 字符数除以 `4` 估算，漏计多轮上下文重发、系统提示词、测试输出与缓存命中；且结果表步骤 5/6、8/9、12/13 六列指标完全重复，每步仅单次采样。
  - 单次改动耗时由基线 `342` 秒反升至第 15 步 `454` 秒（慢 `33%`），步骤 5–6 飙至 `1,353` 秒，实查根因为 Cargo 临时构建缓存膨胀拖垮 `cargo test`（同 crate 拆多文件仍属同一编译单元）。
  - `500` 万 token 上限核查：仅 `16` 行测试子代理字符换算之和已达 `2,149,276` tokens（去重三组重复行后为 `1,741,387` tokens），不含 `5–6` 小时重构执行与两次 `Opus 4.8` 规划；对照 Claude API 文档，`input_tokens` 不含 `cache_read_input_tokens`，`500` 万上限最可能剔除了缓存读取。即便按该乐观上限与单次省 `132,204` tokens 算，仍需后续约 `38` 次同类改动才赚回 token 成本（按 Sonnet 5 写作时 `$3/MTok` 单次省 `39.7` 美分，按 2026 年底 `$1/MTok` 仅 `13.2` 美分）。

## 三、代理环内 TDD、Uncle Bob 2026 转向与「独立预期源」

- **无人环内微步 TDD 得不偿失**：第 32 篇 5 批绿地纯业务逻辑探索实验（`Sonnet 4.6` 生成、`Opus 4.8` 盲评）显示，小／中型多轮中非 TDD 排名常高于 TDD、变异得分无实质优势，而 `pi-coding-agent` 累计 token（含 `cacheRead`）达小型 `8.50x`（`119,815` vs `1,018,245`）、中型 `2.96x`（`736,486` vs `2,181,105`）、大型 `4.89x`（`253,621` vs `1,239,408`）。
- **Uncle Bob 2026 年三处一手原话**：2026-02-15 X 原帖称 `"TDD is very inefficient for AIs. Testing is essential for them but not in the micro steps that the three laws of TDD recommend."` 并形容 AI 有 `"a big short term memory"`；2026-04 CRAP 视频指出 `"The AI can keep more than 7+-2 simultaneous things in its 'mind'"`（突破 George A. Miller 1956 米勒定律的 5–9 项人脑工作记忆上限）；2026-08-19 Matt Pocock 访谈总结为 **`impose values, not disciplines`**——放弃逼代理走迁就人类工作记忆的微步仪式，改用确定性约束流水线（单元测试、Gherkin 验收、CRAP 与变异测试）。
- **防需求误读与自洽测试靠「独立预期源」，不靠代理自己做 TDD**：第 32 篇 TDD 组同样出现把错误实现锁进测试（T2 将 `HEADCOUNT` 计入美元总额）与自我参照校验；只要测试与实现出自同一代理的同一轮理解，先写测试还是后写测试都挡不住同源误读。同时需区分两种恐惧：LLM 与 vibe coding 消除的是陌生技术栈的「开工恐惧」，未必消除 Kent Beck 说的存量系统「变更与上线恐惧」，后者仍需独立于实现代理的预期源（人审场景、外部契约 + 变异测试）兜底。

## 四、多代理黑板协作的共享全局状态护栏

黑板系统（Hearsay-II, 1980）与元组空间（Linda, 1986）底层即共享全局状态，靠原子原语（`out`/`rd`/`in`）、标签松耦合与独立控制调度器（Controller）避免并发写冲突。第 33 篇借高频 Git push 计划文件误打误撞形成的黑板缺少上述护栏并压垮 CI；作者后续在 2026-08 博文记述拟抽离独立黑板工具 `Talwrn`，但尚未公开代码仓，脱离 Git 后的代码／状态漂移与噪音清理仍待解。

## 五、消费级本地编码模型可行性与 MoE 内存纠偏

- **MoE 内存误区纠偏**：第 29 篇原文将 `35B` MoE 误述为比 `35B` 稠密模型明显更省内存，并猜测 `64GB` 机器质量更高源于「加载了更多专家」。实际推理时 MoE 全部总参数权重均须驻留内存，活跃参数只节省内存带宽与计算量，且每次激活专家数由架构固定，不随主机内存动态变化。
- **2026 一手编码基准断层（对比第 30 篇消费级 `48GB`/`64GB` RAM、`4BIT`/`Q_4_KM`、`64K` 窗口实测）**：

| 模型 | 架构与参数 | LiveCodeBench v6 | SWE-bench Verified | Terminal-Bench 2.0 |
| --- | --- | --- | --- | --- |
| `Qwen3.6-35B-A3B` | MoE，`35B` 总参 / `3B` 激活 | `80.4%` | `73.4%` | `51.5%` |
| `Qwen3-Coder-Next` | MoE + 混合注意力，`80B` 总参 / `3B` 激活 | 未列同口径 | `70.6%`–`71.3%` | 未列同口径 |
| `Gemma 4 31B` | Dense，`30.7B` | `80.0%` | `52.0%` | `42.9%` |
| `Gemma 4 26B-A4B` | MoE，`26B` 总参 / 约 `4B` 激活 | `77.1%` | `17.4%` | `34.2%` |

`Qwen3.6-35B-A3B` 官方 SWE-bench 成绩在 `200K` 上下文下测得；消费级 `48GB`–`64GB` 内存、Q4 量化与 `64K` 窗口下，`45GB` Q4 权重的 `Qwen3-Coder-Next` 在追问时叠加 KV cache 顶穿 `64GB` 崩溃，`Gemma 4 26B-A4B` 在代理脚手架下 Tool Decathlon 仅 `12.0%`（与第 30 篇自动化评测 `3/3` 全败一致）。因此四款模型均不适合替代云端旗舰担任主力端到端代理，仅适用于离线合规或前沿模型先出精确方案后的单文件轻量执行。

## See Also

- [《Exploring Generative AI》全系列人物工具与模式库盘点（43 人回扫）](../agent-tooling/exploring-genai-series-person-tools-catalog.md)
- [Behavioral Harness 的成本收益实验](behavioral-harness-cost-experiment.md)
- [双层循环操控模型](dual-loop-steering-model.md)
- [Mutation testing、test oracle 与 invariant](../software-testing/mutation-testing-oracles-and-invariants.md)
