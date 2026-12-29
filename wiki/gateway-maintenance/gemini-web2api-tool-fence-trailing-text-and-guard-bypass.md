# Gemini Web2API：tool_call 围栏外尾随杂字、服务端续接自污染与 502/修复重试双守卫绕过

> Sources: 本机 OMP 19.8.9 会话 JSONL、`gemini-web2api-go` 请求数据库（`data/gemini.db`）、`systemd` journal 与运行二进制 `go version -m` 实测，2026-12-22；上游 `zexadev/gemini-web2api-go` `v4.37.0`（`56db53eac3fb45d290db4ece3e99b3c0c4c86b1a`）源码直读，2026-12-22
> Raw: [Gemini Web2API：tool_call 围栏外尾随杂字、服务端续接自污染与双守卫绕过实测记录（2026-12-22）](../../raw/ai-coding-agents/2026-12-22-gemini-web2api-tool-fence-trailing-text-and-guard-bypass.md)
> Updated: 2026-12-22

## Overview

在 `gemini-web2api-go` `v4.37.0`（`56db53e`）的提示词级 `tool_call` 围栏协议与服务端长会话续接叠加下，单次工具调用闭合围栏后溢出的极短尾随字符（本例为日文 `まれ`），会被服务端续接历史逐轮放大为连续复读、同义汉字漂移（`稀`）乃至围栏后自编对话失控；一旦坏 `tool_call` 围栏伴随任意非空围栏外文本，代理内 `conversation.go:726` 的单次自修复重试与 `conversation.go:754` 的 502/淘汰会话守卫会因 `text == ""` 条件不满足而被同时绕过，请求仍返回 HTTP 200 并经 `convPut` 写回续接池。切断被污染的服务端会话后，同账号、同模型、同进程下的 13 次连续工具调用全部恢复 `response_chars=0`；同会话还现场复现了普通回复内联 `toolFenceOpen` 标记导致 `parseToolCallsDiag` 静默剥除整段正文的副作用。

## 故障演变与对照实测

2026-12-22 在本机 OMP `19.8.9`（模型 `gemini-web-local/gemini-4-neon`，反代路由至 `gemini-4-neon-thinking`，`upstream_model` 为 `Neon High`，账号 `#18`，进程 `gemini-web2api-go[551]`）的同一条会话中，完整记录了从干净工具调用到自污染失控再到切会话清零的全周期。计量口径上，`data/gemini.db` 的 `response_chars` 来自 Go `len(response)`（UTF-8 字节），OMP JSONL 的文本 `len` 为字符数，因此 `まれ` 记作 2 字符 / 6 字节（`r_ch=6, out_tok=2`），`稀` 记作 1 字符 / 3 字节（`r_ch=3, out_tok=2`）。

| 阶段 | 会话行号（1-indexed） | UTC 时间 | DB `id` | `status` / `r_ch` / `out_tok` | 观测特征 |
|---|---|---|---|---|---|
| 初始干净调用（5 次） | `L017`, `L021`, `L027`, `L032`, `L042` | `15:29:47Z`–`15:37:55Z` | `3199`–`3202`, `3205` | `200` / `0` / `0` | 全部 `toolUse`（`read`/`grep`/`bash`），无尾随文本 |
| 首次溢出与连续复读（16 轮） | `L047`–`L180` 共 16 轮 | `15:38:31Z`–`16:12:11Z` | `3206`–`3245`（见 Raw 逐轮清单） | `200` / `6` / `2` | 每次 `toolUse` 均带 `text='まれ'`（`len=2`）；加后续 `L198`（`id=3249`）共 17 次 |
| 裸 `まれ` 停机轮（2 次） | `L141`, `L148` | `16:00:26Z`, `16:02:13Z` | `3235`（`Helium`）, `3238`（`Neon High`） | `200` / `6` / `2` | `stop=stop, tcs=[]`，主界面仅输出 `まれ`；`journalctl` 无 `[conv] unparseable tool_call` |
| 短暂恢复与同义漂移 | `L184`, `L188` | `16:12:46Z`, `16:13:16Z` | `3246`, `3247` | `200` / `0` 与 `3` / `0` 与 `2` | `L184` 恢复 `len=0`；`L188` 尾随字符变为同义汉字 `稀`（`len=1`） |
| 围栏后收尾失控（3 次） | `L192`, `L202`, `L215` | `16:14:47Z`, `16:17:42Z`, `16:26:48Z` | `3248`, `3250`, `3254` | `200` / `9724`, `4424`, `924` / `3712`, `1331`, `229` | 围栏闭合后未停机，续吐 `まれ\nuser\n<USER_REQUEST>\n[Tool result` 伪对话；`L215` 同秒触发 `[stream] 收尾` 对齐日志（已发 925 字节、最终 924 字节） |
| 700000 字节上限触发切会话 | — | `16:26:48Z`–`16:26:49Z` | `3255` -> `3256` | `502` -> `200` | `id=3255` 因 `797690 bytes` 超 700000 字节上限报错；OMP 1 秒后以 `223099` 字节建新会话（`id=3256`） |
| 新会话自然对照（13 次） | `L221`–`L276`（13 轮工具调用） | `16:27:09Z`–`16:36:29Z` | `3256`–`3266`, `3268`, `3270` | `200` / `0` / `0` | 同账号 `#18`、同模型、同进程下连续 13 次 `toolUse` 全为 `len=0`，异常归零 |

