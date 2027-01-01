# 面向 Agent 的语言演化与人类代码审美分裂

> Sources: Armin Ronacher, A Language For Nobody, 2026-12-13 & Endings and Beginnings, 2026-12-27; OpenCode / Anomaly / Blood 公开资料核查, 2026-12-14; Anomaly (`anomalyco/blood` README & `.github/SECURITY.md`), 2026-12-27/28; 2026 开源维护者一手声明与 *The Register* 报道核查, 2026-12-27
> Raw: [A Language For Nobody](../../raw/software-factory/2026-12-13-ronacher-a-language-for-nobody.md); [OpenCode Rust 客户端过渡与 Anomaly/Blood 背景](../../raw/opencode/2026-12-14-opencode-rust-clients-rune-and-native.md); [Blood 开源文档、安全公告与基准复测](../../raw/software-factory/2026-12-28-blood-lang-open-source-docs-security-and-benchmarks.md); [Armin Ronacher《Endings and Beginnings》年终演进与 2026 开源维护者分化一手核查](../../raw/software-factory/2026-12-27-ronacher-endings-and-beginnings-and-oss-maintainer-audit.md)
> Updated: 2026-12-29

## 概览

Armin Ronacher 于 2026-12-13 指出，距离他年初设想“人类为 agent 设计新编程语言”仅十个月，行业已经跨进 **agent 为 agent 造编译器与造语言** 的阶段。演进路径呈现三段跳：先从 Go 转向验证更严的 Rust，再因 Rust 编译慢与磁盘占用高催生 AI 魔改编译器与新语言，最终引发“面向人类可读”与“面向 agent / token 效率”的代码审美分裂，并冲击传统开源语言社区的存续逻辑。

## Go 到 Rust：验证能力与编译代价

- **转向动因**：相较 Go，Rust 的类型系统与 borrow checker 能在运行前为 agent 提供大量静态校验，使其产出大多安全的代码。Anthropic 的 Kately Lesse 在 *The Pragmatic Engineer* 提到，Anthropic 在团队原本不懂 Rust 的情况下，几乎全自动地将 Python API server（含 messages API）迁至 Rust，越过了此前看重人类友好度而选用的 Go。
- **高并发痛点**：Rust 原本的编译模型导致编译速度慢、磁盘占用巨大，在多 agent 并发工作流下成为主要瓶颈。

## 编译器 Slopfork、自造语言与 Oracle 爬坡

- **编译器复刻分支**：社区借助 software factories 批量产出 Rust 编译器分支（`Relax`、`rustd`、`blaze` 等，按 Ronacher 观察多数作者无编译器背景）。知名团队也在下场：Astral 在 GitHub 上的 `Ohm` 实验对 Rust 工具链做传统 fork，让 agent 持续爬坡优化，编译速度快超过 `>2x`，磁盘占用降至约 `~50%`。Rust 上游维护者整体对 AI 持怀疑态度，上游改进速度难以匹配 agent 军团。
- **Agent 自造语言（Blood 案例与口径边界）**：OpenCode / SST 背后公司 Anomaly（`anomalyco`）的工程师 Kit Langton 于 2026-11-07 公布 `blood`（`blood-lang.org`），声称目标是六个月内重写 Anomaly 大部分项目以替代其内部日益增长的 Rust 代码。Ronacher 转述其宣称特征（明确保留 `apparently` / `supposedly` 口径并指出 Anomaly 营销风格强烈）：带 effect typing、据称以 SQLite 存代码、无 `unsafe`、据称不到 `12 hours` 写出初版、据说达 `35k` commits，并已用于交付 `fd`、`du`、`jq`、`awk` 的替代命令行工具。

