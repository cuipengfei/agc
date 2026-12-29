# OMP 中 Gemini Web 模型的双通道机制与平台原生能力边界

> Sources: 本机 OMP（`gemini-web-local/gemini-4-neon`，经 `gemini-web2api-go` 接入）2026-12-10 实测记录与 `~/.omp/agent/managed-skills/gemini-web/SKILL.md` 重构摘要; 本机 gemini-web2api-go v4.37.0 /mcp 探测、OMP 19.8.6 cli.js 摘录与生图冒烟, 2026-12-21; 本机 /mcp web_search 冒烟与 8 条来源 URL 检查, 2026-12-21; 本机 WSL2（OMP 19.8.14、gemini-web2api-go v4.37.0 运行态与日志/JSONL/SQLite 取证）、zexadev/gemini-web2api-go v4.37.0（56db53eac3fb）源码直读、gemini-web SKILL.md 与 omp/agent/config.yml 核对, 2026-12-27; Gemini 网页端云端 Linux 沙盒只读实测与 Google Cloud 官方 CPU 平台文档核对, 2026-12-27; Responses 协议切换与模型目录核验，2026-12-29
> Raw: [OMP 中 Gemini Web 模型的双通道机制与平台原生能力冒烟记录](../../raw/ai-coding-agents/2026-12-10-gemini-web-native-capabilities-in-omp.md); [本机 OMP 19.8.6 接入 Nano Banana 3 三通道与 gemini-web MCP 实测记录](../../raw/ai-coding-agents/2026-12-21-omp-nano-banana-3-channels-and-gemini-web-mcp.md); [OMP 19.8.6 generate_image 回退链、retry.fallbackChains 与 MCP 请求头行为摘录](../../raw/omp-config/2026-12-21-omp-19-8-6-generate-image-fallback-and-mcp-headers.md); [gemini-web MCP web_search 实测与 OMP 19.8.6 搜索回退链边界摘录](../../raw/ai-coding-agents/2026-12-21-gemini-web-mcp-web-search-probe-and-omp-fallback-boundary.md); [OMP 中 Gemini Web（v4.37.0）提示词装配、工具分流与代理诊断实录（2026-12-27）](../../raw/ai-coding-agents/2026-12-27-gemini-web-v4370-prompt-routing-and-omp-diagnostics.md); [Gemini Web 云端 Linux 沙盒 MicroVM 架构、cgroup 边界与无网卡 TLS 审计实测（2026-12-27）](../../raw/ai-coding-agents/2026-12-27-gemini-web-cloud-sandbox-microvm-and-egress-probe.md); [协议核对与三宿主切换](../../raw/ai-coding-agents/2026-12-29-gemini-web2api-responses-three-host-switch.md)
> Updated: 2026-12-29

## Overview

在 OMP 中经 `gemini-web2api-go` 反代接入 Gemini 网页端模型（如 `gemini-web-local/gemini-4-neon`）时，模型并非只能走 OMP 注入的提示词级工具调用，而是同时处于两条并行通道之中：一条面向本机宿主的提示词级 `tool_call` 通道（以正文内联注入为主，仅在单轮路径且已登录付费/Workspace 账号正文超阈值时回退上传 `message.txt` 附件），另一条是 Google 服务端内部闭环执行的平台原生能力通道。理解这两条通道的边界，决定了哪些只读查询可以省去客户端往返，以及哪些操作必须切回 OMP 宿主工具。

## 双通道执行路径对比

| 维度 | Gemini 网页端服务端原生能力 | OMP 宿主 `tool_call` 通道 |
| --- | --- | --- |
| 执行位置 | Google 服务端单次请求内部闭环完成（查询、回填上下文、续写正文） | 模型按注入的 `tool_call` JSON 协议输出代码块由本机 OMP 执行回传；`v4.37.0` 下 `multi_turn=1` 且无图片、`modelCfg.Tool == 0` 时走多轮正文内联（永不转 `message.txt`），仅单轮路径的付费/Workspace 账号超 `max_prompt_bytes` 时生成 `message.txt` |
| OMP 界面表现 | 无工具调用卡片，仅在回复前透出若干行检索状态提示 | 完整展示工具调用卡片、入参与返回结果 |
| 往返与治理 | 单轮完成、省客户端往返；不受本机扩展拦截或 `search-routing` 约束 | 至少增加一轮客户端往返；受本机 OMP 配置、扩展拦截与日志留痕管辖 |
| 适用范围 | 联网检索、公开网页与数据、公开 Google 服务、已授权云端能力 | 宿主机文件、命令、代码编辑、git、本机端口与服务 |

