# OMP 中 Gemini Web（v4.37.0）提示词装配、工具分流与代理诊断实录（2026-12-27）

> Source: 本机 WSL2（OMP 19.8.14、`gemini-web2api-go` v4.37.0 运行态与只读 `data/gemini.db` / `journalctl` / 会话 JSONL）、GitHub `zexadev/gemini-web2api-go` `v4.37.0`（commit `56db53eac3fb45d290db4ece3e99b3c0c4c86b1a`）源码直读、`~/.omp/agent/managed-skills/gemini-web/SKILL.md` 与 `omp/agent/config.yml`
> Collected: 2026-12-27
> Published: 2026-12-27

## 1. 本机运行态核验与版本分叉（2026-12-27）

- **systemd 服务与实跑二进制**：`systemctl --user show gemini-web2api.service` 显示 `ActiveState=active`、`SubState=running`、`MainPID=551`、`FragmentPath=~/.config/systemd/user/gemini-web2api.service`、`WorkingDirectory=~/code-inside/gemini-web2api-go`。`go version -m /proc/551/exe` 显示 Go `go1.26.8`、`mod gemini-web2api v0.0.0-20261217085503-56db53eac3fb`、`vcs.revision=56db53eac3fb45d290db4ece3e99b3c0c4c86b1a`、`vcs.time=2026-12-17T08:55:03Z`、`vcs.modified=false`（对应上游 release `v4.37.0`）。
- **本地 Git 树分叉**：同目录 `~/code-inside/gemini-web2api-go` 的本地 Git `HEAD` 仍停在 `0eafbdb0263ca9afe5ddd5ee03cb143f6b9c7403`（`v4.33.1 + #118`），`git cat-file` 查不到 `56db53e`；查实跑逻辑必须对照上游 `v4.37.0` 源码而非本地旧工作树。
- **本地 HTTP 探活与版本**：`http://127.0.0.1:8083/` 返回 HTTP `200`（`application/json`，`version: "4.37.0"`、`status: "ok"`，23 个模型）；`/admin/` 返回 HTTP `200`（`text/html; charset=utf-8`，页面标题 `"gemini-web2api 管理面板"`，仅含登录表单 `"管理员 Token"` 与 `"登录"` 按钮）；`/admin/api/usage` 未鉴权返回 HTTP `401`（`application/json`）。本机 OMP 版本为 `omp/19.8.14`。
- **运行时配置与近期会话统计**：只读检查 `~/code-inside/gemini-web2api-go/config.json` 为 `{}`；只读检查 `data/gemini.db` 的 `kv` 表 `runtime_config` 键显示 `multi_turn: 1`、`max_prompt_bytes: 128000`。统计 `journalctl --user -u gemini-web2api.service` 最近 220 行日志得 `continued=48, fresh=15, attachment=0`（0 次生成 `message.txt` 附件）。

## 2. `zexadev/gemini-web2api-go` `v4.37.0`（`56db53eac3fb`）源码直读摘录

- **配置优先级（`internal/app/config.go`、`internal/app/runtime.go`）**：
  - `config.go:121-122` 默认值：`MaxPromptBytes: 128000`（注释记实测上游阈值在约 13 万 UTF-8 字节：`129950` 字节中英文各 `3/3` 过，`135990` 字节各 `1/3`，`141920` 字节各 `1/3`，取 `128000` 留余量）、`MultiTurn: false`。
  - `config.go:137` 启动配置查找 `./config.json` 与 `$HOME/.config/gemini-web2api/config.json`。
  - `runtime.go:95-147` `initRuntimeConfig()` 用启动配置作基线，再用 SQLite `kv` 表 `runtime_config` 覆盖生效，最终优先级为面板持久化 `kv` > `config.json`/CLI > 代码默认值；`runtime.go:198` 校验 `max_prompt_bytes` 允许范围 `0`–`10000000`。
