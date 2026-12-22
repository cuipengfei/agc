# Blend Supply 与 Twill 软件工厂深度剖析：Dark Factory 边界、四步除根防线与存量改造

> Sources: Joshua Warren, 2026-10-03; Cate Huston, 2026-10-27; Dan Shapiro, 2026-01-23; Blend Supply 官网、CaseStudies.com 与公开资料核查, 2026-12-23
> Raw: [2026-10-03-joshua-warren-blend-supply-omp-factory-and-factcheck](../../raw/software-factory/2026-10-03-joshua-warren-blend-supply-omp-factory-and-factcheck.md); [2026-10-27-cate-huston-twill-software-factory](../../raw/software-factory/2026-10-27-cate-huston-twill-software-factory.md)
> Updated: 2026-12-23

## Overview

在 *The Pragmatic Engineer* 2026 征文合集中，Joshua Warren（Blend Supply）与 Cate Huston（Twill）提供了可操作性最高的两套软件工厂实践样本：前者围绕 **`omp`（oh my pi）+ GitHub Actions** 把业务周会、线上监控、跨厂商审查与生产部署串成近乎全自动的上游闭环；后者在 2 名工程师 4 个月逃离无代码平台的重构中，总结出三终端编排、四步除根防线与面向存量团队的改造方法。结合外部公开事实核查与 Dan Shapiro 的五级自动化分级，两者的适用条件与互补边界清晰可见。

## 一、Blend Supply：用 `omp` 搭传统企业的全自动工厂与现实边界

### 1. 三条自动闭环与双仓库协作

Blend Supply 是 1946 年创立的家族航空与工业涂料分销商，过去电商网站依赖外部代理机构，一季度到半个月才发一次版。2026 年夏天 Joshua Warren 作为唯一人类开发者加入，实行「0 人类手写代码、0 人工 code review」，用 `omp` + GitHub Actions 搭起三条闭环：

1. **开发与审查环**：1 个 agent 写 spec，1 个 agent 实现，第 3、4 个做 code review；部署至 staging 后，LLM 跑单元测试、E2E 测试与视觉测试；另有使用**完全不同 AI 厂商模型**的 agent 做深度代码与安全审查，7×24 运行。
2. **需求采集环（agent 旁听周会）**：每周状态会扩大至销售与客服参加，agent 全程旁听（暂不发言），逐字稿存入 Git 仓库，agent 直接照业务方原话更新或新建工单。
3. **业务自改进环**：agent 监控 Google Analytics、PostHog、New Relic 与服务器报错并自动提单。自述战果：PostHog 暴露出若干关键搜索词展示欠佳，agent 自动优化后，在零人工介入下，一周内搜索到结账转化率从 **1.1% 升至 5.3%**；发布频率从每月 1 次变为每周 7 天持续发布，单日最高达 **50 次**小改进。

支撑该流程的底座是**代码库与文档库双仓库 + Markdown `work packet`**：`AGENTS.md` 把两仓库指给所有 agent，每个 `work packet` 带 **Gherkin** 验收标准、会议逐字稿和关联 issue，完工后由 agent 回写实现思路与取舍留痕。工单系统从 JIRA 换至 Linear 但人类几乎不登录，日常交互全经跑在 `omp` 里调 Slack API 的 agent 完成；电商平台底层出现故障时，agent 甚至直接开第三方供应商工单并即时跟进。

### 2. 踩过的两类典型故障

- **Slack 自信答错**：agent 偶尔非常自信地给非技术同事发完全错误的回答。三层修法：长期人工盯盘 → 消息发出前加 **judge LLM** 审核 → 上线 **Slack emoji 反馈**，每晚结合整条对话结果自动复盘改 prompt。
- **规则过严引发 Codex 套娃烧额**：规则要求「每个 work packet 结束后提交标完成的收尾 commit」且「所有改动走 PR 并经 Codex 审查」。当 Codex 对无代码改动的收尾 PR 发起深度 review 后，agent 又开新 PR 响应，形成循环，**不到 24 小时耗尽大号 Codex 订阅整周额度**，最终靠豁免收尾 commit 止损。

### 3. 外部事实核查：公司体量、套件底座与 Dark Factory 定性

公开渠道核查（2026-12-23）揭示了 Blend Supply 能以 1 人跑通的真实边界：