### 本机客户端改用 Responses（2026-12-29）

`gemini-web-local` 已在 OMP、OMO Native 和 OpenCode 原地切换到 `/v1/responses`，仍经同一个反代访问 Gemini 网页端。此版本仍接收思考档位，但 Responses 不回传思考过程；只有反代对客户端的响应格式发生变化，双通道的执行位置不变。目前已核对配置和模型目录，尚未实测切换后的多轮工具续接。见 [协议对照与三宿主切换](../gateway-maintenance/gemini-web2api-compaction-and-responses.md)。

### v4.37.0 提示词装配、`message.txt` 触发边界与双锚机制（2026-12-27 源码与运行态核验）

2026-12-27 核验本机 `gemini-web2api.service`（`MainPID=551`）实跑二进制为 `v4.37.0`（`vcs.revision=56db53eac3fb45d290db4ece3e99b3c0c4c86b1a`、`vcs.modified=false`），同目录 Git `HEAD` 仍停在 `0eafbdb0263ca9afe5ddd5ee03cb143f6b9c7403`（`v4.33.1 + #118`）。查本机运行配置（`config.json` 为 `{}`、`data/gemini.db` `kv.runtime_config` 为 `multi_turn: 1`、`max_prompt_bytes: 128000`）与 `journalctl` 最近 220 行统计（`continued=48, fresh=15, attachment=0`），并直读上游 `v4.37.0` 源码确认以下装配边界：

1. **配置优先级（`config.go:121-137`、`runtime.go:95-147`）**：最终生效顺序为管理面板持久化 SQLite `kv`（`runtime_config`） > `config.json`/CLI > 代码默认值（`MultiTurn: false`、`MaxPromptBytes: 128000`）。
2. **多轮路径完整条件与不转附件约束（`server.go:350-355`、`conversation.go:464-467,622-653`）**：当且仅当同时满足 `rtCfg().MultiTurn`（`multi_turn=1`）、`len(images) == 0`（无图片输入）与 `modelCfg.Tool == 0`（普通文本对话模型，非内置媒体工具型模型；与 OpenAI 请求里的客户端 `tools` 参数无关，带客户端 `tools` 同样走该分支）时进入 `callGeminiConv`。首轮内联发送全量历史与 `tools` 指令，后续续接命中历史前缀时只发新增消息、历史留服务端；该路径**永不转 `message.txt` 附件**，付费号受 `promptInlineMaxBytes`（`700000` 字节）正文硬上限约束（超限返回 `limitInlineMax`），免费/匿名号另受 `freeContextTokens`（`90000` tokens）约束。
3. **单轮路径的 `message.txt` 触发条件（`context_file.go:27-215`、`gemini.go:840`）**：上述三条件任一不满足（`multi_turn=0`、请求带图片或调用 `modelCfg.Tool != 0` 的内置工具模型）时走单轮 `callGemini` → `routePrompt`。免费号或匿名号一律内联（超 `90000` tokens 直接报错，不看 `max_prompt_bytes`）；仅已登录付费号或 Workspace 号（`largeContextTier`）正文超过 `max_prompt_bytes`（上限夹到 `700000` 字节）且总量不超过 `paidContextTokens`（`900000` tokens）时，才生成并上传 `message.txt` 附件。
4. **顶尾双锚与预算声明（`messages.go:95-198`）**：首部以紧凑 `json.Marshal(defs)`（`#109`）注入 `[System instruction]` 与 `Available tools`；尾部追加 `[System instruction — highest priority]`、单步行为 few-shot 示例（`run_command`）与 `"There is NO limit on tool calls or turns: you have no tool budget, iteration budget or quota here, so it can never be used up."`（`#91`）。源码注释记实测依据：Codex `42KB` prompt 不加尾锚会拒调工具，弱模型（`anon 3.6 Flash`）不带示例 `0/4` 命中、带示例 `3-4/4` 命中且 `0/4` 抄假名；针对 `#91` 提前收工，提报人抓帧确认 prompt 中 `0` 处 `"budget"`，删 `STOP` 句仍 `3/3` 提前收工，作者 12-05 登录号 `40` 次 `0` 次未复现。核对本机 `omp/agent/config.yml:640-641` 实有 `softRequestBudget: 200` 与 `softRequestBudgetNotice: true`，反代「无次数上限」文案仅代表反代不截断，不覆盖 OMP 宿主或子代理的真实预算。

