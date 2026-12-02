# Gemini 网页池反代第二轮扫描：新候选、原生工具调用反例核查与封号一手报告（2026-12-02）

> Source: GitHub API 仓库元数据与检索（repo_view / search_repos / search_issues / search_code / search_commits，2026-12-02 快照）；候选仓库 README 与源码固定提交直读；Reddit r/GeminiAI、Linux.do、V2EX、NodeSeek 帖文提取；三路并行检索（种子复核 + GitHub 宽搜窄核 + 社区口碑与封号专查）
> Collected: 2026-12-02
> Published: 各来源无统一发布日期，标 Unknown

## 1. 任务与基线

以同日生态快照（`raw/ai-coding-agents/2026-12-02-gemini-web-reverse-proxy-ecosystem.md`）的 10 个种子为基线，回答三个问题：有没有更好的选项；候选有没有做到协议层原生 function calling；各项目 Google 账号封禁一手报告如何分布。硬指标：支持 tool calling、社区口碑好、封号风险低于同类。

## 2. 种子复核快照（2026-12-02 第二次取数）

| 仓库 | stars | forks | 最近 push | open issues | 近 30 天 commits |
|---|---:|---:|---|---:|---:|
| HanaokaYuzu/Gemini-API | 3878 | 606 | 2026-11-16 | 30 | 4 |
| Sophomoresty/gemini-web2api | 3661 | 794 | 2026-08-14 | 13 | 0 |
| CJackHwang/AIstudioProxyAPI | 2533 | 430 | 2026-04-22 | 21 | 0 |
| foxhui/WebAI2API | 1434 | 360 | 2026-07-10 | 39 | 0 |
| Mag1cFall/AIStudio2API | 1290 | 261 | 2026-11-29 | 10 | 85 |
| zexadev/gemini-web2api-go | 1131 | 218 | 2026-12-02 | 16 | 93 |
| Nativu5/Gemini-FastAPI | 725 | 126 | 2026-11-24 | 0 | 93 |
| ntthanh2603/gemini-web-to-api | 711 | 187 | 2026-11-26 | 0 | 11 |
| Mag1cFall/Gemini-Web2API | 184 | 49 | 2026-11-27 | 2 | 17 |
| FarisHijazi/gemini-web-api | 9 | 3 | 2026-10-19 | 1 | 0 |

- 取数方式：GitHub REST 仓库元数据、issue 搜索 `repo:<owner>/<repo> is:issue is:open`（不含 PR）、commit 搜索 `repo:<owner>/<repo> committer-date:2026-11-03..2026-12-02`（搜索索引计数）。相对同日第一次快照：zexadev push 由 2026-11-30 更新至 2026-12-02，其余 push 日期不变。
- 工具调用复核：六个支持工具调用的 Gemini Web 种子维持提示词级结论；HanaokaYuzu/Gemini-API 与 foxhui/WebAI2API 代码反查（`repo:<owner>/<repo> "tool_calls"` 0 命中、grep.app `function_call` 0 命中）未找到自定义函数调用，索引有限不能断言绝对不存在。
- CJackHwang/AIstudioProxyAPI 证据收窄：现有文档只证明 auto 优先原生函数调用 UI、失败回退 emulated 文本注入（docs/function-calling.md），未证明直连 MakerSuite RPC；#325 open 报 $defs 无法编码。Mag1cFall/AIStudio2API 协议文档展示上游 GenerateContent 结构化函数声明与 function call 响应字段（docs/protocol.md）；#228 报 v0.3.13 丢工具历史，已 closed。
- zexadev/gemini-web2api-go：issue #58 维护者说明新增的 Google 格式端点只做格式转换、复用原有上游调用链——「面向客户端兼容 Google 原生格式」不等于网页协议原生函数调用。#91 open（多步工具循环问题）、#121 open（长上下文流式工具输出偶发解析失败，维护者 2026-12-02 称主分支修复部分、尚待发版）。

## 3. 种子封禁词检索（命中数是关键词匹配，不是封号报告数）

