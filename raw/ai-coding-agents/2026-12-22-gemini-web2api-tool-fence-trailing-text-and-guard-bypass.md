# Gemini Web2API：tool_call 围栏外尾随杂字、服务端续接自污染与双守卫绕过实测记录（2026-12-22）

> Source: 本机 OMP 19.8.9 会话 JSONL（/home/cpf/.omp/agent/sessions/-code-inside-agc/2026-12-22T15-28-08-423Z_01a29e5d-f8e7-775e-b7f4-60883de05ca0.jsonl）、gemini-web2api-go 请求数据库（data/gemini.db）、systemd journal（gemini-web2api.service，主机名脱敏为 <HOSTNAME>）、运行二进制 go version -m 输出与上游 zexadev/gemini-web2api-go v4.37.0（56db53eac3fb45d290db4ece3e99b3c0c4c86b1a）源码直读
> Collected: 2026-12-22
> Published: 2026-12-22

## 1. 运行环境、二进制版本与计量口径

- 代理服务：`gemini-web2api.service`，监听 `127.0.0.1:8083`，进程 PID `551`，主账号 `#18`。
- 运行二进制核验（`go version -m /home/cpf/code-inside/gemini-web2api-go/gemini-web2api-go`）：
  - `mod gemini-web2api v0.0.0-20261217085503-56db53eac3fb`
  - `vcs.revision=56db53eac3fb45d290db4ece3e99b3c0c4c86b1a`
  - `vcs.time=2026-12-17T08:55:03Z`
  - `vcs.modified=false`
  - 对应上游仓库 `https://github.com/zexadev/gemini-web2api-go` 的 `v4.37.0` 发布版（commit `56db53e`）。
- 同目录 Git 工作树分叉（`git -C /home/cpf/code-inside/gemini-web2api-go log -1 --oneline`）：
  - `0eafbdb fix: 付费号的 Hydrogen / mode 6 非思考请求补 inner[49]=40 防挂（#118）`（基于 `v4.33.1 + #118`）。
  - 本地工作树与运行二进制存在版本分叉：直接读取本地 `0eafbdb` 源码会得到过时行号（例如 `conversation.go:563-570`、`server.go:186-195`、`messages.go:415-453`、`gemini.go:1544-1563`），与实际运行中的 `v4.37.0`（`56db53e`）行号及逻辑（如 `v4.37.0` 新增的单次自修复重试分支）均不一致。本记录全部运行态源码锚点均以上游 `v4.37.0`（`56db53eac3fb45d290db4ece3e99b3c0c4c86b1a`）为准。
- 客户端与模型：OMP `19.8.9`，模型 `gemini-web-local/gemini-4-neon`（经反代按思考强度路由到 `gemini-4-neon-thinking`，`requests.upstream_model` 记为 `Neon High`，仅 `id=3235` 一笔记为 `Helium`）。
- 长度字段计量口径：`data/gemini.db` 的 `requests.response_chars` 来自 Go `len(response)`，单位为 UTF-8 字节；OMP 会话 JSONL 中文本块 `len` 单位为字符数。因此 `"まれ"` 在 OMP 为 2 字符、在库表为 6 字节（`r_ch=6, out_tok=2`）；`"稀"` 在 OMP 为 1 字符、在库表为 3 字节（`r_ch=3, out_tok=2`）。

## 2. 本会话异常演变全链路（OMP JSONL 与 `requests` 表逐轮对账）

会话文件：`/home/cpf/.omp/agent/sessions/-code-inside-agc/2026-12-22T15-28-08-423Z_01a29e5d-f8e7-775e-b7f4-60883de05ca0.jsonl`（UTC 时间；本机 `journalctl` 为东八区 `+08:00`，比 UTC 快 8 小时）。