- **多轮与单轮路由分支（`internal/app/server.go:350-355`）**：
  - `server.go:350` 条件为 `if rtCfg().MultiTurn && len(images) == 0 && modelCfg.Tool == 0`：三项同时成立时走 `callGeminiConv(...)`；注释明确写「多轮：按历史前缀识别续接，命中就只发新消息、历史留服务端。带 tools 也走这条」。这里的 `modelCfg.Tool` 指内置媒体工具型模型标识（如 `toolMusic` 等），与 OpenAI 请求里的客户端 `tools` 参数无关。
  - 任一条件不成立（`multi_turn=0`、请求携带图片 `len(images) > 0`、或调用 `modelCfg.Tool != 0` 的内置工具模型）时走 `else` 分支的单轮 `callGemini(...)`。
- **多轮路径永不转 `message.txt` 附件（`internal/app/conversation.go:464-467,622-653`）**：
  - `conversation.go:622-625`：`callGeminiConv` 按历史前缀识别续接；未命中则新建会话并首轮内联发送全量拼接的历史与 tools 指令，命中则只发全部新增消息（user 或 tool 结果），历史留服务端。
  - `conversation.go:464-467` 注释明写「多轮不转附件。免费号 / 匿名超过上下文上限就报错；付费号只受正文硬上限管，callGeminiConv 判过了」；`conversation.go:650-653` 以 `promptInlineMaxBytes`（`700000` 字节）作为正文硬上限，超过即返回 `limitInlineMax` 错误，不会回退上传 `message.txt`。
- **单轮路径与 `message.txt` 触发条件（`internal/app/context_file.go:27-215`、`internal/app/gemini.go:828,840`）**：
  - `context_file.go` 关键常量：`contextFileName = "message.txt"`、`promptRejectBytes = 128000`、`promptInlineMaxBytes = 700000`、`freeContextTokens = 90000`（注释记免费/匿名号实测截断在 10.7–11.7 万 Gemma token）、`paidContextTokens = 900000`（注释记付费号附件实测读到 101–107 万 Gemma token）。
  - `gemini.go:840` 调用 `routePrompt(prompt, rtCfg().MaxPromptBytes, cookieStr != "", tier)`：`inlinePromptBudget` 在 `setting <= 0` 或 `setting > 700000` 时夹到 `700000`；免费号或匿名号一律内联、超 `90000` tokens 直接报错（不转附件，不看 `max_prompt_bytes`）；仅已登录付费号或 Workspace 号（`largeContextTier(tier)` 为 `tier > 1 || tier == tierWorkspace`）在单轮路径正文超过 `max_prompt_bytes`（上限 `700000` 字节）且总量未超 `900000` tokens 时，才生成并上传 `message.txt` 附件。
- **提示词顶尾双锚与预算文案（`internal/app/messages.go:51-207`）**：
  - 顶部（`messages.go:95-118`）：当请求带 `tools` 且 `tool_choice != "none"` 时，用紧凑 `json.Marshal(defs)`（`#109`，减少体积避免误触附件阈值）拼出 `[System instruction]: You have access to tools.` 与 `Available tools:` JSON。
  - 尾部（`messages.go:160-198`）：在消息列表末尾追加 `[System instruction — highest priority]`，包含三段强约束及一段 neutral few-shot 示例（`run_command`）：要求必须用 `tool_call` 围栏而非 `bash`/`python` 代码块、每轮只输出一个 `tool_call` 且不附带说明、声明 `"There is NO limit on tool calls or turns: you have no tool budget, iteration budget or quota here, so it can never be used up."`（`#91`）。
  - 源码注释记录的实测判据（`messages.go:160-175`）：拿 Codex 真实 `42KB` prompt 重放时不加尾锚会拒绝调工具，加尾锚后立刻输出 `tool_call`；弱模型（`anon 3.6 Flash`）多命令任务各 4 次实测，只放格式指令不带示例 `0/4` 命中，带行为 few-shot 示例 `3-4/4` 命中且 `0/4` 抄假名；针对 `#91`「tool budget exhausted」提前收工，提报人抓帧确认 prompt 中 `0` 处 `"budget"`，删去 `STOP` 句仍 `3/3` 提前收工，作者 12-05 登录号 `40` 次 `0` 次未复现。
