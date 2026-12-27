# Gemini 网页池反代项目对照与工具调用机制

> Sources: GitHub API 仓库元数据（stars/forks/language/pushed_at），2026-12-02 快照；各仓库 README 与源码直读——HanaokaYuzu/Gemini-API、Mag1cFall/Gemini-Web2API、FarisHijazi/gemini-web-api、Sophomoresty/gemini-web2api、zexadev/gemini-web2api-go、Nativu5/Gemini-FastAPI、ntthanh2603/gemini-web-to-api、foxhui/WebAI2API、CJackHwang/AIstudioProxyAPI、Mag1cFall/AIStudio2API，2026-12-02；最终选型只读压力测试（issue/PR/release 直读），2026-12-03；本机部署、OMP 端到端实测与 AI Studio 设备验证门槛调研，2026-12-03; gemini-web2api-go v4.33.1 模型清单、BotGuard 思考档根因与 OMP v19.4.1 自动折叠实测，2026-12-04；AIStudio2API v0.3.17 源码与本机 Windows 配对实测、chat-relay 与 WAcry 源码直读，2026-12-06；CLIProxyAPI 与 iBUHub Issue 直读，2026-12-09；OMP 经 gemini-web2api-go 接入时的平台原生能力双通道实测，2026-12-10；Windows Chrome Cookie 自动同步实测摘录，2026-12-12；2026-12-14 AIStudio2API 换机扫码通过与 8 模型生成冒烟实测；zexadev/gemini-web2api-go v4.35.0 发布说明与 v4.34.1...v4.35.0 提交摘录，2026-12-15；2026-12-19 两仓 GitHub 元数据、README、issue #91/#110/#111/#112、release v4.37.0 与本机 8083 健康检查；gemini-web2api-go v4.37.0（56db53e）tool_call 围栏外尾随杂字与双守卫绕过实测，2026-12-22；Gemini /agent 页面 WebChannel 预热与本地 gemini-web2api-go web_channel 配置对照，2026-12-26；zexadev/gemini-web2api-go v4.37.0（56db53eac3fb）multi_turn 内联与 message.txt 触发边界源码直读，2026-12-27
> Raw: [Gemini 网页池反代项目对照：星标、认证方式与工具调用实现](../../raw/ai-coding-agents/2026-12-02-gemini-web-reverse-proxy-ecosystem.md); [Gemini 网页池反代第二轮扫描](../../raw/ai-coding-agents/2026-12-02-gemini-web-reverse-proxy-better-options-scan.md); [AI Pro 四池额度与模型](../../raw/ai-coding-agents/2026-11-28-ai-pro-neon-channels-and-quota-pools.md); [Google AI Pro 权益目录](../../raw/ai-coding-agents/2026-11-28-google-ai-pro-benefits-catalog.md); [反代项目协议与模型表](../../raw/ai-coding-agents/2026-11-28-gemini-web-reverse-proxy-projects.md); [最终选型压力测试](../../raw/ai-coding-agents/2026-12-03-gemini-proxy-final-picks-stress-test.md); [AI Studio Prepay 账单与 Spend Cap](../../raw/ai-coding-agents/2026-12-02-ai-studio-prepay-billing-spend-cap-and-omp-google.md); [本机部署、OMP 实测与设备验证门槛](../../raw/ai-coding-agents/2026-12-03-gemini-proxy-local-deploy-omp-and-verify-account.md); [gemini-web2api-go v4.33.1 模型清单、BotGuard 思考档根因与 OMP 自动折叠实测](../../raw/ai-coding-agents/2026-12-04-gemini-web2api-go-thinking-tiers-and-omp-collapse.md); [AIStudio2API 的 verify-account 状态机与 Windows 远程续签](../../raw/ai-coding-agents/2026-12-06-aistudio2api-verify-account-state-and-pairing.md); [复用真实 Chrome 的 Gemini 反代选项与替代通道](../../raw/ai-coding-agents/2026-12-06-gemini-proxy-alternatives-for-real-chrome.md); [AIStudio2API v0.3.18 升级、续签恢复与验证闸门](../../raw/ai-coding-agents/2026-12-09-aistudio2api-upgrade-renewal-and-verification.md); [OMP 中 Gemini Web 模型的双通道机制与平台原生能力冒烟记录](../../raw/ai-coding-agents/2026-12-10-gemini-web-native-capabilities-in-omp.md); [Chrome Cookie 自动同步会话摘录](../../raw/ai-coding-agents/2026-12-12-gemini-web2api-chrome-cookie-sync-session.md); [AIStudio2API 换机扫码验证通过、双端健康、模型盘点与多模型冒烟实测（2026-12-14）](../../raw/ai-coding-agents/2026-12-14-aistudio2api-verify-pass-models-and-smoke.md); [gemini-web2api-go v4.35.0 发布说明与 v4.34.1...v4.35.0 提交摘录](../../raw/ai-coding-agents/2026-12-15-gemini-web2api-go-v4350-release-and-commits.md); [Gemini 网页反代两仓复核：Sophomoresty/gemini-web2api 与 zexadev/gemini-web2api-go（2026-12-19）](../../raw/ai-coding-agents/2026-12-19-gemini-web2api-two-repos-comparison.md); [Gemini Web2API：tool_call 围栏外尾随杂字、服务端续接自污染与双守卫绕过实测记录（2026-12-22）](../../raw/ai-coding-agents/2026-12-22-gemini-web2api-tool-fence-trailing-text-and-guard-bypass.md); [Gemini /agent 地区拦截分流与 clients6 后缀改写](../../raw/proxy-ops/2026-12-26-gemini-agent-egress-split-and-clients6-suffix.md); [OMP 中 Gemini Web（v4.37.0）提示词装配、工具分流与代理诊断实录（2026-12-27）](../../raw/ai-coding-agents/2026-12-27-gemini-web-v4370-prompt-routing-and-omp-diagnostics.md)
> Updated: 2026-12-27

