# Atlassian Living Factory、Teamwork Graph 与 AMP 多人协作框架

> Sources: Mike Cannon-Brookes / Latent Space 播客（经 InfoQ 2026-12-25 编译与原页核对）；Atlassian FY2026 Form 10-K（2026-08-14）与 FY26 Form 10-Q / Modern Slavery Statement；Atlassian Teamwork Graph CLI FAQ（2026-12-23）与 Rovo MCP 选型指南；Atlassian AMP 官网、发布博客与设计规范（2026-10-06/07）；《No AI Slop Manifesto》（2026-12-26 抓取）
> Raw: [Atlassian Living Factory、Teamwork Graph、AMP 与《No AI Slop Manifesto》一手与编译来源摘录](../../raw/software-factory/2026-12-26-atlassian-living-factory-amp-teamwork-graph-and-slop-manifesto.md)
> Updated: 2026-12-27

## Overview

Atlassian CEO Mike Cannon-Brookes 在 2026 年底 Latent Space 访谈中否决了全无人「Dark Factory」叙事，提出 **Living Factory（有生命的软件工厂）**——人类必须投入与生产软件同等的精力持续维护和演进工厂本身。当 AI 把代码生成打便宜后，大型工程组织的瓶颈转向 CI 排队、开发环境维护、审查边界、企业上下文缺失与新功能触达；Atlassian 围绕 Teamwork Graph、DX 工程智能、Story Factory、收购 The Browser Company 与 AMP（Agentic Multiplayer Protocol）搭建了一套面向多人混合协作的平台布局。

## Living Factory、通宵烧费复盘与人机协同习惯

- **误差累积教训**：Mike 多次在睡前交办 Agent 通宵执行，醒来已花掉几千美元并遭到两位 CTO 之一的早间质问。复盘后归结为两类失误：未充分小规模测试即放大 1,000 倍；单轮 90%–99% 准确率连续执行 1,000 轮后误差逐轮叠加，最终产出整批丢弃的垃圾。Atlassian 允许团队在几百到几千美元成本内试错，但要求复盘并公开分享教训。
- **审查边界立场**：肯定《No AI Slop Manifesto》凝聚共识的作用，但指出部分代码变更可跳过审查，与所有代码都免审是两回事，如何划分审查比例仍是未解难题（对照宣言原文第 17、18、20 条可见，宣言本身已明文留出低风险免审与按风险抽审的边界，见 [Software Factory 防 Slop、验证边界与 Trash Mountain 教训](software-factory-slop-and-verification-limits.md)）。
- **拒绝 RNG Jesus（随机赌运气）**：Mike 将完全不了解过程、纯靠赌运气期待正确输出的用法调侃为 RNG Jesus（Random Number Generator，游戏圈 RNGesus 谐音梗）。其个人按任务场景切换四种用法：明确步骤清单（A→B→C→D）；先出初稿再盘问改动；探索与原型阶段先要多方案由人拍板（仅简单重复小 Bug 直接委派）；让 Coding Agent 反向提问引导人思考。

## 万人组织瓶颈与 DX AI SDLC Index

Atlassian 于 2025-11 完成收购工程智能平台 DX，并在 2026 年底追踪工程组织级效能变化：

- **个体提速与组织拥堵脱节**：单人 AI 工具加速了个人 Inner Loop，但汇入大型工程组织后暴露出三处新拥堵点——**CI 队列等待**（Atlassian 正试验每次合并只跑部分测试、定期执行全量测试并按需回滚）、**开发环境维护成本攀升**（npm 等依赖高频更新引发兼容报错），以及 **PR 审查失衡**。
- **双口径统计与两项转向信号**：InfoQ 导语引 Atlassian 11 月 AI SDLC Index 称 227 家企业样本中 AI 编写代码占合并代码比例达 **69.7%**；访谈正文 Mike 口述 SDLC Index 汇总了 **500 多家企业、超过 34 万名工程师**的数据。DX 结合定量指标（DORA、PR 周期、Token 成本、代码行级别追踪，覆盖 Bitbucket、GitHub、GitLab 与自建版本库）与定性问卷（询问最受不了的三个痛点），并支持至少 10 家同类型企业匿名池对比。数据呈现两项转向：一是 AI 支出开始下降，企业告别 Token 消耗排行榜与放任运行四天，转向 ROI、多模型组合与智能 Harness 路由；二是 10 月观察到 AI 代码留存率（Code Survivorship）明显变化，但仅有单月数据，还需看 11 月与 12 月后续走势。
- **否决按 Story Points 付费**：外包承接方自估故事点并按点收费极易引发估算膨胀；DX 的单位产出旨在跨公司抽象通用尺度，并不直接拿故事点计价。