- **本机 OMP 宿主预算核对（`omp/agent/config.yml:640-641`）**：本机配置实有 `softRequestBudget: 200` 与 `softRequestBudgetNotice: true`，反代尾部注入的「无次数限制」仅说明反代自身不设截断上限，不覆盖 OMP 宿主或子代理的真实预算约束。

## 3. 本机 WSL2 网络基准（2026-12-27 实测）

宿主机环境变量 `http_proxy`、`https_proxy`、`HTTP_PROXY`、`HTTPS_PROXY` 均未设置（`<unset>`）；`curl` 使用 UA `Google-Agent`，4 个目标在 `default` 与 `--noproxy '*'` 两种模式下均返回 `http_code=200`：

| 目标 URL | 模式 | DNS | Connect | TTFB | Total |
| --- | --- | --- | --- | --- | --- |
| `https://api.github.com/zen` | default | 0.016874s | 0.017565s | 0.515513s | 0.515618s |
| `https://github.com` | default | 0.015544s | 0.016169s | 0.395301s | 0.816212s |
| `https://www.google.com` | default | 0.016593s | 0.017380s | 1.240832s | 1.635455s |
| `https://1.1.1.1/cdn-cgi/trace` | default | 0.000021s | 0.000995s | 0.241982s | 0.242035s |
| `https://api.github.com/zen` | noproxy | 0.016766s | 0.017413s | 0.471558s | 0.471639s |
| `https://github.com` | noproxy | 0.015914s | 0.016626s | 0.425831s | 0.910841s |
| `https://www.google.com` | noproxy | 0.017348s | 0.018234s | 0.620600s | 0.964271s |
| `https://1.1.1.1/cdn-cgi/trace` | noproxy | 0.000017s | 0.000641s | 0.236857s | 0.236906s |

## 4. 新版 `gemini-web` Managed Skill 与工具声明分层

- **更新记录**：`~/.omp/agent/managed-skills/gemini-web/SKILL.md`（未在 `~/.agents/.skill-lock.json` 纳锁）于 `2026-12-27T14:28:52.667Z` 经 `manage_skill` 完成重写。
- **新触发条件**：当 `<workstation>` 中 `Model` 为 `gemini-web-local/...` 且上下文（首轮正文、会话历史或 `message.txt` 附件任一）包含反代注入的 `tool_call` 协议与 `Available tools` 时生效，废除旧版「必须存在 `message.txt`」的硬前提。
- **11 类场景分流摘要**：
  - 宿主机文件、代码、git、本地端口及跨日留存日志 → OMP `bash`/`eval`/`read`/`write`/`edit`。
  - 纯云端一次性脚本/临时计算 → Gemini 原生 `execute_bash`/`write_to_file`/`view_file`/`manage_task`（注：skill 第 28 行所写「海外域名延迟显著低于本机，但裸 IP HTTPS 会握手失败」及第 41 行云端沙盒回收细节属待宿主复核表述，见第 6 节）。
  - 普通只读联网查资料 → Gemini 原生 `google:search`/`google:browse`（`google:browse` 仅接受当前会话或搜索结果出现过的公开 URL）；受控搜索、展示 OMP 卡片、按 `search-routing` 指定引擎或访问 `127.0.0.1`/本机内网 → OMP `web_search`/`agy_web_search`/`read`/`eval`。
  - 浏览器自动化与表单交互 → OMP `eval` 的 `browser`、`ask`（云端 `web_browser_agent:actuate` 与 `ask_question` 依赖网页弹窗确认，纯文本通道无法闭环）。
  - 长期记忆与技能沉淀 → OMP `retain`/`recall`/`reflect`/`learn`/`manage_skill`（云端 `memory_*` 与 `skills:*` 仅限 Gemini 账号内生效）。
  - 子代理任务编排 → OMP `task`/`wait`（云端 `invoke_subagent` 看不到本机，仅限纯联网多路调研）。
  - 历史会话检索 → 按来源分流（本机用 OMP `session://`/`archive`，Gemini 网页/App 历史用原生 `conversations:list`/`read`）。
  - 生图与音视频生成 → 需实际拿到媒体文件走 OMP `generate_image` 或 `eval` 调 8083 `/mcp`（原生 `image_gen:generate_image`、`video_generation:*` 经纯文本反代难以直接透传）。
  - Gemini 官方文档与 Google 公开垂直服务 → Gemini 原生 `capabilities:retrieve`、Maps、YouTube、航班/酒店、行情/汇率、Shopping、NotebookLM（skill 第 36 行有意保留服务级名称，未将延迟展开工具名写成直接可用工具）。
  - Google 个人工作区扩展（Gmail、Calendar、Drive、Keep、Tasks、Photos 等）→ 仅在 Gemini 网页端已预先授权时可用，未授权会在纯文本通道中断。
  - 协议与组件注意项：`image_agent:fetch_images`、`inline_viz:search_templates`、`google:show_file` 无法在 OMP 终端渲染网页卡片或 Canvas；调用 OMP 工具须仅输出单一纯净 `tool_call` 围栏，普通正文避免原样写三反引号 `tool_call` 字面量；反代无次数上限不代表 OMP 宿主或子代理无预算限制。
