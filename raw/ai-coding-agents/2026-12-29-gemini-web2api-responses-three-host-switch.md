# Gemini Web2API：协议核对、Responses 离线对照与三宿主切换

> Source: [gemini-web2api-go v4.37.0 固定版本源码](https://github.com/zexadev/gemini-web2api-go/tree/56db53eac3fb45d290db4ece3e99b3c0c4c86b1a)；OMP 流解析离线对照、本机三宿主配置和模型目录的脱敏摘录；[Gemini 消费端独立测量](https://blog.sqnori.com/posts/gemini-consumer-research/) 与 [Google Gemini Apps 额度说明](https://support.google.com/gemini/answer/16275805?hl=en)
> Collected: 2026-12-29
> Published: 2026-12-29

## v4.37.0 的客户端路由

- [路由注册表](https://github.com/zexadev/gemini-web2api-go/blob/56db53eac3fb45d290db4ece3e99b3c0c4c86b1a/internal/app/app.go#L89-L137)：`POST /v1/chat/completions`、`POST /v1/responses`、`GET /v1/models`；另外注册 `/v1beta/models`、`/v1/models/` 的 Gemini 动作别名、`/v1/videos` 及子路径、`/mcp`。
- [Gemini API 兼容分发](https://github.com/zexadev/gemini-web2api-go/blob/56db53eac3fb45d290db4ece3e99b3c0c4c86b1a/internal/app/gemini_api.go#L324-L387)：`GET /v1beta/models` 和 `GET /v1beta/models/{model}`；`POST /v1beta/models/{model}:generateContent`、`:streamGenerateContent`、`:countTokens`，同样接受 `/v1/models/{model}:…` 动作别名。`countTokens` 为反代估算。
- [视频条目分发](https://github.com/zexadev/gemini-web2api-go/blob/56db53eac3fb45d290db4ece3e99b3c0c4c86b1a/internal/app/videos.go#L426-L459)：`POST /v1/videos` 创建任务；`GET /v1/videos/{id}` 查询、`GET /v1/videos/{id}/content` 下载；`POST /v1/videos/{id}/extend` 与 `/remix` 进入同一续写 handler。
- `/mcp` 提供 `web_search`、`generate_image`、`generate_music`、`create_video_task`、`get_video_status`。反代源码也把 MCP 生图与生音乐同 Chat Completions 的 `gemini-image` / `gemini-music` 模型入口区分开来。MCP 服务与媒体接口不是新的文本对话协议。

## 最终正文、思考字段和续接

固定版本的 Responses handler 读取 `reasoning.effort`，仍据此选择 Gemini 思考档位。它传入 `nil` 作为思考流回调，没有把思考内容转换为 Responses reasoning 事件；Chat Completions 会回传 `reasoning_content`。Responses 流收尾发送 `response.output_text.done` 等事件。OMP `19.8.15` 的 Responses 解析器可用最终正文覆盖已拼接的流式正文；同版本的 Gemini 流式解析器逐段追加，没有这项覆盖。

两份已知尾随空白样本通过 OMP Responses 解析器离线对照，输出如下：

- `{ streamBytes: 172, completedBytes: 171 }`
- `{ streamBytes: 619, completedBytes: 617 }`

用先前保存的 Chat Completions 请求做第二组离线对照：`removed 25 history reasoning fields; all 79 continuation keys equal`。反代归一化续接历史时不使用历史 thinking，Responses 输入归一化会跳过 `reasoning` 项。续接命中时，反代用已有 Gemini 网页会话标识，仅发送增量；API 路径和有效思考档位进入续接范围，切换路径或档位可能另开网页会话。

反代没有暴露 Google 消费级网页端的缓存命中计数；续接日志也只显示本地匹配。消费端独立测量用 `163` 轮样本的配额变化反推计算复用，属于间接证据。Google Apps 的额度说明提到对话长度会影响用量；开发者 API 的缓存折扣不能当作网页版实测数据。

## 三宿主切换对账

`2026-12-29`，用户授权在三个宿主原地切换 `gemini-web-local`，不新建 Chat Completions 备用 provider。三个活配置的 base URL 均保留 `http://127.0.0.1:8083/v1`，模型均为 `gemini-4-neon`、`gemini-4-hydrogen`、`gemini-4-carbon`。切换前后解析整份配置比较，除了下表的协议或包名，其他字段保持一致。

| 宿主版本 | 活配置 | 切换后 |
|---|---|---|
| Oh My Pi `19.8.15` | `/home/cpf/.omp/agent/models.yml` | `api: openai-responses` |
| OMO Native `5.1.164` | `/home/cpf/.omo/agent/models.json` | `"api": "openai-responses"` |
| OpenCode `2.6.7` | `/home/cpf/.config/opencode/opencode.jsonc` | `"package": "@opencode/ai/providers/openai/responses"` |

- `omp models --json gemini-web-local` 退出 `0`，确认三个模型仍在列表。其 JSON 没有顶层 `api` 字段；协议从已解析的活配置核查。
- OMO Native 当前 Senpi 引擎的 `--offline --no-extensions --list-models gemini-web-local` 退出 `0`，列出相同三个模型。
- OpenCode 已在运行的服务通过 `GET /api/provider/gemini-web-local` 返回 `activation: enabled` 和新适配器；`GET /api/model` 返回三个模型，`package` 均为 `@opencode/ai/providers/openai/responses`。
- 仅同步三条 protected manifest 条目；脱敏副本各一行变化，定向 dry-run 返回 `unchanged=3`，`git diff --check` 通过。

切换只验到配置、模型目录及 OpenCode 服务已加载。没有发真实 Responses 推理请求，也没有测新协议下多轮工具续接是否改善。
