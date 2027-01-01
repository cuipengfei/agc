# 四层 Harness 防线：2026 年一线工程实践与行业数据

> Sources: 韩荣（英湃科技 Inspire）, 2026-12-30
> Raw: [AI Coding 时代的可信交付防线](../../raw/harness-engineering/2026-12-30-inspire-ai-coding-trustworthy-delivery-defense-lines.md)
> Updated: 2026-12-31

## Overview

英湃科技（Inspire，原 Thoughtworks 中国核心团队）工程师韩荣在 2026-12-30 发布的文章，把 2026 年多家公司的公开工程实践归纳成四层 Harness（工程约束与验证体系）防线：第一层限制 AI 怎么写（架构与静态约束），第二层限制 AI 怎么试（反馈左移与有限自愈），第三层验证 AI 写得对不对（独立验收与运行时取证），第四层减少已知错误重复出现（评审治理与纠错反哺），第四层的纠错经验持续回流给前三层。四层划分借用了 Thoughtworks 的 Birgitta Böckeler 在 2026 年 4 月提出的 `Agent = Model + Harness` 心智模型：使用者能自建的部分分为前馈（Guides，动手前约束）与反馈（Sensors，动手后观测纠错），按执行方式再分确定性计算型（linter、类型检查）与更贵的推断型（AI Review、LLM as judge）。

文章本身是对 9 个一线案例和 6 组行业调研数据的二手综述，附一套最小仓库模板，全文未给出英湃科技自己项目的量化数据。原网页发布时在 3 处冒号后丢失了配套表格（传统五防线对照表、三返工陷阱与四层防线对应表、Böckeler 文章出处链接），已在 [Raw](../../raw/harness-engineering/2026-12-30-inspire-ai-coding-trustworthy-delivery-defense-lines.md) 中如实标出缺失位置；原配 3 张流程图已由用户提供原图并逐字转录在 Raw 文件末尾。

## 行业数据：代码产出增长未必带来交付提速

六组 2025–2026 年调研指向同一个结论：编码阶段的提速，常被合入前评审、CI 修复和维护成本吃掉。

| 来源 | 样本规模 | 核心数字 |
|---|---|---|
| Faros AI（2026 报告） | 4,000 余团队、22,000 名开发者 | 高 AI 采纳阶段任务吞吐 `+33.7%`；首次评审前中位等待 `+156.6%`；评审阶段中位时长 `+441.5%`；未审直接合入比例 `+31.3%`；生产事故数/合入 PR 数比值 `+242.7%` |
| Faros AI（2025 报告） | 千余团队 | AI 采纳率与公司级整体交付提速无显著相关性 |
| LinearB《2026 软件工程基准》 | 4,800 团队、810 万个 PR | `76.1%` 团队负责人主观报告提效；AI 辅助 PR 等审时间是人工的 `4.6 倍`；30 天合入率 `32.7%`（非 AI 辅助为 `84.4%`） |
| GitClear《The Maintainability Gap》（2026） | 6.23 亿行代码变更 | 相对历史基线，重复代码块 `+81%`；重构类代码移动占比 `-70%`；两周内代码变动率（Churn）约 `+15%` |
| Google DORA 报告 | 行业交付基准 | AI 是"放大器"，缺乏自动化测试与快速反馈护栏时会推高稳定性方面的"验证税" |
| Sonar（2026） | 1,100 余名开发者问卷 | `96%` 不完全信任 AI 生成代码的正确性；仅 `48%` 完全同意提交前总会检查 AI 代码 |

Faros AI 这两份报告与 [长时间自主编码后的审查策略](long-running-agent-review-strategies.md) 引用的是同一份 2026 年数据，但抽取的是不同切面：本文引用吞吐、等待时长、未审合入比例等增幅指标，另一篇引用的是深采纳阶段未经人工审查直接合并的比例型指标，两者不矛盾。

## 三条返工陷阱

传统需求（BA）→开发（Dev）→评审（CR）→CI→测试（QA）→发布（SRE）链路的每一环都暗含"人类亲自兜底"的前提，AI 全链路提速后这些前提被抽空，催生三条返工回路（见 Raw 文件 IMG_1 转录）：