> **Status: Outdated** (2026-12-28)
> `anomalyco/blood` 已于 2026 年 12 月以 MIT 协议开源（截至 2026-12-28 为 `17.8k` stars、`5,288` commits、最新 `v0.0.25`，而非早期传闻的 `35k` commits）。官方 README 与 `.github/SECURITY.md` 显示：项目采用普通源码文件加 `package.blood` / `workspace.blood`（`v0.0.23` 起缓存位于 `~/.cache/blood`），并未以 SQLite 存代码；也并非完全无 `unsafe`，不安全内存操作通过 `std.Unsafe` 限定给 `std`、编译器及声明 `ffi` 的本地包，且所有权检查器处于早期 pre-alpha 并存在已知缺口；`apps/` 公开了 `bgrep`、`bfd`、`bjq`（早期 2026-12-21 README 还列出 `bdu`、`bawk`），详见 [Blood 与 Rattle：AI 时代两门新系统语言的工程验证与形式化证明路线](blood-and-rattle-agent-era-systems-languages.md)。

- **能跑通的核心前提：现成 Oracle 充足**：把原版 Rust 实现（如 `ripgrep`）及测试套件当标准答案，agent 可一边造语言一边对照 oracle 爬坡优化编译效率与 token 效率。同理，Astral 让 Codex 用 Rust 写出在 PyPI 前 `10,000` 包上输出完全一致的 CPython 字节码编译器；Ronacher 自己也靠对着 `readline` 二进制生成大量测试，再据此写出非 GPL 的 `lineread`。

## 人类与 Agent 的代码审美分裂

- Astra 生成的代码在人类视角下客观糟糕，却在 `SlopCodeBench` 居首；最新 `Astra 6.3` 能力极强，但产出代码在人类看来依旧 "looks repulsive"，提交进传统代码库会遭遇抵制。
- Ronacher 判断这不是训练缺陷，也不会回调：面向 agent 与 token 效率的代码天生如此。行业由此分裂为给人写代码、交由 agent 写且从不阅读、以及不断收窄的中间地带三类人群。

## 开源语言社区的分化与不确定性

- 人类维护的语言（Python、Rust）曾凭借数十年生命周期聚起开放社区、师徒传承与友谊；Ronacher 怀疑人类是否会对纯机器生成的语言倾注同等照料。
- 现有社区正在站队：Zig 禁止了 LLM 贡献，其最知名用户 Bun 转向 Rust；Rust 居中摇摆，对 AI 阵营显得不够友好。
- 经济账变化：过去维护语言成本高，需要大社区长期托底；如今自造语言或押注两年后未必有人维护的语言，只要未来可迁出，成本上反而可能划算，代价是沦为 "a language community of one"。Ronacher 留下开放结尾：人类技术联结可能转向按领域划分的 AI 工程社区，也可能传统语言社区比预期更长寿。

## 2026-12-27 年终演进与开源维护者四类分化核查