## 2026-12-10 冒烟结果（12 项，模型报告、待复核）

上一轮 Gemini 会话按用户要求对 12 项平台原生能力做了只读冒烟，模型报告 8 项通过、4 项因扩展授权中断。该会话的 OMP 工具返回只有 `Delivered.` 与平台状态行，没有保留可逐项对照的原始输出，下表数值属模型报告的待复核结果；可直引原文的只有 Calendar 授权中断消息。

### 模型报告通过的 8 项

| 类别 | 项目 | 模型报告 | 回传摘要（模型回答原文） |
| --- | --- | --- | --- |
| 联网与数据 | 实时 Google 搜索 | 通过 | 查询 `IANA reserved domains example.com`，返回 10 条带摘要与链接的结果（如 `IANA-managed Reserved Domains`） |
| 联网与数据 | 读取公开网页正文 | 有条件通过 | 传入搜索结果里的 `https://www.iana.org/domains/reserved` 提取完整正文与 IDN 测试域名表；直接传入未出现在对话或搜索结果里的 `https://example.com` 触发 `POLICY_DECISION_DENY` |
| 联网与数据 | 公开数据集检索 | 通过 | 搜索 `global temperature`，返回 2 条数据集记录（`Global Temperature Time Series`、`Global temperature increase by scenario 2100`） |
| 媒体检索 | 网页实拍图检索 | 通过 | 检索城市地标，返回维基百科来源的实拍图与链接 |
| 实时信息 | 实时汇率查询 | 通过 | 返回 `1 USD = 6.6745 CNY`（截至 2026-12-10 22:52 北京时间） |
| 实时信息 | Google 地图地点检索 | 通过 | 检索城市地标，返回评分 `4.5`（822 条评价）、地址与简介 |
| 实时信息 | YouTube 视频检索 | 通过 | 搜索 `Google Gemini API`，返回 2 条视频及章节（如 `Gemini API with Python - Getting Started Tutorial`） |
| 个人知识库 | NotebookLM 笔记本列表 | 通过 | 列出当前账号下的 13 本现有笔记本 |

### 两道边界的证据等级

1. 模型报告：**公开网页读取前置条件**：目标 URL 必须已经出现在当前会话或前置搜索结果里，才能被网页读取能力正常抓取；凭空传入未出现过的外部 URL 会被会话安全策略拒绝并返回 `POLICY_DECISION_DENY`。
2. 会话记录直引：**个人工作区扩展授权闸门**：Google Calendar 为本轮直接触发并被授权闸门拦截的实测项，返回：`Sure. First, I'll need your permission to turn on the Google Calendar app.`。Gmail、Google Drive（含 Docs、Sheets、Slides）与 Google Keep / Tasks 同属依赖 Gemini 网页端扩展授权的个人工作区应用，本轮未逐一重复触发弹窗。OMP 纯文本通道无法点击网页端授权弹窗。

## 账号级地理位置注入

机制推断：Gemini 网页端会话上下文带有账号级城市位置（形如 `<CITY>, <PROVINCE>, <COUNTRY>`），注入来源未逐一排除。即使代理出口位于其他地区，只要 Google 账号在网页端设置过常用位置或同步过绑定设备定位，服务端仍会把该城市上下文带入会话。

## 选路准则与配套 Skill

2026-12-10 已将 `~/.omp/agent/managed-skills/message-txt-tool-channel/` 重命名并更新为 `~/.omp/agent/managed-skills/gemini-web/SKILL.md`，作为运行时路由规范：

- **触发条件**：仅当会话附带包含 `[System instruction]`、`Available tools` 与 `tool_call` JSON 协议的 `message.txt`，且当前运行的是 OMP 中的 Gemini Web 模型（如 `gemini-web-local/...`）时同时生效。
> **Status: Outdated** (2026-12-27)
> 该「必须存在 `message.txt`」硬前提已被 `v4.37.0` 源码与本机运行日志证伪（详见上文 `server.go:350-355` 与 `conversation.go:464-467`：`multi_turn=1` 且 `len(images) == 0`、`modelCfg.Tool == 0` 时全程正文内联，本机 220 行日志 `attachment=0`）。`~/.omp/agent/managed-skills/gemini-web/SKILL.md` 已于 `2026-12-27T14:28:52.667Z` 更新为：只要 `<workstation>` 为 `gemini-web-local/...` 且上下文（首轮正文、会话历史或 `message.txt` 附件任一）包含 `tool_call` 协议与 `Available tools` 即生效。