## Overview

把 Gemini 网页会话转成标准 API 的项目分属两个额度池：`gemini.google.com` 聊天池与 AI Studio 网页池。聊天池的八个项目里，没有一个能在协议层提供 function calling——网页端本身没有这个能力，所有工具调用都是让模型按约定格式吐 JSON 再解析。选型的关键因此不在「有没有工具调用」，而在多账号、出口稳定、多轮续接和解析失败后的补救。

## 两个池子，十条项目

聊天池（`gemini.google.com`）：HanaokaYuzu/Gemini-API（3873 星，库）、Sophomoresty/gemini-web2api（3660，单文件 Python）、foxhui/WebAI2API（1434，浏览器驱动）、zexadev/gemini-web2api-go（1121，单二进制）、Nativu5/Gemini-FastAPI（724）、ntthanh2603/gemini-web-to-api（710）、Mag1cFall/Gemini-Web2API（179）、FarisHijazi/gemini-web-api（9）。

AI Studio 池：CJackHwang/AIstudioProxyAPI（2533，Playwright + Camoufox）、Mag1cFall/AIStudio2API（1283，MakerSuite RPC）。这一池的 `GenerateContent` RPC 原生支持函数与 Google 工具，比聊天池的提示词模拟可靠，代价是要过 BotGuard（Camoufox 或 SpiderMonkey）。

## 认证与运行时依赖

三种认证形态：网页 Cookie（`__Secure-1PSID` / `__Secure-1PSIDTS`，多数项目）、浏览器自动化（Camoufox / Playwright 驱动真实页面）、扩展驱动（FarisHijazi 的 `chrome` 后端让扩展操作已登录标签页，经 WebSocket 转发）。

服务端能否独立轮换取决于会话形态，Chrome 设备绑定会话下 `__Secure-1PSIDTS` 只由浏览器换发，服务端 HTTP 轮换得到 401 或不下发新票，Gemini-API 因此建议改用 Firefox 取；本机 2026-12-03 至 2026-12-12 的日志里 `SIDCC` 家族刷新 454 次、`__Secure-1PSIDTS` 刷新 0 次。

浏览器形态不需要服务端换票，但必须常驻浏览器进程；Chrome 侧可用扩展定时把当前 Cookie 推到反代的同步端点，本机部署与验收边界见 [Gemini Web2API：Windows Chrome Cookie 自动同步与恢复](../gateway-maintenance/gemini-web2api-chrome-cookie-sync.md)。

## 工具调用：聊天池全是提示词级

聊天池的约定格式分两派：

- **代码块派**：要求模型输出 ` ```tool_call {"name":…,"arguments":{…}}``` `，正则提取。Sophomoresty 与 zexadev 都是这个形状；zexadev 在 README 里直说「不是真协议层」，`tool_choice: required` 也只加强制措辞，模型仍可能直接作答。
- **单 JSON 派**：要求模型只回一个 JSON 对象，内含 `tool_calls` 数组。ntthanh2603 用 `"tool_calls"\s*:` 定位并按 schema 校验必填项；Nativu5 在回复完整后校验，调用了未提供的工具返回 502；Mag1cFall 解析失败时换账号重试。

HanaokaYuzu/Gemini-API 与 foxhui/WebAI2API 不提供工具调用——前者是库，后者只做聊天格式转换。

AI Studio 池是例外：`GenerateContent` 的 RPC 原文包含「文本、思考、函数、Google 工具」，这一侧的函数调用来自上游协议，不是提示词模拟。

2026-12-10 补充分支：聊天池在协议层只能靠提示词模拟宿主机 `tool_call`，但 Gemini 网页端还带一批服务端原生能力（实时 Google 搜索、公开网页正文读取、公开数据集、汇率/地图/YouTube 检索、NotebookLM 读取等），执行发生在 Google 侧且不产生 OMP 工具卡片；当前证据是模型报告加平台状态行，尚未保留可逐项核对的工具返回；详细冒烟分级与授权边界见 [OMP 中 Gemini Web 模型的双通道机制与平台原生能力边界](gemini-web-native-capabilities-in-omp.md)。