- **公司体量与复杂 B2B 套件**：官网核实 Blend Supply 在美国 5 个州运营 **6 个仓库与配送中心**，页脚标明 `Family-owned since 1946. All-in on coatings since 2014.`，商业数据库估员工约 41–90 人（LinkedIn 42、LeadIQ 41、Growjo 90，GovTribe/ZoomInfo 标 51–200/250 宽区间；营收估算跨 $10M–$100M 无官方财报）。官网目录挂 **855 个品牌、616 家制造商**（单 3M 即 33,447 商品，电商专员 LinkedIn 称 **100,000+ products**）。系统核心已由四套商业套件托底：**Adobe Commerce Cloud**（即 Magento 企业云，承载 B2B 合同价、议价单、Quick Order 与 Net 30）+ **Epicor Prophet 21 ERP** + **Akeneo PIM** + **ShipperHQ**。
- **无冷启动成本的公开时间线**：Joshua 2008 年创办 Adobe Commerce 代理机构 **Creatuity**（总部德州，波兰有工程团队），曾任 Magento Association 董事会主席，运营至 **2026 年中关闭**。2026 年 3 月 Blend Supply 电商专员在 LinkedIn 公开致谢 Creatuity 与 Joshua Warren 完成网站大改版；2026 年夏 Joshua 以嵌入式交付工程师身份接手并称 Blend Supply 为 “a client”。也就是说，这套工厂由熟悉同一平台 18 年的老兵在成熟商业套件之上搭建，主攻外围增量迭代与集成，而非陌生团队从零自研底层 ERP。
- **对照 Dan Shapiro 五级分级的 Dark Factory 定性**：Dan Shapiro（2026-01-23）把 Level 5 **Dark Factory** 定义为「把 spec 变成软件的黑盒，类比日本 Fanuc 关灯运行的机器人工厂」（Level 4 则是人当 PM 写 spec、离开 12 小时验收测试）。Blend Supply 在日常执行层面已贴近 Level 5（0 手写、0 人工 review、监控自动触发修复上线），但并非「set it and forget it」——Joshua 仍需持续在车间外修 Slack 幻觉、排 Codex 套娃故障、并随每周新模型（写文前 5 天发布 19 个新模型）调整模型角色配置。

## 二、Twill：三终端编排、四步除根防线与存量团队改造

### 1. 4 个月脱离无代码平台与三终端编排

Twill（内推招聘平台）早期建在 Bubble + Airtable 上，数据层如同一堆 CSV。2026 年 4 月起由 2 名工程师（Cate Huston 与 1 名全职工程师，7–8 月多 1 名 6 周实习生）重写 Node.js 前端 + Go API。Cate 扔掉了三项教科书计划：弃 AWS 后端改 **Render + Neon**（仅留 S3，两天跑通）；放弃新旧双轨并行、接受一次性切换；7 月 4 日功能齐备后顶住 CEO 需求推迟至 8 月 2 日上线，多留 1 个月做迁移与加固。

生成代码便宜后，Cate 一度同开 9 个终端并用颜色区分，反而 DDoS 了自己并因冲突烧掉 CI 时长。收束后的固定工作形态为**三终端**：

- **Terminal 1**：专心逐项处理标了 `needs human` 的工作。
- **Terminal 2**：orchestrator，随时并行推进 3-5 个 PR。
- **Terminal 3**：merge queue，串行合并并做最终验证；没参与写代码的 merge queue Claude 审起 PR 比干活的 Claude 严格得多，直接抬高了上游质量。

她随后用 **1 周**把这套体系复刻到 DRI Your Career，核心是 4 件过去大团队花几年才配齐的基础设施：发布分支与定时发版（无值班 SRE 时把风险控在白天清醒时段，加 Chromatic 视觉快照与数据库专检）、orchestrator + merge queue（利用夜间/周末跑任务）、P0–P3 看板与下版主打功能打标（防止合 50+ 零碎 PR 却没交出一个完整大功能）、以及全套 DevEx（ephemeral DB、鉴权 E2E、环境变量校验、完整 design system、每晚自动备份）。

### 2. 四步除根法与防假通过检查

Cate 援引路透社 Meta 事故数据（内部变更 +220%、触达用户 +36%、重大事故 +40%、救火 +70%）论证「产出量不再是问题，转化为业务价值才是」。她将 `guardrail` 定义为 “A guardrail is a way to prevent problems.”——`CLAUDE.md` 里从第一天就写着必须加测试，但 agent 也不爱读手册，直到接入强制检查才生效。其核心除根公式为：**fix the instance → name the class → detect it → make it impossible to write**：

- **ID 传错（存在串户风险，被告警捕获）**：8 月 26 日仅员工端可见页面把 `user_account.id` 误传给 `candidate.id`（同为整数，一旦碰撞可能静默读写他人数据；由告警捕获并数小时修复）→ 命名 “silent wrong-entity resolution” → 9 月 2 日在测试库错开两表自增序列抓碰撞 → 9 月 23–26 日在 `sqlc` 边界加类型化 ID，传错直接编译报错。
- **货币单位翻车**：8 月 4 日上线出 $500K 悬赏（应为 $5K）bug → 8 月 5 日加视觉快照 + 统一 `money.ts` 与品牌类型 `Cents` 让裸数编译报错 + 规定测试值须来自系统真实存储值，禁止反推公式凑绿。
- **NULL 扫描 500 报错**：6 月 17 日修个例加 CI 绊线 → 6 月 18 日加棘轮守卫禁止新增手写 SQL → 6 月 18–30 日用约 40 个 PR 全迁至 `sqlc`。
- **防假通过与高危拦截**：70% 覆盖率管不住水测试，在 orchestrator 强制跑变异测试（先破坏修复证明指定测试失败、再恢复变绿，把证据写进 PR 正文）；退回 PR 前由独立 agent 仅按 `file:line` 复核；用 `block-migration-merge.sh` hook 阻止 Claude 合并数据库迁移 PR，必须人类拍板。