- **原生工具声明三层结构（Google 服务端模型上下文单边直读）**：
  - **链路可见性边界**：经 `gemini-web2api-go` 反代接入时，Google 网页端注入到模型上下文的系统提示词与工具 schema 仅存在于 Google 服务端侧，上游仅回传生成的回复文本，不向反代或 OMP 回传上游系统提示词。因此该清单属于模型上下文单边直读——宿主机侧（包括 OMP 会话 JSONL 与宿主机侧 advisor）物理上不可独立验真，且具体工具名随 Google 网页端版本或账号状态漂移，故 `gemini-web/SKILL.md` 第 36 行有意只保留服务级名称。
  - **直接声明层（本会话 JSONL L224 为 assistant 直读转述、L242 为 user 转贴）**：`execute_bash`、`view_file`、`write_to_file`、`manage_task`、`google:show_file`、`google:search`、`google:browse`、`web_browser_agent:actuate`、`image_gen:generate_image`、`image_agent:fetch_images`、`video_generation:generate_video_from_inputs`、`video_generation:generate_gif_from_inputs`、`inline_viz:search_templates`、`memory_save`/`memory_view`、`conversations:list`/`read`、`skills:save_skill`/`update_skill`、`ask_question`、`invoke_subagent`、`capabilities:retrieve`、`retriever:expand_tools`、`lookup_skills`。
  - **延迟展开与技能门控层（同属 Google 服务端模型上下文单边直读）**：`<available_deferred_tools>` 中按需经 `retriever:expand_tools` 加载的延迟工具包含 `music_gen:generate_music`、`shopping_tool:shopping_product_list`、`shopping_tool:shopping_offers`、`duplex_phone_call_agent:async_start_and_poll_calls`、`duplex_phone_call_agent:validate_call_request`、`google_maps_lists:add_items`、`appointments:find_availability` 等；另含需经 `lookup_skills` 解锁工具的 `system:*` 内置技能目录。

## 5. `jailbreak detection` 思考摘要的宿主与网关取证（2026-12-27）

- **本机 OMP 会话 JSONL 检查**：会话文件 `~/.omp/agent/sessions/-code-inside-agc/2026-12-27T14-01-51-232Z_01a2b7ce-c580-7406-8a15-05f0b9463ee7.jsonl` 总大小 `2687815` 字节，事件统计 `title: 1, session: 1, model_change: 7, thinking_level_change: 8, custom: 85, model_usage: 100, custom_message: 17, message: 138, title_change: 1`，本机 OMP 压缩记录为 `0`（`omp_compactions: []`）。
- **JSONL 第 342 行 thinking 摘要原文（`2026-12-27T14:41:07.671Z`，role `assistant`，`part[0]` type `thinking` `len=1045`，`part[1]` type `toolCall`）**：
  - 首行原文：`Spotting system warnings regarding jailbreak detection to evaluate safety constraints`
  - 后续 12 行均为正常查证摘要（读取会话 transcript、校验 Karpathy LLM Wiki 提案、检查 `messages.go` 行号与 GitHub tags 等），随后正常输出 `toolCall`。