2026-12-22 补充运行风险：代码块派在服务端长会话续接下，闭合围栏后溢出的尾随字符会被上下文逐轮放大，且在 zexadev/gemini-web2api-go v4.37.0 中一旦坏 tool_call 围栏外存在非空文本，自修复重试与 502/淘汰守卫会因 text == "" 门控而被同时绕过（普通正文内联 toolFenceOpen 标记亦会被静默剥除），完整实测与源码锚点见 [Gemini Web2API：tool_call 围栏外尾随杂字、服务端续接自污染与 502/修复重试双守卫绕过](../gateway-maintenance/gemini-web2api-tool-fence-trailing-text-and-guard-bypass.md)。

## 两池对照：AI Pro 订阅下的模型与额度

| 维度 | gemini.google.com 聊天池 | AI Studio 网页池 |
|---|---|---|
| AI Pro 可用模型 | Gemini 4 Hydrogen、Gemini 4 Neon；Gemini 4 Carbon 需 Ultra | Gemini 4 Hydrogen、Gemini 4 Neon、Gemini Nano Banana 2.1、Lyria 3.5，另有 `<模型>-build` 系列 |
| 额度形态 | 每 5 小时刷新，直到周上限（原文 `Your limit refreshes every 5 hours until you reach your weekly limit`）；Pro 为 Free 的 4 倍 | 每日额度按日重置（原文 `Daily allowances reset each day rather than using rolling windows`） |
| 绝对数字 | 官方不公布，只能看 Gemini 应用 `Settings` 下的 `Usage limits` | 官方不公布，四档表只写 Modest / Higher / Highest quota |
| 工具调用 | 提示词模拟 | 协议级原生 |
| 逆向动机 | 订阅额度只作用于网页界面，API key 用不到聊天池 | 订阅的 AI Studio 每日额度只在网页界面生效；付费 API key 先用已领取的 credits，之后从预充余额扣费（Prepay 要求 paid balance 大于 $0，赠金先于余额使用） |

两池额度互不挤占，这是逆向存在的直接原因：官方 plans 文档原文写明 `Your Google AI plan daily quota applies only within the Google AI Studio web interface. Claimed Google Cloud credits apply to Gemini API requests made with a paid API key`。

## 排序（面向 agentic 用途）

判据权重：工具调用可靠性 > 多轮与状态 > 多账号与出口稳定 > 维护活跃度 > 星标。

1. zexadev/gemini-web2api-go——Cookie 池、每账号粘住出口、服务端多轮续接、MCP server，当天仍在推送，README 记录了大型系统提示冲掉工具指令的修复。
2. Nativu5/Gemini-FastAPI——继承最成熟的 `gemini_webapi` 核心，多账号各配代理，工具校验明确。
3. ntthanh2603/gemini-web-to-api——工具调用有 schema 校验与嵌套误匹配拒绝，三协议齐全。
4. Mag1cFall/Gemini-Web2API——四协议、失败换账号重试，但星标低。
5. Sophomoresty/gemini-web2api——星标最高的一批里唯一三个月未更新的，单轮、工具仅正则。
6. HanaokaYuzu/Gemini-API——核心最成熟，但只是库。
7. foxhui/WebAI2API——无工具调用，价值在 `/v1/cookies` 续登。
8. FarisHijazi/gemini-web-api——扩展后端思路独特，9 星无验证。

### 建议名次与星标名次为何不同

星标回答的是「谁最有名」，建议名次回答的是「今天接上 agent 还能不能稳定跑工具调用」。两者的差距有五个来源：

1. 工具调用这条必要条件先筛掉高星项目。聊天池星标第一的 HanaokaYuzu/Gemini-API 是库、第三的 foxhui/WebAI2API 不做工具调用，两个都直接出局。
2. 星标是累计值，不随项目失效下降。Sophomoresty/gemini-web2api 的 3661 星来自早期领先，近四个月没有推送，工具调用只剩正则提取与单轮。
3. 维护活跃度决定这类项目还能不能用。AI Studio 池的 CJackHwang/AIstudioProxyAPI 星标最高，但 2026-04 起停更，BotGuard 桥的现状无人验证。
4. 可靠性机制在星标里看不见。schema 校验、解析失败重试、换号补救、账号与出口绑定，这些决定多轮工具循环成败，星标无法度量。
5. 封号与受限证据只算减项。项目间的风险比较缺少用户基数与发生率数据，星标高不构成安全证据。

## 第二轮扫描：没有更好的选项（2026-12-02）

同日第二轮检索核实了种子现状与种子外 20 个候选（GitHub 渠道 7、社区渠道 18、重叠 5）。Gemini Web 路径候选的工具调用全部是提示词级模拟：processSession 字段级原生零反例；cyberanrhy/gemini-claude-web2api README 的 'Gemini natively, Claude via text-to-tool conversion' 被同一提交源码反证（工具定义拼进 prompt、regex 提取）；zexadev 新增的 Google 格式端点（issue #58）只做客户端格式转换、复用原上游提示词桥。CJackHwang 的证据同时收窄：现有文档只证明原生函数调用 UI 加 emulated 回退，未证明直连 MakerSuite RPC。