## Teamwork Graph：对外开放形态与 CLI vs MCP 分工

Teamwork Graph 积累 8 年，全平台对象与连接超过 **2500 亿个**（单家大客户案例超 1 亿），以强类型屏蔽工具差异（跨 Bitbucket、GitHub、GitLab 查 PR；跨 Confluence、Google Sheets、SharePoint、Box 查文档），新增 **Agent Sessions** 将过往会话沉淀为长期记忆。Atlassian 一方披露部分对比案例省 **20%、30%，甚至超过 40%** Token。

Teamwork Graph **面向所有 Atlassian Cloud 客户开放**，并非内部专用，提供两套互补官方入口：

| 入口 | 适用运行环境 | 鉴权与计费口径 |
|---|---|---|
| Teamwork Graph CLI（`twg`） | 终端、脚本、CI/CD 与多跳图谱查询（官方在终端场景更推荐以省 Token） | 个人登录默认支持 OAuth 2.1，亦支持 PAT；免费安装，基础单产品读写免费，跨应用聚合或 AI 推理 `[Enriched]` 命令每次消耗 1–10 个 Rovo Credits |
| Rovo MCP Server | 网页端 LLM、IDE 或无 shell 权限的沙箱 | OAuth 与宿主原生鉴权 |

权限与边界：两条入口均严格继承认证用户现有权限与组织 IP/地域白名单，不额外扩权；`twg` 本地二进制必须联网访问云端 API，不支持离线模式，也不覆盖纯本地部署的 Data Center。

## Story Factory、组织进阶与收购 The Browser Company

- **Story Factory（解决新功能无人问津）**：针对更新日志过长、功能写出却「躺在货架上没人用」的新问题，内部以 Swift 重写的 Loom 桌面客户端为对象，让系统读取 Swift 源码并生成像素级复刻的 React / HTML / CSS 版本，挂钩 **Design Tokens**，自动驱动界面操作并渲染高保真 **4K 视频**；支持程序化切换深色模式（含播放中途开关）、多语言翻译与主题本地化改写，单次批量生成 **20 段完整 4K 视频**。每个 PR 自动触发该管线的闭环尚未完全接通。
- **组织演进路线**：Atlassian 覆盖全球 85%–90% 的《财富》世界 500 强企业，软件开发团队仅占用户群约 30%，其余 70% 为业务、服务、运营、管理与产品团队。Mike 将近 18 个月 AI 使用演进排成 `Prompting -> Skills -> Agent -> Harness -> Context -> Loops -> Factories`，提出「从 Novice 到 Native」的渐进曲线（马 -> 自行车 -> 汽车 -> 飞机 -> 宇宙飞船），并用「巫师塔」比喻判断顶尖与普通开发者的长期效率差距会随高 ROI 实践复制简化而收敛。
- **收购 The Browser Company（Arc / Dia）**：2025-09-04 宣布最终协议，对外公布约 **6.1 亿美元**全现金（含被收购方账面现金）；SEC FY26 Form 10-Q / 10-K 披露已于 **2025-10-20** 完成 100% 股权交割，会计口径总收购价款为 **4.883 亿美元**（4.815 亿美元现金 + 680 万美元非现金结算）。战略意图是覆盖不长驻终端的知识工作者：Dia 内置完整 Linux 虚拟机与浏览上下文（含 Morning Brief 早间简报），已发布 Windows 版本并重写迁移相当一部分 Arc 功能。