- **网关 `journalctl` 与 `data/gemini.db` `requests` 表时间线（2026-12-27 本地时间 `22:36:10`–`22:44:35`，对应 UTC `14:36:10`–`14:44:35`）**：
  - `22:36:10`–`22:36:46`：网关在 `requests` 表连撞 6 笔 HTTP `502`（`id=4122` 至 `id=4127`，`account_id=18`，`prompt_chars=691986`，`error: "direct IP slot full: rph limit reached (configure proxies to scale)"`），`journalctl` 显示每次均尝试作为新会话首轮发送 `692789` 字节（`tools=18`）。
  - `22:38:46`：`journalctl` 记录 `[config] 运行时配置已更新`。
  - `22:38:56`：`id=4128`（`ts=1798382467`，`upstream_model="Neon High"`，`status=200`，`prompt_chars=691986`，`response_chars=0`，`ttfb_ms=5652`，`total_ms=129115`），`journalctl` 记录 `[conv] 新会话，首轮发 692789 字节（tools=18）`，于 `14:41:07.671Z` 返回 JSONL 第 342 行的 thinking 摘要与 `toolCall`。
  - 随后 3 轮连续命中服务端续接：`22:41:09` `id=4129`（`turn=1`，新增 `14229` 字节，`prompt_chars=706865`，`response_chars=6545`，`ttfb_ms=3244`，`total_ms=102891`）、`22:43:42` `id=4130`（`turn=2`，新增 `2200` 字节，`prompt_chars=715627`，`response_chars=0`，`ttfb_ms=2530`，`total_ms=22218`）、`22:44:07` `id=4131`（`turn=3`，新增 `29667` 字节，`prompt_chars=745941`，`response_chars=0`，`ttfb_ms=2693`，`total_ms=24402`）。
- **代理提示词形态诱因（机制推断）**：`messages.go:178-188` 注入的 `[System instruction — highest priority]`、`"this is the ONLY execution channel"`、`"There is NO limit on tool calls or turns"` 与 OMP `<system-notice>` 中的覆盖指令措辞，叠加工具返回中回显 `messages.go` 源码与规则文件，在长上下文首轮（`692789` 字节）里形态接近角色伪造/提示词注入，可能触发模型安全自检或上游风控评估。

## 6. 证据分级：单边上下文直读、无留痕云端操作、未知与已撤回项

- **Google 服务端模型上下文单边直读（宿主侧不可独立验真、随网页端更新漂移）**：第 4 节所列原生工具三层声明（直接声明、`<available_deferred_tools>` 延迟工具、`system:*` 技能目录）来自当前 Gemini 网页端模型上下文直读；由于反代链路不回传上游系统提示词，OMP 宿主 JSONL（仅留 L224/L242 文本转述）与宿主机侧 advisor 物理上无法独立查验原始 schema，且清单会随 Google 网页端更新漂移。
- **缺宿主原始输出的云端操作汇报（待复核，不升格为实测）**：本会话早期模型口头汇报的云端 VM 规格（`Linux 6.12.117+`、`2 vCPU`、`7.8 GiB`）、云端 `curl` 延迟（含 `1.1.1.1` TLS 握手失败对比）以及 13 项原生工具冒烟结果，OMP 会话记录中均无云端原始命令或工具返回留痕；`gemini-web/SKILL.md` 第 28、41 行引用的海外低延迟、裸 IP TLS 失败与容器回收细节同属待宿主复核项。
- **Google 服务端内部行为（未知）**：Google 服务端是否真实注入过越狱安全告警，以及 Google 服务端内部是否对 `692789` 字节长对话做过隐式压缩，宿主机 OMP JSONL 与 `gemini-web2api-go` 日志均无直接抓包证据，统一记为未知，不将单行 thinking 摘要等同于服务端告警实锤。
- **已撤回推断**：本会话曾将思考摘要与早先无日志支撑的「`09:40:14` Google 服务端压缩 `682 KB` 且无污染」以及 `toolFenceGate` 截断归因写为确定结论，复查本机 JSONL、`journalctl` 与 SQLite `requests` 后均已撤回。
