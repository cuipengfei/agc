# 100x-engineer-skill 与 pstack / ub-mode 三层验证对照

> Sources: GitHub API 与源码（DeadInternetStudios/100x-engineer-skill、cursor/plugins/pstack、unclebob/ub-mode、unclebob/crapper、unclebob/dryer、unclebob/mutator）, 2026-12-12; skills.sh 实时页面, 2026-12-12; 本机 WSL2 隔离沙箱实测, 2026-12-12; 公众号「钉子之家」转述 AI Labs 实测（二手）, 2026-12-12
> Raw: [100x-engineer-skill 一手源码盘点、沙箱实测与 pstack / ub-mode 对照采集](../../raw/ai-coding-agents/2026-12-12-100x-engineer-skill-source-and-sandbox-probe.md)
> Updated: 2026-12-12

## Overview

`DeadInternetStudios/100x-engineer-skill`（简称 `100x`，MIT 协议）由前 Cursor 工程师基于 `cursor/plugins/pstack` 改造而来，面向单线程端到端原型交付，包含 15 个 `SKILL.md` 与一个零第三方运行时依赖的 Node `>=22` CLI（`bin/100x.mjs`）。与同源于 `pstack` 的 `unclebob/ub-mode` 放在一起看，三套工具共享“不信口头完成、只认机器证据”的工程底线，但在确定性验证上守着由浅入深的三层门禁：函数健康度与多语言变异（`ub-mode` 配套工具）→ 业务属性哈希账本与异构双模型审查（`100x`）→ 系统级状态机与形式化证明（`pstack`）。

## 实时指标与上游溯源（2026-12-12 20:36）

- **GitHub 仓库**：`DeadInternetStudios/100x-engineer-skill` 当前 6,306 stars、498 forks、3 个 open PR（#86/#87 为 dependabot 升级，#88 为文本过滤补丁），创建于 2026-11-23T11:06:07Z，最新推送 2026-12-11T21:54:12Z，默认分支 `main` 最新 commit 为 `15bfc953e8`。
- **发版与校验**：最新版 `v0.1.8`（2026-12-09T18:39:16Z），发布资产含 `100x-engineer-skill-0.1.8.tgz`（637,215 B）、`SHA256SUMS` 与 `100x-engineer-skill-0.1.8.intoto.jsonl`。本机实测下载的 SHA-256 为 `de36d8e807046b9cfa96eeb0780e8398fbc2b232a0294284952c487565afa588`，与 `docs/install.md` 公布值一致。
- **`skills.sh` 实时安装量**：页面共收录 15 个技能，总安装量 10.5K（精确加总 10,452）。13 个 `100x*` 技能安装数高度一致（`100x` 829、`100x-setup` 803、`100x-mockup` 802、`100x-wrapup` 801、`100x-status`/`100x-report`/`100x-adhd` 各 800、`100x-judge`/`100x-solo`/`100x-overnight`/`100x-grind`/`100x-continue` 各 799、`100x-bakeoff` 798），独立技能 `prove-it` 与 `unslop-text` 各 12。
- **上游锚定与裁剪**：`UPSTREAM.md` 与 `lib/upstream.json` 明确锚定 `cursor/plugins/pstack` commit `bf0c7cd80abdbf7fe47b634978a7d1b4071f71a7`，并主动裁掉委派实现、`swarm`、`arena` 评审团、按角色分派 subagent 模型与 PR 收尾流程，只保留单线程构建加一个独立评判模型。

## 15 个技能与 CLI 确定性边界

仓库共 815 个文件，含 15 个 `SKILL.md`（`100x install` 默认链接 13 个 `100x*` 加内置 `vendor/unslop-text` 共 14 个，`standalone/prove-it` 供单独安装）：