- **默认选用原生能力**：不需要碰宿主机资源的只读联网检索、公开网页正文读取、公开数据集、汇率与地图、YouTube 检索和 NotebookLM 读取，可直接走平台原生能力以减少客户端工具往返。
- **必须切回 OMP 工具**：涉及宿主机文件、命令、代码编辑、git 与本机服务时必须走 `tool_call`；当用户要求 OMP 界面展示明确的工具调用卡片、要求按 `search-routing` 走指定检索源，或需要本机扩展拦截与日志留痕时，改走 OMP 的 `web_search` / `agy_web_search`。

2026-12-27 重写后的 `gemini-web` skill 将重叠与独有能力细化为 11 类分流规则：凡触及本机 WSL2 文件/代码/git/本地端口/跨日留存日志、浏览器自动化与表单交互（`eval` `browser` 与 `ask`，因云端 `web_browser_agent:actuate` 与 `ask_question` 依赖网页弹窗确认）、跨模型长期记忆与技能管理、本地代码子代理编排、以及需在终端实际获取媒体文件的生成（OMP `generate_image` 或 8083 `/mcp`）均走 OMP；纯云端一次性计算、普通只读公网搜索与会话内 URL 正文读取、Gemini 官方文档（`capabilities:retrieve`）与 Google 公开垂直服务（Maps、YouTube、航班/酒店、行情/汇率、Shopping、NotebookLM，skill 第 36 行保留服务级名称）、以及已在网页端预先授权的个人工作区扩展走 Gemini 原生；历史会话按来源分流（本机用 OMP `session://`/`archive`，Gemini 网页/App 用 `conversations:list`/`read`）。同时增补三项协议约束：网页可视化组件（`image_agent:fetch_images`、`inline_viz:search_templates`、`google:show_file`）在 OMP 终端无法渲染卡片/Canvas；调 OMP 工具须输出单一纯净 `tool_call` 围栏且普通正文避写字面量三反引号 `tool_call`；反代无次数上限不覆盖 OMP 宿主预算。注：skill 第 41 行的「裸 IP HTTPS 握手失败」已于同日后续经云端沙盒单边实测复现（见下文 `1.1.1.1` 握手失败记录），但第 28、41 行的海外域名延迟对比与容器闲置回收 TTL 仍缺实测留痕。

## 同端口 `/mcp`（`gemini-search-mcp` 4.37.0）独立通道

2026-12-21 实测本机 `gemini-web2api-go` v4.37.0 在 `http://127.0.0.1:8083/mcp` 暴露 Streamable HTTP MCP 服务（`serverInfo: gemini-search-mcp 4.37.0`，协议 `2025-03-26`，`capabilities: {"tools": {}}`，无 `resources`/`prompts`）。无头请求返回 HTTP `401 invalid_api_key`；实测同时接受 `Authorization: Bearer`、`x-api-key`、`x-goog-api-key` 三种请求头（均返回 HTTP `200`）。

`tools/list` 暴露 5 个工具：

- `web_search`（必填 `query`）：通过 Google Gemini 联网检索并返回带来源链接的综合回答。
- `generate_image`（必填 `prompt`，可选 `image_urls`）：用 Nano Banana 生图或编辑，图片直接附在结果里；已在 OMP 会话中经 `gemini_web.generate_image` 实测出图（`local://mcp/gemini_web.generate_image-15fcf9ec235ad040.jpg`）并内联显示。
- `generate_music`（必填 `prompt`）：用 Lyria 生成约 30 秒音乐片段并附带音频。
- `create_video_task`（必填 `prompt`，可选 `input_reference`、`size`：`1280x720` 或 `720x1280`）：发起 Veo 视频任务（说明注明 `Needs a paid account.`）。
- `get_video_status`（必填 `id`，可选 `include_video`）：查询视频任务并在完成后附带 MP4。

OMP 19.8.6 挂载边界：`V2t` 对 `http`/`sse` MCP 的 `headers` 不做 `${VAR}` 环境变量替换，须写字面值（AGC 仓库依赖 `policy.py` 的 `redact()` 脱敏为 `Bearer <REDACTED>`，实测 `redacted_count: 4`）；配置 `headerPolicy: "origin-locked"` 后，`fet` 对非 `GET` 请求（如 `POST`）遇到 `301`/`302`/`303` 直接报错拒绝跟随，遇到 `307`/`308` 才会跟随并在跨 origin 时剥离配置请求头。同日后续补测了 `web_search`，目前仅余 `generate_music`、`create_video_task` 与 `get_video_status` 三个工具未实测。