**实测数据与成本**：9 月规矩收紧后，PR ≤2 次 commit 合入比例从 8 月 67% 降至 53%，中位开启时间从约 1h 升至 3.5h，但 9 月仍合并 **779 个 PR**，且热修复从**整个 8 月约 10 次降至 9 月仅 1 次**。约 **1/3** 产出投向 guardrail（多为机械活，不等同于消耗 1/3 人类时间）；9 月 CI 费用超过 AI 费用（Max 订阅 + 夜间周末跑工厂）；8 月不含 Claude 的 velocity cost 约为 base cost 的一半。

### 3. 改造存量团队的 4 项起手动作

从零建厂相对容易，改造已有工程团队更难——当每个 IC 都带着一支 agent 车队时，不能只要求 IC「跑快点」，必须把原本由经理靠流程放大的判断力同步铺到团队层：

1. **优先教车队管理（fleet management）**：IC 习惯管理个人产出，必须共享多 agent 编排技能。
2. **翻历史事故复盘重建 guardrail**：从过往故障中挑最值得自动化的缺陷类别起步。
3. **用非人类信号暴露瓶颈**：盯紧 PR 开启时长、CI 重复次数、覆盖率缺口和 CI 账单，用客观数据把辅导抬高一层。
4. **划清人机分工，拒绝文档轰炸**：人类沟通应 “AI-augmented, not AI-driven”，核心对齐靠人签字的 spec，明确数据库迁移与发版等必须由人担责的关口。

## 三、两座软件工厂的横向对照

| 维度 | Joshua Warren（Blend Supply） | Cate Huston（Twill） |
| --- | --- | --- |
| 业务与系统底座 | 传统航空/工业分销商；四套成熟商业套件（Adobe Commerce + Epicor P21 + Akeneo + ShipperHQ） | 双边内推招聘市场；2 人从零重写 Node.js + Go API 取代无代码平台 |
| 人类介入点 | 0 手写、0 人工 review；人专职调产线、盯异常与换模型 | 人类把守核心 spec 签字、数据库迁移合并（hook 拦截）与定时发版 |
| 防错主手段 | 跨厂商模型复审 + judge LLM + staging 视觉测试 + 夜间 emoji 复盘 | 四步除根法（编译/类型封堵）+ 变异测试 + 独立 merge queue 复审 |
| 发布策略 | 7×24 连续小步部署（单日最高 50 次） | 发布分支 + 定时发版（无值班 SRE 时把风险留在白天） |
| 核心互补价值 | 上游需求与业务闭环（周会入 Git、PostHog 自动优化、Slack 直连业务、自动开供应商工单） | 下游工程质量防线与老团队转轨（三终端编排、四步除根、4 项存量改造抓手） |

## 证据边界

- **自述指标未做第三方复验**：Blend Supply 的 1.1% → 5.3% 转化率提升与最高 50 次/天部署、Twill 的 779 PR / 1 次热修复与成本比例均来自当事人博客自述，且 Twill 原文内嵌趋势图未附原始数值表。
- **Blend Supply 外包交接的未知项**：第三方目录对 Creatuity 整家公司的人数口径与统计时点不一（The Manifest 曾标超 40 人且无日期，LinkedIn 23 人，LeadIQ 2026 年 10 月停业后标约 16 人），不能合算为统一停业前规模；Creatuity 当年投入 Blend Supply 项目的专职人数、Blend Supply 网站代码量与日均订单量、Creatuity 2026 年中关停与 Blend Supply 代理合同终止之间的具体因果，以及非开发领域是否仍留外包，均无公开一手数据。

## See Also

- [The Pragmatic Engineer 2026 征文合集：82 篇一线 AI 工程实践全景](pragmatic-engineer-2026-essay-challenge.md) — Part 1 与 Part 2 六大分类全景对照
- [AI Software Factory 概念与真工厂短名单](ai-software-factory-landscape.md) — 软件工厂五要素判据与开源平台短名单
- [Factory Gate 参照标准（Backlog Loop 全流程）](factory-gate-reference.md) — Goossaert 七阶段与机械 gate 清单，与 Cate 四步除根法互补对照
- [Software Factory 防 Slop、验证边界与 Trash Mountain 教训](software-factory-slop-and-verification-limits.md) — 防 slop 与验证上限的演讲综述
- [roboomp：自托管 GitHub 维护流程](roboomp-github-maintenance-factory.md) — 另一套基于 OMP 的自动化维护工作流参考