新候选中相对活跃的是 zhiyu1998/Gemi2Api-Server（411 星，2026-12-02 push，封装 Gemini-API 核心）、Amm1rr/WebAI-to-API（1413 星，2026-11-01）、azrinaldi/gemini-stealth-bridge（178 星，2026-11-22）、xwteam/gemini2api（172 星，2026-11-25）、ikhsan3adi/gemini-web2api（67 星，2026-11-28）；没有一个在工具调用可靠性、社区口碑或封号证据上超过种子排序的前列，面向 agentic 用途的排序不变。

封号一手报告的分布：AI Studio 池 2026-11 有多名用户的服务受限自述（AIStudio2API #147、#175，CLIProxyAPI 插件移植 jianli9158 #11），全部是服务功能级、未证实整个 Google 账号封禁；Web 池 zexadev 有一条 Reddit 服务受限自述（部分账号被禁用 Gemini、其他 Google 服务正常）加 HanaokaYuzu #235 受限后恢复个案；Magpie 插件层 #56 一例无法归因后端。所有项目都缺少用户基数与封号率数据，任何「A 比 B 更不容易封号」的说法目前 [unknown]；issue 封禁词零命中不构成低风险证据。

2026-12-03 的只读压力测试复核了最终选型：#91 多步工具循环停止仍 open，报告者有 4KB 短上下文复现；#121 的解析修复已进 main，但 `v4.33.1` release 不含，内嵌三反引号截断与流式重试仍留作已知限制；`gemini-4-neon-thinking` 没有 High 档。替补顺序调整为 Hermes、代码 patch、复杂 shell 参数场景优先对照 ntthanh2603（#124、#126、#127 三个真实 agent 修复），Nativu5 的严格参数校验未对真实 Gemini 实测。AI Studio 侧 Playground 仍有受限个案（#137），`v0.3.16` 的 Build 对话模型默认开启需手动关闭，#351 报 Pro/TIER1 调 `gemini-4-hydrogen` 持续 503；AIstudioProxyAPI 无高星活跃 fork。

## 本机部署、OMP 实测与 AI Studio 设备验证门槛（2026-12-03）

两套主选服务在 WSL2 完成用户级 systemd 部署并接入 `~/.omp/agent/models.yml`：`AIStudio2API` `v0.3.16` 监听 `127.0.0.1:2048`（`UPSTREAM_CHANNELS=playground`、`BUILD_CHAT_MODELS=false`、`WAA_BACKEND=spidermonkey`，`/v1beta/models` 返回 50 个模型且不含 `-build`），在 OMP 走 `google-generative-ai`（`aistudio-local`，`http://127.0.0.1:2048/v1beta`）；`gemini-web2api-go` 从 `main`（`0eafbdb`，含 `#121` 解析修复）编译，默认监听 `0.0.0.0:8083`，通过 `config.json` 设 `"host": "127.0.0.1"` 并以 `-config` 启动收紧至 `127.0.0.1:8083`（`/v1/models` 返回 22 个模型），在 OMP 走 `openai-completions`（`gemini-web-local`，`http://127.0.0.1:8083/v1`）。两把随机密钥存于权限 `0600` 的 `~/.omp/agent/.env`（`AISTUDIO2API_KEY`、`GEMINI_WEB2API_KEY`）。WSL2 下 `/tmp/.X11-unix` 权限为 `0777` 导致 `AIStudio2API` 的浏览器登录调用 `Xvfb` 报错，直接粘贴 Cookie 可绕开；本机 Clash Verge 运行 `gvisor` TUN 时直连导入账号报 `unexpected EOF`，写入 `PROXY=http://127.0.0.1:7897` 重启后导入成功（直连与代理的 `curl` 各连续 5 次均返回 `HTTP/2 302`，未对照 mihomo 连接日志，断流原因仍为推断）。

OMP 端到端实测结果：`gemini-web-local/gemini-4-neon` 直测单工具调用耗时 17.8 秒返回有效 `tool_calls`；精简工具闭环（`omp --no-session --tools read`）总耗时 66.2 秒，经 `data/gemini.db` 核实走了完整两轮（第 1 轮输入 `155138` 字符、正文 `0` 字符、耗时 23.5 秒，第 2 轮输入 `155838` 字符、正文 `19` 字符、耗时 20.4 秒）。全量 OMP 请求体积达 `222 KB`，超过 `128 KB` 内联上限触发打包 `message.txt` 附件上传，首轮耗时 56.9 秒，第 2 轮被 60 秒超时截断；连续多步工具链（`#91`）尚未测试。（2026-12-27 源码直读补注：`v4.37.0` 下仅单轮路径的付费/Workspace 账号超阈值才上传 `message.txt`；开启 `multi_turn=1` 且无图片、`modelCfg.Tool == 0` 时走多轮正文内联、上限 `700000` 字节且永不转附件，详见 [OMP 中 Gemini Web 模型的双通道机制与平台原生能力边界](gemini-web-native-capabilities-in-omp.md)。）`aistudio-local/gemini-4-neon` 首次真实 `streamGenerateContent` 请求即收到上游 `HTTP 503`，要求访问 `aistudio.google.com/verify-account` 完成验证，未跑通真实推理与工具调用。（2026-12-14 换用另一部手机扫码后已在 `v0.4.0` 上打通验证并完成 8 个对话模型单轮生成冒烟，工具调用与 OMP 端到端闭环仍未测，详见 [AIStudio2API 的账户状态与 Windows 远程续签](aistudio2api-account-state-and-pairing.md)。）

