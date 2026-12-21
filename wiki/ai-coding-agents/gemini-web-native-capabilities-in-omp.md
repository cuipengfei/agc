# OMP 中 Gemini Web 模型的双通道机制与平台原生能力边界

> Sources: 本机 OMP（`gemini-web-local/gemini-4-neon`，经 `gemini-web2api-go` 接入）2026-12-10 实测记录与 `~/.omp/agent/managed-skills/gemini-web/SKILL.md` 重构摘要; 本机 gemini-web2api-go v4.37.0 /mcp 探测、OMP 19.8.6 cli.js 摘录与生图冒烟, 2026-12-21; 本机 /mcp web_search 冒烟与 8 条来源 URL 检查, 2026-12-21
> Raw: [OMP 中 Gemini Web 模型的双通道机制与平台原生能力冒烟记录](../../raw/ai-coding-agents/2026-12-10-gemini-web-native-capabilities-in-omp.md); [本机 OMP 19.8.6 接入 Nano Banana 3 三通道与 gemini-web MCP 实测记录](../../raw/ai-coding-agents/2026-12-21-omp-nano-banana-3-channels-and-gemini-web-mcp.md); [OMP 19.8.6 generate_image 回退链、retry.fallbackChains 与 MCP 请求头行为摘录](../../raw/omp-config/2026-12-21-omp-19-8-6-generate-image-fallback-and-mcp-headers.md); [gemini-web MCP web_search 实测与 OMP 19.8.6 搜索回退链边界摘录](../../raw/ai-coding-agents/2026-12-21-gemini-web-mcp-web-search-probe-and-omp-fallback-boundary.md)
> Updated: 2026-12-21

## Overview

在 OMP 中经 `gemini-web2api-go` 反代接入 Gemini 网页端模型（如 `gemini-web-local/gemini-4-neon`）时，模型并非只能走 OMP 注入的提示词级工具调用，而是同时处于两条并行通道之中：一条面向本机宿主的 `message.txt` `tool_call` 通道，另一条是 Google 服务端内部闭环执行的平台原生能力通道。理解这两条通道的边界，决定了哪些只读查询可以省去客户端往返，以及哪些操作必须切回 OMP 宿主工具。

## 双通道执行路径对比

| 维度 | Gemini 网页端服务端原生能力 | OMP 宿主 `tool_call` 通道 |
| --- | --- | --- |
| 执行位置 | Google 服务端单次请求内部闭环完成（查询、回填上下文、续写正文） | 模型按 `message.txt` 里的 JSON 协议输出 `tool_call` 代码块，由本机 OMP 执行后回传 |
| OMP 界面表现 | 无工具调用卡片，仅在回复前透出若干行检索状态提示 | 完整展示工具调用卡片、入参与返回结果 |
| 往返与治理 | 单轮完成、省客户端往返；不受本机扩展拦截或 `search-routing` 约束 | 至少增加一轮客户端往返；受本机 OMP 配置、扩展拦截与日志留痕管辖 |
| 适用范围 | 联网检索、公开网页与数据、公开 Google 服务、已授权云端能力 | 宿主机文件、命令、代码编辑、git、本机端口与服务 |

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
- **默认选用原生能力**：不需要碰宿主机资源的只读联网检索、公开网页正文读取、公开数据集、汇率与地图、YouTube 检索和 NotebookLM 读取，可直接走平台原生能力以减少客户端工具往返。
- **必须切回 OMP 工具**：涉及宿主机文件、命令、代码编辑、git 与本机服务时必须走 `tool_call`；当用户要求 OMP 界面展示明确的工具调用卡片、要求按 `search-routing` 走指定检索源，或需要本机扩展拦截与日志留痕时，改走 OMP 的 `web_search` / `agy_web_search`。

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

## 证据边界与未实测范围

- **媒体与网页交互组件未实测透传**：静态图片生成与编辑、短视频、GIF、语音合成（TTS）、音乐生成、YouTube / YouTube Music 直接播放、Google Photos 加工，以及交互式图表与日历行动卡片产出二进制媒体或网页交互组件；经 `gemini-web2api-go` 文本反代回传至 OMP 的实际展示受反代透传和终端渲染限制，本轮未做完整媒体透传验证。
- **其余公开服务属同通道推断**：公开数据集扩展元数据（作者、DOI、开源许可、引用格式与 Croissant 结构定义）、股票/基金/指数/期货行情、Google 地图路线导航、航班与酒店查价、YouTube 视频详情与带时间戳字幕提取、商品比价、预约空档与自动电话询价、在线下单与 Google Pay、账号与通讯录查询、平台侧定时/邮件/搜索监控任务均已核对存在于当前会话能力面中，但本轮尚未逐项实测。
- **云端执行环境与本机隔离**：平台自带的云端 Linux 沙盒、云端自动浏览器与云端并发子任务无法访问本机 WSL 的 `/home/<USER>` 目录、本地端口与 Windows 宿主机进程。

## See Also

- [Gemini 网页池反代项目对照与工具调用机制](gemini-web-reverse-proxy-ecosystem.md) — 聊天池反代架构、提示词级 `tool_call` 与 `gemini-web2api-go` 选型
- [Google Gemini API CLI 与 AI Pro 四池 Neon 渠道](google-gemini-api-cli-and-neon-channels.md) — AI Pro 四个额度池归属与协议链路
- [OMP web search: provider 清单、fallback 与凭证来源](../omp-tips/web-search-provider-inventory.md) — OMP 内置 25 引擎与自定义 HTTP MCP 回退边界