| 技能 | 源码路径 | 核心职责 |
|---|---|---|
| `100x` | `skills/100x/SKILL.md`（146L） | 主流程：单线程从简报做到经截图与第二模型审查的可交付原型 |
| `100x-setup` | `skills/100x-setup/SKILL.md`（109L） | 按模型与套餐配置构建者、评判者与 effort |
| `100x-adhd` | `skills/100x-adhd/SKILL.md`（38L） | 短回合追问（每轮最多三点）把模糊想法理成简报 |
| `100x-mockup` | `skills/100x-mockup/SKILL.md`（46L） | 约 15 分钟只跑通核心交互瞬间，跳过审查 |
| `100x-wrapup` | `skills/100x-wrapup/SKILL.md`（45L） | 赶截止时间，保主路径从干净状态跑通，藏起未完成部分 |
| `100x-overnight` | `skills/100x-overnight/SKILL.md`（49L） | 离线按截止时间批量跑多个简报并生成晨间画廊 |
| `100x-report` | `skills/100x-report/SKILL.md`（52L） | 汇总排序已完成的运行并生成报告 |
| `100x-status` | `skills/100x-status/SKILL.md`（27L） | 最多六行说明当前阶段、已完成、下一步与风险 |
| `100x-continue` | `skills/100x-continue/SKILL.md`（30L） | 额度耗尽或中断后从磁盘记录续跑 |
| `100x-judge` | `skills/100x-judge/SKILL.md`（67L） | 仅对已有产出跑第二模型审查、分诊与修复 |
| `100x-grind` | `skills/100x-grind/SKILL.md`（48L） | 循环审查与修复直到评判放行 |
| `100x-solo` | `skills/100x-solo/SKILL.md`（63L） | 单模型单对话跑完整流程，用挑战模板自检并标注无外部复核 |
| `100x-bakeoff` | `skills/100x-bakeoff/SKILL.md`（51L） | 同简报开关 100x 各跑一遍，用精确符号检验做盲评对比 |
| `prove-it` | `standalone/prove-it/SKILL.md`（114L） | 宣称完成或提交前跑能证伪结论的最小真实检查 |
| `unslop-text` | `vendor/unslop-text/SKILL.md`（198L） | 内置文本去 AI 腔技能，供 `100x text` 调用 |

在机制上，`100x` 将“模型容易偷懒的环节”下沉到纯 Node `>=22` CLI 强制执行，其余仍靠提示词约束：

- **CLI 确定性执行**：`lib/verify.mjs`（311L）、`lib/mutate.mjs`（715L）与 `lib/commands/verify.mjs`（238L）维护纳入 Git 追踪的 `verify/ledger.tsv`、`verify/history.tsv`、`verify/red/<id>.txt` 与 `verify/mutation/<id>.txt`；支持 `state`、`transition`、`precondition`、`postcondition`、`invariant`、`liveness` 六种属性与 `exhaustive`、`bounded`、`sampled` 三种级别；源码内容哈希变化自动判 `stale`，缺少失败证明判 `unproven` 并退出码 1；自动变异仅解析 JS/TS（其余语言须用 `--edits` 手写缺陷列表）。此外，`shots`（Playwright 1.65.1 跨尺寸截图）、`clock`、`brief`/`triage`/`finish`、`review-verify`/`helper run`（核对评判模型真实身份，不一致时退出码 1 或 3）及 `eval bakeoff` 均由 CLI 接管。
- **提示词约束**：任务如何切分、六类属性是否漏掉业务场景、以及视觉模板选择均依赖 `SKILL.md` 与参考文档，CLI 无法替人判定规格本身的完备性。
- **跨宿主兼容**：`docs/harnesses.md` 与 `lib/apps.mjs` 声明支持 73 个宿主（23 个共享 `~/.agents/skills`，50 个通过 `--also <id>` 链接），刻意避免 `allowed-tools`、`model`、`context: fork`、`hooks` 等单宿主 frontmatter 键；`lib/apps.mjs` 含 `claude`、`codex`、`cursor`、`pi`，不含 `omp` 独立条目。

## 本机隔离沙箱实测与二手成本参照

在 Node v24.22.3、Git 2.53.0 环境下，使用独立 `HOME` 与临时目录 `/tmp/100x-proto-exp` 对 `v0.1.8` 执行 6 步验证（测试对象为 7 行 `split.mjs` 与 306 用例 `check-split.mjs`，测后删除沙箱）：

