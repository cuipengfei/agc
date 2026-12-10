# OMP 中 Gemini Web 模型的双通道机制与平台原生能力冒烟记录

> Source: 2026-12-10 本机 OMP（`gemini-web-local/gemini-4-neon`，经 `gemini-web2api-go` 反代接入）实测记录与 managed skill 重构摘要
> Collected: 2026-12-10
> Published: 2026-12-10

## 一、双通道机制与现象

在 OMP 中使用 `gemini-web-local/gemini-4-neon`（经本地 `gemini-web2api-go` 接入 Gemini 网页端）时，模型运行环境中同时存在两条并行工具通道：

1. **宿主机 `tool_call` 通道**：OMP 将宿主工具清单与 JSON 调用协议注入附带的 `message.txt`（包含 `[System instruction]`、`Available tools` 与 `tool_call` 代码块格式）。凡是涉及宿主机文件、命令、代码编辑、git、本机端口与服务的操作，模型必须输出 `tool_call` 代码块交由本机 OMP 执行并回传结果，OMP 界面会渲染完整的工具调用卡片。
2. **Gemini 网页端服务端原生能力通道**：模型判断需要外部信息时，可直接向 Google 服务端发起内置调用，在单次请求内闭环完成「发起查询 → 获取结果并回填上下文 → 续写正文」。对 `gemini-web2api-go` 与 OMP 而言，该过程只表现为一次普通流式文本回复——正文前可能透出若干行检索状态提示，期间不向本机返回 `tool_call` 块，因此 OMP 界面不显示工具卡片，也不受本机扩展拦截或 `search-routing` 约束。

实际触发案例（2026-12-10）：用户询问近期重要会议时，模型直接触发服务端原生搜索并实时返回新华网与澎湃新闻的报道链接；OMP 界面未显示工具调用卡片，只在回答前透出两行检索提示。

## 二、2026-12-10 原生能力轻量只读冒烟（12 项，模型报告结果待复核）

上一轮 Gemini 会话按用户要求对 12 项平台原生能力做了只读冒烟，模型在回答中报告 8 项通过、4 项因扩展授权中断。该会话在 OMP 记录里的工具返回只有 `Delivered.` 与平台状态行，未保留可核对的原始输出，因此下表数值属模型报告的待复核结果；唯一可直接引用原文的是 Calendar 授权中断消息。

### 1. 模型报告通过的 8 项

| 类别 | 项目 | 模型报告 | 回传摘要（模型回答原文） |
| --- | --- | --- | --- |
| 联网与数据 | 实时 Google 搜索 | 通过 | 查询 `IANA reserved domains example.com`，返回 10 条带摘要与链接的结果（如 `IANA-managed Reserved Domains`，`https://www.iana.org/domains/reserved`） |
| 联网与数据 | 读取公开网页正文 | 有条件通过 | 传入搜索结果中出现的 `https://www.iana.org/domains/reserved` 成功提取完整正文与 IDN 测试域名表；直接传入未出现在当前对话或搜索结果里的外部 URL（如 `https://example.com`）被会话安全策略拒绝（`POLICY_DECISION_DENY`） |
| 联网与数据 | 公开数据集检索 | 通过 | 搜索 `global temperature`，返回 2 条带来源链接的数据集记录（`Global Temperature Time Series`、`Global temperature increase by scenario 2100`） |
| 媒体检索 | 网页实拍图检索 | 通过 | 检索城市地标，返回维基百科来源的实拍图与链接 |
| 实时信息 | 实时汇率查询 | 通过 | 返回 `1 USD = 6.6745 CNY`（截至 2026-12-10 22:52 北京时间） |
| 实时信息 | Google 地图地点检索 | 通过 | 检索城市地标，返回评分 `4.5`（822 条评价）、地址与简介 |
| 实时信息 | YouTube 视频检索 | 通过 | 搜索 `Google Gemini API`，返回 2 条视频及章节信息（如 `Gemini API with Python - Getting Started Tutorial`） |
| 个人知识库 | NotebookLM 笔记本列表 | 通过 | 成功列出当前 Google 账号下的 13 本现有笔记本 |

### 2. 受网页端扩展授权限制的 4 项

