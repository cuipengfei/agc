# Gemini Web2API：OMP 提前压缩、续接失败与 Responses 切换

> Sources: 本机 Oh My Pi 会话记录、Gemini Web2API 日志及离线对照，2026-12-29；zexadev/gemini-web2api-go v4.37.0 源码；OMP、OMO Native 与 OpenCode 配置和模型目录验证，2026-12-29
> Raw: [五次压缩与续接排查](../../raw/ai-coding-agents/2026-12-29-gemini-web2api-compaction-and-continuation.md); [协议核对与三宿主切换](../../raw/ai-coding-agents/2026-12-29-gemini-web2api-responses-three-host-switch.md)
> Updated: 2026-12-29

本机 Oh My Pi（OMP）19.8.15 显示 `190K→55K` 时，真正触发压缩的是 Gemini Web2API v4.37.0 拒绝了一条超长消息。反代没接上旧网页会话，重发历史时撞到 **700,000 字节**上限；OMP 收到超长错误，压缩后再试。同样的结果查到五次，续接失败有三种触发情形。

## 先看上一轮为什么没续上

在 `190K→55K` 这一例，OMP 给模型配置了 `1,048,576` tokens，上下文达到 `90%`（`943,718` tokens）才会触发常规阈值压缩。此前反代一直命中旧网页会话，只发新增内容；这次新会话首条消息达到 `717,544` 字节，反代返回 HTTP `400 context_length_exceeded`。OMP 的失败快照记 `400`，反代请求数据库记 `502`，排查时应核对客户端实际收到的错误。压缩重试后，反代新会话首条消息降到 `204178` 字节。

多轮正文路径的上限来自反代代码的 `promptInlineMaxBytes`。`max_prompt_bytes` 用于单轮路径的附件选择；改它或提高 OMP 的 token 阈值，都不会修复这次续接失败。

| 本机时间（UTC+8） | 压缩前→后（tokens） | 重发历史（字节） | 触发情形 |
|---|---:|---:|---|
| 2026-12-28 01:23:40 | 295,596→60,636 | 1,053,976 | 工具修复时，客户端等流超时 |
| 2026-12-28 16:02:39 | 191,328→91,901 | 766,360 | OMP 规则中断 |
| 2026-12-28 23:05:33 | 215,608→59,998 | 763,578 | OMP 规则中断 |
| 2026-12-29 02:02:24 | 474,516→57,255 | 1,690,003 | 流式正文多出两个换行 |
| 2026-12-29 12:06:05 | 190,249→55,362 | 717,544 | 流式正文多出一个空格 |

**尾随空白的两次属于同一个续接 bug。** 反代流式发给客户端的正文分别为 `619` 和 `172` 字节，反代用来认旧会话的最终正文却是 `617` 和 `171` 字节。客户端原样回放时匹配失败；离线仅去掉尾随空白，两次都恢复匹配。复现和建议见上游 [#216](https://github.com/zexadev/gemini-web2api-go/issues/216)。

**另三次要查中断后的恢复。** 工具修复那次，OMP 停止等待后，旧请求又跑了约 `89` 秒。两次规则中断中，反代继续推进网页会话，客户端重试还把规则提醒附进了工具结果。上游 [#217](https://github.com/zexadev/gemini-web2api-go/issues/217) 处理的是客户端断开后把取消传给上游；如果网页会话已推进，能否续上还取决于恢复机制。

## Responses 能避开哪一段

反代会在 Responses 流结束时发送最终正文。OMP 的 Responses 解析器可以用它覆盖先前拼接的流式正文，两份尾随空白样本的离线对照都恢复了正确长度。Gemini 格式的流式解析只追加文本。**因此优先选 Responses 来避开 #216；#217 仍需反代修复。** 本机尚未完成切换后的真实多轮验证。

`reasoning.effort` 仍能选思考档位，但此版本的 Responses handler 不回传思考内容，终端不会显示这条线路的思考输出。离线移除 `25` 条历史思考字段后，`79` 个续接指纹全部相同。反代也不把 Chat Completions 的历史思考正文转交给 Gemini；切换后少传的是客户端与反代之间的数据。反代按 API 路径和有效思考档位区分续接范围，切换协议后用新会话开始。

反代日志 `续接命中` 表示它认出旧网页会话并只发新增内容。Google 是否在后端复用计算，是另一项指标。消费端配额对照符合部分复用的表现，但反代没有 Google 网页端的缓存计数，不能从中算出缓存命中率或节省量。

## v4.37.0 要选哪个入口

| 用途 | 入口 |
|---|---|
| OpenAI Chat Completions | `POST /v1/chat/completions` |
| OpenAI Responses | `POST /v1/responses` |
| Google Gemini API 兼容对话 | `POST /v1beta/models/{model}:generateContent` 或 `:streamGenerateContent` |
| 模型目录 | `GET /v1/models`、`GET /v1beta/models` |
| Gemini 本地 token 估算 | `POST /v1beta/models/{model}:countTokens` |
| 视频、搜索与媒体工具 | `/v1/videos` 及子路径、`/mcp` |

Gemini 动作也接受 `/v1/models/{model}:…`。视频可创建、查状态、下载内容，也支持 `POST /v1/videos/{id}/extend` 与 `/remix`。MCP 提供联网搜索、生图、生音乐和视频工具，与对话协议分开。三套对话协议的上游都是同一个 Gemini 网页服务。

## 本机三宿主切换与验收

| 宿主 | 活配置 | `gemini-web-local` 选项 |
|---|---|---|
| Oh My Pi 19.8.15 | `/home/cpf/.omp/agent/models.yml` | `api: openai-responses` |
| OMO Native 5.1.164 | `/home/cpf/.omo/agent/models.json` | `"api": "openai-responses"` |
| OpenCode 2.6.7 | `/home/cpf/.config/opencode/opencode.jsonc` | `"package": "@opencode/ai/providers/openai/responses"` |

2026-12-29 按用户授权原地切换。`http://127.0.0.1:8083/v1`、三个模型 ID、思考档和上下文上限均未变。OMP 和 OMO Native 的模型列表都列出了 `gemini-4-neon`、`gemini-4-hydrogen`、`gemini-4-carbon`。OpenCode 在运行中的服务模型目录里已为三者加载 Responses 适配器。AGC 只同步了三个相应的脱敏副本。

这次验收到模型加载为止。检查真实续接时，用同一模型和思考档在新会话跑多轮工具任务；工具结果回传后，在反代日志里核对是否仍为 `续接命中`、是否只发送新增内容。

## See Also

- [OMP Compaction 阈值解析机制](../omp-config/compaction-threshold.md) — 阈值压缩和收到超长错误后的压缩重试。
- [Gemini Web2API 请求超时排查](gemini-web2api-request-timeout-and-triage.md) — 客户端断开与反代的超时预算。
- [Gemini Web2API 工具围栏尾随杂字](gemini-web2api-tool-fence-trailing-text-and-guard-bypass.md) — 尾随内容进入旧会话后持续放大的另一种故障。
- [OMP 中 Gemini Web 模型的双通道机制](../ai-coding-agents/gemini-web-native-capabilities-in-omp.md) — 客户端工具调用与 Gemini 网页端原生能力。
- [Gemini 4 Neon 网页反代用量边界](../tokscale/gemini-4-neon-cost-audit.md) — 网页用量、本地估算和缓存指标的区别。