1. `100x --version` 返回 `0.1.8`（0.11s，exit 0）；`100x doctor` 确认 Node 与 CLI 正常并提示未初始化 `~/.100x`、未选 judge、未装 Playwright（0.11s，exit 1）；`100x install --dry-run` 预览创建 `~/.100x`、`~/.local/bin/100x` 与 `~/.agents/skills/` 下 14 个链接（0.13s，exit 0）。
2. 运行 `100x verify add split-sum`（0.16s）与 `100x verify run split-sum`（0.18s）后，`100x verify status` 返回 exit 1（`unproven`，0.11s），因为缺少 `verify/red/split-sum.txt`。
3. 运行 `100x verify mutate split-sum --max 20`（1.24s，exit 0）：在 24 个候选位点中植入 20 个单点缺陷，killed 19、survived 1、invalid 0（95%），精准揪出 `split.mjs:2` 删除 `!Number.isInteger(totalCents) ||` 后测试仍通过的盲区，同时自动生成 `verify/red/split-sum.txt` 与 `verify/mutation/split-sum.txt`。
4. 变异完成后 `100x verify status` 返回 exit 0（`holds`，0.11s）；向 `split.mjs` 末尾追加一行注释后重跑，立刻返回 exit 1（`stale`，0.11s）。

**二手成本参照（未经本机独立复现）**：公众号「钉子之家」2026-12-12 转述软件公司 AI Labs 的演示称，原作者自述每月对线上应用做一千多次改动、回退率不到 2%；AI Labs 以 Max 套餐将 effort 降档为 Medium 并改用经 Codex CLI 调用的 GPT 模型担任评判，完整运行耗时数小时，消耗 Claude 写入约 40 万 token、Claude 重读约 1.6 亿 token、GPT 评判约 400 万 token（大部分命中缓存），并在收尾时抓出跨时区未保存课程日期错位的 bug。

## pstack、ub-mode 与 100x 三层确定性验证对照

`pstack` 是共同母本，`ub-mode`（`unclebob/ub-mode`，2026-12-12 快照 9,427 stars、`skills.sh` 1.5K，仅 3 文件）与 `100x` 是两条平行派生分支。核实本机 `~/.local/bin/` 已安装 `crapper`（274 stars）、`dryer`（110 stars）、`mutator`（145 stars）与 `uml-viewer` 四件套后，三者的实际门禁分工清晰分层：

| 维度 | `ub-mode` + 四件套 | `100x` + `100x verify` | `pstack` + `statechart` |
|---|---|---|---|
| 定位 | 日常编码与重构的函数级质量纪律 | 单线程端到端原型交付与属性账本 | 大型存量仓库多 Agent 协作与关键路径验证 |
| 变异测试机制 | `unclebob/mutator` 支持 7 种语言（Clojure/Java/Go/TS/Rust/Python/Swift），跳过未覆盖行，共享 `crapper` 的 `.metrics/` 索引 | `100x verify mutate` 仅自动变异 JS/TS（其他语言手写 `--edits`） | 无内置通用变异工具，靠项目级验证技能与形式化模型 |
| 独有确定性门禁 | `crapper` 控 `CRAP < 10`、`dryer` 控结构重复度 `< 0.8`、`uml-viewer` 可视化 | `verify/ledger.tsv` 源码哈希过期拦截、`verify/red/<id>.txt` 红灯证明、Playwright 截图、异构模型复审 | `create-formal-verification-skill` 与 TLA+/Lean 4 证明链 |
| 适用边界 | 拦不住业务规则或并发时序设计错误 | 不控函数复杂度与跨文件重复，全流程耗时与 token 成本高 | 日常小改动过重，强依赖 Cursor / Claude Code 插件体系 |

在本机 OMP 且已装 `pstack`、`unslop` 与 `ub-mode` 四件套的环境中，常规多语言编码已有 `crapper`/`dryer`/`mutator` 兜底；`100x` 相对现有工具链的真实增量在于 `verify/ledger.tsv` 源码哈希过期账本，以及新建界面原型时的跨尺寸截图加异构双模型审查。若无需全套原型模式，单独调用 `100x verify` CLI 可避开与已装 `poteto-mode`、`unslop` 的触发词与功能重叠。

## See Also

- [pstack 移植版生态全景](pstack-ports-landscape.md)
- [pstack 与 ub-mode 的作者归属及原则来源](pstack-ub-mode-authorship-and-principle-origins.md)
- [ub-mode 配套工具：安装、升级与项目运行方式](../agent-tooling/ub-mode-companion-tools.md)
- [Mutation testing、test oracle 与 invariant](../software-testing/mutation-testing-oracles-and-invariants.md)
- [pstack 形式化验证工具链：TLA+、TLC 与 statechart](../software-testing/pstack-formal-verification-tla-tlc.md)