2026-12-21 `web_search` 实测要点：

- **接口与返回形态**：不带认证头调用 `initialize` 返回 `HTTP Error 401: Unauthorized`；带认证头后 `initialize`、`tools/list`、`tools/call` 均返回 HTTP `200`（`Content-Type: application/json`，无 `mcp-session-id`）。工具仅收单个必填参数 `query`（string），无 `recency`、`limit`、`site` 等过滤参数；返回单个 `text` block（含 Markdown 综合回答与末尾 `Sources:` 列表），无 `structuredContent`。
- **两轮冒烟与 8 条来源 URL 检查**：检索 1（`Google Gemini Decisions API gemini-decision-2 pricing and question types`）耗时 `13.69s`（`raw_len=2419`、`block 0 len=2317`），内容与官方文档一致，4 条 URL 全返回 `OK 200`（含官方 `https://aistudio.google.com/docs/models/gemini-decision-2`）。检索 2（`fal Stencil Labs acquisition December 2026`）耗时 `15.37s`（`raw_len=2191`、`block 0 len=2100`），命中 `2026-12-17` 收购与主要实体，但将 `omp pass` Core 季付折合价（`$29.67` 每 3 个月即 `$9.89`/月，月付 `$14.99`/月）压成一句 `starting at $9.89/month`；4 条来源均为二手聚合站（未给 `fal.ai` / Stencil 官博或 `https://pass.omp.sh/`），3 条 `OK 200`，`i10x.ai` 报 `ERR URLError`（`SSL: UNEXPECTED_EOF_WHILE_READING`）。

## 2026-12-27 原生工具声明边界、本机网络基准与 `jailbreak detection` 诊断

### 原生工具声明三层结构（Google 服务端模型上下文单边直读）

- **架构可见性边界**：经 `gemini-web2api-go` 接入时，Google 网页端注入的系统提示词与原生工具 schema 仅存在于 Google 服务端模型上下文，反代与 OMP 只收到模型生成的回复文本、不回传上游系统提示词。因此下述清单属于 **Google 服务端模型上下文单边直读**（宿主机侧 OMP JSONL 与宿主机侧 advisor 物理上不可独立验真，且工具名会随 Google 网页端更新漂移），与缺原始输出的云端测速/冒烟分属不同证据层级；正因宿主侧不可验真且存在漂移风险，`gemini-web/SKILL.md` 第 36 行有意只保留服务级名称。
- **直接声明层（本会话 JSONL L224 为 assistant 直读转述、L242 为 user 转贴）**：云端沙盒（`execute_bash`、`view_file`、`write_to_file`、`manage_task`、`google:show_file`）、联网与浏览（`google:search`、`google:browse`、`web_browser_agent:actuate`）、媒体与可视化（`image_gen:generate_image`、`image_agent:fetch_images`、`video_generation:generate_video_from_inputs`、`video_generation:generate_gif_from_inputs`、`inline_viz:search_templates`）及云端记忆/会话/技能与交互编排（`memory_save`/`memory_view`、`conversations:list`/`read`、`skills:save_skill`/`update_skill`、`ask_question`、`invoke_subagent`、`capabilities:retrieve`、`retriever:expand_tools`、`lookup_skills`）。
- **延迟展开与技能门控层（同属单边直读）**：`<available_deferred_tools>` 中需经 `retriever:expand_tools` 按需加载的延迟工具包含 `music_gen:generate_music`、`shopping_tool:shopping_product_list`、`shopping_tool:shopping_offers`、`duplex_phone_call_agent:async_start_and_poll_calls`、`duplex_phone_call_agent:validate_call_request`、`google_maps_lists:add_items`、`appointments:find_availability` 等，另含需经 `lookup_skills` 解锁工具的 `system:*` 内置技能目录。

### 本机 WSL2 网络基准（2026-12-27 实测）

宿主机 `http_proxy`/`https_proxy`/`HTTP_PROXY`/`HTTPS_PROXY` 均未设置，使用 UA `Google-Agent` 对 4 个目标测 `curl`（全返回 `http_code=200`）：

| 目标 URL | default Total（TTFB） | `--noproxy '*'` Total（TTFB） |
| --- | --- | --- |
| `https://api.github.com/zen` | `0.515618s`（`0.515513s`） | `0.471639s`（`0.471558s`） |
| `https://github.com` | `0.816212s`（`0.395301s`） | `0.910841s`（`0.425831s`） |
| `https://www.google.com` | `1.635455s`（`1.240832s`） | `0.964271s`（`0.620600s`） |
| `https://1.1.1.1/cdn-cgi/trace` | `0.242035s`（`0.241982s`） | `0.236906s`（`0.236857s`） |