每仓执行 `repo:<owner>/<repo> is:issue (ban OR suspended OR blocked OR account OR 封号 OR 封禁)` 与窄搜 `(banned OR suspended OR restricted OR 封号 OR 封禁)`：

| 仓库 | 宽搜 | 窄搜 | 最近匹配更新 |
|---|---:|---:|---|
| HanaokaYuzu/Gemini-API | 73 | 8 | 2026-11-20 |
| Sophomoresty/gemini-web2api | 9 | 3 | 2026-10-18 |
| CJackHwang/AIstudioProxyAPI | 8 | 4 | 2026-07-29 |
| foxhui/WebAI2API | 6 | 5 | 2026-11-05 |
| Mag1cFall/AIStudio2API | 41 | 13 | 2026-12-02 |
| zexadev/gemini-web2api-go | 16 | 5 | 2026-11-24 |
| Nativu5/Gemini-FastAPI | 7 | 1 | 2026-11-18 |
| ntthanh2603/gemini-web-to-api | 15 | 1 | 2026-11-17 |
| Mag1cFall/Gemini-Web2API | 3 | 0 | 2026-11-27 |
| FarisHijazi/gemini-web-api | 0 | 0 | 无 |

首仓宽搜只返回前 50 条，未逐条审计；已确认的报告按下限计、总数 [unknown]。

## 4. 封号与服务受限一手报告（按池归类）

### 4.1 AI Studio 池（协议级原生函数调用所在池）

- Mag1cFall/AIStudio2API #147（2026-11-12）：多名用户及维护者报告 AI Studio/Applet 功能受限；维护者称 15 个账号中招，另一用户自述未用 Build 的 15 个账号中 3 个受限（https://github.com/Mag1cFall/AIStudio2API/issues/147）。#175（2026-11-20）：一用户称使用 Build 后账号立即失效（issues/175#issuecomment-7039108871）。#2（2025-12-24）：作者自述曾因共用浏览器指纹封号。#150（2026-11-13）：维护者表示当时移除高风险 Build 实现。反方个例：#178 仅用 Playground 用户称四账号稳定；#137 一用户 2026-11-30 称一周未再触发 403（此前有）。
- jianli9158/cpa-plugin-aistudio2api #11（2026-11-12）：一用户自述使用 -build 后 AI Studio Applet 使用权限受限、其他用户也中招（https://github.com/jianli9158/cpa-plugin-aistudio2api/issues/11）；README 标注 -build 默认禁用、可重新开启。
- 以上均为服务功能级受限，未证实整个 Google 账号封禁；成因与发生率 [unknown]。

### 4.2 Gemini Web 池

- zexadev/gemini-web2api-go：#16（2026-08-21）作者自述实测遇 IP 级 sorry 拦截、未遇账号封禁，付费号阈值未经实测（issues/16#issuecomment-5368131851）；Reddit r/GeminiAI 帖 1y5vx5g 有用户自述大量使用该网关后部分账号被禁止使用 Gemini、其他 Google 服务仍可用（https://www.reddit.com/r/GeminiAI/comments/1y5vx5g/thoughts_on_geminiwebtoapi/，服务级受限自述，因果与永久性未经核验）。
- HanaokaYuzu/Gemini-API：#235 一用户自述账号及 IP 受限，2026-03-11 称 Google 已解除限制（issues/235#issuecomment-4037403195）；#156 为 30+ 账号同 IP 被登出与 CAPTCHA；#180 维护者解释浏览器退出可能是 Cookie 轮换。
- BUKOWSKIREAL/magpie-gemini-web（zexadev Web + Mag1cFall AI Studio 后端的插件层，251 stars，2026-12-02 push）#56（2026-11-11）：用户自述登录后不到一分钟 Google 账号无法登录，未说明走哪个后端，不能归因具体底层仓（https://github.com/BUKOWSKIREAL/magpie-gemini-web/issues/56）；2026-11-08 第三方文章转述「十个账号一个被封」但无可核对一手原帖；Magpie 官方 X 提醒该插件与旧 Antigravity 代理属同类风险（x.com/magpie_router/status/2122763336521748667）。
- Mag1cFall/Gemini-Web2API #32（2026-11-23）：CAPTCHA/IP soft-ban，用户称网页仍正常；维护者称 v0.2.2 部分修复并按出口冷却。
- CJackHwang/AIstudioProxyAPI #221 的封号自述发生在讨论者转用 geminibalance 与官方 Google API 项目期间，不归因本仓。
- 其余种子未发现可归属的自身封号报告（查询词见第 8 节），零命中不等于低风险。