两项外部对照进一步锁定问题范围位于单路服务端会话上下文而非全局代理故障：

- **全机历史扫描**：遍历本机全部 OMP 会话中共 `1344` 条 `toolUse` 短文本块（长度 `<= 8` 字符），`('gemini-4-neon', 'まれ')` 合计 `17` 次，全部集中在这条会话内，其它所有 `gemini-4-neon` 会话计数为 `0`。
- **同进程并发对照**：在东八区 `23:53:01`–`23:59:37` 期间，同一进程 `gemini-web2api-go[551]`、同一账号 `#18`、同一 `Neon High` 上并发运行了另一路独立会话（`turn=1..9`，对应 `id=3219`–`3224`、`3230`、`3232`），与主会话的 `まれ` 连续轮次交错执行，其全部工具调用保持 `r_ch=0, out_tok=0`。

## 核心源码机制（v4.37.0 / 56db53e）

核查本机代理源码前必须先核对运行二进制版本：`go version -m` 显示运行中的 `/home/cpf/code-inside/gemini-web2api-go/gemini-web2api-go` 为上游 `v4.37.0`（`vcs.revision=56db53eac3fb45d290db4ece3e99b3c0c4c86b1a`，`vcs.modified=false`），而同目录本地 Git HEAD 停在 `0eafbdb`（`v4.33.1 + #118`）。直接读本地工作树行号（如 `conversation.go:563-570`、`server.go:186-195`、`messages.go:415-453`、`gemini.go:1544-1563`）不仅行号错位，还会漏看 `v4.37.0` 新增的单次自修复重试逻辑。以下机制全部锚定在上游 `v4.37.0`（`56db53e`）。

### 围栏外文本直通与双守卫绕过

1. **流式闸门只拦围栏内部**：`internal/app/messages.go:331-354` 的 `toolFenceGate.Push` 在识别到闭合围栏（`toolFenceEnd`）后即设 `g.inFence = false`，随后任何不匹配 `toolFenceOpen` 前缀的文本都会经 `g.send`（`L350`）立即向客户端流式发送。尾随的 `まれ` 或围栏后失控生成的伪对话都走这条路径直达客户端。
2. **失败围栏剥除但保留围栏外正文**：`internal/app/messages.go:453-481` 的 `parseToolCallsDiag` 在扫描 `toolFenceOpen` 块时，若遇到未闭合围栏（`L465`/`L472`）、JSON 解析失败（`L474`）或缺少工具名（`no tool name`），只把错误详情写入 `dropped` 并执行 `continue`（`L481`），围栏外文本原样保留在返回值 `clean` 里。
3. **两道保护守卫同被 `text == ""` 门控**：在 `internal/app/conversation.go:720` 调用 `parseToolCallsDiag` 后：
   - 第一道守卫（`L726-753`）负责在同会话发起一次自修复重试（打印 `[conv] unparseable tool_call (%s); retrying once on same conversation` 并累加耗时 `retryRes.TotalMs += res.TotalMs`），条件为 `if text == "" && len(toolCalls) == 0 && dropped != ""`。
   - 第二道守卫（`L754-757`）负责调用 `convRetire(conv, "回复里只有解析不了的 tool_call")` 并返回错误 `upstream reply had only an unparseable tool_call block (%s; raw %d bytes)`（客户端表现为 502），条件同样为 `if text == "" && len(toolCalls) == 0 && dropped != ""`。
   - 只要坏围栏外存在任意非空文本（哪怕仅 2 字符 `まれ`），`text == ""` 为假，两道守卫同时跳过；代码继续执行 `L766` `convPut(keys[len(keys)-1], conv)` 把这轮结果写回服务端续接表，并对外返回 HTTP 200。非续接路径 `internal/app/server.go:186-198`（`L195`）使用相同的 `text == "" && len(toolCalls) == 0` 判定，存在同类绕过。
4. **已启流不可撤回与日志不可见**：`internal/app/server.go:363-366` 在 `sse != nil && sse.Started()` 时即使后续报错也只能调用 `sse.Fail(err)`，无法撤回 HTTP 200 头或已发出的尾随文本；`internal/app/server.go:222-239` 与 `L409` 的 `recordRequest` 出于隐私设计只记元数据且记录的是剥除围栏后的 `text`，不保存原始响应 `res.Raw`。`internal/app/gemini.go:1759-1811` 的 `extractResponseText` 与 `cleanGeminiText` 仅清理代码制品正则与 `[cite_start]`/`[cite_end]`/`[cite: N]` 引用标记并做空白裁剪，无字符注入逻辑。