1. **返工陷阱 1**：AI 同时写实现和单测产生"同源幻觉、自证全绿"，评审人员带宽崩溃，PR 被反复打回重写，评审与 CI 队列持续拥堵。
2. **返工陷阱 2**：评审选择"盲批流转"后，常规覆盖率扫描给出假绿灯，架构静默腐败；上游黑盒涌入 QA 集成与 UAT 环境，Bug 倒逼 BA 与 Dev 重新深挖需求，甚至跨迭代重做。
3. **返工陷阱 3**：线上用户触发边界黑盒后，BA、Dev、QA 都说不清需求边界、实现细节或测试覆盖范围，所有角色借助 AI 重新对齐修复。

## 第一层：架构与静态约束

目标：在编码期把可判定的规矩写成代码和静态检查，而非自然语言文档，拦截架构静默腐败和高频低级违规。

**案例（xAI / SpaceX Grok Bot，Lauren Tan）**：在 AI Engineer Code Summit 2026 上，Lauren Tan 自报演讲前一个月内她个人向生产交付约 `3,000` 个 PR，团队整体交付约 `11,000` 个 PR，团队 PR 回滚率（Revert Rate）约 `0.5%`，归因于约 6 个月持续投入开发环境、框架约束与验证工具。这组数字与 [Verification Engineering：六级完成度与 maker/checker 工作流](../software-factory/verification-engineering-levels-of-done.md) 中记录的《All Code Is Slop (Except Mine)》演讲数字（本人月 3,000、团队月 11,000、revert rate 约 0.5%）一致，与该文已收的两个社区整理页构成对同一组自报数字的第三个独立公开来源（该文记录的更早口径争议仍维持 Disputed，与这组数字无关）。

三项具体机制：

- **物理划界与依赖拦截**：Grok Bot 的 Electron 桌面客户端框架 Dune，吸取 Lauren 此前在 Cursor 发现的教训（AI 把主进程代码 import 进渲染进程导致界面卡顿），把 `electron-main` 和 `electron-renderer` 分成两个顶层目录，用依赖图分析与 Lint 规则禁止双向互导，连类型定义也不许直接引用。
- **安全 API 与报错指引**：Dune 把 `useEffect` 限制在框架少数内部 API 中，给业务层留安全替代入口；OpenAI 内部实践用自定义 Lint 和结构测试限制模块依赖方向，并让报错文案直接指明合规改法。
- **坏码清理**：仓库本身是 Agent 最大的上下文，旧代码的临时绕过写法会被模型当惯例扩散；先用规则拦新增违规，再逐步清理历史坏范例。

## 第二层：反馈左移与有限自愈

目标：切断本地与远端 CI 之间反复试错的空转，避免 Agent 无限重试或人沦为只会说"继续修"的传声筒。

**案例（Stripe，内部编码代理 Minions，2026 年公开）**：

1. **本地快检**：隔离的 Devbox 环境中，`git push` 前由确定性工作流节点自动跑本地快速 Lint 与修复循环，通常耗时不到 `5 秒`。
2. **确定性 Autofix 优先**：推送后远端 CI 从超过 `300 万个` 测试用例中筛选相关用例执行；首轮失败先走确定性自动修复，修不掉才截取真实报错交给 Agent。
3. **严格重试预算**：Stripe 用代码定义的 Blueprints 工作流，把远端 CI 限制为最多 `2 轮`（首次验证 + 一次修复后重验）。两轮结束无论成败，都把分支和结果交回人类工程师，防止 Agent 在反复失败中走出污染其他代码的邪路。

## 第三层：独立验收与运行时取证

目标：打破"自证陷阱"——AI 误解业务意图，同时写出带 Bug 的实现和刚好能通过该 Bug 的全绿单测。三类机制把验收依据与代码生成过程分离：

