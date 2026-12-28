# Blood 与 Rattle：AI 时代两门新系统语言的工程验证与形式化证明路线

> Sources: Anomaly (`anomalyco/blood` README & `.github/SECURITY.md`), 2026-12-27/28; HOL (`hol.org/blog/blood-packages`), 2026-12-27; Nexuain & JP Caparas / Sulat 基准复测, 2026-12-23/24; Anthropic (`anthropics/rattle` README & `THREAT_MODEL.md`), 2026-12-17/28; `anthropics/rattle#221` 与 Alex Ber 技术审读, 2026-12-19; OpenCode / Anomaly / Blood 背景核查, 2026-12-14
> Raw: [Blood 开源文档、安全公告与基准复测](../../raw/software-factory/2026-12-28-blood-lang-open-source-docs-security-and-benchmarks.md); [Anthropic Rattle 仓库说明、威胁模型与外部审计](../../raw/software-factory/2026-12-28-anthropic-rattle-release-architecture-and-threat-model.md); [OpenCode Rust 客户端过渡与 Anomaly/Blood 背景](../../raw/opencode/2026-12-14-opencode-rust-clients-rune-and-native.md)
> Updated: 2026-12-28

## 概览

2026 年 12 月，Anomaly 开源 `anomalyco/blood`（Kit Langton 主导，MIT 协议，截至 2026-12-28 已有 `17.8k` stars、最新 `v0.0.25`），Anthropic 开源 `anthropics/rattle`（Sujay Jayakar 发布，Apache-2.0，截至 2026-12-28 已有 `33.9k` stars、单提交 `3237c14` 研究预览）。两门语言均将 Rust 视为系统编程与验证能力的参照系，试图解决 LLM 大规模写代码后的速度与正确性瓶颈，但选择了两条截然相反的工程路径：Blood 用快速增量检查、编译期依赖注入（`needs`/`provide`）、属性缩减测试与有限状态模型检验压低验证反馈环成本；Rattle 试图把程序逻辑、MIR 形式语义、自举 O3 后端乃至 `x86-64` Linux 机器模型全链条塞进依赖类型证明助手 AnTT 中，以数学证明消灭未定义行为。两者的公开文档、安全公告与外部复测同时表明：两条路线在 2026 年底都远未成熟，前者存在所有权检查器漏洞、未审计加密栈与 7 条刚披露的供应链/工具链安全通告，后者则受限于庞大的可信计算基（TCB）、未验证前端、自举期 `--unproved` 构建以及主证明内核的可靠性缺陷。

## 定位与仓库现状对照

| 维度 | Blood (`anomalyco/blood`) | Rattle (`anthropics/rattle`) |
|------|---------------------------|------------------------------|
| 发起方与协议 | Anomaly（`@kitlangton`、`@thdxr` 等 `15` 位贡献者），MIT | Anthropic（`@antsujay` / Sujay Jayakar），Apache License 2.0 |
| 仓库状态（2026-12-28） | `17.8k` stars、`732` forks、`5,288` commits、`7` 个发布版本（最新 `v0.0.25`，2026-12-27） | `33.9k` stars、`2.9k` forks、`466` 个未关闭 issues、`1` 次提交（`3237c14`）、`0` 个发布版本 |
| 维护与外部 PR 策略 | 持续发版，欢迎 issue 与私报漏洞，明确拒绝外部 PR | 明确标注「研究预览，不维护且不接受贡献」 |
| 编译目标与平台 | 原生代码 + WebAssembly；macOS 15+ Apple Silicon、Linux x86-64/arm64（`glibc 2.27+`、`Clang 16+`）、Windows 10/11 x86-64（`0.x` 实验态） | 仅支持无 `glibc` 的 `x86-64` Linux（要求 `x86-64-v3` 与 `Linux 6.18` 行为假设） |
| 构建、包管理与缓存 | 自带 `blood` CLI、`package.blood` / `workspace.blood`、锁文件、`hol.org/blood-lang` 社区目录；`v0.0.23` 起缓存移至 `~/.cache/blood` | 假定 Bazel 单仓（monorepo）构建，无包注册表 |
| 内存与契约验证方式 | 编译期所有权检查（无 GC、无生命周期参数，存在已知缺口）；`requires`/`ensures` 仅在运行时检查，非数学证明 | Rust 风格类型与借用检查；`requires`/`ensures` 与 `#[total]` 转为 AnTT 对 MIR 的编译期证明义务 |
| 典型真实工程信号 | 自举编译器（`3.6 million` 行）、`pkg/` 内置大批库、Blood Hex（`4.0.0-beta.8` / `4.0.0-beta.9`）公测 | 表达式编译器、已验证 `zlib`、已验证光线追踪器、`230,000`+ 条 Mathlib 定理与可启动 Linux 的 `x86-model` |

