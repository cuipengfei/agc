# Atlassian Living Factory、Teamwork Graph、AMP 与《No AI Slop Manifesto》一手与编译来源摘录

> Source: InfoQ 微信公众号（林绮蓓编译、蔡芳芳编辑，2026-12-25，Latent Space 访谈 Mike Cannon-Brookes，原视频 https://www.youtube.com/watch?v=5AC_gIAjrtg）；Atlassian FY2026 Form 10-K（截至 2026-06-30，2026-08-14 提交，https://www.sec.gov/Archives/edgar/data/1650372/000165037226000036/team-20260630.htm）与 FY26 Modern Slavery Statement；Atlassian FY26 Form 10-Q Business Combinations（https://www.sec.gov/Archives/edgar/data/1650372/000165037226000027/R15.htm）；Atlassian Teamwork Graph CLI FAQ（2026-12-23，https://developer.atlassian.com/cloud/twg-cli/faq/）与 Rovo MCP 选型指南（https://support.atlassian.com/rovo/docs/teamwork-graph-cli-and-rovo-mcp-decision-guide/）；Atlassian AMP 官方页与设计规范（2026-10-06/07，https://www.atlassian.com/platform/agentic-multiplayer-protocol、https://www.atlassian.com/blog/company-news/team26-europe-ai-platform、https://atlassian.design/amp）；《No AI Slop Manifesto》（https://www.slopmanifesto.com/ 与 https://gist.github.com/dexhorthy/4cc96f01be5b1208519e75dad250a948）
> Collected: 2026-12-26
> Published: 2026-12-25

## 一、Latent Space 访谈 Mike Cannon-Brookes（InfoQ 编译稿摘录与口径核对）

- 微信发布：InfoQ（`__biz=MjM5MDE0Mjc4MA==`，`mid=2651300184`），2026-12-25 12:00 UTC+08:00，标题《一觉醒来被 CTO 灵魂拷问：Jira 创始人亲测无人软件工厂，揭秘行业烧掉十万美元 Token 却全盘搞砸的真相》，原播客为 Latent Space（主持人 swyx 对话 Atlassian CEO Mike Cannon-Brookes），YouTube 链接 `https://www.youtube.com/watch?v=5AC_gIAjrtg&t=1s`。
- **Living Factory 反对 Dark Factory**：Mike 反对全无人软件工厂（Dark Factory），主张 **Living Factory**——人类花在改进与演进工厂本身上的精力与生产软件同等重要。正文第 7 节原话意为「相信无人软件工厂能够神奇地、自动地构建出所有技术产品，最终会被证明是非常糟糕的想法」；InfoQ 导语首句带引号的「无人软件工厂纯属胡扯！」未出现在正文 8 节对谈实录中。
- **通宵跑 Agent 失控账单**：Mike 多次睡前交办 Agent 通宵执行，醒来已花掉几千美元并收到公司两位 CTO 之一的早间质问；复盘原因为未充分小规模测试即放大 1,000 倍，以及单轮 90%–99% 准确率连续跑 1,000 轮后的误差逐轮累积。Atlassian 允许在几百到几千美元范围内试错，要求复盘并内部公开分享。标题中的「烧掉十万美元 Token」在正文第 8 节仅为 Mike 的口头推测（"我敢肯定，外面已经有人在 Token 上花掉了十万美元，然后才意识到自己搞砸了"），非经核实的事故实录。
- **四种个人使用习惯（拒绝 RNG Jesus）**：明确步骤清单（A→B→C→D）；先出初稿再盘问改动；复杂探索与原型先要多方案由人拍板（简单重复小 Bug 才直接委派）；让 Coding Agent 反向提问引导思考。将盲信黑盒结果称为 RNG Jesus（Random Number Generator，游戏圈 RNGesus 谐音梗，比喻全凭随机运气）。
- **万人工程组织拥堵与 DX AI SDLC Index**：
  - Atlassian 于 2025-11 完成收购工程智能平台 DX。
  - 双口径并存：InfoQ 导语引 Atlassian 11 月 AI SDLC Index 称 227 家企业样本中 AI 编写代码占合并代码比例达 **69.7%**；访谈正文第 5 节 Mike 口述 SDLC Index 汇总了 **500 多家企业、超过 34 万名工程师**的数据。
  - 个体开发提速（Inner Loop）未同步提升组织交付，主因为 **CI 队列等待**（Atlassian 正在试验每次合并只跑部分测试、定期执行全量测试并按需回滚）、**开发环境维护成本攀升**（如 npm 等依赖高频更新导致兼容报错）与 **PR 审查失衡**。
  - DX 结合定量（DORA、PR 周期、Token 成本、代码行级别追踪，覆盖 Bitbucket、GitHub、GitLab 与自建版本库）与定性问卷（询问开发者最受不了的三个痛点），并支持团队内、跨职能系统与至少 10 家同类型企业匿名池参照。
  - 近期信号：AI 支出开始下降，企业转向 ROI，放弃 Token 消耗排行榜与放任运行四天的做法，转向多模型组合与智能 Harness 路由；DX 在 10 月观察到 AI 代码留存率（Code Survivorship）出现明显变化，但 Mike 提醒仅有单月数据，还需看 11 月与 12 月表现。反对按 Story Points 付费（外包自估易引发估算膨胀）。