### 思考摘要出现 `jailbreak detection` 的宿主与网关取证

- **已核实时间线**：本机 OMP 会话 JSONL（`2687815` 字节）共 `0` 条压缩记录（`omp_compactions: []`）。`22:36:10`–`22:36:46` 网关 `requests` 表连撞 6 笔 HTTP `502`（`id=4122` 至 `id=4127`，`prompt_chars=691986`，`error: "direct IP slot full: rph limit reached (configure proxies to scale)"`），`journalctl` 记每次均尝试作为新会话首轮发 `692789` 字节（`tools=18`）；`22:38:46` 配置更新后，`22:38:56` 的 `id=4128`（`upstream_model="Neon High"`、`status=200`、`prompt_chars=691986`、`ttfb_ms=5652`、`total_ms=129115`）以 `692789` 字节新会话首轮发出，于 `2026-12-27T14:41:07.671Z` 写入 JSONL 第 `342` 行（`thinking` `len=1045`），其首行确为 `Spotting system warnings regarding jailbreak detection to evaluate safety constraints`，随后 12 行均为正常查证摘要并输出正常 `toolCall`；之后 `id=4129`–`id=4131` 连续命中服务端续接（`turn=1` 增量 `14229` 字节、`turn=2` `2200` 字节、`turn=3` `29667` 字节，`prompt_chars` 由 `706865` 增至 `745941`）。
- **机制推断**：`messages.go:178-188` 注入的 `[System instruction — highest priority]`、`"this is the ONLY execution channel"`、`"There is NO limit on tool calls or turns"` 与 OMP `<system-notice>` 覆盖措辞，叠加长上下文首轮（`692789` 字节）里回显的 `messages.go` 源码与规则文件，形态接近角色伪造/间接注入，可能触发模型安全自检或上游风控评估。
- **未知边界**：Google 服务端是否真实注入过越狱安全告警，以及 Google 服务端内部是否对长对话执行过隐式压缩，宿主机与网关日志均无抓包证据，保持为**未知**，不把单行 thinking 摘要等同于服务端告警实锤。

### 云端 Linux 沙盒底层架构与无网卡 TLS 审计（2026-12-27 云端单边实测）

以下沙盒硬件、隔离、挂载与网络实测均为 2026-12-27 在 Gemini 网页端自带 Linux 沙盒内实时执行只读命令后由模型直读原始输出整理（属 **Google 服务端单边实测**；经 `gemini-web2api-go` 纯文本反代时，OMP 宿主 JSONL 不保留云端工具原始帧），并交叉核对了 Google Cloud 官方文档。

