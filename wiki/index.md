# Knowledge Base Index

## agent-harness

Agent harness 的 prompt、上下文架构与运行形态差异。

| Article | Summary | Updated |
|---------|---------|---------|
| [Hermes vs OpenClaw 架构差异](agent-harness/hermes-vs-openclaw-architecture.md) | 相同模型表现差异背后的 prompt、技能加载、压缩、记忆和用户建模因素 | 2026-08-30 |
| [托管个人 Agent 与自托管 Agent](agent-harness/hosted-agents-vs-self-hosted-agents.md) | Muse、Grok Bot、Dots 与 Hermes、OpenClaw 的托管云端电脑、账户集成、浏览器配置与证据边界；2026-12-31 补五类常驻系统锚点框架及 Claude Duet、基于 OpenClaw 的 Microsoft Scout/Autopilot、Perplexity Teammates、Manus 2.0/Cue、Traversal Workers、Resolve AI 与静默心跳机制 | 2026-12-31 |
| [SoL-Pi 与 OMP 兼容性](agent-harness/sol-pi-omp-compat.md) | SoL-Pi 四机制与 OMP 18.3.0 兼容矩阵；Kiro 关联说明补充 OMP 18.22.2 内置 provider 与 ns-omp-provider-kiro 0.5.3 注册冲突及禁用验证 | 2026-11-18 |
| [OmO 停止条件与意图检测机制](agent-harness/omo-stop-condition-mechanisms.md) | OmO 三层停止机制：代码层 &lt;promise&gt; 标签正则+会话状态机（不解析自然语言）、提示词纪律层 Hephaestus intent line 三版演进（5.5 承诺做完→5.6 停止条件声明即承诺+Stop Goal→6 Intent Gate）、门控层 STOP WHEN 存在性 lint+EVIDENCE_RECORDED 四重校验收据门+gate-reviewer 终审；防过度执行/漂移/假完成/半成品 | 2026-10-09 |
| [OMP 默认系统指令](agent-harness/omp-default-system-instruction.md) | v18.9.0 默认 system-instruction 的 bundle 位置、`cts` 模板结构、渲染关系、尺寸与 `SYSTEM.md` 覆盖边界 | 2026-10-11 |
| [OmO 技能生态与 skills CLI 安装](agent-harness/omo-ulw-skills-ecosystem.md) | skills.sh 官方发布 44 技能 10.2K 安装；ulw 家族停止条件定义者差异（loop/ultrawork 目标级、mass-ulw 节点级、execute 继承）；意图行无技能复刻；skills CLI 单次观察 13 vs 44 差异与直接路径安装绕过、lock 跟踪、PromptScript 不支持全局 | 2026-10-09 |


## github-repo-analysis

GitHub 仓库分析：star 真实性、刷星检测、舆情评估与 awesome 清单的覆盖/维护度量化对比。

| Article | Summary | Updated |
|---------|---------|---------|
| [GitHub 刷星检测工具调研](github-repo-analysis/star-fraud-detection-tools.md) | 六工具（StarScout 系）信号分类法、分工、报告纪律与选型 | 2026-09-06 |
| [awesome-harness-engineering 五个同名仓库对比](github-repo-analysis/awesome-harness-engineering-list-ranking.md) | 同名 5 仓库：stars 16–4988、pushed_at 2026-03-29 至 2026-10-28、README 去重仓库 61–752；三因子打分与归一化敏感性；自报 754 与实测 752 的重复构成；并集 1074、两两交集 3–66 | 2026-10-29 |

## agent-interaction
Agent 与画布、结构化产物及可持续编辑界面的交互方式。

| Article | Summary | Updated |
|---------|---------|---------|
| [Agent 操作结构化产物](agent-interaction/agent-authored-structured-artifacts.md) | Workflow contract 与正式领域 DSL/runtime 的能力边界 | 2026-09-01 |
| [mcp_excalidraw：给 Agent 一块活画布](agent-interaction/mcp-excalidraw.md) | MCP server、画布工具与 draw → look → adjust 迭代闭环；本地设置、字体枚举、遥测审计 | 2026-09-06 |
| [产物可持续编辑 Genre](agent-interaction/sustainable-artifact-editing.md) | 稳定语义身份、增量操作和可验证反馈的判定标准 | 2026-08-30 |
| [视觉人机交互全景](agent-interaction/visual-canvas-interaction-landscape.md) | 共享视觉工作面的分级分类、工具地图与场景选择 | 2026-08-30 |
| [OpenUI：流式生成式界面框架与 Coding Agent 适配边界](agent-interaction/openui-generative-ui.md) | OpenUI Lang 流式渲染四步流程、七场景 token 自测（省 51.7%–52.8%，contact-form 省 67.1%）与延迟对比、Pi Harness/Grok Build/OpenClaw OS 集成案例；2026-12-25 标 Outdated 补 SwiftUI/Compose 原生渲染器（#1798/#1799）、社区终端实现与 A2UI 不互通警告 | 2026-12-25 |
| [Generative / Agentic UI 流派全景与宿主选型边界](agent-interaction/generative-ui-schools-and-host-landscape.md) | 区分 AG-UI 事件传输层与六大界面流派（扩展 Markdown、声明式 JSON 目录、紧凑流式 DSL、沙箱网页微应用、OpenAI Intelligent UI 受控代码编译原生、终端原生表面与浏览器伴生）；覆盖 2026-12 一手现状（Tambo 归档、Crayon 并入 OpenUI、`@json-render/tui`、A2UI 社区 TUI、AgentPolyfill 限制）与宿主/人群选型矩阵 | 2026-12-25 |
| [终端 Coding Agent 富 UI 能力对比：OMP 19.8.14 与 OpenCode v2.6.7 TUI](agent-interaction/terminal-coding-agent-rich-ui-omp-vs-opencode.md) | 本机源码与上游 PR/Issue 对照：OMP 19.8.14 原生富块、Mermaid/SVG/iframe、`autoGraph` 与受限 HTML `ask` 表单（无 MCP Apps/A2UI/json-render/AG-UI、旧握手 `#21958` 缺口）；OpenCode v2.6.7 TUI（Merman/Latex、`question`、无逐消息/工具插件插槽、维护者关闭 `#62987`/`#50306`）与 Rune Desktop（`#68951` 确认旧 `genui_render` 废弃、只读 `rune-ui` `#73377`、实验性 MCP Apps `#72076`）分家 | 2026-12-25 |

## agent-tooling

Agent 周边工具、安装配置与工作流 Skill。

| Article | Summary | Updated |
|---------|---------|---------|
| [网页助读：正文、静态图片与交互图表分开取证](agent-tooling/reading-embedded-web-charts.md) | 完整 HTML 补正文、Tesseract 读静态图标签、从 iframe 存档元数据核对地区与单产序列 | 2026-12-30 |
| [OpenCLI、CLI-Anything、AnyCLI 与 OMP browser](agent-tooling/opencli-cli-anything-and-omp-browser.md) | 三条把软件变成 Agent 接口的路线：OpenCLI 复用已登录 Chrome（170+ 适配器、退出码 77 误报形态）、CLI-Anything 按软件生成 Python harness、AnyCLI 做 CLI 注册与 dry-run 安装；对照 OMP browser 的 observe/ariaSnapshot/extract 结构化视图与 `%load` 独立 cell 限制 | 2026-12-11 |
| [Game-Anything：浏览器学习游戏与 Agent 训练环境](agent-tooling/game-anything-learning-game-harness.md) | HKUDS MIT 项目：把学习主题做成浏览器游戏，并用同一套规则提供无头 agent 训练环境；六项检查、安装方式、`ga` 别名坑；2026-12-16 仓库快照、社区正反口碑、star 基准档位与 agc 同步流程冒烟测试边界 | 2026-12-16 |
| [Headroom Extras](agent-tooling/headroom-extras.md) | 本地 coding agent 的最小 extras 安装与取舍指南；Rust 核心随 wheel 发布、独立 Rust 代理未发布 | 2026-10-15 |
| [skills CLI 性能模型](agent-tooling/skills-cli-performance-model.md) | agent skill 目录发现、symlink 与共享更新路径；lock 匹配和批量卸载；安装模式及同名换源；2026-11-15 补 skills CLI 的 Pi 目标、OMP agents provider 与 Skillshare 关键词搜索边界；2026-12-20 补 skillFolderHash 可为 tree 或 commit SHA、需以 commit 与上游 blob 判定内容是否更新；2026-12-21 补 GitHub Compare API 大响应体截断误报 +0/-0 的核验教训; 2026-12-29 补 OpenCode/OMO 5 条断链清理、11 项求是共享软链与无来源残留归档（含宿主自有仓库删除边界） | 2026-12-29 |
| [Plain Language 技能：ASD-STE100 与 ISO 24495-1](agent-tooling/plain-language-skills-asd-ste100-iso24495.md) | 受控语言与简明语言选型；中文适配边界；本机 skill 文案案例：保留数值上限、区分证据/凭据/授权条件；免责句式禁令的落点 | 2026-10-25 |
| [LLM 出图的作者模型](agent-tooling/llm-diagram-authoring-models.md) | diagram-design 手写 SVG、archify 类型化 JSON、amwth Markdown→CLI 排版、visual-explainer 全手写 HTML+SVG 四轴作者模型；amwth 含 image 的组件清单（SKILL.md 自述 12 种、README 16 行）、diagram-design SKILL.md 自述 44 种 type（实测 39）、几何裸露面与选择；2026-12-09 补 archify 3.3 十类图与 explainer、visual-explainer 0.16.0 kit 标签，旧版描述标 Outdated | 2026-12-09 |
| [Markdown 到 HTML 的两条渲染路线：OINK 1.9 与 answer-me-with-html](agent-tooling/markdown-to-html-renderers-oink-vs-amwth.md) | 冯若航「交换格式留 Markdown、呈现交渲染器」论证；OINK 1.9 多版本（30 版本、1.3 万 MD；304 版本、7.4 万页面、8 语）、受众空间与安全边界、三站构建实测；amwth 16 行组件表与 4,893→612 tokens 基准；27 类 vs 16 类组件对照与选型 | 2026-12-09 |
| [Reverify：确定性验证的适用边界与 rollover 实际价值](agent-tooling/reverify.md) | Verifier 以二进制 bytes 初始化、SUPPORTED 含 functions_equiv/exebench claim；窄契约 34 组整数输入；rollover 形状校验/receipt 消费/宿主差异；issue #22 未修复 | 2026-09-19 |
| [Headroom 版本升级与兼容性（0.39 / 0.41）](agent-tooling/headroom-039-config-and-compat.md) | 0.38→0.39 无破坏升级、Timeouts 全清单、记忆超时跨 handler 范围、PROTECT_READS 命令白名单与 OMP 守卫交集、脚本唯一改动；v0.41.0（2026-10-13）新功能与关键修复；0.42 设置项另见专文 | 2026-11-06 |
| [Headroom 0.42 设置项地图](agent-tooling/headroom-042-settings-map.md) | 63 字段 11 组；settings.json→环境变量→运行时三层合成、CLI 固定项无提示；五组无效配置（rpm、memory、Read maturation、预算、extensions）；`mcp__` 工具须通配符才被保护；schema 压缩记 tokens_saved、延迟加载记 tool_saved；/stats 与 savings 不计 WebSocket（3,930 请求、1.76%）；2026-11-28 补 chat 0.81% 对 responses 4.50% 的通道差与节省金额重复计价偏差 | 2026-11-28 |
| [Headroom 压缩率与节省金额的计价边界](agent-tooling/headroom-savings-money-accounting.md) | 流式 chat 压缩率低的三处设计门（前缀冻结、读文件保护、流式不注入取回工具）；账本把重复历史按新输入价计钱造成 25 倍偏差、目录价与实际扣费不符；与 Copilot SQLite 一对一匹配的重算方法与 7 天 / 30 天结果（7.96 / 39.56，日均 1.14 / 1.32）；2026-11-29 补逐模型同请求反事实（10,267 笔配对，压缩率 Sol 4.12%、Terra 5.56%、Argon 0.80%、Luna 2.67%）、窗口 B（9.91–10.99，日均 1.30–1.44）与直连 4140 后的缓存命中对照；2026-12-19 补 29.8 天/20.4 天配对对照（严格 1,182 对、简单口径 6,327 对、29.8 天 9,473 对；统一 Fusion 70% 与 Gemini 标准价后总费 −2.5%、实际扣款 +0.6%，原始跨 272K 0 对、压回 272K Sol 143/Terra 66）、折扣档与 Gemini 推广价口径更正及外部独立实测（Brandon Barker、CodePointer、GPT-6 Astra、Issue #855）；补 OSS 演讲 #38 与当前 README 口径对照（50–90%/20–30% 对 21–57%）、PR #3699 自认目录价高估 2.73x、Issue #2085 缓存失效 4.4× 缓存写入、PointFive 受控实验（Headroom v0.27.0 账单 +48.4%、CPS 1.464，r=0.154 仅 RTK-ML 100 任务，Codex 反例 -14.35%）与社区实测（Mateusz 1.3%、jairod、tokbench） | 2026-12-19 |
| [graphifyy 工作机制](agent-tooling/graphify-mechanics.md) | 语料类型与两段式提取、code-only corpus、edge schema；0.9.79 全命令清单实测；0.9.100 补 23 平台、30 个 extras 与 OMP 三层集成；2026-11-18 补 0.9.112 本机升级命令、AGC 16,320 nodes / 21,318 links / 1,347 labeled communities，以及 partial semantic retry 必须先于最终聚类和命名; 2026-12-29 补 0.9.137 自动刷新边界与 OMO 共享软链/OpenCode 官方模板布局 | 2026-12-29 |
| [graphify 的图谱产物形态与导出限制](agent-tooling/graphify-output-surfaces.md) | 四类可视化产物的生成命令与自动刷新差别；5000 节点聚合阈值；HTML 的 CDN 依赖；export svg 的 mathtext 崩溃与 rcParam 绕过；2026-11-18 补 16,320 节点聚合产物大小、1,347 社区 callflow/tree/svg 实测和 669.1x benchmark；2026-12-27 补不适合人类审代码结构的实测边界并互链 APOSD 工具全景 | 2026-12-27 |
| [Semgrep MCP：工具清单、传输条件与实测边界](agent-tooling/semgrep-mcp.md) | 主 CLI 子命令形态、9 注册 7 实见、daemon 与 token 两个前提；2026-10-07 复核 1.179.0：自定义规则须相对路径、p/default 拉取也超时、非安全规则（print）实测命中 | 2026-10-07 |
| [codegraph 与 graphify 的分工边界](agent-tooling/codegraph-vs-graphify.md) | 符号级索引 vs 混合语料地图：单查询探测 codegraph 未达 wiki 条目而 graphify 以 wiki 为枢纽；分层分工、选用建议与证据边界；2026-10-27 补横向对比入口 | 2026-10-27 |
| [代码智能工具全景与选型](agent-tooling/code-intelligence-tool-landscape.md) | CodeGraph、Semble、Graphify 的机制核对、相似方案、概念分层与编码 agent 选型；含 OMP find 对比，该部分标注 2026-10-01 前源码快照；2026-12-24 补 SpannerCG 相邻方案与交叉引用 | 2026-12-24 |
| [SpannerCG：谷歌云代码图谱工具与 OMP 适用边界](agent-tooling/spannercg.md) | 谷歌云开源代码图谱工具（12 类边、可选 SCIP、Cloud Spanner Graph / ISO GQL 与本地 Spanner Omni 4 vCPU/16GB 条件、MCP 接入）；对照本机 OMP（codegraph 20 种原生语言与 2 秒 debounce、lsp、eval、rtk.ts、graphify）得出单机不引入决策及仅团队跨仓适用边界（基于中文整理稿，未独立复测源码） | 2026-12-24 |
| [Anatomy skill：物理装置隐喻的交互式等距出图机制与自解释成品](agent-tooling/anatomy-skill-mechanics.md) | 概念→可交互物理装置的一对一映射；几何 audit + line check 双重门槛；Standalone HTML/静态 SVG/React/gallery 四交付；136 solids 自解释成品的 iframe srcdoc + Bun bundle 嵌入方式与后续改动走手动编辑的合规流程 | 2026-10-18 |
| [uv 工具发现机制与 uv-receipt.toml](agent-tooling/uv-tool-discovery-and-receipts.md) | uv per-tool receipt 与浅层同步；补 Git 工具隔离环境、mutator 的 --with crapper 导入依赖、upgrade --all 与 Updated/Nothing to upgrade 两阶段输出及实测边界；2026-11-17 补清单只覆盖 Python 工具，--show-extras 只展开已装工具的附加依赖 | 2026-11-17 |
| [ub-mode 配套工具：安装、升级与项目运行方式](agent-tooling/ub-mode-companion-tools.md) | crapper/dryer/mutator CLI 与可选 uml-viewer；uv Git 安装、extras 与 Clojure 前提；语言注册矩阵与 dryer 的 JavaScript 两层缺口（PR #16/#19）；CRAP、变异、相似度三种信号的读法与覆盖率归属失真；作者仓库自用证据；agc 修复前后实测；2026-11-17 补 viewer 安装与图形验证指路；2026-12-14 补 tree-sitter-language-pack 2.2.0 移除顶层 download 的 `--with 'tree-sitter-language-pack<2'` 锁版修复与隐藏路径需 `-s` 指定源码根实测；2026-12-21 补 mutator --changed 只选生产源码、默认快照复用与 --mutate-all 的测试有效性用法 | 2026-12-21 |
| [CodeHealth MCP：CodeScene 的代码健康度检查接进 Agent](agent-tooling/code-health-mcp.md) | CodeScene 本地 MCP server：30+ 语言、25+ 结构坏味道、1–10 分与 9.5/8.9/4.0 阈值、工具清单与 AGENTS/skills；独立版 €8/月仅本地工具、团队热点与 ownership 需 Core；源码本地扫描但登录与遥测联网；与本机 ub-mode 三件套（CRAP、重复度、变异测试）的对照与选型 | 2026-12-21 |
| [harness 接入工具的三条通道](agent-tooling/harness-integration-paths.md) | 内置工具、配置分发、外部任务系统三条通道的判据与缺口；ast-grep 引擎随 `pi-natives` 发布（`ast-grep-core 0.39.9`）；APM 的 manifest、lock、SBOM 与 policy 及 9 个支持宿主（不含 OMP）；Beads 的 14 个 `bd setup` 配方（不含 pi/omp）与 `AGENTS.md`、`beads-mcp` 两条接入路；本机 bd 1.3.4 已装，同步与 server 模式需要独立 Dolt 2.6.0+ | 2026-11-05 |
| [Beads 的安装与运行面](agent-tooling/beads-install-and-runtime-surface.md) | 一个 bd 二进制内含 Dolt 引擎；安装脚本/npm/brew 的下载物与校验差异；独立 Dolt 只在同步与 server 模式需要（2.6.0+）；beads-mcp 三个直接 pin 与 69 个 wheel 闭包；本机手动安装证据与 1.3.4 升级；buntoolbox Docker 安装 vs WSL 只检查版本；bd init auto-commit 与 bd prime 空库行为；uv-bun 段落清单核对为十段 | 2026-11-16 |
| [Beads 1.3.4 的命令面与帮助树结构](agent-tooling/beads-command-surface.md) | 1.3.4 递归 --help 共 299 页（120 一级、172 二级、7 三级；一级含 bd 根）；任务循环、依赖、同步、维护、集成分组；帮助树解析的三个边界 | 2026-11-05 |
| [持久任务库与会话 todo 的分工](agent-tooling/durable-backlog-vs-session-todo.md) | 会话 todo 记执行步骤，bd 记持久交付项；按生命周期、共享范围、依赖关系、审计需求判定；混合流程与 AGENTS.md 优先级规则 | 2026-11-05 |
| [bd init auto-commit 陷阱](agent-tooling/bd-init-auto-commit-gotchas.md) | bd init 默认自动 git commit，无 --no-commit；#5654 staged 文件被卷入、#3495 reinit-local 无 opt-out、#1989 讨论默认开启；规避方式与建议 | 2026-11-06 |
| [Reason Network：跨机器的 agent 团队目录与消息总线](agent-tooling/reason-network.md) | 团队目录加消息总线：push/turn/pull 三档投递、签名名册与邀请门禁、iroh 直连与中继、自建中继不接触 n0、消息 64 KB、离线最多一天、M0–M3 完成 M4 未开始 | 2026-11-06 |
| [agent-browser 与 chrome-devtools MCP 对比](agent-tooling/agent-browser-vs-chrome-devtools-mcp.md) | 同 CDP 的双工具对照：agent-browser 按快照 ref 驱动、点击诚实失败（遮挡/隐藏/禁用即报错）、auth vault + 域名白名单 + 动作策略 + confirm/deny、stream/dashboard、pdf/record/diff、Lightpanda/Obscura/iOS Safari、五家云端 provider、skill 与 CLI 版本对齐；chrome-devtools-mcp 1.12.0 为 uid 快照、fill_form 多元素填写、性能 trace + CrUX、14 个堆快照工具（--memoryDebugging）、logpoints/CSS/Lighthouse、isolatedContext、WebAuthn/PWA/扩展/WebMCP 旗标与 service worker 求值；本机条目 enabled:false 指向 9333（2026-11-07 检查无监听）、agent-browser 未安装，含自动启动与外接两条启用路；2026-11-12 加引擎层交叉引用 | 2026-11-12 |
| [ovnfs：面向 agent 的文件夹副本与跨机器交接](agent-tooling/ovnfs.md) | 写时复制 checkout、单挂载点呈现（FUSE/NFSv3/SMB）、四类路径与 apply 边界；49k 文件仓库打开约 1 秒、3,000 文件 create 约 15 ms；安装脚本的构建服务地址与校验步骤、`update` 三条路径、`restart` 会启动不存在的守护进程；远程 attach 与 `push` 的离线条件 | 2026-11-08 |
| [sandcastle：把 agent 关进进程围栏的编排库](agent-tooling/sandcastle.md) | TypeScript 编排库：`run()` 建沙箱、起 agent、收提交；三种分支策略的工作区差别（`head` 无 worktree、`merge-to-head` 结束时自动合并、`branch` 提交留在指定分支），进程围栏与三者互不影响；九种沙箱（导出十条，文档漏列 DayTona）、六个 agent 提供方；原生围栏隐藏主目录与登录凭据、网络全开、无 root，Linux 上强度约等于 runc；抛错不回退、提供方错误不重试；`init` 按提供方生成 4 或 5 个文件、npm 包 0.14.0；`RunResult.branch` 为目标分支，`output` 需显式开启 | 2026-11-09 |
| [OMP computer use 与 agent-desktop 对照](agent-tooling/omp-computer-use-vs-agent-desktop.md) | 进程内 Eval 预置对象与独立二进制两类形态；投递三档对 headless/headed 两档（后台物理输入只在 OMP，坐标点击在 agent-desktop 需前台）；引用寿命：OMP 随工作进程清空，agent-desktop 在命名空间内写盘续用、换会话作废；审批分类不等于询问，默认 `yolo`；agent-desktop 60 个命令名 56 可用、按住类缺席；含未实测项；19.1.1 起 OMP 使用 computer.takeover | 2026-12-16 |
| [Cua Driver 与 OMP computer use 对照](agent-tooling/cua-driver-vs-omp-computer-use.md) | Cua Driver 独立 MCP/CLI/SDK 与 OMP Eval 内 `computer` 预置对象的对照：入口形态、AX/截图与 `effect`/`escalation`/`verified`、后台投递与 `computer.takeover`/人类接管、平台与浏览器、`standard`/`bounded`/`unrestricted` 权限；WSL 边界与单次演示的证据限制 | 2026-12-22 |
| [ABKit：面向 agent 的 WebKit 浏览器引擎](agent-tooling/abkit-agent-browser-engine.md) | WebKit WPE 派生引擎与 ABHost：`u32` LE 加 JSON 帧、block 操作表、页面身份与 `identity`、macOS `present` 与 `ABView`、Linux/Windows 仅 `capture` 或进程内加载；八目标构建、glibc 2.35 与 musl 1.2.5、`~/.o2/lib/abkit` 安装；omp 18.19.0 优先后端与 Tern 引擎；build.stencil.so 发行 API；omp docs 最轻路径与浏览器自动化边界；2026-11-20 补 19.0.1 接入条件：按需下载并校验大小与 SHA-256，仅显式 `app:"webkit"` 或受管 Chromium 需先下载时触发 | 2026-11-20 |
| [SkillEvaluator 的计分与门禁机制](agent-tooling/skillevaluator-scoring-and-gating.md) | 三档分工与外部依赖、质量分四维加权与扣分口径、rubric 本地聚合双门槛（≥60 且每条 ≥7）、门禁两条独立失败路径（分数走 fail_gate 不可被 override 豁免、error 级 HIGH 降级即放行）、Tier 3 判定顺序与 lift 判定带；扫描器首次下载与 INCOMPLETE 非零退出、一把 NVIDIA_API_KEY 覆盖三档的边界、docker 自装固定版本 CLI 而 local 才用本机 CLI、支持列表无 OMP | 2026-11-16 |
| [SkillEvaluator 的效度边界](agent-tooling/skillevaluator-validity-boundaries.md) | 88.8 分纸面复现与分项推导（五条扣分合计 25 分）、四个缺陷变体的命中与盲区（引用不存在的脚本与文实矛盾无感）、947 case 反推 sd≈0.26 与 12–38 个 case 的功效需求、默认 1 个 case 错判约 27%、Wilson 半宽规则最少 21 个 case、grader 自测 15/15 放行 | 2026-11-16 |
| [配置清单类 skill 的证据复用与确定性检查](agent-tooling/config-inventory-skill-maintenance.md) | 三层证据（运行时快照不进库、消费方证据进库、翻译层随描述符更新）；只查缺项的复用流程与委派时携带版本来源；五个 skill 的隔离测试规模与断言类型；skills.yml 与 tern-maintain 的触发路径差异；Bun 跳过点开头目录；OMO 的版本证据与未核实标记（安装 5.1.72、73 项中 2 项已核对、schemaMissing 16）；info-tracker 29 项测试与 uv 依赖清单；2026-12-08 补 `omp-configs` 40 条证据、14 项测试与旧指纹未变键跳过重查；2026-12-10 补快照基线被并发会话覆写的失效形态与 pull.sh 按 manifest 全量更新的范围；2026-12-12 补 19.5.1 tuiEditable 标记与测试数 16 / 5；2026-12-13 扩为七面交互清单（第一档 slashCommands/keybindings/mentions/magicKeywords 纳入翻译门禁，第二档 internalUrls/cliCommands 仅差异追踪），测试增至 23 项；同日 omo-configs 与 opencode-configs 改为静态来源抽取（defaults/evidence/translations 分层、删硬编码证据脚本、新增 sources 模块）；2026-12-14 更正 info-tracker 两套测试并存（根目录 30 项进 CI、技能目录 5 项未进 CI）、补 `tern-maintain.yml` 触发路径 `tests/**` 与 `agents/vsc.py` 教训及 `pre-commit` 并行中断记录；2026-12-17 补显式调用刷写边界、omp-configs 19.7.1 跨版本先备基线与 23 项通过、`info-tracker` 新增 `--source`/`--repo` 与 9 项单测及单源重试实证；2026-12-24 补 omo-configs 适配 oh-my-opencode 5.1.174+ 懒加载 __esm 语句级赋值修复（source-parser.mjs 与 22 项单测）、staleTranslations 仅查孤儿键共性及脱敏核查 configuredValue 字段名教训 | 2026-12-24 |
| [Web 信息源变更后的增量采集设计](agent-tooling/web-source-change-and-incremental-collection.md) | 传输、身份、内容、状态四层；canonical 键迁移、cutoff 与列表粒度、正文重抓、失败保留状态、状态机测试；2026-12-08 补生产运行恢复（9 新增、74 条记录差异非等同实质正文改写）；2026-12-10 补正文重抓的成本上限（83 篇存量 + 14 仓 × 3 页，两次 300/90 秒超时）与手工增量降级路径；2026-12-12 补有界复查窗口、8 workers，基线→优化后 93.27→6.05、138.58→13.91，端到端 11.11s；2026-12-14 补性能优化后暴露的共享状态汇总写错误隔离（`94f2359`）与相对时间窗测试冻结时钟边界（`ad08161`） | 2026-12-14 |
| [Clojure CLI 与 uml-viewer 的运行环境](agent-tooling/clojure-cli-and-uml-viewer-runtime.md) | 官方 CLI 与 Ubuntu clojure 启动器差别（clj、-Sdeps 缺席）；rlwrap 只服务 clj；linux-install.sh 1.12.6.1673 的下载物与 SHA-256；headless Zulu 的 libawt_xawt 缺口与 zulu25-ca-jre 修复；全局入口与 get-uml-viewer 的副作用对照；uv 清单只覆盖 Python 工具；Xvfb 1500×920 窗口证据与未验证项 | 2026-11-17 |
| [Alibaba Open Code Review（ocr）：六阶段审查管线、双模式边界与本机接入](agent-tooling/alibaba-open-code-review.md) | Go 原生 CLI 与六个运行入口（含本地临时目录脚本 `review_pr.py`）；六阶段审查管线中确定性代码与 LLM 的分界（7 步文件筛选、`<4` 文件分组阈值、`50`/`100` 行规划门禁、滑窗行号定位与跨文件转移、五大保护主题豁免的反思过滤）；本仓 3 个提交实测（`.mjs` 与 `test/smoke.js` 排除范围、`.md` 白名单限制、5 类行号纠偏）；Native 与 Delegate 模式差异；本机安装与 8787/4140 网关 `x-session-id={ocr_session_key}` 修复 `ocr llm test` 跨实例 401；2026-12-16 补 v1.14.14 正式配置直连 `127.0.0.1:4140/v1`、`extra_body.reasoning.effort=low` 与 `timeout_sec=600` 解决 Plan 阶段非流式超时、`ocr review` 无 `--no-plan`、17 份提示词/71 份规则与不自动读 `CLAUDE.md` 边界、`94f2359`/`9a9a538`/`c5d94ed` 实跑及 3 条已核实评论；3 种核心模式（`review`/`scan`/`delegate`）、4 种目标范围与关键旗标/互斥约束、`session`/`viewer` 输出与历史查看；2026-12-21 标 Outdated：上游 b3d51d1260 (#2379) 将 review planning 改为显式 --plan 开启；2026-12-29 补本机升至 v1.15.5（fcc59d0f，Go 源码基线仍为 v1.14.3–v1.14.14）及与 OMP v19.8.15 `/review`（`bundled:review`）四维对照与选型边界；2026-12-31 补英湃科技文章对 `REVIEW_FILTER_TASK` 反思过滤与 GitLab CI 建议模式的外部印证 | 2026-12-31 |
| [配置与代码任务的范围控制、恢复与验证](agent-tooling/scope-control-and-verification-discipline.md) | 边界写进子任务描述；仓库副本作恢复基线（5 个文件、48 处角色引用）；长等待设停止条件；统计字段不等于事实分类；正式提交/推送前按仓库清单全量验证，`e7c29f803c` 全量 5404 项通过；公开 Issue #20904 的窄检查冲突；2026-12-02 补批注确认不等于执行授权；2026-12-08 补事实与推断标注、矛盾查时间线、形态不混同、真机优先与当前会话即验证对象；补按文件分工并行与分阶段验收; 2026-12-29 补禁本地热修与 bundle 切片、防配置密钥回显、压缩恢复、并发 awk 垃圾文件溯源与选择性拆批提交 | 2026-12-29 |
| [uv-bun：工具更新、旧会话兼容与实装验收](agent-tooling/uv-bun-orchestration-and-verification.md) | Bun GitHub 依赖、mise 托管与旧进程 PATH；薄入口、汇总状态与实装版本核对；区分隔离测试、宿主机只读检查与较早的真机升级; 2026-12-29 扩至 13 节接入 OpenCode 托管插件与 OMO 扩展/模型目录、移除旧缓存步骤、补齐 meetsTarget 目标版本验收与 AGC 29 文件备份（242 测/179 变异全过）；2026-12-31 补 mise 发布冷静期及检查与升级的一致口径、按目标核验实装版本、日历版本比较 | 2026-12-31 |
| [ICM Architect：用文件夹结构组织 agent 工作的 skill](agent-tooling/icm-architect.md) | Agent Skill：Build/Restructure 两模式；编号目录、合同、模板与 check.md 组成工作区；三 primitives、五 forms、walk test；仓库 13 个提交、无测试与 CI，2026-12-14 实测 12169 stars / 1044 forks；Hidden Logic Lab 跳步实测确认 links.py 不校验阶段完成与 check.md、四脚本纯标准库、viz.html CDN 无 integrity；社区五档最小机制选型与编码外围边界 | 2026-12-14 |
| [ICM 工作区与 LLM Wiki 的分工](agent-tooling/icm-workspace-vs-llm-wiki.md) | 增量合并知识库与阶段化工作区的五维差异：变化模型、状态记录、上下文边界、校验脚本、旧目录治理；三类选型规则与并用方式；ICM 脚本地界 | 2026-12-06 |
| [LLM 多准则模型评测框架：术语、邻近领域与混杂控制](agent-tooling/llm-multicriteria-eval-framework.md) | 8 篇核验文献沉淀的 10 个评测术语（三角互证、帕累托前沿、排序聚合、测量风险、规约投机、指令遵循、风格控制、谄媚、信任校准、路由级联）、3 个邻近领域失效边界与 4 个必查混杂项 | 2026-12-12 |
| [a7S Builder：Cloudflare AI SaaS 模板底座的源码深度、商业结构与首发边界](agent-tooling/a7s-builder.md) | 2026-12-14 开源（v1.0.7）的 Cloudflare AI 产品模板包（389 文件、51 测试、37 表 26 触发器 D1 FIFO 账本、Stripe/Dodo/Waffo 三网关、Streamable HTTP MCP），零外部 ORM 与手写 PBKDF2 认证取舍、默认遥测关闭与 Skillget 静态误报、四赞助商与 A7s.ai 导流结构、首发 24h 运行缺陷（#1/#4/#5/#9）与 README 对比表四处差异 | 2026-12-15 |
| [Agent 时代的 SaaS 与 Cloudflare 建站模板格局（2026-12）](agent-tooling/agent-era-saas-starter-landscape.md) | 横向对照 2026-12 开源 Cloudflare 竞品（a7s-builder、ShrimpReel、Sextant、SaaSy Land、FlareStarter、Supermemory）、通用开源标杆（Open SaaS、Next.js SaaS Starter、Kriasoft）与商业套件（MakerKit、Supastarter、ShipFast、ShipAny），覆盖积分账本原子性、手写 SQL 与 Drizzle/Better Auth 取舍、高 Star 陷阱与按场景选型 | 2026-12-15 |
| [读书类 Agent Skill 与 NotebookLM 生态对照](agent-tooling/book-reading-skills-and-notebooklm-landscape.md) | 2026-12-20 skills.sh 与 GitHub 读书类 skill 快照（book-study、socratic-tutor 等）、NotebookLM 2025–2026 功能与反方批评证据、Open Notebook/MarginNote/LiquidText/Heptabase 单点机制对照及对 read-book 的取舍 | 2026-12-20 |
| [Transitions.dev：面向 Coding Agent 的 Web UI 动效配方库与工具套件](agent-tooling/transitions-dev-ui-motion-for-agents.md) | Jakub Antalik 的 Web 动效套件（7,299 stars，README 仍写 12/18 而实际 51 免费 + 15 Pro 共 66 过渡）：零依赖纯 CSS 配方、4 套 Agent Skills（含 `transitions-ui-generation`）、本地 0–100 评分 `transitions-agent`、浏览器注入 `transitions-refine`、付费 Builder/MCP 及工具 MIT + 内容禁再分发边界 | 2026-12-22 |
| [NVIDIA NOCA：安全隔离多机 Computer Use 及与 OMP、Skydive 对照](agent-tooling/nvidia-noca-vs-omp-and-skydive.md) | NVIDIA Open Computer Agent（7,747 stars、arXiv:2612.29645）：Go CLI + OpenShell 沙盒 + BYOVM/Multipass + 凭据外置路由 + Planner/Executor/Assessor 三角色 + 三套 HTTPS 控制器（`state_id` 绑定）与 OSWorld 1.0 88.1% / 2.1 44.4% 跑分；与 OMP 原生 `computer`、OpenAI Skydive 的三方同尺对照及选型结论 | 2026-12-22 |
| [LLM 外部生产护栏（AI Guardrails）：机制分界与主流平台工具对照](agent-tooling/llm-guardrails-mechanisms-and-tools.md) | 外置输入/输出/轨迹安检层分工（模型厂商防误用与蒸馏 vs 企业侧业务规矩与注入防护）；OpenAI 裸模 vs 分类器对照（BioTIER `52.4%` vs `75.6%`）；Model Armor、Bedrock Guardrails、Azure Content Safety（独立 API 仅回 `attackDetected` vs Foundry 托管阻断）与 NeMo Guardrails 对照 | 2026-12-22 |
| [Gemini 4 测试环境事件：代码、权重与公开泄露的证据边界](agent-tooling/gemini-4-disclosure-code-vs-weights.md) | Google 已披露的代码范围、权重是否在场或被复制、公开传播各自需要的证据 | 2026-12-30 |
| [安洵信息相关案件：境外起诉、引渡与制裁](agent-tooling/isoon-charges-extradition-and-sanctions.md) | 纽约南区与哥伦比亚特区被告范围、第三国引渡程序、同期制裁对象 | 2026-12-30 |
| [Agentic Awesome Skills（AAS）与上游溯源链](agent-tooling/agentic-awesome-skills-and-upstream-lineage.md) | 2026-12-22 核验 AAS v22.9.0（54093 stars、3899 条、621 个外部 GitHub 原仓）来源/风险与字段归属语义、与本机 231 条比对（同源 19–20 条）、量星倒挂及 wshobson/agents→rmyndharis/antigravity-skills→AAS 两道搬运链 | 2026-12-22 |
| [WSL 浏览器代码审阅与文件查看工具选型（2026-12-24）](agent-tooling/wsl-browser-code-review-viewers.md) | WSL 浏览器代码审阅/文件查看替代工具选型：px0、diffle、Hunk 等 16 个活跃候选按星数排序，含停服/归档清单、Tern/Plannotator 定位，以及本机 px0 0.1.21 实测体积 15.3 MiB 与空载 7.6M 内存记录 | 2026-12-24 |
| [Bun `workspaces.catalog` 统一工作区版本与长耗时 `pre-push` SSH 断连](agent-tooling/bun-workspaces-catalog-and-prepush-ssh.md) | 根 `package.json` 单边升级引发 `TS2345` 跨包冲突与 `postgres` v4 移除 `sql.array()`/`tx.array()`；17 个共享依赖收口至根 `workspaces.catalog` 联动 `bun update --latest`，长耗时 `pre-push` 触发 SSH 空闲断连 `exit code 141` 及 `ServerAliveInterval=30` 解法；ioredis@6.2.0 移除 redis-parser 暴露的传递依赖断裂、Bun isolated linker 假绿陷阱及 65e2f78e 内联 RESP 解析器修复 | 2026-12-28 |
| [px0 在 WSL2 中的安装、自启部署与 uv-bun 维护](agent-tooling/px0-wsl-setup-and-uv-bun-updates.md) | px0 v0.1.21 在 mirrored 网络 WSL2 的安装校验差异（install.sh 无 SHA-256）、systemd 用户服务自启、AutoUpdate/遥测/agent 默认参数/workbench 机制、本机 harness 与 LSP 盘点，及 uv-bun self-update 升级（现第 4 段）与回归测试 | 2026-12-27 |
| [MLflow 3.x 平台能力、OMP OTLP 接入与 /stats 边界](agent-tooling/mlflow-3-vs-omp-observability.md) | MLflow 3.0–3.19.0（Apache-2.0、29.7k stars）向 GenAI/Agent 平台演进（Tracing、LLM-as-a-Judge/隔离评测、Prompt/MCP/Skill Registry、AI Gateway）、开源与 Databricks 托管边界及与 Langfuse 对比；OMP 通过 `telemetry.otlpExportEnabled` + `OTEL_EXPORTER_OTLP_*` 接入 OTLP 与 `#10840` 多进程 metrics 碰撞规避（`OTEL_METRICS_EXPORTER=none`），以及 OMP 原生 `/stats`、`/trace`、`/debug`、`/dump` 与 MLflow 的分工边界 | 2026-12-24 |
| [Ghostty AI 贡献治理与 Vouch 确定性信任机制](agent-tooling/ghostty-ai-policy-and-vouch-trust-gate.md) | Ghostty（65,480 stars）不反 AI 但以 5 条外部贡献规则对抗努力成本 backpressure 消失；现行 Vouch Request Discussion + `!vouch`/`!denounce` 写入 `.github/VOUCHED.td` 流程；`mitchellh/vouch`（5,258 stars）纯 Nushell 源码零 LLM 核查；附 `git-ai`、`mcporter`、`oraios/serena`（GPL-3.0-or-later + SolidLSP MIT）、`harbor-framework/harbor`（Terminal-Bench 2.0）与 `remotion` 双轨许可原件核对 | 2026-12-27 |
| [APOSD 代码结构度量、`graphify` 审码边界与人类审查工具全景](agent-tooling/aposd-structure-metrics-and-human-review-tools.md) | 本仓 graphify 的审查边界、可计算信号与人审判断、Git 共变改名归并和 Code Maat 阈值；deslop-please 0.3.0（TS workspace 跳过根 src/ 盲区）、AST Metrics v0.45.0（双杀注入环与克隆、无 impact/HTML 含 CDN 与 Gravatar/ruleset 边界）、CodeCharta 2.5.0（Dependencies 不可 Compare）本机实跑纠偏，互链 26 工具全景 | 2026-12-27 |
| [AI 时代防大泥球（Big Ball of Mud）代码结构审查工具全景与同仓实测（26 款）](agent-tooling/ai-era-big-ball-of-mud-review-tools-catalog.md) | 26 款（21 开源 + 5 商业）代码结构与大改动审查工具的语言覆盖、检测问题、可视化、2026-12-27 GitHub 元数据与采用反例；7 款纯本地工具在 copilot-api/agc 同仓盲测与控制变量注入结果（ast-metrics + @ivlad003/archdiff + jscpd v5 胜出，crgraph 假环且漏别名淘汰，deslop-please 跳过 workspace 根 src/） | 2026-12-27 |
| [《Exploring Generative AI》全系列人物工具与模式库盘点（43 人回扫）](agent-tooling/exploring-genai-series-person-tools-catalog.md) | 严格限定 34 篇原文出现过的 43 位人名，按代理小步反馈／防大泥球度量／增量与架构审码三类靶心全量盘点：`yearofthedan/warp`（含 OMP `tool_call` 阻断改 `warp.yaml` 与 `docs/other-tools.md` 7 工具下轮扩搜起点）、`habit-hooks`（24 键与 7/16 条映射、5.6%→83.3% 独立评测）、`benomahony` 五件套、`jdinkla/arclens-*`、`augmented-coding-patterns`、`texttest-agentic-skills`、`DrCatHicks/learning-opportunities`、Specmatic MIT vs 企业版分界、非商业许可单列与 25 人无强命中归档 | 2026-12-29 |

## gateway-maintenance

本机网关与反代服务的部署、升级与恢复。

| Article | Summary | Updated |
|---------|---------|---------|
| [uv-bun 多目标网关更新器：三服务接入与安全替换](gateway-maintenance/uv-bun-multi-target-updater.md) | 两套 WSL 反代与一套 Windows 续签客户端的统一升级：GitHub 正式版与资产 digest、`go version -m` 与 tag commit 判定、原子替换、停服后完整备份与失败回滚、`.verified` 只留最新快照、systemd exec 时序陷阱、Windows `manage.ps1` 契约、2026-12-06 的 23 例测试与真实升级结果；2026-12-09 补下载重试、断点续传、v0.3.18 STOPPED 验收与 29 例测试；`where uv-bun` 重复来自 PATH 重复追加；2026-12-19 补 uv-bun 原地替换 gemini-web2api-go 发布版二进制（v4.37.0 / 56db53e）与同目录 Git 工作树（0eafbdb / 4.33.1 + #118）分叉排查及本地重编前置条件；网关实现已迁至 go-services.js | 2026-12-27 |
| [AIStudio2API 双进程运行手册（WSL 服务端 + Windows 续签客户端）](gateway-maintenance/aistudio2api-dual-process-runbook.md) | 两部分职责与必须常驻的理由；四步健康检查（systemd、api/status、pairing_renewed_at、manage.ps1 Status）及各自期望值；按现象修复表（Verify 显示依赖、account_exists、restricted、paired=false、401/404、exec 时序、ACL 继承）；升级与重新配对流程；run.ps1 单实例守护（互斥量、按路径与参数筛选、验证与 relogin 让路）与 GUI 子系统进程堆积根因；凭据边界；2026-12-09 补 v0.3.18 STOPPED 验收、run.ps1 启动条件与 WebException、续签 403 重配对实测；未解决项；2026-12-13 补续签后 `state` 为 `ready` 与生成核对仍 `restricted` 并存的判定边界；2026-12-14 补换机扫码通过、双端健康与 8 模型冒烟实测（旧未解决标 Outdated）及 53/49 vs 67 模型口径与 OMP 接入核对、aistudio-local 补入 gemini-4-argon（maxTokens 32768、3 档思考）与 /api/usage 本地计量入口；2026-12-15 补 gemini-4-argon 下架 404 排查（旧 OMP 接入标 Outdated 并已移除）与启动代理超时导致目录缓存残留（From cache 1 Synced 0） | 2026-12-15 |
| [AIStudio2API v0.4.0 全量设置参考与单账号配置取舍](gateway-maintenance/aistudio2api-settings-reference.md) | 8 组 52 个 Web 设置项与面板外 hide_models 的全量对照（环境变量、官方默认值、本机生效值、允许值与枚举含义、生效时机）；本机与默认值的 7 处差异及 WAA_BACKEND 动态默认（spidermonkey 10/20 vs camoufox 5/10）；单账户 warm_worker_limit=5 仅常驻 1 个 Camoufox 主进程（合计 RSS 约 885 MB）的源码与进程依据；面向单账号 OMP 编码代理的三档配置取舍与 strip_thought_signatures 推断边界 | 2026-12-14 |
| [Gemini Web2API：Windows Chrome Cookie 自动同步与恢复](gateway-maintenance/gemini-web2api-chrome-cookie-sync.md) | 手动粘贴只是静态快照；服务端保活在 Chrome 设备绑定会话下换不到 `__Secure-1PSIDTS`（2026-12-03 至 2026-12-12 日志：SIDCC 454 次、1PSIDTS 0 次，账号反复在约两小时后自动停用）。MV3 扩展按 10 分钟周期、关键 Cookie 变化 30 秒去抖与浏览器启动触发，从 `https://gemini.google.com/` 作用域取票并推向 `POST /admin/api/cookies/sync`，含配置回退、闹钟自愈与 1/2 分钟退避；服务端按身份原地更新并恢复自动停用账号；2026-12-12 续测显示直接请求 `GET RotateCookiesPage` 仅返回 `SIDCC` 家族 `Set-Cookie`，`20:24:38` 单次定时预热观测中（`1PSIDTS` 刚换新两分钟且跨桌面 8 个 Chrome 窗口未隔离）`1PSIDTS` 未变，扩展日志每约 7 分 50 秒记录一次 `cookie 变化` 同步并实测捕获一次 `1PSIDTS` 换新（12 次同步 0 错误，来源窗口未查明），`9222` 未监听且 UIA 漏掉跨虚拟桌面窗口；超 2 小时后台标签页防冻结、零 Google 标签页方案与完整关机重启待验收；2026-12-13 补 DBSC 官方定位（Chrome 146、TPM、前台仍用标准 Cookie）与「同步只在 8083 成立」的边界；2026-12-19 补上游 v4.37.0 扩展（v1.0.0、2 笔 commit 含 #120）与本机 v1.1.0 四项增强及 Windows 副本三方对照（files_ok: true），并验收过夜休眠 9h42m 自动恢复（10 次同步、24 小时 77 次）及同步后真实生成（/admin/api/test 与 5 笔业务请求 HTTP 200） | 2026-12-19 |
| [Gemini Web2API 本地 IP Slot 限流与 RPH 80 依据](gateway-maintenance/gemini-web2api-rate-limit-and-ip-slots.md) | 429 direct IP slot full 来自本机 gemini-web2api-go 的 per-IP slot 限流器；默认 per_ip_concurrent=5 / per_ip_rpm=30 / per_ip_rph=80，config.json 未覆盖；README 实测依据（单 IP 突发 80-180 次触发 /sorry、静态 IP 10 次/分钟连打 800 次跨 110 分钟未拦、被拦后 106-121 分钟恢复）；2026-12-15 实测直连 slot 80/80（hydrogen 52 + neon 28 = 80，27 条本地 429）与 Google 用量页 26% 的区分；requests 表把本地 429 记成 status=502 的记账差异；/admin/api/usage 与处置选项 | 2026-12-15 |
| [Gemini Web2API：WSL2 休眠唤醒后的半开 HTTP/2 连续 502 与上游 Issue #182](gateway-maintenance/gemini-web2api-sleep-wake-stale-http2-502.md) | 2026-12-18/19 两次 Windows 休眠唤醒后 8083 在约 13–15.7 分钟内连续 502（每次 5 笔）后自愈的根因闭环：排除 Cookie 同步、账号状态、直连 slot 限流（7/80）与出口代理（独立 curl 1.59 s、新建 tls-client 1.735 s 均 HTTP 200）；定位到 `tls-client v1.14.0`（`ReadIdleTimeout: 0`、`IdleConnTimeout: 90s` 暂停）与 `fhttp v0.6.8`（超时仅发 `RST_STREAM` 不 `MarkDead`）叠加 WSL2 休眠冻结 `CLOCK_MONOTONIC` 与 `tcp_retries2=15` 的约 15.7 分钟重传窗口，及 `doXSRFFlight` 合并并发请求与 `convXSRF` 吞掉二次错误；已向上游提交公开 Issue #182 并给出重启/管理端触发绕过方案；2026-12-20 补与非休眠 180 秒超时族的分界与 Issue #182 复核 | 2026-12-20 |
| [Gemini Web2API：180 秒总超时、跨重试累计耗时与两类 context deadline exceeded 分诊](gateway-maintenance/gemini-web2api-request-timeout-and-triage.md) | 27 条超时两族分诊：休眠唤醒半开 HTTP/2 连续 502（10 条，另有专文）vs 非休眠 180 秒流式截断（17 条，7 条裸 deadline + 10 条 reading body，全部 prompt_chars≥151536，夜间 20:00–01:06 14 条含 21:00–22:59 11 条、午间 12:00 档 3 条）；更正 >180s 成功记录的 total_ms 是跨重试累计（9/9 命中 N×182000+余数、ttfb 只记末轮、175–180s 空档、单次成功 max 174218ms），故维持 180s+retry_on_timeout 而非调到 240s；含 OMP 全局 45s 首事件超时制造后台孤儿（#2347/#2348、#1959/#1956）与 stream_idle/keepalive 仅老协议生效等配置误区；2026-12-22 补 tool_call 围栏双守卫绕过专文互链；2026-12-29 补 #217：客户端超时后旧请求继续约 89 秒，并影响重试续接 | 2026-12-29 |
| [Gemini Web2API：OMP 提前压缩、续接失败与 Responses 切换](gateway-maintenance/gemini-web2api-compaction-and-responses.md) | 五次低于 OMP 阈值的压缩均触及反代 700,000 字节上限；尾随空白两例与取消问题分报 #216/#217；三类对话入口、思考与缓存边界、三宿主切换和多轮实测缺口 | 2026-12-29 |
| [Gemini Web2API：tool_call 围栏外尾随杂字、服务端续接自污染与 502/修复重试双守卫绕过](gateway-maintenance/gemini-web2api-tool-fence-trailing-text-and-guard-bypass.md) | 2026-12-22 OMP 19.8.9 经 gemini-web2api-go v4.37.0（56db53e，与本地 Git 0eafbdb 分叉）调用 gemini-4-neon 实测：前 5 次工具调用干净，L047/id=3206 起连续 16 轮（共 17 次）toolUse 尾随日文 まれ（6 字节），经服务端续接（turn=6..44）演变为裸 まれ 停机（L141/L148）、同义汉字漂移 稀（L188）与 3 次围栏后伪对话失控（L192/L202/L215）；id=3255 超 700000 字节切新会话后连续 13 次全清零，叠加全机 1344 条扫描（仅此会话）与同进程并发干净对照；直读 v4.37.0 源码定位 toolFenceGate 直通、parseToolCallsDiag 剥坏围栏留正文及 conversation.go:726/754 与 server.go:195 因 text=="" 门控导致自修复重试与 502/淘汰双守卫绕过；含 L265/L272 普通正文内联 toolFenceOpen 静默剥除复现及 L141/L148 待抓包边界 | 2026-12-22 |

## agy-config

Antigravity CLI 的配置面：规则加载路径与尺寸上限、配置文件地图、权限模式与默认免确认组合、模型标识与推理强度、配额池机制与全员重置历史。

| Article | Summary | Updated |
|---------|---------|---------|
| [Antigravity CLI 全局规则：候选路径、@ 引用语义与两个尺寸上限](agy-config/global-rules-loading.md) | 五个全局规则路径与工作区对应位置；`AGENTS.md`/`GEMINI.md` 免 frontmatter，`rules/*.md` 必须带 trigger；`@[label](path)` 内联与裸 `@file` 仅改写路径的差异；单文件 24,000 bytes 与共享 20,000 tokens 上限及降级行为；本机 `CLAUDE.md` 2026-12-08 为 94 行 19,688 bytes，2026-12-24 降至 82 行、10,149 bytes，2026-12-27 重构后（commit `f3e0464ca2`）进一步降至 58 行、9,019 bytes（余量 14,981 bytes）并移除裸 `@RTK.md`/`@MEMORY.md` | 2026-12-27 |
| [Antigravity CLI 配置文件地图与调优项](agy-config/config-file-map.md) | settings、keybindings、hooks、mcp_config、agents、rules 六类文件与工作区副本；settings.json 值得调的键与默认值；`hooks` 键已废弃不读、MCP 改独立文件且远程键为 `serverUrl`；`agy mcp list` 被护栏拦截；仓库 `mcp-status` 默认读 OMP 配置、查 agy 需 `--config`；本机 OMP 13 个 MCP 中 9 个启用；agy 副本 pull 的 `protected_slots` 由 3 变为 45（计数方式未核实）；2026-12-06 补 `plannotator` 原生替代入口（`plannotator-annotate` 等 skill 与 `plannotator inbox mcp`）；2026-12-08 补 agy 1.5.25 strace 发现路径、仅认平铺 .md 与 inheritCustomizations: false 需显式写 hooks: | 2026-12-08 |
| [Antigravity CLI 权限模式与默认免确认配置](agy-config/permission-modes-and-yolo.md) | agentMode 四值与 auto 的沙盒依赖和企业账号限制；toolPermission 四值与 deny>ask>allow 优先级；artifactReviewPolicy 独立生效；三个键组合成免确认配置；宽松审批下仍生效的拦截面；commandExecutionPolicy 只管命令、只读要靠 tools 收窄；2026-12-08 补 stream-json init.tools 非隔离依据、--mode plan 非只读、search_web 经 PreToolUse 与 hook 异常放行兜底；2026-12-10 补 agy 1.5.28 NewSessionParams.DisableBuiltInTools 字段线索与未验证边界 | 2026-12-10 |
| [Antigravity CLI 模型标识与推理强度](agy-config/model-variants-and-effort.md) | slug 后缀 low、medium、high、xhigh 是同一模型的思考强度变体；`/effort` 持久、`--effort` 单次；Orchestrator 固定预算；本机 20 行模型清单与 Argon 移除后的可见性；2026-12-15 补服务端 responseModel 路由后缀（如 gemini-4-neon-b）与可选强度变体的区别；2026-12-19 补 agy 1.6.1 实测新增 gemini-helium-{low,medium,high,xhigh} 与 22 行清单 | 2026-12-19 |
| [Antigravity 配额池机制与全员重置历史](agy-config/quota-pools-and-reset-history.md) | Gemini 与 Claude/GPT 双配额池隔离及 5 小时/周限额规则；2026-12-24 起不改周刷新时间的新重置机制；2026-05-21 至 2026-12-28 共 21 次公开重置全量明细、频率统计（19 段间隔、平均 11.5 天、最长 44.0 天）与仅一周年覆盖全模型的规律 | 2026-12-29 |

## ai-coding-agents

AI coding agent、IDE 与 harness 的横向比较。

| Article | Summary | Updated |
|---------|---------|---------|
| [SubQ Savant 1.4：4M 上下文的稀疏注意力推理模型](ai-coding-agents/subq-savant-1-4-long-context-model-profile.md) | 4M（4194304）上下文、Subquadratic Sparse Attention、常开推理、工具调用与结构化输出；两份独立评测确认长上下文优势（subq-bench 3.52M 内 RULER 28/28，billmoore.ai 全量 LongBench v2 69.2%），但 TTFT 与吞吐不达厂商目标、计数/求和偏弱、免费层上限约 3.5M、开放式代码任务超时 | 2026-12-20 |
| [Elad Gil《AI 10X in 2027》：指数加速、鸿沟与投资视角](ai-coding-agents/elad-gil-2027-ai-outlook.md) | 2025-11 Opus 4.5 拐点、6 个月/6 个月/1 年认知与部署鸿沟、99%/1%/0.0001% 时间错位、agentic swarms、网安与弱/强 RSI、两类 AI Taste 及投资人利益相关边界；与 Fowler 谨慎视角互补 | 2026-12-22 |
| [GPT-Ada：OpenAI Voyager 邀测模型定位、6.x 代际归属与安全权衡](ai-coding-agents/gpt-ada-voyager-profile-and-safety-tradeoffs.md) | 2026-12-21 OpenAI Voyager 邀测首模型（含 Microsoft Foundry 与 Copilot 私有预览），无公开 API 与定价；无 GPT-7 命名且挂靠 GPT-6.3 Astra 系统卡附录的 `6.x` 推断；RISC-V `5.0×` / GDPx `37.1` / `jillclimb` 领先 vs Mirrorcode `91%` 输 Fable 5.2（`99%`）与 Persistent 模式降分边界；裸测网安拒答 `92.1%` 与静态对齐 `oversight gaming` `68%–83%` | 2026-12-22 |
| [Antigravity 后端 responseModel 与路由后缀](ai-coding-agents/antigravity-response-model-suffixes.md) | gemini-4-neon-b 是 Antigravity 服务端 responseModel 路由后缀而非公开模型：本机 4 个会话 15 条记录与 MODEL_PLACEHOLDER_M532 同枚举，agy 1.5.31 与官方目录没有该 ID；历史 gemini-3-flash-a/-b 对应 M132/M133；tokscale 原样显示并剥离后缀按 google/gemini-4-neon 计价；-b 字母含义无官方说明，B 版构建/路由通道为未验证推断 | 2026-12-15 |
| [Google Antigravity：套餐、模型、额度与地区](ai-coding-agents/google-antigravity-plans-and-regions.md) | 2026-11-14/18/20 三次模型快照、两个定价页六处档位不对应、SG 价格与促销、家庭共享共用池与排除权益、社区额度估算、goofish 检索与低价渠道现状；账号地区、代理出口识别差异及 1008、1001 本机会话观察；CLI 实测补用量入口与错误分层；2026-11-28 补 Gemini 4 Neon 发布（2026-11-18）与 AI Studio/Gemini app 铺货渠道；权益目录交叉引用；2026-12-03 补 11-30 五项模型移除与本机 `agy models` 20 行快照（无 Argon 变体） | 2026-12-03 |
| [Google Gemini API CLI 与 AI Pro 四池 Neon 渠道](ai-coding-agents/google-gemini-api-cli-and-neon-channels.md) | gemini-api-cli 无状态定位与 generativelanguage.googleapis.com 端点归属；三 CLI 谱系（gemini/agy/gemini-api）与 2026-06-18 个人迁移；AI Pro 四个独立额度池与 Neon 全渠道清单；AI Studio 网页池（MakerSuite 链原生函数调用）与 Gemini 网页池（提示词模拟 tool_calls）两类社区逆向代理对比及合规边界；credits 加购机制；非 Google 订阅渠道（Copilot Pro+/Max 额度表、Cursor 不含、Enjoy、Kiro 无 Gemini）与 GitHub 官方第三方 agent 仅 Claude/Codex；2026-12-02 补 AI Studio 内 agent 计费边界与 API key 实测；网页池反代细节拆至专文；2026-12-06 补按模型每日额度、Neon RPD 无限制的可核实事实与推断分离，修正 /rate-limit 页面显示 API 项目档位而非订阅池；2026-12-09 补网页池实测容量文章交叉引用；2026-12-14 补 google-ai-plans 复核（Ultra 第三方 agent 试点至 2027-01-09、论坛确认无 Playground 余量表）与 Pro 账户 Gemini 4 四型号元数据对照（Argon/Neon [1,3] 可调 vs Carbon [1,4] 限 Ultra）；2026-12-15 补 gemini-4-argon 从 AI Studio 下架（404 实测与 #414 确认，旧可调结论标 Outdated）；2026-12-15 补 429 后较短请求能否通过的证据冲突交叉引用 | 2026-12-15 |
| [Gemini 网页池额度：官方口径、社区估算与本机实测修正](ai-coding-agents/gemini-web-pool-quota-measurement.md) | 官方不公布固定额度；2026-12 社区削量样本（单模型 20 次/天、月估 600–1,500 次；Neon High 4–8 条/5 小时窗）；本机单 Pro 账号 8 天约 405 次、约 5,000 万输入 tokens、0 次 429；按同强度折算 30 天约 1,500–2,000+ 次，属估算；旧 180–650 次/月与 3–4 倍判断与 8 天实测不符；输出长度与思考档的影响列为推断；2026-12-14 补论坛 #199806/#210752 无 Playground 面板复核与 2048 /api/usage 本地统计入口；2026-12-15 补查 429 后按请求大小判定、公开记录冲突、AIStudio2API 5 到 60 分钟按大小跳过策略与本机实测；2026-12-15 补本机 gemini-web2api-go 本地 429（直连 slot RPH 80/80）与 Google 用量页 26% 的区分 | 2026-12-15 |
| [Google AI Pro 下 Claude Opus 5.5 与 Gemini 4 Neon 的渠道及 OMP 接入](ai-coding-agents/google-ai-pro-opus55-neon-omp-channels.md) | Pro 订阅下 Opus 5.5 仅 Antigravity 非试用订阅一个入口、Neon 四个官方渠道；$10 credits 抵 Claude 的 SKU 未确认；非 Antigravity 官方 Opus 路线为 Cloud 两种托管 API（另开通另计费）；OMP 19.3.0 的 google、google-vertex、antigravity-cli 与自定义 provider 对应关系；官方 ACP 政策分界（交互式客户端可、注册成 OMP 模型来源不可）；社区代理按服务分别核对条款，Antigravity 登录类代理官方明确禁止；2026-11-30 补非 Google 订阅渠道；2026-12-02 补 API key 实测、402 与运行期端点；2026-12-21 补 agent.db 凭据核查（auth.db 为空）、google/aistudio-local 生图冒烟与主备配置 | 2026-12-21 |
| [Nano Banana 3 与 noslop 提示词规则（minimaxir 实测笔记）](ai-coding-agents/nano-banana-3-and-noslop-prompting.md) | 自回归底座 Gemini 3.6 Flash、1K $0.033 / 2K $0.05、SVG/多图层/对象分割；Arena.ai 第 8 与未解释的 Agentic Thinking 3x；系统提示词越狱 gist 与 Flat Printables；70k token 房间测试与 $1.50/MToK 成本；gemimg 的 noslop（4 核心规则+30 多条味道、强制 Thinking High、禁用 diffusion model）；ChatGPT 每周 40 亿张图口径与证据边界 | 2026-12-21 |
| [Google AI Studio Prepay 账单、月度 Credits 与 Spend Cap 边界](ai-coding-agents/google-ai-studio-prepay-billing-and-spend-cap.md) | Prepay 付费余额大于 $0 才可用赠金、先赠金后余额；$10 月度 credits 手动领取一次后自动续领、12 个月有效；Auto-reload 与 Project spend cap 分工；上限是否计入 credits 的三方口径分歧与两页数值观察；gcloud 与公开 API 无余额、充值、自动充值端点；429/402/404/503 实测对照；新元账户 $10 显示为 SGD 12.91 | 2026-12-02 |
| [华为 GSpace 完成 Google AI Studio 账号设备验证](ai-coding-agents/huawei-gspace-ai-studio-verification.md) | GMS `26.46.65` 更新与 `App Inspector` 核验；`assetlinks.json` 仅绑 `com.google.android.gms`；`Binary Eye` 发起应用跳转（跳转目标未确认）；第二次尝试后桌面提示检查连接或浏览器扩展，用户随后确认 Playground 恢复，中间操作与成功原因未记录；2026-12-06 补反代侧仍 verify-account 的实测（Refresh now 返回 200 仍受限、扫码被拒、续签成功不等于生成放行）；2026-12-07 补社区配额观察（Android 与 iOS 都有冷却、iOS 也有长期无法扫码个案、轻应用开关重置为个人经验） | 2026-12-07 |
| [AIStudio2API 的账户状态与 Windows 远程续签](ai-coding-agents/aistudio2api-account-state-and-pairing.md) | restricted 持久化规则与生成核对解除条件；RefreshAccountState 真发核对导致 HTTP 200 与仍受限并存；受限账户导入拦截、同邮箱 account_exists、删除连带清理；远程续签只接受 Chrome OAuth 材料、非 Windows 全为桩；Verify 需要 DISPLAY=:0；手机验证被拒的官方两类原因与触发原因的证据边界；Verify 收尾的两条消息分支、Cookie 写回保留 AuthExtension、spidermonkey 与 camoufox 的常驻差异、服务端自续签器与单/双进程判定；2026-12-07 补 Chrome 158 内置调试入口与 --cdp 导入实测（账户仍 restricted、生成仍 503）；2026-12-09 补 v0.3.18 STOPPED 语义、续签不走 CDP、重配对后最小请求仍触发 restricted 与 Camoufox 证据；2026-12-13 补 v0.4.0 切 camoufox 后生成核对仍 restricted、扫码被拒（1m20.422s）、定时续签把本地状态刷成 ready 的实测，以及 DBSC 会话保护与 AI Studio 免费层防滥用两种策略的官方依据与推断边界；2026-12-14 补换机扫码通过、1-token 与 8 模型冒烟全过实测及放行归因边界 | 2026-12-14 |
| [Google AI 套餐权益目录：Pro 相对免费与 Plus 解锁什么](ai-coding-agents/google-ai-pro-plan-benefits.md) | Free/Plus/Pro/Ultra 三档逐项对照（存储、模型开放度、Flow 与 Flow Music credits、Colab CCUs、Notebook sources、Photos、Workspace 集成、Chrome auto browse、Home 与 YouTube 档位）；区分「仅 Pro 及以上」与「Plus 也有、Pro 加量」两类；AI credits 加购（Plus 不可购买）与 Gemini/Antigravity 双档配额（Limit reached/Never/Always）；Tasks in Gemini 实际地区规则与套餐页表述差异；2026-12-14 补 Colab API/MCP 与 google.colab.ai、Jules 2026-12-31 关停及 $10 credits 的 Vertex AI 模型范围 | 2026-12-14 |
| [Google AI Pro 权益的 Coding Agent 集成与通用 LLM Provider 边界](ai-coding-agents/google-ai-pro-agent-integration-and-llm-provider-boundaries.md) | 全部现役 Pro 权益按六类访问入口、coding agent 集成四梯队（Colab API/MCP、gwscli/Workspace MCP、Gemini Notebook 官方与社区 MCP、Firebase MCP、Flow/Flow Music Chrome CDP MCP）与通用编码 LLM Provider 边界分层；补查 Colab 内置 `google.colab.ai`（2026-12-07 默认 `google/gemini-3.8-flash`）及其无原生工具调用、无 AI Pro 后台常驻、18 个月训练留存与无头调用 `[unknown]` 四项限制，附 4 组反方核查记录；2026-12-21 补本机 google-colab-cli v0.8.1 与 4-scope ADC 实测 | 2026-12-21 |
| [Google Colab 无头 CLI 与 MCP 接入 OMP：4-scope ADC、运行时规格与计费防漏](ai-coding-agents/google-colab-cli-mcp-and-omp-integration.md) | `google-colab-cli v0.8.1` 加 4-scope ADC 与 `colaboratory.googleapis.com` 接入（`SUBSCRIPTION_TIER_PRO`、`200.00 compute units`、10/11 运行时规格可用、T4 冒烟约 11 秒自动回收）；两类 HTTP 403 根因；`delete_session` 与 `delete_runtime` 计费差异；OMP 19.8.6 不直挂 HTTP MCP 而走 CLI + `colab-operator` skill 的原因 | 2026-12-21 |
| [Antigravity 第三方客户端政策、执行范围与计费边界](ai-coding-agents/antigravity-third-party-policy.md) | 条款第 6 条与 FAQ 的禁止边界；ACP 允许与不允许的分界（2026-11-12 官方回复：交互式客户端可、注册成 OMP harness 模型来源不可）；执行范围与 2026-11-30 一手 403/配额 200 实测；2026-11 封号潮与 OMP #21048；申诉表实际字段（两个勾选项、无文本框、48–72 小时无邮件、一次性）；接入方式风险分级；拦截审查请求不构成合规；退款边界；2026-12-01 条款改写（允许未修改 harness 经受支持接口运行，禁止凭证外借／裸模型代理／拼池，处置仅限 Antigravity 并带申诉），旧口径标 Outdated；OMP PR 21239 与现有 ACP provider 的定位差异；2026-12-03 补人工联系渠道（@PatrickToulme 私信、Google One Support）、申诉无 tracking ID 与 6 天未恢复个案、Rody Davis 的 provider 区分说明、OMP 用户恢复个案，以及历史 OAuth 封禁不自动解封（207662）与恢复后复发 403（205388）；2026-12-04 补 FAQ 同步与论坛 204308/22 裁定（区分代理重定向与单设 GEMINI_API_KEY）及风险分级更新；2026-12-05 补两款 OMP 社区插件（SenCha930511、alphastorm）建于改写前的时间线、12/11 星样本与零封号扫描、论坛 199753 点名记录；2026-12-06 补 `can1357/oh-my-pi` 按日期梳理的封号 Issue（#478/#18341/#19222 11-20 恢复/#19343/#19526/#21048 12-02 复现与 11-27 关闭）及 12-01 后无新帖边界；2026-12-10 补 12-07 在新条款下仍停号的实例、发帖人自行关闭 #21519，以及 google-ai-ultra 白名单通道不覆盖 antigravity-cli；2026-12-23 补 google-ai-ultra 试点现行细则（7 款白名单、January 9, 2027 到期、不含 agy）、#23253 维护者收回淘汰表态但 wontfix 429、PR #21239 未合入关闭与 211712/211638 近似架构停号自述及一次性申诉后永久停用口径 | 2026-12-23 |
| [Antigravity 第三方客户端与 ACP 桥接对照](ai-coding-agents/antigravity-third-party-clients-and-acp-bridges.md) | 官方 FAQ 同步与 ACP 5 认证方式及第三方模型限 5 类 IDE；论坛 204308/22 裁定；Zed/JetBrains/T3 Code（#43026/#43955）/Orca（#50137/#54404）/Paseo（runAcpProvider）/Pi thin-client/OpenCode（JoseGalRe/system1970）/任务级委派/Goose 与 OpenHands 关闭提案/OAuth 抽取项目分类对照；Magpie 两代插件与 NoeFabris 区分、agy-cli 私有 nc MCP 接管与 cloak.mjs/128 KiB 分段取消重放机制、11 月末及 12-02/12-03 一手 403 停用案例与维护者口径；2026-12-05 补 OMP 社区扩展（SenCha930511、alphastorm）、Pi 社区扩展（zacbemis、estebanforge）、jiridanek/agy-acp 对照及外部循环 Provider 回环 MCP 桥方向与交互流程；2026-12-08 补四个同架构项目 star 快照、删内部网址的两种原因、cloakText 作用域与信号并存的证据边界，补 SenCha 0.3.5–0.3.7/trozzelle 96 KB 预算与 lean-agent 探测、Devin Desktop 与 OpenBot 12 月记录；2026-12-23 补 pi-native-agy 源码审计（同属 §6(b) 空壳桥）、pi-acp-antigravity 与 @estebanforge 不扒光 Hybrid 桥及 acp.leanAgentOptIn 风险说明、agy-acp-pi 委派、antigravity-cli/antigravity-acp/pi-native-agy 命名分层与贡献者公开用法 | 2026-12-24 |
| [Gemini 网页池反代项目对照与工具调用机制](ai-coding-agents/gemini-web-reverse-proxy-ecosystem.md) | 十个项目的星标与推送快照；Cookie／浏览器／扩展三种认证；已核实支持工具调用的项目均采用提示词桥接（tool_call 代码块、单 JSON tool_calls、schema 校验），两个项目不支持，AI Studio 侧函数调用来自上游 RPC；面向 agentic 用途的排序；geminiweb-pa 与 alkalimakersuite-pa 未在页面加载中出现的负结果；第二轮扫描（种子外 20 个候选）：无更好选项，Gemini Web 候选的工具调用均为提示词模拟（AI Studio 插件移植为字段级原生、三个候选已读代码不支持），封号一手报告集中在 AI Studio 池与 Web 池个案，项目间风险比较 [unknown]；2026-12-03 压力测试：主选维持但条件收紧（zexadev #121 修复未进 v4.33.1、#91 未解；AIStudio2API 需手动关闭 v0.3.16 默认开启的 Build 对话模型）；本机部署与实测：gemini-web2api-go 经 config.json 收紧至 127.0.0.1:8083 并跑通 OMP 单步 read 两轮闭环（全量 222 KB 触发 128 KB 附件上传），AIStudio2API 首次真实请求触发 verify-account 503（需实体 GMS Android 或 iOS 16.4+ 扫码，华为无 GMS 无法通过）；2026-12-04 补 gemini-web2api-go v4.33.1 22 模型归并、BotGuard [3,4] 与 inner[49]=40 导致 Neon/Carbon High 失效而 Hydrogen High 保留的根因、OMP v19.4.1 自动折叠与 requiresEffort 钳位实测及第 4 代配置取舍；2026-12-06 补 Windows 远程续签只认 Chrome OAuth 材料、Linux 版 --renew 必然失败、chat-relay 无 tool_calls 与流式、WAcry 需全新 user-data-dir 另启 Chrome；2026-12-09 补 CLIProxyAPI Build App 通道 #7079 失效与替代通道复核；2026-12-10 补聊天池服务端原生能力补充段与双通道文章互链；2026-12-12 补 Chrome 设备绑定会话的失效统计（SIDCC 454 次、1PSIDTS 0 次）与扩展同步路径；2026-12-14 补 AIStudio2API 换机扫码通过并跑通 8 模型单轮生成；2026-12-15 补 gemini-web2api-go v4.35.0（流式改写重对齐 #135/#137、Workspace 账号 1007 识别与 inner[49]=0 及 1061 停重试 #146、multi_turn 清零失败计数 #141、Timeline 渲染 #139、#91 抓帧与无预算提示词）；2026-12-19 复核两仓元数据（Sophomoresty 3697 星、最后推送 2026-08-14、无 release、#110 报 processSession 后模型路由失效；zexadev 1316 星、v4.37.0、#91 仍 open）与本机 8083 健康检查（version 4.37.0、23 个模型含 4 Neon/Carbon/Hydrogen/Argon）；2026-12-22 补代码块派提示词级 tool_call 围栏外尾随杂字与 v4.37.0 双守卫绕过交叉引用；2026-12-26 补 `/agent` 聚焦输入触发 `geminiweb-pa.clients6.google.com/v1/executeGraphqlStream` 预热及 `gemini-web2api-go` `web_channel: false` 走传统 `StreamGenerate` 的分流对照；2026-12-27 补 v4.37.0 满足 multi_turn=1、无图片且 modelCfg.Tool==0 时走多轮内联（上限 700000 字节、不转 message.txt）与回落单轮附件边界交叉链接 | 2026-12-27 |
| [OMP 中 Gemini Web 模型的双通道机制与平台原生能力边界](ai-coding-agents/gemini-web-native-capabilities-in-omp.md) | 经 gemini-web2api-go 接入的 Gemini 网页模型在 OMP 中的两条并行通道（宿主机提示词级 tool_call 与 Google 服务端原生能力闭环）；2026-12-10 12 项只读冒烟为模型报告结果（8 项通过、4 项扩展授权中断）、除 Calendar 授权中断外待复核；公开网页读取仅接受会话或搜索结果内 URL、否则 POLICY_DECISION_DENY；Calendar 授权中断原文；媒体生成与云端沙盒的未实测边界；配套 gemini-web managed skill 的双条件触发与选路准则；2026-12-21 补同端口 /mcp（gemini-search-mcp 4.37.0）5 工具、generate_image 实测及 web_search 实测（13.69s/15.37s、8 条 URL 检查）与 OMP origin-locked 边界；2026-12-27 补 v4.37.0 源码与本机运行态证伪「必有 message.txt」旧前提（标注 Outdated：满足 multi_turn=1、len(images)==0 且 modelCfg.Tool==0 时全程多轮内联上限 700000 字节，仅单轮付费/Workspace 账号超 max_prompt_bytes 转附件）、messages.go 顶尾双锚与 OMP softRequestBudget 200 边界、新版 gemini-web skill 11 场景选路、原生工具三层声明（Google 服务端模型上下文单边直读、反代不回传上游系统提示词致宿主侧不可独立验真且随网页端更新漂移，与缺原始输出的云端冒烟/测速分开分级）、WSL2 curl 基准，以及 692789 字节首轮 thinking 摘要 jailbreak detection 宿主取证与 Google 侧未知边界；同日补云端沙盒单边实测（Cloud Hypervisor MicroVM + runc、8481C/6985P-C 跨代宿主机与 GCP C4/U4S 对照、12 分区 COS pmem 与 cgroup v2/tmpfs 实测边界、无 virtio_net 经 lo/127.0.0.1:12345 与 europe-west4 Agent Gateway TLS 审计及 1.1.1.1 握手失败观测，具体拒因、物理机房与外层编排保持未知）；2026-12-29 补三宿主切到 Responses，保留思考档但不回传思考过程 | 2026-12-29 |
| [在任意 coding agent 里调用完整 agy：三种通用委派方案](ai-coding-agents/agy-harness-delegation-tools.md) | skill 加脚本、skill 加 Python CLI、MCP 服务三种形态的宿主依赖与默认权限；agy-delegate 流程与 Issue 149；scarletkc 任务级接口；MCP 版自动批准全部工具；与 OMP PR 21239 的分工；2026-12-03 本机冒烟：Headroom MCP 卡住导致 2m 超时，移除后 10m 上限下 31.39s 完成并通过 3 个测试；补 PR 21239 与 agy-delegate 的协议、插话与权限对照；2026-12-04 补注 simplybychris/antigravity-plugin-cc 与 Besty0728/sub-agy 同类方案及交叉引用；2026-12-05 补 PR 21239 状态（open、1 commit、无评审无标签、eggpeat #277/#278 引用）与配套统计 PR 21240 获 P3 评审的对照；2026-12-23 标注 PR #21239 已于 12-21 关闭未合入（Outdated），补 ke4989/agy-acp-pi 与本机 agy-delegate/agy_web_search 合规委派入口 | 2026-12-23 |
| [Antigravity Orchestrator 机制](ai-coding-agents/antigravity-orchestrator-mechanism.md) | 单模型全程 vs 规划/执行分工（规划模型+Hydrogen）；同一次回复内自动交接与三条回控触发；固定配置不可调 thinking level、非模型路由；24% 省额度/19% 提速测试数据；Orchestrator (Neon) 首入 Pro 清单 | 2026-11-20 |
| [Antigravity CLI 用量查询与配额/许可证错误分层](ai-coding-agents/antigravity-cli-usage-and-quota-errors.md) | 打印模式与 TUI /usage、/credits；1008 地区、1001 许可证、no credits、404 与生成接口 400 五类错误、503 模型容量耗尽；周额度窗口两态锚点规律与滚动机制；规则命中与出口合规分开验证；极简请求通过不构成完整请求通过；补传输层 5 秒 EOF 不重试与 connection reset 1 秒重试对照；503 报错按模型变体点名、官方称 High 档有队列等待、首 4 秒起 5 到 29 秒抖动最多 8 次重试、High 与 Medium 先后被拒、4 次重试耗尽与 9 次流式 EOF；2026-12-06 补直接执行 `agy usage` 的 TTY `CST` 与非 TTY 管道 `\t`/UTC ISO 双格式及 5h 未激活窗口 `1970-01-01` 哨兵；2026-12-08 补单条 prompt 64K token 上限与 -p／stream-json／acp 三通道截断通知差异 | 2026-12-08 |
| [AI Coding Agent 对比：真正独特优势（19 家）](ai-coding-agents/4-agent-comparison.md) | 19 家 harness 的独有性裁定：真独有 4、可能独有 2；2026-09-27 直读 omo-ai 5.0.0 新增 OMO Kibitzer/Dream 两项单源候选；2026-12-08 增补第 20 家 FreeHand 四项单源独有候选；2026-12-24 增补第 21 家 openINTJ 裁定（工具原文验真已证伪非独有，仅保留规划立场-依据代码归约为桌面端窄候选） | 2026-12-24 |
| [openINTJ 架构剖析与工具输出原文验真横向对照](ai-coding-agents/openintj-and-tool-output-grounding.md) | `oceancolor/openINTJ`（8 stars）定位与五层 INTJ 机制、`ShaderPipeline`/`concurrency` 名实落差，以及工具原文验真（vs `SoL-Pi`/`PentestGPT`/`pojun`/`mecha-core`/`handoff-verify`/`OmO`）与规划立场自洽校验（vs `Kiro`/`dsh-myintent`）横向对照 | 2026-12-24 |
| [FreeHand：极简模型接口、宿主自愈基建与模型档位边界](ai-coding-agents/microsoft-freehand.md) | `microsoft/FreeHand`（v0.1.3 / arXiv:2612.02442）：~200 词提示词、单 `bash` 自定超时与可编辑 `transcript.json`；`.last_good` 回退、Anthropic 历史断点、`calltrace` 带外去重审计、零 Schema MCP CLI、三路行级 `/undo` 与零仓库配置；191 轮对照中旗舰模型均分 +5.1 pp/-49% 成本而弱模型倒输 5.1–6.7 pp；相对 19 家 Agent 的 4 项独有机制裁定及 Alpha 阶段受众边界 | 2026-12-08 |
| [跨 Harness 编排：workflowz 与 orchestrate 的对应物](ai-coding-agents/cross-harness-orchestration.md) | Claude Code subagents/agent teams/Agent Teams/cross-session messaging/Projects；Codex subagents 与 agent threads、`agents.max_concurrent_threads_per_session`；OpenCode subagents；OMO `task`/`mass ulw` 与 OMP 两个关键词的映射；`mass ulw` 为独立版专属；2026-12-18 补 Desktop Work across sessions（20 个最近 Code tab session、UDS/named pipe）、mailbox JSON 与顶层 Codex session 隔离 | 2026-12-18 |
| [xQc AI 游戏栈与跨会话编排](ai-coding-agents/xqc-ai-game-stack-and-orchestration.md) | Claude Code desktop Code tab + Claude Fable 5.2 / Opus 子 agent、Codex GPT-6.3 Astra、Roblox Studio/Blender/ElevenLabs MCP 与 Git；主聊天经 cross-session 消息/Codex thread 工具指挥独立 chats；Project Hivemind 粉丝复刻与直播证据边界 | 2026-12-18 |
| [Kiro 后端 API 给任意 agent 用](ai-coding-agents/kiro-backend-api-for-agents.md) | 保留 2026-10-22 第三方接入调查与认证边界；新增 OMP 18.22.2 内置 Kiro、ns-omp-provider-kiro 0.5.3 名称冲突与禁用后的启动验证；补官方模型目录（2026-11-27）无任何 Gemini 模型 | 2026-11-30 |
| [omo native 合法 agent 名册与配置三层](ai-coding-agents/omo-native-agent-roster.md) | 10 categories 实配状态与内置默认、具名 subagent 的 categories 绑定耦合、三层配置分工；2026-12-13 补 9 个 category + 2 个 agent 全部走 copilot-api 的路由表，旧表标 Outdated | 2026-12-13 |
| [Grok Build](ai-coding-agents/grok-build.md) | xAI 终端 coding agent：doom-loop、LazinessDetector 与并行度真值；2026-12-31 补 2026-08-14 SpaceX 收购 Cursor 及 2026-11-30 Cursor 并入 Grok Build 品牌矩阵注记（区分知识工作产品 Grok Bot） | 2026-12-31 |
| [开源 Harness 与托管推理不是一回事](ai-coding-agents/open-harness-vs-hosted-inference.md) | 区分客户端、runtime、Provider 主权、模型成本与端到端自托管，并补充托管个人 Agent 与自托管 Agent 的边界 | 2026-10-14 |
| [Coding Agent 候选发现方法](ai-coding-agents/candidate-discovery-method.md) | wide-narrow-deep 枚举流程、README 机制词扫描、流行度的真实用途 | 2026-09-04 |
| [四 Agent CLI 能力面对比](ai-coding-agents/cli-capability-surface.md) | codex/opencode/omo/omp 递归 --help（179 页）九大功能域对比与结构差异 | 2026-10-06 |
| [Codex 特性门系统与 Code Mode](ai-coding-agents/codex-feature-flags.md) | features stage×effective 正交、removed 冻结假设、Code Mode host 架构 | 2026-09-05 |
| [Coding Agent 的短反馈闭环：逐轮 Advisor](ai-coding-agents/short-feedback-loop-advisors.md) | 原生一等公民基本仅 OMP；其余严格同类在 Pi / OpenCode / DSH / Claude Code 外挂层且多移植 OMP；相邻机制分界（Claude Code `/advisor` 2027-01 下线、Codex Guardian 仅审批守门、OMO Kibitzer 仅记忆召回）；Hermes PR 60798 已关闭未合并; 2026-12-29 补 Kayphoon 独立鉴权争议标记、OpenCode v2.6.7（vocweb 死循环 vs tanc 无状态零补丁）及 OMO Senpi 异步契约下 pi-omplike-advisor@1.0.2 落地与 OpenRouter 回退边界；补 tanc/opencode-advisor 推送/拉取双模式与模型回退边界；用当前 OmO 会话的 advisory 记录验证旁审意见已送达；补 tanc 插件 `TRANSIENT_FAILURE` 漏 `tpm exhausted`、宿主无通用文本模型 fallback chain 与本机切换模型/上游 issue #1 | 2026-12-29 |
| [2026 年 Coding Agent 循环与外层调度架构对照](ai-coding-agents/coding-agent-loop-architectures-2026.md) | 七条循环创新路线（Qwen Code roundId 事件总线、OpenHands 卡滞熔断、Codex 协议级转向、Claude Code 停后钩子与删外环、Ralph 暴力重启与出处纠正、Restate/Letta、Cursor/Gas Town）；通用职责 vs OMP 特有三层内外循环；单场 Advisor 分模型快照与验证边界 | 2026-12-20 |
| [Jev 在 OMP/Codex/OpenCode 的现成集成盘点](ai-coding-agents/jev-host-integrations.md) | OMP 原生集成已发布且本机核验；Codex/OpenCode 仅社区 MCP 可配方案（本轮未安装运行）；instruction skill 与 SDK/provider 分层；OpenAI Decisions API 2026-10-06 进 public beta（端点 `POST /v1/decisions`、字段级 schema 已公开，"端点未公开"结论已标 Outdated）；补 jevgrep（agent 无关 CLI + skill，README 层面未运行）；Jev 非唯一判断后端，原生 wire 已增至五条（`typesafe`、`openrouter-decisions`、`workers-ai-systemone`、`openai-decisions`、`google-decisions`），`box` 只有 `typesafe` 与 `openrouter-decisions` 支持，图片限制按 wire 不同；2026-12-13 更正 OpenCode 2.5.1 原生支持 type: decision 与三套 decision 包，路径需带 /v1 | 2026-12-13 |
| [OpenAI Decisions API：GA 状态、请求格式与 GitHub Copilot 后端探测](ai-coding-agents/openai-decisions-api.md) | 2026-10-22 GA（题目上限 400，新增九项能力）；Copilot 在 10-15、10-18、10-25 用常规 `gpt-6-luna` 全部 `model_not_supported`；2026-11-09 目录出现专用条目 `gpt-6-luna-decisions`（`capabilities.type: decisions`、只声明 `/v1/decisions`、不进模型选择器），用该 ID 得到 200 与结构化 `answers`，带图与三题型请求亦通过；`choice` 选项必须含 `value`；目录单价全为 0、无 `copilot_usage`；2026-11-13 复测 Gemini chat 模型与 `gemini-decision-1` 全部被拒、`/v1beta/decisions` 路径 404 | 2026-11-13 |
| [Copilot 的决策路由端点与 Auto／HydraFusion 边界](ai-coding-agents/copilot-decision-routing.md) | 产品面无 system-one 式决策入口；上游 `POST /auto`（每请求选模型，tier 四档）与 `POST /models/session/intent`（意图路由）题目固定；2026-11-09 起上游 `/v1/decisions` 亦可调用，绑定在不对选择器开放的专用条目；Auto 选模型 vs HydraFusion 选工作流并协调多模型，该区分已于 2026-10-28 随 Copilot Fusion GA 合并（旧「research preview 选择器条目」行标 Outdated）；旧「Fusion 上游地址未公开」已于 2026-11-14 标 Outdated（`POST /model/fusion` 实测可用，内部编排实现仍未公开），`hydra_scores` 归属 `/auto`/Auto V2；`/auto` 已实测返回 `hydra_scores`/`multi_turn_mode`/`discounted_costs` 并经 2026-11-11 扣费核验确证；2026-11-14 补充 `session_token` 作折扣凭证的生命周期（过期后重发原题取得新 token）、请求体不可指定模型、折扣入账核对按 `token_details` 各 token_type 单价而非总量比；2026-12-15 补充 `/auto` 普通 10% 与 `fusion: true` Standard 30% 的区分及 `/model/fusion` 的 `fusion_mode` 参数 | 2026-12-15 |
| [Copilot Fusion：effort 档位、按计划可用性与计费](ai-coding-agents/copilot-fusion.md) | 2026-10-28 GA，合并 HydraFusion 编排与 Auto 模型选择；三种执行模式 Single/Cascade/Critique，Cascade 为 draft→judge→可选 repair，Critique 为 draft+N 路并行评审+revision；四档 effort（Standard/High/Max 可选，Fast 只在 VS Code inline chat）；可用性矩阵 Pro 只有 Standard、High 与 Max 需 Pro+/Max/Business/Enterprise；按模型标准价计费、无独立费用，被丢弃草稿不豁免；2026-11-30 前实际扣费为标准价 70%；2026-11-11 网关实测四分项单价均为目录价 70%、长上下文同折、10%→30% 单向演化零回退、链外模型保持原价；2026-11-14 补充 `/model/fusion` 的 `plan_version "1"` 多步 cascade 与 `"2"` solo 行为差异、cascade 可覆盖 solo 刷不出的模型、长上下文起点按模型目录 `default.context_max` 取值（观察到 128,000、200,000、224,000、272,000 四档，部分模型无该档）且档内输入与缓存 2 倍、输出 1.5 倍、同档原价核对折扣的方法；选择器缺 Fusion 与缺 Fusion Max 的两种成因；本地模型限 Standard 档且需 experimental；2026-12-15 补 `fusion_mode` 与 Fusion Standard `/auto` `fusion: true` 协议细节、`2026-11-30` 后仍返回有效令牌、`mai-code-1.1-flash` 绑定 v1 cascade draft 与 `gpt-6-astra` 非确定性抽样；2026-12-27 标旧 2026-11-30 期限 Outdated，官方延至 2026-12-31，跨 5 账号 7 天实账证实 GPT-6 系 0.70× 而 Gemini 4 全系 1.00×；2026-12-31 补测 `gpt-6.3-astra` 默认与 >272K 长上下文档同样全量 0.70× 入账（零误差） | 2026-12-31 |
| [同一模型名跨两个协议面时的模型 ID 分叉](ai-coding-agents/copilot-decisions-model-identity.md) | 同一模型挂在两个不兼容协议面时网关另起 ID 的普遍做法；Copilot 目录中 `gpt-6-luna` 与 `gpt-6-luna-decisions` 的端点、picker 与 `capabilities.type` 对照；请求名与响应回显名不对称；按 `supported_endpoints` 逐级排查 `model_not_supported` 的诊断顺序；2026-11-26 补第三方网关 6 家已上市（OpenRouter、Vercel、AnyRouter、Opper、OneInfer、OpenDunes）与开源直连 agentgateway、ghc-api 的原文证据；2026-12-13 补 microsoft-decision-1-1 目录形态（/v1/systemone、四项单价 0、restricted_to 含 free） | 2026-12-13 |
| [两个 Copilot 决策模型的口碑与独立实测](ai-coding-agents/decision-models-reputation.md) | AA 68（16/30，$140，123ms）对 60（28/30，$339，206ms）；DecisionBench 文本 12/34、72.86、ECE 0.092；Classmethod 106 组答对 97（v1 误判 6 次）、4 次同输入概率一致；Luna 校准批评（ECE 0.32、2,672 道 99%+ 置信只对 68%）与 Abnormal AI 反例；HN “50 倍/79 倍”反弹；本机 76 题 76/76 对 73/76；选型建议与商业立场边界 | 2026-12-13 |
| [Gemini Decisions API：身份、报文差异、生态接入与 Copilot 支持状态](ai-coding-agents/gemini-decisions-api.md) | Google 2026-11-11 原生发布 `POST /v1beta/decisions` + `gemini-decision-1`；认证用 `x-goog-api-key`、`questions` 为对象 map、题型 `noul`/`choice`/`score`、262,144 input tokens 与 0 output tokens、1,000 题上限；与 OpenAI Decisions 逐项报文差异（`predicate` 对 `noul`、数组对 map、`probability` 对概率加 confidence）；生态按落地状态分两组：已实现十余项（Vercel AI SDK、Pydantic AI、Discourse、Forem、OpenClaw、Parlant、Windmill、Pipecat、Ax、Swarms、Everruns、OpenCode 自有 System One 网关）与提案/issue 阶段（LangChain4j、Arize Phoenix、Kestra、Strands Agents、claude-code-templates PR #1530 待合并），无任何项目指向 Copilot 后端；Copilot 上游 2026-11-13 实测四组全拒、唯一 decisions 条目仍是 `gpt-6-luna-decisions`；OMP PR #19060 的 `google-decisions` wire 为 opt-in；2026-12-21 补 gemini-decision-2（2026-12-15）规格、本机直连冒烟均 HTTP 200（旧记未实测标 Outdated）及 OMP 19.8.6 目录边界 | 2026-12-21 |
| [OMO 5.0：独立版与插件版](ai-coding-agents/omo-native-vs-plugin.md) | 5.0 把 omo 从 OpenCode 插件升级为自带 senpi 引擎的独立包 omo-ai；同版本号不对等、插件版 degraded support；metis/momus 别名取消、deep-low 默认换 gpt-5.6-sol-fast；CodeMode 与 Codex Code Mode 同轴等价性未验证；native models.json 按 API 协议分别配置 provider（c8787/c8787-chat）、baseUrl 需带 /v1、8787 为 Headroom 前置、4140 为 copilot-api；`mass ulw` 经源码核对为独立版专属；2026-11-28 更正端点相等表述；2026-12-11 补 PR #10439 在 OpenCode 2 上仅加载并提示 OmO Native、agents/tools/hooks 不激活，v5.1.106 的 delivery.kind 改名；2026-12-13 补 api 非枚举与 decision 不可用、copilot-api 五文件联动、加载版本以 /api/plugin 为准；2026-12-24 补 npm 审核致 oh-my-openagent 5.1.184 与 omo-ai 5.1.164 出现 20 版本分叉、v5.1.165–v5.1.184 关键演进、配置键 1121→1085（+3 native/+2 opencode/-41 librarian/+thread_restart）及 v5.1.189 披露的 isolated task 缺陷; 2026-12-29 补 5.1.201 notice-only、enabledModels 双星号与 sensenova 收敛、omo update 路由/跳锁规则、4 份自动存根排除与 ~/.pi/agent/ 共享边界；2026-12-30 补 `lookAt.models` 视觉路由与主模型配置分界 | 2026-12-30 |
| [OMO Native：Senpi `look_at` 的模型路由与 401 排查](ai-coding-agents/senpi-look-at-routing-and-diagnostics.md) | `lookAt.models` 与 `/lookat`、进程继承的凭据占位值、Senpi CLI 验证 Neon 单图读字及证据边界 | 2026-12-30 |
| [pstack 移植版生态全景](ai-coding-agents/pstack-ports-landscape.md) | 原版为 Lauren Tan cursor/plugins；20+ 移植按 star 排行（1103/944 两强断层）；backnotprop 内部结构已验证；补 ub-mode 官方派生声明、2026-12-06 0.15.51/Antigravity 支持，及 2026-12-12 衍生分支 DeadInternetStudios/100x-engineer-skill（锚定 bf0c7cd8，6,306 stars，10.5K 安装） | 2026-12-12 |
| [pstack 与 ub-mode 的作者归属及原则来源](ai-coding-agents/pstack-ub-mode-authorship-and-principle-origins.md) | pstack 上游、作者与镜像归属；ub-mode 的 Robert C. Martin 初始提交和 LICENSE 署名及官方派生声明；Attack the Premise 的 PR #329/#633 文本历史；Type System Discipline 与 Alexis King 2019 年文章的概念先例；直接引用与全部原则思想史未确认 | 2026-11-12 |
| [100x-engineer-skill 与 pstack / ub-mode 三层验证对照](ai-coding-agents/100x-engineer-skill-and-pstack-ub-comparison.md) | 2026-12-12 一手快照（6,306 stars、v0.1.8 SHA-256 核验、skills.sh 15 技能 10.5K）；锚定 pstack bf0c7cd8 裁剪边界；CLI 确定性边界与隔离沙箱 6 步 verify/mutate/stale 实测（19/20 杀灭、1.24s）；二手 AI Labs token 账单参照；pstack/ub-mode 四件套/100x 三层验证对照与本机选型 | 2026-12-12 |
| [pstack 技能地图与行为](ai-coding-agents/pstack-skill-map-and-behaviors.md) | root、模型触发、paths 判据；技能行为和执行边；2026-11-15 核对本机 57 个目录与上游一致，skills/ 下 pstack 版 tdd 未装，benny 自动化另列；2026-11-20 补 22 本 playbook 逐本调用链与转交图，23 份标为 25abb38 历史口径；2026-11-24 补现行三档预算、旧默认模型过时标记与 OMP 配置专文；2026-12-06 标 0.15.51 60 技能（新增 reframe/no-prose）与本机恢复 tdd 为 matt 版后 59 条 pstack；2026-12-09 补 principle 目录层级核对；2026-12-13 标 recall 共享记录五源 agent 模式扫描取代旧 why 通道口径，补 ketchup 起点与百词/小图边界 | 2026-12-13 |
| [pstack 近期新增能力（0.15.43–0.15.51）：Antigravity 适配、/no-prose、/reframe 与开工前三件套](ai-coding-agents/pstack-0-15-51-additions-and-prompt-prep-trio.md) | PR #29 Antigravity harness 映射与四档模型/插件跳过 poteto-agent/`/swarm` 冲突边界；`/no-prose` 两道关卡（先结构化编码再三臂盲测消融）及与 `/correct` 分工、新版 `playbooks/eval.md` 严格控制；动工前三件套 `/in-your-own-words`、`/reframe`、`/sharpen` 机制分工与串联顺序；`worker.md` 与 Codex `agents/openai.yaml`；2026-12-06 本机 59 条 pstack 与恢复 `tdd` 为 matt 版 | 2026-12-06 |
| [pstack 执行记录、抗压缩与跨会话恢复](ai-coding-agents/pstack-execution-records-and-compaction-recovery.md) | 59 技能与 22 本 playbook 的写记录/读历史双通道全景；`show-me-your-work` 的 6 列 TSV、`log.sh` 追加与公式注入清洗、`phase=start` 跨 run 边界及 TSV 相对 CSV/Markdown 取舍；`session-pickup` 的 `"take over this branch"` 语义匹配与 git branch 含义；`/show-me-your-work` 与 `/ketchup` 在 `catch me up` 场景下的 5 维分工；58/59 设 `disable-model-invocation: true` 的抗压缩边界与 5 阶段 11 条命令速查；2026-12-12 补 autopilot-full 与长跑接管；2026-12-13 补 recall 与 ketchup 分工对照及五类共享记录来源 | 2026-12-13 |
| [pstack 在 OMP 的角色模型配置与档位边界](ai-coding-agents/pstack-omp-model-settings.md) | 三档预算与逐角色显式 :high 选择；九角色当前配置、OMP 按需消费链、panel/judge 规则；预算与自动算法产物的区别；未真实 spawn 与 vendor 未确认边界；2026-12-13 标注示例中的 c8787 已改名为 copilot-api，实际 pstack 配置未核 | 2026-12-13 |
| [skill 系统的两种组织轴](ai-coding-agents/skill-system-organization-axes.md) | pstack 任务类型轴强制路由 vs mattpocock 调用者轴可选导航；编排密度与自主验证对照；2026-10-29 复核 pstack 58 注册 + 3 自动化、mattpocock 27 仍为 10-05 采集值；2026-11-07 标记「skill 名几乎不重叠」为争议（tdd、teach 两仓同名）；2026-11-14 补 EGM 工作阶段轴作为第三种案例；2026-11-20 补 orchestrate 本机已不存在（22 本） | 2026-11-20 |
| [EGM 设计评审插件：机制与既有技能集的覆盖对照](ai-coding-agents/egm-design-review-plugin.md) | 七技能五阶段评审、父轮次与宿主指令文件两层隔离、一份技能文本多宿主清单、omp v18.12.6 验证到可发现可解析且 9 人格注册为 task agents 但端到端未自动化、Scorecard 6.7 明细（Pinned-Dependencies 5、Packaging -1、Maintained/Signed-Releases/SAST/Fuzzing/CII 0）与未签名发布、单维护者集中度；主线评审对象是软件设计规格，另有 review-loop、bootstrap、drift-report 三条旁路；与 pstack/mattpocock/ub-mode/OMP 子代理的覆盖对照，唯一缺口是独立上下文强制评审门、五阶段设计评审协议与产物链 | 2026-11-14 |
| [同名 skill 的遮蔽与选型](ai-coding-agents/same-name-skills-tdd-teach.md) | 一个名字一个来源，lock 只有一条、磁盘只有一个目录；pstack 与 mattpocock 各有 tdd、teach；两版定位、触发、流程与收尾对照；pstack tdd 依赖共享安装中 matt 那份；换源用 remove 加 add 两个 agent | 2026-11-07 |
| [mattpocock/skills：两轴分类的工程 skill 集](ai-coding-agents/mattpocock-skills-system.md) | 工程与生产力技能的调用方式、安装入口；2026-11-15 的四类目录清点、未安装项与本机来源比较；2026-12-15 补 grilling 分轮决策树协议、/batch-grill-me 合并与已知边界；2026-12-21 补 ea（原 chief-of-staff，PR #1612 更名）演进、托管机制与 OMP 嵌套上限 | 2026-12-21 |
| [pstack 与 matt 的同场景选型](ai-coding-agents/pstack-vs-matt-skill-selection.md) | 14 组同场景配对与四档触发机制；二选一、互补先后、按对象分流、单方独有的判据；同名遮蔽两处指向专文；2026-12-12 补挂机前纪律与两条路线；2026-12-13 补 59/34 计数与事后复盘四层认知顺序；2026-12-21 补注 chief-of-staff 已更名为 ea | 2026-12-21 |
| [中文社区转述的 poteto 提示词与 pstack 技能映射](ai-coding-agents/poteto-prompt-plays-and-pstack-mapping.md) | 两篇公众号转述的 100 倍目标四件套、消融评估三组 A/B/C 与审计提示词；逐条映射到 pstack 技能与 playbook；principle 一级目录层级与不可模型触发的边界；2026-12-20 补 Poteto Pyramid 专文交叉链接；2026-12-30 补 Poteto 三个 Elemental Skills 交叉链接 | 2026-12-30 |
| [Claude Code v2.1.339 发布变更要点](ai-coding-agents/claude-code-2-1-339-release.md) | 全平台 AOT 二进制与 Linux/macOS 运行边界、跨账号会话确认、auto mode 安全检查下线警告、Self-hosted runner 破坏性变更、Mods 无 JIT 与 `/btw` 跟随 `promptCacheTtl` | 2026-12-08 |
| [2026 年 12 月前沿编码模型三维度多源对比（Gemini 4 / GPT Astra / GPT Sol）](ai-coding-agents/frontier-coding-models-2026-12-comparison.md) | Gemini 4 四款、GPT Astra 三代与 GPT Sol 四代共 11 款模型在代码质量、严谨度与人类对话感三项的多源实测、脚手架与思考档位混杂、1–11 综合排序及分场景路由建议；2026-12-14 补 GPT-6.3 Astra 官方规格（24h Persistent、原生音视频、3x 额度、Terminal-Bench 4.1 67.3%/$4.40）、老冯底层工程实测（mcli 29 缺陷、Mimus 内核）与 Babel 传闻未证实边界；2026-12-19 补 Gemini Helium 接替 Hydrogen 摘要与 AA-Omniscience 幻觉上升权衡；12 月下旬补两代 Sol 对照、Codex 零工具调用复现与 GPT-5.6 Sol 订阅退役范围 | 2026-12-28 |
| [HumanLayer 的 rpi 与 show-me：阶段化上下文与最小图形表达](ai-coding-agents/humanlayer-rpi-and-show-me-skills.md) | humanlayer/skills（6.1K stars、1.4K 安装、2026-10-08 收录、MIT）的纯文档型技能集：rpi 七阶段四路径、14 份 process.md、5 个子代理与文档优先级（大纲 > TDD > PRD > 设计讨论 > 研究 > 原始需求）、奥威尔六条与 show-me 自检、Snyk W011 0.10 注入面；show-me 与 pstack 同名 show-me-your-work 的来源区分；本机已装五项与 disable-model-invocation 导致的清单不可见及核验方法 | 2026-12-13 |
| [omp pass 与 OpenCode Go 套餐对比](ai-coding-agents/omp-pass-vs-opencode-go.md) | omp pass 三档价格与四模型、OpenCode Go 31 models 共享额度池、前沿闭源旗舰有无、跨客户端与退款差异、购买判断；Spotlight 额度冲突与厂商数字未实测边界 | 2026-12-18 |
| [Gemini Helium：代际定位、性能权衡与本机 OMP 渠道状态](ai-coding-agents/gemini-helium-positioning-and-channels.md) | 2026-12-18 发布，属 Gemini 4 谱系并取消版本号，接替 Hydrogen（$1.50/$7.50、1M 统一窗口、5 档含 minimal、显式缓存停用）；AI Studio 65,536 vs DeepMind 128K 输出口径差异；AA v5.1 55 分但 AA-Omniscience 幻觉率升至 18%（low 30%、minimal 59%）；2026-12-20 复测 OMP 19.8.6 antigravity-cli 已内置可用、aistudio-local（2048）已返回并补入配置（69715a8）、GitHub Copilot 官方已 GA 且开放 Pro、8083 与本机 4140 暂未列出 | 2026-12-20 |
| [Coding Agent 语音输入生态、主流入口模型与 Windows 听写选型](ai-coding-agents/coding-agent-voice-models-and-dictation-landscape.md) | 市场动因与厂商口径边界；三层工具格局（agent 自带/通用听写/终端专用）；五大 agent 语音入口模型与 API（Codex `gpt-live-1.1-codex`、ChatGPT Dictate/Voice、Antigravity Gemini 3.5 Transcribe / Gemini Live、Claude Code `/voice`）；ASR/TTS/S2S 竞品榜单与强弱排序；Matt Pocock 用 Wispr Flow（Windows/Mac 推荐 Superwhisper）；Wispr Flow 价格（Free/Pro $15 月付、$144 年付）与相对 `Win+H` 5 项独有优势及中英混说短板 | 2026-12-19 |
| [Tokscale 支持的 68 款客户端：开源、免费与无厂商锁定全景（2026-12-29）](ai-coding-agents/tokscale-supported-clients-oss-free-byok-landscape.md) | tokscale.ai/tracker 68 款客户端按严格 OSI 开源（38）、免费/Freemium（64）与无厂商/协议锁定（已确认 46）三维筛选及 GitHub Stars 排行：1+2+3 / 1+3 已确认 31 款（主力 Agent 24 + 周边 7）；Codex CLI 移除 `wire_api = "chat"` 单协议锁定 `/v1/responses`、BB/Sable 外壳归类、Hindsight 25+ 提供商确认、Freebuff/Codebuff 合并（15,241 stars）与 Senpi（550）vs OmO（71,672）口径边界及 4 项待核实 | 2026-12-29 |
| [Poteto 三个 Elemental Skills：上游发布核查与本机缺口对照](ai-coding-agents/poteto-three-elemental-skills-status-and-local-gap.md) | 2026-12-28/29 X 帖提出 `/design-principles`、`/project-goals`、`/empirical-research`；2026-12-30 实查 `cursor/plugins`（0.15.51、60 skill）、`github.com/poteto` 与 `backnotprop/pstack` 均未发布，GitHub 8 个同名仓全为社区自建（最高 195 stars，与同日并列文 204 stars 快照标 Disputed）；本机 7 目录核查（59 个 pstack / 24 条 principle-*，缺 `tdd` 与项目专属目标/原则绑定）及两处转述纠偏 | 2026-12-30 |
| [poteto 2027 三基础 Skill 现状与社区开源实现对比](ai-coding-agents/poteto-three-elemental-skills-and-community-implementations.md) | 2026-12-30 补查 GitHub、`skills.sh` 与 X 社区二创排名（`frankchu91/elemental-agent-skills` 204 stars、`Chee-0806/potato-skills` 121、`ychampion/ystack` 24、`milesdeutscher/3-skills-2027` 15 及同名排雷）；5 家代表仓库 `SKILL.md` 对照 `no-prose` 的静态源码审阅（非运行实测）、`frankchu91` 三件套规则细节、`DannyMac180/skills`（25 项）与 `ychampion/ystack`（64 项 + 40+ Mods）其余技能盘点及本仓只读规则冲突提醒 | 2026-12-30 |

## better-harness

Better Harness 的工作流审计模型与适用边界。

| Article | Summary | Updated |
|---------|---------|---------|
| [Better Harness](better-harness/better-harness.md) | 多 host 支持、五维审计模型及其与执行 harness 的互补关系 | 2026-08-30 |

## copilot-gateway

本机 8787 GitHub Copilot 网关的模型目录、路由状态与使用记录。

| Article | Summary | Updated |
|---------|---------|---------|
| [GPT-5.6 Luna 真实规格](copilot-gateway/gpt-5.6-luna-specs.md) | 窗口 1050000（922000 prompt + 128000 output）、o200k_base、仅 /responses 端点、一个窗口两个计费档；OMP contextWindow 配总窗口的教训 | 2026-09-06 |
| [Copilot 网关 systemone 路由与 OMP judge 主备链接入](copilot-gateway/systemone-route-judge-chain-and-omp-config.md) | 8787 网关 /systemone 双路由（chat-completions adapter 只认 /v1/* 前缀）、无白名单转发 Copilot models 响应、token-usage 加 systemone；请求 ID 连字符与响应 model 点号的不对称；实例与 sticky-router 的分步重启；OMP judge 主备链接入与 jevify 冒烟三方证实；2026-12-13 补 Copilot 决策模型公开预览复核、copilot-api 透传零改动与 OMP 19.6.0 createNativeJudge 实测（523ms/598ms）；同日补目录 0 单价与额度前后未变（缺对照）；同日补 OpenCode 2.5.1 decision 适配与 baseURL 需带 /v1 | 2026-12-13 |
| [GPT-6 Luna 与 Sol 三宿主接入记录](copilot-gateway/gpt-6-luna-sol-config.md) | 8787/4140 模型目录一致；Codex/OpenCode/OMP 数值、Responses-only、模板与解析校验、两模型冒烟 200；OpenCode provider 名 4140 实指 8787；OMO native 作为第四宿主；2026-10-01 复测 limits 嵌套形态与 c8787 家族 8 模型 maxTokens 等比提升（contextWindow 不动的用户决策）；2026-11-28 标「同一网关的两个入口」为过时；2026-12-13 三宿主 provider 统一为 copilot-api/copilot-api-chat 并补 5+2 模型快照，旧表标 Outdated；2026-12-17 补 4140 目录刷新（新增 6.2 Sol、6.3 Astra、MAI Code 2、Gemini 4 Hydrogen/Neon/Carbon，删 3.8 Flash 与 4 Argon）与本机 OMP 11+3 配置；2026-12-19 确认 mai-code-1.1-flash 从 4142–4146 下线（18 项 vs 4140 19 项） | 2026-12-19 |
| [Copilot 延迟调查：社区报告、本机用量与 OMP 计时](copilot-gateway/copilot-latency-evidence-boundaries.md) | 区分社区延迟报告、copilot-api 用量事件与 OMP 客户端计时；9 月和 10 月 TPS／TTFT 对比；2026-11-26 补 Gemini 重启前恢复、缓存输入口径及代码／配置／网络／上游归因限制 | 2026-11-26 |
| [sticky-router 模型目录与重启状态](copilot-gateway/sticky-router-model-discovery-and-restart.md) | 模型目录的启动发现与过期、实例停用状态的重启影响、维护时的流量和状态检查；2026-12-19 补 mai-code-1.1-flash 下线陈迹（4142–4146 18 项 vs 4140 19 项）与 4142/usage-viewer Models 标签页直读 /models、不受 period=today 过滤 | 2026-12-19 |
| [本机链路的超时预算：OMP、Headroom 与 copilot-api](copilot-gateway/local-hop-timeout-budget.md) | 当前直连 4140 调整为 OMP 120/180 秒、copilot-api 150000/200000 毫秒（旧 45/120/Headroom 150/50000/130000 标 Outdated）；copilot-api/config.json 纳入 AGC manifest 跟踪，维持网关期限略大于 OMP 的条件边界 | 2026-12-28 |
| [Copilot Chat Completions 下的 Gemini 大工具调用缓冲与超时边界](copilot-gateway/copilot-gemini-tool-buffering-and-timeout-boundaries.md) | Gemini 无前置正文直接生成大工具调用时 Copilot `/chat/completions` 扣留响应头 vs Responses 流式传参（826 笔差 ≤423.11 ms、9 笔整块灌完）；VS Code `97b635a8` 无 `streamFunctionCallArguments` 开关；`11-26` 前后对照最高 86.10s 成功及 `aistudio-local` 140.12s 参照，上游硬响应头上限未知 | 2026-12-28 |
| [copilot-api 客户端取消与上游请求生命周期](copilot-gateway/upstream-client-cancellation.md) | clientSignal 经项目生命周期传入 Bun fetch；响应头／响应体取消、原原因、清理、并发隔离、各接口行为、提交 6663ff5570 与全量验证；2026-12-28 补 sticky-router proxyTo 漏传 req.signal 修复（abb8990b，回 499 静默且 64 项单测与回环中断通过） | 2026-12-28 |
| [Copilot 遥测的两条通道与判定差异](copilot-gateway/telemetry-two-channel-gating.md) | 普通与增强遥测判定、rt 与 telemetry、两组 iKey、企业端点；当前 19 种事件、14 条单请求候选、上游对账与消息关联、Auto 模型归因、codeSuggested/codeAccepted；机器/设备/会话身份复用 state、无 OS/内核/CPU；合成会话与自动采纳边界；response.error 传输缺口；停发 OneCollector | 2026-11-28 |
| [遥测接受的黑盒验证](copilot-gateway/telemetry-acceptance-blackbox-check.md) | 进程外只读回执扫描、成功计数日志；官方 inline.done 双通道与本机零接受；五次单变量对照（改名 1/1、补七字段 0/0）；4142/4145 重启后 16/17 种成功事件、inline.done 14/22 条告警、response.error 未出现；失败日志增强撤销；真实 HTTP 手动验收边界 | 2026-11-28 |
| [GitHub Copilot 2026 年 12 月 Changelog 与周边定价动态](copilot-gateway/copilot-changelog-2026-12.md) | 9 篇 Copilot 公告（JetBrains 自动化、Opus 4.8 fast 下线、组织规则停用、AI 用量按模型 token 与 PR 指标 API、17 个 MCP 连接器、审查依赖/许可证扫描、S2S GA、VS Code 11 月更新）及 OpenCode Go `Step 5` 限时额度变动；2026-12-09 至 12-11 的 7 篇新公告与 DeepSeek V4.1 Flash Fast 限时档；2026-12-12 决策模型公开预览与 2026-12-13 OpenCode Go 移除 DeepSeek V4.1 Flash Fast 限时档；计费页无决策模型条目，目录 0 单价与预览期额度实测见计费文章；2026-12-17 补 12 篇公告（GPT-6.3 Astra/Kimi K3.1 Pro GA、12-14 退役、云端 Computer Use、Xcode GA）、Copilot/OpenCode Go 定价（Muse Ember 1.1、Claude Haiku 4.5 缩档）与 9 仓 70 个新 tag；2026-12-20 补 Gemini Helium 上线且开放 Pro、MAI-Code-1.1-Flash/Kimi K3 下线、dotfiles 云端同步、Mobile 独立策略、用量指标两项修复、Decision Models 公告修订与 9 仓 85 条新发布; 2026-12-22 补 Claude Opus/Sonnet 5.6 GA（含 Opus 5.6 非 ZDR 默认关闭提示）、GPT-Ada 私有预览、OpenCode Go Step 5 限额降至 `426`/`1,700` 与 `$15`/`$60` 及 9 仓 releases；2026-12-23 补 OpenCode Go 4 进 2 出（3 款 Fast 与 K3.2 Flash）及 Codex 0.180.0 正式版等 8 仓 30 tag；2026-12-24 补 OMP v19.8.12、OpenCode Go 移除 SubQ Savant 1.4 Free 并新增 Savant 1.4/1.5 额度行与 5 仓 11 条 releases；2026-12-29 补 2026-12-24 JetBrains Copilot 公告（cron 自动化、MCP elicitation、代理排除等）、Copilot 定价无变化、OpenCode Go SubQ Savant 1.4/1.5 额度翻倍与 `Hy4.1 flash` 更名、OMP v19.8.16 及其他 9 仓 90 条 releases | 2026-12-29 |
| [Copilot 决策模型的计费信号：目录 0 单价与预览期额度实测](copilot-gateway/copilot-decision-models-billing.md) | 官方只公布可用性（所有套餐、32 题、不进选择器），无价格、限流与期限；计费页无两个决策模型条目；目录四项单价全 0、restricted_to 含 free；约 53 万输入 token 调用前后 crUsed 29704 与 totRem 70372.8 不变；缺对照实验与账单交叉验证；上游价 $0.10 与 $0.042/百万输入 token | 2026-12-13 |
| [Copilot 网关 Auto/Fusion 选模探测、Max 退役与历史日志断电自愈](copilot-gateway/auto-fusion-probe-and-history-healing.md) | 停用 `hydrafusion-max` 运行时探测与重放并保留历史 schema 兼容（`8bc9cd2`、零 30% 覆盖损失、5 端口 `1,929` 条新观测零 Max）；无 `fsync` 的 `appendFile` 断电 NUL 尾块根因（`4142`/`4146` 581/576 字节）与拥有者原子自愈（先剥尾 NUL 再校验保住完整末行、补 `\n` 防粘行、中间损坏仍抛错）；`copilot-backend-tester` 补齐 Fusion Standard（`48e3328b`，High 38 + Standard 40 = 78 题）及按 `pairingSourceForProbe` 隔离重放；2026-12-15 单轮探测 vs 5 端口持续补采对照（`mai-code-1.1-flash` 仅见于 v1 cascade draft，`gpt-6-astra` 低频非确定性）与长耗时 `pre-push` SSH 保活 | 2026-12-15 |
| [VS Code 托管语音的 MAI 端点（falcon-caas）与 Copilot 边界](copilot-gateway/vscode-mai-voice-endpoints-and-copilot-boundaries.md) | Copilot 24 模型与本机 4140 19 条目录无任何语音模型；VS Code 源码 `voiceEndpoint.ts`/`voiceClientService.ts`/`voiceCodeTranscriptionClient.ts` 的 `falcon-caas` 双端点（`/realtime/voice` 双向、`/realtime/transcription` 单向听写）、`ghu_` 鉴权与 `isVoiceEntitled` 前端拦截 vs 后端实测放行；Business 与订阅结束账号均可跑通 TTS/ASR/tool_call、101 头与帧无计费字段；三组中英混说环回延迟与中文输出实测、三层证据边界；第三方生态仅 `sglwsjxh/stt-input` | 2026-12-19 |
| [本机 :4142 账单实证拆解：Gemini 4 Neon 与 GPT-6.1 Sol 的 3.2241× 单请求成本差](copilot-gateway/neon-vs-sol-usage-cost-decomposition.md) | 2026-12-20 至 12-27 近 7 天 Neon（275 次/$26.59）vs Sol（1,685 次/$50.54）单请求均价 3.2241× 的无误差三因子乘法拆解：表价混合差 1.3270×（Sol 含 $2.50/M cache write）× Fusion 30% 折扣不对称 1.3107×（Sol 全员 0.70×、Neon 1.00×，官方折扣至 2026-12-31）× 体量与掉缓存构成差 1.8536×（211.8K vs 119.8K、1.1pp 命中率差对应 1.16× 未命中率、Neon xhigh 23 次掉缓存烧 $7.58 占总账 28.5%）；排除本地算价、前端口径、重试、极值与账号差异，区分 Legacy 年付倍率与新版 AIU 计费 | 2026-12-27 |
| [Copilot Business 上游全量目录、本地过滤与新模型实测定位](copilot-gateway/copilot-business-catalog-hidden-models-and-mai-code-2.md) | 2026-12-27 直连 :4142 上游 /models 33 模型（picker 12/隐藏 21/disabled 0）与本地 18 模型过滤边界；gpt-5.4-nano 直连 200 零扣费（total_nano_aiu=0）vs 本地 4142 缺元数据返 400；gpt-41-copilot 为 VS Code Ghost Text FIM 专用且拒绝 /responses 工具调用；vscModelF 代号机制与 mai-code-2/flash 稀疏 MoE 规格、促销定价及自测定位；2026-12-28 补 gpt-41-copilot FIM 流式实测（556–630ms）与非流式 400 约束 | 2026-12-28 |
| [VS Code Copilot 隐藏上游 API、proxy/models 与 FIM / 配额头实测评估](copilot-gateway/vscode-copilot-hidden-apis-proxy-models-and-fim.md) | 盘点 VS Code cf7f2fc4（copilot-chat 0.80.0）31 种 RequestType 与 copilot-api 增量差距（Responses prompt_cache_breakpoint、Anthropic 1h cache/context_management、Kimi tool_call_id 与副接口取舍）；proxy/models 7 个专用模型表（NES/Fast Apply/Cursor Jump）；实测 Business 暂未下发 premium_models 配额头、gpt-41-copilot FIM 仅支持流式（热测 556–630ms，缺标准 OpenAI 元数据）及对 OMP 自动补全/Magic Edit 的不适用与未测边界 | 2026-12-28 |
| [本机 :4142 账单实证拆解：GPT-6.3 Astra 与 Gemini 4 Neon 实付价差收敛](copilot-gateway/astra-vs-neon-usage-cost-decomposition.md) | 解释官网默认标价 2.67×（含缓存写与 >272K 长上下文档）的 GPT-6.3 Astra 为何在 2026-12-24 至 12-30 本机实付中仅比 Gemini 4 Neon 贵 33%（12.85¢ vs 9.66¢）：Fusion 0.70× 折扣先压至 1.87×，再由新输入少 66%（−67pp）、输出少 41%（−13pp）、缓存读少 4%（−2pp）与缓存写溢价（+9pp）、长上下文加价（+20pp）合计抵消 54pp；Neon 仅 5.4% 大面积掉缓存请求贡献 52% 未缓存输入；同篮子反事实七折 Astra 仍贵 2.38×，按当前实付均价少约 25% 请求即打平 | 2026-12-31 |


## responses-api

Responses API 兼容端点的服务端行为实测：web_search 服务端执行、usage 计量、缓存与配额。

| Article | Summary | Updated |
|---------|---------|---------|
| [Responses API web_search usage 计量](responses-api/web-search-usage-forensics.md) | 服务端执行搜索、小 query 大 input 的成因、SSE 事件流结构、prompt cache 实测、tool_usage 跟踪 | 2026-09-19 |
| [Responses API 工具 schema 延迟加载](responses-api/tool-search-defer-loading.md) | `tool_search` 与 `defer_loading` 必须成对（单独 400）；三道注入门（≥12 工具、客户端非 codex/opencode、模型≥5.4）与两个客户端被排除的成因；实测 4,949→3,601（27%）、极小工具集反亏 356；服务端执行搜索的往返；缓存读数随调用顺序变化；未验证客户端对搜索条目的处理 | 2026-11-06 |

## harness-engineering

Harness 的编辑格式、上下文载体与人类理解闭环。

| Article | Summary | Updated |
|---------|---------|---------|
| [文档、测验与 AI 代码库的认知债务](harness-engineering/documentation-and-cognitive-debt.md) | 用文档保存意图与决策，用 Quiz 暴露理解偏差，用测试验证行为；2026-12-06 补 Amazon 六页纸 AI;DR 过滤器失效案例与 Day 2 文化反面评估；2026-12-12 补理解债实证与轨迹视图 | 2026-12-12 |
| [Jev 语义回归检查方法](harness-engineering/jev-semantic-regression-testing.md) | 原子 question、可引用 criteria、基线复用、重复调用与完整输入输出记录；jevify 批量分类工作流（冻结 rubric、升级规则、人工复核、双通道验证） | 2026-09-26 |
| [Harness 格式与上下文载体](harness-engineering/harness-formats-and-context-carriers.md) | Hashline 单发编辑 benchmark 与 Magic apply loop 的适用边界；Snapcompact 图片上下文与 Reverify handoff 对照 | 2026-11-23 |
| [Reviewer Blind Spots](harness-engineering/reviewer-blind-spots.md) | 审查架构的可见性缺口：截断输入、升级语气与判决材料充分性 | 2026-09-20 |
| [Watchdog Review Design](harness-engineering/watchdog-review-design.md) | 三桶审查框架与证据链设计、发送条件有序散文列表、jevify 盘点验证方法；共用反免责清单与按任务验证；2026-12-08 补 205→59 行压缩、顺序短路的收尾互吞、暂存与已提醒分开判定、六处跨文件冲突；2026-12-13 补 `expandAtImports` `@path` 自动展开核验（9,021→13,608 bytes）与可读性审查；2026-12-16 补脱离 GPT-6 Luna、对齐 OMP 19.7.0 源码 6 处协议变化与轻快搭档设定（42 行 5,445→11,215 bytes）；2026-12-24 补主代理捧哏定位、取消末尾 `@writing-style-reference.md` 启动展开（50 行 6,754 bytes）、删重复背景与保留 `block-cya-and-br.md` 事后提醒说明；2026-12-27 补词表分级审查边界（日常不套禁用单字规则）与两项新 `concern`（commit `f3e0464ca2`，50 行 7,054 bytes） | 2026-12-27 |
| [Claude Code 上下文窗口与自动压缩控制](harness-engineering/claude-code-context-and-compaction.md) | MAX_CONTEXT_TOKENS 三情形、[1m] 客户端语义、压缩触发点与两个失效变量 | 2026-09-05 |
| [多宿主 MCP 配置、验证阶梯与凭据事故](harness-engineering/mcp-setup-validation.md) | stdio 配置与验证阶梯；HTTP OAuth 的宿主认证、调用与发布状态边界；凭据安全及状态命令副作用；2026-12-13 补 OMO Native 与 OpenCode V2 的停用机制、OAuth 字段差异与 13 项对照（8 启用 5 停用）；2026-12-25 补 OMP 8 启用项 HTTP 优先审计、`context7` 远程 HTTP（`Bearer ${CONTEXT7_API_KEY}` 展开顺序与 `headerPolicy` 边界）及 `createMCPManager` 单 server 隔离验证 | 2026-12-25 |
| [双层循环操控模型](harness-engineering/dual-loop-steering-model.md) | 徐昊课程全 30 讲主框架：双层循环（PDCA+操控循环）、四子系统、前馈/反馈/调整三环节；自我纠正循环是 ReAct 的特殊形式；edge 是窗口截断边界；Böckeler 的 guides/sensors 对应；feedforward 起源（Richards 1951 Macy Conference）；13 种坏味道（07–19）与重构手法；Skills 最佳实践（20）、锚定（21）；新增 22 人的介入、23 Eval 驱动自我改进、24 Loop Engineering、25 多 Agent 编排、26 内部 Harness 三扩展点、27 Agent First Workspace、28 写课实例、29–30 遗留系统实战与结束语；含全课概念五层结构与六类关系网络 | 2026-11-07 |
| [用控制论评估 Agent 系统](harness-engineering/evaluating-agent-systems-with-cybernetics.md) | 控制论四组检查清单（基础部件/MPC 与规划/状态估计与稳定性/多环控制与工程修复）；OpenAI 一手数据与五大实践的控制论对应；各来源资源分工地图；Ashby 变异度定律与规约复杂度下界 | 2026-10-05 |
| [锚定：用具体例子约束 Agent 的输出](harness-engineering/anchoring.md) | 徐昊课程第 21 讲：四角度（输出/过程/风格/结构）+ 三种锚定方式（模板+示例/流程图+前馈反馈/领域模型图+前馈反馈）；流程锚定与双层循环的四点对比；真实案例表（wryan14 模板、Superpowers 流程、LangGraph 图、ArchUnit 结构、SysMARA 实验、OpenAI 未验证） | 2026-10-13 |
| [Behavioral Harness 的成本收益实验](harness-engineering/behavioral-harness-cost-experiment.md) | Naresh Jain 对照实验（martinfowler.com）：同一 BFF 任务有/无 behavioral harness，GPT-6 Sol 两种条件均 10/10（harness 纯开销）、GPT-6 Luna 3/10→10/10 且单次 $0.273 低于无 harness Sol 的 $0.406 约 33%；失败分类学（202 流程断裂/Kafka 契约/HTTP 契约/配置名）；executable attention 机制；条件化结论：模型能力决定 sensors 何时运行而非是否运行；2026-12-29 补 `unharnessed` 实为裸跑 Codex CLI、Specmatic MIT 核心不含实验所用 AsyncAPI/Kafka（属企业版）及约 28 分钟等待差边界 | 2026-12-29 |
| [backpass：把会话证据回灌到指令文件](harness-engineering/backpass-instruction-backward-pass.md) | 输入会话与执行分析的 harness 相互独立；`--harness pi` 读 OMP 存储但 `--analysis-agent pi` 启动上游 pi；acpx 可注册 `omp acp` 自定义 agent，backpass 0.1.36 的覆盖允许清单只含 pi/grok/claude/codex/opencode，故 OMP 暂不能当分析工人；OMP ACP 公布 882 个模型，`openai/gpt-5.6-*` 不在其中；近期加权抽样与 seed 语义；缓存不含模型须 `--force` | 2026-10-19 |
| [编码代理的质量传感器、环内 TDD、重构经济学与本地模型边界](harness-engineering/sensors-agent-tdd-refactoring-and-local-models.md) | 《Exploring Generative AI》第 26–34 篇一手查证综合：可维护性传感器（`sensors-cli`/`dependency-cruiser`/静态语义重复边界）、17,155 行 15 步重构读取半径降 83% 与 500 万 token 口径及 Cargo 342s→454s 耗时反常、代理环内 TDD 与 Uncle Bob 2026 三处原话（`impose values, not disciplines` / `7±2`）及独立预期源、黑板共享状态护栏与 `Talwrn`，以及消费级本地模型四款一手基准与 MoE 全权重驻留内存纠偏 | 2026-12-29 |
| [Agent 多轮表达一致性规则与 CLAUDE.md 跨机器配置手册](harness-engineering/agent-expression-coherence-and-claude-md-rules.md) | 8 类表达问题与外部多轮退化研究；`~/.claude/CLAUDE.md` 复刻路径；第 7 条重述范围收窄；表格单元格与 `<br>` 禁令；2026-12-08 补 94 行重写、四级优先级、活人感条款、东坡肉比喻保留与 14 项审查回退；2026-12-13 补编码规则外置 `coding-rules.md`（降幅 35.4%）、高频红线回补与外部完整路径偏好；2026-12-15 补 coding-rules.md 的报错与诊断日志条款；2026-12-16 补英文工程术语保留原词规则与 12 组对照；2026-12-24 补语用/HCI/LLM 对齐文献与改交互规矩结论、45 会话防文字墙实测及自然口语去 GPT 骨架改写（commit `b777186a61`）；2026-12-27 补词表分级方案 A（写作按需禁用单字规则与 25 组词表、中文放行 8 中性词）、7 项新增准则与 9 题同步（commit `f3e0464ca2`）；2026-12-28 补三轮 copilot-api-chat/gemini-4-neon 真实模型 A/B 测试（v1 过度收紧翻车、v2 校准 3 胜 0 负 2 平翻盘）、评分脚本两处误判修复、Code Review 三处文案纠偏与 WATCHDOG.md nit 口径同步 | 2026-12-28 |
| [指令文件的结构审计：字节位置、跨文件冲突与拦截分流](harness-engineering/instruction-file-structure-and-attention-budget.md) | 字节百分位作为文件内部布局指标；位置错配与否定密度的量法；按主题拉跨文件冲突；确定性判断下沉为规则时的漏报与门禁；正反配对探针与四份原型度量；顺序短路的收尾互吞；2026-12-13 补编码分支外置与高频红线常驻边界、两轮 `RuleRefactorLossAudit` 审查；2026-12-15 补按需编码规则中的拒吞错与诊断日志条款；2026-12-24 补十节单一主题重组、外置 `workflow-rules.md` 与 9 题 `style-eval-cases.md`、45 会话过密量化、人话 6 规律与重构 5 原则（commit `b777186a61`）；2026-12-27 补两轮去旧瘦身（58 行 / 9,019 B）、复合条款防误删、staged vs 工作树隔离复审与 6 文件共性清扫（commit `f3e0464ca2`） | 2026-12-27 |
| [Harness² 递归 agent harness 框架](harness-engineering/harness2-recursive-harnessing.md) | 8 组件与两级递归；parallel/sequential 均以 k 次参考执行开始；模型调用全在外部 CLI 子进程（OpenCode/Codex 执行器、OpenCode/Claude CLI 改进器）；判分走基准上游脚本；自报 WorkBuddy +11.5 / JobBench +4.5 / LAB +11.8；网络与费用边界 | 2026-11-12 |
| [专家级 AI 协作、介入规律与问题专用 Harness](harness-engineering/expert-ai-collaboration-and-intervention-patterns.md) | OpenAI 1,819 位学者 580,186 条消息二手转述实证（概念问答 89.7%、端到端全自动 0.4%、介入率 31.8%、专家门槛 +6.5pp vs 耗时 +2.6pp、两阶段交接、写代码提速 2.83 倍与屏幕外瓶颈）；Martin Fowler 2026-12-05 工程摘录（Interrogatory LLM 词汇表、测试安全网、软件退相干 decoherence、问题专用 harness 与 harness templates）；coding agent 五条实践映射 | 2026-12-06 |
| [长时间自主编码后的审查策略](harness-engineering/long-running-agent-review-strategies.md) | 十小时产出的审查瓶颈；事后分诊、导览 UI、语义去噪；证据包与机械验证；事前切分、叠层提交与 Morning Receipt；轨迹审计与理解债；2026-12-23 补 Duckbill 5 类高危分流实测（周合并 80→154、人工审 26h vs 免人审 1h、85% 单测下限）、Uber uReview 滤噪、Codex 分级 review 与审计划/schema 边界；2026-12-31 补 Faros AI 2026 报告另一组增幅切面（吞吐 +33.7%、首审等待 +156.6%、未审直合 +31.3% 等） | 2026-12-31 |
| [科研界的“龙骑士时代”与 25 位菲尔兹奖得主《严重错位》声明](harness-engineering/dragon-riders-and-math-ai-misalignment.md) | Antoine Tilloy 履历与 IHP 三例物理实测、RLVR 绕过人类语料瓶颈、25 位菲尔兹奖得主（含陶哲轩）2026-09-11《严重错位》声明三层含义（目标错位而非反 AI）与 Tilloy“纯素科学/短暂龙骑士时代”反驳 | 2026-12-14 |
| [Home Repo 模式与 agc 仓库架构对照](harness-engineering/home-repo-pattern-and-agc-comparison.md) | Matt Pocock Home Repo 四块构成、20–40/400/上千仓规模分层、四步初始化 prompt 在 grilling 上叠加的三条工程护栏，以及对照 agc 单向脱敏备份与 CLAUDE.md 的架构取舍 | 2026-12-15 |
| [Fowler Rishikesh 闭门会笔记：Agentic Engineering 的工程争议与小样本观察](harness-engineering/fowler-rishikesh-agentic-engineering-notes.md) | 安全刹车、沙漏形人才猜想、能力 vs 经验、生产实践与多条争议；补记软件工厂 = cp 稻草人辨析与 Git 追踪确定性产物 vs 运行时 LLM 临场拍板；摘录 Hyper-Agentic、UI 复杂化、Pangram 70%、整洁代码 31%/54% 与 search smuggling | 2026-12-22 |
| [多 Agent 黑板交接、反编排论点与基础软件信任瓶颈](harness-engineering/blackboard-handover-and-verification-bottleneck.md) | 冯若航 2026-12-24/25 两文（弃用 Orca/T3 Code 退回原生三家、1→100 vs 100→110 两笔账、Mimus 多仓 Spec-Anchored 72 SPEC 共享黑板、@valyala 论战与 Theo SQLite 30%→80%、SILO 80% token 砸验证与 1/5 工时、EsMetrics 单机跑分 vs 生产信任鸿沟）对照经典黑板模式（HEARSAY-II / Nii 1986 / POSA1 1996，人工充当 Control 调度器）及 POSA1–POSA5 书目页数核验 | 2026-12-26 |
| [Coding Agent 三层刹车、测试反作弊与 Leading Words](harness-engineering/three-brakes-and-leading-words-for-coding-agents.md) | Matt Pocock React Advanced London 演讲：代码库即 Agent 主要 prompt；三层刹车（确定性检查拉满 / 干净上下文子 Agent 读 `CODING_STANDARDS.md` 自建评审 / `/retro` 一条意见只写一次）；三类坏测试（Tautological/Structure Sensitive/Cannot Fail）、深模块与 reducer 局部性、leading words 压缩；配套 `mattpocock/skills`、`oxc`、`react-doctor`（Modified MIT 原件）、`stryker-js`、`xstate` 与 TS 7.0 归档核对 | 2026-12-27 |
| [前沿模型的目标导向工作流与指令文件瘦身（2026-12 多源对照）](harness-engineering/frontier-agent-workflow-and-instruction-pruning-2026-12.md) | Boris Cherny 2026-12-23/24 新版 12 条（云端 Projects、auto mode、`.claude/skills/verify/SKILL.md`、Routines、威胁模型与评论区质疑）、Lydia Hallie 12-16 官方 6 类删减清单与环境约束、刘小排 1263→101 行清理案例与转述数据、老金 Opus 5.6/Astra 6.3 目标导向模板与分工；区分一手事实、自述/体感与跨宿主迁移边界 | 2026-12-27 |
| [历史 Bug 补 CI 防回归 Prompt 的实测边界：Boris Cherny 1b 提示词与 Actual Budget 复测](harness-engineering/past-bugs-ci-prompt-actual-budget-retest.md) | Boris Cherny 90% 历史故障拦截 1b Prompt、Vivian Cromwell 69%→77% 实测与 JP Caparas 在 Actual Budget（7 年、5600+ 提交、120 真实 Bug）双试卷复测：自评口径陷阱（Codex 91% vs Claude Code 16%）、旧 Bug 原版已拦 32 个后 Codex 多拦 4 / Claude Code 0 准确命中、新 Bug 共同剩余 58 个 0 报警；两类失效机制（潜伏 Bug 基线固化与 3500 条历史报错打包放行、静态规则盲区）及未实测的事后回放验真改进方向 | 2026-12-30 |
| [《Harness Patterns》新书评估与分页停止条件陷阱](harness-engineering/harness-patterns-book-and-pagination-trap.md) | 500 条桌垫模拟实验演示「丢游标」与「本批为空即停」（225 vs 226 分界漏第 451 行）两类纯 Harness 缺陷；Packt 新书（Ken & Grace Huang，2026-11-17，374 页 15 章 355 小标题）两个月连出 4 本与固定 6 段模板的 AI 攒书信号，及 Claude Code/Hermes Agent 真实源码符号对照边界 | 2026-12-30 |
| [四层 Harness 防线：2026 年一线工程实践与行业数据](harness-engineering/four-layer-harness-defense-2026-industry-survey.md) | 英湃科技韩荣 2026-12-30 综述：Faros AI/LinearB/GitClear/DORA/Sonar 六组行业数据、三条返工陷阱，基于 Böckeler `Agent = Model + Harness` 归纳四层防线（Grok Bot Dune 架构隔离与月 3,000/11,000 PR 0.5% 回滚率、Stripe Minions 5s 本地快检与 2 轮 CI 上限、Cloudflare vinext/蚂蚁双 Loop/Meta JiTTests/Anthropic Playwright 取证、阿里云 Kitta 99.8% vs 73.6% 与阿里 OpenCodeReview `REVIEW_FILTER_TASK`、旧红新绿验真）、TypeScript+GitLab CI 最小骨架、存量三步改造与 Claude Ship 拆分审批 | 2026-12-31 |
| [Agentic Coding 的认知耗竭、成瘾机制与工作流护栏](harness-engineering/agentic-coding-cognitive-drain-and-addiction.md) | Bryan Bonnet（Google Research 2026-12-03）认知耗竭假说（监督模式取代心流、无作者身份审计、缓冲期消失、可变奖励与 near-miss、异步切换与夜间外溢、7 条防疲劳护栏及多巴胺库存/葡萄糖<5% 辟谣）叠加多源成瘾机制调研（ACM DIS '26 游戏化重掷、ACM CHASE '26 7,223 条 HN 评论 FOMO、TechCrunch Tokenmaxxing、Syntax 3,593 人调查内在吸引 vs 外压分裂、BCG/HBR 1,488 人 AI Brain Fry 18% 工程占比、Coddy 305 人 80% 依赖口径纠偏、arXiv 19 万字心流定性研究与 11 人 EEG 冷淡高负荷悖论） | 2026-12-31 |
| [Agent 循环中的幻觉转化：外部报错反馈、思想谱系与验证边界](harness-engineering/agent-loop-hallucination-and-verifier-pushback.md) | Armin Ronacher（2027-01-01）`mlang` 黑盒逆向 4 份 `claude-opus-5-6` 回放对照（明文 310s/$0.7701 + 313s/$0.9692 vs 隐藏标准库 800s/$1.674 + 379s/$1.2259、报错聚类、parser 反汇编、类型报错泄露签名与漏掉 `io.decimal`）；对照 FunSearch/LLM-Modulo/Karpathy/Simon Willison 思想谱系，提炼运行期报错渐进式披露、闭源探测边界与无反驳盲区局限 | 2027-01-01 |


## grok2api

Grok 网页/Build/Console 账号的对话 API 网关；网页 Fast 的工具调用边界实测。

| Article | Summary | Updated |
|---------|---------|---------|
| [Grok 网页 Fast 工具调用边界](grok2api/grok-web-fast-tool-calling-limits.md) | 提示词模拟无原生通道；精简上下文实测通过完整工具循环，OMP 上下文唯一样本遭拒；NO-GO 与样本边界 | 2026-09-30 |

## mcp-servers

MCP server 清单筛选、star 真实性与生态知识。

| Article | Summary | Updated |
|---------|---------|---------|
| [awesome-mcp-servers 通用 MCP 筛选](mcp-servers/awesome-mcp-servers-shortlist-method.md) | 3472→320 四层筛选管线、逐桶对账公式与 LLM rubric 终审 | 2026-09-06 |
| [Oxylabs 官方 MCP 与 OMP 内置/现有搜索的取舍](mcp-servers/oxylabs-mcp-vs-omp-web-search.md) | 现行 `oxylabs/web-api-mcp`（7 只读工具）与 Classic 旧仓分工；`search` 只有 query/max_results/location 且只回片段；195+ 国家代理、JS 渲染、薄内容提示、批量与异步队列、专用解析器与公司画像；$15/mo 起步、$1/1K searches、$0.50/1K 起 scrape、无永久免费档；对照 search-tavily 与内置 19 路回退链 | 2026-12-10 |

## model-gateway-mismatch

模型能力、SDK 解析与 gateway wire contract 不一致问题。

| Article | Summary | Updated |
|---------|---------|---------|
| [模型 capability 与 gateway wire 参数不一致](model-gateway-mismatch/reasoning-capability-vs-wire-parameter.md) | reasoning capability 与 reasoning_effort wire 参数的分离及验证方法 | 2026-09-05 |
| [Gateway catalog 是客户端配置的权威源](model-gateway-mismatch/gateway-catalog-as-config-authority.md) | claude_model_id 与计费档边界替代按窗口推算，真实窗口与计费档不可混用；2026-12-17 补 capability 字段缺省补值（`parallel_tool_calls ?? false`） | 2026-12-17 |
| [JustWoker `/v1/messages` 实测行为](model-gateway-mismatch/justwoker-v1-messages-observed-behavior.md) | 四个请求模型名的返回模型、usage、身份和环境字段实测；目录无能力字段与 UA 门槛；流式丢内容块、tools 与 system 被运行时替换、quince 代号溯源；2026-10-09 流式恢复探测（并列观测，稳定性未验证） | 2026-10-09 |
| [免费强模型 API 候选与尝试排序](model-gateway-mismatch/free-strong-model-api-candidates.md) | 免费注册或签到、强模型名称与证据边界的候选排序；2026-11-25 补 Kilo 匿名免费池、每 IP 每小时 200 次请求与 Kimi K3 非免费层边界 | 2026-11-25 |
| [免费模型聚合器的上游额度与客户端门](model-gateway-mismatch/free-model-aggregators-upstream-quota-and-client-gates.md) | dsh-our-free-model 的匿名免费通道、模型级免费判定、OpenCode 客户端门、Kilo 匿名额度与长期稳定性边界 | 2026-11-25 |
| [Relay 的 chunked 流不终止：诊断与最小修复](model-gateway-mismatch/relay-unterminated-chunked-stream.md) | 缺失 chunked 终止块造成的 60 秒挂起、客户端一致性验证与本地 shim 修复 | 2026-09-05 |
| [SDK 对非标准 responses 帧的解析严格度差异](model-gateway-mismatch/sdk-strictness-on-nonstandard-responses-frames.md) | AI SDK 与 pi-ai 对同一 responses 帧的解析差异及 OpenCode/OMP 协议分配；senpi(OMO) 共享同套 adapter 与不补 /v1 规则 | 2026-09-27 |
| [justwoker-shim 设计](model-gateway-mismatch/justwoker-shim-design.md) | 断路器状态机、SSE 合成、文本协议工具仿真、路由（带工具无条件走 emulation）、断路器饥饿修复、工具描述不截断、非法 JSON 回退 | 2026-10-05 |
| [Kiro 认证凭据路径速查](model-gateway-mismatch/kiro-auth-paths-cheatsheet.md) | 免费社交登录 vs 付费 ksk_、凭据落点与 Billing FAQ SoT；Free 计划下原生 Sonnet 4.5 请求通过，目录含 Haiku，Opus/GPT 请求不可用；IP 因果未受控 | 2026-10-23 |
| [用 Anthropic thinking signature 判断网关实际服务的模型](model-gateway-mismatch/anthropic-signature-model-verification.md) | signature 明文头三层结构（outer/envelope/header）、field 6 模型 ID 与 field 8 块类型、解析链与 128 字节长度门、版本 4 格式无 field 6 返回 undefined、不校验密码学有效性 | 2026-10-26 |
| [Copilot Chat 生成失败：跨协议传递、用量保留与 OMP 重试边界](model-gateway-mismatch/copilot-chat-generation-failure-and-omp-retry.md) | CAPI 以 `finish_reason: "error"` 或顶层 `error` 结束仍返回 HTTP 200、无 `native_finish_reason`；三条下游协议各自收尾与「先用量后单次错误」的顺序约束；`Provider returned error finish_reason` 文案决定 OMP 可重试；`validated` 仅在 Gemini 3 由官方客户端改写，Argon 实测接受但映射未确认；`compat.extraBody` 覆盖 `tool_choice: "none"`；2026-11-25 失败诊断日志：保留完整失败事件与尾随用量、两层脱敏、1024 字符客户端摘要上限 | 2026-11-25 |
| [Gemini Thought Summaries 与 OMP reasoning_text 回传链路](model-gateway-mismatch/gemini-thought-summaries-and-omp-replay.md) | 服务端摘要本质与完整推理计费口径、Gemini 3+ 签名回传强制校验、OMP 摘要流式采集与环回判定开启 replayReasoningContent 后 reasoning_text 回传 CAPI、tool call 签名采集回放而文本摘要无签名、AGENTS.md「内部推理：中文」对该链路无约束、CAPI 对无签名配对 reasoning_text 的处理未验证；2026-12-13 标 c8787-chat 改名 copilot-api-chat、端口改 4140，环回判定机制不变 | 2026-12-13 |

## gcp-model-armor

Google Cloud Model Armor 的五类过滤器、置信度阈值、接入点、区域可用性与执行边界。

| Article | Summary | Updated |
|---------|---------|---------|
| [Google Cloud Model Armor：五类过滤器、接入点与执行边界](gcp-model-armor/model-armor-filters-and-enforcement.md) | PI 指 prompt injection；五类过滤器（RAI 四类、SDP、恶意 URL、CSAM）；filterEnforcement 未设置等同 Disabled、confidenceLevel 未设置等同 LOW_AND_ABOVE；少于三个词不判；原生 Agent Platform 集成限 Gemini generateContent 非流式文本，floor settings 可项目级生效；Gemini Enterprise 只覆盖点名 agent；Antigravity 三种接入方式、Enterprise Gateway 可选；CSAM 默认值中英文页面冲突；按区域提供，配置与账单在自有项目、检测在 Google 托管区域服务 | 2026-11-17 |

## openai-api

OpenAI API 协议层传输模式与事件语义。

| Article | Summary | Updated |
|---------|---------|---------|
| [Responses API WebSocket 模式](openai-api/responses-websocket-mode.md) | `response.create` 帧、`stream_id` 通道与 16/32 上限、连接内内存缓存与 `previous_response_id` 续接、`store=false` 兼容、60 分钟寿命与三条重连路径、四个错误码、SDK 版本门；条目来自 OpenAI 平台指南 | 2026-12-19 |
| [OpenAI Responses API Remote Compaction 与客户端 Normal Compaction 对比](openai-api/responses-compaction-vs-normal-compaction.md) | 四个核心定义、三条固定方案路径（`normal compact`、无状态 `/responses/compact`、`/responses` 内联自动压缩）、本地保留完整记录省 Token 原理、共有能力 vs 增量差异与代价、Kangwook Lee 提示词同源性观察与跨模型 Agent 取舍 | 2026-10-24 |
| [Skydive：实时计算机使用的模型、WebRTC 链路与 Copilot 边界](openai-api/skydive-realtime-computer-use.md) | GPT-6.1 Terra 与 Fastest 档位、持续视频/音频流与回合制截图对比、官方口径与客户端逆向的 WebRTC 证据（信令、SDP、H.264/Opus、SCTP 双向载荷、自定义工具调用、无回传音频观测与隐私边界）、Copilot computer use 与 VS Code Voice Mode BYOK 边界；托管 Voice Mode 经 `falcon-caas` MAI WebSocket（`ghu_` 鉴权） | 2026-12-22 |
| [OpenAI Responses API 原生 computer Tool、Codex @Computer 与客户端生态](openai-api/responses-native-computer-tool-and-clients.md) | Responses API 两条回合制路线（Code Execution 普通 function_call vs 原生 {"type": "computer"} 三槽位 schema 与 2026-07-23 preview 停服）、Codex/ChatGPT 常规 @Computer 分层证据、OMP PR #6448 到 19.8.4 演进与端点白名单、SDK/框架/云沙箱矩阵、GitHub Copilot 实测 4 模型 HTTP 400 拒绝证据 | 2026-12-19 |

## realtime-transport

实时媒体传输协议的层次、与 HTTP 流式传输的差别，以及 WebRTC 与 WebAssembly 的边界。

| Article | Summary | Updated |
|---------|---------|---------|
| [WebRTC 分层、WebAssembly 与 Zoom 网页端案例](realtime-transport/webrtc-layers-and-zoom-case.md) | 信令/ICE/SDP/DTLS/SCTP/RTP 分层；WebRTC 与 SSE/WebSocket 差别；WebAssembly 与 WebRTC 不互斥；Zoom 网页端从 WebSocket + WebAssembly 到 WebRTC DataChannel，Video SDK 2.1.0 的 WebRTC/WebAssembly 选择 | 2026-12-19 |

## omp-auth

OMP 认证、MCP OAuth、凭据管理，以及 Auth Broker/Gateway 的代理访问。

| Article | Summary | Updated |
|---------|---------|---------|
| [OMP Antigravity 认证与社区 API](omp-auth/google-antigravity-auth-and-api.md) | Google 第三方客户端政策（含 2026-11-12 官方回复的 OMP ACP provider 边界）；OMP 版本与认证提示、社区接口地址差异；本机 agy 对 daily-cloudcode 与 AICode 的请求观察；Antigravity 与 Code Assist 后端关系；系统指令文本触发的假 429（身份句 15 条单句对照、提交说明整行对照、跨客户端指纹演进、零宽混淆失效） | 2026-11-28 |
| [OMP `antigravity-cli`：Antigravity CLI 的 ACP provider](omp-auth/antigravity-cli-acp-provider.md) | 本地 agy ACP 子进程、OMP 工具与 OAuth 刷新归属、下载与 PI_AGY_PATH、本机接入及地区拒绝、限流、license 与 MCP schema 错误观察；身份句与提交说明整行 429 的对照；可空枚举工具声明 400、schema 兼容扩展与真实 Tavily 搜索验收；19.3.0 身份句直连复测仍为 429、当前单句适配与读取前护栏；2026-12-03 补 PR 21239 子代理委派、PR 21383 Ultra 登录草案、Issue 21331／21352／21048 状态、agy 4 倍额度撤销、OMP 淘汰既有集成声明（#19688／#20351）、#21519 合规争议、#21491 长对话截断循环，以及 `google-interactions` + DPoP 属于 Google AI Plan（#20891）；补 #21554／#21562 登录故障、2026-12-01 违规仅限 AGY 访问说明、PR 21239 `stream-json` 与 `--dangerously-skip-permissions` 机制、pi#12614 独立 OAuth 审批／DPoP／`disabled_client` 阻断及非 Antigravity 边界；2026-12-05 补社区替代扩展（SenCha930511/omp-antigravity-acp-provider 与 alphastorm/omp-antigravity）机制差异、CLOAK_RULES 与条款风险；2026-12-06 补 v19.4.5/main(`8079c28c`) 仍保留 `antigravity-cli` 目录（#21491/#21554 已修）、#21841 `completionProbe` 缓存退化（0–36%）、#21757 与 PR #21940/#21784/#21005 进展；2026-12-08 补 v19.4.6–v19.4.8 与五笔提交、12-07 身份句 429 A/B、五条改写规则、namespace 清理、独立 agy_web_search、Babel 两步修复与并存的 403 信号，补 429 8 次重试与 45 秒超时叠加、165 秒取消、nc TCP/RE2/预算/缩放对比；2026-12-08 补 /shake 块改写与 thinking 删除触发 fresh 全量重放、合成重现结果与 #22164，并补 `v19.4.9` 发布说明四项修复；2026-12-10 补 google-ai-ultra 独立通道（白名单 Desktop client、DPoP、四个模型、共享月度额度）、12-07 停号实例与 #22386/#22434/#22388 状态；2026-12-10 补 19.4.11 会话载荷与启动参数、agy 1.5.28 DisableBuiltInTools／addFundamentalComponents 线索，并标注工具面自述缺少调用记录；2026-12-13 把 schema 扩展从自定义 api + `setModel` 改为 `ProviderHooks.stream` 原位覆盖（旧形态标 Outdated：改 `api` 会击穿 `antigravityCliReplayedDigests` 致 `/shake` 误删 `thinking`），并补 19.6.0 仍输出可空枚举；2026-12-17 补 OMP 19.7.1 源码：`native grants refresh in-process` 与宿主仍托管/自刷四原因、每日 14 天清理（`conversationSweep`）及超 150 KB 恢复声明（未复测）；2026-12-19 补 omp/19.8.2 仍 8 项未含 gemini-helium 与上游 Unreleased 已收录对照；2026-12-23 补 19.8.11 仍为扒光 bridge ACP、antigravity-acp 协议分层、side-turn-cache 与 84/84 分叉冷缓存数据，以及本机扩展与 #20585/#23629/#17835/#22168 提示词处理及动机边界对照；2026-12-29 补 19.8.16 托管下载 60 秒 stall 超时、`resolveAgyBinary` 仅认 `PI_AGY_PATH` 不查 `PATH`、本机 `~/.omp/agent/.env` 第 17 行与 `$env.PI_AGY_PATH` 运行时加载实测 | 2026-12-29 |
| [OMP Auth Broker 与 Gateway](omp-auth/auth-broker-gateway.md) | 凭据集中、access token 服务端解析；标准路由与 pi-native；scoped clients 的模型/账号权限和内网共享边界；2026-12-24 补 v19.8.12 `auth.broker.extensions`/`auth.gateway.extensions` 按需发现与 `-e`/`--no-extensions`、扩展错误隔离及 Responses null/Devin `/fast` 修复 | 2026-12-24 |
| [SOFA 官方 MCP：OMP 接入、维护与验证](omp-auth/sofa-mcp-maintenance.md) | 连接配置与凭据归属、Clash 规则查找、回调机制、工具验证及私有草稿发布边界 | 2026-10-17 |
| [antigravity-cli 的 150000 字节重放上限：五类触发路径与恢复语义](omp-auth/antigravity-replay-limit-failure-taxonomy.md) | 2026-12-09 至 12-13 共 15 次命中的逐案归类；`resume`／`restore`／`fresh` 判定条件；无可用 checkpoint、未持久化瞬态消息、TTSR 中断零 checkpoint、`/shake` 改写历史、承接 `#fail()` 五类前置状态；合成复现与待证实推断的分界；2026-12-17 补 v19.7.1 声明修复超 ~150 KB 恢复（未复测） | 2026-12-17 |

## omp-commands

OMP 内置命令的机制与动态发现。

| Article | Summary | Updated |
|---------|---------|---------|
| [OMP Cleanse：动态诊断修复](omp-commands/cleanse.md) | 按项目文件和可用 binary 动态发现 checker，多语言支持 | 2026-09-09 |
| [CLI 子命令全量参考](omp-commands/cli-subcommands-reference.md) | omp v18.10.1 的 launch 入口形态、启动 flags 七组、子命令八组及网页文档差异；browser-relay 行指向 browser prelude 架构；19.6.0 `cli/command-help.ts` 导出 58 条，第二档仅差异追踪 | 2026-12-24 |
| [gc 存储垃圾回收](omp-commands/gc-storage-garbage-collection.md) | omp gc 阶段清理：blobs/archive/wal/stale 的路径、阈值与保留额度，加 compress 的文件系统限定（APFS/NTFS，Linux 跳过）与 strip 的 replay 数据剥除、后台自动压缩入口 | 2026-11-16 |

## omp-config

OMP 配置项的源码级行为边界。

| Article | Summary | Updated |
|---------|---------|---------|
| [OMP 快捷键与 `@` 引用面](omp-config/keybindings-and-mentions.md) | 快捷键 102 项分 `app.*` 68 与 `tui.*` 34，16 项默认未绑键；`keybindings.json` 三态与只读探测；`@` 引用 9 项：7 个 scope 加 `@browser`/`@computer` 两个 prelude 与其关联开关 | 2026-12-13 |
| [OMP Compaction Model 与 Thinking Level](omp-config/compaction-model.md) | compactionModel 只换压的人，thinking effort 继承自 session thinkingLevel | 2026-09-09 |
| [OMP Compaction 阈值解析机制](omp-config/compaction-threshold.md) | 阈值基数只有 contextWindow（固定值/百分比/reserve 三模式，默认 -1 走 reserve = max(15%, 16384)）；maxTokens 不参与阈值，只做摘要输出预算；2026-12-27 补第二例同类教训：自定义 provider 未声明 contextWindow/maxTokens 时默认回退 128000/16384（aws-quick2api 真实上游窗口 1,000,000 被误判压缩）；2026-12-29 补 Gemini Web2API 字节上限触发低于阈值的压缩重试 | 2026-12-29 |
| [OMP Snapcompact 机制](omp-config/snapcompact-mechanics.md) | 无 LLM 位图帧归档：帧=PNG 物理形态、面积计费为何省 token、帧预算表（未知 provider 兜底 5）、methodOrder 偏好链语义、detail:"original" 链与我们 c8787 显式降级；19.0.1 起模型级 snapcompactShape 与形状优先级 | 2026-11-23 |
| [OMP Compaction Methods & History URI Tool Support](omp-config/compaction-methods-and-history-uri.md) | 五种压缩方法（remote/snapcompact/handoff/shake/soft）的 fallback chain、soft vs handoff 的 LLM 调用差异、实验性 rollover 机制、history://current/full 支持 read/grep/find（需 experimentalContextManagement=true）；实验 rollover 还要求四项工具都在生效工具表面，Vibe mode 收缩工具表面；换窗前有 clamp(12.5% × 阈值, 8,192, 32,000) 的前瞻带宽，裁剪保护 16,000 tokens 尾部与 8,000 tokens 后缀、整段刷写等 90 分钟空闲；2026-11-21 补 v19.0.1 运行时取证：实验路径直接 return，日志 methods 字段为配置顺序；2026-12-06 补 19.4.6 起 remote 压缩首次失败立即切换 methodOrder 下一种；2026-12-08 补 `19.4.9` GPT-6.2 Sol/Azure/Codex/OpenAI remote 压缩复用 prompt cache 修复；2026-12-13 补 19.6.0 Shake 配对折叠与即时切模型延迟压缩；2026-12-20 补 19.8.6 handoff 后台 snapshot 复用热缓存、超窗直报与手动带文字 /compact 跳过 rollover/shake/handoff 直达 soft；2026-12-24 补 v19.8.13 将默认 methodOrder 中 handoff 调至 snapcompact 之前（unannounced）；2026-12-29 补历史回查四入口对比（local://、history://Main、history://current/full、session://）、会话持久化非严格 append-only 的修正（rewriteEntries 原位重写）、500K 字符截断与图片/音频 blob 外置例外、smolscan/handoff/soft 三者模型路径独立性订正；2026-12-29 补 v19.8.16 `history://current/archive`（五个历史回查入口，归档工具调用/结果纯文本非图片）与 `compaction.snapcompactReminder` 隐藏提醒触发条件 | 2026-12-29 |
| [OMP Managed Skills 生命周期](omp-config/managed-skills.md) | 写入路径、删除路径、没有自动清理；createIf 门槛（autolearn.enabled 默认 false）、参数校验、Auto-Learn 系统提示注入出处；本机目录布局实测（无 ~/.omp/agent/skills，用户级 skills 在 ~/.agents/skills）；捕获回合由分离 agent 执行、产物三类（含无产物）；与技能简介压缩流程分开 | 2026-11-24 |
| [OMP 配置语义手册](omp-config/config-semantics.md) | 33 项设置的触发条件与行为影响；streamingAbort 中断/F5/自动 retry 边界；18.4.2 核验 cacheWarming 门槛、checkpoint 与双击 Escape 分工、sessionAccent 配色算法；19.1.1 tools.commands 顶层工具与 bash 命令分工、旧 xdev/prewalk 记录的版本边界；browser.enabled 与 computer.enabled 的 prelude 语义；subagent 并行度四道闸门（maxConcurrency、async.maxJobs、maxInFlightRequests、batch）与 autolearn 六跳过条件；实验性 rollover 的四工具门与裁剪保护区对前缀缓存的影响；18.16.0 provider 协议层（cacheRetention 四值 wire 映射、cacheWarming TTL 触发条件、openaiLiveSteering 三条件、textVerbosity 写入门、officialEndpoint 已核对的四项 Responses 相关行为、tools.format 取值、inlineToolDescriptors 三态、task.file 校验与哈希记录）；2026-11-04 复核补入实际 warmer 调度矩阵、cache key 独立于 officialEndpoint、statefulResponses 与服务端存储/prompt cache 区别、文本工具方言不发送原生 tools、taskFile 审批与父历史边界、8787 verbosity 与 TTL 证据边界；2026-11-11 补入模型级 `compat.extraBody` 的合并时机与覆盖 `tool_choice: "none"`、绕过 supportsToolChoice 的后果，以及 gemini-4-argon 的 `validated` 实测边界；18.19.0 核验 task.steps 有序阶段执行（MAX_STEPS=4 分组、yield 推进、turn 口径）与 task.autoParallel（off/suggest/on 三值、judge 依赖）；2026-11-20 补 19.0.1 的 `browser.enabled` 默认 `true`、配置文件监视热加载与 prelude 通知；2026-11-24 补 task.maxEffort 同时覆盖 caller effort 与 per-call model grants 的 ceiling 路径；2026-11-28 补 openai-codex 移除后 8787 余两个 provider；2026-12-08 补设置门控工具的热更新路径（`reconcileBuiltinTools` 自 2026-09-24 起生效，旧「需重启」说法标 Outdated）、`omp config set` 整文件重写与架构迁移（废弃键删除、布尔迁移为枚举），以及 checkpoint/rewind 的分支落地、前缀缓存影响与 provider 会话关闭；2026-12-08 补 tools.commands 恒定顶层例外、inlineToolDescriptors 互补维度，以及实验 rollover 需重启说法标 Outdated；2026-12-13 标 8787 两 provider 改名 copilot-api/copilot-api-chat | 2026-12-13 |
| [OMP 本机 provider 端点切换与 openai-codex 移除](omp-config/local-provider-endpoint-switch.md) | 8787 为 Headroom proxy、4140 为 copilot-api 的识别方式；models.yml 四处地址；配置写入不等于生效、切换时刻按请求记录判定；codex 通道 /codex/responses 依赖代理归一化；provider 移除三处编辑点与验证顺序 | 2026-11-28 |
| [Auto-Learn capture 管线与可观测产物](omp-config/autolearn-capture-pipeline.md) | capture 是分离 agent（无 SessionManager、独立 sessionId 不落盘、不写 model_usage）；触发六条件；产物三类（learn 记忆行、managed skill、无产物）；`coding-agent-learn` 记录查询方法与本次运行时间线；记录内容未经复核的边界；配置变更与生效边界（同进程改值未触发、新 PID 才触发、`startWatching()` 对 autolearn 键未取证） | 2026-11-04 |
| [OMP nvidia 模型剪枝机制](omp-config/omp-nvidia-model-pruning.md) | nvidia 缓存只增不减根因：四源合并 + retainModelIds 仅在 dynamicModelsAuthoritative=true 时执行、nvidia 未设该编译期内置标志（对照 deepinfra/novita/umans）、用户配置无法打开；实测 176 缓存/81 在线/95 差集构成（52 models.dev/4 内置/39 残留）；上游一行改动方案（暂不提 PR） | 2026-10-05 |
| [OMP 实验性上下文管理与 OpenCode DCP 对比](omp-config/experimental-context-vs-dcp.md) | rollover/notes 机制与 DCP outbound transform 的对比与选型；2026-12-08 标注「改开关需重启」为 Outdated，补 checkpoint/rewind 按段剪枝与缓存对比 | 2026-12-08 |
| [OMP 运行时控制](omp-config/runtime-controls.md) | steering / follow-up / interrupt 队列语义与 parse regression 记录/修复 | 2026-09-11 |
| [OMP 动态 Session Identity 与 Sticky Routing](omp-config/dynamic-session-identity-sticky-routing.md) | prompt_cache_key 归一化与 Chat compat gate、未声明 compat 键 keep 语义、4140 body fallback、三条路线排除理由；2026-11-25 补外部客户端 Open Code Review（`ocr`）`ocr llm test` 漏传 `SessionID` 致跨实例 401 及 `x-session-id={ocr_session_key}` 修复 | 2026-11-25 |
| [OMP Advisor 防过时三旋钮](omp-config/advisor-freshness-knobs.md) | syncBacklog/immuneTurns/maxNotesPerUpdate 语义、backlog 与 note 两条丢弃路径、防过时最强组合与代价 | 2026-09-19 |
| [OMP Advisor Concern 投递策略](omp-config/advisor-concern-delivery-policy.md) | mid-turn concern 的 admission defer 现状与 blocker-only 行为、git 沿革、upstream opt-in 变更请求 #9074/#9576/#10600 | 2026-09-19 |
| [OMP /model 模型浏览器：角色解析与 kind 过滤](omp-config/model-browser-role-resolution.md) | 已配置角色按 enabledModels 受限集合解析、范围外即 `—` 且无兜底；15 内置角色 + 10 kind 清单；2026-11-28 补 WEB 角色改 firecrawl | 2026-11-28 |
| [OMP @smol 角色：直接使用、后级回退与本机模型](omp-config/smol-role-consumers.md) | Magic、Auto-Repair、scout/sonic/librarian、cleanse、prewalk、completion；commit/tiny/memory/widget/judge 的专用角色优先与 smol 后级；技能简介压缩优先 smol 链再 tiny；当前 terra:low；2026-12-27 标旧 c8787 为 Outdated，补 task.agentModelOverrides.sonic 局部解耦边界（Vibe fast/commit 拆出，Magic Edit/cleanse 留 @smol）；同日另补 Terra（32/32、4.43s）vs Luna（30/32、6.96s）Magic Edit 实测互链；2026-12-28 补 retry.fallbackChains.smol 对 Magic Edit 运行时无效及 smol 被 cycleOrder/judge/mnemopi 复用，单独改编辑模型应配 edit.magic.model；19.9.0 补 Yield to Ask 消费 smol 与 judge 更新 | 2026-12-30 |
| [OMP 技能简介压缩：模型、缓存与 Optimizing skills](omp-config/skill-description-optimization.md) | 启动进度行、100 字符触发条件、smol→tiny 模型选择、独立压缩请求、SQLite 持久化缓存、会话快照与主 agent 上下文对照；和 managed skill 写入流程分开 | 2026-11-24 |
| [OMP per-call model 与许可机制](omp-config/per-call-model-and-allowlist.md) | task.perCallModel off/eval/on 三态（本机已 on）与 project 只降不升；按次 model 须单一精确 provider/model-id[@upstream][:level]，role 别名/数组/glob 拒绝；许可来自 operator chat 角色、bundled/user agent frontmatter、父会话单一选择器路由、^标记 m<N>；perCallModelAllow 双层收窄；agentModelOverrides 并用冲突、seance 不受理、无 retry fallback/prewalk、task.maxEffort 档位上限；本机 broadcast 6 个许可选择器与两次拒绝实测；v18.5.0 旧设计（role 别名+候选数组）已撤回；2026-11-24 补 19.1.1 广播后缀与批准身份分离、effort/per-call ceiling 及子会话传参 | 2026-11-24 |
| [OMP 自定义 sub-agent：定义、工具名适配与验证](omp-config/custom-subagent-deployment.md) | 用户级 agents/*.md 的 frontmatter 连字符与 camelCase 等效（`rawKeys=false` 归一，官方文档写 read-summarize/thinking-level）；跨机复刻三处替换（模型 provider、MCP 注册名、manifest 归属）；本机 5 agent + architect/designer/balanced 三 role（16 键，per-call 许可 7 个 selector）；selector 的 `:level` 后缀优先于 thinkingLevel，中间档须用无后缀 role；`spawns: []` 仍注入 task 工具，省略才真正没有；验证两段（loadReadOnly+discoverAgents 断言、五条冒烟自报模型 ID）；TTSR+扩展双层 task agent 选择引导（不硬编码清单）；OMO 5.1.57 原型吸收与四份补齐（Metis/Momus/Oracle Triple、年份门槛/permalink/恢复分支、组件下限/设计系统/验收门、既有证据核查/产物引用）；18.19.0 工具面解析（五类自动补齐，`wait` 由执行器追加；`alwaysInclude` 使 MCP 与扩展工具不受 frontmatter 约束；`restrictToolNames` 三来源为 seance、plan mode、受限父会话，任一命中即关闭 MCP；只读判定为 16 名白名单成员关系）与提示词分层冲突（`# 2. Hand-off` 禁子代理自行跑构建测试）；五 agent 实测内置工具数 24/20/19/14/13，builder 省略 tools 加 spawns:* 与 task 逐项相同；自动 Prewalk from/to 机制与本机路由（judge 一次、todo gate 后首个 edit/write 切换一次；`task.steps` 时 judge 看 `renderStepsBrief` 生成的含全部步骤 assignment）；OMO 5.1.57→5.1.75 对照（无核心规则差异；Caller_Warning 与 oracle avoidWhen 未覆盖；Verification Oracle 为候选）；2026-11-24 澄清 caller effort > selector :level > frontmatter thinkingLevel 的优先级与生效条件 | 2026-11-24 |
| [OMP Advisor 上下文标记](omp-config/advisor-context-markers.md) | `**user**:`/`**agent**:` 角色标记、会话更新状态头、工具结果渲染预算、evictStaleResults 清理、Advisor 直接回答的投递缺口；技能调用消息走 `customOneLiner` 的 120 字符预览，`User:` 尾部被截掉；#19164 的机器人修复分支与当时受阻的 PR 检查 | 2026-11-13 |
| [OMP 配置键全量清单、指纹与凭据遮蔽边界](omp-config/config-key-census.md) | 18.3.1 起 512 键、18.4.2 为 515 键、18.16.0 为 582 键、18.20.3 为 625 键与 60 分组、19.4.5 为 688 键、19.4.8 为 690 键（566 默认/124 自定义/9 凭据）；128 键无 ui 文字须读源码；isCredential 只覆盖 8 键，另有未标记的敏感键须按值形态遮蔽，已配置值递归处理嵌套 URL 与密钥前缀形态；描述符导出 items/validate/normalize，指纹覆盖 validate 并由隔离测试验证；report-gaps 的 unknown/unchanged/upgraded 基线与缺失旧快照报错；19.4.9 为 692 键、19.4.11 为 696 键（569 默认/127 自定义/9 凭据），补 13 新增与 7 移除键清单及同版自比的基线失效；19.5.0 为 697 键（569 默认/128 自定义/9 凭据），2 新增、1 移除、3 项默认变更；19.5.1 为 698 键、configOnly 210 与 getAllSettingDefs 判据；19.6.0 维持 698 键（570 默认/128 自定义/9 凭据/210 configOnly），2 新增 2 移除 3 指纹变化 | 2026-12-13 |
| [OMP 19.4.11 → 19.5.0 配置增量、源码消费与本机应用](omp-config/release-config-changes-19-5-0.md) | 697 键与增删改清单；dumpRefusals 落盘 7 天/64 MB；webSearchProviderChoice 的动态 provider 枚举与不回退语义；edit.mode 默认 sloppy、七种模式与 Sub-agent 继承；@int: prelude 与 /handoff --local 的配置面 | 2026-12-11 |
| [OMP 19.5.1 配置增量、TUI 可见性与 Mnemopi 向量阈值](omp-config/release-config-changes-19-5-1.md) | 698 键、新增 denseMinCosine、两个指纹变化键与 tuiEditable 210 项；分级阈值优先级与本机生效值 | 2026-12-12 |
| [OMP 19.5.1 → 19.6.0 配置增量与消费方核查](omp-config/release-config-changes-19-6-0.md) | 698 键快照、Usage Lines 替换迁移（12 允许项）、persistent 推理档位、task.maxEffort 排除 persistent 与 modeControl 新增 precise | 2026-12-13 |
| [OMP 19.6.0 → 19.6.1 配置增量与消费方核查](omp-config/release-config-changes-19-6-1.md) | 698 键快照（+modelPreset / -out.enabled）、内部 URL 20→19、toolInterceptor.rules 唯一指纹变化、/modelpreset 增 clear 与未知键容错边界 | 2026-12-14 |
| [OMP 19.6.1 → 19.7.1 配置增量与消费方核查](omp-config/release-config-changes-19-7-1.md) | 708 键快照（+11/-1 `provider.appendOnlyContext`，`live.voice`/`speech.cloud` 指纹变化）、斜杠 96/CLI 59/`prelude:browser` 标签更新、本机显式写 `conversationSweep: true` 与 `omp-configs` 全零缺口验收 | 2026-12-17 |
| [OMP 19.4.8 配置项增量、本机变动与 19.4.9 预告](omp-config/release-config-changes-19-4-8.md) | `19.4.5`→`19.4.8` 688→690 键（新增 `exa.searchMode` 与 `input.continueShortcuts`，无移除与指纹变更）；两项新增键源码消费与校验边界；6 处本机配置差异及未安装 `v19.4.9` 的配置变动预告；2026-12-10 标注 19.4.9 预告已确认 | 2026-12-10 |
| [OMP 19.4.9–19.4.11 配置增量、本机应用与基线教训](omp-config/release-config-changes-19-4-9-to-19-4-11.md) | 19.4.9 的 3 新增 1 移除；19.4.10–19.4.11 的 10 新增 6 移除（含发布说明未列的 `compaction.idleMethodOrder`、`compaction.spotlightTargetTokens`）；`disabledExtensions` 改跨层 append 与 `enabledExtensions`；步骤摘要的 15 秒整链超时与 tiny 默认优先表；本机三处改动；基线被覆写后的同版自比与 pull.sh 范围 | 2026-12-10 |
| [OMP advisor fallback 链解析与 web 角色 effort 层级坑](omp-config/advisor-web-fallback-chain.md) | 18.4.5 effort 层级（#13789）使 advisor 无链时命中 web 角色键 → web-search provider 全部 Unhandled API；探针复现；本地修法（modelRoles.web 改 firecrawl + 显式 fallbackChains.web/advisor）；2026-12-15 补本机三项 advisor 链（gemini-web-local 与 aistudio-local 的 hydrogen 先于 terra）；2026-12-16 补真实回退在 aistudio-local 接替成功（terra 未用）、maintainContext 无保护提前回切多撞 429、TUI 静默成功源于 commit 0756e349b2 | 2026-12-16 |
| [OMP cfg:// 配置解析：合并视图与 source 归属](omp-config/cfg-url-resolution.md) | cfg:// 三层下钻键发现、合并视图 vs yaml、default/global config/项目/会话四层 source 归属、写入 session-only + save 持久化；2026-12-12 补 TUI 不可见键仍可经 cfg:// 写入；2026-12-15 补 `settingsApproval` 写门控、`host.applied` 热更新与写回默认值仍保留 `global config` 实测；2026-12-24 补 v19.8.13 /save 在非整键 sessionModelPreset 导流时调用 acknowledgeDefaultIfTracked 标记已读 | 2026-12-24 |
| [OMP Codex WebSocket 传输判定与回退](omp-config/websocket-transport-policy.md) | 仅 `openai-codex-responses` 有 WebSocket 路径；三处开关与五步判定（模型级 false 挡住环境变量、全局 off 位于环境变量之后）；状态函数与 `lastTransport` 用途区分；V2 beta 头、帧内走 `client_metadata`、致命错误触发 `disableWebsocket` 回退 | 2026-10-24 |
| [OMP 工具调用循环防护与 exemptTools](omp-config/tool-call-loop-guard.md) | 两族循环防护的分界；跨回合相同工具调用集合的匹配与计数（键排序、跳过意图字段）；豁免回合的跳过与重置两种结局；`exemptTools` 整体替换默认 `["wait"]` 的陷阱；`xd://` 设备别名豁免 | 2026-11-16 |
| [OMP 终端动画设置：motion 与 shimmer 形态](omp-config/terminal-animation-settings.md) | `tui.motion` 预设对 `display.shimmer` 的强制覆盖、`kitt` 拼写、classic 与 kitt 的亮度分布与形态常量、只作用于 working 文案、native 与 ANSI 两条渲染路径 | 2026-11-16 |
| [OMP 19.1.1–19.0.1 配置项增量](omp-config/release-config-changes-19-1-1-to-19-0-1.md) | 三版配置对照；computer.takeover、tools.commands 四键、Magic Edit、MCP、pi-native、snapcompactShape；本机流超时 150→420→首事件 45／空闲 120 秒；2026-12-08 补 true 侧恒定顶层例外与交叉链接 | 2026-12-08 |
| [OMP 18.20.3–19.3.0 配置项增量](omp-config/release-config-changes-19-3-0-to-18-20-3.md) | 12 个正式版；625→659 键，新增 52、移除 18；18 个废弃键的替代关系；本机写入 5 项（recallRelevance、tui.screen、find.timeoutMs、colorfulMarkdown、showLinkUrl）与删除 8 个残留键；三态 207/330/122 | 2026-11-29 |
| [OMP 19.4.1–19.4.5 配置项增量与源码行为核查](omp-config/release-config-changes-19-4-5-to-19-4-1.md) | 19.4.5 688 项框架下 v19.4.1–v19.4.5 配置项类型、默认值与合法取值；`thinkingProgressUpdates` 仅限支持 `supportsThinkingDisplayUpdates` 的 `anthropic-messages` 模型、`display.toolActivity` 联动 `Ctrl+O`/`Ctrl+Shift+O`、`classes/openai.kdl` `openai-responses` 自动继承 `web-search`、输入确认与 MCP/LSP/子代理边界 | 2026-12-06 |
| [OMP HTTP 首事件与首输出的计时边界](omp-config/http-first-output-deadline.md) | Responses 元数据进度、Chat 空 chunk 过滤、HTTP 与迭代分阶段预算；19.2.0 回环复现、19.2.1 固定源码、Issue #20511 与重试验证边界；2026-12-28 标旧 45/120 配置快照为 Outdated（已升至 120/180） | 2026-12-28 |
| [OpenAI Responses instructions 缓存与 GPT-6.2 绕过规则](omp-config/openai-responses-instructions-cache.md) | openai-responses 的 instructions 与 developer 两种形状；GPT-6.2 uncached-instructions；复现数据与官方根因未知 | 2026-11-23 |
| [OMP 18.12.1–18.10.1 配置项增量](omp-config/release-config-changes-18-12-1-to-18-10-1.md) | 十个 release 的九个新增键、九个既有键行为变化、模型与 agent 字段、快捷键与环境变量、已移除项；含按注册表交叉匹配的增量调查方法与去重教训 | 2026-11-16 |
| [OMP retry 预算与 fallback 链语义](omp-config/retry-budget-and-fallback-chain-semantics.md) | maxRetries 共享计数器与三种耗尽条件；fallback 每次失败先查链、耗尽时切换重置为 1；1+x/2x+1 只是示例；web/judge/advisor 各读 fallbackChains 子集；本机 maxRetries 5、主模型无 default 链；2026-12-10 补 tiny/side request 消费者：未配链走 rolePriorityDefaults 而非 smol，整链共用 15 秒超时；2026-12-15 补 advisor 链改为三项；2026-12-16 补 429 rpm 冷却 30000 ms / 首事件超时 300000 ms 实测与 advisor 提前回切；2026-12-21 补 generate_image 仅读角色键 image（传 --model 跳过链、仅捕获 ProviderHttpError/ImageApiError）与本机 aistudio-local→google 快照；2026-12-28 补 Magic Edit（OMP 19.8.14–19.8.15）非消费者反例：不调 resolveRoleChain、仅单模型 oneshot-retry（3 次/30s/120s）及 #23630 追踪 | 2026-12-28 |
| [长驻 OMP 进程的模型注册表陈旧](omp-config/model-registry-staleness.md) | 推断：Provider 改名后旧进程备用链候选查找失败（现场无候选日志）；构造期读取 models.yml、refreshIfStale 按 mtime 重载、连续三次失败丢批次；隔离注册表探针复现改名→刷新 | 2026-12-05 |
| [OMP 状态栏段与预设](omp-config/status-line-segments-and-presets.md) | 29 段与 2 自动徽章；段列表只认 custom、segmentOptions 任意预设合并；subagents 为死配置、jobs 计数排除 task 作业；top-rule-chip 下 contextLine 失效、transparent 只换标签底色；从底部栏删 cost 需切 custom 但 Tern 原生 composer 仍显示；loadReadOnly 走描述符取值与哨兵断言 | 2026-12-09 |
| [OMP 19.8.2 配置与交互面变化（相对 19.7.1）](omp-config/release-config-changes-19-8-2.md) | 19.7.1→19.8.2 总键数 708→713；新增 live.provider、mcp.namespaceThreshold、providers.stencilDeltaTunnel、steeringTarget、tools.textToolCalls 五项设置与五项指纹变化、/live 描述更新；omp-configs 三态判定公式、6 项缺译与 68 项跨版本待复核证据边界 | 2026-12-18 |
| [OMP 19.8.6 配置与交互面变化（相对 19.8.2）](omp-config/release-config-changes-19-8-6.md) | 19.8.2→19.8.6 总键数 713→717（+5 新增 / -1 移除 / 4 指纹变化）、移除 `/wrapped` 与 `omp wrapped`；`providers.deltaTunnel` 仅覆盖 `pi-native` 与 `stencil`；本机设 `display.requestStatusDelaySeconds=30`；修复 `omp-configs` 在 Bun 1.5 下受 `omp:legacy-pi-shim` 拦截误报 `slashCommands=0`（`f79d071`） | 2026-12-20 |
| [OMP 19.8.9 配置与交互面变化（相对 19.8.6）](omp-config/release-config-changes-19-8-9.md) | 19.8.6→19.8.9 总键数 717→721（+4 新增 `live.model`/`task.capEffortAtParent`/`thinkingTitles`/`tools.agentCursorStyle`、3 指纹变化 `images.evictionStep`/`live.voice`/`modelRoleStorage`）、快捷键 102→103（+`app.btw.fold`）；7 项消费证据写入 `behavior-evidence.json`，`omp-configs` 译文缺口清零且 24 测试通过 | 2026-12-22 |
| [OMP 19.8.11 配置与交互面变化（相对 19.8.9）及本机核对](omp-config/release-config-changes-19-8-11.md) | 721 键无增删、btw.inject 默认翻为 true 与 fireworksTier 扩至 Nexus；capEffortAtParent 只封顶不拉齐精确边界；本机 4140 无 Claude 5.6 时点快照 | 2026-12-23 |
| [OMP 19.8.12 配置与交互面变化（相对 19.8.11）及本机切换与闭环](omp-config/release-config-changes-19-8-12.md) | 19.8.11→19.8.12 总键数 721→725（+4 新增 `auth.broker.extensions`/`auth.gateway.extensions`/`plugins.doctor.loadExtensions`/`tools.textToolCallModels`、3 指纹变化 `tools.textToolCalls`/`edit.recoverInlineEdits`/`steeringTarget`）、斜杠命令 95→96（+`/text-tools`）；本机 `steeringTarget` 切换为 `aside` 并拉回仓库（`onDefault=594`/`customized=131`），分支 C 译文清零、24 测试通过与 9 项凭据脱敏核查 | 2026-12-24 |
| [OMP 默认配置变更提示机制（changed-default prompts）：触发门控、seen-defaults 状态与 CI 门禁](omp-config/changed-default-prompts.md) | v19.8.13 引入；仅对全局显式配置异于新默认的用户弹出轻量卡片（Try the new default 执行 unset 删键，Keep/Esc 仅写 seen-defaults.json）；五项触发门控（resume 放行、高层遮蔽延后、audience 分流）、三处交互写入自动已读、scripts/setting-defaults.ts 仅检 /settings 可见项与 unannounced 逃生舱；v19.8.13 首批 2 项（steeringTarget 回调 steer 与 compaction.methodOrder 调序）；同日随后补齐 19.8.12→19.8.14 全量快照差量互链 | 2026-12-24 |
| [OMP 19.8.12 → 19.8.14 配置与交互面变化及源码消费方核实](omp-config/release-config-changes-19-8-14.md) | 19.8.12→19.8.14 总键数 725→727（+2 新增 `spotlight.experiment.find`/`task.agentSpotlightOverrides`、2 指纹变化 `compaction.methodOrder`/`steeringTarget`）、斜杠命令 96→97（+`/dose`）、`app.btw.fold` 措辞微调，全部变动引入于 19.8.13（19.8.14 零键改动）；分支 C 译文清零、24 测试通过与 9 项凭据脱敏核查 | 2026-12-24 |
| [OMP 19.8.14 → 19.8.15 配置与交互面变化及 /extended-context 源码机制](omp-config/release-config-changes-19-8-15.md) | 19.8.14→19.8.15 总键数 727→728（+1 新增 `btw.ternActions`、2 指纹变化 `images.questionRouting`/`images.questionTimeoutMs`）、斜杠命令 97 条（`/extended-context` 仅会话覆盖、`/reload` 扩展热重载）；`extendedContext` 双档窗口模型与 `models.yml` 显式 `contextWindow` 钉死边界；`steeringTarget` 源码复核仍为 `steer`；`omp-configs` 译文清零、24 测试通过与 9 项凭据脱敏核查 | 2026-12-28 |
| [OMP 19.8.16 → 19.9.0 配置与交互面变化及 Yield to Ask 门控机制](omp-config/release-config-changes-19-9-0.md) | 设置 729→731，新增 @media；自动表单的 judge / smol 分工、auto / on 门槛与本机配置 | 2026-12-30 |

## omp-context-files

OMP 上下文文件的发现顺序、provider 优先级、作用域组合与 system-instruction 覆盖方式。

| Article | Summary | Updated |
|---------|---------|---------|
| [OMP 上下文文件发现与优先级](omp-context-files/context-file-discovery-and-priority.md) | AGENTS.md、RULES.md、APPEND_SYSTEM.md、SYSTEM.md 的作用、搜索顺序、provider shadow、@path 导入与 `/extensions` 验证 | 2026-10-11 |

## omp-tools

OMP 内建工具全集、会话暴露边界、审批类别与内部地址空间。

| Article | Summary | Updated |
|---------|---------|---------|
| [OMP 内建工具全集、会话暴露边界与内部地址空间](omp-tools/builtin-tools-and-internal-urls.md) | 30+3 核心常量 vs 文档 6 能力型 vs 会话 27 暴露；分组作用对象/可用性/审批类别表；github gh 登录态、security_scan 受限子代理、report_issue 本地+qa.omp.sh 三机制核验；内部地址 scheme 动作矩阵（2026-11-15 补齐 `xd://<tool>/<topic>`、`xd://propose`、`xd://<tool>` 三类入口）；Unix/一切皆文件设计观察；browser 与 computer 的运行时交叉引用；ast-grep 引擎随 `pi-natives` 发布（`ast-grep-core 0.39.9`）；19.1.0 起 xd:// 工具设备由 tool commands 取代；19.6.0 补 omp:// 内嵌 136 篇与 vault://（vault.enabled 默认 false、16 种 Vault 级与 9 种文件级操作）；19.6.1 移除 out://（内部 URL 20→19） | 2026-12-21 |
| [OMP LSP 工具卡片的 null 参数崩溃与修复版本](omp-tools/lsp-renderer-null-new-name-crash.md) | 旧版 19.2.1 的 new_name null 卡片崩溃；修复 PR #20664 已随 v19.3.0 发布，compare 确认包含合并提交；presenter 使用空值归一化，本机 lsp.enabled 已恢复为 true | 2026-11-29 |
| [OMP browser prelude 与 relay 架构](omp-tools/browser-prelude-and-relay-architecture.md) | prelude 定位与启用条件；四后端八顺位路由表；relay 端点鉴权矩阵（token 只管 /ext，/cdp 无校验）与 loopback 边界；扩展来源与 Chrome 136 限制；标签页借用与冻结范围；跨系统上传回退与下载 perTab 分支；Kerberos 落在浏览器进程；WSL 双向回环实测与扩展握手待验证；API/CLI 与界面选型顺位；2026-11-12 补 ABKit/WebKit 后端（18.19.0 记录）；2026-11-20 补 19.0.1 路由与下载顺序（系统 Chromium 或缓存就绪则不预装引擎）、`PI_BROWSER_WEBKIT` 硬关闭、`/browser` 只切无头/可见、本机零下载实测 | 2026-11-20 |
| [OMP 自有浏览器后端：WebKit 与 Chromium 对照](omp-tools/own-browser-backends-webkit-vs-chromium.md) | 两个内建后端的取舍：引擎协议提供的默认读取/输入与无自动化标记、空闲不绘制、Safari 身份；Chromium 的 WebMCP、trace/profile、设备模拟、PDF 布局与可见窗口；两侧共同的指纹注入限制；Linux 软件绘制与未实测项 | 2026-11-20 |
| [OMP computer prelude 与桌面自动化](omp-tools/computer-prelude-desktop-automation.md) | AX 与像素双路径、坐标系禁止混用；DesktopSession 四层结构；本机 WSL 能力矩阵（capture false、ax true、0 显示器 0 窗口）；快照上限 800/24 与 find 5000/24、默认 100 条；审批分类与接管语义；2026-11-09 补档位解析：是否询问取决于 `tools.approvalMode`，默认 `yolo`，前台控制另走确认；Windows UIA 框架覆盖表（Win32 逐类、WPF、WinForms 两档、Java、自绘）；Electron 与 VS Code 的激活与连接条件；2026-11-20 补与 browser 的分工与选路（原生外壳、系统开关面板、无调试端口 Electron、非网页桌面程序）、跨进程输入锁与 `InputBusy`、物理 Esc 急停的会话级拒绝、`UserIntervened` 空闲门、`control.acquire` 与字面批准键、菜单与 wait、休眠断言与锁屏状态表；19.1.1 computer.takeover 四档与旧值迁移 | 2026-12-22 |
| [OMP bash 命令行折叠标记与 /dev/null 语义](omp-tools/bash-shell-visualization-idioms.md) | `🔇 out`/`🔇 err`/`🔇 silent` 与 `+err` 的四类重定向映射（idioms 层默认开）；命令文本来源链（模型 → rtk 扩展改写 `event.input.command`，6 次 rewrite 实测中 2 次带重定向均原样保留）；丢弃验证 `echo hidden-line >/dev/null` 不进工具结果；同区域 `⇡ first N`/`⇣ last N`/`⟵ ↓`/`⟦..↓⟧`/`⏱`/`# stop on first error` 等词汇表；`display.shellVisualization` 默认开；v18.18.0 tag 取证与未验证项 | 2026-11-07 |
| [OMP xd:// 虚拟协议全集与选择性提交 ChangeJournal](omp-tools/xd-protocol-and-selective-commit-journal.md) | v19.1.0 前 xd:// 历史记录；`xd://` 三类入口全表：10 个 `xd://<tool>/<topic>` 按需文档主题（`read`/`eval`）、4 个常驻动作设备（`resolve`/`reject`/`propose`/`report_issue`）、`tools.xdev` 动态工具抽屉（本机 `config.yml:116` 为 `false`）；`commit.draft()` 背后的会话级 `changes.jsonl`（`change`/`call`/`commit` 三类记录）与 `blobs/<size>-<hash>` gzip 快照（≤8 MiB，父子代理共享 artifacts 目录）；2026-11-25 8 行重复副本观察与 2026-12-27 共享暂存区旧基准原样保留导致 `MM`（`git diff HEAD` 0 行、`indexNotes` 原文与 `git restore --staged` 清理）实测分列 | 2026-12-27 |
| [OMP bash 工具的 PTY 浮层与 `!` 命令的 PTY 路径](omp-tools/bash-pty-overlay-and-bang-commands.md) | `pty: true` 打开当前 TUI 内的全屏浮层、键盘直通、生命周期跟随工具调用；`!` 走 headless PTY 与 vterm 回放，仅在用户 shell 为 zsh/fish 且 `PI_NO_PTY` 未设时分配；全屏程序在 `!` 中不可用 | 2026-11-20 |
| [Magic Edit：主模型描述、辅助模型修改](omp-tools/magic-edit.md) | hashline 与 magic 调用对照；@smol apply loop；真实 12 轮 model_usage 轨迹与 DONE 重试；三次实现 commit 与 Hashline 单发 benchmark 的边界；@smol 当前 terra:low；19.5.0 起默认改 sloppy，带 edit 工具的 Sub-agent 继承父会话模式；2026-12-27 补 edit.magic.model 按解析后 thinkingLevel 判定 disableReasoning、标旧 c8787 为 Outdated 及 sonic 解耦选型；同日另补两阶段 7 档候选（240 次真实 EditTool）与 :4142 网关冒烟实测，确认保留 gpt-6.1-terra:low（32/32、4.43s、0.272 AI Credits）；2026-12-28 补 VS Code Fast Apply 与原生工具循环不匹配及整文件改写未测边界；同日另补 R3 SenseNova（deepseek-flash 31/32、6.03s，sensenova-6.9-flash 30/32、8.63s，replay 隔离坏写与断连长尾）与 aws-quick-local（9/19、10/20，20/20 DONE 协议冲突）实测、非 Copilot 费用口径纠偏、单模型绑定不读 retry.fallbackChains 源码审计及上游 #23630 现场报告 | 2026-12-28 |
| [o2ctl：内置 shell 里的服务与临时 MCP 控制](omp-tools/o2ctl.md) | 只存在于内置 shell 的 builtin，Rust shell 解析、TypeScript 分发；`services` 接管进程/日志尾（默认 100，1–1000 行）/重启/停止/detach；`mcp` 四类挂载来源、仅内存不改 `mcp.json`、`/mcp reload` 后仍在；三个提交的引入时间与 `o2` 无官方展开 | 2026-12-01 |
| [OMP 工具表面可见性：三种入口、配置组合与中途开启边界](omp-tools/tool-surface-visibility.md) | 原生工具、Bash 命令、eval 命名空间三入口；`bash` 与五内建恒定顶层；`tools.commands`/`commandDocs`/`commandInline`/`mcp.evalNamespaces` 12 种组合与 48_000/10_000/200 预算；`commandNotices` 无关可见性；`inlineToolDescriptors` 独立维度；中途开启不重分已激活工具及本机 19.4.9 实测 | 2026-12-08 |

## omp-extensibility

OMP Extension 与 Hook 的职责边界。

| Article | Summary | Updated |
|---------|---------|---------|
| [OMP Hooks vs Extensions](omp-extensibility/hooks-vs-extensions.md) | Extension 覆盖 HookAPI 全部用例并增加 tool/provider，Hook 是 legacy 兼容层；`ExtensionContext` 的 `model` getter、自定义 provider api 与会话级 `setModel`、工具声明投影，以及用真实 `ExtensionRunner.createContext` 测试提示词改写扩展；2026-12-08 补 before_agent_start 与 context 钩子的摘要边界、Babel 校验与别名归一化、registerTool 的 loadMode: "essential" 与 approval: "read" 注册边界，以及 `v19.4.9` 的 `ctx.startAsyncJob()` / `ctx.startAgent()` 接口；2026-12-13 补 `ProviderHooks.stream` 原位覆盖与改 `api` 破坏按 api 判定逻辑的代价 | 2026-12-13 |
| [OMP tool_call 范围防护扩展：执行前阻断危险 Grep](omp-extensibility/tool-call-range-guard-extension.md) | `tool_call` 阶段返回 `block`/`reason` 的范围拦截；受保护集合、父目录候选枚举、排除项与 symlink 归一、未注册 URI 拒绝、失败关闭；23 项边界回归、6 项真实执行验收与 strace 证据；只覆盖 Grep；补省略 path、纯排除项与字面 `!` 路径的判定，父目录阻断对 `read` 与 `grep` 均生效（`grep` 为必修绕过，`read` 为保守）；2026-12-01 补异步接口漂移：兜底文案实为护栏自身异常，逐候选 catch 曾使 read 拦截静默失效；2026-12-19 补 Bun 1.5.0 + OMP v19.8.4 下 `@oh-my-pi/pi-natives` 自循环 `deadlock` 的 `createRequire` 临时绕路与 24 项回归 | 2026-12-19 |
| [Bun 1.5 与 OMP legacy-pi-shim：模块拦截自循环与扩展加载边界](omp-extensibility/bun-1-5-legacy-pi-shim-and-extension-loading.md) | Bun 1.5.0（`oven-sh/bun#44833`）扩大 `onResolve` 拦截范围引爆 OMP `omp:legacy-pi-shim` 两类故障：`Bun.resolveSync` 返回 `omp-legacy-pi-bundled:` 假名致 `createRequire`（含顶层 `antigravity-schema-adapter.ts` 与惰性回调 `antigravity-prompt-adapter.ts`）与 daemon 探测失败，以及 `ALWAYS_EXTERNAL` 与 `BUNDLED_PACKAGES` 重叠致 `@oh-my-pi/pi-natives` `onLoad` 自循环 `deadlock`；`deferStartupSafeExtensions` 解释 `--resume` 直接排空退出与全新启动的差异；零写入 `PI_DEBUG_STARTUP=1` 探针手法、三处扩展修复的长期/临时定性与上游 `#23416` / `3205060a3f` 状态；2026-12-20 补 `omp-configs` `dump-settings.mjs` 同样受拦截误报 `slashCommands=0` 及加载顺序修复（`f79d071`） | 2026-12-20 |
| [OMP hook-status footer：主题着色与变化提示](omp-extensibility/hook-status-footer-patterns.md) | `setStatus` 写 hook-status 行而非 segment bar；`ctx.ui.theme` 颜色名随主题切换即时生效；终端不保证渲染 SGR 闪烁时改用 250ms 相位切换；`clearTimer` 必须同时置空句柄；刷新中位 1.443 ms、闪烁回调中位 0.068 ms 与测量边界 | 2026-11-20 |

## omp-tips

OMP 启动提示与交互快捷方式。

| Article | Summary | Updated |
|---------|---------|---------|
| [OMP 启动提示全表](omp-tips/startup-tips.md) | 28 条提示（27 条 + 1 条条件提示）、加权随机、Agent Hub、yield-queue | 2026-09-09 |
| [OMP web search 自定义 Responses API 端点](omp-tips/web-search-custom-responses-provider.md) | codex provider 接入兼容 /codex/responses 的端点：路径拼接、请求形状、凭证分支、实测；2026-11-28 标本机实例已撤 | 2026-11-28 |
| [OMP web search provider 清单与 fallback](omp-tips/web-search-provider-inventory.md) | 25 个 provider 四类分级、串行 fallback、public 并发合并、webSearchOrder 追加语义、Tavily MCP 与原生 `web/tavily` 凭证来源差异；19.5.0 起 webSearchProviderChoice 暴露 provider 参数，Parallel 无密钥 MCP 为 mcp.parallel.ai/mcp（旧记 Outdated）、Tavily 无匿名通路；4 引擎质量实测 exa > openai > parallel > firecrawl；2026-12-21 补 OMP 19.8.6 自定义 HTTP MCP 不可直挂 retry.fallbackChains.web、显式 provider 不整链回退与两条扩展候选路径（registerProvider.webSearch 回调未实测、registerTool 委托未安装） | 2026-12-21 |
| [OMP 扩展自动加载机制](omp-tips/omp-extension-auto-loading.md) | OMP 四路合并自动扫描扩展、config.yml 声明非加载开关、canary 实测与禁用正确方法；2026-11-22 补 Git 插件按 manifest 禁用扩展的实例；2026-11-30 补替换扩展后需重启宿主才生效、嵌套守卫在宿主 shell 内验证必然 0 请求；2026-12-07 补 `omp-kit-companion` 升至 `0.2.177` 增至 16 个扩展与黑名单随升级复核；2026-12-29 补 `0.2.228` 再增至 18 个扩展（`kit-seat`、`kit-agent-address`） | 2026-12-29 |
| [OMP Git 插件升级与本地筛选](omp-tips/omp-git-plugin-updates.md) | uv-bun 对 Git 插件的检查与刷新路径；omp-kit-companion 按扩展、技能和规则分别筛选；2026-11-22 19 条插件规则验证标 Outdated，2026-12-07 补 `0.2.177` 黑名单漂移与收紧后 45 条规则中 14 条来自插件（16 扩展全禁、7 技能全忽略）；2026-12-25 补 See Also 至 opencode-acp-client 安装接入文；2026-12-29 补 `0.2.228` 再次漂移与收紧（18/18 扩展禁用、7/7 技能忽略、15/29 规则禁用、`./pull.sh` 同步后 48 条活跃规则中 14 条来自插件） | 2026-12-29 |
| [Kiro 接入 OMP 设置与验证实录](omp-tips/kiro-omp-setup-via-ns-bridge.md) | OMP 18.22.2 内置 Kiro 与 ns-omp-provider-kiro 0.5.3 的 kiro-api 注册冲突、单插件禁用和 RPC 启动验证；保留 OMP 18.12.5 接入与目录刷新记录 | 2026-11-18 |

## kimi-claw

Kimi Claw 专用网关（agent-gw.kimi.com）的模型目录、会员档位与 entitlement 边界。

| Article | Summary | Updated |
|---------|---------|---------|
| [Kimi Claw 专用网关](kimi-claw/gateway-overview.md) | agent-gw.kimi.com 三模型目录（K3.1 Pro/K3/K2.8 Preview）、L/XL 上下文档位与 256K 客户端取值、会员 1M 门槛、k3-agent 身份证据与已知问题 | 2026-11-18 |

## aws-quick2api

AWS Quick（原 Amazon Quick）的本机反向工程 API 网关 aws-quick2api：部署、模型路由实测、task_stream 首字延迟、路由标注注入机制与 native outpost 工具桥接。

| Article | Summary | Updated |
| --- | --- | --- |
| [aws-quick2api 本机部署与模型路由实测](aws-quick2api/deployment-and-model-routing.md) | 本机部署与底层模型实测；Advanced 错误由网关分类；两个出口的对照范围；OMP 上下文默认值回退；2026-12-28 补 quick-fast/quick-balanced 在 Magic Edit 中因 DONE 协议冲突与 5.24–5.38s 单次延迟不适配并互链 | 2026-12-28 |
| [quick-opus55 首字延迟与批量吐出现象](aws-quick2api/task-stream-ttft-batching.md) | task_stream 通道首包慢、批量吐出的实测时间轴；已核实的网关侧无缓冲证据与未坐实的上游归因推断；配对计时方法论缺口 | 2026-12-27 |
| [SHOW_ROUTED_MODEL_IN_THINKING：思考块首行路由标注注入机制](aws-quick2api/routed-header-injection-mechanism.md) | 网关主动注入的路由标注行机制；routed=/routed≈/actual_routed= 三态；三档开关与切换方式 | 2026-12-27 |
| [native outpost client_tools 工具桥接](aws-quick2api/native-outpost-client-tools-bridge.md) | putOutpost/mcp__client_tools/preload_skills 机制；按数量不按前缀过滤的边界；本机 trace 对照（18 工具 vs 含第三方 MCP 的 35 工具） | 2026-12-27 |
| [AWS Quick 个人与组织账号的 Opus 可用性](aws-quick2api/free-tier-opus-access-audit.md) | Free、Plus 试用及付费档的官方声明；本机与社区路由样本；如何核对实际模型 | 2026-12-27 |
| [Claude 模型发布日期、公开评测与 Quick 路由](aws-quick2api/model-lineage-and-bench-positioning.md) | Sonnet 5、5.5、5.6 与 Haiku 5.5 发布日期；Terminal-Bench、SWE-bench Pro 与 AA-Briefcase 同榜对照；Fast 档的思考设置 | 2026-12-27 |

## omp-background-agents

OMP 后台 agent 派遣机制：/tan fork 分身、缓存 lineage 与 side-turn 隔离。

| Article | Summary | Updated |
|---------|---------|---------|
| [OMP /tan：后台 fork 分身命令](omp-background-agents/tan-command.md) | /tan 的 fork 语义、隔离指令与 session 身份分离 + cache key 共享的缓存设计；2026-12-06 补 19.4.6 起完成的 /tan 向 agent:// 发布报告 | 2026-12-06 |
| [OMP task 工具中的 seance 历史会话咨询](omp-background-agents/task-seance-historical-consult.md) | 主 agent 派遣指引、参数范围、历史 fork、模型选择与上下文检索边界 | 2026-10-22 |

## omp-mnemopi

OMP Mnemopi 的记忆 scoping、召回与 consolidation 生命周期。

| Article | Summary | Updated |
|---------|---------|---------|
| [OMP Mnemopi Consolidation 生命周期](omp-mnemopi/consolidation-lifecycle.md) | 三种 scoping 的写入/召回路由、retain scope:"global" 参数与实测、模式切换与 consolidation 边界；自动 retain 每 4 个用户轮与 extract 边界、整合 `llm_used: 0`；2026-12-12 补 `degradeEpisodic` 三级降级、系统提示词未引导 `memory_edit` 与本机库清理边界 | 2026-12-12 |
| [OMP 记忆后端对比：Mnemopi vs Hindsight vs Sharpshooter](omp-mnemopi/memory-backends-comparison.md) | 三后端定位、安装、LLM/embedding/reranker 配置、迁移路径；外部叠加方案 ai-memory（非第五个后端、并存需先关 memory.backend） | 2026-10-27 |
| [OMP Mnemopi Auto-Recall 注入机制](omp-mnemopi/auto-recall-injection.md) | 注入时机/次数、query 构造、注入位置、facts 只读与 quit/resume cache 影响；一次性注入的三处标志位与 8/5000/3 取值；19.5.1 修复首轮技能标题召回，改搜用户输入 | 2026-12-12 |
| [Mnemopi 数据模型与 Recall/Reflect](omp-mnemopi/data-model-and-retrieval.md) | 表职责、working→episodic→facts 关系、recall/reflect 查询路径、FTS 与 embedding 辅助表、facts 只读（memory_edit 不可改）；分层打分与默认权重 0.5/0.3/0.2；19.5.1 新增 denseMinCosine 向量阈值 | 2026-12-12 |
| [Mnemopi SQLite 损坏恢复](omp-mnemopi/sqlite-corruption-recovery.md) | 恢复流程、五次损坏实录（9-21/9-24/10-06/10-09/10-11）、索引同坏时穷举点查证伪法；根因类层面定位（多写入者 + `-shm` 协调失效，两条可达：grep/read 进程内夺锁、替换 bank 未重启致分裂 shm），逐次归因不可考，WAL-reset/FTS5 CVE 已排除；恢复流程与陷阱、embedding 重建停滞；缓解 `.ignore` 跳 sidecar（已应用）、同 repo 不并行；2026-11-01 三库恢复与安装；2026-11-02 history.db 复发（索引层，全文检索可用）与 agent.db 索引层 REINDEX 修复、安装约束；Grep 范围防护扩展已应用（提交 `71d2304`，只覆盖 Grep，不含 agent.db） | 2026-11-03 |

## omp-modes

OMP 模式、Vibe、Task/Hub 与 Magic Keywords。

| Article | Summary | Updated |
|---------|---------|---------|
| [OMP 工作模式与 Magic Keywords](omp-modes/modes-and-magic-keywords.md) | 模式触发、能力收窄、组合关系与使用建议；各模式系统指令对照（plan/vibe/goal/orchestrate/workflowz/loop）；orchestrate 的 10 条规则、7 步 workflow、7 条 anti-patterns；Vibe fast/good 固定映射与 agentModelOverrides 共享边界；magic keywords 五词（含 chillax）与单开关（含 `magicKeywords.workflow`）、ultrathink 旁路 `autoThinkingMaxEffort`、HTML/XML 元素内容按配对屏蔽与 expanded prompt 匹配；workflowz 以 workpool 规则描述并指向专题；2026-12-27 补 19.8.14 sonic 覆盖与 @smol/Magic Edit 解耦、cleanse 宿主 requestModel 豁免、commit 文件分析联动、Vibe good 的 agentPrewalkAuto 持久继承及本机冒烟 | 2026-12-27 |
| [workflowz 运行机制与生命周期](omp-modes/workflowz-runtime-and-lifecycle.md) | 触发与 notice 位置、池对象与批次、配置项默认值、投递与截断、匹配边界、历史与文档/测试落差；交叉引用并行度四道闸门与 maxInFlightRequests 关系；`yield` 的 `key` 必填与空参数失败形态、归因所需的配对 wire 记录 | 2026-11-16 |
| [OMP `/precise` 模式与防偷工减料门控](omp-modes/precise-mode-and-corner-cut-gating.md) | 与 /plan /vibe /goal 互斥、仅主代理生效、上限 3 次、两阶段预测加正交阈值与 unexpected stop detection 边界对照；2026-12-29 补 v19.8.15 升级至 11 项判别（增 `anomaly`/`measure` 异常取证配对与 `changes_user_resources`/`authorizes_vcs_write` 安全上限）、`canCacheTurnEndSideTurn` 门槛及主模型预测+`judge` 链路（不走 `advisor`）与本机配置 | 2026-12-29 |

## omp-prewalk

OMP Prewalk 的模型切换机制与行为边界。

| Article | Summary | Updated |
|---------|---------|---------|
| [OMP Prewalk：规划后切换模型](omp-prewalk/prewalk.md) | 规划后首次文件修改时切换模型的触发、配置与社区证据；`/prewalk off`、`/prewalk restart` 子命令与 todo gate；xd:// 挂载导致 MCP 工具 prewalk false positive 及 `tools.xdev: false` 缓解；xd:// 与 tools.xdev false positive 记录限于 19.1.0 前，新 tool commands 影响未实测；2026-12-27 补 19.8.14 子代理 task.agentPrewalkAuto（prewalkWouldBeNoop + judgeSubagentAutoPrewalk）与持久子代理 warm revive 沿用切换模型 | 2026-12-27 |

## omp-discovery

OMP 能力发现、provider 隔离与插件生命周期。

| Article | Summary | Updated |
|---------|---------|---------|
| [OMP 能力 provider 隔离边界](omp-discovery/omp-provider-isolation-boundaries.md) | disabledProviders 生效与不生效的层次、marketplace 缝隙 | 2026-09-03 |
| [OMP enabledModels glob 陷阱：带斜杠的 model id 需要双星](omp-discovery/enabledmodels-glob-slash-pitfall.md) | Bun.Glob 单星不跨斜杠导致 CLI 可见而 TUI 不可见的诊断与修复 | 2026-09-05 |

## omp-sessions

OMP session 文件格式与第三方工具兼容性。

| Article | Summary | Updated |
|---------|---------|---------|
| [JSONL 格式与第三方 pi 解析器](omp-sessions/jsonl-format-and-third-party-parsers.md) | title 首行问题、正确镜像做法、残留障碍 | 2026-09-03 |

## omp-slash-commands

OMP 内置 slash 命令的全量枚举与逐命令机制。

| Article | Summary | Updated |
|---------|---------|---------|
| [OMP 内置 slash 命令全表（v18.1.10 快照 82 条；当前 core registry 85 条；19.6.0 registry 95 条）](omp-slash-commands/builtin-slash-commands.md) | 口径一 v18.1.10 快照 82 条（core 79 + bundled /green /review + SDK /autoresearch）；口径二 2026-10-10 当前 blob core registry 85 条七类：Mode 21 / Collab 11 / Session 19 / Lifecycle 25 / Marketplace 3 / Skills 1 / Control 5；2026-10-10 补 Mode 类 `/slow` `/ratchet` `/modelpreset` `/effort`；19.4.0 增补 `/schedule`；2026-12-06 补 19.4.1–19.4.5 增量；2026-12-08 补 `v19.4.9` `/debug request` 与 `/secrets rm #<n>`；2026-12-12 补 /handoff --local 简报的 @绝对路径附接机制；2026-12-13 补 19.6.0 模块计数（Mode 24 / Collab 11 / Session 23 / Lifecycle 26 / Commit 1 / Marketplace 3 / Skills 1 / Control 6）、30 条带子命令与 9 个未收录命令；19.6.1 /modelpreset 增 clear 且改为写 modelPreset；2026-12-24 补 ACP 模式可见性边界摘要（本机 19.8.11 共 95 条：52 条 ACP 可用、3 条 loop/goal 宿主开关禁用、40 条仅 TUI；上游 main a3ee8733b028 增 /text-tools 为 96 条：53/3/40）并互链专文；同日补 `v19.8.12` 正式发布 `/text-tools` 使正式版达 96 条；同日补 `/stats`、`/trace`、`/debug`、`/dump` 四命令分工、11 页本地看板、`OMP_STATS_ALLOWED_HOSTS`、订阅模型 `API-equivalent estimate`/`N/A` 口径、`Cache Rate` 分母差异及 `/debug` 报告包隐私边界；同日补 `v19.8.13` / `v19.8.14` 新增 `/dose`（`model.supportsDoses` 门控）使正式版达 97 条；2026-12-28 补 v19.8.15：标 `/extended-context`「写持久设置」为 Outdated（改为仅当前会话覆盖、全局默认归 `/settings`）并补 `/reload` 与 `/reload keep` 扩展热重载；2026-12-29 补 v19.8.15 `/fresh` 6 类 Provider 状态、`/review` 22 条排除/大 diff/reviewer 子代理明细及 `/dose` 84 预设专文互链 | 2026-12-29 |
| [OMP Shake 机制](omp-slash-commands/shake-mechanics.md) | 无 LLM 外科裁剪：tool result + 消息内 ≥400 token 围栏/XML 块，散文骨架保留；protectTokens 16000/4000/0 三档、useless 豁免、toolCall 不碰、artifact 占位符可回收；`/shake thinking` 自 18.18.2 起保留原生重放轮次（`openai-responses`、`openai-codex-responses`、默认走 Responses 的 `openrouter`），冷会话按三条件回落，与 copilot-api 的 `belong` 剥除重试无因果；2026-11-28 补原地改写导致前缀截断的实测（102,728→51,527、下标 241 字节 294→133）与保温器未取消的缺口；2026-12-08 补 toolResult 与块区域的落写差异（块不设 prunedAt）及其对消息指纹对账 provider 的影响；2026-12-29 补 shake 四档递进（删垃圾→压骨架→整段折叠→仅手动带预算时裁长文/放宽保护区）、`/shake` 与 `/compact shake` 的 spotlightTargetTokens（默认 64000）预算差异、该配置项仅在 spotlightEnabled 时才在 TUI 可见的坑，以及 thinking/images 覆盖范围对照 | 2026-12-29 |
| [OMP Smolscan 机制：小模型挑原文、程序剪原文](omp-slash-commands/smolscan-mechanics.md) | `@smol` 小模型只返回保留的 cell 随机 6 位 key（可带笔记），程序据 key 从原历史直接剪原文拼新上下文，不经模型重写；cell 按 10,000 字符切分对话正文与工具调用+结果；超长工具输出二次裁剪用关键词正则 `[A-Za-z0-9_./-]{3,}`，纯中文不进入该层匹配；归档存 `local://<N>.log` 供找回；模型固定解析 `modelRoles.smol`，不查 `compactionModel`/`activeModel`；补压缩标记 `45K→77K` 的 `tokensBefore`（仅消息）/`tokensAfter`（完整投影）口径错位、短会话无缩减护栏与上游 #24033/#24078 状态 | 2026-12-29 |
| [OMP 命令的等价与不等价](omp-slash-commands/command-equivalents-and-semantics.md) | /fast /ultrafast /slow 只切 Provider 服务档位（priority/ultrafast/flex）不换模型；/branch 与双击 Esc 默认同一选择器但触发条件不同；/fresh 不重发、/retry 重跑失败轮次、F5 在途时中断重发；/queue 是 followUp，直接回车是 steer；/dirs 声明的多根进入系统提示并透传子代理；2026-12-20 补 19.8.6 带文字 `/compact <text>`（本机走 `soft`、`compactionModel`、前台、无主缓存可抗爆窗）与 `/handoff <text>`（`activeModel`、后台 `snapshot` 吃热缓存、超窗直报无回退）对照与选型；2026-12-29 补 smolscan/handoff/soft 三条独立模型选择路径订正（非共用模型）、三者产物本质对照、`soft` “locally” 措辞释疑、`/handoff --local` JSON 简报消费流程；同日补 v19.8.15 `/fresh` 6 类 Provider `close()`（含 OpenAI Responses `previous_response_id` 链式基线）、UUIDv7 轮换、当前模型上下文重发与按 Provider/缓存键决定的缓存命中边界 | 2026-12-29 |
| [OMP 会话内导航：/branch 与 /tree](omp-slash-commands/branch-vs-tree-navigation.md) | 同一会话文件内的 leaf 移动：`/branch` 回放当前分支最新约 600 条、`a` 展开全部、`f` 过滤、有兄弟分支时左右键导航兄弟条、草稿覆盖编辑器、固定不摘要；`/tree` 五档过滤（`default` 隐藏 `model_change` 等簿记条目）、草稿仅在编辑器为空时回填、摘要受 `branchSummary.enabled` 控制默认关、`ask` 结果重答；双击 Esc 空编辑器按 `doubleEscapeAction` 默认 `rewind`；与 `/fork`、`/resume`、`AgentSession.branch()` 的边界；2026-12-06 补 19.4.6 分支图不再把 usage/sampling/extension state 计作分支 | 2026-12-06 |
| [OMP /schedule 的存储与投递生命周期](omp-slash-commands/schedule-lifecycle.md) | 一次性延迟投递而非周期任务；时长/时钟/额度重置三种取时；待发送列表落会话文件；计时器 unref 不阻止退出，退出期间不触发，恢复后有界面才武装、过期立即补发；忙碌 2 秒重试与重置后 30 秒宽限 | 2026-12-01 |
| [OMP `/dose` 神经元激活 Steering 机制与预设清点](omp-slash-commands/dose-neuron-steering.md) | v19.8.13 引入、v19.8.15 核实的 `/dose` 神经元干预命令：坐标与预设缩放语法、仅 `/dose off` 免 `supportsDoses` 门控、会话持久化与按 `modelId` 隔离、`params.steering` 透传、side capture 继承与常规子代理不继承、缓存重建代价；`meta/muse-glimmer-1.5` 84 个预设（74 单神经元 + 10 双神经元；20 个经高思考档位验证、`scientist` 在 `medium` 及以上无限思考、63 个未在高档位验证） | 2026-12-29 |

## omp-ttsr

OMP TTSR 流式行为护栏、Extension 分层与上下文处置。

| Article | Summary | Updated |
|---------|---------|---------|
| [OMP Extension 与 TTSR 分层防护](omp-ttsr/extension-and-ttsr-layering.md) | schema、tool_call extension 与 TTSR 的职责边界；TTSR 两类规则（流式条件 vs `question` 判定）的适用范围 | 2026-10-08 |
| [TTSR keep vs discard](omp-ttsr/keep-vs-discard.md) | 命中规则后保留或丢弃错误上下文的证据与取舍 | 2026-08-26 |
| [OMP TTSR 与 /omfg](omp-ttsr/ttsr-and-omfg.md) | TTSR scope、配置、生命周期、规则生成与实测边界；deferred 注入竞态；2026-11-22 补规则级 interrupt/repeat、alwaysApply 分组及插件规则加载 | 2026-11-22 |
| [OMP 社区 TTSR 规则资源与筛选](omp-ttsr/community-rule-packs-and-selection.md) | 公开 TTSR 规则仓库的 stars、最后 push、规则形态与适用限制；优先阅读来源；omp-kit-companion 的 Git 插件安装与本地筛选（2026-12-07 更新至 `0.2.177` 45/14；2026-12-29 再更新至 `0.2.228` 48/14，18/18 扩展、7/7 技能、15/29 规则禁用，并链接全量盘点专文） | 2026-12-29 |
| [omp-kit-companion 0.2.228 资产清点、筛选清单、/conveyor 架构与禁用依据](omp-ttsr/omp-kit-companion-inventory-and-filtering.md) | 7 类目录资产自动发现边界；浮动 Git 依赖两次漂移（`0.2.145`→`0.2.177`→`0.2.228` 漏网 `kit-seat`、`kit-agent-address`、`kit-frontend-readiness`）；29 条规则 14 留 15 禁与 18 个扩展全禁用依据；`/conveyor` 六工位确定性流水线架构、本机缺依赖核实与 Toyota TPS/Jeffrey Emanuel 出处核查（0 命中 Steve Yegge）；2026-12-29 `./pull.sh` 与 48/14 及 `seat/records/` 验证边界 | 2026-12-29 |
| [OMP TTSR 判定机制与 question 规则](omp-ttsr/ttsr-and-judge.md) | 流式条件匹配与 `question` 事后 judge 判定两条独立路径、`ttsr.judge` 三值、超时与代际切换及 `omp ttsr test` 跳过边界；2026-12-24 标 `typesafe-zen/jev-1.13` 旧配置为 Outdated，更新为 `/home/cpf/.omp/agent/config.yml` 首选 `copilot-api/microsoft-decision-1-1` 与回退链 | 2026-12-24 |
| [TTSR 规则可靠性与误报案例](omp-ttsr/rule-design-and-false-positive-cases.md) | 文本匹配与实际验证的区别；无效测试提醒；remnic 放弃广泛检测的合法代码案例；验证检查范围与 429 Retry-After 边界；2026-12-08 补正则锚点写窄导致的漏报与整段门禁在混合内容下的歧义；2026-12-24 补 `block-cya-and-br.md` 末项正则放宽为「不代表所有场景」与事后提醒措辞对齐；2026-12-27 补 `no-git-commit-without-explicit-request.md` 数据库误拦、`tool:eval` 序列化转义与纯注释空参边界（commit `f3e0464ca2`，70/70 双负载通过）；2026-12-28 补 web-search-mix-providers.md 的 scope 收窄（防重复打断死循环）、正文不硬编码 provider 名单的防锚定设计，及三处正则修复 | 2026-12-28 |

## personal-knowledge

个人资料采集、检索、RAG 与隐私边界。

| Article | Summary | Updated |
|---------|---------|---------|
| [浏览历史 RAG：Hister 的能力与边界](personal-knowledge/browser-history-rag.md) | 浏览历史和文件的 Retrieval、MCP 接入及旧历史重抓取限制 | 2026-09-01 |

## prime-agent

Prime Agent 的功能、技术实现与第三方评价。

| Article | Summary | Updated |
|---------|---------|---------|
| [Prime Agent 社区 Reception](prime-agent/prime-agent-community-reception.md) | 第三方评价、benchmark 与争议 | 2026-08-30 |
| [Prime Agent：功能与配置总览](prime-agent/prime-agent-overview.md) | 核心架构、主要功能、配置和与 OMP 的关系 | 2026-08-30 |
| [Prime Agent 技术实质](prime-agent/prime-agent-technical-reality.md) | RLM、Continual Harness、CRUD 与持久运行时的源码验证 | 2026-08-30 |

## prompt-caching

Provider prompt cache 的命中条件、cache key 路由语义、TTL 与隔离边界。

| Article | Summary | Updated |
|---------|---------|---------|
| [Prompt Cache：前缀匹配与 cache key 的真实分工](prompt-caching/cache-key-and-prefix-matching.md) | 前缀精确匹配是命中必要条件；key 是概率性路由提示，不制造不保证命中、非安全边界；2026-11-28 补账号归属与 x-interaction-id 60 次对照（固定与轮换无差异）；2026-12-20 补 OMP 19.8.6 GPT-5.6+ 显式静态头断点省略 `prompt_cache_key` 与 Copilot `/responses` 跨会话命中 3,553/3,566 实测 | 2026-12-20 |
| [Gemini 3.8 Flash 经 Copilot 的缓存归零与恢复](prompt-caching/gemini-38-flash-copilot-cache-drop.md) | 暂停约五分钟后缓存归零、下一轮恢复的直连后端复现与逐跳排除；归因倾向 Google 缓存策略，接入路径未排除 | 2026-10-19 |
| [Gemini 4 Argon 上下文缓存：隐式缓存的掉点现象与社区反馈](prompt-caching/gemini-4-argon-copilot-cache-drop.md) | Argon 仅支持隐式缓存且不支持显式缓存；社区报告经 OpenCode Go、AI Studio、Vertex AI 直连均存在缓存命中不稳定与掉点；用户因额外费用投诉；本机 copilot-api 对 Gemini family 自动补消息级缓存标记（2026-11-28 起为四标记逆扫），同账户成对对照无稳定收益，跨账户同正文请求会互相命中；2026-11-28 字节级取证 115 条请求/110 组配对/4 次严重掉点，3 次首改位置为 tool 内容、1 次纯归零无改写；缓存跟随账号，交互标识无影响，跨账户共享缓存的判断撤回 | 2026-12-21 |
| [Copilot 网关 cache retention 字段实测与保温触发条件](prompt-caching/copilot-gateway-cache-retention-forensics.md) | 8787 Responses 通道 7 个成功响应模型的 prompt_cache_retention 回显（6 GPT `24h`、mai-code `in_memory`）；gpt-6-luna 单模型双请求 usage 从写入转命中（cache_write 4853→cached 4853），TTL/账单/字段来源未验证；OMP cacheWarming 对无 promptCache 声明的自定义模型不触发，固定 `long: 86400` 首次调度即触发一小时安全窗停止；2026-11-28 补 openai-codex 移除；2026-11-28 补 gpt-6.1-sol 间隔统计（6,612 条记录、56 对长间隔样本、干净样本 22.038 分钟命中 0.9924 与 51.5967 分钟归零）；2026-11-28 已为 5 个现役 GPT 补上 promptCache 1500 并启用保温 | 2026-11-28 |
| [OMP 缓存保温的调度、门槛与实测边界](prompt-caching/omp-cache-warming-tuning.md) | promptCache 按寿命 90% 触发、30 分钟闲置上限、2,000 秒以上不运行；宿主链路 7 次连续命中 102,728 tokens，直连后端首发未命中计费 0.038708；费用门槛只拦后续请求 | 2026-11-28 |
| [copilot_cache_control 的选点规则与 Gemini 适用性](prompt-caching/copilot-cache-control-breakpoint-placement.md) | 显式断点与隐式前缀匹配的机制差异；各代理项目的断点放置模型（启发式、逆向贪心、Token 权重）；边界状态解耦与前置配额守卫等网关实现约束 | 2026-11-28 |
| [OpenAI GPT-5.6+ 显式缓存断点、Copilot `/responses` 实测与子代理 Fanout](prompt-caching/openai-explicit-breakpoints-copilot-and-fanout.md) | `sharesPromptCacheHead` 与 `openAIEndpoint` 自动推导边界、`task.promptCacheFanout` 领跑机制与 `HEAD_FRESH_MS=25m`、`copilot-api` 原样透传与 `x-session-id` 优先级；直连 `api.business.githubcopilot.com/responses` 3 组实测（无 `prompt_cache_key` 命中 3,553/3,566、费用降 91%、`prompt_cache_options: explicit` 将尾写压至 0、1.25× 固定写价）；必填 `supportsDeveloperRole: true` 暗坑与本机 6 个 GPT-6.x 单模型启用校验 | 2026-12-20 |
| [Gemini 4 隐式缓存：官方规则与四模型实测现状](prompt-caching/gemini-4-implicit-caching-status-and-rules.md) | 四款 Gemini 4 仅支持隐式缓存（4,096 门槛、95% 折扣、SSD 持久缓存，ZDR 项目除外）；官方四段序列化顺序、2,050 尾窗与六类 cache breaker；2027-01-12 起 1.25× 写价与 5 分钟 TTL（Batch 暂不适用；AI Studio 与 Vertex 口径在 Carbon 上不一致）；11-21 补丁后仍复现的 XHigh 交替掉点、Carbon 15 秒瞬掉、Helium 长间隔掉点（#2712 以 ≥50% 计命中）与回溯命中；本机 32 条 Neon 记录；Argon 已弃用；2026-12-22 补付费档 0.1x TPM 通知邮件（Status: Disputed，官方 rate-limits.md 仍写 1:1）及 $10 credits 适用、不涉及 agy 与网页池边界；2026-12-27 扩样本机 275 条 Neon xhigh 统计（15 次活跃跌落 + 8 次 >5 分钟过期烧 $7.58 占总账 28.5%，多次隔 12–80s 跌回后下轮自愈）并补论坛 #207624 12-04 SSD 上线后 12-14 仍复现、12-17 员工继续排查进展；2026-12-31 补 12-24 至 12-30 Neon 对 Astra 大面积掉缓存分桶（5.4% 贡献 52% 未缓存输入 vs 0.24%、22% 归零/62% 停 39K–45K/92% 同账号/95% 下轮恢复）及论坛 #203273/#203761/#203824 实证 | 2026-12-31 |

## keyboard-input

键盘驱动指针控制、窗口与 tab 切换、输入重映射工具。

| Article | Summary | Updated |
|---------|---------|---------|
| [Keyboard-Driven Pointer Control](keyboard-input/keyboard-driven-pointer-control.md) | 三条机制路径区分、工具矩阵、Capslock 与 Windows 方案 | 2026-09-03 |

## container-images

容器镜像的 shell 选择、构建缓存与拉取时的层复用。

| Article | Summary | Updated |
|---------|---------|---------|
| [容器镜像中的 shell 选择与镜像层复用](container-images/shell-selection-and-layer-reuse.md) | 按调用方式判定解释器；`/bin/sh`、shebang 与 Bash POSIX 模式；末尾新增层的构建缓存条件；拉取时按层 digest 复用本地内容 | 2026-11-21 |

## software-factory

AI software factory 的概念判据、部署形态、真工厂短名单、机械关卡参照与一线实战案例。

| Article | Summary | Updated |
|---------|---------|---------|
| [AI Software Factory 概念与真工厂短名单](software-factory/ai-software-factory-landscape.md) | 判据五要素（输入标准化、工序固定、程序或人判定、失败可退回、可度量）；四类部署形态；三千星以上短名单 OpenHands 92184、Multica 54233、Superplane 8379、Mission Control 6410（2026-10-29 API）；关卡只到 guardrail/Aegis/review gate 一层；关联 roboomp 工作流专文；2026-12-09 补 Multica v0.14.3 31 CLI、两道权限门、runtime 不自动转移、估算成本、根许可证商业限制与未合并 PTY/diff PR 边界 | 2026-12-09 |
| [Factory Gate 参照标准](software-factory/factory-gate-reference.md) | Goossaert 七阶段（grill→apply-docs→plan→atdd→implement→review→review-correctness）与 gate 检查清单（red-confirmation、hermetic-verify、mutation 下限、forbidden-patterns、testing-the-judge）；max_retries=3 后 flag for a human | 2026-10-29 |
| [Verification Engineering：六级完成度与 maker/checker 工作流](software-factory/verification-engineering-levels-of-done.md) | distort 六级完成度（level 4 附证据才能停止阅读）、maker/checker 分工与 3 轮上限、CHECKS.md 七项检查实例、六症状/七错误/五步；809→10,926 的 PR 说法与 Lauren Tan 本人 1,000–2,500 口径冲突（Status: Disputed）；2026-12-12 补证据包、防作弊与跨模型评审边界；2026-12-20 补 11 月演讲个人 3,000 / 团队 11,000 / revert 约 0.5% 口径注记（维持 Disputed）；2026-12-31 补英湃科技文章作为 3,000/11,000/0.5% 第三独立公开来源及 Grok Bot Dune 架构边界细节 | 2026-12-31 |
| [roboomp：自托管 GitHub 维护流程](software-factory/roboomp-github-maintenance-factory.md) | GitHub 事件、OMP 会话、Issue 与外部 PR 工作流、Bun 检查及跳过条件、#19164 历史处理；2026-12-31 补独立仓 `stencil-hq/roboomp` 的 8 常规 + 2 轻量双槽并发池、三容器零 Dockerfile 部署（`robomp`/`gh-proxy`/`compile-cache`）、`--untrusted-project` 双用户 PR 沙箱、只读 release sentinel 与网关临时中继 token，旧断言标 Outdated | 2026-12-31 |
| [Anthropic Agent Ensembles：动态多 Agent 组织、物理边界、分工机制与同类舰队对照](software-factory/anthropic-agent-ensembles-and-fleet-organizations.md) | METR 2026-12-22 驻场报告（中文「智能体小组」、内部原名隐去）、四层结构与 Checker/Auto Mode 边界、每组专属 VM + Scion 目录级权限解耦、同模型分工三要素（上下文/工具权限/排他所有权，Sonnet 5.5 重复执行 69%→0%）与官僚/级联事故、Ensemble 与 Dark Factory 双轴分界，以及 OpenAI/DeepMind/Cursor/Stripe/Ramp 与 Paperclip/Gas Town 等对照 | 2026-12-31 |
| [dori-superagent 与仓库维护多会话编排对照](software-factory/dori-superagent-and-repo-maintenance-orchestrators.md) | `sisyphuslabs/dori-superagent`（SUL-1.0 非 OSI、双形态、4,600 行零依赖 TS、`herdr`/`hc` 双运行时八步热迁移、防打断收件箱、`Done =` 六信号验收、只读沙箱 `head SHA` `CLEAR` 回执与 `omo` 强耦合点）、OMO 多 Bot 身份（`doribot-ai`/`sisyphus-kanye-po[bot]`/`OMO_BUNDLE_BOT`）与 `omo-relay-daemon` 辨析，及与 DeepSeek `dsh-superagent`/Composio/OpenAI Symphony/OpenHands Resolver/Claude Ship 三路线对照 | 2026-12-31 |
| [Phodal 的 Loop 软件工厂](software-factory/phodal-loop-software-factory.md) | Coding Agent 通用化后的瓶颈迁移；Loop 与软件工厂定义；Managed Agent；任务、职责、项目三种上下文；Spec 生产订单；验证、指标与自治闭环；观点文章边界 | 2026-12-03 |
| [软件工厂应该低产出：Goedecke 的判断力优先论](software-factory/low-output-volume-software-factory.md) | 反对“工厂必喷代码”的默认框架：100x/1000x PR 焦虑、一次性迁移波峰、高价值改动约两千行、好产品瓶颈在品味与判断力；理想形态内部多写、对外一天一个小而对的 PR；2026-12-12 补 Ryo Lu 访谈（软件工厂 vs 文艺复兴）与《敏捷这次真的死了》（Value-Loop-Trust、Impatient Programming）二手观点对照；2026-12-20 补 Poteto Pyramid 专文交叉链接 | 2026-12-20 |
| [Software Factory 防 Slop、验证边界与 Trash Mountain 教训](software-factory/software-factory-slop-and-verification-limits.md) | 综合 Dex Horthy（Slop Code Bench 16.3%、12 条实践、Anti-Slop Manifesto）、Armin & Mario（Lean 形式化验证局限、跨模型对抗审查、回路里的人）与 Steve Yegge（Wyvern 日产 50–100 功能、Trash Mountain、over-fencing、每两月重建）；2026-12-19 补 RPI→QRSPI 演化、状态机控制流、KV Cache 10x 惩罚与 Hooks 扩展性、Uber 70% 杂活/AutoCover/6x 账单、CodeScene 9.5 vs 5.15（厂商口径）与红/绿 TDD 边界；2026-12-20 补 Poteto Pyramid 专文交叉链接；2026-12-27 补《No AI Slop Manifesto》第 17/18/20 条免审与按风险抽审边界核对（1,869 签名） | 2026-12-27 |
| [面向 Agent 的语言演化与人类代码审美分裂](software-factory/agent-native-languages-and-human-code-schism.md) | Armin Ronacher（2026-12-13）：Go→Rust 迁移与编译痛点、Astral Ohm（>2x/~50%）与 Anomaly Blood（营销口径边界）、Oracle 爬坡、Astra 6.3 面向 agent 的代码审美分裂与 Zig/Bun 开源社区分化；2026-12-28 补 Blood 开源实情（v0.0.25/5,288 commits/std.Unsafe/package.blood）Outdated 标注；2026-12-29 补 12-27《Endings and Beginnings》转向编译验证瓶颈及 2026 开源维护者四类分化一手核查（Yorik/Battley/Pico CSS/Stoakes/Sorhus/Kahn/Stenberg/Morten 排假与拥抱对照组） | 2026-12-29 |
| [AI 网络攻击与传统企业的灾备工程护城河](software-factory/ai-cyberattacks-and-disaster-recovery-moat.md) | Sean Goedecke（2026-12-13）：16 世纪火炮类比（700% 防御预算）、Woolworths $150M 损失与 Terraform 4 天宕机、大英图书馆三年未恢复、$1,000 攻击集群推测与常备灾备工程团队护城河；2026-12-19 补 Linux 内核日均 33 CVE/-7 天攻击窗/Mythos 79 报实审（24/14/3/15）与代理脚手架 PITAX 分类 | 2026-12-19 |
| [Claude Code 团队验证体系与 39 项可靠性核对表边界](software-factory/claude-code-team-verification.md) | Addy Osmani（2026-11-16）：约 90% 代码由 Claude 编写与审查、结构化文件生成独立 grader 最高 +10 points；E2E（verify skill + Feature Map）/属性/差异三类测试；3 轮自修升级、`REVIEW.md` base 分支隔离、commit gate 三态与 2 次拦截逃生阀、三阶段召回评测与漏网 bug 转规则双通道；39 项可靠性核对表仅公开 `--resume` 1 条例证与多渠道核查边界 | 2026-12-17 |
| [Poteto Pyramid（v1→v2）与软件工厂高信任循环](software-factory/poteto-pyramid-and-software-factory-loop.md) | Lauren Tan 概念框架与白板图（非官方 skill，区分两个第三方同名仓库）：2026-10-16 四层 → 2026-11 五层（formal, empirical）→ 2026-12-10 直播 v2（五层、成本红箭头、formal, runtime）；Dune/Bombadil/TLA+/Lean 例证、底部两层上下文与 eval/薪资成本、trigger+loop 与 buyhards 顺序；含二手转录与无对照实测数字边界；2026-12-30 补三个 Elemental Skills 交叉链接 | 2026-12-30 |
| [The Pragmatic Engineer 2026 征文合集：82 篇一线 AI 工程实践全景](software-factory/pragmatic-engineer-2026-essay-challenge.md) | 总冠军 Neil Kakkar（Tano 11x PR 口径、巴林第纳尔/25 GB 锁表/重复打款三次事故、revert 率陷阱与节奏控制）+ Part 1/2 共 27 国 82 篇人类投稿与六大分类冠军全景、Meta 事故数据、Framer/Broadwise/Dolby 反例、7 条共性总结与样本边界 | 2026-12-23 |
| [Blend Supply 与 Twill 软件工厂深度剖析：Dark Factory 边界、四步除根防线与存量改造](software-factory/blend-supply-and-twill-software-factories.md) | 两座实战软件工厂对照：Blend Supply 基于 `omp` + GitHub Actions 的三条闭环、Gherkin `work packet`、Slack judge 与 Codex 套娃烧额教训、6 仓/10 万+ SKU/四套件底座与 Dan Shapiro Level 5 Dark Factory 及 Creatuity 外包事实边界；Twill 2 人 4 月逃离无代码、三终端编排、1 周复刻清单、四步除根法（ID 类型化、`Cents`、`sqlc`）、变异测试、9 月 779 PR/1 次热修复与存量团队 4 项改造抓手 | 2026-12-23 |
| [The Pragmatic Engineer 2026 年度全景、实战切片与可执行做法](software-factory/pragmatic-engineer-2026-landscape-and-actionables.md) | 2026 年终六大主线与 11 篇可读/付费墙截断边界；1968–2026 软件工厂史与 Dark Loop 分界；OpenAI 九步软件工厂与 Codex Rust/五步状态机架构；Inference 三步选型（每任务成本/93%–102%/TTFT 与冷缓存）；Optiver 自营交易 build-and-own/PG Feed 参照；4 组可直接执行做法与 2 处原文日期勘误 | 2026-12-23 |
| [Atlassian Living Factory、Teamwork Graph 与 AMP 多人协作框架](software-factory/atlassian-living-factory-amp-and-teamwork-graph.md) | Mike Cannon-Brookes 否决 Dark Factory 主张 Living Factory 与通宵误差雪崩复盘；万人组织 CI/环境拥堵与 DX AI SDLC Index（227 家 69.7% vs 500+ 家/34 万+ 工程师双口径、10 月留存率边界）；Teamwork Graph 2500 亿对象全客户开放与 `twg` CLI vs Rovo MCP 计费权限；Story Factory 与收购 Browser Company（SEC 4.883 亿美元净对价）；AMP 三层非线协议框架与 FY26 10-K 13,301 员工勘误 | 2026-12-27 |
| [Blood 与 Rattle：AI 时代两门新系统语言的工程验证与形式化证明路线](software-factory/blood-and-rattle-agent-era-systems-languages.md) | 2026-12 开源对照：Anomaly Blood（v0.0.25、17.8k stars、5,288 commits，0.2s 增量检查、needs/provide、std.Tape 缩减与 verify、Wasm 小 25%–27%、std.Unsafe 与 7 条 GHSA、BVR-41/CSV/Sulat 复测及 Blood Hex 公测）vs Anthropic Rattle（33.9k stars、单提交研究预览、MIR+AnTT 自举 O3 后端、zlib 预热 1.5x/冷态 4 KB 慢 3x–5x、7 层 TCB 与 #221 审计） | 2026-12-28 |

## software-testing

软件测试中的 mutation testing、test oracle、invariant、mutant 分类、分布式系统的确定性模拟测试（DST），以及发布资产与镜像的逐项验收。

| Article | Summary | Updated |
|---------|---------|---------|
| [Mutation testing、test oracle 与 invariant](software-testing/mutation-testing-oracles-and-invariants.md) | 变异测试机制、oracle 关系、invariant 的位置、等价 mutant 与结果解释边界；客户端操作历史作为分布式系统的一致性 oracle；2026-12-01 补变异作为形式化验证门槛 | 2026-12-01 |
| [pstack 形式化验证工具链：TLA+、TLC 与 statechart](software-testing/pstack-formal-verification-tla-tlc.md) | 三档工具路由；项目本地 verify 技能与 sync commit；TLC 1.7.4 与单 worker 重跑、100,000 状态上限、500 状态绘图预算；视图模块与 breaks/mayBreak；语料计数 76/192、56/142、5/4、2/1；与属性测试、定向变异的分工；2026-12-06 补 Lean 4 四类产物与 `--view` 三条可靠性规则 | 2026-12-06 |
| [Deterministic Simulation Testing：单线程 Tick 驱动与故障重放](software-testing/deterministic-simulation-testing.md) | 灰色故障与真实集群复现的两层障碍、四类不确定性接管、Tickloom 的 Tickable/SimulatedNetwork/按 tick 超时、种子化故障注入与时间快进、文件系统 visible/durable 崩溃模型、TickCompletableFuture、六条规则与三层 fitness function、消息级与字节级模拟边界、应用层与 hypervisor 层路线 | 2026-11-18 |
| [发布资产与镜像的验证方法](software-testing/release-artifact-verification.md) | 从 release `tag_name` 构造资产 URL；HEAD 探测与版本检查分工；原始 CI 日志逐项 PASS/FAIL；按平台和 manifest digest 对照测试与发布产物；2026-11-30 补测试失败会跳过打包与冒烟、此类包只能自行解压验证，以及草稿阶段上传后回下载逐字节比对与公开 SHA-256 | 2026-11-30 |
| [OMP 扩展测试与本地质量工具链的五个实际约束](software-testing/omp-extension-test-tooling-pitfalls.md) | 宿主真实加载器与 `ExtensionRunner` 构造上下文；Bun LCOV 的 `SF:` 带 `?mtime` 查询键导致覆盖率 0% 与 CRAP 虚高；覆盖率文件须落在 `target/coverage` 或 `coverage`；变异测试必须与变异副本加载同一份源码，存活位点用于定位未覆盖分支；同一扩展只加载一侧守卫时另一侧零覆盖（read 分支逐候选 catch 吞掉接口漂移异常），需两侧成对断言；2026-12-14 补 Python 侧 `Path(__file__).resolve()` 穿透 mutator 符号链接目录覆写导致 0% 击杀的实测对照；2026-12-19 补 Bun 1.5.0 下扩展测试直引 OMP 源码 `legacy-pi-compat.ts` 命中 `#23416`（`Export named 'streamSimple' not found`）的运行时约束 | 2026-12-19 |
| [终端颜色与日志断言的测试确定性](software-testing/terminal-color-log-assertions.md) | 环境自适应着色与日志精确断言的耦合风险；测试非确定性成因；真实 PTY 与环境重置的复现方法；断言解耦、入口统一设置与专项覆盖的治理策略 | 2026-11-28 |
| [PBT、差异测试与 Golden Fixture 工程实践](software-testing/pbt-differential-testing-and-golden-fixtures.md) | PBT 工具框架（fast-check/Hypothesis/proptest/jqwik）与差异测试 oracle 思路的层次分工；四类迁移粒度选型；shrinking 自动缩减与 jqwik 写法；删旧代码后的 Git worktree 单用例归因；golden fixture 三类来源、防锁入旧 bug 纪律、四把覆盖度尺子（分支覆盖率/变异测试/业务矩阵/线上长尾）与录制/回放分离 | 2026-12-17 |

## technology-radar

行业技术雷达的版本结构、环位口径与条目留存规则。

| Article | Summary | Updated |
|---------|---------|---------|
| [Technology Radar 的结构、留存规则与 Vol 33–35 Adopt 清单](technology-radar/radar-structure-and-adopt-lists.md) | 四象限四环口径（Vol 33 用 Hold）；Vol 35 共 117 条与各象限环位计数、四个主题；三版 Adopt 合计 12/17/11 与逐条清单；FAQ 的一期留存规则与归档不更新；content negotiation、象限 summary 页、PDF 环位目录块三种取数方式；同一 URL 的 Tavily 版本差异（原因未查证） | 2026-11-04 |

## terminal-multiplexers

浏览器/终端复用器的前端编译模型、workspace 抽象与侧栏机制。

| Article | Summary | Updated |
|---------|---------|---------|
| [ttyd xterm.js 渲染色块与渲染器选择](terminal-multiplexers/ttyd-xterm-renderer-corruption.md) | 色块症状与 WebGL 字形缓存损坏机制、三渲染器选择对比（webgl/canvas/dom）、本机 RTX 3050 + Chrome 156 事实链、Chromium 两条 workaround 无 driver_version 区间的结论、驱动 580.88→621.14 升级路径、enableSixel 待验证分支 | 2026-11-07 |
| [ttyd 前端编译模型与 xterm 版本锁定](terminal-multiplexers/ttyd-frontend-compilation.md) | 前端编译与版本锁定、剪贴板定制、图形协议；链接到用户认可的完整 Tokyo Night Storm 配色 URL | 2026-11-01 |
| [tuios workspace 与 session rail](terminal-multiplexers/tuios-workspace-and-sidebar.md) | 七种侧栏内容及 spacer；Agent 显示、命名报告 #1384/#1388、v0.12.1；普通输入与复制模式翻页、鼠标处理边界 | 2026-11-01 |
| [TUIOS Web 与安装升级](terminal-multiplexers/tuios-web-and-updates.md) | Web 独立运行、安装与认证、持久化；WebTerm 渲染、进程祖先与浏览器入口区分、Kitty 图片输出；TUIOS Web 字体实际匹配未测；2026-11-16 补 sip 单边依赖与抽离时间线（tuios 本体无 sip、tuios-web 固定 sip v0.10.0）、0.13.1 升级语义（0.12.1 需一次 restart-server、之后 daemon upgrade 免重启）与默认变化（cell frames、OSC 133、limit_reached、hook 直连）、uv-bun 第 3 段已覆盖 tuios（旧「未覆盖」句标 Outdated）；2026-12-27 两个二进制迁入 mise | 2026-12-27 |
| [TUIOS 配置与用户体验](terminal-multiplexers/tuios-config-user-experience.md) | 配置机制与交互取舍；24 项调整后用户选择关闭鼠标跟随，仅来源更新；标题目录与其他既有配置保留 | 2026-11-01 |
| [TUIOS 配置项全表（0.12.0）](terminal-multiplexers/tuios-config-reference.md) | 271 路径默认值、允许值及来源当前值；鼠标跟随关闭，暂停键移除；版本基线与当前选择分别记录 | 2026-11-01 |
| [TUIOS Tape 自动化与项目 tape 信任边界](terminal-multiplexers/tuios-tapes.md) | 录制式与项目 tape 的区别、七个子命令、路径加 SHA-256 双要素信任、四个资格条件、三种 autorun 模式行为、auto_review 与 show_status、头部与正文指令、Scope 语义、安全属性 | 2026-10-31 |
| [ttyd Tokyo Night Storm 配色链接](terminal-multiplexers/ttyd-tokyo-night-storm-theme.md) | 用户认可的完整可复制 URL，字号14、完整调色板、Maple 字体继承、默认色与 ANSI/RGB 分层 | 2026-11-01 |
| [浏览器终端链路的剪贴板路径](terminal-multiplexers/browser-terminal-clipboard-paths.md) | 浏览器粘贴事件与 TUI 自读的分流；ttyd / OMP 的 `WAYLAND_DISPLAY` 修复；sip v0.10.1 Worker engine 转发 `Ctrl+V` 的例外；OMP 串行读取对照、OpenCode 读取入口与 Senpi PowerShell 回退耗时；Herdr WSL2 的 OSC 52 复制及 WSLg / `xclip` 桥分工 | 2026-12-29 |
| [Go 与 sip 安装升级](terminal-multiplexers/go-and-sip-install-upgrade.md) | 历史：Go 不归 apt 管与官方 tarball 升级路径、GOTOOLCHAIN 后续更新机制、go install 安装 sip 到 ~/go/bin 与 uv-bun 集成；2026-12-27 补本机运行 v0.10.1 核验（`--version` 显示 `dev` 需看 `go version -m`、上游仅打 tag 无 Release 对象）及 v0.10.0→v0.10.1 三项修复（触屏软键盘策略、单网卡绑定 Host 校验、托管 CA Name Constraints）；本机 sip 迁入 mise，服务下次拉起走 shim；2026-12-31 补 Go 迁入 mise 托管、shell 与 systemd 的旧 PATH 清理，以及用运行进程的实际二进制核验 sip 版本 | 2026-12-31 |
| [sip v0.10.0 使用参考](terminal-multiplexers/sip-v0.10.0-usage-reference.md) | 三处入口优先级、CLI 与设置面板、Apply 重连结束旧 shell、字体名称与实际字形差异、Chrome Console 临时使用 Maple（限 xterm 系渲染器）、OSC52 与渲染器；2026-11-20 补六种渲染器的终端核心与绘制方式对照（Worker engine 为 libghostty-vt WebAssembly + Worker 内绘制）、Worker engine 在焦点重设期间保留鼠标松开、Worker engine 的字体集合分工、Kitty 支持与证据边界；2026-11-21 补传输与渲染回退顺序、18 种选项组合、QUIC 可靠流与实际状态；2026-12-16 补休眠重连状态复位与 Maple NFM 引用；2026-12-16 补 --font-family 逗号占位前缀持久化宿主字体（Worker engine 与 xterm.js 路径共用）与刷新/重启自动生效结论；2026-12-18 核实本机二进制为 v0.10.1，补 Worker engine `Copy on select` 鼠标追踪/`Shift` 边界与 OSC 52 写入链路；2026-12-29 补 v0.10.1 Worker engine 的 `--ctrl-v-to-program` 例外 | 2026-12-29 |
| [ttyd 与 sip 并存部署](terminal-multiplexers/ttyd-and-sip-side-by-side.md) | 7681/7682 双服务进程树归属、herdr 环境变量隔离、入口切换；sip 最终 ExecStart 含逗号占位 --font-family 持久化宿主字体与 \033c 启动前复位；两份服务均为 KillMode=process，2026-12-16 实测重启 sip 后 6 个 herdr/omp 进程存活、WS 首批输出 1b 63；2026-11-28 复核双服务随启动自动拉起、pid→会话映射与 OMP 跨 pane 迁移；sip.service 入口切到 mise shim，迁移时未重启 | 2026-12-27 |
| [焦点刷新期间的鼠标松开丢失](terminal-multiplexers/focus-refresh-mouse-release-loss.md) | 焦点进入时 Herdr 先清除再开启鼠标捕获，xterm 在该时序移除 document 级 `mouseup` 监听，松开丢失；随后滚轮走扩展选区分支，表现为选中文字。五组隔离对照（sip xterm、只重申启用、关闭焦点报告、ttyd 前端、Worker engine）、三步判定顺序、Worker engine 作为本机采用方案、滚轮步长 3→1、证据边界 | 2026-11-20 |
| [sip Worker engine 下使用宿主字体](terminal-multiplexers/sip-worker-engine-host-font.md) | Worker 把内嵌 JetBrains 按 firstFamily()/Id() 逗号切分出的首名登记进 self.fonts，页面 document.fonts 互相独立；2026-12-16 首选持久化方案为 ExecStart --font-family "'sip-ignore,x', 'Maple Mono NFM', 'Maple Mono NF CN', monospace" 加 \033c 复位后 exec zsh -l，隔离 Chromium 四组对照（PNG SHA-256 与 DOM 平台字体）证明与手动 setOptions 逐字节一致且控制台零错误，本机服务重启验收与 Windows Chrome 目视正常；旧“去掉 --font-family + 页面 setOptions”做法标 Outdated；机制说明、Maple Mono NFM 宽 Nerd 图标修复、Go 包装器备选、回退命令、升级失效边界 | 2026-12-16 |
| [sip 休眠重连后的终端状态残留](terminal-multiplexers/sip-reconnect-terminal-reset.md) | 休眠或断链自动重连到新 PTY 时只重置指针形状、未复位终端模式，旧 Herdr 模式把鼠标与按键报告灌入新 shell 造成乱码；复现、`printf "\033c"; exec /usr/bin/zsh -l` 启动前方案、`KillMode=process` 保留 Herdr/OMP、证据边界与 sip issue #21 | 2026-12-16 |
| [Herdr 与 Tern：agent 侧栏与对象层级](terminal-multiplexers/herdr-tern-agent-sidebar.md) | Herdr 0.9.5 的 Spaces/workspace 与独立 Agents 区；Tern 的 space=session、window 与 daemon 分工；当前 Web 竖向侧栏按 tab 成行、双 pane 仍一条记录，以及 Peek、Mission Control、attention inbox 和增加 Web Agents 侧栏的路线与边界；2026-11-30 补状态圆点形状与 gruvbox 配色、done/idle 的 seen 语义，以及侧栏跨 Windows 虚拟桌面不可见的边界；2026-12-23 补开源源码核实的双导航栏互斥机制（html.tabs-v 下 .tb-tabs { display: none; }、单 session 隐藏 #tn-session-tab 与五大布局对照）；2026-12-24 补 CSS 插件实测：Tiles/Dock 下恢复 .tb-tabs 后仅镜像同一份 Tab 菜单，点击时两栏同步，左栏组头只折叠、+ 才 switch_space；插件已卸载，原生实现见上游 issue #591 | 2026-12-24 |
| [Yazi 配置参考与本机同步](terminal-multiplexers/yazi-configuration-reference.md) | v26.9.1 配置根选择、内置预设与覆盖规则、五项本机配置、dark/light 内置主题、YAZI_LOG 与 SFTP 边界、agc 同步入口 | 2026-11-22 |
| [Superlogical Rex 的 Web 访问边界](terminal-multiplexers/superlogical-rex-web-access.md) | 官方无内置网页终端，客户端为 Mac/iOS/Windows Beta/CLI；Rex Server `Web Client Origins`、`--websocket-origin-pattern` 与设备策略 `websocket_origins`；社区 `vinhthang/rex-webui`、`lexlapax/rweb`、`rcarmo/rexweb`、`pentaoa/rexweb` 的形态与边界 | 2026-12-29 |

## terminal-graphics

终端图像协议（SIXEL、Kitty graphics、iTerm2 IIP）在 ttyd、Herdr、TUIOS、OMP 中的支持矩阵与链路兼容性，含历史矢量协议全景、探测测试方法与 Tern TSP 专题。

| Article | Summary | Updated |
|---------|---------|---------|
| [终端图像协议支持矩阵](terminal-graphics/terminal-image-protocol-matrix.md) | ttyd、Herdr、TUIOS、OMP 协议能力与转换方向；新增 v0.12.1 WebTerm 链路和 PNG 演示，区分源码能力、工具输出与浏览器目视结果 | 2026-11-01 |
| [Tern Surface Protocol](terminal-graphics/tern-surface-protocol.md) | Tern 的 TSP UI 树绘制路径与 image 节点；kitty graphics 支持来自第三方插件声明（非官方）；SIXEL/iTerm2 未找到证据 | 2026-10-17 |
| [浏览器端 Kitty 图形终端](terminal-graphics/browser-kitty-terminals.md) | `ttyd` 锁 `@xterm/addon-image` `^0.8.0`（本机 1.7.7 为 `^0.7.0`）、0.9.0 发布包不含 Kitty 代码；四条浏览器端实现路线（xterm.js 叠加 kitty 图层的 `webterm`/`sip`、WASM 引擎的 `restty`/`ntwebterm`、多路复用器 Web 端 `tuios-web`、原生窗口投射的 `xpra`/Webtop+Selkies）；`terminal-browser` 的平台取帧分支、`t=d`/`t=s` 双路径与 `Presenter::Full`；2026-11-15 补查 Vercel Labs 与 Coder 组织：`wterm` 的 `@wterm/ghostty` 核心支持 direct Kitty PNG/RGB/RGBA、`ghostty-web` 的 Kitty 图形仍是开放 issue #197、`code-server` 集成终端无 Kitty；补齐 `ovis`（ghostty-vt 覆盖层 + `kitty-on-wasm.patch`）、`restty`（WebGPU 纹理）、`sshx`/`tabby-web`（无）、`textual-web`/`dinotty`（未确认）；附 18 行候选总表；全部未安装运行；2026-11-16 补 tuios-web 与 tuios 本体的依赖方向 | 2026-11-16 |
| [WebAssembly 在浏览器中的运行与显示](terminal-graphics/webassembly-browser-rendering.md) | WASM 与宿主、Worker，DOM、Canvas、SVG、图片输出及 WebGL/WebGPU；各语言编译与运行时路径；sip、wterm 与 Tern 实例 | 2026-11-21 |

## tern

Tern 终端、Web 客户端、插件架构、设置存储与维护工具。

| [Tern 升级辅助工具与验收边界](tern/maintenance-toolkit.md) | 官方资源校验、确定性构建、写流失败取消输入、真实 Windows Chrome 复现与重绘判据、checkJs 机械检查、CI 测试作用域、test:receipt、字体结构波动与 WSL headless GPU 边界、Bun 钩子预算、进程身份与托管服务、systemd 持久化、服务端 `/fonts` 字体投递、WASM 光栅化链路、web-daemon 与 token 轮换排障、0.9.28 名称登记缺失根因、登记构建与真实 Chrome 三分类、仓库技能脚本化入口、统一隔离字体检查、函数分析与失败实验留证据、0.9.30 原生名称登记和正式部署、原窗格与认证保持、0.9.32 按版本记录 `normalize` 与字体检查的可见字符前置条件、只留最新三版时 `artifacts/` 不可由 Git 恢复；2026-12-03 补 0.9.42 原版热切换升级、cgroup 风险与 `/proc/<pid>/exe` 身份核对；2026-12-21 标明工具与技能已退役（固定 commit `5128f5e4105e4d87f39015283e63af887383bb3d`）、公共检查抽离至 `repo-checks.yml`，并补 Tern 1.0.1 开源、原版热切、`#278`、`Repo checks` 14s 绿灯及会话自托管进程树约束；2026-12-23 补退役后并入 uv-bun（--tern-check/--tern-up、RSA 清单验签、tern restart 原地热切、回滚、11 例行为测试）与 1.0.1->1.0.2 真实 Dogfood 验收 | 2026-12-23 |
| [Tern 开源版功能全景与界面布局图谱](tern/open-source-features-and-ui-layouts.md) | 开源 main（8055aad / 1.0.3）与本机 1.0.2 版本分界；六组功能全景（kitty 内核、原生 prompt、daemon/QUIC/后量子、13+ 内置块与 Disassembler、omp/ACP/73 lenses/TSP/Luau、StencilKit）；四维 UI 布局图谱（Tiles/Rail/Float/Studio/Dock、横竖 tab 互斥源码依据、分屏与外围面板）及 Herdr 双栏对照；2026-12-24 补 dual-axis-tabs CSS 插件实测：Tiles/Dock 恢复横栏仅镜像同一份 Tab 菜单，点击两栏同步；左栏组头折叠、组头 + 才 switch_space；插件已卸载，原生路径与 issue #591 | 2026-12-24 |
| [Tern 官方文档地图](tern/official-docs-map.md) | 官方文档站 82 页结构、获取方式、九分区页数、七个示例插件与概念导航 | 2026-10-20 |
| [Tern 对象模型：包含关系、数量与生命周期](tern/object-model.md) | 核心对象定义、数量与包含关系、所有权、生命周期、进程拓扑实测与术语冲突记录；2026-12-23 补四层用户心智框架、Deck icon 源码结案（旧未验证标 Outdated）、Session/Space 与 Workspace 术语辨析及 1.0.2 parked 字段 | 2026-12-23 |
| [Tern 设置项全集](tern/settings-schema.md) | 0.9.4 二进制提取基线（已标 Outdated）及 2026-12-23 开源 main（8055aad / 1.0.3）配置分层（settings.json/state.json/access.toml）、Viewer/Host/Both 远程归属、退役旧键、五大 Layout 与 16 子结构增量全集 | 2026-12-23 |
| [Tern 命令透镜（command lens）](tern/command-lenses.md) | 透镜定义、认领流程、block/lens 分工与声明式认领的架构论证 | 2026-10-20 |
| [Tern 插件能力全集](tern/plugin-capabilities.md) | 九域能力清单、事件、动作形态、预算与容量表、生命周期、信任模型与示例配方 | 2026-10-20 |
| [Tern Surface Protocol 官方规范要点](tern/tsp-official-spec.md) | TSP 核心实体、三种 mode、握手、流控、驱逐、blob、主题、安全边界与 SDK | 2026-10-20 |
| [Tern 脚本与自动化面](tern/scripting-surface.md) | 控制端点、脚本三路径、命令域、状态导出与块类型脚本能力 | 2026-10-20 |
| [Tern 网页字体修改与版本迁移](tern/web-maple-font-rebuild.md) | 原版字体验收、descriptor 注入、0.8.3–0.9.26 版本证据、字体族更换与描述符结构波动、合并分配、`--bundle` 与 `--official` 资产装配、无 `--assets` 时 `/fonts` 按需投递与 WASM 光栅化、`settings.json` `font_family` 生效、历史字体替换流程退出当前部署、0.9.30 `FontSystem + 536` 查询与原生 `7844` 名称登记序列复用、0.9.32 同一序列换号复用（selector `14507`、append `32497`、normalize `30148`）与下载调用方按调用关系而非形状定位、真实 Chrome 冷暖验收和正式中文图标页面；2026-12-21 补开源源码对照（`add_fallback_data` vs `add_indexed_face`、`#278`）、浏览器侧 `/fonts` 与 `tern-fonts` 实测（保留 0.9.23/0.9.26 当时条件）、`sip` 圆润度差异与 `fontdb` 后端更正 | 2026-12-21 |
| [Tern 时间 API 补丁与验收](tern/time-api-patch-and-verification.md) | calendar、Instant、elapsed 语义与 ABI；按版本静态证据；0.9.7–0.9.21 的 `panicFunctions` 总数与时间调用数；Markdown 冻结及字体注入的独立验收边界 | 2026-11-14 |
| [Tern 跨机器补丁手册](tern/portable-patching-runbook.md) | 本机原版获取、固定 recipe 重建、完整包迁移、仅字体装配、真实页面检查、重启后的启动路径、site 目录核对、0.9.18 验收形态与 GPU adapter 实测、跨版本 pane 只陈述观测不推断丢失原因、0.9.21 验收形态与独立进程托管、0.9.23 无补丁部署分支与替代验收口径、0.9.26 无补丁部署实例与 `/fonts` 验收点，以及未知版本和平台限制；2026-12-21 已归档（工具退役，旧路径见 commit `5128f5e4105e4d87f39015283e63af887383bb3d`） | 2026-12-21 |
| [Tern 设置存储位置](tern/settings-storage.md) | 原生配置目录与 Web localStorage 的区别、origin 隔离和主机插件开关范围；Web 端键名 `settings.json` 与 `font_family` 实测、`/fonts` 投递的字体 ID 对照、`localStorage.setItem` 整键替换风险、Chrome LevelDB 键编码 `_<origin><key>` 与旧值可恢复性、0.9.28 已投递 Maple 但名称选择失败的登记缺失判定与当前补丁状态；2026-12-21 补浏览器侧 `/fonts` 实测（保留 0.9.23/0.9.26 当时条件）、原版 `1.0.1` `not installed` 原因及 `localhost`/`127.0.0.1` 的 `tern-web-token` origin 隔离 | 2026-12-21 |
| [Tern 插件架构与平台边界](tern/plugin-architecture.md) | 插件包、host/window 分工、平台能力矩阵、Web tab 与 tern plugin 行为、生命周期与预算；Web `Vertical tabs` 按 tab 成行、双 pane 仍一条记录；与 Herdr 侧栏的差别见专文 | 2026-11-22 |
| [Tern：TSP 与 browser 后端](tern/tsp-and-browser-backend.md) | TSP 原生渲染、browser 后端、wire 协议、CLI 帮助参数的副作用边界与官方协议章要点；2026-11-12 补 ABKit 引擎与 Tern 网页视图 | 2026-11-12 |
| [Tern Inbox 特征行为](tern/inbox-feature.md) | 四条 ctl/scenario 命令、默认键位、OSC 99 直写 pty 实测不进 inbox、Herdr 已排除、真实通道待查 | 2026-10-20 |
| [Tern 网页 Markdown 中文触发无响应](tern/web-markdown-cjk-freeze.md) | 旧版冻结报告与 0.8.4 浏览器 panic；0.9.6 原版与 0.9.7 仅字体版均未复现；viewport 重绘判据与 `not_run` 边界；按 `file`/`id` 关闭目标 pane 的恢复步骤 | 2026-10-29 |

## proxy-ops

代理客户端迁移、域名定向规则与出口指纹的取证方法。

| Article | Summary | Updated |
|---------|---------|---------|
| [专有代理客户端迁移到标准 Clash：通用取证方法](proxy-ops/proprietary-client-to-clash-migration.md) | 内核指纹识别、本地登录态、面板 flag 格式参数突破、HTTPS 边界；2026-11-26 补 UA 白名单三层分流实测与 flag 突破失效标注 | 2026-11-26 |
| [按服务端地区判定探测节点：最小生成请求法](proxy-ops/node-region-acceptance-probe.md) | 裸调用 403 license 与 fetchLicenses 假阳性两个负结果、真机抓包得到的请求契约、32 输入 token 的最小探针配方、52 候选单次扫描与重复采样读法、按显式节点清单圈定 url-test 组并热加载核对；补 20 节点 3 轮交错稳定性探测与 10 节点二次收敛，以及 10 节点复测中的在途 `/connections` 链路核对；2026-12-02 补页面级验证与隔离 Chrome／mihomo 搭建 | 2026-12-02 |
| [红魔系客户端 UA 白名单加密订阅的解密与维护](proxy-ops/hongmo-encrypted-subscription-decryption.md) | UA 三层分流判别、GoReSym 恢复函数表与 movabs 提取 AES 常量、Clash Verge 前置 YAML 校验、Windows Bun 解密中转服务与登录启动、Bun upgrade 的 PSModulePath 冲突修复、维护手册与敏感边界；2026-12-08 补元数据证书过期定位、单接口 TLS 校验例外与脱敏错误日志 | 2026-12-08 |
| [代理出口 IP 指纹批量测量与形态分类](proxy-ops/exit-ip-fingerprint-measurement.md) | external-controller 切换测量与隔离内核定向测量、节点 DNS 取证、地区识别差异、BGP origin 与命名审计；2026-11-21 补多源交叉验证：ipconfig.io 把 AFRINIC 注册香港广播段标成 Seychelles/India 的实证、ip-api+ipinfo+cf colo 判定组合、URLTest 切换竞态与 fake-IP/tun 对照污染三坑、17 节点 8 出口与入口中继分离复测 | 2026-11-21 |
| [域名定向代理规则：把指定域名固定到代理组](proxy-ops/domain-targeted-proxy-rules.md) | 前置域名规则、组名与节点名、controller 核对；Antigravity 后端和共享认证域名的分流范围；规则命中与出口合规分开验证；七域名规则从节点名迁移到 url-test 组名的实测案例；2026-11-29 该组更名 agy、filter 改为显式节点清单；2026-12-02 补同服务跨组的 17 域名分流观察与加规则后恢复的记录；2026-12-09 补 AI Studio 9 个域名改走 agy 与 💬AI代理 组注入；2026-12-26 补 Gemini `/agent` 地区拦截诊断（1060/UKZucZ、聚焦输入预热 `geminiweb-pa.clients6.google.com`）、`DOMAIN` 改 `DOMAIN-SUFFIX` 覆盖 `*.clients6.google.com` 与追加 7 条规则、22+3 域名 TUN 实测及 DNS/Chrome Variations 观察 | 2026-12-26 |
| [地区自动选线与测速判定：url-test 组的实测行为](proxy-ops/regional-url-test-auto-fallback.md) | url-test 组配置面（include-all-proxies+filter、interval/tolerance/max-failed-times）、选点与双路径回退（定时测速判失效 + 建连 3 次失败补测）、切换只影响新连接；测速地址决定候选集，17 节点 GitHub/gstatic 双地址实测（9 双通、2 仅 gstatic、6 双失败）；Clash Verge Rev 脚本加组、规则改组名、controller 热加载与 GUI 15 秒刷新；2026-11-29 补显式节点清单圈定与「延迟不代表服务端接受」；补 mihomo 5 秒拨号超时关闭 TUN 机制与 agy 组 tolerance 100 / max-failed-times 1 调优；2026-12-06 补 Copilot 组 tolerance 120 与 fallback 组 | 2026-12-06 |
| [WSL mirrored 模式下的 TUN 栈与 Clash Verge Rev 配置持久化](proxy-ops/wsl-mirrored-tun-stack-and-config-persistence.md) | WSL mirrored 下 Mihomo 网卡镜像为 eth0、进程无需代理变量即走 TUN；TUN 与环境变量代理取舍；system/gvisor/mixed 三种栈；Merge 文件的 tun.stack 被应用设置覆盖、需在界面改；Copilot 组 tolerance 120 与 fallback 需被主组选中；改栈前后 curl 数字与证据边界；2026-12-26 补 `PUT /configs` 的 `SAFE_PATHS` 限制（HTTP 400）、WSL 访问 `ProgramData` 返回 `Permission denied`、`payload` 热重载（HTTP 204）仅更新内存与 GUI 重新应用同步边界 | 2026-12-26 |
| [AWS Quick 自身域名的 Clash 出口定向](proxy-ops/aws-quick-domain-routing-for-us-access.md) | 为本机 aws-quick2api 网关的 4 个 AWS Quick 自身域名新增规则定向到美国 agy 组；校验/热重载/实测 TLS 直连流程；GUI 重新应用持久化待办 | 2026-12-27 |

## llm-proxy-sse

LLM API SSE 流式调用在 Clash Verge/mihomo + 机场链路上的长连接机制、链路影响与配置边界。

| Article | Summary | Updated |
|---------|---------|---------|
| [LLM API SSE 流式调用：Clash Verge/mihomo + 机场链路的机制、影响与配置](llm-proxy-sse/llm-api-sse-proxy-chain.md) | SSE=单条长生命周期响应流、mihomo 透明转发无害、url-test 拨号时刻选路不杀已有流；keep-alive 键名三证定版、idle 调长更不安全（15 优于 30）；select 组固定出口 + 客户端读超时/重试兜底；本机已运行 url-test 地区组，"无 url-test 组"基线标 Outdated | 2026-11-19 |

## herdr-plannotator

Herdr 终端 workspace 管理器与 Plannotator 可视审查/标注工具链的 CLI、配置、插件机制与集成方式。

| Article | Summary | Updated |
|---------|---------|---------|
| [Alma 桌面应用与 Herdr 集成](herdr-plannotator/alma-desktop-and-herdr-integration.md) | Alma 独立 Agent 功能与 Windows、Linux、macOS 平台；Herdr 会话图形界面、手机配对与中继；Herdr TUI 产品归属的推断，以及最低版本、OMP 对话视图和 WSL 连接的证据边界 | 2026-11-15 |
| [herdr-core 安装配置与 WSL2/Tailscale 手机接入](herdr-plannotator/herdr-core-install-config-wsl2-tailscale.md) | install.sh 行为（~/.local/bin、SHA256、hc 链接条件、HC_VERSION）与 hc update 升级；config.toml 11 项完整表与两类错误行为；WSL2+Tailscale 部署清单（Tailscale 装在 WSL 内、/usr/local/bin/hc 链接、tailscaled 自启、tailnet policy 的 ssh 段 accept、手机三步）；core 按需启动与 linger 保活、无开机自启的四点核对、procs 子串匹配误判；100.x 地址分配与来源；本机 tailscale ssh 自测 refused 的机制（入站流量内接管 22、issue #11097）；`holdAndDelegate` check 模式与 accept 的差异、手机接入实测到放行；uv-bun --up 集成；2026-11-24 补 tailnet 暴露面监听核对（serve 无配置不等于只暴露 22；6688/4139/4140 绑通配地址，可达性未验证）；hc update 现位于 self-update 第 4 段 | 2026-12-27 |
| [herdr-core 的 hc 命令面](herdr-plannotator/herdr-core-hc-cli-command-surface.md) | `hc` 0.1.21 全部命令与选项：终端地址 `t7`/名字/`machine/t7` 与终端内省略规则；建终端与查看（run 的 `--bg`/`--keep`/`--rm`/父子继承、ls/get/attach `--observe`/read/kill/rm/label/keep）；与程序交互（send 的 `--if`/`--force`/`--wait`、keys、interrupt 默认观察 10 秒、wait 的 `--children all|any` 与 `--output`、put）；不建终端（exec 默认 60 秒上限 600 秒与 `--env`/`-i`、file read 上限 8 MB、file edit 全成或全不成）；machine add `--via`/`--install`/`--temp` 与 rm 不结束远端终端；server/update/templates/events/connect/schema；`--timeout` 到期只返回不终止程序 | 2026-11-14 |
| [Herdr App、herdr-core 与手机](herdr-plannotator/herdr-app-core-mobile.md) | Herdr App、herdr-core、Herdr TUI 与手机 App 各自负责什么；core 的后台运行、CLI、选择菜单和普通程序支持；手机经 SSH 访问 core 管理的终端，agent 在电脑执行；plain JSON-RPC → hello framed → terminal.attach 的顺序；手机自动列表不显示 Herdr TUI agent，但可在电脑 shell 中运行 `herdr` 或 `herdr session attach <name>` 手动显示 TUI；WSL 场景 Tailscale 须装在 WSL 内、Windows 宿主部署的 --via 拓扑与重启后前提；手机连接第三个前提是 tailnet policy 的 ssh 段 accept（2026-11-17 实测）；桌面自然语言定制、手机快捷键栏与真实终端；Android 内部调用、GMS 依赖与华为兼容性未确认；2026-11-28 补桌面平台范围（Apple silicon、Intel Mac 源码构建、Vulkan、Win10 1803+）与官方无 web 客户端核查；2026-12-08 补官网主推 App、TUI 移至 herdr.dev/tui 及三仓版本状态复核；2026-12-09 补 App 0.1.21 默认 Files 只读/Changes git add -A、herdr-core 0.1.23 安全模型与 OSC 7577 恢复、第三方扩展边界 | 2026-12-09 |
| [Herdr + Plannotator 工具链全量 Reference](herdr-plannotator/toolchain-reference.md) | Herdr TUI 0.9.1 基线 + 0.9.2 增量实测（placement 五值、popup、`keys.command`、graphics API 删除）；Plannotator 0.27.15 完整 CLI flags、配置项、插件生态、两个集成仓库机制；第 8 节补 2026-10-01 混版故障类；第 9 节补 0.28.12 agent 工具与 Quick Labels 指引；第 10 节补 Kitty graphics only 与 SIXEL NOT_PLANNED；第 2 节补 0.9.5 复核（14 section/211 key、`ui.toast.delivery` 默认 off、`tab_bar_right` 取值与 interval/timeout、侧栏 16×16/`row_gap` 默认 0/`rows_by_agent` 替换语义、`startup_per_agent_delay_ms` 默认 100、`config check`/`--default-config` 入口、`experimental.kitty_graphics` 别名优先级）；开头说明 TUI 范围并链接 App/core/手机文章；第 4.4 节补 `herdr plugin update` 的 preview 字段与 `herdr plugin list --json` 的版本核对；2026-11-15 补 herdr-annotate 0.9.10 升级路径（`herdr plugin update annotate -y`、`github-installations` 版本化目录、预编译产物 URL 与 SHA256SUMS、未本地编译）、新增四个 action（`last-newest`/`terminal`/`paste-archive`/`send-archive`）、Links 附加插件拆分、配置目录边界（`config/annotate` 不被读取），并把 Stars 更新为 760 与 27；2026-12-06 补 `plannotator 0.29.20` 新增命令面与 `agy` 适配边界（上游仅 `apps/gemini`，`agy` 走 skill + CLI 后台唤醒与 `inbox mcp`）；2026-12-27 补 Quick Labels 配置优先级与数量上限变更；uv-bun 的 Herdr 插件步骤现为第 11 段 | 2026-12-27 |
| [Herdr 与 Plannotator 生态地图](herdr-plannotator/herdr-plannotator-ecosystem-map.md) | `herdrdev` 5 个官方仓库与星数、社区插件索引（topic `herdr-plugin` 计数 2129 与官网 2081 的差异未确认）、`plannotator` 组织 24 个仓库与星数、主仓库 11352；两条集成路线（纯终端的 `herdr-annotate` → `plannotator-tui`，浏览器窗格的 `herdr-plannotator` → `official.browser`）；`herdr-browser` 停止维护声明与 `terminal-browser` 无法替代其 pane 依赖；星数口径与快照时间 | 2026-11-15 |
| [Plannotator 能标注哪些面](herdr-plannotator/plannotator-annotatable-surfaces.md) | OMP `/plannotator-last` 取最近 25 条 assistant 文本消息作候选，列表在打开时生成、不含用户消息与工具调用；Herdr Annotate 0.9.10 六个标注入口（`capture`/`open`/`gate`/`last`/`last-newest`/`terminal` 最后 200 行）与其余五个 action（`copy-context`/`copy-archive`/`paste-archive`/`send-archive`/`manage`）；结论是当前没有持续更新的完整对话页面；与 Inbox 的分工；2026-12-12 补 25 条硬编码、bundle 与 live app | 2026-12-12 |
| [Plannotator 批注定位粒度](herdr-plannotator/plannotator-annotation-anchor-granularity.md) | annotations 字段为 id/type/text/originalText/blockId/author，无行号列号或键名字段；同一 blockId 可对应多条批注；重复 originalText 时无法唯一恢复目标行；表格取值列须写具体值 | 2026-11-29 |
| [Herdr 配置项与用户体验](herdr-plannotator/herdr-config-user-experience.md) | Herdr TUI v0.9.5 `config.toml` 主配置与校验入口（本轮在官方 docs 与仓库中未找到 JSON Schema；`herdr config check`/`--default-config`/Config reference/`config-reference.json` 14 section 211 key）；按主题/侧栏/tab 栏与外层标题/快捷键与临时工具/终端默认/通知与声音/会话恢复与历史/图像光标输入法/远程更新启动九维度讲当前值、可取值与体验含义；补 CLI 只有 server 侧重载入口（`herdr config` 仅 `check`/`reset-keys`，客户端显示类设置须界面 `reload config`）、`agent_panel_sort` 两模式（priority 档位 blocked→未查看 done→working→已查看 idle→unknown，同档按最近状态变更）与 `prefix+n/p` 跟随、`shell_mode=auto` 仅 macOS 登录 shell、`keys.command` 的 `description`/`HERDR_*` 变量/Windows `cmd.exe`、`prefix+o` 与 `keys.open_notification_target` 撞键；本机取舍（tokyo-night、dots、Herdr 内通知且声音关、kitty_graphics 关、pane_history 关、恢复开、新增 OMP 标题行与时钟与 popup/btop 快捷键）与证据边界；开头说明 TUI 范围并链接 App/core/手机文章；2026-11-20 补 `ui.tab_bar_position`（top/bottom，默认 top）与 `ui.mouse_scroll_lines`（默认 3、最小 1，`Option<NonZeroUsize>`）；2026-12-18 补 `ui.copy_on_select` 在 WSL2 经 `is_wsl()` 跳过 `wl-copy`/`xclip` 直发 OSC 52; 2026-12-29 补 v0.9.5 硬编码 16ms 渲染间隔（无配置项）、多客户端与 cols*rows*40+20 匿名页反复分配实测及不可见 pane 跳过条件 | 2026-12-29 |
| [Plannotator OMP 插件运行机制](herdr-plannotator/plannotator-omp-plugin-mechanism.md) | slash command 双通道归属（插件 `pi.registerCommand` 四命令 vs `~/.claude/skills` skill 调独立 CLI）、agent 工具通道（`pi.registerTool`）、进程内 HTTP 服务链路、node-pty 缺 linux-x64 预编译产物的 node-gyp 编译门；health check/doctor 只验安装面存在性，检查项数随插件与 manifest 变化；2026-11-15 补候选列表边界；2026-11-25 补 OMP 19.2 legacy pi-tui 拒绝、doctor 8 项 ok 假绿与删除 `Ctrl+Alt+P` 注册的本地补丁；2026-11-27 补 0.29.5 移除运行时 pi-tui 导入、OMP 19.2.1 两种入口加载通过；2026-12-12 补五命令注册、参数白名单与工具 schema 限制；2026-12-25 补 `/plannotator-last` 异步回投在 `omp acp` 下的退订静默兼容边界；2026-12-27 补 v0.29.56 HTML 清洗与 GitHub Alert 原生彩色块、升版 CLI 绕行及内置 skill 覆写边界 | 2026-12-27 |
| [Plannotator pi-extension 的 OMP 19.2 legacy pi-tui 拒绝](herdr-plannotator/plannotator-pi-extension-omp-19-2-pi-tui-rejection.md) | OMP 19.2 拒绝旧 `@earendil-works/pi-tui`；0.29.3 与 0.29.4 均受影响；doctor 只查 manifest/路径，全绿不能证明入口可加载；删除 `Key` import 与 `Ctrl+Alt+P` 注册后 `loadExtensions()` 通过；补丁会随装回失效，2026-11-27 在 19.2.1 上复发并重打，同时同步 README 与头部注释，验证扩到四个命令注册与 `shortcuts` 为 `0`；同日 0.29.5 移除运行时 pi-tui 导入、快捷键改字符串参数，index.ts 与 pi.extensions 两种入口加载均 errors: []、extensions: 1 | 2026-11-27 |
| [Plannotator agent tool 注入与 Quick Labels 机制](herdr-plannotator/plannotator-agent-tool-and-quick-labels.md) | agent 工具开关与 OMP 注入；Quick Labels v0.29.56 的 config.json/cookie 优先级、数量、快捷键、固定工具栏与中文 ID 边界；旧版本记录 | 2026-12-27 |
| [Plannotator Quick Labels 使用统计与本机中文定制](herdr-plannotator/plannotator-quick-labels-usage-and-local-setup.md) | 本机反馈历史统计口径、OMP 提示词累计口径、18 项中文标签配置与验证边界 | 2026-12-27 |
| [Plannotator Inbox 通知与标注面](herdr-plannotator/plannotator-inbox-notifications-and-annotations.md) | 通知只由打开的 Inbox 标签页发出：新线程必通知、线程内新问题通知（正看着的线程除外）、普通进展不通知；单条与合并文案、`FRONT_BURST_MS` 30 秒内合并、多标签页只弹一次；铃声仅对新问题、仅当无标签页在前台、30 秒一批、需一次点击或按键后才可播放；`notifyStatus` 五种状态文案与 `reachText` 五种“Notifications reach you”结果、静默失败五来源、权限按来源地址；标签页冻结与回收的提示条件（冻结超过 60 秒）；标注面（agent 消息正文可选中评论、工具栏只有 Comment 与 👍、问题卡片与行动事项卡片包在 `annotation-exclude` 内不可评论、Markdown/文本/Mermaid/Graphviz/HTML/图片/视频可评论、视频评论带时间点与暂停帧路径、评论存为待发送随一次 Send 发出）；回复组织顺序与 👍 确认 | 2026-10-31 |
| [Plannotator Inbox 与 OMP 接通](herdr-plannotator/plannotator-inbox-omp-connection.md) | 开关链（`PLANNOTATOR_INBOX_TOOL` 环境变量 → config.json `inboxTool` → 主机默认，Pi/OMP 默认关）与注册门（`inbox/inbox.json` 存在才注册、`inboxReminder` 提示行）；本机启用现状与 2026-11-04 关闭记录；stdio 通道与 Board 项目语义；2026-12-08 补 `0.29.25` Antigravity 交接即入列表及 `0.29.26` Pi 每轮检查活跃工具再注入提醒；2026-12-12 补 Inbox 默认口径与 stopped 状态复核 | 2026-12-12 |
| [Herdr Annotate 快捷键清单](herdr-plannotator/herdr-annotate-shortcuts.md) | 终端批注六键、审阅两键、未绑定 action 与 TUI overlay 按键（a/c/d/q）；全部来自本机 config.toml 与 herdr-plugin.toml 实测 | 2026-11-15 |
| [Plannotator 0.29.23–0.29.26 变更汇总](herdr-plannotator/plannotator-0-29-23-to-0-29-26.md) | 连续提交 diff 审查、Antigravity 审查与交接即列表、可编辑提示词取代 Bro mode、Grid 移入 Deprecated、Inbox 性能与 Pi 每轮工具提醒修正 | 2026-12-08 |
| [Herdr TUI 发布节奏与 preview 通道](herdr-plannotator/herdr-tui-release-cadence-and-preview-channel.md) | Herdr TUI 月度发版统计（v0.9.5 停更 55 天、preview 通道中断 52 天后于 2026-12-05 恢复）、手动 tag 发布与包管理器禁切 preview 限制、同期 herdr-app/herdr-core 动态与推断边界，以及 preview-2026-12-05 相对 v0.9.5 的 27 项增量改动；2026-12-29 复核活跃期 19 个 preview 均距 5.05 天、v0.9.5 后仅 1 个 preview 且 24 天无新版，补 TUI PR #6349 vs herdr-core 的 OSC 7501 支持分层、OMP 复用器内跳过探测、本机 0.9.5 与 uv-bun 关系 | 2026-12-29 |
| [Plannotator OMP 长审查实战手册](herdr-plannotator/plannotator-long-review-playbook.md) | OMP 五个原生 slash 命令、参数白名单与宿主限制；局部补丁、叠层分支、多文件证据包、live app、审批门与 Inbox 的实测组合招式 | 2026-12-12 |
| [Plannotator 0.29.41–0.29.47 变更汇总](herdr-plannotator/plannotator-0-29-41-to-0-29-47.md) | 6 版聚焦 Inbox：Swarm 转正与线程筛选、Coordinator 精简与 30 分钟闲置关闭、Send later 本地定时发送、重启自动续跑与子代理去噪、统一看图器 + Box 框选 + 视频按 `C` 定点评论、Artifacts 三层分类与 Claude Code 压缩期重投 | 2026-12-20 |

## omp

OMP judgment 子系统、TypeSafe/Jev 集成与 eval 求值 helper，输入预测引擎、Rust/TS 架构与 Node-API 绑定的行为边界，界面图标三档预设与字形注入，`/model` 内置端侧模型目录，原生语音架构、无 Hugging Face / Docker Desktop Hyper-V 本地英文听写部署与 Windows Voice Access 对照，全量环境变量参考，`agent.db`/`history.db` 两个长期存储库的表归属与索引级修复，从源码本地构建的依赖、步骤、产物与验证，以及子 agent 工作区隔离与 ovnfs 后端接入。

| Article | Summary | Updated |
|---------|---------|---------|
| [OMP judgmentProvider、TypeSafe Judgment 与 eval judge() 的行为边界](omp/judgment-provider-and-eval-judge.md) | 18.2.4 起内建 TypeSafe judgment：三值 provider、回退链、4 自动+1 手动消费方（后续加 TTSR judge），judge() 双语言三题型与重复调用实测；jevify magic keyword 与 judge() 路由分离；18.2.8 起 modelRoles.judge + fallbackChains 路由层；judgeBatch 批量用法与常见误诊；2026-11-09 补四条原生 wire 的 `box` 与图片限制对照、`openai-decisions` 题型映射、10 个 `resolveJudge` 消费点、自定义 provider 下 `request-model-id` 不改写；2026-11-13 补第五条 wire `google-decisions`（PR #19060，`x-goog-api-key`、位置化问题键、`noul` criteria 形态、图片按解码字节 75,000,000、opt-in 不进默认链） | 2026-11-13 |
| [课程概念 ↔ OMP 机制映射](omp/course-concepts-omp-mapping.md) | 徐昊全课 33 篇正文逐项映射到 OMP 机制：四骨干/四子系统/双层循环/计算推断分离/Advisor 三级反馈/TTSR/工具网关/Eval 闭环等直接对应；七项候选缺口经源码反证定为 6 项部分对应（09 外部文档同步、11 指令腐化审计、18 init.sh、19 存量违规基线、29 跨服务拓扑、30 探针回写）+ 1 项真缺口（通用执行期低置信度自动升级人工）；含概念分层关系网络、OMP 独有机制与证据边界 | 2026-11-07 |
| [OMP 环境变量全量参考](omp/env-variables-reference.md) | 官方 runtime reference（691 行 11 组）与源码扫描补遗；`.env` 五层加载链、`OMP_*`→`PI_*` 镜像、Google provider 的 UA 变量；18.20.0 的 Antigravity 离线默认版本为 2.26.0，平台字段按宿主系统选择，旧版本行为保留为历史记录；WebSocket 变量补条件说明；PI_EDIT_VARIANT 补 magic/none 与进程继承边界；2026-12-24 补 OpenTelemetry 节 `#10840` 多进程 metrics 碰撞与 `OTEL_METRICS_EXPORTER=none` 规避提示；同日补 12b 节 `v19.8.13` 新增 `PI_SPOTLIGHT_FIND` | 2026-12-24 |
| [OMP 在 Herdr 多路复用器下的 Kitty 能力与开关](omp/kitty-capabilities-and-gates.md) | 七项 Kitty 能力（图像、Unicode 占位符、键盘协议、OSC 66 文字缩放、DECCARA、通知、带样式下划线）在 Herdr pane 内的开启条件与硬性关闭项；`PI_FORCE_IMAGE_PROTOCOL=kitty` + `terminal.kitty_graphics=true` 的本机生效链；Markdown 四条渲染路径；`/debug` 面板 `Notify: BEL` 是回退字段 | 2026-11-15 |
| [OMP TypeSafe env 变量边界、.env 加载链与 zen 免费 jev 接入](omp/judgment-typesafe-env-config.md) | 三变量边界（key 四途径、BASE_URL/DEFAULT_MODEL env-only）、4 个 .env 加载点与只补不盖优先级、/zen 不带 /v1 拼接坑实测裁定、unexpectedStopDetection smart 一行修改；DEFAULT_MODEL 已切 jev-1.13 付费通道；18.2.8 解除 api: typesafe 版本限制 | 2026-09-22 |
| [OMP judgment /v1/systemone 协议面：题型 schema、传输参数、观测点与兼容端点](omp/judgment-systemone-protocol.md) | 三题型官方逐字 schema 与 pi-ai 类型同构、eval bool 是 noul 呈现层、传输参数、观测面、zen 已实测兼容与 OpenRouter 不兼容；2026-11-09 补与 `openai-decisions` 的字段对照（`state` 对 `input`、对象 map 对数组加 `name`、`noul` 对 `predicate`）与 `cost` 位置差异；2026-11-13 补 Google Decisions 为第三套报文（对象 map、键名关联、`noul` 同名但认证头不同）；2026-11-26 补 Copilot 直连 /v1/systemone 已实测兼容、微软差异点（predicate 带 when_true/when_false 400、choice 须 {value, description}、image: 前缀、box 未列出）与图片请求被静默忽略 | 2026-11-26 |
| [OMP judge 角色链解析与 jev-latest 400 根因](omp/judge-role-chain-and-jev-latest-400.md) | modelRoles.judge + retry.fallbackChains 角色链解析（显式链整体替换 priority.json 默认段）、内置 typesafe catalog provider 被 TYPESAFE_BASE_URL 劫持生成 jev-latest 400、ChainJudge 失败语义（timeout 不继续 fallback）、显式链修复模式；2026-11-26 补当前主备链（microsoft-decision-1-1 主判定 + luna-decisions 备链）与 jevify 冒烟；2026-12-21 补 google/gemini-decision-1 接入正式回退链、yjt 过滤规则与 HTTP 503 隔离 E2E 验证 | 2026-12-21 |
| [OMP predictive text engine](omp/predictive-text-engine.md) | 18.3.3 引入统一输入预测引擎：spelling.autocomplete 枚举（off/auto/ngram/smollm/apple）、Linux auto 走 ngram、幽灵文字 Tab/→ 接受；SmolLM2-135M 按需下载（145MB GGUF Q8_0、sha256）；预测 daemon 进程模型（broker spawn、detached:false、idle 15min 退出、从 history.db 与 Claude/Codex 历史学习）；autocompleteMaxVisible 是下拉列表非幽灵文字；2026-12-28 补与远端 Copilot FIM 的适配边界 | 2026-12-28 |
| [OMP Rust/TS architecture and pi-natives](omp/rust-ts-architecture.md) | TS(Bun) 编排 + pi_natives 原生插件（Rust，cargo-about 证据）执行；12 个 crate 清单、pi-builtins 103 内建命令、pi-natives 28 模块、index.js 20 类导出；职责多为按名推断并标注；pi-iso 为隔离后端选择层，Linux 候选顺序 btrfs、ZFS、linux-reflink、overlayfs、rcopy; 2026-12-29 补 v19.8.15 pi-fs-worker（FS_RUNTIME）与 transcripts 任务路径分流及 /proc/pid/io 含已回收子进程口径限制 | 2026-12-29 |
| [OMP find 工具的 cascade 架构：lexical 粗筛 + 三波 noul 判分](omp/find-tool-cascade.md) | jfind 固定四阶段（lexical + 文件名/草图/完整验证三波）、native grep + idf 加权粗筛（带超时、跳超大文件、不保证穷尽）、波间筛选常量（CANDIDATES=128/FILES=20/CUTOFF=0.45/THRESHOLD=0.2）、走注入的通用 judge 接口且请求无 wave 字段、实际后端未验证、find vs grep 适用性为机制推断；补与 jevgrep 入口机制对照 | 2026-10-01 |
| [Node-API and napi-rs in OMP](omp/napi-node-api.md) | Node-API（原 N-API）稳定 ABI 逐字定义与边界（限 Node.js、不跨平台）；Bun 属 napi-rs best-effort（continue-on-error）非 Node-API 保证；napi-rs 构建链（Rust 1.88+、#[napi]、平台分包）；pi-natives 用 @napi-rs/cli 3.7.2、napi_register_module_v1 证据 | 2026-09-27 |
| [OMP judgment 对 chat 类 judge 的无 schema 文本解析机制](omp/judgment-chat-llm-parsing.md) | 普通 chat 模型当 judge 时不发 response_format/json_schema/text.format；temperature 0 + disableReasoning + maxTokens 4096 首次裸文本，prompt 约定关键词回答，三组解析器（choice/noul/score）取最早合法关键词，解析失败重试才挂 submit_judgment tool；与 jev /v1/systemone 路由分界；2026-11-09 起本机 judge 为 `c8787/gpt-6-luna-decisions`，chat 类 judge 因 native-only 规则不再参与 | 2026-11-09 |
| [OMP 本地构建：依赖、步骤、产物与验证](omp/local-build.md) | Ubuntu x86_64 的 v18.8.7 构建流程：系统依赖先安装、Bun 1.4.3/rustup 与当前 shell PATH、HTTPS 源码/tag 检查、nightly-2026-10-06、Cargo ci stripped addon 与 Bun compile；内部 worker（daemon broker/LSP mux/text predict）随同一入口打包，SmolLM 权重与 tiny-model 运行库按需下载非构建产物；全局安装保持不变，源码/绑定/资源对照与 GLIBC 2.43/2.17 边界；隔离 shell 和 --version/--help 已验证，另一台机器完整复现未验证 | 2026-10-11 |
| [OMP /model 内置端侧模型目录（local-inference）](omp/bundled-local-models.md) | 14 个端侧模型清单（三标题/五记忆/五听写/一朗读）、local.kdl seed 条目（api/base/bundle 原文）与各 dtype 的实测下载量组件分解、local://inference 子进程传输、设备 14 值与 [请求设备, cpu] 回退、Qwen3 ONNX 拒绝与 sherpa/kokoro 无 CUDA 路径；WSL2 RTX 3050 实测：驱动可见、CUDA 13 运行时库缺失、条件式回退结论；2026-12-14 标注 STT/TTS 旧目录为 Outdated 并互链新版语音文章 | 2026-12-14 |
| [OMP agent.db 与 history.db：存储职责、表归属与索引级损坏修复](omp/agent-storage-databases.md) | `agent.db` 22 张表按建表模块三分（凭据与缓存、会话统计、记忆流水线）、`cache` 表被凭据粘性/MCP 工具/扩展启动延迟三方共用与 30 天过期常量、`history.db` 表组成与提示历史消费方；警告链路（写失败只记日志并一次性通知监听器）；两轮 history.db 损坏分开记录（FTS5 层与索引层）、agent.db 索引层 REINDEX 修复与逐表摘要判据、安装时持有者闸与重新采集；REINDEX 只在 agent.db 验证、防护扩展自提交 0063020 起覆盖 agent.db 三件套；2026-12-06 补 19.4.6 凭据解锁等待不再持有 agent.db 写锁 | 2026-12-06 |
| [OMP 界面图标：三档 symbolPreset 与 Glyph Protocol](omp/symbol-presets-and-glyph-protocol.md) | `symbolPreset` 枚举 unicode/nerd/ascii（默认 unicode，本机 nerd）；277 个符号键分 24 类；nerd 档仅图标换私有区码位、制表符与进度条仍为 Unicode；自带 270 个轮廓（JetBrainsMono NFM 2.304 / Nerd Fonts 3.5.1，upm 1000、aw 600、lh 1320）；APC `25a1` 四动词握手、三段私有区、确认码位 0xf0d57（icon.omp）；与 emoji 短码表分界；未实跑切换效果 | 2026-11-07 |
| [OMP 子 agent 工作区隔离：原生后端、ovnfs 接入与合并时机](omp/subagent-workspace-isolation.md) | 三层开关与生效条件；Linux 后端顺序与本机 overlay 可用性；ovnfs 三个作用点、管理协议版本与无静默回退；运行期间写入工作区、结束时一次捕获，合并阶段根仓库一次、嵌套仓库分别应用；`detachGitDir` 使原生隔离拥有独立 git 元数据；`bash.gitGuard` 默认关闭；本机 18.18.1 两个开关均关 | 2026-11-08 |
| [Markdown 标题的 TUI 渲染：彩色 ### 的来源与两种消除方式](omp/markdown-heading-rendering.md) | depth 1/2 去 # 着色、depth>=3 固定拼回 `"#".repeat(depth)`（markdown.ts:4852-4856）；colorfulMarkdown 默认开、heading 按级 magenta/yellow/blue；消除靠 extensionRenderers.assistantText 扩展改写或用户级规则限 ##；19.6.1 起 H3–H6 去 # 改字形（加粗斜体/斜体/淡色加粗/淡色斜体）并新增 callout（:::kind 与别名）及 GitHub alert 语法；2026-12-24 补 19.8.13/19.8.14 列表型容器块（:::steps/stats/tree 忽略 opener 标题、steps 三态前缀与左竖线 │）及 renderBlocks 绑定 tuiTranscript 门控（无独立 config.yml 开关） | 2026-12-24 |
| [Stencil Spotlight：工具输出的相关性评分](omp/spotlight-relevance-scoring.md) | 专用评分协议 `POST /v1/spotlight`：`state` 共享上下文、`items` 候选项、`questions{probe}` 多维度；响应 `answers.<id>.scores` 长度等于候选项数；凭据来自 `STENCIL_API_KEY` 或 stencil 登录；`models.noSpotlight`/`offline` 门禁与 stencil 会话例外；与 Decisions、Jev 的外层差异；单次费用由 `stencil-cost-usd` 返回，公开单价未取得；2026-12-10 补 invite-only 访问门槛（403 waitlisted/forbidden、6 小时拒绝缓存、cloud.stencil.so 候补页）、定价边界与三者接入位置差异；2026-12-18 补 v19.8.2 拒绝与暂停、GET /v1/spotlight 访问检查与额度说法冲突（Can 的 yes! vs out of credit）；2026-12-24 补 v19.8.13 新增 `spotlight.experiment.find`（默认 `true`、支持 `PI_SPOTLIGHT_FIND`）与 `task.agentSpotlightOverrides` 按子代理名覆写开关 | 2026-12-24 |
| [fal 收购 Stencil Labs 与 omp pass](omp/omp-pass-subscription-and-fal-acquisition.md) | fal 2026-12-17 收购 Stencil Labs（omp/Tern）、CLI 独立与合同主体仍为 Stencil Labs；Creative Coding 与重绘模型例子；omp pass Core/Pro/Max 价格与 $60/$350/$1,000 额度、四模型、Spotlight/Jev、Delta Tunnel、STENCIL_CLOUD_URL 部署覆盖与不退款/不结转条款 | 2026-12-18 |
| [OMP 状态栏 cost 段的三段金额组成](omp/status-line-cost-segments.md) | 状态栏 cost 段三项开销（主会话、子代理树、顾问）的组织算法、排版单位规则、Nerd 图标丢字现象与独立分账可加性；19.4.9 移除语义 | 2026-12-09 |
| [OMP 二进制分析的按需依赖安装](omp/dsm-ghidra-provisioning.md) | 裸读只返回元数据；`:overview`/`:strings`/`dsm.open` 在首次分析时按需安装 Ghidra 12.2、JDK 25、PyGhidra；JDK 只认 `JAVA_HOME` 与自管目录，不读 `PATH`，本机已装 Zulu 25.0.5.1 仍下载 Temurin 25.0.5.1；占用 1.2G 与 697M；设置 `JAVA_HOME` 可复用既有 JDK；2026-11-26 复查三件套就绪、默认 `auto` 无需配置 | 2026-11-27 |
| [OMP dsm：三后端二进制分析与 Python worker 架构](omp/dsm-disassembler-backends.md) | 三后端 ida/ghidra/binja 一方原生集成；仅 Ghidra 首次分析自动下载（GitHub 固定 12.2 + sha256、Adoptium JDK 25、自带 wheels 建 PyGhidra venv），IDA/Binary Ninja 只检测本机安装；auto 顺序 IDA→Ghidra、BN 仅显式可选；Python worker NDJSON socket + jpype 进程内嵌 JVM，TS 主进程零原生依赖；2026 年版本 Ghidra 12.2、IDA 9.5、BN 6.0.10905 Krypton（内置 MCP server），热度对比为定性 | 2026-11-27 |
| [OMP 19.4.0：按使用行为看变化](omp/release-19-4-0.md) | 两处迁移项（提示词模板改 Jinja 语法、task.maxRecursionDepth 默认 `1`）；`/schedule`、`o2ctl`、`omp mv`、`omp debug` 等新增入口；`/restart` 接管中断轮次、MCP 不改写系统提示词、bash 超时清理子进程、fork 后费用分段；会话持久化、压缩缓存、认证路由与内置命令修复 | 2026-12-01 |
| [OMP 19.4.1–19.4.5：近期五版变更汇总](omp/release-19-4-1-to-19-4-5.md) | 2026-12-01 至 12-05 五版变更：gitlab/pr_update/toolInterceptor/fullscreen/toolActivity；自定义 OpenAI 端点引擎自动检测、并行工具调用、破坏性变更（/slow、noAutoResize、select()、switch_session）；MiniMax-M4、Claude 缓存保活与进度提示、MCP/LSP/子代理隔离；提供商目录整理（Yolo-Auto/Inception 下线、OpenCode Console、Umans AI、Copilot 默认 GPT-6.1 Sol）与 #21554 RPC 登录修复；/tree 与 /resume 分支图、usage.refreshInterval 与 snapcompact 规则 | 2026-12-06 |
| [OMP 19.4.9：按使用行为看变化](omp/release-19-4-9.md) | 移除 `encourageEdits`；新增 `task.agentMcp`、`relocateForeignReasoning`、`task.pendingJobs`、`ctx.startAsyncJob()`/`ctx.startAgent()`、20 秒卡顿状态与 `/debug request`、`/secrets rm #<n>`、预热 Python；修复 Antigravity CLI 工具结果截断、V2 远程压缩缓存与 Chrome relay 标签共享 | 2026-12-08 |
| [OMP 19.4.10–19.4.11：按使用行为看变化](omp/release-19-4-10-to-19-4-11.md) | 后台执行改固定 60 秒前台窗口与 `cmd &`（移除 async 类键）；google-ai-ultra 白名单登录通道；扩展 startAsyncJob/startAgent；agy 会话导入与 WAL 修复；enabledExtensions 与 disabledExtensions 跨层合并；display.stepSummaries；签名更新清单 | 2026-12-10 |
| [OMP 19.5.0：按使用行为看变化](omp/release-19-5-0.md) | 默认编辑改 sloppy；空闲压缩与 Claude 缓存保活默认开启；新增被拒请求落盘与搜索源自选；@mcp: 并为 @int: 且可 @computer/@browser 会话启用；/handoff --local 零模型交接；移除跨模型推理保留 | 2026-12-11 |
| [OMP 19.5.1：按使用行为看变化](omp/release-19-5-1.md) | 新增输出 schema 与 git:// 读修订、首轮技能召回改搜用户输入、/handoff --local 简报用 @绝对路径附到新会话 | 2026-12-12 |
| [OMP 19.6.0 版本综述：`/precise` 模式、`persistent` 推理、Copilot 决策模型与 Usage Lines](omp/release-19-6-0.md) | /precise 自动防偷工减料、Codex persistent 推理与 GPT-6.3 Astra、原生 Copilot 决策模型、Usage Lines 迁移、git://show、Shake 配对折叠、即时切模型与守护进程隔离 | 2026-12-13 |
| [OMP 19.6.1 版本综述：模型预设隔离、共享工作树子代理、TUI 指令块与 `wait.watchdog` 缺码考证](omp/release-19-6-1.md) | /modelpreset 会话按名绑定与 clear、子代理共享工作树、wait 合并卡片、wait.watchdog 缺码考证、prompt cache 复用、TUI callout/H3-H6 与 out:// 移除 | 2026-12-14 |
| [OMP 19.7.0–19.7.1 版本综述：稳定前缀默认化、`/reload`、`wake: "all"` 与守护进程热升级](omp/release-19-7-0-to-19-7-1.md) | 稳定前缀默认化与 `/reload`（`keep`/`tree`）、侧路/分叉复用缓存、`sloppy` `@@:` 归属、`wake: "all"` 5–60s 动态等待窗、`^`+`m<N>` 严格失败、正文胶囊与 Tern 附件浮层、`__omp_worker_daemon` 热替换与 64K `maxTokens` 上限解除 | 2026-12-17 |
| [OMP 本地英文语音输入部署手册（无 Hugging Face / Docker Desktop Hyper-V）](omp/voice-input-docker-hyperv-setup.md) | 面向无 WSL、Docker Desktop (Hyper-V)、HF 屏蔽仅通 GitHub 的 agent 执行手册：GitHub 原版 8 文件（Loquela `tokens.txt`→`vocab.txt`、snakers4 Silero VAD，排除 TypeWhisper 魔改包）与官方 SHA-256 校验、Windows→容器麦克风三分支（PulseAudio TCP / FFmpeg 推流 / USB-IP，标明待目标机实跑）、OMP 配置与 4 步完成判据、837 MB 磁盘与 493 MiB 匿名内存实测基线；19.9.0 补语音输出配置检查 | 2026-12-30 |
| [OMP 原生语音架构、模型评测与 Windows Voice Access 对照](omp/native-voice-and-windows-comparison.md) | OMP 19.6.1 语音三通道隔离（Dictation / Speech+`omp say`+`tts` / `/live`）、`stt.enabled: false` 停用后的控件与键位边界、`speech.mode` 三档与 `SpeakableStream` 不认中文全角标点边界、7 本地 + 18 云端 STT 与 `local/phonon-31m`/云端 TTS 全量清单与中英分档评级、上游低频更新史，以及与 Windows 11 原生 Voice Access（普通 PC vs Copilot+ PC Fluid Dictation，区分 Win+H）的同尺对照、Vocalizer 运行时打断与 Phonon 15 文件固定校验；OMP 19.8.4 纯输出实用性评估（Speech Vocalizer 与 /live toggleMute 边界、长表格/代码跳过与线性听取代价、中文保持 enhanced: false）；19.9.0 补媒体文件合成与自动朗读的独立开关 | 2026-12-30 |
| [OMP 语音输出：纯本地中文播报的可行路径与引擎选择](omp/voice-output-local-chinese-tts.md) | openai-speech 回环接线四要素、yield 与中文分句、sherpa Kokoro 中文资产与纯 CPU 选型、未验证边界 | 2026-12-14 |
| [OMP 19.8.0–19.8.2 版本综述：Stencil 体系、tools.textToolCalls、steeringTarget: aside 与 MCP 命名空间](omp/release-19-8-0-to-19-8-2.md) | Stencil / omp pass 与 WebSocket delta tunnel、/live 语音、Wrapped GIF；移除 DEFAULT_SPOTLIGHT_URL 与 stripDeepseekSpecialTokens；tools.textToolCalls 与引用误触发修复；steeringTarget: aside 与 /btw 只读工具；mcp.namespaceThreshold 自动收拢；TextPredictor.close() 内存释放、Antigravity 120s steer 超时与焦点/协议修复 | 2026-12-18 |
| [OMP 普通终端下 pendingShell 与 btwAside 挤占主输出区](omp/terminal-dock-starvation-pending-shell-and-btw-aside.md) | 普通终端 TERMINAL_DOCK 与 Tern 原生端 NATIVE_TAIL 分叉；TermBackend 无上限扣除 dockRows 致 main 可见行归零（80x24 inline/fullscreen 实测）；omp.btw.aside/omp.pending-run 缺 fittable: true 与驻留周期；上游 #23340 与 #23338 区分及绕过手段 | 2026-12-18 |
| [OMP 19.8.3–19.8.6 版本综述：显式缓存头、子代理思考封顶、新 Provider 与 `/wrapped` 移除](omp/release-19-8-3-to-19-8-6.md) | Gemini Helium、Muse Glimmer 1.5、SubQ（Savant 1.4 + Snap 1.3 `subq-systemone`）、TypeSafe Jev 1.16（实测 OpenCode `jev-1.13-free` 仍唯一免费）；破坏性移除 Factory Droid 与 omp Wrapped；GPT-5.6+ 显式缓存头、子代理思考封顶、切模型延迟生效、图片热缓存与 Stencil Cloud 90 图上限；RPC `handoff` 对象化、`flattenLine` 迁包与工程安全修复 | 2026-12-20 |
| [OMP 19.8.7–19.8.9 版本综述：Claude 5.6、Grok Voice 3.0、Model Instructions 与多路修复](omp/release-19-8-7-to-19-8-9.md) | Claude Opus/Sonnet 5.6 接入、默认切换与思考/schema 重试修复；Stencil `/live` 支持 `Grok Voice 3.0` 与 `generate_image` 兜底 `Grok Imagine Image 2.0`；Sarvam 与 Neuralwatt 新 provider；`model-instructions/`、`decoded-audio-byte-budget`（60 MiB）及无模型 Agent / Collab guest 隔离三项破坏性变更 | 2026-12-22 |
| [OMP 19.8.10–19.8.11：Fireworks Nexus 与 Kimi K3.2 Flash、/btw 主动建议与 Prompt Cache 保护](omp/release-19-8-10-to-19-8-11.md) | Fireworks Nexus 与 Kimi K3.2 Flash 接入、默认角色调整；/btw 默认主动给改写建议；side-turn-cache / handoff-session 与 antigravity-cli --resume 原位续聊 | 2026-12-23 |
| [OMP ACP Server 模式（omp acp）：协议边界、能力留存与斜杠命令裁剪](omp/omp-acp-server-mode-capabilities-and-limits.md) | `omp acp` 原生 ACP Server 定位与 `ClientSideConnection` 仅限 `antigravity-cli` 边界；配置/模型/skills/`omp --resume` 互通与五处收窄边界（`enableMCP: false`、`--approval-mode yolo`、`ask` 降级、`parked` 冷复活停用、TUI 画面不可用）；95/96 条内置斜杠命令三分全表；2026-12-24 补 19.8.14 `mcp.acpServers` 源码核验与无头冒烟；2026-12-25 补全屏交互实机验证：`eval`（含 8 MCP prelude）可用、`/plannotator-last` 异步 `sendUserMessage` 退订静默与待抓包 `session_busy` 假说、Advisor 三态可见性与 `spelling.autocomplete` 幽灵补全不跨 ACP | 2026-12-25 |
| [OMP 19.8.12 版本综述：文本工具调用默认关闭、跨仓编辑隔离、steeringTarget 切为 aside 与扩展加载收口](omp/release-19-8-12.md) | 破坏性默认关闭纯文本工具调用与行内编辑恢复（按模型交互授权、`tools.textToolCallModels`、`/text-tools`、禁项目级开启）及单次 `@@`/magic edit 同仓隔离；`steeringTarget` 默认翻为 `aside`；auth-broker/gateway/plugin doctor 扩展按需加载与容错、服务端托管上下文感知、Antigravity CLI 一次性进程回收与 marketplace `sha` pin 防分支欺骗 | 2026-12-24 |
| [OMP 19.8.13–19.8.14 版本综述：默认变更提示、steeringTarget 回调、/dose 与 Spotlight 细化、默认模型目录刷新与 Nix Flake](omp/release-19-8-13-to-19-8-14.md) | v19.8.13 上线默认配置变更提示、静默回调 steeringTarget 为 steer 并补 aside 双击 Enter、compaction.methodOrder 调序、/dose 与 Spotlight 细粒度控制、eval isError / pi-utils 导入破坏性变更及 Linux 无 fork 启动 Bash 等修复；v19.8.14 刷新 OpenAI/ChatGPT/Baseten/Novita 默认模型目录并发布预构建 Nix flake（#23399），零配置键改动 | 2026-12-24 |
| [OMP 19.8.15 版本综述：原生音视频与 `:transcript`、扩展热重载、工具变更保活缓存与 `/btw` 检索增强](omp/release-19-8-15.md) | 移除 `ANTHROPIC_OAUTH_GRANT_TTL_MS`；原生视频与 Gemini 音频输入及 `read recording:transcript`；`/reload` 扩展热重载与 Claude/GPT-5.4+ 工具变更保活缓存；`/btw`/aside 只读搜索/LSP/Tern 操作（`btw.ternActions`）；`--untrusted-project`、`/extended-context` 收窄会话级、GPT-5.6+ 缓存保活与多路修复；标注 release note `steeringTarget` 方向与源码 `steer` 分歧为 Disputed | 2026-12-28 |
| [OMP 19.9.0 版本综述：媒体生成并入 Eval、Yield to Ask 自动追问与压缩/粘贴行为调整](omp/release-19-9-0.md) | 媒体工具迁移、自动追问、可选性能摘要、压缩优先保留图片、大段粘贴改为菜单确认 | 2026-12-30 |

## tokscale

多 coding agent 用量采集器：53 个 client 的本地会话扫描、定价计价与 submit 上传。

| Article | Summary | Updated |
|---------|---------|---------|
| [tokscale 采集 omo native 用量](tokscale/senpi-omo-native-collection.md) | SENPI_CODING_AGENT_DIR 缺失时 senpi 被静默丢弃的根因、软链修复与跨根目录去重实证、~/.senpi 目录沿革、OMP mirror 退役 | 2026-09-27 |
| [tokscale provider_overrides 补价与未上架模型口径](tokscale/custom-pricing-provider-overrides.md) | provider_overrides 与全局 models 分工、pricing explain 核验、aistudio-local 补价依据，以及 opencode-go 未上架 fast 模型的来源追踪与保守参考口径；2026-12-15 补 Antigravity responseModel 路由后缀计价说明（gemini-4-neon-b 剥离后缀匹配 google/gemini-4-neon）；2026-12-21 补 gemini-web-local gemini-4-neon 0.36 等效输入折算、本地无 provider 排除开关与 google 渠道 submissionSafe: false 现状；2026-12-31 补 4.30.0 渠道归属门槛、OpenCode 只按原始渠道 ID 配价、AWS Quick 动态档位参考价与 >100k 长请求的补价限制 | 2026-12-31 |
| [tokscale 中 gemini-4-neon 跨渠道核账与网页反代用量边界](tokscale/gemini-4-neon-cost-audit.md) | 7 条 neon 记录核对与单价核验（3/15/0.15）；antigravity-cli 210 库 protobuf f9+f10=f3 零误差、--gemini-dir 隔离零双计与多步 turn 累加；gemini-web2api-go 无 usage/cached_tokens 与漏算 tool_calls/reasoning_tokens 的源码及 46 帧抓包证据；消费级网页端与 API/Cloud 隐式缓存公开边界及 0.36 折算验证 | 2026-12-21 |

## nvidia-build

NVIDIA Build 注册、短信验证与 API key 配置的后续上下文。

| Article | Summary | Updated |
|---------|---------|---------|
| [NVIDIA Build 中国短信验证故障](nvidia-build/nvidia-build-china-sms-verification.md) | 官方短信故障状态、支持邮箱；2026-09-29 Resolved 实证与注册/OMP 配置完成记录 | 2026-10-05 |

## opencode

OpenCode V2 迁移：包身份、破坏变更、配置与插件兼容性、会话迁移事故。

| Article | Summary | Updated |
|---------|---------|---------|
| [OpenCode V2 迁移：发布、破坏变更与本机兼容性](opencode/opencode-v2-migration.md) | V2 包 `@opencode/cli` 2.0.18（v1 `opencode-ai` 无 2.x）；三个有意破坏变更（插件 API、server API、终端配置）；LSP 保留不运行；配置多数自动归一化、`server`/`compaction.prune` 被忽略；本机 8 个 v1 插件 + 5/6 第三方仅 V1；启动触发会话迁移写入 DB（581 行 skip、完整度未确认）与凭据暴露教训；2026-12-13 补 2.5.1 的 providers/decision 包与 mcp.servers 规范形态、加载版本以 /api/plugin 为准；2026-12-14 补客户端 Rust 化分支（opencode-rune、opencode-native 预览版与本机 Bun v2.5.1 并存边界）及 Anomaly/Blood 背景；2026-12-22 补 PR #70567 删除 Electron 切 Rune 与专文互链; 2026-12-29 补 v2.6.7 Basic Auth connect/key 写入、anthropic-compatible/disabled 用法、ctx.generate.text 与父子会话自唤醒、~/.cache/opencode/packages 772 MiB 退役及 10 份本地集成恢复基线；补 tanc/opencode-advisor 推送/拉取双通道实测与模型回退边界；补宿主无通用文本 fallback chain、插件漏 `tpm exhausted` 与本机改模型，以及 `@<skill-id>` 手动调用 skill 语法 | 2026-12-29 |
| [OpenCode v2.4.6：原生音视频读取、媒体恢复与企业禁用远程配对](opencode/release-2-4-6-media-recovery.md) | Gemini 原生 15 种音视频 `read` 与滚动预算、媒体超限与加密 PDF 自恢复、禁用 `experimental.server.pair`、Code Mode `classify` 与 OpenCode Go 403 订阅区分 | 2026-12-08 |
| [OpenCode v2 下的 OMO 替代方案与生态热度](opencode/opencode-v2-omo-alternatives.md) | OMO 转向 Native 后 OpenCode v2 用户的四条替代路线：`oh-my-opencode-slim`（10,526 Stars / 周下载 10,574）、跨宿主框架 Superpowers 与 GSD Core、原生 v2 配 `@tarquinen/opencode-dcp`（周下载 24,355）等小插件、新兴 v2 编排插件与社区移植，含 2026-12-13 GitHub/npm 实测热度与跨宿主口径边界 | 2026-12-13 |
| [OpenCode Go 套餐、共享额度与跨客户端规则](opencode/opencode-go-plans-and-shared-allowance.md) | Go $10 / Go Plus $40 / Teams $20/member、31 models、共享 allowance 池（5h=20% 月额、weekly=50%、周一 00:00 UTC）、模型月额权重、退款 14 天与 5%/50% 规则、/v1/usage、跨客户端 session header 与隐私留存；2026-12-20 链接 SubQ Savant 1.4 模型档案；2026-12-23 补 Step 5 限额调整与 4 款 Fast/Flash 模型入库、2 款 Muse Spark Contributor 下线；2026-12-24 补移除 SubQ Savant 1.4 Free 并新增 Savant 1.4/1.5 额度行（旧兜底行标 Outdated） | 2026-12-24 |
| [Anomaly Rune：面向 Agent 验收的 Rust GPU 跨平台原生 UI 框架](opencode/anomaly-rune-native-ui-framework.md) | Anomaly 的 Rust 2024 六端原生 GPU UI 框架（13,918 stars，预发布锁 `dev` rev）：单进程替代 Electron 主进程及 `rune-update`/`rune bundle`、无头 PNG/`--tree` Agent 验收闭环、Windows 11 9.5–69.6 MB 测量内存、OpenCode PR #70567 切换 Electron、不收外部 PR 治理及 `Target`/`partial` 缺口 | 2026-12-22 |
| [OpenCode v2 作为 ACP 客户端：外部桥接与三家 Provider 插件机制对照](opencode/opencode-v2-acp-clients-and-provider-plugins.md) | OpenCode 上游仅原生支持 ACP Server（`opencode acp`），客户端需求 `#66354` 与外部 PR `#68406` 未合并；社区三条路线对照（`pi-is314/opencode-acp-client`、`armedi`/`noonomyen`、`Jibbarth`）与四家同名仓消歧；2026-12-24 补 `main` `b93737b` 安装、无头冒烟与 `mcp.acpServers` 绕过；2026-12-25 补全屏实机验证及 helper 实际 6 进程 `651.0 MiB` PSS（原 `150 MB` 估算标 Outdated） | 2026-12-25 |
| [OpenCode TUI 外壳 + OMP ACP 内核：opencode-acp-client main 安装、uv-bun 追踪与插件边界](opencode/opencode-acp-client-main-install-and-omp-acp-wiring.md) | `main` `b93737b` 安装与 `uv-bun` SHA 追踪（17 测试）、`service` 与 `--standalone` 生命周期、`cli.json` 插件与 `mcp.acpServers` 8 项配置；2026-12-25 补全屏实机进程/内存账单（11 进程 `1,780.8 MiB`、helper 占 `651.0 MiB`）、路线 B（`--standalone --opencode-bin /bin/false` 降至 6 进程 `1,427.8 MiB` 且 `/quit` 清空）、`context7` 远程 HTTP 迁移、`eval`→`shell` 卡片与 `2.8M (279%)` 上下文表盘机制；Bun 1.5.0 更新改用按名重解析和锁文件验收，已真机升级 | 2026-12-27 |

## video-generation

HTML 驱动的 agent 视频生成工具链。

| Article | Summary | Updated |
|---------|---------|---------|
| [HyperFrames：HTML 写视频的 agent 管线](video-generation/hyperframes-html-video.md) | 59K+ stars、HTML 即视频、确定性渲染可进 CI；组合契约（时间轴协议、禁 opacity 初始态与 `<br>`、字体 lint）；WSL 实操（预览走用户浏览器、渲染需 headless Chrome）、core set 10 技能装法 | 2026-10-08 |

## wsl-windows

WSL2 在 Windows 宿主侧的内存/swap 配置、内存回收工具行为、标准账户降低物理内存占用的可达范围、Docker 退出对发行版生命周期的影响，以及 Git 可执行权限与跨平台脚本执行，并收录跨 Windows 虚拟桌面 agent 状态浮窗的窗口约束与验收。

| Article | Summary | Updated |
|---------|---------|---------|
| [WSL2 内存与 swap 配置](wsl-windows/wsl2-memory-and-swap-config.md) | `.wslconfig` 三段（`[wsl2]`/`[general]`/`[experimental]`）；内存默认主机 50%、swap 默认内存 25%、swapFile 默认 C 盘 Temp；swap 扩容并迁移到 D 盘的转义写法；dropCache 与 gradual 共用 CPU 空闲判断；改动需 `wsl --shutdown` 生效 | 2026-12-30 |
| [Windows 内存回收工具与 WSL swap](wsl-windows/windows-memory-reclamation-and-wsl-swap.md) | 清理≠压缩（压缩是内核 Memory Compression，自 Windows 10 RTM 起内置）；RAMMap（分析，Empty 菜单五项 `-Ew`/`-Es`/`-Em`/`-Et`/`-E0`，作用范围与权限未核实）、Mem Reduct（清理）、Process Lasso（CPU 优化，内存清理未验证）；"正在使用腰斩"= WS 塌缩而 Private 不变、Commit 不降反升（vmmem WS 1768MB vs Private 12171MB）；页离开工作集后按修改位去 Modified 或 Standby，配合 2026-10-25 四时间点实测；pagefile 与 WSL swap 两层换页、单 NVMe 下 C:/D: 同盘；删 VHD 前 handle.exe、删除成功≠无占用; 2026-12-29 补宿主机 15.5 GiB 可用内存与 WSL order:7 碎片独立并存实测、Chrome Memory Saver 及 Windows 原生 logman 采集边界；2026-12-30 补 Chrome 的 Memory Saver 实际档位、显卡计数和 WSL 来宾回收前后采样 | 2026-12-30 |
| [标准用户降低 Windows 物理内存占用的可达范围](wsl-windows/nonadmin-physical-memory-reduction.md) | 按进程清空工作集的调用条件（`PROCESS_SET_QUOTA` + `PROCESS_QUERY_INFORMATION`，本次脚本另按 SID 筛自有进程，API 无所有者条件）；RAMMap Empty 五项的作用范围与权限未核实；本机实测清空 146 个进程后 3 秒「使用中」降 1,362 MB、可用升 1,362 MB、工作集 3,726→556 MB，63 秒可用低于基线 657 MB，提交占用未测；适用场景与定期清理的收益边界 | 2026-10-25 |
| [Docker Desktop 退出与 WSL2 发行版存活](wsl-windows/docker-desktop-quit-and-wsl2-lifecycle.md) | 后端日志证 Docker 退出只终止 docker-desktop 发行版、不执行 `wsl --shutdown`；用户发行版消失归因于空闲超时（instanceIdleTimeout 默认 15000ms、`-1` 禁用；vmIdleTimeout 默认 60000ms）为推断；给出验证方法 | 2026-10-10 |
| [WSL 服务排障手法](wsl-windows/wsl-service-debug-playbook.md) | 四个反复使用的手法：`LD_LIBRARY_PATH` 隔离对照判定「库还是程序」、`ss -ltnp` 验证监听地址（`-i lo` 在 WSL 可能解析为 `10.255.255.254`）、`apt-cache policy` 与 `showhold` 看版本来源与锁定、`journalctl` 与 `NRestarts` 确认崩溃循环；每式含适用场景、命令模板、预期输出、误判陷阱 | 2026-11-08 |
| [Git 可执行权限、core.filemode 与脚本执行](wsl-windows/git-executable-modes-and-shell-scripts.md) | 本地权限、Git index、revision 与 `core.filemode` 分层检查；Linux 执行许可与 shebang；MSYS2 `noacl` 环境的执行位推断及适用边界 | 2026-11-21 |
| [WSL 到 Windows 桌面通知桥](wsl-windows/wsl-to-windows-notifications.md) | SIP 前端不处理 Notification API；Herdr `delivery = "herdr"` 只在面板内显示，`"system"` 在 WSL 调用 `notify-send` 但无此命令；wsl-notify-send 桥接方案（Windows .exe + WSL 适配器合并 TITLE+BODY）；六工具 stars/维护/安装对比 | 2026-11-21 |
| [跨虚拟桌面的 agent 状态浮窗](wsl-windows/cross-desktop-agent-status-overlay.md) | 自绘浮窗跨桌面可见的窗口约束（TOOLWINDOW 无 owner、ShowInTaskbar 与隐式 owner、NoResize 才得到 6×30 边条）；按 (repo, sessionId) 分行与 8/30/120 三段计时、心跳只续期、终止于极小边条；Herdr 0.9.5 圆点形状与 gruvbox 配色、done/idle 的 seen 语义与统一空心环取舍；拒绝超大请求时先写响应再丢弃剩余上传；单文件默认只嵌入托管程序集、原生 DLL 旁置（启用 IncludeNativeLibrariesForSelfExtract 才嵌入并在启动前解压）、ZIP 66,101,331 字节；隔离验收与回下载比对 | 2026-11-30 |
| [Windows 宿主用户级字体排查、Maple Mono 版本对照与锁定升级](wsl-windows/windows-user-fonts-locking-and-maple-upgrade.md) | Windows 用户级字体目录（`%LOCALAPPDATA%\Microsoft\Windows\Fonts`）与 `HKCU` 重复安装残留（16 个同内容 `*_0.ttf` 占约 330 MB、7 组双份斜体键）；Maple Mono NF CN v7.900 与 NFM v8.004 的 TTF 指标、GSUB 特性与 advance width/bbox 口径区分；176651426 字节 Release 12 线程 Range 分片下载；Restart Manager 查锁（System/WindowsTerminal/Chrome/FontCache）与 `HKCU\...\RunOnce` 离线替换收尾（待重启验收） | 2026-12-16 |
| [WSL2 互操作 order-7 内存碎片超时、本机缓解与缓冲区四档实测](wsl-windows/wsl2-interop-order7-fragmentation-and-mitigations.md) | binfmt 4 条 hv_sock 10s 超时与内核 order:7（512 KiB）连续环限制（#40795/#41690/#42537 区分）；03:47/03:52 两次 accept4 failed 110 与 Normal 阶对账；四档 rmem_default/wmem_default 实测否定全局调小（32768 对应 PR #41690 16384 且 2 MiB 双向 0/3 全超时）；wsl-open 替代 wslu、sysctl 防碎片、wsl-memory-guard 与 Herdr/OMP 归因边界；2026-12-30 补日常页缓存回收实测、日常与救急独立冷却验证 | 2026-12-30 |
| [Windows 开机卡顿：USB 掉线、磁盘满载与自启取证](wsl-windows/windows-boot-usb-disk-triage.md) | Windows 宿主的 USB 意外移除与换口观察窗、DPS 累计读取与文件级 I/O 的区别、托盘和登录自启的独立验收；冷开机待验证 | 2026-12-30 |
| [Windows Chrome 扩展离线磁盘盘点边界](wsl-windows/chrome-extensions-disk-audit-boundaries.md) | `Default/Extensions/` 混入仅含 `app.launch`/`app.urls` 的早期 Chrome Hosted Apps（不出现在 `chrome://extensions/`，UI 归属 `chrome://apps/` 待核实）；`Preferences` 为空且 `Secure Preferences` 缺少 `state` 字段，实时启用态须以浏览器页面为准 | 2026-12-30 |

## ubuntu-packaging

Ubuntu 的 apt 来源优先级、第三方 PPA 回归的定位与长期防护，以及 Ubuntu Pro ESM 的版本与启用取舍。

| Article | Summary | Updated |
|---------|---------|---------|
| [apt 来源优先级与第三方 PPA 回归](ubuntu-packaging/apt-source-priority-and-ppa-regression.md) | 默认 500 下 apt 取版本号最大者，`4.3.5-3xtradeb1.2604.1` 因此顶掉官方 `4.3.5-3ubuntu1.1`；ttyd 关闭 HTTP 连接时 SIGSEGV（`__lws_close_free_wsi_final` 跳到 `0x61`），用同一二进制换 `LD_LIBRARY_PATH` 对照 3 次请求证实差异在库；三层防护为包级 pin `-1`、`-i 127.0.0.1`（`-i lo` 在本机解析成 `10.255.255.254`）、ESM `+esm1` 修复；ESM 510 高于 500，hold 会连安全更新一起拦住；`esm-apps`/`esm-infra` 启用、`landscape` 关闭 | 2026-11-08 |

## agent-development-environments

多 Agent 工作台（ADE）候选发现、筛选与选型。

| Article | Summary | Updated |
|---------|---------|---------|
| [ADE 候选清单](agent-development-environments/ade-candidate-inventory.md) | 27 个公开仓库（2026-10-26 增 ThinkRail）+ Tern + Orca/Air 桌面过滤；Paseo/bb/Ekko/T3/Nodeterm 源码复核；stars 与 pushed_at 来自 GitHub API 快照（候选表 2026-10-18，ThinkRail 行 2026-10-26）；另登记四个非 ADE 的真工厂方案（2026-10-29）；Orca 行 2026-11-15 标注 Outdated；Tern Web 0.9.30 侧栏按 tab 成行且无同等 Agents 总览 | 2026-11-22 |
| [ADE 选型方法](agent-development-environments/ade-selection-method.md) | 核验纪律、排除项、Tern 插件型归类；本机排序 TUIOS→Paseo→Agent Deck→bb；Provider 适配边界与未实测项；Orca 排除段 2026-11-15 标注 Outdated；Tern Web 按 tab 显示、无同等 Agents 总览；2026-11-24 补检索框架偏差（轻量手机远程层需另开检索词，9 个候选见专文） | 2026-11-24 |
| [ThinkRail 与 JetBrains 的 ADE 版图](agent-development-environments/thinkrail-and-jetbrains-air.md) | ThinkRail 深挖：worktree 工作区、自托管浏览器模式、update 无版本比较、遥测与回环边界、WSL 实测；Air 2026-03 预览接管 Fleet 平台；Gateway WSL2 原生客户端；Projector 独立版暂停；CodeCanvas 停止开发 | 2026-10-26 |
| [T3 Code、Orca 与 Herdr TUI 的运行形态和本地化边界](agent-development-environments/t3code-orca-herdr-run-surfaces.md) | 四层运行拓扑（界面/控制面/agent 进程/状态）、客户端形态（桌面、本机网页、托管网页、手机、TUI；Orca web client 由 runtime 提供）、全本地与账号依赖、OMP 经 ACP 接入 T3 与 Herdr 原生支持、ttyd+Herdr 与 T3 本机网页的取舍；官方文档、源码与 issue 2026-11-15；2026-11-24 补 Web 功能清单与安装配置（T3 T3CODE_LAN 机制、Paseo web-ui 四键与 Tailscale 拓扑、Orca serve 配对与 orca-ide 命名）、11-24 星数（76,689/24,920/135,516，10-18 快照过时）；2026-11-28 补 Herdr App 产品线无 web 客户端官方核查与 ttyd/sip 入口时刻性复核；2026-11-28 补 Orca 安装/配置与代码构成专文链接；2026-11-28 补表面能力：Herdr 无 web 客户端、插件 v1 仅终端 UI，Orca 的 Web/手机客户端、内置浏览器与 Design Mode、行级 diff 批注、Chat UI、bots 与定时任务；2026-12-09 补 Orca v1.4.294 多仓库 worktree、v1.4.300 无头服务限制、Design Mode source map 依赖、orca computer Wayland 边界与 Bot Full access 权限归属；2026-12-30 补 Orca（225,152）/ T3（117,909）星数与包体快照（标 11-24 星数 Outdated）及 Mira/Antumi 横评交叉链接 | 2026-12-30 |
| [Orca 在 Linux/WSL 的安装、serve 与 Web 客户端](agent-development-environments/orca-linux-install-and-web-client.md) | 四产物差异（AppImage/.deb/.rpm/server tar）与 web client 归属；orca-ide serve 默认 6768、绑定地址存在源码回环与实机 0.0.0.0 的 Disputed、Web client URL、Xvfb 回退 Disputed；配置在 profile-state.db（SQLite）与 ~/.orca；WSL serve-only 的 deb/AppImage 取舍；Release 页 Assets 懒加载，deb 直链 225,495,568 bytes；已实装，apt 实际依赖 4 个，sidecar 需 X11 且无 DISPLAY 时未就绪 | 2026-11-29 |
| [Orca 的实现构成与发行物关系](agent-development-environments/orca-codebase-and-distribution.md) | Electron 45.4.1 + React ~19.2.9 + TypeScript ^7.0.2（TS 95.6%）；main/preload/renderer/CLI/orcad 分层；mobile RN/Expo、cloud Workers、native 模块；桌面包内置 orcad，server tar 为并行子集；npm 无官方包（orca 名字属 Plotly） | 2026-11-28 |
| [轻量手机远程工具](agent-development-environments/lightweight-mobile-remote-tools.md) | 9 个候选逐仓核实（2026-11-24 star 快照）：手机浏览器终端、原生 App/PWA、消息审批转发三类；手机端形态 × 连接方式 × OMP 支持对比；Codeman 审批仅提醒、Termly 注册表无 omp、better-remote-control 无 LICENSE 文件、yepanywhere 简介 "no database" 已过时；均未实机安装 | 2026-11-24 |
| [Herdr、Orca 与 Multica：定位、用户画像与开箱真实功能差距](agent-development-environments/herdr-orca-multica-comparison.md) | 截至 2026-12-09（Herdr v0.9.5/v0.1.21/v0.1.23、Orca v1.4.300、Multica v0.14.3）的三家定位、用户画像、四项开箱真实功能差距、架构级独有优势与各自局限对照；2026-12-13 补跨层参照 HumanLayer（协作平台层，与三家单人工作台不同层） | 2026-12-13 |
| [HumanLayer 协作工作台：多机 daemon 与 WSL2 试用](agent-development-environments/humanlayer-collaboration-workspace.md) | 自述 multiplayer coding agent workspace（13037 stars、Apache-2.0、约 48 MB、6048 文件）；四层拓扑与 21 apps / 22 packages 分工；task 为单位的跨会话共享文档；与 Herdr/T3/Orca/Multica 的层级对照；WSL2 两条路径（2026-12-27 标官方云端路径 Outdated：11-04 并入 50 亿美元估值 Factory、12-04 关停 Hosted 并退费、PR #1179 简化自托管）；补 Factory 5 连购与 `Factory-AI` 24 仓闭源核心/外围生态对照 | 2026-12-27 |
| [Mira 与 Antumi 核验及与 Orca、T3 Code 四方横评](agent-development-environments/mira-and-antumi-vs-orca-t3code.md) | 2026-12-30 核实四家均为 Electron 桌面壳（Range 拆 `Mira-0.0.940-linux-amd64.deb` 见 `app.asar` 与约 349 MB 解包体积）；Mira（闭源、11 CLI、Mira Bot 仅驱 Claude Code/Codex、首屏强登、$10–$1,000 Token 转售）与 Antumi（AGPL-3.0、1,638 stars、daemon stdio 管道、多号切额、桌宠/签到插件、Windows 未实机验证及 WSL 双端未实现）对照 Orca（225,152 stars）与 T3 Code（117,909 stars）；包体与功能膨胀反比及大佛爷三档定性 | 2026-12-30 |

## vscode

VS Code（含 serve-web）的设置分层、Web 客户端存储与 Remote 配置位置。

| Article | Summary | Updated |
|---------|---------|---------|
| [VS Code serve-web 的设置分层：浏览器 User 与 WSL Remote](vscode/serve-web-settings-layers.md) | Web 客户端用户设置存于浏览器 IndexedDB（`vscode-web-db` / `vscode-userdata-store`）；serve-web 以请求 Host 作为 `remoteAuthority`，Remote 层读取服务端 `data/Machine/settings.json`；优先级 User < Remote < Workspace < Policy；`window.title` 默认 scope 为 WINDOW，Workspace 层接受、Folder 层不接受；Remote 层值为 `${rootName}`，最终生效值未验证 | 2026-10-21 |
| [VS Code Web Git hook 的 PATH 与 locale](vscode/serve-web-git-hook-environment.md) | Tern hook 找不到 Bun 的进程环境取证；Git 扩展 locale 设置、systemd 用户 PATH 快照与 environment.d 排序、验证边界 | 2026-11-21 |
| [Yazi 远程文件选择器](vscode/yazi-remote-file-picker.md) | 用 Yazi chooser 取代自写 webview picker；继承用户 Yazi 配置与写操作；本机 26.9.1 升级来源与 uv-bun 维护入口；选择退出状态、remote URI 保留与真实 Web 验收边界 | 2026-11-22 |
| [VS Code Web 工作区信任边界](vscode/vs-code-web-workspace-trust.md) | serve-web 工作区信任随 Chrome profile 与服务实例保存；专用测试工作区、独立 Chrome profile 与自动化验收的安全边界；父目录授权混入 profile 与服务数据的失败形态 | 2026-11-22 |
| [VS Code 1.149 Rust + WebAssembly 加速在 WSL serve-web 中的可用性](vscode/serve-web-rust-wasm-acceleration.md) | VS Code 1.149 两项 Rust+WASM 加速（`editor.textMateWebAssembly` 与 `editor.experimentalGpuAcceleration`）默认关闭；桌面端 1.152.0-insider 两项均打包，WSL serve-web（1.150.0 至 1.151.0-insider 共 5 版）仅带 `vscode-textmate.wasm`、未打包 `@vscode/editor-view` 而自动回退 DOM；已在本机 `Machine/settings.json` 开启 TextMate WASM，并记录手动补包边界与旧进程 `(deleted)` / HTTP 202 现象 | 2026-12-16 |

## horizon

AI 驱动的新闻聚合器：多源抓取、profile 评分、双语简报与多渠道投递。

| Article | Summary | Updated |
|---------|---------|---------|
| [Horizon 架构与部署方式](horizon/horizon-architecture-and-deployment.md) | 四阶段流水线、11 种 AI provider、定时与 Actions 计费边界、MCP 7 工具；2026-12-27 同步 v2.0.0 主分支变化：OSS Insight 关停移除与 Bluesky 新增、GitHub Trending、Twitter Playwright Cookie 模式、OpenBB `fetch_filings`、5 套内置 Profile 与 `history_search`、Agent Skill、WeCom 4096 字节自动切卡片/附件、Pages 分语言 Atom 订阅源及社区伴侣项目 MastHead/Hovq（旧口径已标 Outdated） | 2026-12-27 |

## ag-ui

AG-UI agent-用户交互协议：事件模型、生命周期、生态与基线对比。

| Article | Summary | Updated |
|---------|---------|---------|
| [AG-UI 协议与生态](ag-ui/ag-ui-protocol-and-ecosystem.md) | 31 事件 8 族的事件线协议；三种 outcome + RUN_ERROR + 截断的五层结束语义；前端工具回合、共享状态 RFC 6902、interrupt/resume；Svelte/Solid 无客户端、八语言社区 SDK；Known divergences 与处理模型缺口；Vercel/LangGraph/手写 SSE 基线对比；接入判断 | 2026-11-15 |

## webtop

浏览器访问的 Linux 桌面在 WSL 上的组件构成、与 Webtop 的对应关系、免登录入口的剩余边界、i3 Sway 变体的配置错误横幅修复、窗口模式 Ctrl Alt modifier 调整、Selkies 指针尺寸链路、KDE Wayland 输入法启动器与私有桌面可见性边界。

| Article | Summary | Updated |
|---------|---------|---------|
| [Webtop 移植到 WSL：组件、偏离与原因](webtop/webtop-on-wsl-architecture.md) | Selkies 2.2.1 + 嵌套 KWin 6.6.6 / Qt 6.10.2 + Plasma 的画面与输入链路；沿用 Webtop 提交 f33b8d0 的应用与模板、selkies-layers 补丁来源；WSL 侧重写为原生安装、私有 D-Bus/XDG/音频、普通 kcminit、QPA 显式 loader、X11 bind mount 与 systemd 静态单元；补丁按宿主 ABI 构建（build_id cc7e51e、libkwin.so.6 SHA-256 d9a4a76）；2166 包与 11 服务、5 配置身份精确不变；窗口模式 Ctrl+Alt modifier 调整按 i3-banner 文章为准；CPU 编码依据与帧率未测量，21 项视觉待用户 | 2026-11-08 |
| [免登录本机桌面入口：去掉认证与 TLS 之后剩下什么边界](webtop/passwordless-loopback-desktop-access.md) | 成立三条件（`127.0.0.1` 监听、`--enable-https=false` 与 `--enable-basic-auth=false`、七字段 profile）；仍有效防护（普通用户权限、回环、restore 前置 profile 校验、来源 SHA-256 与 provenance）与已失去防护（网络认证、TLS、可区分主体）；停止后资源读数 `null`、`unit_resources=not_run`、整体 `blocked` 的报告语义；7 项访问检查与真实返回值；apply 记录 20261107T145751、恢复记录 20261107T150052、旧记录 20261107T140937 被拒且无副作用 | 2026-11-07 |
| [Selkies 指针尺寸链路与浏览器时序（HiDPI 嵌套会话）](webtop/selkies-cursor-scaling-chain.md) | 指针消息线格式 `cursor,<JSON>` 与字段语义（width/height 前端不读、handle 0 隐藏）；canvas 分支 buffer 取 ImageBitmap 实际像素、CSS ÷ density、移动只改 translate，CSS 分支 image-set 归一而 fallback 不归一；density/DPI 换算链路；服务端两条来源 Pixelflux named default 24px（不乘输出 scale）与嵌套 Sway surface 原始 buffer（只按 cap 缩小），Smithay 进出 focus 发 default；两处已证实浏览器时序缺陷（旧解码迟到覆盖新图 48→24、hide 被覆盖）；本机 scale 2、2744x1724/1372x862、120 秒单条 48x48 样本；根因 unconfirmed、用户确认恢复 | 2026-11-08 |
| [i3 Sway 变体的配置错误横幅：重复键位与修复](webtop/i3-sway-config-error-banner.md) | swaynag 红色 error in config file 横幅由 `Mod4+Return` 重复产生 binding overwrite 触发；唯一定义 `bindsym $mod+Return exec /usr/bin/st` 与 upstream.json 生成硬约束；窗口模式 modifier 调整为 `Control+Mod1` 键盘 + `Mod1` 鼠标（避免 Win 键宿主冲突），native IPC 同 PID reload；capture 收据 20261108T032036-fe44effc6f14 与 20261108T100156-2cb8f075aceb；doctor ok、13 desktop tests、HTTP 200；用户确认消失；与 KDE 变体单端口互斥（wsl-webtop-us2） | 2026-11-08 |
| [KDE Wayland 输入法启动器与 Fcitx 归属](webtop/kde-wayland-input-method-launcher.md) | 警告根因是项目直启 Fcitx 加 `QT_IM_MODULE=fcitx` 全局污染；按官方改 `kwinrc` `[Wayland] InputMethod=/usr/share/applications/fcitx5-wayland-launcher.desktop`，KWin 拥有 socket、私有 D-Bus 激活单一 Fcitx；取消 `QT/GTK/SDL_IM_MODULE`、保留 `XMODIFIERS`；`-platformpluginpath` 方案因 QPA 搜索路径差异被否；重启授权后 `available:false→true`、协议 1、1 IC、无 LD/QT 路径；`[Wayland] InputMethod` 进 capture 白名单；拼音组合输入未实测（用户目视验收项） | 2026-11-08 |
| [私有桌面的共享边界：字体、应用入口与命令路径](webtop/private-desktop-visibility.md) | 同一 WSL，搜索路径不同：系统程序与系统字体共用；配置/数据/D-Bus/音频私有；`terminal-fonts.py` 把 `~/.local/share/fonts` 导入项目 Fontconfig 且 `monospace` 与 `Liberation Mono` 别名选 Maple Mono NF CN（Starship 8 个 codepoint `E0B0 E0B4 E0B6 F418 F432 F43A F0079 F0548` 全覆盖，DejaVu/Liberation 全缺）；`session.environment` 接入既有用户命令目录与 `XDG_DATA_DIRS`（项目数据目录优先）；实测 `wmenu-run` 按命令 PATH 列项、KDE 菜单走 `.desktop` 入口，命令解析成功不等于菜单逐项可见；`.local/bin` 里 `pnpm/pnpx` 损坏链接等为宿主遗留 | 2026-11-08 |

## gcloud-ssh-tunnels

gcloud CLI 建立 SSH 隧道时的进程归属、端口持有者与中转机制边界。

| Article | Summary | Updated |
|---------|---------|---------|
| [gcloud SSH 隧道的进程形态](gcloud-ssh-tunnels/gcloud-ssh-tunnel-process-model.md) | 隧道无持久实体，物理形态是本机进程与连接；直连只需 ssh、compute ssh 走 IAP 需 ssh 加 start-iap-tunnel 子进程、workstations ssh 需 ssh 加 gcloud 主进程；IAP 与 Cloud Workstations 是两套独立中转服务及各自端点与鉴权 | 2026-11-20 |

## phishing-defense

邮件认证滥用、仿冒域名与登录页镜像代理的识别和防护。

| Article | Summary | Updated |
|---------|---------|---------|
| [ESP 租户滥用：认证通过不等于内容可信](phishing-defense/esp-tenant-abuse.md) | 认证链、头部读法、DMARC 边界与账户接管路径 | 2026-11-20 |
| [令牌门控的登录页镜像代理](phishing-defense/cookie-gated-login-mirror.md) | 令牌 Cookie 门控、跳转诱饵、实时镜像证据与凭据/会话路径 | 2026-11-20 |

## omp-turn

OMP 模型循环的 turn、run 生命周期与中途消息投递模式。

| Article | Summary | Updated |
|---------|---------|---------|
| [OMP Turn、Run 与中途消息投递模式](omp-turn/turn-run-and-midrun-messaging.md) | `turn` 定义与 `turn_end` 登记时机；`stopReason: "stop"` 与 `"toolUse"` 同样触发工具执行；`agent_pause` 与 `wakeSources` 四类唤醒源；`agent_end` 唯一终点；非 Goal 长任务步数由模型自主决定；steering / followUp / aside 三种队列的取出时机与打断行为；`joinActiveTurn` admission 边界；`steeringMode` / `followUpMode` 配置；2026-12-08 补谁决定 `turn_end`/`hasMoreToolCalls`/`agent_end`，以及关闭意外停止检测后的七条续行入路及其上限与跳过条件；2026-12-18 补 v19.8.2 steeringTarget: aside 与底层 aside 队列区分；2026-12-19 升级至 OMP 19.8.4 六大类 28 种客户端续行机制（按子系统归类，注明循环内队列先于 agent_end 恢复）、`length` 截断 `toolCall` 下轮回放与 `drop-unparsed-tool-calls` 边界、`advisor.continueSeverity` 门控与顺路捎带项分界；2026-12-20 补 `agent-loop.ts:1535-1539,2050-2092` 内外双层循环与会话层三层分工；2026-12-24 补 `v19.8.12` 将 `steeringTarget` 默认值改为 `aside`（原默认 `steer` 标 Outdated）；v19.8.13（4565c597d6）已回调默认为 steer 且新增 aside 下双击回车直发主 agent | 2026-12-24 |
| [OMP 历史会话续行实证与长时自主运行分析](omp-turn/session-history-continuation-and-long-runs.md) | 2,629 个干净历史会话父子树核验审计（18 类真实案例 / 3 类写入 JSONL 实证 0 次 / 7 类仅存内存或无专用标记；`unexpected-stop` 仅记调用不记判决字段）；排除 `__advisor*.jsonl` 与 `discarded-turn` 不可反推正文边界；1,926 段零人工输入自主长跑 95.9% 单步工具自推进、主会话 66.4% 观察到非工具调用续行或客户端介入（未识别触发源单列）；6 场代表长跑复盘、7/10/11 月 Advisor 介入演变与 2026-12-20 单场分模型 Advisor 快照（注明时刻与会话进行中漂移边界） | 2026-12-20 |

## omp-widgets

Herdr 与 OMP 的自定义 Widget 位置与扩展入口。

| Article | Summary | Updated |
|---------|---------|---------|
| [Herdr 与 OMP 自定义 Widget 位置](omp-widgets/omp-herdr-widget-positions.md) | Herdr 五个显示位置（标签栏右侧 / Agent 条目 / workspace 条目 / 独立 pane / popup overlay）与 16×16 token 限制；OMP 六个扩展入口（`setStatus` / `setWidget` / `ctx.ui.custom()` / `setEditorComponent` / `registerComposerShape` / `registerMessageRenderer`）；`setHeader()` / `setFooter()` 在 interactive 模式无实际实现 | 2026-11-21 |

## agent-auth-boundary

Agent 使用凭据而不接触明文的隔离层级、方案选型与规模证据。

| Article | Summary | Updated |
|---------|---------|---------|
| [Agent 凭据隔离：让工具使用密钥而不接触明文](agent-auth-boundary/agent-key-isolation.md) | 三条泄漏路径；凭据代持、出站代理、沙箱 secret、密文化 `.env`、浏览器 profile 五类方案与 2026-11-25 星数；隔离强度分层；dotenvx 私钥位置、代理域名限制、短时效覆盖范围与系统钥匙串的边界；Apiiro/Nx/keyv 规模数据；本机 guard 的实际覆盖 | 2026-11-25 |
| [Agent 配置的脱敏与扫描边界](agent-auth-boundary/redaction-and-scan-boundaries.md) | 占位符白名单只能整值匹配（混合值整体脱敏）；gitleaks 扩展配置重声明同名规则会替换内置规则导致漏报，应使用顶层或规则级 allowlist；2026-12-25 补 `AUTH_VALUE`/`SAFE_VALUE` 对 `Bearer`/`Basic ${ENV_VAR}` 的整值放行与混合后缀脱敏及 60 项同步测试 | 2026-12-25 |

## llm-wiki

Karpathy LLM Wiki 模式的结构、论证与标准化（OKF），以及沿该模式长出的 skills、工具、应用与平台生态。

| Article | Summary | Updated |
|---------|---------|---------|
| [Karpathy LLM Wiki 模式](llm-wiki/karpathy-llm-wiki-pattern.md) | raw/wiki/schema 三层与 ingest/query/lint 三操作；index.md 与 log.md 两个特殊文件；论证围绕维护成本展开；Google OKF v0.1（2026-06-13）形式化与两个参考实现 | 2026-12-06 |
| [Karpathy LLM Wiki 生态排名与选型](llm-wiki/ecosystem-ranking.md) | 60 余项衍生项目 L0–L5 分档与 star 快照（2026-11-25）；WeKnora、TencentDB-Agent-Memory、agents-flex 的同名能力边界；本仓 Astro-Han 分支位置；描述字段未署名不等于 README 未署名的方法论教训 | 2026-11-26 |

## llm-writing-style

LLM 输出密度、冗长度与表达风格的跨模型实测对比。

| Article | Summary | Updated |
|---------|---------|---------|
| [Gemini 等模型输出密度跨模型实测与反方证据](llm-writing-style/gemini-verbosity-density-cross-model-research.md) | AA-PersonalityBench/Feedback Forensics/YapBench 多源跨模型密度实测；早期 Gemini 1.0 更简短与 Claude Opus 逐句信息密度更高两条反方证据；盲测偏好机制归因；本机 38 条历史密文投诉模型分布（Gemini/GPT/Kimi 均频发，非 Gemini 独有）；11 条「room to breath」精确配对与硬信号阈值 | 2026-12-28 |

## agent-data-semantics

面向 Agent 的企业数据语义层、本体治理与结构化查数方案。

| Article | Summary | Updated |
|---------|---------|---------|
| [NVIDIA Auto Ontology：企业数据语义层自动起草与查数架构](agent-data-semantics/nvidia-auto-ontology.md) | Apache-2.0（19,310 stars，BIRD-Interact 与 BEAVER 第一）；自动起草加专家认证两阶段、六要素本体、Apache Ossie 兼容、11 引擎与 MCP 拒答机制、默认 NIM/Nemotron 角色绑定、适用边界及与 Palantir Ontology 的市场重叠与动机对照 | 2026-12-06 |

## home-network

家庭无线与光猫：诊断顺序、代理环境下的测量陷阱，以及本机光猫 Web 接口与字段判据。

| Article | Summary | Updated |
|---------|---------|---------|
| [家庭 Wi-Fi 诊断手册](home-network/home-wifi-diagnosis-playbook.md) | 测量顺序（射频→空载延迟→DNS→满载）、Fake-IP 下纯 IP 测量、TUN 折叠 traceroute、本机 2.4G/5G 对照（满载延迟 44.35→2 ms，三流 185.9→223 Mbps）、处置优先级与凭据规范 | 2026-12-06 |
| [光猫 Web 接口与字段判据](home-network/fiberhome-hg6045f3-web-api.md) | HG6045F3 的 ajaxmethod 登录流程与接口清单、光功率 -25.09 dBm 读数与六次采样稳定性、IPv6 前缀未下发、运营商私网 WAN、area_code 与 ITMS 域名不一致 | 2026-12-06 |

## software-architecture

软件架构与系统设计的概念界线、代表流派、现实约束与邻近领域对照。

| Article | Summary | Updated |
|---------|---------|---------|
| [System Design 与 Software Architecture 的界线及代表流派](software-architecture/system-design-vs-software-architecture.md) | Fowler、Uncle Bob、Neal Ford 对两词的界定；多视图缩放（4+1、C4）、代码复杂度（Parnas、Ousterhout）、分布式数据（Kleppmann）、系统评审与组织拓扑（ATAM、Team Topologies、Hohpe、Brooks）四派对照；阻力来源分化、三项现实约束与三个邻近领域 | 2026-12-13 |
| [《A Philosophy of Software Design》精读：深模块、设计取舍与事实核查](software-architecture/aposd-critical-synthesis-and-fact-checks.md) | 全书精读：复杂性、投资时机、深模块和出错边界；与 Parnas、Fowler、Uncle Bob 等对照，归纳课程、工程案例、研究口径与命名核查 | 2026-12-27 |
| [交付提速的组织上限：认知债、3X 错配与文化天花板](software-architecture/delivery-velocity-vs-cognitive-debt-and-culture.md) | DX（>90% 采用率、每周 3h45m 中位数）、LDX3 一手全文（GitHub 8 月 agent PR 超人类、五大迁移、高管回 IC、two-pizza 与发布权底线）、Meta 2026 强制转岗 ADO/60.2 万亿 token 刷量/IG 事故反例与 Hashimoto 韧性警示、Fowler & Beck（3X/认知债/BPlusTree3）与 Randy Shoup eBay Velocity（2x 产出撞上 Westrum 文化） | 2026-12-23 |
| [Sean Goedecke：2026 复盘、大厂工程动力学与十篇代表作精要](software-architecture/seangoedecke-big-tech-engineering-and-ai-essays.md) | GitHub Staff 工程师（前 Zendesk）2026 博客复盘（121 篇/47 篇上热门/约 1.5M UV/+30%）与十篇代表作精要：Legibility 与模糊后门、工期反推方案、高流动致大厂烂代码、利率 0%→5% 终结好日子、80% 负荷与避黏合活、无聊系统与 API 铁律、LLM 奖励内行及 15 年职业周期警示 | 2026-12-22 |
| [架构约束的表达、执行与裁决：LLM、确定性程序与人的分工](software-architecture/architecture-constraints-and-execution-boundaries.md) | 区分架构规则的表达形式、判断机制（Computational/Inferential）与强制能力（Hard/Soft），厘清自然语言、DSL 喂给 LLM 与 ArchUnit 等确定性检查程序的边界；结合 Neal Ford & Mark Richards 2026-04-09 O'Reilly Radar 原文（feedback framework、新增组件未必阻断）与 *Architecture as Code* Early Release（计划 2027-03）目录，列明 ADL 执行比例与维护收益的待验证边界 | 2026-12-31 |

## rusty-teams

非官方 Rust + GPUI 的 Microsoft Teams 原生桌面客户端：架构、功能对齐、平台支持与性能边界。

| Article | Summary | Updated |
|---------|---------|---------|
| [Rusty Teams：架构、功能对齐与性能边界](rusty-teams/overview-and-performance.md) | 隐藏浏览器借 MSAL token + 原生 Graph/ic3/Trouter/libwebrtc 架构、ROADMAP 87 % 对齐与 6 项缺失/Out of scope 边界、v0.9.0 三平台产物矩阵、Windows/Linux/macOS 内存 park 与 sleep 实测及与官方 Teams 963 MB 空闲基线对照 | 2026-12-15 |

## software-fundamentals-reading

AI 时代软件工程基本功书单（旧时代 95 本与新时代新锐全量对照）、中文原创与 Thoughtworks 相关书目、人物推荐归因与双轴立场、非书学习载体、选书分类方案、实证依据及 AI 辅助精读流程。

| Article | Summary | Updated |
|---------|---------|---------|
| [AI 时代软件工程基本功书单（全量 95 本重排）](software-fundamentals-reading/ai-era-fundamentals-book-list.md) | 跨 20 余位业界代表人物汇集的 91 本全量重排书单加本仓既有线索补录 4 本（共 95 本，零删减）；五档分层、出版社核验作者与出版日期、Sam Newman 明确推荐 vs References 边界与 TDFlow 实证口径；同步 `#22` *Architecture as Code* 三位作者与 Early Release（计划 2027-03）状态 | 2026-12-31 |
| [基本功重排的实证依据、核心矛盾与边界](software-fundamentals-reading/evidence-contradictions-and-limits.md) | 8 篇 2024–2026 SE 实证论文对照（SlopCodeBench、CodeTaste、TDFlow、Cohesion & Coupling、MSR '26 等）、Ousterhout vs. Uncle Bob 辩论、三组核心路线分歧、新时代《人月神话》重写的 Status: Disputed 对照、推荐者路径依赖与商业激励审计、15 轮本机小样本实验边界及 *Architecture as Code* Early Release 状态与 DSL/确定性检查执行边界补充 | 2026-12-31 |
| [AI 时代新锐人物全量书单与非书学习载体清单](software-fundamentals-reading/new-era-builders-reading-and-learning-catalog.md) | 零删减、全称中英文收录原 95 本之外新增明确外部推荐技术书 7 本（N1–N7）、历史与延伸技术书 9 本（E1–E9）、单列自著与厂商在线教材 5 本（S1–S5）、高频跨界非工程与科幻书 17 本、原 95 本重合与《人月神话》分裂对照 11 本（Status: Disputed），及四类 18 项非书学习载体全表 | 2026-12-20 |
| [AI 时代新锐人物的基本功立场：63 位样本双轴对照、反方实证与归因纠正](software-fundamentals-reading/new-era-builders-fundamentals-stances-and-counterevidence.md) | 无预设人名发现 63 位新时代具名人物（商业 19 + 开源/harness 21 含 Can Bölük 与 Lauren Tan + AI 工程/推理/评测 15 + 反方/复盘/高校 8）；知识门槛 × 代码审查留存双轴 MECE 定位、无人审码与 vibe coding 生产复盘、`lennysbooks.com` 5 类纠正、商业激励审计与反方查询日志 | 2026-12-20 |
| [AI 辅助读书：重度读者做法与认知实证边界](software-fundamentals-reading/ai-assisted-book-reading-practices-and-evidence.md) | Karpathy reader3、fast.ai、Raschka、Cowen、Maes/HN 与 Dornea 的上下文形态与两处归因更正（Thanos 拼写与 Answer.AI 创办人），对照 Frontiers 2025、MSR CHI 2025、Princeton arXiv:2602.14270 与 Memory Machines 四项实证及边界 | 2026-12-20 |
| [read-book 技能的设计依据与验证边界](software-fundamentals-reading/read-book-skill-design-rationale.md) | read-book 技能三处设计前纠正、Q1–Q12 规则与证据映射，2026-12-21 选书书架分支（`render_shelf.py`、独立 `reading/queue.md`、14/14 测试含 Chromium 剪贴板回读），2026-12-27 首本整书（APOSD 23 节）端到端实测与五项迭代，2026-12-28/29 34 篇网页系列实战与 CI CDP 超时修复，及 2026-12-30/31 读前轻量知识诊断设计依据、书架测试去硬编码与 Skills CI 主索引路径补齐 | 2026-12-31 |
| [中文原创技术书与 Thoughtworks 相关书目全量清单](software-fundamentals-reading/cn-native-and-thoughtworks-book-catalog.md) | 新增 55 项带作者、出版社、出版年或版次与核验标记的全表：中文原创技术书 33 项（系统底层、Linux 与网络、编译与语言、数据库、架构、软件工程、机器学习与大模型，含赵炯内核系列 0.11 与 0.12 区分、李航系列改名、动手学深度学习双语例外）、Thoughtworks 中国社区作者 7 项、读书雷达点名新增 11 项（中文原创 6、译著 5）、Thoughtworks 全球新增 4 项；与既有书池重合 15 项的中文版与日期差异对照；Architecture as Code 仍是 Early Release、计划 2027-03 及 #22 在线预览与平装纸书 ISBN 载体差异 | 2026-12-30 |
| [Thoughtworks 中国《读书雷达》历史、点名书目与全球书籍](software-fundamentals-reading/thoughtworks-reading-radar-history-and-books.md) | 主线四期（2013、标 2016、2019、标 2022）的分类、等级、数量与编者自述的分类困难；未找到 5.0；点名书目中文原创与译作；自荐利益关系与社区批评；Thoughtworks 全球书籍出版状态 | 2026-12-21 |
| [读书选材分类方案：浅目录、分面与按需视图](software-fundamentals-reading/reading-list-classification-scheme.md) | 四象限、雷达、目录树与分面四方案对照；采纳 8 个浅主题目录加 5 个分面（主题、技术层次含不适用、载体、进度、读法）加年份元数据与“时间×技术层次”默认挑书四象限；明确一作品一主记录去重口径与 `W` 毕业增补前缀；全量归类已收入 242 条全量分类索引 | 2027-01-01 |
| [软件工程基本功选材全量分类索引（242 条主记录，覆盖全部 240 项）](software-fundamentals-reading/classified-master-reading-index.md) | 按 8 个浅主题目录逐项归类原三批 222 项及个人增补 18 本专著（`W1`–`W16` 毕业增补、`W17` 与 `W18`），合计 240 项（C5 与 C28 各展为 2 条共 242 条主记录：书目 208 + 非书 34），逐条标注辅助主题、技术层次（含 38 条跨界不适用）、载体、出版／发布年份（含 14 条未知／待核／未正式出版如实标记）及原清单位置 | 2027-01-01 |
| [Thoughtworks 与中文社区的非书学习载体及 AI 时代立场](software-fundamentals-reading/non-book-materials-and-thoughtworks-ai-era-stances.md) | 16 项非书条目（P1–P16）：极客时间专栏、在线书与课程的日期；Böckeler、Mugrage、Tornhill 对智能体做 TDD 的不同实验与立场、单体优先、Steve Jones 对敏捷宣言的质疑、咨询利益边界 | 2026-12-21 |
| [手造袖珍系统与实战工作坊清单（Building the Miniature）](software-fundamentals-reading/build-your-own-miniature-systems.md) | Unmesh Joshi 的 ds-patterns-workshop 8 个袖珍系统（含 MAPPING.md 与成对故障测试）、EPFL Programming Reactive Systems（Akka），以及分布式、数据库/协议、网络/操作系统/运维（含 MIT 6.1810 xv6 + OSTEP）、编译器/LLM 四类精选实战项目清单 | 2026-12-22 |
| [信息质量、压缩力与 AI 时代的阅读训练](software-fundamentals-reading/information-quality-and-reading-in-ai-era.md) | 精读 Gurwinder Bhogal《The Most Enlightening Words Possible》：大白话四句主干、补齐时间顺序的香农意外与不确定性关系、高压缩力 vs 易压缩性、postdiction、informability 与“有作者”文本的不可替代性及证据边界 | 2026-12-22 |
| [《道德迷宫》（Moral Mazes）：大科技公司组织动力学与学界评价](software-fundamentals-reading/moral-mazes-big-tech-dynamics-and-reception.md) | 结合 Sean Goedecke 2027-01-01 书评与 1988–2010 学界书评梳理 `W18`《道德迷宫》四项组织机制（效忠与庇护、细节下放即风险转移、公司黑话、舒适感筛选）、高级工程师风险吸收角色、大科技公司与多 AI agent 协作边界（反驳 Zvi、援引 Freeman 与 METR 2026-08 调查），以及样本局限、非常规访谈法与重诊断缺解法等四项批评 | 2027-01-01 |

## apache-ecosystem

Apache 基金会（ASF）在 Rust 基础设施与 Agentic 时代的新项目、治理底座、法务边界与采用现状。

| Article | Summary | Updated |
|---------|---------|---------|
| [Apache Asyncband：执行器无关的 Async Rust 并发原语库](apache-ecosystem/apache-asyncband-runtime-agnostic-concurrency.md) | 原 `fast/mea`（兼代 `fastpool`），2026-12-15 毕业为 ASF TLP（v0.8.1、MSRV 1.86.0、26 API/24 feature/0 默认、crates.io 6.7M/含 `mea` 18.2M 下载）：基于标准 `Future`/`Waker` 补位 Rust std 缺口，对照 `tokio::sync` 语义差异、ScopeDB/OpenDAL/Reqsign/prek 采用案例及未达 1.0/通道吞吐局限 | 2026-12-22 |
| [Apache 基金会在 Agentic 时代的动向、项目与采用现状](apache-ecosystem/asf-agentic-era-initiatives-and-adoption.md) | 三条主线全景：Responsible AI（`llmao`/`Governor`/`Sourcelume`、230 仓安全扫描、董事会博弈与 ICLA 法务红线）及新 TLP `Apache Magpie`（与第三方 Magpie 消歧）、孵化原生项目（Maka/Ossie/Burr/Hamilton/Casbin Gateway/Aegis）、老旗舰 Agent 化（Flink Agents/Gravitino 2.0/Polaris/TVM TIRx/Doris Skills & MCP/SkyWalking AI Sessionizer，含两例 2026 MCP CVE）与实际热度结构性评估 | 2026-12-22 |

## database-storage

数据库形态与访问模式选型、对象/块/文件存储底层盘与文件系统机制、POSIX 语义边界、云网盘存储架构及 VictoriaMetrics/VictoriaStack 可观测性存储组合。

| Article | Summary | Updated |
|---------|---------|---------|
| [数据库形态、访问模式与多存储同步边界](database-storage/database-shapes-and-access-patterns.md) | ByteByteGo（2026-12-24，含 7 图实读）以 access pattern 驱动的 10 种存储形态框架、代表产品与 DB-Engines 2026-12 对象/向量榜口径（InterSystems IRIS 2.22；Pinecone 9.10 专职第 1 / 多模前三为 Elasticsearch/OpenSearch/Couchbase）；反向索引、关系快照 vs 文档、3 副本 quorum、时序均值掩盖 80°C 尖峰、图多路径去重、80% recall@10 及双库 Transactional Outbox + 版本号防乱序机制 | 2026-12-25 |
| [对象存储底层机制、POSIX 边界与消费级网盘架构](database-storage/object-storage-internals-posix-and-cloud-drives.md) | Blob（Azure Blob，Block/Append/Page Blob 与 512-byte 页）、Object（Amazon S3，3+ AZ 99.999999999% durability、1,000 键分页、last-writer-wins）与 Block（Amazon EBS）辨析；SMR 顺序追加、Ceph BlueStore 直管裸盘加 RocksDB（2.5%/4%/1%–2%）、Linux Zoned 现状（XFS 6.15 合入/7.2 转稳定且保留约 1% 常规区，ext4 仍需 dm-zoned）；POSIX 语义与 GCP HNS / Mountpoint for S3 边界；Google Drive（Colossus/Blob Storage 已证实，元数据选型未证实）与 Microsoft OneDrive（M365 SharePoint 官方 Azure SQL + Azure Blob + 逐块 AES 256-bit，个人版沿用范围未核实）架构边界 | 2026-12-25 |
| [VictoriaMetrics、VictoriaStack 与可观测性常见组合](database-storage/victoriametrics-and-observability-stacks.md) | VictoriaMetrics 起源（2018-01 开发、2019-05-22 Apache-2.0 开源、命名由来未查明）与单机/三角色集群架构（insert/storage/select + vmauth）；Metrics/Logs/Traces 三支柱分工及 VictoriaLogs/VictoriaTraces；原生采集器按信号拆分（vmagent/vlagent/vtagent）与 OpenTelemetry Collector 统一单探针边界；四种生产搭配栈与官方扩展标称边界 | 2026-12-26 |

## operations-research

运筹学、组合优化与数学求解器套件的定位、能力边界与工程实践。

| Article | Summary | Updated |
|---------|---------|---------|
| [Google OR-Tools：组合优化求解套件与运筹学边界](operations-research/google-or-tools.md) | Google 开源组合优化求解套件（Apache License 2.0，2026-12-27 快照 15392 Stars/2690 Forks，C++ 核心与 Python/C#/Java 包）：六大能力块（CP*/CP-SAT、Glop/PDLP、MPSolver/MathOpt、装箱/背包/集合覆盖、TSP/VRP、图算法）、MiniZinc 自 2013 年起夺金记录、与运筹学及机器学习/选算法工具的界线、四类典型场景、原生模块与统一封装层切换边界及未核实一手项 | 2026-12-27 |

## programming-languages

编程语言类型系统、效应系统、并发原语及运行时逃逸边界的跨语言规范对照。

| Article | Summary | Updated |
|---------|---------|---------|
| [效应系统三类谱系与直接风格在 JVM/TS 生态的逃逸边界](programming-languages/effect-systems-taxonomy-and-jvm-ts-boundaries.md) | 单子蓝图（ZIO/Effect-TS）、直接风格能力加单次退出（Blood `needs`、Kotlin `context parameters` + Arrow `Raise`、Java `ScopedValue` + `StructuredTaskScope`）与可恢复代数效应（OCaml 5/Koka）对照；`KEEP-0367` 与 Kotlin 2.4.0 稳定边界（含双发布日期 Disputed）、Arrow `RaiseCancellationException`/`RaiseLeakedException`/`raisedOrRethrow`（`1.2.3` 返回闭包检查经 `#3391` 于 `1.2.4` 回退、`2.x` 已移除）、JDK 25 `JEP 506`（不进签名/线程池不继承）、JDK 27–28 `JEP 533`/`543`（受检 `ExecutionException`/不可中断阻塞卡死 `close()`）与 Scala 3 `experimental.captureChecking` 静态捕获参照 | 2026-12-28 |

## pl-runtime-history

以 Java SE 8（2014-03-18）为起点的 18 个编程语言、运行时与生态演进编年史、续写游标及跨年范式专题。

| Article | Summary | Updated |
|---------|---------|---------|
| [编程语言、运行时与生态演进史（2014 起）：总控、追踪清单与游标](pl-runtime-history/overview-and-cursor.md) | 固定 18 个追踪对象、4 条观察维度与轻量化候选队列规则（3–5 条限读不限检索、一手来源即落 raw、限定范围异厂复核）；2014 全年已收官，暂停游标 2014-12-24（原 3 站 15 条 + 补录 3 站 14 条主线与 17 条侧记），2014 队列清空、暂未跨入 2015 | 2026-12-29 |
| [2014 编年史（2014-03-18 至 2014-12-24）：完整年度主线、起点背景与收官格局](pl-runtime-history/timeline-2014.md) | 完整覆盖 2014 原第 1–3 站（15 主线 + 6 侧记）、起点前背景 Python 3.4.0，及补录第 1–3 站（CompletableFuture、Spring Boot 1.0、RyuJIT SIMD、Scalaz Stream 0.4、WebKit FTL、Spark 1.0/1.2、Haxl、V8 TurboFan、Kotlin M9/M10、RxJava 1.0、Rust crates.io 与 1.0 列车排期，另附 11 条窗内侧记含 Python 2.7.9、GHC 7.10.1 RC1、SML/NJ 110.78） | 2026-12-29 |
| [JVM 响应式栈的兴起与收缩（2014–2026）：从宣言标准到虚拟线程边界](pl-runtime-history/jvm-reactive-rise-and-contraction.md) | 梳理 2014 三条并行路线（RxJava 1.0.0、Akka Streams 0.2/1.0-M2 与 Reactive Streams 04-16/17 亮相、Scalaz Stream 0.4 → FS2）、2015 Reactive Streams 1.0.0 与 Java 9 Flow、2022 Akka 切 BSL v1.1（$25M / 3 年 / 2.6.x EOL 2023-10-19）催生 Pekko/Play 3.0 与向 Cats Effect/ZIO 迁移，以及 Java 21 Virtual Threads 后的收缩边界 | 2026-12-29 |

## internet-infrastructure

公网基础设施的物理与逻辑分层、DNS/AS/IXP/BGP/海底光缆/Anycast/CDN/云可用区复制机制及排障视野。

| Article | Summary | Updated |
|---------|---------|---------|
| [互联网隐藏基础设施：物理与逻辑分界、七个环节及排障视野](internet-infrastructure/internet-hidden-infrastructure-and-diagnostics.md) | ByteByteGo（2026-12-31，7 图未识图）端到端拆解与本会话排障机制梳理：物理实体（光纤 ~200 km/ms、路由交换机、机房硬盘）与逻辑规则二分；请求流转 7 个环节（DNS/TTL 9:55→10:25 迁移坑、AS/Transit/Peering/IXP、BGP 商业策略优先与控制/数据面收敛、6,000 km 海缆 60 ms RTT 与 3 次串行 180 ms、Anycast 多地共享 IP 与长连接重连风险、CDN PoP 多级缓存、Cloud Region/AZ 异步丢单 vs 同步断链挡单及第 7 节 regions/zone 笔误）；traceroute 公网三层视野边界与各环节诊断命令映射 | 2027-01-01 |
