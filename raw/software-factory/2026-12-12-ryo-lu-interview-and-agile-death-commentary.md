# Ryo Lu 访谈与《敏捷这次真的死了》观点摘录

> Source: 公众号「歪脖抠腚」2026-12-11（据 INSIDE《塞掐 Side Chat》E435 YouTube 英文字幕整理）；公众号「撞击复杂核作社」2026-12-10《敏捷这次真的死了》
> Collected: 2026-12-12
> Published: 2026-12-11

## 来源一：前 Cursor 设计主管 Ryo Lu 访谈整理（歪脖抠腚，2026-12-11）

- 原文 URL：https://mp.weixin.qq.com/s?__biz=MzY0MDAzNzk3MA==&mid=2247486981&idx=1&sn=13777fa5a255b9407e82adcfc46f56f0
- 原始节目：INSIDE《塞掐 Side Chat》E435（2026-12-07 播出，75 分钟，https://www.youtube.com/watch?v=L-bVNuS1x2k）。
- 证据边界：原声为中文口语，公众号文章经 YouTube 英文字幕二次转译整理；涉及公司人数、营收占比、收购与同事去向均属 Ryo Lu 单方口述回忆，无第三方交叉核实。
- 关键论点与经历摘录：
  - 批评大公司敏捷流程与跨职能内耗：在两三百人的 Asana 经历产品写文档、设计师画图、工程师写代码全靠会议串联，回头把敏捷流程定性为 `bullshit`。
  - 2024 年 11 月前后（Claude 3.5 时期），Notion 扩至约 1000 人、规划会上力推方向被推到「明年下半年再说」，他回家用 Vercel v0 与 Cursor 一周做出可交互原型，并在 Cursor 设置深处打开早期工程师 Ian Huang（黄绍儒）实现的自动应用代码到文件的隐藏开关，此后不再碰 Figma。
  - 对比 Notion 后期自研微调模型 + 专属 XML 方案效果很差，顿悟大语言模型把输入转成文本，而在人类全部书面语言里唯有代码是能被执行、能动起来变成真实软件的媒介。
  - 2026 年离开扩至约 1200 人的 Cursor 后搬去台北，用初代 Mac OS 风格重构网页系统 ryOS。
  - 对 AI 行业分歧的表态：主持人以「三千个 PR」指认 Lauren（poteto），Ryo 表示因价值观截然不同已在 X 上将她屏蔽；认为只看代码量与 PR 数会让人交出大脑、主仆颠倒，连代码都顾不上看。
  - 回应 Sam Altman 的文艺复兴比喻时区分两条路线：一条是把 poteto 归入其中的「软件工厂」（人当监工，让 Agent 产出三百个自己看都不看的 PR）；另一条是用 AI 把实现周期从一年压到一周，让倾注了四五年思考的作品得以面世（举 Stripe Press 三维实体书架网站为例）。

## 来源二：《敏捷这次真的死了》（撞击复杂核作社，2026-12-10）

- 原文 URL：https://mp.weixin.qq.com/s?__biz=MzkwMjUzMTY2Ng==&mid=2247484060&idx=1&sn=624a211a4915d36b36a00401d584560a
- 证据边界：作者为资深敏捷教练（早年亲历 ThoughtWorks 内部活动），全文属基于行业观察的观点评论，其中「7 人 1 个月变 1 人 3 天」、国内「不下十几场全国大会、上千场分享」与三阶段划分均为作者经验概括，无实证统计。
- 关键论点摘录：
  - 区分大写 Agile 与小写 agility：Agile 框架建立在「古法编程」（写代码贵、改代码更贵、工程师稀缺）的经济约束上；当一个成熟 Scrum 团队两周的活被 1 人带 Agent 压缩到一下午、反馈缩至 20 分钟级，故事点估算与两周评审会自行失效，但组织应对市场变化的小写 agility 反而更稀缺。
  - 提出 Agentic Coding 时代工程三角：价值（Value，供给暴涨后约束移到需求端与商业模式）、闭环（Loop）、信任（Trust，分为质量、对齐、透明三层，其中透明最薄弱）。
  - 观察 2026 年软件工程三次跃迁：上半年 SDD（开环写细规格锁不住概率模型）→ 年中 Harness / Loop / Graph（状态机与工具链护栏闭环）→ 11 月后 Impatient Programming（IMP，Obie Fernandez 逐条重写极限编程 XP 29 条规则，容忍九成中间产出被扔掉、把纪律焊进 CI/CD 与类型系统）与 Verifiable Software Engineering。
  - 推崇 Lauren Tan（poteto，金融专业起家，历任 Meta、Netflix、Cursor，现带 xAI Grok Bot 工程团队）提倡的 `Review Proof, Not Code`、信任倒金字塔、Lint 与类型系统第一道防线，以及 TLA+ 与 Lean 形式化验证。
  - 给企业的四条建议：有意识扩招无旧肌肉记忆的 00 后工程师、在内部划出带独立代码库与免逐笔报销 Token 预算的隔离实践沙箱、远离纯会务导向大会转而支持一线草根沙龙、提前投资 Impatient Programming 与形式化验证。