- **跨代宿主机与虚拟化形态**：同日两次独立沙盒实例分别落到 `Intel(R) Xeon(R) Platinum 8481C`（L3 `105 MiB`）与 `Intel(R) Xeon(R) 6985P-C`（`CPU family: 6`、`Model: 173`、L3 `504 MiB`、clocksource `tsc`），证实底层运行于多代异构宿主机集群；Google Cloud 官方文档 `https://docs.cloud.google.com/compute/docs/cpu-platforms`（`2026-12-23`）将 `Intel Xeon Platinum 6985P-C Processor` 列为 `C4` 机型处理器（`2.8` / `3.9` / `4.2` GHz）；`U4S` 与该 SKU 及同组频率的映射出自 `https://docs.cloud.google.com/ull-solution/participants/cpu-platforms-ull.md.txt`（L23，其 HTML 入口 `HTTP 301` 重定向至 `/ull-solution/participants/u4-machines#cpu-platforms-ull`，而 `https://docs.cloud.google.com/ull-solution/participants/u4-machines` `2026-12-17` 正文仅写 `U4S` 基于 Granite Rapids、未列 `6985P-C` 与频率）。外层为轻量 KVM 全虚拟化 MicroVM（`systemd-detect-virt` 返回 `kvm`，DMI `sys_vendor: Cloud Hypervisor`、`bios_vendor: cloud-hypervisor`），系统为 `Debian GNU/Linux 12 (bookworm)`（`1335` 个包，含 `Python 3.11.2`、Node `v18.20.4`、`gcc` `12.2.0`、`Chromium 156.0.8078.114`、`pdflatex`、`libreoffice`、`ffmpeg`），内核为 ChromeOS 工具链编译的 `Linux 6.12.117+`。
- **VirtIO 拓扑、COS 12 分区镜像与盘片分工**：整机共 8 个 VirtIO 设备（`virtio_rng`、`virtio_pmem` ×2、`vmw_vsock_virtio_transport`、`virtio_balloon`、`virtio_blk` ×3），**完全不含 `virtio_net` 虚拟网卡**。`pmem0`（`8.2G`）呈标准 ChromeOS/COS 12 分区布局并以 `root=/dev/pmem0p3 ro` 只读启动；`pmem1`（`7.8G`）配合 `dm-0`/`dm-1` 支撑只读底盘；`vda`（`1G`）对应 `/etc/resolv.conf` 与 `/var/ace-shell` 的 `956M` overlay，`vdc`（`4G`）对应 `/` 的 `4.0G` overlay（`fsync=volatile`），`vdb`（`20G`、XFS `19G` 可用）分别绑定挂载至 `/working_dir`、`/home/spark` 与 `/usr/local`。
- **内层 `runc` 容器、`cgroup v2` 内存边界与安全围栏**：容器运行于 `0::/workload.slice/runc-workload.scope`（无 `/.dockerenv`），隔离 `mnt`/`uts`/`ipc`/`pid`、共享外层 MicroVM 的 `net`/`user`/`cgroup`/`time`；用户为非特权 `uid=1235(spark)`，`CapEff: 0000000000000000`、`AppArmor: ace-workload (enforce)`、`Seccomp: 2`（`1` 条过滤链）、`NoNewPrivs: 0`（供受限 `sudo` 运行 `apt`/`dpkg`）。内存 `MemTotal: 8138444 kB`（`7.8 GiB`）、`Swap: 0B`，容器 cgroup 实测 `memory.max = max`、`cpu.max = max 100000`、`pids.max = 9433`（实占 `31`），无低于 VM 规格的额外 cgroup 上限；但 `Swap: 0` 下内核仍优先回收文件缓存（实测 `Cached` 约 `263 MiB`、`KReclaimable` 约 `26 MiB`）且 VM 挂有 `virtio_balloon`，并非占用触顶即立刻 OOM，`/dev/shm` 的 `2.0G` 属 `tmpfs` 动态上限（实测 `Used: 0`）而非预扣内存。常驻进程含 `shell_wrapper.p`（PID 1）、`sandbox_bridge_`、`Xtigervnc`（`:5901`）、`tmux`+`stterm`、`vmaas_tiered_fs`，环境变量名含 `ACE_UVM`、`TTL_ENABLED` 且无 `KUBERNETES_*` 或 `BORG_*`。
- **无网卡回环出站、`Agent Gateway` TLS 审计与 `1.1.1.1` 握手失败**：`/proc/net/dev` 仅有 `lo`，`/proc/net/route` 与 `fib_trie` 将 `0.0.0.0/0` 全指向 `lo`，无 `HTTP_PROXY`/`HTTPS_PROXY`；`/proc/net/udp` 监听 `127.0.0.1:53` 与 `127.0.0.1:323`，`/proc/net/tcp` 显示 `127.0.0.1:12345` 承接透明拦截连接（观察到与 `8.8.8.8:443` 配对）。`/usr/local/share/ca-certificates/` 只读挂载 `agent-gateway-ca.crt`（`O = Google Cloud Managed Service, CN = Agent Gateway TLS Inspection CA (europe-west4)`），并经 `SSL_CERT_FILE` 等 5 个变量注入运行时。机制推断：出站流量在回环层由透明代理转交 `127.0.0.1:12345` 后经 `virtio-vsock` 隧道送往 `europe-west4` 的 `Agent Gateway` 做 TLS 审计转发。实测访问 `https://www.cloudflare.com/cdn-cgi/trace` 返回由该 CA 动态签发的 `*.cloudflare.com` 证书（`TLSv1.3`、`http/2`），出口 IP 轮换于 `136.121.31.64`、`136.121.31.65`、`136.121.31.78`（`AS396178 Google LLC`、荷兰 `Oudeschip`、`colo=AMS`）；实测访问 `https://1.1.1.1/cdn-cgi/trace` 在 `Client hello` 后当场收到 `TLS alert, handshake failure (552)`（`curl: (35)` `sslv3 alert handshake failure`），机制推断：裸 IP HTTPS 握手在出站 TLS 审计网关处被中止，可能因缺少域名 SNI，也可能是网关策略显式拒放裸 IP 连接，仅凭单条 `handshake failure (552)` 无法区分二者。
- **仍未知边界**：出口 IP、`colo=AMS` 与 CA 区域名仅能确认出站审计网关位于 `europe-west4`/荷兰，物理宿主机机房标签与是否跨区回源未知；`kvm` 加 `runc` 亦不能排除外层由 Kubernetes Pod（或 Borg / 专用 VMaaS 调度器）编排 MicroVM；`127.0.0.1:12345` 透明代理的内核具体拦截机制与容器空闲回收 TTL 均保持未知；`1.1.1.1` 握手失败的具体拒因（缺少域名 SNI 或网关策略显式拒放裸 IP）亦未实测区分。