Armin Ronacher 于 `2026-12-27` 发表年终文《[Endings and Beginnings](https://lucumr.pocoo.org/2026/12/27/endings-and-beginnings/)》，串联其 2026 年多篇长文（含 `2026-02-13`《The Final Bottleneck》举 OpenClaw 积压 `2,500+` 未审 PR 为例称人类审码是最终瓶颈）：他承认自己 `2026-01` 关于模型见顶的判断失误，并推翻「人是最终瓶颈」旧判，认为人类正在退出日常编码循环，新瓶颈转为**编译与验证系统太慢**（当前动辄数分钟，而 agent 迭代需要毫秒级反馈）。另注：《A Language For Nobody》原文对 Anthropic Python 迁 Rust 的表述为 `mostly automated`，非全自动。

针对「资深开源维护者是否集体退出」的一手核查表明，2026 年现实为**四类显著分化**而非单一集体出走（原文也仅称 `"Some of them that haven’t made the move yet will leave the industry rather than adopt these tools."`）：

- **因原则反 AI 主动退场或归档**：FreeCAD 近 20 年核心维护者 Yorik van Havre（`2026-07-24`）因全面 `"no AI"` 禁令未获多数支持退出团队；Ruby 维护者 Paul Battley（`2026-10-18`）归档 `28` 个仓库（含累计 `2.46` 亿次下载、已确认 `Archived: true` 的 `threedaymonk/htmlentities`），引用约 `32.4%` Ruby 提交带 AI 披露，拒绝继续向大公司无偿供稿。
- **因定位被替代叠加重写过重而理性归档**：Pico CSS 维护者 Lucas Larroche（`picocss/pico`，`16,783` stars，已确认 `Archived: true`，`2026-10-04` 发 `v2.1.1` 终版）明言 AI 已可直接产出所需轻量 CSS 且跟进现代 CSS 等于推倒重写，属理性收尾而非抗议。
- **留在开源但关闸／减负挡 AI slop**：Linux 内核内存管理审稿人 Lorenzo Stoakes（`2026-11-13`，*The Register* 专访引述）**保留全部四项维护者职务**，仅卸掉维护范围外的通用审稿以应对约占一半的 AI 生成补丁，同篇报道中 Greg Kroah-Hartman 亦呼吁将 LTS 内核从 `6` 个缩减至 `2`–`4` 个；Sindre Sorhus（`2026-10-01`）与自称 pro-AI 的 Jeremy Kahn（`2026-12-18`）均关闭外部 PR 仅留 issue；`curl` 创始人 Daniel Stenberg 于 `2025-05` 封禁 AI 垃圾漏洞报告并在 `2026-06` 宣布休整。
- **排假与拥抱对照组**：Arch Linux 维护者 Morten Linderud（`2026-08`）辞职邮件通篇未提 AI，不属 AI 驱动离场；与此同时，Linus Torvalds（`2026-10` 亲自提交首份 LLM 辅助内核补丁）、Mitchell Hashimoto（为 Ghostty 打造确定性门禁 `Vouch`）、Salvatore "Antirez" Sanfilippo 与 Ronacher 本人均在一线深度采用 AI 并重构协作护栏。

## 证据与观点边界

- **可核实事实**：Anthropic API server 迁至 Rust 的公开访谈出处、Astral `Ohm` 与 CPython 字节码编译器案例、Zig 禁 LLM 与 Bun 迁 Rust、Anomaly 与 Kit Langton/OpenCode 的归属关系、Ronacher 的 `lineread` 实测。
- **带保留口径的转述与作者推演**：Blood 的 `12 hours` / `35k` commits / SQLite 存储等细节属原文转述且尚未公开源码验证；代码审美不可逆与开源社区萎缩属 Ronacher 个人判断。

> **Status: Outdated** (2026-12-28)
> Blood 已于 2026 年 12 月开源（`anomalyco/blood`，`v0.0.25`，`5,288` commits）；早期传闻中的 SQLite 存代码、无 `unsafe` 与 `35k` commits 均已由官方 README 与 `.github/SECURITY.md` 证伪或修正（`12 hours` 写出初版仍无仓库一手记录），详见 [Blood 与 Rattle：AI 时代两门新系统语言的工程验证与形式化证明路线](blood-and-rattle-agent-era-systems-languages.md)。

## See Also

- [Blood 与 Rattle：AI 时代两门新系统语言的工程验证与形式化证明路线](blood-and-rattle-agent-era-systems-languages.md)
- [Software Factory 防 Slop、验证边界与 Trash Mountain 教训](software-factory-slop-and-verification-limits.md)
- [OpenCode V2 迁移：发布、破坏变更与本机兼容性](../opencode/opencode-v2-migration.md)
- [2026 年 12 月前沿编码模型三维度多源对比（Gemini 4 / GPT Astra / GPT Sol）](../ai-coding-agents/frontier-coding-models-2026-12-comparison.md)
- [Agent 循环中的幻觉转化：外部报错反馈、思想谱系与验证边界](../harness-engineering/agent-loop-hallucination-and-verifier-pushback.md)