## Blood：工程反馈环、测试原语与安全边界

Kit Langton 于 2026-06-19 曾在 Effect 播客分享将 TypeScript Effect 体系引入 OpenCode 的实践，并于 2026-11-07 公布 `blood`（`blood-lang.org`），提出 6 个月内用 Blood 重写 Anomaly 大部分项目的目标。开源后的实际代码库大幅修正了早期传闻（详见既有条目中的过时标注），其核心设计围绕三件事展开。

### 1. 增量反馈环与自带全家桶

- **增量检查与测试跳过**：`blood check` 复用既有检查结果，`blood test` 跳过结果不可能变化的用例。官方 README 记录在 Blood 自身 `3.6 million` 行代码库中，修改编译器函数里的单行代码后增量检查约耗时 `0.2 seconds`。
- **工具链一体化与编辑器集成**：单一 `blood` 命令覆盖构建、检查、lint、测试、基准测试、性能分析、包管理与 LSP，自带 VS Code、Zed、Neovim、Sublime Text 支持以及面向 coding agent 的 `skills/blood/` 指令；项目锁定编译器版本时工具链会自动拉取对应版本。
- **庞大的一方包与 WebAssembly 体积**：除 `std/` 外，`pkg/` 直接内置终端/UI（`ui`、`tui`、`terminal`、`vt`、`motion`、`ui.web`）、数据库（`sql`、`bsqlite`、`pg`、`redis`、`kv`）、网络与可观测性（含 `@derive(http.Api)` 自动生成路由与客户端及 `http.Call.Loopback` 内存回环测试的 `http`、`grpc`、`jsonrpc`、`otel`、`metrics`）、数据格式（`toml`、`yaml`、`csv`、`cbor`、`msgpack`、`proto`、`md`）、压缩归档（`std.compress`、`lz4`、`xz`、`snappy`、`zip`、`tar`）、文本与多媒体模块（`regex`、`diff`、`fuzzy`、`syntax`、`image`、`audio`、`color`、`math`）；`apps/` 包含 `bgrep`、`bfd`、`bjq` 等工具（早期 2026-12-21 README 还列出 `bdu`、`bawk`）。WebAssembly 基准模块经 `wasm-opt -Oz` 与 gzip 压缩后为 `52,093 bytes`，比对应 Rust 版本的 `71,464 bytes` 小 `25%` 到 `27%`（项目说明该数据仅覆盖这 `6` 个负载）。

### 2. 编译期效应注入、属性缩减与确定性并发

- **服务能力即函数签名**：函数通过 `needs { std.sys.Fs }` 显式声明依赖服务，调用方或测试通过 `provide { std.sys.MemFs }` 注入内存实现，编译器在编译期静态解析服务调用，无需运行时虚表或手工 mock。
- **属性测试缩减与有限状态模型检验**：内置 `std.Tape` 生成随机输入并自动缩减反例。例如 `page_count(rows) = rows / 25` 在 `random.pick(1000)` 上断言 `page_count(rows) * 25 >= rows` 时，以 seed `0` 运行会把失败用例从 `535` 行缩减到 `1` 行并给出 `--replay` 复现命令（`assertion_failed: 0 < 1`）；此外 `verify` 库可对有限状态模型遍历全部可达状态。这类测试把日常错误发现成本压到极低，但采样与有限状态边界依然无法等价于全域数学证明（例如 `random.pick(1000)` 仅覆盖小区间输入，不会触达 `u64` 乘法溢出边界）。
- **结构化并发与确定性调度**：任务支持 `race`、并行与超时，作用域退出前强制等待子任务结束；测试时通过 `provide { std.tasks.Tasks.Deterministic }` 接管虚拟时钟，使 `std.time.millis(40)` 与 `std.time.millis(10)` 的竞态完全可复现。

### 3. 安全模型、`std.Unsafe` 与 7 条披露漏洞

`.github/SECURITY.md` 明确划出了 Blood `0.x` 早期预发布阶段的真实边界：