- 涉及应用：Gmail、Google Calendar、Google Drive（含 Docs、Sheets、Slides）、Google Keep / Tasks。
- 实测现象：本轮直接触发 Google Calendar 时被平台拦截并中断回复，返回原文：`Sure. First, I'll need your permission to turn on the Google Calendar app.`。（此条可在会话记录中直接核对）
- 原因边界：Gmail、Google Drive（含 Docs、Sheets、Slides）与 Google Keep / Tasks 同属需在 Gemini 网页端预先开启扩展开关的个人工作区应用；为避免重复触发弹窗中断，本轮未逐一重复调用，按同类授权机制归入同一边界。OMP 经纯文本反代接入，无法在终端交互点击网页端授权弹窗。

## 三、其余已核对但本轮未实测的原生能力与边界

- **媒体与交互类能力**：静态图片生成与编辑、短视频生成、动图 GIF 生成、语音合成（TTS，单人旁白或双人对话）、音乐生成、YouTube / YouTube Music 直接播放、Google Photos 加工（AI 编辑、拼图、相册创建与分享），以及交互式可视化图表与日历行动卡片组件。这类能力产出二进制媒体或网页端交互组件，走 `gemini-web2api-go` 文本反代回传至 OMP 时，实际展示受反代媒体透传与终端渲染能力限制（本轮未做完整媒体透传验证）。
- **其余公开服务与扩展能力**：公开数据集扩展元数据（作者、DOI、开源许可、引用格式与 Croissant 机器学习结构定义）、股票/基金/指数/期货行情、Google 地图路线导航、航班查询与实时动态、酒店查价、YouTube 视频详情与带时间戳字幕提取、商品搜索与商家比价、本地服务/医疗预约空档查询、自动拨打商家电话、在线下单与 Google Pay 结账、Google 账号与通讯录资料查询、平台侧定时/邮件/搜索监控任务。其中纯文本与链接回传类能力按同通道机制推断在 OMP 中可用，本轮尚未逐项实测。
- **云端执行环境隔离**：平台自带的云端 Linux 环境、云端自动浏览器与云端并发子任务与本机 WSL 完全隔离，无法访问宿主机 `/home/<USER>` 目录、本地端口与 Windows 宿主机进程。凡涉及本机代码仓库、系统服务或配置的任务，仍必须走 OMP 的 `tool_call`。

## 四、账号级地理位置注入现象

Gemini 网页端每次会话上下文都会由平台自动注入账号级城市位置（形如 `<CITY>, <PROVINCE>, <COUNTRY>`）。即使代理出口位于其他地区，只要 Google 账号在 Gemini 网页端设置过常用位置或同步过绑定设备定位，服务端仍会将该城市上下文带入会话。

## 五、配套 OMP Managed Skill 落地摘要

2026-12-10 将 `~/.omp/agent/managed-skills/message-txt-tool-channel/` 重命名并更新为 `~/.omp/agent/managed-skills/gemini-web/SKILL.md`：

- **双条件触发**：仅当会话附带了 `message.txt`（内含 `[System instruction]`、`Available tools` 与 `tool_call` JSON 协议），且在 OMP 中运行的是 Gemini Web 模型（如 `gemini-web-local/...` 及同类经反代接入的 Gemini 网页会话）时适用。
- **选路分工**：宿主机文件、命令、代码编辑、git、本机服务与 OMP 工具走 `tool_call`；非本机只读查询与公开服务可直接调用平台原生能力以减少工具往返；当用户要求 OMP 界面展示明确的工具调用卡片、遵守 `search-routing` 指定检索源或需要本机扩展拦截与日志留痕时，改走 OMP 的 `web_search` / `agy_web_search`。

## 六、证据边界

1. 12 项冒烟的数值（`6.6745`、`4.5`、`822`、`13` 本）只出现在模型的回答文本里，会话记录中的工具返回为 `Delivered.` 加平台状态行，没有可逐项对照的原始输出，因此这些数值记为待复核；其中 Calendar 的授权中断消息在会话记录中可直接引用。要转为确认状态，需重跑同一批冒烟并保留工具返回。
2. 服务端原生能力在 Google 侧内部闭环、不产生本机 `tool_call` 记录的机制，依据 `gemini-web2api-go` 的请求-响应路径与 OMP 界面表现推断，未做服务端抓包。
3. 账号级城市位置的注入来源（账号设置或绑定设备）属机制推断，未逐一排除其他渠道。
4. 媒体与音视频生成在 OMP 终端的透传效果、其余公开服务与云端沙盒能力均未在本轮实测。