### 服务端续接放大与普通回复静默吞段

- **续接历史正反馈**：`journalctl` 显示主会话从 `23:37:06`（`turn=6`）连续 `[conv] 续接命中` 至 `00:26:25`（`turn=44`）。早期带尾随 `まれ` 的助手轮次留在服务端对话上下文中，后续轮次持续复现相同尾缀，最终在上下文涨至 `600932`–`754532` 字节区间演变为围栏后失控续写。
- **普通正文触发 `parseToolCallsDiag` 静默吞段**：同会话后段 `L265`（`id=3267`，`r_ch=7872`，OMP `len=5014`）在普通文本回复中内联了字面量 `toolFenceOpen` 标记并在后文出现三反引号代码块，`parseToolCallsDiag` 将两者之间的整段正文按解析失败的 `tool_call` 围栏静默剥除，且因围栏外仍有正文而继续返回 HTTP 200。改写去掉字面量三反引号后的 `L272`（`id=3269`，`r_ch=17484`，OMP `len=11182`）完整送达。

## 止损操作与修复方向

- **日常使用即时止损**：一旦在代理会话中发现工具调用反复附带无意义尾随文本或围栏后异常续写，直接新开会话切断服务端续接历史（本例切新会话后 13 次工具调用全部清零）。编写包含 Markdown 代码块的工具参数 JSON 时，将三反引号转义为 JSON Unicode 序列（避免被 `toolFenceEnd` 提前截断）；普通回复中避免同时出现字面量 `toolFenceOpen` 与后文三反引号代码块。
- **代理侧修复方向**：
  1. 在 `conversation.go:726`/`754` 与 `server.go:195` 将 `dropped != ""` 从对 `text == ""` 的严格绑定中解耦——至少在 `dropped != ""` 时始终记一条诊断日志，并对 `len(toolCalls) == 0 && dropped != ""` 且剩余 `text` 极短的场景仍触发自修复重试或 `convRetire`。
  2. 当本轮出现 `dropped != ""` 时谨慎跳过 `convPut`，防止异常输出进入长期续接历史。
  3. 排查同类现场时，可在 `conversation.go:720` 与 `server.go:189` 调用 `parseToolCallsDiag` 前后临时打印脱敏后的 `len(res.Raw)`、截断片段与 `dropped` 值。

## 事实、推断与未核实边界

- **已核实**：本会话 `L017`–`L276` 逐轮时间线与 `data/gemini.db` `id=3199`–`3270` 对账、全机 `1344` 条 `toolUse` 短文本扫描（`17` 次全在本会话、其它会话 `0` 次）、同进程账号 `#18` 并发会话（`id=3219`–`3224`/`3230`/`3232`）干净对照、切新会话后连续 13 次 `r_ch=0` 对照、`L265`/`L272` 普通正文静默吞段复现、运行二进制 `v4.37.0`（`56db53e`）与本地工作树 `0eafbdb` 分叉及上述 `v4.37.0` 全部源码锚点。
- **高概率推断**：`まれ` / `稀` 源自上游模型采样而非代理注入——`cleanGeminiText` 未见注入代码，同进程并发对照与切新会话后均清零，且出现 `まれ` 到 `稀` 的同义汉字漂移与围栏后自编对话；因未对 `StreamGenerate` 原始响应抓包，也未逐行审计 `renderedTextsInLine` 等全部解帧路径，保留这一观测边界。
- **未核实项**：`L141`（`id=3235`，`Helium`）与 `L148`（`id=3238`，`Neon High`）在现有日志下（`status=200, r_ch=6, out_tok=2`，无 `[conv] unparseable tool_call`）对两种情形表现一致：一是上游输出坏 `tool_call` 围栏加尾随 `まれ`、剥除后因 `text != ""` 绕过双守卫返回 200；二是上游这两轮仅输出 `まれ` 且未输出任何围栏。区分二者需在 `conversation.go:720` / `server.go:189` 临时记录脱敏后的 `res.Raw` 片段与 `dropped`。

## See Also

- [Gemini Web2API：OMP 提前压缩、续接失败与 Responses 切换](gemini-web2api-compaction-and-responses.md) — 流式正文与续接记录末尾的空白不一致，导致历史无法匹配的另一种故障。
- [Gemini Web2API：180 秒总超时、跨重试累计耗时与两类 context deadline exceeded 分诊](gemini-web2api-request-timeout-and-triage.md) — 同套 `v4.37.0` 代理的超时、重试累计耗时与日志分诊机制
- [Gemini 网页池反代项目对照与工具调用机制](../ai-coding-agents/gemini-web-reverse-proxy-ecosystem.md) — 聊天池提示词级 `tool_call` 围栏协议背景
- [uv-bun 多目标网关更新器：三服务接入与安全替换](uv-bun-multi-target-updater.md) — 运行二进制 `v4.37.0`（`56db53e`）与同目录 Git 工作树 `0eafbdb` 分叉的由来