- **并非「无 `unsafe`」**：不安全内存操作需要 `std.Unsafe`，仅允许 `std`、编译器以及声明 `ffi` 的本地包使用；外部下载包即使开启 `allow_ffi` 也不能在 Blood 代码中直接使用 `std.Unsafe` 构造或解引用裸指针。但 `allow_ffi: true` 允许包执行原生代码并拥有主程序全部权限，因此并非沙箱。
- **三处明确的生产禁区**：所有权检查器处于早期 pre-alpha 且仍会放行部分不安全程序；`requires` 与 `ensures` 仅在运行时检查，不构成证明；`std.Map` 采用可预测哈希（处理不可信键必须换用 `std.SecureMap`）；`std.crypto`、`BLAKE3` 与 `pkg/tls` 等密码学/TLS 组件均未经审计（官方建议生产环境前置 Caddy、nginx、HAProxy 或 Cloudflare，连 `blood update` 本身都调用 `curl` 或 `gh` 而非 `pkg/tls`），且 `arm64`、`--dev` 构建与 Argon2 缺少动态恒定时间 CI 检查。
- **工作区能力限制边界**：在用户自己的工作区中，`caps` 仅当对应包自身的 `package.blood` 声明了该限制时生效，且不限制调用方主动传入的服务。
- **2026-12-27 集中披露的 7 条 GHSA**：由 `kitlangton` 公开，涵盖 3 条高危与 4 条中危漏洞，集中暴露在克隆不可信仓库检查、链接器 `@rpath`、远端包覆盖受信任运行时辅助函数、编译期代码执行、Git commit 钉死漂移、名为 `objc` 的包跨线程共享未同步内存以及 `main` 失败时泄露私有字段与 `std.Redacted` 值（编号：`GHSA-hx98-jqvw-jc2w`、`GHSA-jg86-mxm3-g2xj`、`GHSA-6hgx-547f-566m`、`GHSA-6hmg-c4g4-8mvr`、`GHSA-xmp2-4vp4-q4ch`、`GHSA-rwhq-j9vj-42q8`、`GHSA-fpr7-g92f-9774`）。

### 4. 官方基准与第三方独立复测

官方收据与第三方复测（Nexuain 2026-12-24 梳理与 JP Caparas / Sulat 2026-12-23 在 BLOOD `0.0.19` 上的复测）揭示了「比 Rust 快」口径背后的条件依赖：

- **构建与 BVR-41 历史收据**：`bench/receipts/build.json`（2026-12-17，BLOOD `0.0.5`）记录冷 `cargo build --release` 耗时 `96.38 s`、增量 `52.27 s`。同期 BVR-41 基准（项目已标注为待重跑的历史记录）显示 BLOOD 对调优后的 Rust + `mimalloc` 基线几何均值为 `0.894×`（胜 `26 of 41`，总计 `529.73 ms` vs `570.92 ms`），最大劣势为 `u64_to_str`（`75.03 ms` vs `47.03 ms`，慢 `1.595×`）。
- **CSV 基准的算法归因**：2026-12-17 单核 Linux x86-64 上测试 `251.7 MB` CSV 的 `5` 个负载，无 `unsafe` 的 `pkg/csv` 对朴素 Rust（`Vec<String>` 加 UTF-8 校验，`1,560.87 ms`）快 `8.54×`，但换成相同算法的 Rust 实现后差距缩小到 `1.17×`；命令行计数工具 `bcsv --no-headers` 相对 `rust_csv_cli` 快 `4.94×`（`106.29 ms` vs `524.90 ms`）。
- **Sulat 跨模型与回译对照实验**：2026-12-23 在 `4`-core `16 GB` RAM Ubuntu 24 虚拟机上让 6 个 AI 模型在 `40`-minute 限时内把 Rust `bbtree` 移植到 Blood，结果 `2` 个模型胜过原 Rust 实现；但把这两个胜出方案按同样数据结构忠实回译回 Rust 后，Opus 方案在两门语言中速度接近，Astra 方案则按键类型分化（数值键 Blood 快约 `15%`，文本键 Rust 快 `1.8` 倍）。Sulat 另测得 `bjq` 相对 `jq` 为 `1.2×`（远低于归因给 Anomaly 的 `3.9×`），并指出 `bgrep` 主页数据来自 Apple M5 Max 且未公布测试方法。

## Rattle：端到端机器码证明、威胁模型与外部审计

Anthropic 对 Rattle 的核心论点是：当 LLM 承担大部分编码工作后，更强模型可以替人类补全复杂实现的形式化证明，因此应把正确性保障推到底层可执行字节码。仓库打包了四个子目录：`rattle/`（类 Rust 依赖类型语言、MIR 语义与自举 O3 后端）、`antt/`（基于笛卡尔立方类型论的证明助手 AnTT）、`x86-model/`（Lean 与 AnTT 双实现的 x86 处理器与 Linux 6.18 形式模型）以及 `skills/`（面向 coding agent 的 2 份 Agent Skills）。