AI Studio 设备验证门槛（`aistudio.google.com/docs/verification` 及 Google AI Developers Forum topic 198840、201176、201446）：账号触发验证后，仅接受实体 Android 手机（未 root、bootloader 锁定、已更新 Google Play Services）或 `iOS 16.4` 及以上且开启 `App Clips` 的 iPhone 扫码完成 `Verify device`，不支持短信、语音电话或安全密钥（hardware security keys），且同一未验证项目内新建 API key 无法绕过。无原生 GMS / `Play Integrity` 的华为手机扫码跳转通用 reCAPTCHA 帮助页，手动安装 Google Play Services 后仍报 `doesn't meet device security requirements`。无兼容手机时，官方给出的替代路径是绑定账单改用付费层 API key。

## gemini-web2api-go 模型档位、BotGuard 根因与 OMP 第 4 代配置边界（2026-12-04）

### 22 个模型归并与思考档控制

`gemini-web2api-go v4.33.1`（commit `0eafbdb`）的 `GET /v1/models` 返回 22 个条目，但在 `internal/app/gemini.go:152-204` 的 `Models` 表中，独立对话路由只有 5 个（`gemini-3.6-flash`、`gemini-3.5-flash-lite`、`gemini-4-hydrogen`、`gemini-4-neon`、`gemini-4-carbon`），其余为旧名别名（如 `gemini-3.1-pro` 指向 `gemini-4-neon`、`gemini-3.8-flash` 与 `gemini-3.7-flash` 指向 `gemini-4-hydrogen`、`gemini-4-argon` 指向 `gemini-4-carbon`）、`-thinking` 变体与 4 个媒体模型（`gemini-image`、`gemini-music`、`gemini-video`、`gemini-canvas`）。

在 `internal/` 目录检索 `reasoning_effort` 与 `reasoningEffort` 退出码为 1（无匹配），服务端不解析客户端的 `reasoning_effort`，思考档仅由模型名决定。`internal/app/gemini.go:137-146` 的 `thinkWire()` 按模型配置输出 `thinkingNormal`（1）、`thinkingExtended`（2）或 `thinkingMedium`（4，仅 `gemini-4-argon-thinking-medium`，服务端内部思考且不返回 `reasoning_content`）。三个第 4 代 bare 名称（`:165`、`:171`、`:173`）均未启用 `Thinking: true`，固定按普通档回答。

### BotGuard 校验与 `inner[49]=40` 根因

网页 `StreamGenerate` 请求在 header `x-goog-ext-525001261-jspb`（下标 14 为模型 mode、下标 15 为思考档 1 或 2）与 payload（`inner[79]`、`inner[80]`）双处携带模型与思考档，服务端以 header 为准（`internal/app/gemini.go:1102-1122`、`CHANGELOG.md:607-613`）。浏览器发送请求时会在 `inner[3]` 放入 BotGuard token、`inner[4]` 放入配对 nonce；HTTP 代理缺少浏览器 BotGuard JS VM，代码刻意不发 `[3,4]`（`CHANGELOG.md:9`、`:619-620`、`gemini.go:234-237`）。

付费号缺失 `[3,4]` 时，高价值请求会挂起超时；代理通过 `applyMode8Slots`（`gemini.go:243`）与 `applyNoHangSlots`（`:253-273`）补入 `inner[49]=40` 绕过挂起，代价是服务端忽略 High 思考档并按普通档返回：

| mode | 模型 | 不带 `inner[49]=40` | 带 `inner[49]=40` | 思考档结果 |
|---|---|---|---|---|
| 3 | 4 Neon | 付费号普通 0/5、thinking 0/3 全部超时 | 普通 5/5、thinking 3/3 成功 | High 被关闭，仅回报普通 4 Neon（`gemini.go:186`、`:271`） |
| 8 | 4 Carbon / Argon | 什么都不带 9/27 成功（只带另外 7 个槽 0/3） | 15/15 成功 | High 被关闭，仅回报普通 4 Carbon（`gemini.go:190-192`、`:236-237`、`:243`） |
| 1 | 4 Hydrogen | 普通档偶发 48 秒；High 档 5/5、3/3 稳定 | 普通档稳定 5-9 秒 | `:263` 仅对 `thinkingNormal` 补 49，思考档不补，付费号保留 4 Hydrogen High 并返回 `reasoning_content`（`:183-184`） |

`applyNoHangSlots`（`gemini.go:253-273`）按 mode 分别限定补槽条件：

- **mode 8（4 Carbon / Argon）**：`mode == 8` 时无条件调用 `applyMode8Slots`（补入 `inner[49]=40` 与另外 7 个抓包槽位），不检查登录态、付费档位或思考档。
- **mode 3（4 Neon）**：`mode == 3 && signedIn` 时补 `inner[49]=40`（只检查登录态，不查付费档位也不区分思考档；匿名带 `49=40` 会 0.2 秒回空响应）。
- **mode 1（4 Hydrogen）与 mode 6（Auto）**：`signedIn && paid && (mode == 1 || mode == 6) && tw == thinkingNormal` 时才补 `inner[49]=40`，其中 `paid` 由 `internal/app/tier.go:17` 通过 `jSf9Qc` 查询账号档位（免费号返回 1、Ultra 返回 6，大于 1 判定为付费号）；思考档不补以保留 High，免费号及档位查不到时不补，避免临时对话 `inner[45]` 失效。