## AMP（Agentic Multiplayer Protocol）：非底层线协议的协作治理框架

2026-10-06/07 于 Team '26 Europe 发布的 **AMP**，名称带 Protocol，但在技术定位上并非供外部厂商实现的底层通信线协议，而是构建在 MCP、A2A 与 Teamwork Graph 之上的产品交互规范、协作模式与企业治理体系；外部 Agent 仍经 MCP、A2A 或 CLI 接入。

官方设计规范定义四种协作模式（Single player、Delegation、Paired collaboration、Multiplayer）与三层架构：

| 层级 | 核心机制 |
|---|---|
| Real-time & Async Collaboration | Loom 视频布置任务、Confluence `@mention`、Jira 指派，提供实时协作光标（telepointer）与文本插入高亮 |
| Identity & Shared Presence | 圆形头像保留给人类，所有 Agent（含 CLI/MCP 接入者）强制使用六边形头像（16px–46px）与挂绳工牌卡片（lanyard card）；编辑历史固定大号 Agent 头像配偏移 2px 小号触发人头像；支持 Local session sync 将本地会话回传 Jira 看板；页面浏览量计入活跃 Agent |
| Context & Governance | Teamwork Graph（含新增 Rovo Code Search、Atlassian Insights 20+ 结构化数据源、80+ 连接器）提供上下文；Atlassian Guard 与规划中的 Agent Accounts、Non-Human Identity Inventory 管控权限与一键吊销，支持 EU AI Inference 与 ISO 42001 合规 |

## 证据边界与二手编译稿核查

- **Atlassian 员工数三项独立事实与推断分界**：① Atlassian FY2026 Form 10-K（截至 2026-06-30）全职员工为 **13,301 人**（FY2025 为 13,813 人，同比下降 3.7%），实行 Team Anywhere 分布式办公（46 家子公司分布于 16 个国家，非全在澳大利亚；第三方 LinkedIn 档案显示美国约 29%–34%、澳大利亚与印度各约 17%–28%，印度团队近 75% 为研发岗位），YouTube 原页与 Atlassian 官博摘要均写 `13,000 people`；② 多家第三方自动转写站（Whipscribe、Podwise）对应位置转写为 `30,000`；③ InfoQ 微信编译稿正文写为「3 万名员工」（且提及研发近 1 万人，10-K 未单列研发精确人数）。*推断与缺口*：InfoQ 的「3 万」大概率受自动转写把 `thirteen thousand` 误转成 `thirty thousand` 影响，但 InfoQ 未披露所用底稿来源，本次亦未直接核听原视频音轨。
- **标题戏剧化加工与一方口径**：InfoQ 导语带引号的「无人软件工厂纯属胡扯！」未出现在正文 8 节对谈中；标题的「烧掉十万美元 Token」在正文第 8 节仅为 Mike 的口头推测，非经核实事故。Teamwork Graph 省 20%–40%+ Token、Story Factory 演示与 Dia 口碑均属 Atlassian 一方陈述，无独立第三方评测；AMP 中 Agent Accounts 与 Non-Human Identity Inventory 标注为规划中能力，未逐项实测生产可用性。

## See Also

- [Software Factory 防 Slop、验证边界与 Trash Mountain 教训](software-factory-slop-and-verification-limits.md) — Dex Horthy、《No AI Slop Manifesto》与验证边界对照
- [AI Software Factory 概念与真工厂短名单](ai-software-factory-landscape.md) — 通用软件工厂判据与开源实现短名单
- [Coding Agent 三层刹车、测试反作弊与 Leading Words](../harness-engineering/three-brakes-and-leading-words-for-coding-agents.md) — Matt Pocock 的确定性检查、评审分离与领域术语压缩
- [HumanLayer 协作工作台：多机 daemon 与 WSL2 试用](../agent-development-environments/humanlayer-collaboration-workspace.md) — HumanLayer 并入 Factory 后的多人协作演进对照