### 1. 架构机制与演示成果

- **前端受信任、MIR 起证明**：函数用 AnTT 书写 `requires`/`ensures` 契约并用 `#[total]` 标记必终止且不 panic。以 README 的 `Vec::at` 为例，调用方在编译期证明 `index < length self.now` 后，函数体内直接走 `unsafe` 指针偏移而省去运行时边界检查。前端将源码降级为 MIR 并把契约提升为 MIR 证明义务，经验证的自举 O3 后端必须证明编译出的 x86 Linux 可执行文件保持 MIR 语义。
- **令人瞩目的演示边界**：已验证 `zlib` 用 `3` 套实现满足同一份 `500`-line 规范且证明了内联 AVX-512 汇编，在预热 AMD Zen 5 整文件解压（无流式模式、无预设字典）初测中比 `libdeflate` 快 `1.5x`；但 Alex Ber（2026-12-19）指出，在冷态 `4 KB` 数据块上同一实现比 `libdeflate` 慢 `3x` to `5x`。另包括已验证表达式编译器、从实数物理方程一路证到浮点/SIMD/多线程的光线追踪器、翻译校验超 `230,000` 条定理的 Mathlib 移植、未经同行评审的 `1.4 GB` 广义黎曼猜想（GRH）AnTT 证明项，以及能在 `4` 核上启动 Linux 并运行嵌套虚拟机、GCC、Python、带 JIT 的 Java、nginx、Doom 乃至运行 Lean 自检的 `x86-model`。
- **编译速度目标与现实落差**：README 写的「调试构建比 Rust 快 `10x`」与「增量模式编辑到二进制低于 `100ms`」均属长期设计目标，并非已测基线；Alex Ber 报告在 `12`-core 机器上完整首次构建需 `4` to `6 hours`。

### 2. `THREAT_MODEL.md` 中的 7 层 TCB 与已知破洞

Rattle 的威胁模型文档极为坦诚地列出了证明链条之外的全部假设，值得与宣传语对照阅读：

- **7 个未证明的可信组件（TCB）**：`AnTT`（内核、elaborator 与缓存）、`The front end`（源码到 MIR 降级与契约解析）、`The definitions`（MIR 语义、程序逻辑、后端定理陈述与标准库契约）、`The machine model`（x86 与 Linux 6.18 模型，Lean 版靠模拟测试验证而非与真机等价证明）、`The driver`、`The rattle executable`（后端源码已证，但实际运行的可执行文件及其自举过程、链接的 AnTT 与 musl 库未证）以及 `The build`（Bazel、规则、缓存与 SHA-256）。只有借用检查器与证明生成器不在 TCB 内。
- **四条关键原文警告**：
  - "Its kernel and elaborator are new, and no person has read the kernel line by line."
  - "The front end's correctness is best effort, and it silently miscompiles some programs, for example by picking a different method than you would expect."
  - "the backend's theorem allows a stack overflow at any call"
  - "Rattle makes no guarantees for a program that's built without proofs, where even safe code can corrupt memory."
- **栈溢出空洞化与 FFI 传染**：由于后端定理允许任意函数调用发生栈溢出，一旦栈溢出就自动满足任意契约，因此验证通过仍需实际运行确认程序有进展；而外部 C/Rust FFI 函数的契约会直接成为公理，只要一条 FFI 公理为假就摧毁含内存安全在内的全部保证，且含 FFI 的程序只证到 MIR 层。
- **5 类已记录破洞与 AI 审计发现**：过期 AnTT 缓存可令证明器接受假命题；自定义公理的推导部分依赖库构建顺序（已在 Bazel 下复现证出假契约）；构建期间修改源码；契约模式匹配陷阱（如 `Some LIMIT` 无警告绑定新变量从而匹配任意 `Some`）；未链接库可能包含未证明模块。内部 AI 审计在无 FFI 后端未发现误编译，但在前端、FFI 与契约中挖出数十个 bug（Alex Ber 记为约 `40` 个前端 bug），部分发布时仍未修复。

### 3. 社区审计（`anthropics/rattle#221`）披露的底层现状

2026-12-19 社区成员对照仓库内 `antt/docs/overview.md`、`soundness-record.md` 与 `bootstrap.sh` 给出的独立核查进一步量化了研究预览版与「数学证明闭环」之间的距离：

