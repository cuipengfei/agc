# Markdown 到 HTML 的两条渲染路线：OINK 1.9 与 answer-me-with-html

> Sources: 冯若航（Vonng）, 2026-12-08; OINK 官方组件参考（2026-12-09 读取）; QingYunA/answer-me-with-html README 与 docs/compare.md（2026-12-09 读取）
> Raw: [冯若航《别让 AI 直接吐 HTML 了，那是渲染器的活》](../../raw/agent-tooling/2026-12-08-vonng-md-vs-html-oink-1-9.md); [OINK 1.9 组件参考](../../raw/agent-tooling/2026-12-09-oink-1-9-components-reference.md); [answer-me-with-html 与本机出图 skill 版本更新](../../raw/agent-tooling/2026-12-09-amwth-archify-ve-version-updates.md)
> Updated: 2026-12-09

## Overview

冯若航在 2026-12-08 的文章里把「让 AI 直接输出 HTML」和「Markdown 写内容、渲染器出页面」两条路线摆在一起对比，核心判断是交换格式留在 Markdown，高密度呈现交给渲染器。OINK 1.9 与 QingYunA/answer-me-with-html 都遵循这条分工，但一个服务长期维护的多版本文档站，一个服务终端里的一次问答单页。

## 论点：交换格式与呈现格式分家

文章先认同 Claude Code 团队 Thariq Shihipar 对「直接看长 Markdown 体验差」的诊断，再反对他的药方。冯若航列出让模型直接输出 HTML 的三项硬伤：

1. 噪音极大，一大半字符是标签和样式，人改不动，模型下次读回来还得先嚼一遍噪音。
2. 浪费 token，几十个 Agent 天天产方案、写报告，HTML 比 Markdown 贵得多。
3. 丢了纯文本红利，Markdown 能进 Git、看 diff、逐行 review、合并分支；HTML 报告是一次性快照，改一个字 diff 里是一坨标签，改一段往往整份重写。

更根本的一句是「让模型每次手搓一份 HTML，等于让每个写报告的人兼职排版印刷」。他对 Thariq 所列 Markdown 罪状的反驳是：**「这哪是 Markdown 的毛病，分明是渲染器的毛病。」**

结论因此落在格式分工上：**「交换格式留在 Markdown，高密度呈现交给渲染器。」** 一份 Markdown 源码同时产出给人看的 HTML、给 Agent 读的 `index.md` 与整站检索用的 `llms.txt`，作者称之为「一份源码，两种读者，各取所需」。

他进一步判断，这套做法等效于为项目外挂了记忆，换 Harness 或 Agent 接手不用重新交代，甚至不需要 T3 Code、Orca 这类编排器就能起到类似 Agent Team 的效果。这一条是作者判断，原文未提供对照实验。

## OINK 1.9：整站文档的渲染器

OINK 是 Hugo 主题，1.9 的更新集中在三处：

- **多版本。** 基于 Hugo 原生版本维度，一次构建发布当前版与全部历史版；站内链接、全文搜索、语言切换、Markdown 导出锁在当前版本；按 V 双列对照新旧版本，按 B 对照语言；旧版 canonical 指向新版同页；发新版时只放改动文件，增量覆盖基线。示范站 `doc.pigsty.io` 收录 Pigsty v1.0 到 v4.6 的 29 册正式手册，加 v4.7 快照，共 30 个版本、中英双语、1.3 万个 Markdown 源文件；`doc.pg.center` 收录 33 个项目，其中 23 个组件的手册直接托管，合计 304 个手册版本、644 个「语言 × 版本」组合、7.4 万个 HTML 页面，支持包括阿拉伯语（RTL）在内的 8 种界面语言。
- **构建性能。** 12 月 2 日体检一份 5 版本、中英双语的 Pigsty 手册：生产构建耗时 62 秒，CPU 时间 179 秒，峰值内存 5.7 GB，产出 1 万多文件、1.2 GB；18 核的机器平均只跑满不到 3 个核。优化包括搜索索引并行化、Markdown 单次渲染、样式按需拆分（普通文档页 CSS 从 655 KB 降至 529 KB，gzip 体积少两成）。三站交替配对实测的后端全量构建（`hugo --minify`）数据见下表。
- **受众空间。** 把 Hugo 原生 roles 做成同仓多空间：公开手册挂根路径，内部规格放 `/spec/`，企业版放 `/enterprise/`；矩阵允许不对称，空格子自动从菜单、搜索与 `hreflang` 剔除；`listed: false` 隐藏入口，`index: false` 加 noindex 并清空 sitemap；公开页误链到内部空间时构建报警并指出源文件和链接。

| 站点与阶段 | 优化前 | 优化后 | 提速 |
|---|---|---|---|
| pgdoc 全量构建（3,310 页） | 45.73 s | 18.60 s | 2.46× |
| pgdoc Print 阶段 | 33.18 s | 1.64 s | 20.3× |
| pigsty.io 全量构建 | 15.72 s | 11.48 s | — |
| pigsty.io Print 阶段 | 4.74 s | 0.57 s | 8.4× |
| oink.pgsty.com 全量构建 | 8.98 s | 6.86 s | — |
| oink.pgsty.com Print 阶段 | 2.53 s | 0.29 s | 8.8× |