| 阶段 | OMP 行号（1-indexed） | UTC 时间 | DB `id` | `upstream_model` | `status` | `prompt_chars` | `response_chars` / `output_tokens` | OMP `stop` / `toolCalls` / 文本长度与特征 |
|---|---|---|---|---|---|---|---|---|
| 初始干净调用（5 次） | `L017`, `L021`, `L027`, `L032`, `L042` | `15:29:47Z`–`15:37:55Z` | `3199`–`3202`, `3205` | `Neon High` | `200` | `175149`–`215509` | `0` / `0` | `toolUse`（`read`/`grep`/`bash`），`len=0` |
| 首次带尾随 `まれ` | `L047` | `15:38:31Z` | `3206` | `Neon High` | `200` | `259668` | `6` / `2` | `toolUse`（`bash`），`len=2`，`text='まれ'` |
| 连续 16 次 `toolUse` 带 `まれ` | `L047`–`L180` 共 16 轮（含 `L051`, `L055`, `L062`, `L066`, `L070`, `L100`, `L104`, `L119`, `L126`, `L130`, `L137`, `L144`, `L151`, `L176`, `L180`） | `15:38:31Z`–`16:12:11Z` | `3206`–`3208`, `3210`–`3212`, `3216`–`3217`, `3225`, `3228`–`3229`, `3233`, `3236`, `3239`, `3244`–`3245` | `Neon High` | `200` | `259668`–`581776` | `6` / `2` | 16 次均为 `toolUse`，`len=2`，`text='まれ'` |
| 裸 `まれ` 停机轮 1 | `L141` | `16:00:26Z` | `3235` | `Helium` | `200` | `517595` | `6` / `2` | `stop`，`tcs=[]`，`len=2`，`text='まれ'`，`total_ms=32037`，`err=''` |
| 裸 `まれ` 停机轮 2 | `L148` | `16:02:13Z` | `3238` | `Neon High` | `200` | `526382` | `6` / `2` | `stop`，`tcs=[]`，`len=2`，`text='まれ'`，`total_ms=81601`，`err=''` |
| 短暂恢复干净 | `L184` | `16:12:46Z` | `3246` | `Neon High` | `200` | `594715` | `0` / `0` | `toolUse`（`bash`），`len=0` |
| 同义汉字漂移 | `L188` | `16:13:16Z` | `3247` | `Neon High` | `200` | `596643` | `3` / `2` | `toolUse`（`bash`），`len=1`，`text='稀'`（`まれ` 的汉字写法） |
| 围栏后收尾失控 1 | `L192` | `16:14:47Z` | `3248` | `Neon High` | `200` | `600932` | `9724` / `3712` | `toolUse`（`bash`, `bash`），`len=9142`，正文以 `まれ\nuser\n<USER_REQUEST>\n[Tool result` 开头并含自编假输出与英文自评，`total_ms=88601` |
| 第 17 次 `toolUse` 带 `まれ` | `L198` | `16:15:27Z` | `3249` | `Neon High` | `200` | `657415` | `6` / `2` | `toolUse`（`bash`），`len=2`，`text='まれ'`，`total_ms=37119` |
| 围栏后收尾失控 2 | `L202` | `16:17:42Z` | `3250` | `Neon High` | `200` | `691394` | `4424` / `1331` | `toolUse`（`bash`），`len=4388`，正文同样以 `まれ\nuser\n<USER_REQUEST>\n[Tool result` 开头，`total_ms=132601` |
| 围栏后收尾失控 3 | `L215` | `16:26:48Z` | `3254` | `Neon High` | `200` | `754532` | `924` / `229` | `toolUse`（`bash`），`len=909`，同秒触发流式收尾对齐日志，`total_ms=20427` |
| 单消息超 700000 字节上限触发 502 | — | `16:26:48Z` | `3255` | `''` | `502` | `796683` | `0` / `0` | `prompt_tokens=236195`，`total_ms=0`，报错 `prompt is too long: the message is 797690 bytes, over the 700000-byte cap on a single message` |
| 新服务端会话后 13 次干净工具调用（自然对照） | `L221`, `L225`, `L228`, `L233`, `L237`, `L241`, `L245`, `L249`, `L253`, `L257`, `L261`, `L268`, `L276` | `16:27:09Z`–`16:36:29Z` | `3256`–`3266`, `3268`, `3270` | `Neon High` | `200` | `223080`–`542832` | `0` / `0` | 全部 13 次 `toolUse` 均为 `len=0`，`まれ`/`稀` 与围栏后失控归零 |
| 普通回复内联 `toolFenceOpen` 触发静默吞段 | `L265` | `16:32:40Z` | `3267` | `Neon High` | `200` | `513408` | `7872` / `2726` | `stop`，`tcs=[]`，OMP `len=5014`；正文含字面量 `toolFenceOpen` 与后文代码块，两标记间整段正文被 `parseToolCallsDiag` 静默剥除，仍回 `200` |
| 去除三反引号后完整送达 | `L272` | `16:34:32Z` | `3269` | `Neon High` | `200` | `524698` | `17484` / `6043` | `stop`，`tcs=[]`，OMP `len=11182`；去掉字面量三反引号后提案完整送达 |