### 4.3 明确排除的移花接木案例（不归因 Gemini Web 反代）

- 2026-01-06 Linux.do 用户使用 Antigravity Tools 两天后 Google 账号被封（linux.do/t/topic/1411301/1）。
- 2026-02-07 Reddit 用户 OpenClaw + Antigravity OAuth 被限制，网页与其他 API 正常（reddit.com/r/openclaw/comments/1qyaalr）。
- 2026-11-12 V2EX 用户曾用 Antigravity Tools、近期用 Magpie，三个账号 Antigravity 服务受限但网页 Gemini 可用（v2ex.com/t/1256508）。
- 2026-11-15 Linux.do Web2API 风险帖的两个封号回复分别指向 CPA 的 Antigravity 服务与未指明项目的 AI Studio（linux.do/t/topic/3182295/2、/5）。
- HanaokaYuzu/Gemini-API #267 封的是 DeepSeek 账号，非 Google。

## 5. 种子外候选（两渠道共核实 20 个去重仓库：GitHub 渠道 7、社区渠道 18、重叠 5）

宽搜覆盖：GitHub search_repos `gemini web api` 总命中 6394（工具单次最多显示 50）、`gemini reverse proxy` 109、`gemini web2api` 113、`gemini2api` 34、`gemini cookie` 189、`gemini openai proxy` 994、`unofficial gemini` 262、`topic:gemini topic:reverse-proxy` 61、`geminiweb-pa` 0；awesome-reverse-engineered 清单直读补获 Amm1rr、zhiyu1998、xwteam、XD06、cyberanrhy 等（github.com/alexgaoth/awesome-reverse-engineered）。

### 5.1 有工具调用且活跃的候选（Gemini Web 路径全部提示词级模拟；插件层 BUKOWSKIREAL 的 AI Studio 后端为原生，见行内说明）

| 仓库 | stars | 最近 push | 工具调用实现（源码证据） | 封禁词命中 |
|---|---:|---|---|---|
| Amm1rr/WebAI-to-API | 1413 | 2026-11-01 | build_tools_prompt 要求只输出 {"tool_call":…} JSON（src/app/services/providers/gemini/shared.py#L186-L209） | 0；宽词 6 条均非封号 |
| zhiyu1998/Gemi2Api-Server | 411 | 2026-12-02 | README 原文「tools（提示词围栏模拟）」；封装 HanaokaYuzu 核心 | 1（#33 性能问题） |
| azrinaldi/gemini-stealth-bridge | 178 | 2026-11-22 | README 原文 'Prompt-based tool calling with JSON Schema validation'；uTLS/HTTP2 无浏览器 | 0；宽词 8 条均非封号 |
| xwteam/gemini2api | 172 | 2026-11-25 | schema 与 JSON tool_calls 拼入 prompt（app/utils/tools.py#L148-L192）；#10 用户报 Claude Code 偶发畸形调用，维护者称 v1.6.38 加一次重生成 | 0；宽词 3 条均非封号 |
| ikhsan3adi/gemini-web2api | 67 | 2026-11-28 | fenced tool_call JSON；工具定义超 30 KB 时丢弃参数 schema 仅留名称描述 | 0 |
| one880808/gemini-web2api | 110 | 2026-05-30 | Sophomoresty 的 Cloudflare Workers 移植 | 0 |
| kodelyx/free-gemini-api | 110 | 2026-11-19 | 要求输出含 JSON 的标签再本地解析；发布说明的 native 字样不代表上游原生 | 0 |
| goehou/gemini-web2api | 91 | 2026-09-13 | Sophomoresty fork，issues 已禁用 | 0（禁用状态下无意义） |
| BUKOWSKIREAL/magpie-gemini-web | 251 | 2026-12-02 | 插件层：Web 后端 zexadev（实验性提示词）、AI Studio 后端 Mag1cFall（原生） | 封号报告见 4.2 |
| zinda2000/gemini-web2api | 4 | 2026-11-15 | ToolBridge 注入定义 | 0 |
| Avasz/gemini-web-to-openai-proxy | 6 | 2026-11-26 | 注入函数描述与文本语法 | 0 |
| n0madic/go-gemini-web2api | 7 | 2026-06-01 | fenced tool_call JSON | 0 |
| dresar/go-gemini-web2api | 0 | 2026-09-21 | 与 n0madic 共用同一工具转换 Git blob | 0 |
| cyberanrhy/gemini-claude-web2api | 29 | 2026-06-18 | 见 5.2 冲突案例 | 0 |
| cyberanrhy/gemini-web2api | 2 | 2026-06-20 | fenced tool_call JSON（直接源码确认，code search 曾误报 0） | 0 |

