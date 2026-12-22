# Blend Supply 用 Oh My Pi 搭软件工厂、Dark Factory 对照与外部事实核查

> Source: https://joshuawarren.com/blog/how-software-engineering-is-changing/ (2026-10-03); https://www.danshapiro.com/blog/2026/01/the-five-levels-from-spicy-autocomplete-to-the-software-factory/ (2026-01-23); https://www.blendsupply.com/about-us; https://www.blendsupply.com/locations; https://www.casestudies.com/company/creatuity-corp/case-study/blend-supply-streamlines-five-warehouse-b2b-operations-with-creatuity-corp; https://joshuawarren.com/about/; https://www.linkedin.com/posts/catherine-lundy-68224943_ive-done-site-overhauls-before-and-am-so-activity-7442173998047850496-7apN; https://linkedin.com/in/catherine-lundy-68224943; https://www.linkedin.com/company/blend-supply; https://leadiq.com/c/blend-supply/5a1d9d7823000054008d513c; https://growjo.com/company/Blend_Supply; https://govtribe.com/vendors/blend-supply-ltd-dot-3g4v9; https://www.linkedin.com/company/creatuity-corp-; https://leadiq.com/c/creatuity-corp/5a1da7db2300005c009b8781; https://themanifest.com/company/creatuity
> Collected: 2026-12-23
> Published: 2026-10-03 (Joshua Warren); 2026-01-23 (Dan Shapiro); 2026-12-23 (外部核查快照)

## 一、Joshua Warren 原文：Blend Supply 的 omp 软件工厂（2026-10-03）

### 背景与三条自动闭环

- 作者背景：自 1999 年起从事软件开发，2003 年获计算机科学工程学位，历任自由职业者、团队负责人、代理机构创始人，当前定位为嵌入式电商交付工程师与开源 AI 推理工程师。
- 企业背景：Blend Supply 为 1946 年创立的第三代家族企业（原文称 mid-sized business with a small IT team），分销航空与工业涂料、工具和修补材料。此前依赖外部代理机构（agencies，涵盖分析、架构、营销、文案、项目管理）建设和维护电商网站，一季度到半个月才发一次版，且过程基本是黑箱。
- 2026 年夏天 Joshua 加入，获得白纸授权，实行激进模式：**无人类手写代码，无人类做 code review**，仅他 1 名人类开发者且不写一行代码。核心编排基于 **`omp`（oh my pi）harness + GitHub Actions**：
  1. **开发与审查环**：1 个 agent 制定任务 spec，另 1 个 agent 实现，第 3、4 个 agent 做 code review；部署至 staging 后，LLM 运行单元测试、E2E 测试与视觉测试；另有通常使用**完全不同 AI 厂商模型**的 agent 做深度代码与安全审查，7×24 运转。
  2. **需求采集环（周会旁听）**：每周状态会扩大至销售与客服参加，agent 全程旁听（暂不发言），逐字稿存入项目 Git 仓库；agent 直接用业务方原话更新或新建工单，不再经 PM 或客户经理转述。
  3. **线上自改进环**：agent 持续监控 Google Analytics、PostHog（用户行为）、New Relic（性能）及服务器报错，自动追加或新建工单。
- 自述成果：
  - 发布频率从每月 1 次变为每周 7 天每天发布，有时单日多达 50 次小改进（as many as fifty small improvements per day）。
  - PostHog 数据帮助 agent 发现若干关键搜索词的商品展示欠佳，另一 agent 自动优化搜索结果；**零人工介入下，一周内搜索到结账转化率（search-to-checkout rate）从 1.1% 升至 5.3%**。

### 工具链、文件规矩与供应商交互

- **双仓库 + `work packet`**：代码仓库与文档仓库分离；会议逐字稿、工单工作包（work packet）全部以 Markdown 版本化存入 Git，`AGENTS.md` 把两仓库路径指给所有 agent。
  - 每个 `work packet` 按模板写明任务、**Gherkin** 语言验收标准、关联会议记录与相关 issue，让设计/实现/测试 agent 无需全库重搜；执行完毕后 agent 回写实现思路、取舍与踩坑，留下长期审计轨迹。
- **项目管理与沟通**：因高频交付从 JIRA 切到 Linear，人类几乎不登录 Linear。日常交互都在 Slack 进行——跑在 `omp` 里调 Slack API 的 agent（非普通 bot）直接对接销售和客服报障，每日发上线摘要，修完后直推根因与修复结果给提报人。
- **自动对接第三方电商平台供应商**：Blend Supply 站点跑在 Joshua 已深耕超 18 年的电商平台上；如今平台级问题由 AI agent 自动开供应商支持工单、提供完整复现上下文并近乎即时回复，开单量增加的同时解决耗时大幅下降。

### 真实踩过的两个坑与运维教训

1. **Slack 自信答错**：agent 多数时候回答正确，但偶尔极其自信地给非技术同事发完全错误的答复。三层修复：先长期人工盯每条 Slack 进出消息 → 加入 **judge LLM** 在发出前审核每条消息 → 上线 **Slack emoji 反馈**，每晚结合整条对话结果和表情反馈自动复盘改 prompt。
2. **规则过严导致 Codex 24 小时烧光一周额度**：他定下两条规矩——「每个 work packet 必须在 Git 提交一个标完成并附生产部署证据的收尾 commit」与「一切改动走 PR 且由 Codex 审查」。后来 Codex 审查行为变化，对只标完成、无代码改动的收尾 PR 发起深度 review，agent 又开新 PR 响应 review，形成套娃循环，**不到 24 小时耗尽大号 Codex 订阅整周额度**。最后改 Codex 配置并明确豁免仅标完成的收尾 commit。
3. **期望管理**：引用 RAND 等机构关于 80%+ 企业 AI 试点失败的报道，认为主因是误以为有开箱即用或「配好就不管（set it and forget it）」的方案。写作前 5 天内就有 19 个新模型发布，必须按角色持续重估性价比模型（未必全用旗舰）；不可按消耗 token 数衡量研发效率。