补充核对：
- `L141`（`16:00:26Z`，东八区 `00:00:26`）与 `L148`（`16:02:13Z`，东八区 `00:02:13`）前后 `journalctl` 均未出现 `[conv] unparseable tool_call` 日志。
- `L047` 之前本会话所有 `toolUse` 均无 `まれ` 或 `稀`。

## 3. 全机历史扫描与同进程并发对照

- 全机 OMP 会话历史扫描（`/home/cpf/.omp/agent/sessions/`）：在全部历史会话中共扫描到 `1344` 条 `toolUse` 轮次长度 `<= 8` 字符的文本块；按 `(model, text)` 聚合后，`('gemini-4-neon', 'まれ')` 合计 `17` 次，全部来自当前这一条会话（`L047`–`L180` 的 16 次加 `L198` 的 1 次），其它所有 `gemini-4-neon` 会话中 `まれ` 计数均为 `0`。
- 同期同进程并发对照：`23:53:01`–`23:59:37`（`+08:00`）期间，同一台宿主机、同一进程 `gemini-web2api-go[551]`、同一账号 `#18`、同一模型 `gemini-4-neon`（`Neon High`）上并行跑了另一路会话（`[23:53:01] [conv] 新会话，首轮发 516521 字节（tools=18）`，续接 `turn=1..9`，对应 `requests` 表 `id=3219`–`3224`、`3230`、`3232` 等工具调用），其间每笔工具调用均为 `r_ch=0, out_tok=0`，未出现任何 `まれ` 尾随文本。

## 4. `journalctl` 服务端续接与切换日志摘录（脱敏 `<HOSTNAME>`）

以下命令输出自 `journalctl --user -u gemini-web2api.service --since "2026-12-22 23:37:00" --until "2026-12-23 00:37:00" --no-pager`（主机名已替换为 `<HOSTNAME>`）：

- 连续续接起点与长链：`Dec 22 23:37:06 <HOSTNAME> gemini-web2api-go[551]: [23:37:06] [conv] 续接命中 turn=6，只发 38 字节（新增 1 条消息，历史留服务端）`，随后按 `turn=7`（`23:37:55`）、`turn=8`（`23:38:35`，对应首次出现 `まれ` 后的下一轮）一路连续命中至 `turn=44`（`Dec 23 00:26:25 <HOSTNAME> gemini-web2api-go[551]: [00:26:25] [conv] 续接命中 turn=44，只发 3476 字节（新增 1 条消息，历史留服务端）`）。
- 裸 `まれ` 时段附近无修复重试日志：`[00:00:26] [conv] 续接命中 turn=27，只发 650 字节（新增 2 条消息，历史留服务端）`、`[00:00:50] [conv] 续接命中 turn=28，只发 5450 字节（新增 1 条消息，历史留服务端）`、`[00:04:09] [conv] 续接命中 turn=29，只发 538 字节（新增 1 条消息，历史留服务端）`。
- 第 3 次收尾失控同秒对齐日志：`Dec 23 00:26:48 <HOSTNAME> gemini-web2api-go[551]: [00:26:48] [stream] 收尾：已发内容不是最终正文的前缀，从对齐点续发（已发 925 字节，最终 924 字节，公共前缀 924 字节，续发点 924，对齐代价 0）`。
- 触发 700000 字节上限与强制切新会话：
  - `Dec 23 00:26:48 <HOSTNAME> gemini-web2api-go[551]: [00:26:48] [conv] 新会话，首轮发 797690 字节（tools=18）`（对应 `id=3255` 返回 502，报错原文截录：`prompt is too long: the message is 797690 bytes, over the 700000-byte cap on a single message. Past about 770,000 bytes the upstream drops t`）。
  - `Dec 23 00:26:49 <HOSTNAME> gemini-web2api-go[551]: [00:26:49] [conv] 新会话，首轮发 223099 字节（tools=18）`（对应 `id=3256`，`p_ch=223080`）。
  - 随后新会话在 `00:27:09`（`turn=1`）至 `00:36:30`（`turn=15`）连续命中 `[conv] 续接命中`，其间全部 13 次工具调用均保持 `r_ch=0, out_tok=0`。