- **组织演进与产品布局**：
  - Atlassian 上市十周年（约 42 次季度财报会），IPO 次日才首次纳入外部融资；覆盖全球 85%–90% 的《财富》世界 500 强企业，软件开发团队仅占用户群约 30%，其余 70% 为业务、服务、运营、管理与产品团队。
  - 近 18 个月 AI 使用演进链：`Prompting -> Skills -> Agent -> Harness -> Context -> Loops -> Factories`；提出「从 Novice 到 Native」的渐进过渡（马 -> 自行车 -> 汽车 -> 飞机 -> 宇宙飞船），曲线无终点。
  - 「巫师塔」比喻：短期十倍程序员与普通开发者差距可能拉大，长期顶尖实践会被复制与简化，未必持续扩大。
- **Story Factory（内部系统）**：针对软件产出激增但更新日志过长、新功能「躺在货架上没人用」的问题，以刚用 Swift 重写的 Loom 桌面客户端为例，Story Factory 读取 Swift 源码并用 AI 编程工具生成像素级复刻的 React / HTML / CSS 应用，绑定设计系统 **Design Tokens**，自动操作界面并渲染高保真 **4K 视频**，支持程序化切换深色模式（含播放中途开关）、多语言翻译与概念主题本地化改写（如澳式英语悉尼歌剧院改为法语埃菲尔铁塔），单次批量生成 **20 段完整 4K 视频**。每个 PR 自动触发该管线的闭环尚未完全接通。

## 二、Atlassian 员工数、地理分布与 The Browser Company 收购核查（SEC 与官博）

- **员工总数三项独立事实**：
  1. Atlassian FY2026 Form 10-K（截至 2026-06-30，2026-08-14 提交）披露全职员工总数为 **13,301 人**（FY2025 截至 2025-06-30 为 13,813 人，同比下降 3.7%）。YouTube 原视频页与 Atlassian 官方博客摘要（`https://www.atlassian.com/blog/videos/atlassians-ceo-on-why-dark-factories-wont-replace-teams`）均写为 `13,000 people`。
  2. 多家第三方自动转写站点（Whipscribe、Podwise）对应位置转写为 `30,000`。
  3. InfoQ 微信编译稿正文写为「3 万名员工」（且提及研发近 1 万人，10-K 未单列研发精确人数）。
  - 缺口记录：InfoQ 未披露所用字幕或转写底稿来源，本次核查未直接收听原视频音轨。
- **地理分布**：Atlassian 2002 年创立于悉尼，总部仍在澳大利亚，实行 **Team Anywhere** 分布式办公；FY26 Modern Slavery Statement 记载其拥有 46 家子公司，分布于 16 个国家（10-K/公开摘要常作 15–16 国，含美国、澳大利亚、印度、荷兰、英国、波兰、菲律宾、加拿大、德国、新加坡、新西兰、葡萄牙、韩国、土耳其等）。多家 2026 年底第三方 LinkedIn 档案统计显示美国占比最高（约 29%–34%），澳大利亚与印度各约 17%–28%；《The Hindu BusinessLine》（2025-09-03）报道其印度团队近 75% 为研发岗位。
- **收购 The Browser Company of New York Inc.（Arc / Dia）**：
  - 2025-09-04 宣布最终协议，对外公布约 **6.1 亿美元**全现金（含被收购方账面现金）。
  - SEC FY26 Form 10-Q / 10-K Business Combinations 披露已于 **2025-10-20** 完成 100% 股权交割，会计口径总收购价款为 **4.883 亿美元**（4.815 亿美元现金 + 680 万美元非现金结算）。
  - 收购后相对独立运作，Dia 浏览器内置完整 Linux 虚拟机与浏览上下文（含 Morning Brief 早间简报），已发布 Windows 版本并重写迁移相当一部分 Arc 功能。

## 三、Teamwork Graph 对外开放形态（CLI 与 Rovo MCP）

- 积累 8 年、全平台对象与连接超 **2500 亿个**（单家大客户案例超 1 亿），强类型跨产品索引（屏蔽 Bitbucket/GitHub/GitLab 及 Confluence/Google Sheets/SharePoint/Box 差异），新增 **Agent Sessions** 记忆回流；Atlassian 一方披露部分对比案例省 **20%、30%，甚至超过 40%** Token。
- **面向所有 Atlassian Cloud 客户开放**（非内部专用），支持两套互补官方入口：
  - **Teamwork Graph CLI（`twg`）**：面向终端、脚本、CI/CD 与多跳图谱查询；个人登录默认支持 OAuth 2.1，亦支持 PAT；免费安装，基础单产品读写免费，跨应用聚合或含 AI 推理的 `[Enriched]` 命令（如 `twg context`、`twg collaborators`）每次消耗 **1–10 个 Rovo Credits**（从组织月度共享配额扣除）。
  - **Rovo MCP Server**：面向网页端 LLM、IDE 或无 shell 权限的沙箱环境，走 OAuth 与宿主原生鉴权。