- **外部基准与契约保护（Cloudflare vinext）**：Cloudflare 用 AI 构建 Next.js 兼容实现 vinext 时，在 `AGENTS.md` 中指明先查上游 Next.js 源码与官方测试，再移植为仓库内可执行测试交 CI 验证，并用权限与审批机制保护这些测试不被擅自降标准。
- **新旧系统双 Loop 回放（蚂蚁集团）**：在 QCon 上海 2026《60 万行巨石应用 AI 重构的可验证交付工程》分享中，蚂蚁团队披露支付宝生活缴费核心系统跨语言重构实践，指出 AI 生成单测存在"假覆盖"盲区——断言通过但执行可能在前置分支提前结束，目标调用与业务终点根本没发生。他们建立相互校验的双 Loop：从老系统提取核心业务场景，在相同输入与依赖响应约束下回放新老系统，核对输出、目标业务路径、返回语义、关键副作用与外部交互是否行为等价。
- **行为差分（Meta Catching JiTTests，2026 年 10 月 29 日公开）**：针对高风险变更，系统并行跑两条测试生成路径——一条推断变更意图找潜在错误，一条主动寻找新旧代码实际行为差异，再结合确定性规则和多模型评估过滤误报，把高价值行为变化直接呈现给工程师做业务裁决。
- **真实运行取证（Anthropic & Grok Bot）**：Anthropic 在 2026 年 3 月的长程应用实验中，把系统拆成 Planner、Generator、Evaluator，让独立验收 Agent 用 Playwright 操作真实应用，在一个浏览器数字音频工作站实验中抓出录音按钮视觉切换了状态但底层未真正采集麦克风音频的空壳缺陷。Grok Bot 维护用户视角 Feature Map，配合 Runtime Verification Skills、CLI 驱动和 Chrome DevTools Protocol 让 Agent 操作真实应用并附截图录屏证据，机制成熟后发布新版本时自动拉起 Cursor Project 做探索性模糊测试并生成修复 PR。

## 第四层：评审治理与纠错反哺

目标：缓解人工评审过载与噪音麻木，把纠偏经验回流给前三层。

**事实复核**：

- **阿里云 Kitta（2026 云栖大会公开）**：在龙蜥社区内核评审的回溯评估中，有明确上游提交做参照的"回合补丁一致性检查"评审准确率达 `99.8%`（采纳率 `70.4%`）；缺少直接上游参照的"自研 PR 评审"准确率为 `73.6%`（采纳率 `41.8%`）。两者并非严格控制变量的对照实验，但印证了可信参照对 AI Review 质量的影响。Kitta 面向的是龙蜥社区内核评审，与下文的 OpenCodeReview 是两个不同产品。
- **阿里 OpenCodeReview**：先按规则与语义分组生成行级建议，再引入独立复核环节 `REVIEW_FILTER_TASK`，把候选评论重新对照 Git Diff 实际变更，剔除能被代码事实证伪的错误评论；宁可牺牲部分召回率也要换取更高精确率和更少噪音，初期在 GitLab CI 中通常配成不阻断合并的建议模式（`allow_failure: true` 配合汇总报告）。这与 [Alibaba Open Code Review（ocr）：六阶段审查管线、双模式边界与本机接入](../agent-tooling/alibaba-open-code-review.md) 源码审计中识别到的 `review_filter_task_*` 提示词模板是同一机制：前者是产品对外介绍的行为描述，后者是本机源码级实测，两者互相印证。

**规则沉淀四通道**：能靠 API 设计消除的改进框架入口；能靠静态分析识别的补 Lint 或依赖边界规则；能稳定复现的逻辑缺陷写进回归测试；涉及交互与时序的补端到端验证场景。

**防线验真（"旧红新绿"）**：每新增一条边界规则或回归测试，先在能复现原缺陷的旧代码上跑出红灯（确认红灯确实源于目标缺陷本身，排除依赖缺失、环境故障或无关编译错误），再在修复后的代码上跑通绿灯。

## 最小仓库模板与存量项目改造

面向没有大厂自研平台的普通团队，文章给出一套 `TypeScript + Vitest + dependency-cruiser + GitLab CI` 最小骨架（Java 可替换为 `ArchUnit + JUnit + Maven/Gradle`）：

| 路径 | 对应防线 |
|---|---|
| `AGENTS.md` | 精简索引：验证命令与红线清单 |
| `.dependency-cruiser.cjs` | 第一层：依赖边界规则配置 |
| `package.json` | 第二层：本地与 CI 统一校验脚本 `verify` |
| `.gitlab-ci.yml` | 分级门禁：阻断型 `check`/`test` 与建议型 `ai_review` |
| `.gitlab/CODEOWNERS` | 第三层：受保护路径独立审批配置 |
| `.gitlab/merge_request_templates/Default.md` | 交付证据：声明意图、验证结果与风险点 |
| `tests/contract/` | 受保护区：人类确认的行为契约测试 |
| `tests/unit/` | Agent 可自由补充的局部单测与回归测试 |
| `examples/failure-cases/` | 防线验真：故意注入违规与缺陷的演练补丁 |
| `src/`（`api/`、`domain/`、`infra/`） | 业务代码目录，DDD/MVC/微服务皆可 |