## 5. 上游 `v4.37.0`（`56db53e`）源码核验锚点

来源：`https://github.com/zexadev/gemini-web2api-go`，commit `56db53eac3fb45d290db4ece3e99b3c0c4c86b1a`。

### 5.1 `internal/app/messages.go`（共 766 行）

- `L331-354` `func (g *toolFenceGate) Push(delta string)`：在流式输出进入 `tool_call` 围栏后暂存分片；当 `toolFenceEnd` 识别到闭合三反引号后将 `g.inFence = false`，此后紧跟围栏的非 `toolFenceOpen` 前缀文本（例如尾随的 `まれ` 或失控自续正文）立即通过 `g.send(g.buf[:len(g.buf)-keep])`（`L350`）向客户端流式发送。
- `L453-481` `func parseToolCallsDiag(text string) (string, []ToolCall, string)`：扫描并剥除 `toolFenceOpen` 围栏块，返回剥除后的正文 `clean`、合法 `toolCalls` 切片和最后一次丢弃原因 `dropped`。
  - 围栏未闭合（`L465` `unclosed := body == len(after)`）时，`L472` 记录 `dropped = fmt.Sprintf("tool_call fence not closed, body %d bytes: %s", len(bodyText), jsonErrDetail(err))`。
  - JSON 解码失败时，`L474` 记录 `dropped = fmt.Sprintf("tool_call body %d bytes: %s", len(bodyText), jsonErrDetail(err))`。
  - 解码失败或缺少工具名（`no tool name`）时仅设置 `dropped` 并 `continue`（`L481`），围栏之外的任何字符仍原样留在 `clean` 中。
  - 副作用：若普通对话正文包含字面量 `toolFenceOpen` 且后文存在三反引号代码块，两者之间的正文也会被当作失败的 `tool_call` 围栏整段剥除；若围栏外尚有其余正文，下游不会收到任何报错（本会话 `L265` 现场复现）。

### 5.2 `internal/app/conversation.go`（共 772 行）