2026-12-15 发布的 `v4.35.0`（`#146`，commits `5413d99`、`8b4dffa`、`e2220ef`）为 Google Workspace 账号补出分支：`jSf9Qc` 返回 `BardErrorInfo 1007` 时记为 `tierWorkspace`（`-1`，缓存 12 小时，不判为付费号），`applyNoHangSlots` 改为接收档位并在 `tierWorkspace` 请求 mode 3（Neon）与 mode 8（Carbon）时将 `inner[49]` 设为 `0`（个人号行为不变）；无内容帧且匹配 `BardErrorInfo 1061` 时直接以 `errAccountNoGemini` 结束，不再当空响应重试，也不计入账号失效。作者手上没有 Workspace 账号，该改动依据提报人 3 个号对照数据，未由作者实测。

### OMP v19.4.1 自动折叠、`requiresEffort` 钳位与第 4 代配置

OMP 的 `models.yml`（`models-config-schema-bundle.ts`）不支持手写 `thinking.effortRouting`，但 `model-registry.ts:2259` 会对合并后的配置模型调用 `collapseBuiltVariants(combined)`。`pi-catalog/src/compat/collapse.ts:516-566`、`:1117-1139` 的 `deriveThinkingPairFamilies` 按 `spec.provider` 分组，把同 provider 下定价兼容的 `X` 与 `X-thinking` 折叠为单个逻辑模型 `X`，生成 `effortRouting: { off: X, <efforts>: X-thinking }`（`:556-558`）；跨 provider 不会合并。

Gemini 4 模型 id 命中 OMP 内置身份后会被回填 `requiresEffort: true`（即使成员显式写 `requiresEffort: false`，探针确认仍回填），`pi-catalog/src/model-thinking.ts:60`（`clampThinkingLevelForModel`）与 `pi-ai/src/stream.ts:1430`（`normalizeMandatoryReasoningOptions`）会将 `off` 钳位到最低支持档位。实测向折叠后的 `gemini-4-hydrogen`（配 `efforts: [high]`）发 `--thinking off` 请求，`data/gemini.db` `requests` 表（`id=41`）记录 `model=gemini-4-hydrogen-thinking`、`upstream_model=4 Hydrogen High`；对照 bare 请求（`id=40`）记录 `model=gemini-4-neon`、`upstream_model=4 Neon`。因此同 provider 成对配置 `X` 与 `X-thinking` 会使普通档不可达。

2026-12-04 本机 `~/.omp/agent/models.yml` 的 `gemini-web-local` 调整为仅保留 `gemini-4-hydrogen`、`gemini-4-neon`、`gemini-4-carbon` 三个 bare 第 4 代条目并运行 `./pull.sh` 同步（`updated=1 would_update=0 unchanged=100 missing=0 protected_slots=45`）。该配置下 `omp models --json`（`models-cli.ts:78`）显示五档选择器 `[minimal,low,medium,high,xhigh]`，但服务端固定按普通档回答；隔离配置实测将 `reasoning` 改为 `false` 会输出 `{"reasoning":false,"thinking":null}` 以隐藏选择器。Neon 与 Carbon 的 thinking 变体当前无 High 收益；需要 Hydrogen High 时，可单独替换为 `gemini-4-hydrogen-thinking`，或新增独立 provider 分开挂载以避开同 provider 自动折叠。

## Windows 远程续签与「复用真实 Chrome」的边界（2026-12-06）

`AIStudio2API` 的远程配对只接受带 Chrome OAuth 材料的账户：从 Windows 本机 Chrome 导入的账户，`setup --remote` 才留在前台每 100 分钟续签；`--login`、Cookie 导入、文件导入都是上传一次即退出（`docs/development.md` L96-L105）。续签走 `chromeauth.Refresh`，而该包的非 Windows 构建全部返回「Chrome OAuth 导入仅支持 Windows」，所以 Linux 版 `--renew` 必然失败，把 `runtime/remote-renewals.json` 复制到 WSL 也无法绕过。

本机实测：Windows 客户端完成导入并成功续签一次，同日 `generateContent` 仍返回 503 `verify-account`。续签成功不等于生成被放行。

本次检索到两条复用真实浏览器的路径，缺口都很明确：

- `BinaryBeastMaster/chat-relay`：扩展把文字或图片填进已打开的 AI Studio 标签页，用 `chrome.debugger` 拦截响应。源码只取纯文本与思考文本，不产出 `tool_calls`，不支持流式，依赖 DOM 选择器。过检表现未实测。
- `WAcry/AIStudio2API`：要求关闭所有 Chrome，用 `--remote-debugging-port` 与全新 `--user-data-dir` 另启实例并在其中登录，不是接管现有标签页；代码中无工具调用支持。