### 5.2 「原生工具调用」声明核查

- cyberanrhy/gemini-claude-web2api README 原文 'Gemini natively, Claude via text-to-tool conversion'；同一固定提交源码把工具定义与 fenced tool_call 指令拼进 prompt、regex 从生成文本提取（gemini/gemini_web2api.py#L472-L491）。README 声明被源码反证：Gemini 路径实为提示词模拟 [conflicting，源码优先]。
- processSession 反查：GitHub search_code `repo:<仓库> "processSession"` 在 zhiyu1998、azrinaldi、xwteam、ikhsan3adi、cyberanrhy 各 0 命中，Amm1rr 403 限流。本轮候选范围内未发现 geminiweb-pa processSession 字段级原生 function calling。
- AI Studio 例外：jianli9158/cpa-plugin-aistudio2api（21 stars，2026-11-30 push）为 Mag1cFall/AIStudio2API 的 CLIProxyAPI 插件移植；Playground 路径字段级原生：函数声明编码进 GenerateContent wire[6]、响应从 part[10] 解码 FunctionCall、历史函数结果写 part[11]（internal/aistudio/tools.go、generate.go、request.go）。封号报告见 4.1；历史安全审计 #1（浏览器凭据提取/进程注入，v1.0.1 移除）与 #2（未认证日志暴露，v1.1.0 修复）均已处理，当前代码未独立复审。

### 5.3 核实后不满足工具调用的候选

- qutek/gemini-web-api（9 stars，2026-06-06）：已读 Chat Completions 路由只取最后一条 user 消息，不接收 tools 也不返回 tool_calls（apps/server/src/routes/openai.ts）。
- Lutiancheng1/gemini-webapi-proxy（11 stars，2026-06-24）：Chat Completions 路由只传 model 和 messages。
- Punit-Dethe/Spike-AI-Gateway-Manager（1 star，2026-05-29）：Gemini 服务端接受 tools 字段但不注入 prompt、不返回 tool_calls。
- jaigouk/gemini-proxy（1 star，2026-02-08）：[unknown]；MCP 服务端工具不等于模型侧 function calling。

### 5.4 发现但未入围或已归档（均无超过种子的证据）

zqbxdev/webchat2api（401 stars，Gemini 格式 functionCall 转换未证实完整工具循环）、Guardinary/web2gem（179 stars，已归档）、zemenbeg/gemini-web-proxy（41 stars，2026-01-19，自述 prompt engineering 模拟）、XD06/gemini-free-api（18 stars，ntthanh2603 重塑，OpenAI 工具桥接实验性）、Godde3s/gemini-free-api（8 stars，AGENT_MODE 提示词转换）、Bowen-0x00/gemini-web2api（2 stars，架构自述提示词编译）、ops120/gemini2api-new（0 stars）、kyleobrien91/gemini-web-openai-proxy（0 stars）、Rafix4x/gemini-api（1 star，实现待查）。

## 6. 反方查询记录（工具 / 完整 query / 命中 / 结论）