- **已证二级内核未公开证据**：文档提及的已验证内核 `kernels/proved`（经 Charon + Aeneas 转入 Lean）既未公开证明也未公开翻译器补丁（原文：`"Neither the proof nor our patches of the translators are published, so you have our word for it."`）。
- **主内核健全性记录**：`kernels/judge`（含内嵌字节码编译器与 VM 共 `17,238` 行代码）在发布前 12 月 11–14 日刚修复 `4` 个可证出 `False` 的漏洞（`J2`、`J3`、`J4`、`J5`）；自 8 月 31 日起 `soundness-record.md` 共记录 `591` 次误判通过（`"wrong yeses"`），含 `31` 条被接受的假命题（发布时仍有 `8` 条未关闭：`E291`、`C116`、`C93`、`E280`、`E273`、`C104`、`C117`、`C125`）及 `139` 个 elaborator 缺陷（`R1` to `R139`）。
- **自举脚本与代码构成**：`bootstrap.sh` 以 `--unproved` 编译并打印 `"The compiler is build/rattle, and no theorem covers it"`，静态链接约 `500k` LOC 未验证 Rust（AnTT、分配器、LLVM `memory.rs`、musl）跨越约 `140` 条 FFI 公理，`core`/`alloc`/`std` 中有 `12` 个模块标为 `unproved`。全仓 `13.27M` 行代码中，自动翻译的 Mathlib 与 TSV 表占 `6.59M` 行，另含 `195` 个第三方目录（`160` 个在 `rattle/third_party/`、`31` 个在 `antt/third_party/`、`4` 个在 `x86-model/third_party/`）。

## 两条路线的结构性分岔与适用判断

基于上述一手资料可提炼出一组机制推断（`best guess`）：

1. **验证税支付在哪一端**：Blood 把验证税前置为低延迟的编译期依赖注入、属性缩减与确定性并发测试，追求高频率迭代与产品团队可交付（如 Blood Hex 跨平台桌面公测），代价是放弃全域证明，必须承受所有权检查器漏洞、运行时契约逃逸与第三方依赖供应链面。
2. **证明上限受制于规范与前端 TCB**：Rattle 在无 FFI 的自封闭内核算法（如压缩编解码、小型编译器、核心解析器）上展示了 AI 写证明的上限潜力，但只要前端语义、证明内核或 FFI 边界存在未证缺口，端到端保证就会被最薄弱的 TCB 击穿；且 Rattle 明确指出「效应系统如何并入表层语言」与「如何让不懂 AnTT 的人类读懂契约」仍是未解难题。
3. **与主流软件工厂的衔接**：对于通用业务与桌面/CLI 开发，Blood 的 `needs`/`provide` + `Tasks.Deterministic` + `std.Tape` 模式具有直接可迁移的设计参考价值（参见效应系统专文）；对于高危底层组件，Rattle 的 MIR 证明架构指明了长期方向，但在当前不维护的研究预览状态下尚不具备生产采用条件。

## 证据边界与未验证缺口

- **可查证一手事实**：两仓库截至 2026-12-28 的元数据、README 原文、Blood `.github/SECURITY.md` 与 7 条 GHSA 编号、Rattle `THREAT_MODEL.md` 的 7 层 TCB 与原文警告、Blood `bench/receipts` 历史收据、Sulat `bbtree`/`bjq` 复测报告、`anomalyco/hex/issues` 公测记录，以及 `anthropics/rattle#221` 引用的内部文档条目与 Alex Ber 审读数据。
- **机制推断（`best guess`）**：两门语言验证税分布、产品团队采纳门槛与适用边界的归纳判断，以及 `random.pick(1000)` 采样无法触达 `u64` 溢出的推理说明。
- **未验证缺口**：本轮未在本地安装、编译或实跑 Blood、Rattle 或 Blood Hex，亦未独立复现 BVR-41、CSV、Wasm、`bbtree`、`zlib` 基准或直接检出 `anthropics/rattle` 仓库逐行核验 `#221` 所引用的 `soundness-record.md` 原文件。

## See Also

- [面向 Agent 的语言演化与人类代码审美分裂](agent-native-languages-and-human-code-schism.md)
- [OpenCode V2 迁移：发布、破坏变更与本机兼容性](../opencode/opencode-v2-migration.md)
- [效应系统三类谱系与直接风格在 JVM/TS 生态的逃逸边界](../programming-languages/effect-systems-taxonomy-and-jvm-ts-boundaries.md)
- [Software Factory 防 Slop、验证边界与 Trash Mountain 教训](software-factory-slop-and-verification-limits.md)