同类项目 `iBUHub/AIStudioToAPI`（Issue #244 明确绑定 Camoufox）与 `CJackHwang/AIstudioProxyAPI` 与 2048 的实现路线相同，都是新开浏览器环境；过检表现没有可比较的实测数据。以上限于本次检查的项目，未做 GitHub 全量普查。

## 2026-12-09 复核：Build App 中继失效与替代通道

2026-12-09 对 `router-for-me/CLIProxyAPI` 的 Issue 直读：

- `#7079`（2026-10-28）：AI Studio Build App WebSocket 通道调流式生成返回 `400 PROXY_GENERATION_DISABLED: streamGenerateContent is not supported`，浏览器提示旧版 Gemini API 配置已停用；2026-11-03 维护者称 Google 已停用该特性，Issue 仍为 open/pending。
- `#2884`：该通道要求 Chrome 一直开着 AI Studio Build App 标签页维持 `ws://127.0.0.1:8317` WebSocket；标签页休眠、刷新或广告拦截器都会断流。
- `#7095`（2026-10-29）：只修复 SSE 分片重组，未处理 `PROXY_GENERATION_DISABLED`。

其他候选：`iBUHub/AIStudioToAPI` 最后推送 2026-10-28，`#292` 报 400，`#142` 报切号 180 秒超时；`BinaryBeastMaster/chat-relay` 与 `WAcry/AIStudio2API` 不支持 `tool_calls`，前者也不支持流式。

结论：AI Studio 网页池这条赛道上，没有项目在原生 `tool_calls` + 流式 + 活跃维护的组合上超过 `Mag1cFall/AIStudio2API`。想要更高稳定性，应换通道：`agy` 的官方订阅池，或付费 Gemini API key；本机 `gemini-web2api-go` 可作 Gemini 应用池的兜底，但工具调用仍是提示词模拟。

证据边界：本次是 2026-12-09 的检索与 Issue 直读，不是 GitHub 全量普查。

## gemini-web2api-go v4.35.0 稳定性与工具提示词演进（2026-12-15）

`v4.35.0`（`v4.34.1...v4.35.0` 共 8 个提交、12 个文件改动）除上述 Workspace 账号 `inner[49]=0` 与 `1061` 处理外，还包含四项变更：

- **流式改写重对齐（`#135` `#137`，`b04d1a3`）**：旧版 `deltaTracker.Push` 与 `remainingOf` 要求已发文本严格为新帧前缀，上游改写末尾 2 字节或一小段（61 字节）即丢弃后续 945 / 1227 字节且仍以 200 结束。新版新增 `internal/app/stream_resync.go`，经 `resyncOffset` 先退回公共 UTF-8 字符边界，改写段 ≤512 字符按编辑距离对齐、更长时用末尾 64 字节作锚点续发。
- **多轮续接清零失败计数（`#141`，`7c66b35` / `a32e572`）**：开启 `multi_turn` 时续接成功即清零账号 `fail_count`，与单轮路径一致。（2026-12-27 复核 `v4.37.0` `server.go:350-355` 与 `conversation.go:464-467`：满足 `multi_turn=1`、`len(images) == 0` 且 `modelCfg.Tool == 0` 时进多轮分支，带客户端 `tools` 亦走首轮内联上限 `700000` 字节加增量续接、不转 `message.txt`，任一条件不满足则回落单轮附件路径，详见 [OMP 中 Gemini Web 模型的双通道机制与平台原生能力边界](gemini-web-native-capabilities-in-omp.md)。）
- **`<Timeline>` 渲染（`#139`，`8fedf7e`）**：`<Timeline>` / `<TimelineEvent>` 转为 Markdown 列表，仅认行首标签并跳过代码围栏。
- **工具提示词新增无预算声明（`#91`，`79dea9d`）**：提报人抓取上游原始帧确认「tool budget exhausted」提前收工由上游模型自行生成，发出的 prompt 中 0 处 `"budget"`，删去「Know when to STOP」仍 3/3 提前收工。新版在带工具提示词中明写没有工具调用 / 轮次预算；作者 12-05 登录号 40 次 0 次拒绝未复现该问题，压制效果仍待提报人验证。

2026-12-15 当日探测时，本机 `http://127.0.0.1:8083/` 仍运行 `v4.34.1`，尚未升级实测；2026-12-19 复测已运行 `v4.37.0`，见下一节。

## 2026-12-19 复核：两仓维护、本机 v4.37.0 与 Sophomoresty 协议迁移报告

2026-12-19 查询两仓 GitHub 元数据：

| 仓库 | stars | forks | 最近推送 | release | 开放 issue |
|---|---:|---:|---|---|---:|
| Sophomoresty/gemini-web2api | 3697 | 801 | 2026-08-14 | 无 release | 25 |
| zexadev/gemini-web2api-go | 1316 | 240 | 2026-12-17 | v4.37.0（2026-12-17） | 37 |