- `L76` `func convPut(key string, st *convState)`：按前缀键将当前会话状态存入内存 `convStore`，供后续轮次 `[conv] 续接命中` 复用服务端历史。
- `L720`：调用 `text, toolCalls, dropped = parseToolCallsDiag(text)`。
- `L726-753` 第一道守卫（同会话单次自修复重试）：触发条件为 `if text == "" && len(toolCalls) == 0 && dropped != ""`（`L726`）。命中时打印 `[conv] unparseable tool_call (%s); retrying once on same conversation`（`L727`），向同一服务端会话发送修复提示词（`L730` 原文：`Output ONLY a single valid ```tool_call``` JSON block with properly escaped strings, and no other text.`），再次调用 `parseToolCallsDiag`（`L735`），并把首轮耗时累加至 `retryRes.TotalMs += res.TotalMs`（`L744`）。
- `L754-757` 第二道守卫（淘汰会话并返回 502）：触发条件同样为 `if text == "" && len(toolCalls) == 0 && dropped != ""`（`L754`）。命中时调用 `convRetire(conv, "回复里只有解析不了的 tool_call")`（`L755`），并返回错误 `upstream reply had only an unparseable tool_call block (%s; raw %d bytes)`（`L756`）。
- `L758-761` 空回复守卫：`if text == "" && len(toolCalls) == 0` 时调用 `convRetire(conv, "回复没有内容")`。
- `L764-766` 会话持久化：调用 `convPrefixKeys(conversationMessagesWithReply(messages, text, toolCalls), scope, opt.normalizeToolIDs)` 与 `convPut(keys[len(keys)-1], conv)`。
- 双守卫绕过条件：只要坏 `tool_call` 围栏外存在任意非空文本（如仅 2 个字符 `"まれ"`，即 `text != ""`），`L726` 自修复重试与 `L754` 淘汰/502 守卫均因 `text == ""` 为假而同时跳过；函数走通 `L766` `convPut` 把带噪轮次写回续接池，并向客户端返回 HTTP 200。

### 5.3 `internal/app/server.go`（共 811 行）

- `L186-198` 非续接路径 `callGemini`：`L189` 调用 `parseToolCallsDiag(text)`，`L195` 仅在 `if text == "" && len(toolCalls) == 0` 时返回 `upstream reply had only an unparseable tool_call block (%s; raw %d bytes)`（`L196`），同样在围栏外存在非空文本时放行 HTTP 200。
- `L222-239`、`L409` `recordRequest`：仅记录 `model`、`upstream_model`、`status`、`error`、`ttfb_ms`、`total_ms`、`prompt_chars`、`response_chars`、`prompt_tokens`、`output_tokens` 等元数据，明确不保存提示词、响应正文或 `res.Raw`。`L409` 在返回 200 时传入的是 `parseToolCallsDiag` 剥除围栏后的 `text`，不是原始响应。
- `L363-366` 流式不可撤回边界：若流式阶段已向客户端吐出正文（`if sse != nil && sse.Started()`），后续就算检测到错误也只能走 `sse.Fail(err)`，无法改写 HTTP 200 状态码，也无法撤回已经送到终端的杂字或半截失控文本。

### 5.4 `internal/app/gemini.go`（共 1970 行）

- `L1759-1811`：`extractResponseText`（`L1759`）与 `cleanGeminiText`（`L1785-1811`）仅做代码制品标记清除、围栏外引用标记（`[cite_start]`/`[cite_end]`/`[cite: N]`）剥除及首尾空白裁剪，未包含任何日文或汉字拼接逻辑。

## 6. 未核实项与待抓包验证条件

- 原始上游载荷缺失：由于 `recordRequest` 不持久化 `res.Raw`，且本次排查未对 `StreamGenerate` 原始响应抓包，也未逐行审计 `renderedTextsInLine` 等全部解帧辅助函数，`"まれ"`/`"稀"` 来自上游模型采样属于高概率推断而非抓包级直接观测。
- `L141`（`id=3235`）与 `L148`（`id=3238`）双解释等价：在现有 `requests` 表（`status=200, r_ch=6, out_tok=2, err=''`）和 `journalctl`（无 `[conv] unparseable tool_call`）记录下，以下两种情况观测结果完全一致：
  1. 上游输出了坏 `tool_call` 围栏外加尾随 `"まれ"`，`parseToolCallsDiag` 剥除坏围栏并记下 `dropped`，因 `text == "まれ"` 非空同时绕过 `conversation.go:726` 与 `754` 两道守卫并返回 HTTP 200。
  2. 上游这两轮本来就只输出了 `"まれ"` 两个字，未输出任何 `tool_call` 围栏。
- 区分所需最小观测：在 `conversation.go:720` 与 `server.go:189` 调用 `parseToolCallsDiag` 前后临时记录脱敏后的 `len(res.Raw)`、截断片段及 `dropped` 值。