## 二、Dan Shapiro《The Five Levels》（2026-01-23）：Dark Factory 定义

- 借用美国 NHTSA 2013 年自动驾驶五级框架划分 AI 编程自动化层级：
  - **Level 0（Spicy Autocomplete 前）**：纯手写，偶尔查 AI 或按 Tab。
  - **Level 1（AI 实习生）**：把孤立小任务（单测、docstring）外包给 AI，节奏仍受打字速度限制。
  - **Level 2（结对助手）**：90% 自称 “AI-native” 开发者停在这里，像搭档一样结对写代码。
  - **Level 3（安全员/审码经理）**：AI 成了高级开发，人退居多标签审 diff 的经理，绝大多数人在此触顶并觉得体验变差。
  - **Level 4（PM 模式）**：人写 spec、与 AI 辩论 spec、打磨 skills、定计划，离开 12 小时后回来验收测试是否通过（Dan Shapiro 自称处于此级）。
  - **Level 5（Dark Factory）**：不再是传统软件流程，而是把 spec 变成软件的黑盒（“a black box that turns specs into software”），类比日本 Fanuc 无需人类进场、关灯运转的机器人工厂；当时仅见少数不到 5 人的小团队在实践。

## 三、外部一手事实核查快照（2026-12-23 采集）

### 1. Blend Supply 实际公司规模与网点

- 官网（`blendsupply.com/about-us`、`blendsupply.com/locations`）：全称 `Blend Supply, Ltd.`，页脚标明 `Family-owned since 1946. All-in on coatings since 2014.`，总部德州沃思堡（Fort Worth, TX）；Sherwin-Williams 授权航空涂料分销商，持有 AS9100 认证与 Hazmat 危险品运输资质。
- 实体网点：在美国 5 个州运营 **6 个仓库与配送中心**（Fort Worth HQ、Fort Worth 配送仓、Chattanooga TN、Lewisberry PA、Macon GA、Cahokia/St. Louis IL），支持当日发货与次日达。
- 员工与营收（私有公司无公开财报，均为第三方数据库估算）：
  - 员工数：LinkedIn 显示约 42 人，LeadIQ（2026 年 12 月快照）估约 41 人，Growjo 估约 90 人，GovTribe / ZoomInfo / Cience 标在 51–200 或 51–250 人宽区间。
  - 年营收估算：Growjo 估 $22.1M，GovTribe 标 $10M–$50M，LeadIQ 估 $50M–$100M。

### 2. Blend Supply 软件系统与商业套件体量

- 商品目录规模（官网实时页面实查）：官网列出 **855 个品牌**、**616 家制造商**，其中 3M 单个品牌即有 33,447 个商品（BOX Partners 12,619、Dynabrade 8,228、Milwaukee 8,001、Coilhose 5,779、Sherwin Williams Aerospace 5,421）；电商专员 Catherine Lundy 在 LinkedIn 资料中写明目录为 **100,000+ products**。
- 核心系统构成（官网 URL 特征 `/static/version.../frontend/BlendSupply/default/en_US/...`、`/negotiable_quote/quote/` + CaseStudies.com 上 Creatuity 公开案例多源证实）：
  - **Adobe Commerce Cloud**（即 Magento 企业云）：承载 B2B 合同价、阶梯价、父子企业账户、议价单、Quick Order（粘贴 SKU/传 CSV）、销售代客下单与 Net 30 账期；对应 Joshua 原文「worked with for over 18 years」的电商平台。
  - **Epicor Prophet 21（P21）ERP**：实时同步商品主数据、客户专属价格、多仓实时库存、订单与发货追踪。
  - **Akeneo PIM**：集中管理商品信息单一数据源。
  - **ShipperHQ**：多仓履约与多承运商（含 LTL 零担与危险品）运费逻辑。

### 3. Creatuity、Joshua Warren 与外包交接时间线及未知项

- **已核实事实**：
  - Joshua 个人 About 页（`joshuawarren.com/about/`）：2008 年创办电商代理机构 **Creatuity**（总部德州，波兰有工程团队），曾任 Magento Association 董事会主席，一直运营 Creatuity 至 **2026 年中关闭**（“I founded Creatuity in 2008 and ran it until it closed in mid-2026”）；目前主业已转向开源本地 AI 推理与硬件驱动，仅在 Warren Applied Labs 下保留少量电商顾问工作，并称 Blend Supply 为 “a client”。
  - 2026 年 3 月（2026 年 12 月前约 9 个月），Blend Supply 电商专员 Catherine Lundy 在 LinkedIn 发帖致谢 Creatuity、Adobe Commerce、Joshua Warren 与 Megan Hanson 完成网站大改版。
  - 第三方目录关于整家 Creatuity 的人数口径与时点不一致：The Manifest 曾标超 40 人（未注统计日期），LinkedIn 页面显示 23 人，LeadIQ 标为 2026 年 10 月约 16 人（此时已在关停之后）。
- **明确未知项**：
  - Blend Supply 网站代码库行数、日均订单量、线上销售额占比与自研集成模块体量均无公开数据。
  - Creatuity 当年具体投入 Blend Supply 项目的专职人数，以及其他外部代理机构的人手规模无公开一手数据。
  - Creatuity 2026 年中关停与 Joshua 夏季接手时间相邻，但公开资料未说明 Blend Supply 与 Creatuity 及其他代理机构的合同具体何时、因何终止，也未披露营销等非开发领域是否仍保留外包。