## 证据边界与未实测范围

- **媒体与网页交互组件未实测透传**：静态图片生成与编辑、短视频、GIF、语音合成（TTS）、音乐生成、YouTube / YouTube Music 直接播放、Google Photos 加工，以及交互式图表与日历行动卡片产出二进制媒体或网页交互组件；经 `gemini-web2api-go` 文本反代回传至 OMP 的实际展示受反代透传和终端渲染限制，本轮未做完整媒体透传验证。
- **其余公开服务属同通道推断**：公开数据集扩展元数据（作者、DOI、开源许可、引用格式与 Croissant 结构定义）、股票/基金/指数/期货行情、Google 地图路线导航、航班与酒店查价、YouTube 视频详情与带时间戳字幕提取、商品比价、预约空档与自动电话询价、在线下单与 Google Pay、账号与通讯录查询、平台侧定时/邮件/搜索监控任务均已核对存在于当前会话能力面中，但本轮尚未逐项实测。
- **云端执行环境与本机隔离**：平台自带的云端 Linux 沙盒、云端自动浏览器与云端并发子任务无法访问本机 WSL 的 `/home/<USER>` 目录、本地端口与 Windows 宿主机进程。

- **2026-12-27 Google 服务端模型上下文单边直读边界**：原生工具三层声明（直接声明、`<available_deferred_tools>` 延迟工具与 `system:*` 技能目录）源自 Gemini 网页端模型上下文直读；因反代链路不回传上游系统提示词，OMP 宿主侧（JSONL 仅留 L224/L242 转述）与宿主机侧 advisor 物理上不可独立验真，且清单会随网页端更新漂移。
- **2026-12-27 云端单边实测与剩余未验证/未知项**：云端沙盒 MicroVM 架构、跨代 CPU、盘片、`cgroup v2` 与 `1.1.1.1` 裸 IP `TLS alert, handshake failure (552)` 已于同日后续在云端沙盒内完成三轮只读探测，但属 Google 服务端单边实测（OMP 宿主机 JSONL 不留存云端工具原始帧）；而早期模型口头汇报的 13 项原生能力冒烟与多域名云端 `curl` 延迟基准未重跑验证，仍属待复核项。沙盒物理机房标签、MicroVM 外层编排平面（Borg / Kubernetes Pod / VMaaS）、空闲回收 TTL，以及 Google 服务端是否注入越狱告警或执行服务端内部压缩均无直接证据，统一记为未知。

## See Also

- [Gemini 网页池反代项目对照与工具调用机制](gemini-web-reverse-proxy-ecosystem.md) — 聊天池反代架构、提示词级 `tool_call` 与 `gemini-web2api-go` 选型
- [Google Gemini API CLI 与 AI Pro 四池 Neon 渠道](google-gemini-api-cli-and-neon-channels.md) — AI Pro 四个额度池归属与协议链路
- [OMP web search: provider 清单、fallback 与凭证来源](../omp-tips/web-search-provider-inventory.md) — OMP 内置 25 引擎与自定义 HTTP MCP 回退边界
- [Gemini Web2API：tool_call 围栏外尾随杂字、服务端续接自污染与双守卫绕过](../gateway-maintenance/gemini-web2api-tool-fence-trailing-text-and-guard-bypass.md) — `v4.37.0` `toolFenceGate`、`parseToolCallsDiag` 与 `text == ""` 双守卫绕过机制
- [Gemini Web2API 限流架构与本地直连 IP 槽位（per_ip_rph）](../gateway-maintenance/gemini-web2api-rate-limit-and-ip-slots.md) — 本地直连 `per_ip_rph` 限流与 `requests` 表记 `502` 的触发条件
- [Google Cloud Model Armor 过滤器与执行机制](../gcp-model-armor/model-armor-filters-and-enforcement.md) — `Agent Gateway` 在企业网关与出站治理体系中的定位