安全边界文章写得很直接：**「静态文件本身不是访问控制」**，隐藏菜单和 `noindex` 只防误入和爬虫，真机密要靠网关或 CDN 鉴权，或者拆成独立私有构建。单次构建也有边界：耗时与内存随「版本 × 语言」增长，需要冻结老版本样貌或体量超预算时，可以把老版本做成独立静态归档，版本菜单支持原生版本与外部归档混排。

## answer-me-with-html：单次问答的单页渲染器

`QingYunA/answer-me-with-html` 走的是同一种分工的轻量版本：模型只写短 Markdown 草稿，内置 Node CLI 接管版面、配色与图表坐标，约 50 ms 后产出单文件离线 HTML。README 的组件表列出 16 行：`flow`、`state`、`er`、`class`、`api`、`sequence`、`tree`、`timeline`、`limits`、`chart`、`annot`、`kv`、`callout`、`ask`、代码块与表格；`docs/compare.md` 自述为 12 components。

它自测 9 页手写 HTML 平均 4,893 tokens，同一批问题用该 skill 平均 612 tokens，约省 8×；耗时从 31 s 降到 12 s，约 2.6×；总账单降幅约 15%。README 明确说明基准只对比「直接让模型写 HTML」，未测量与其他出图 skill 的差距。

几个服务问答场景的专属件：

- `annot` 做逐词批注，`ask` 让读者在页面上选决策，再把回答汇总成一条消息粘回终端。
- 代码块支持 `src=` `lines=` 直引仓库真实文件，减少模型转抄。
- `am video` 把草稿变成带旁白的解说视频，README 的小测试称输出 token 少约 18×、速度快 12×。
- always-on 模式让每次结论都附一个 2 到 4 面板的小页面。

## 组件生态对照

两者都走「Markdown 草稿 → 本地渲染器」，但组件覆盖面不同。OINK 1.9 共 27 个组件，写作与排版、图表与公式、媒体与展示各 9 类；amwth 的组件表列 16 行，偏重问答与架构解释。

| 类别 | answer-me-with-html | OINK 1.9 |
|---|---|---|
| 架构与工程图 | `flow`（dagre 自动布局）、`state`、`er`、`class`、`sequence`、`tree` | `mermaid`、`plantuml`、`drawio`、`markmap`、`filetree` |
| 数据图表与公式 | `chart`、`limits` | `echarts`、`infographic`、`map`、`math`（构建期 KaTeX） |
| 表格与接口 | `Table`（ok/no/warn 与前端排序筛选）、`api`、`kv` | `table`、`fields`（类型/必填/默认值） |
| 代码与文本排版 | 代码块（`src=` `lines=`）、`callout`、`timeline` | `code`、`callout`、`tabs`（跨页同步）、`steps`、`badge`、`kbd`、`include`、`timeline`、`update` |
| 媒体与展示 | 无专门媒体组件，允许嵌原始 html / svg | `image`、`gallery`、`video`、`audio`、`asciinema`、`social`、`cards`、`timeline`、`update` |
| 对话交互与视频 | `annot`、`ask`、`am video` | 无页面回传交互，无自动解说视频 |

差别集中在两点：

1. **画图路线。** amwth 自造极简 DSL，用内置 dagre 算布局，零外部依赖、出页快；OINK 接 Mermaid、PlantUML、ECharts、AntV Infographic、Draw.io、KaTeX、Leaflet 等成熟生态，表达上限更高，但依赖站点构建和按页加载脚本。
2. **组件服务的场景。** amwth 独有的 `annot`、`ask`、`src=` 与 `limits` 围绕终端问答、评审与决策；OINK 独有的 `tabs`、`fields`、`include`、`update`、`asciinema`、`gallery`、`cards` 围绕长期维护的手册站。

## 选型分界

- **一次性问答、要快出可读单页**：`answer-me-with-html`。50 ms 出页，单文件离线，token 与等待都低。
- **长期维护的多版本文档站、知识库、团队账本**：OINK 1.9。多版本、受众空间、离线检索、`index.md` 与 `llms.txt` 一次构建产出。
- **专业系统图或本地仓库架构分析**：本机 `archify` 3.3，提供 10 类原生图、Markdown 单页 explainer 与 code-analysis，细节见 [LLM 出图的作者模型](llm-diagram-authoring-models.md)。
- **高度定制的图解与微交互**：本机 `visual-explainer` 0.16.0，`.src.html` 加 kit 标签，标签画不了时手写 SVG。

## 证据边界

- OINK 的构建耗时、版本规模与页面数来自作者文章的自报数据，交替配对实测在他自己的三个生产站上完成，本次未独立复测 `[single-source]`。
- amwth 的 token 与耗时基准来自 README 自述，只对比手写 HTML，未与 archify、visual-explainer 或 OINK 做对照 `[single-source]`。
- `docs/compare.md` 的对比信息标注为 checked on 2026-10-07，其中「Archify 五类图」已被本机 archify 3.3 的 10 类取代，属于过期描述。
- 「文档站等效于外挂记忆、可替代编排器」是作者判断，无对照实验 `[inference]`。
- 组件数量与能力来自 OINK 组件页与 amwth README 直读，未逐组件实跑 `[single-source]`。

## See Also

- [LLM 出图的作者模型：diagram-design、archify、answer-me-with-html 与 visual-explainer](llm-diagram-authoring-models.md) — 出图 skill 的四轴作者模型与几何校验边界。
- [视觉人机交互全景](../agent-interaction/visual-canvas-interaction-landscape.md) — 把「agent 生成图表交付给人看」放在交互光谱里定位。