- HanaokaYuzu 无工具反查：search_code `"tool_calls"` 0、grep.app `function_call` 0；foxhui 同词双工具 0 → 未发现反例，索引有限。
- 种子工具可用性反查：`repo:<owner>/<repo> is:issue "tool" (failed OR broken OR error)` 命中 Sophomoresty 9、CJack 17、AIStudio2API 20、zexadev 10、Nativu5 8、ntthanh2603 10、Mag1cFall/Gemini-Web2API 0、FarisHijazi 0；直读 #97（Sophomoresty 用于 Cline 只能走 1–2 次工具调用）、#121（zexadev 长上下文解析失败）、#96（ntthanh 空参数，v1.3.1 修复）、#228（AIStudio2API v0.3.13 丢工具历史，已 closed）。
- 「zexadev 只 IP 不账号」反查：web_search `"zexadev/gemini-web2api-go" "封号" 没有` 7 条——作者自述未遇封号，但 Reddit 另有一人自述服务受限；不支持 IP-only 安全保证。
- AIStudio2API 高风险反查：#178 Playground 四账号稳定、#137 一周无 403；#147 另有未用 Build 也受限者 → 不能断言 Playground 安全。
- 「Sophomoresty 长期未封」反查：web_search `"Sophomoresty" "gemini-web2api" "banned" Google account` 3 条，未找到归属封禁自述；#45 正面个案有限（维护者 2026-07-21 称未收到报告）。
- 候选封号反查：azrinaldi `"TOS_VIOLATION" OR "account_banned" OR "suspension" OR "terminated"` 0；zhiyu1998 `封号 OR 账号被封 OR suspended OR banned` 0；各候选 Tavily 定向查询均返回 10 链接、无一手封号个案。
- 网页原生反查：Tavily `"Gemini web" "native" "function calling" internal StreamGenerate` 10 条，最相关命中 zexadev #58 实为客户端格式转换 → 维持「未发现原生反例」。

## 7. 口碑与活跃度补充

- zexadev：Linux.do 作者推广帖约 4.7k 浏览、263 点赞（linux.do/t/topic/2715181）；近 30 天 93 commits。
- zhiyu1998：Linux.do 2026-01-21 有用户推荐（linux.do/t/topic/1496636/6）；独立博客评价适合实验、提醒 Cookie 失效与不宜生产（bosh.zz.ac/posts/230442482.html）。
- HanaokaYuzu：NodeSeek 用户称 Cookie 连续 3–4 天未失效；近期 #383/#381/#374 未见仓主回复。
- Sophomoresty：近 30 天 0 commits；#111 open 报 SSRF 与公开默认 API key（未经独立验证）；#74 维护者称大工具列表问题已修复。
- CJackHwang：近 30 天 0 commits；#319 作者 2026-05-09 称暂时无时间维护。
- Nativu5：近 30 天 93 commits；Linux.do 介绍帖为作者自评。
- BUKOWSKIREAL：Linux.do 推广帖为作者自评；#77 open 报 Web 工具额度幻觉。

## 8. 证据边界

- 全程只读取证：未部署、未运行任何项目，未发起真实生成请求，工具调用解析成功率未测。
- issue 关键词命中数不是封号案例数。封禁词查询：种子宽搜/窄搜见第 3 节；英文 E=`banned OR suspended OR disabled OR ban`，中文 C=`封号 OR 封禁 OR 风控 OR 停用`，候选统一 Q=`banned OR suspended OR disabled OR ban OR 封号 OR 风控`；未做全量评论普查。
- 零命中不等于低风险：样本小、goehou 的 issues 已禁用、无用户基数与使用时长数据；任何项目间「封号风险更低」的比较均 [unknown]。
- pushed_at：zhiyu1998、cyberanrhy/gemini-claude-web2api、jianli9158 由 GitHub 搜索日期区间推断（可能滞后）；Mag1cFall/Gemini-Web2API 取 2026-11-27（REST 直读；缓存值 2026-11-21 与已见 2026-11-27 commit 冲突时取新者）。
- star 增长未做历史时间序列；Reddit 评论精确时间因 403 未能取得；30 天 commits 为 GitHub 搜索索引计数（2026-11-03..2026-12-02）。