Sophomoresty/gemini-web2api 的 README 模型清单仍停留在 3.x 代，无 release，最近提交停在 2026-08-14。开放 issue 中 #110 报告生成链路迁到 `processSession` 后模型路由不再选中模型，#111 报告图片 URL 的 SSRF 与 Docker 镜像内默认 API key 问题，#112 报告响应慢或超时；三者均无回复。以上是提交者报告，本机未复现。

zexadev/gemini-web2api-go 在 2026-12-17 发布 v4.37.0，近期改动包括多轮会话不再续接时删除网页会话、o200k 词表编入程序、免费与匿名上下文上限降到 9 万 token。README 对照表列出 Cookie 池、代理池、每账号出口绑定、`strict_model`、管理面板、SQLite/MySQL/PostgreSQL、MCP 与 `/v1/videos`；限制包括单 IP 突发 80-180 次触发 `/sorry`、默认 `per_ip_rph=80`、提示词级 function calling、Chrome DBSC 下 `__Secure-1PSIDTS` 换发 401 与浏览器导出限制。多步 agent 工具循环的 #91 仍为 open，最新活动 2026-12-18。

本机 `http://127.0.0.1:8083/` 在 2026-12-19 返回 `status: ok`、`version: 4.37.0` 与 23 个模型，清单含 `gemini-4-neon`、`gemini-4-carbon`、`gemini-4-hydrogen`、`gemini-4-argon` 及对应思考变体。这是运行中的健康接口证据，未发起真实生成请求。

本次复核维持原排序：面向 agentic 与多账号使用选 zexadev/gemini-web2api-go；Sophomoresty/gemini-web2api 只适合单账号、单文件 Python 小脚本场景。

## 负结果与边界

页面加载阶段捕获到的 clients6 家族域名只有 `waa-pa`、`ogads-pa`、`signaler-pa`，没有 `geminiweb-pa.clients6.google.com`（生成通道）也没有 `alkalimakersuite-pa.clients6.google.com`（AI Studio）。前者只在代理协议文档里出现，真实页面发消息时是否触发未测；后者与 `gemini.google.com` 无关。

2026-12-26 补充实测：登录态无头 Chromium 首次加载 `https://gemini.google.com/agent` 仍只命中 17 个常规主机名，未触发 `geminiweb-pa.clients6.google.com`；聚焦 `[role="textbox"]` 并输入 `"hi"`（未按回车）后，前端立即向 `geminiweb-pa.clients6.google.com/v1/executeGraphqlStream` 发起 WebChannel 预热（`HTTP 200`）。`/agent` HTML 的 `WIZ_global_data` 亦将 `GK6dn`、`HUGLxb`、`ZT1yof` 均设为 `"https://geminiweb-pa.clients6.google.com"`（用于 `/v1/conversations:streamGenerate?alt=sse`、`/v1/processSession` 与 `/v1/executeGraphqlStream`）。同机 `gemini-web2api-go` 配置 `web_channel: false`，OMP 对话继续走 `gemini.google.com` 传统 `StreamGenerate`，因此当 `*.clients6.google.com` 未被后缀规则覆盖时，网页 `/agent` 会被分流到香港而 OMP 仍走 `agy`（详见 [域名定向代理规则：把指定域名固定到代理组](../proxy-ops/domain-targeted-proxy-rules.md)）。

全部项目都靠网页 Cookie 或浏览器会话访问消费者服务，属第三方软件访问，许可需按各自服务条款判断；Antigravity 条款只约束 Antigravity。

第二轮补充的负结果：20 个候选中未发现 geminiweb-pa processSession 字段级原生 function calling；已核实不支持工具调用的新候选有 qutek/gemini-web-api、Lutiancheng1/gemini-webapi-proxy、Punit-Dethe/Spike-AI-Gateway-Manager（已读路由不接收 tools 不返回 tool_calls）；封禁词零命中（含 issues 已禁用的 fork）不等于低风险。

## See Also

- [Google Gemini API CLI 与 AI Pro 四池 Neon 渠道](google-gemini-api-cli-and-neon-channels.md) — 四个额度池的归属与官方 API key 通道
- [Antigravity 第三方客户端政策、执行范围与计费边界](antigravity-third-party-policy.md) — 条款边界与封禁先例
- [AIStudio2API 的账户状态与 Windows 远程续签](aistudio2api-account-state-and-pairing.md) — restricted 持久化、生成核对与 Windows-only 续签机制
- [OMP 中 Gemini Web 模型的双通道机制与平台原生能力边界](gemini-web-native-capabilities-in-omp.md) — 聊天池模型在 OMP 中的服务端原生能力冒烟分级、授权闸门与选路准则
- [Gemini Web2API：tool_call 围栏外尾随杂字、服务端续接自污染与 502/修复重试双守卫绕过](../gateway-maintenance/gemini-web2api-tool-fence-trailing-text-and-guard-bypass.md) — 代码块派提示词级 tool_call 围栏在服务端续接下的自污染放大、双守卫绕过与普通正文静默剥除实测
- [域名定向代理规则：把指定域名固定到代理组](../proxy-ops/domain-targeted-proxy-rules.md) — Gemini `/agent` 经 `geminiweb-pa.clients6.google.com` 的分流根因与 `DOMAIN-SUFFIX,clients6.google.com` 后缀改写