一次 MR 的流转（见 Raw 文件 IMG_3 转录）：Agent 读 `AGENTS.md` 改 `src/` → 本地跑通 `verify` → 提交 MR 并按模板填验证证据 → 并行走三路（CI 阻断门禁 `check+test`；受保护路径独立审批；建议型 AI Review 不阻断）→ 满足条件后人类合并。

两项关键治理细节：GitLab `CODEOWNERS` 只约束合并流程、不限制本地编辑，须配合受保护分支、必需 Code Owner 审批、收紧直推主分支权限，CI 检查的人工授权必须来自可信审批记录并覆盖当前最新提交（仅检查代码与测试是否在同一 MR 中修改，拦不住单独改测试配置或降标准的绕过方式）；`examples/failure-cases/` 要求每条新规则先用坏补丁验红再验绿。

**存量项目三步渐进改造**：

1. 先立交接证据：不动存量代码，先改 MR 模板要求写清业务预期、验证命令结果、风险点；AI Review 初期不阻断；挑 2~3 条核心业务回归测试放入受保护路径做硬门禁。
2. 用历史基线卡增量：挑一条近期评审最常提醒的架构红线，用 `dependency-cruiser` 等工具建存量违规基线并忽略旧债，优先阻断新增违规。
3. 统入口、固反哺：把编译、边界检查和回归测试收拢成本地与 CI 共用的 `verify` 指令写进 `AGENTS.md`，此后每修一次故障或漏网缺陷就补一条经"旧红新绿"验证的自动化检查。

适用边界：上述工程控制适合多人协作、长期演进或可靠性要求较高的生产项目；一次性探索型 Demo 或极小规模内部工具保留核心测试与基础检查即可。

## 结尾案例：Claude Ship

2026 年 11 月 23 日，Anthropic 推出面向 GitHub PR 的工作流套件 Claude Ship，把支持多视角对抗性验证的 Code Review、负责自动修复 CI 与冲突的 PR Steward，以及读取默认分支 `.claude/approvals.yml` 的审批策略拆分开来——托管服务拒绝 PR Steward 为自己提交批准评审，同时仍需配合 GitHub 的必需检查与分支保护规则共同落实合并约束。文章以此佐证工具的进化终点不是取消工程治理，而是与确定性的工程防线深度融合。Claude Ship 面向外部用户的 GitHub PR 工作流，与 [Claude Code 团队验证体系与 39 项可靠性核对表边界](../software-factory/claude-code-team-verification.md) 记录的 Anthropic 内部研发验证体系是两个不同产品，未发现两者共享具体机制的公开说明。

## 证据边界

- Grok Bot（Lauren Tan）、Stripe Minions、Cloudflare vinext、蚂蚁集团、Meta JiTTests、Anthropic Playwright 实验、阿里云 Kitta、阿里 OpenCodeReview、Claude Ship 均为公司/团队自述或公开分享，本文未做第三方复现。
- 阿里云 Kitta 的 99.8%/73.6% 准确率对比并非严格控制变量的对照实验，由原文自行注明。
- Faros AI、LinearB、GitClear、DORA、Sonar 五份行业报告统计口径互不相同（分别统计 PR 等待时长、代码重复率、故障比或开发者问卷），只作为宏观背景佐证，不可直接跨报告相加或对比。
- 文章全文未给出英湃科技自身项目的量化前后对比数据；最小仓库模板与存量改造三步法属作者综合公开案例后的建议，非某个已验证项目的实测结果。

## See Also

- [长时间自主编码后的审查策略](long-running-agent-review-strategies.md) — 同引 Faros AI 2026 报告的不同切面
- [Verification Engineering：六级完成度与 maker/checker 工作流](../software-factory/verification-engineering-levels-of-done.md) — Lauren Tan PR 数量的交叉信源与争议口径对照
- [Alibaba Open Code Review（ocr）：六阶段审查管线、双模式边界与本机接入](../agent-tooling/alibaba-open-code-review.md) — `REVIEW_FILTER_TASK` 源码级实测
- [Claude Code 团队验证体系与 39 项可靠性核对表边界](../software-factory/claude-code-team-verification.md) — Anthropic 内部验证体系对照
- [Agent 循环中的幻觉转化：外部报错反馈、思想谱系与验证边界](agent-loop-hallucination-and-verifier-pushback.md) — 外部报错反馈、黑盒逆向探测与静默盲区边界