- 权限与运行边界：严格继承认证用户现有权限与组织 IP/地域白名单，不额外扩权；`twg` 为本地二进制但必须联网调用云端 API，不支持离线模式，也不覆盖纯本地部署的 Data Center。

## 四、AMP（Agentic Multiplayer Protocol）官方架构与定位

- 2026-10-06/07 在阿姆斯特丹 Team '26 Europe 发布，官方定义为 "the collection of human-centric experiences, technologies, and patterns that shape how humans and agents work together on and off the Atlassian Platform"。
- **定位区分**：并非像 MCP 或 A2A 那样由外部厂商实现的底层通信线协议，而是构建在 MCP、A2A 与 Teamwork Graph 之上的产品交互规范、协作模式与企业治理体系；第三方 Agent 仍经 MCP、A2A 或 CLI 接入，接入后按 AMP 规则呈现与受控。
- **四种人机协作模式**（`atlassian.design/amp`）：Single player、Delegation、Paired collaboration、Multiplayer。
- **三层架构**：
  1. **Real-time & Async Collaboration**：Loom 视频布置任务、Confluence `@mention`、Jira 指派，提供实时协作光标（telepointer）与文本插入高亮。
  2. **Identity & Shared Presence**：圆形头像保留给人类，**所有 Agent（含通过 CLI 与 MCP 接入者）强制使用六边形头像**（16px–46px）并配挂绳工牌卡片（lanyard card）；编辑历史归属固定以大号 Agent 头像配右下角偏移 2px 的小号触发人头像；支持 **Local session sync**，将终端/IDE/CLI 本地会话回流到 Jira 看板与 Teamwork Graph；Confluence 浏览量与在场头像堆叠计入活跃 Agent。
  3. **Context & Governance**：由 Teamwork Graph（含新增的 Rovo Code Search 代码符号检索、Atlassian Insights 20+ 结构化数据源、80+ 外部连接器）供给上下文；由 Atlassian Guard 及规划中的 **Agent Accounts** 与 **Non-Human Identity Inventory** 管控权限范围、审计与一键吊销，支持 EU AI Inference 本地推理与 ISO 42001 合规。

## 五、《No AI Slop Manifesto》原文结构与审查边界摘录

- 来源：2026 年 AIE Code Summit 讲者与参会者共同起草，Dex Horthy 在闭幕演讲发布，致谢 17 位贡献者（Philip Kiely 至 Kyle Mistele，含 swyx、Tejas Kumar、Kent C. Dodds、Lauren Tan 等），2026-12-26 抓取官网已有 **1,869** 个公开签名。
- **五组核心价值**：Outcomes over output；Understanding over speed；Our own thinking over a model's first draft；Better work over easier work；Improving the system over patching the output。
- **22 条结构**：
  - 第 1–9 条（We believe）：产出与审查成本极端不对称（生成千行 PR 或十页文档成本趋近于零，审查成本恒定）；Slop 定义为生产方投入的心力少于消费方理解所需心力；使用 AI 本身不等于 Slop，放弃对质量与读者体验负责才是；Slop 在知识库、聊天与代码里复利累积并磨平团队对抗意志。
  - 第 10–21 条（Thus we the undersigned resolve）：珍惜人类注意力；动工前自行研读代码与先例；人承担交付意图、品味与后果；发送 Agent 起草内容须明示并核查关键部分；收到 Slop 友善提醒对方先审；同类错误出现两次即改进系统与 guardrail，能用 linter/类型检查拦的全交机器。
  - **关键审查边界条款（第 17、18、20 条）**：
    - 第 17 条：审点什么永远有超额回报（alpha），即便未来不再逐行读代码，仍需审计划、设计或结果。
    - 第 18 条：Agent 评审、linter 与验证器有用但不够，现阶段仍按风险高低（depends on the stakes）抽审一部分输出。
    - 第 20 条：明文声明未经审查的输出并不必然是坏事（"Unreviewed output isn't always necessarily bad"），一次性 prompt 与 vibe coding 是高杠杆工具，只有破坏目标结果（可用产品、可维护系统或团队时间精力）时才构成有害 Slop。
  - 第 22 条：坦承目前没人彻底想明白，无单一标准答案，随实践演进修订。
- **5 篇延伸资源**：swyx《No More Slop》、Tejas Kumar《Please stop the slop》、Jake Nations《Vibe Coding Our Way to Disaster》、Ghostty Maintainers《Ghostty AI Usage Policy》、Dex Horthy《Why Software Factories Fail》。
