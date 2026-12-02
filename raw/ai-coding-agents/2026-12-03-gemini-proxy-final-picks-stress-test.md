# Gemini 反代最终选型的只读压力测试：条件收紧与替补调整（2026-12-03）

> Source: GitHub issue/PR/release/commit 与源码固定提交直读（repo 内搜索与 file_read）；Tavily 与 web_search 社区原帖检索（Reddit、Linux.do、V2EX），时间窗口 2026-11-02..2026-12-02
> Collected: 2026-12-03
> Published: Unknown

## 1. 目的与范围

针对两条最终选型做反方核查：聊天网页链的 `zexadev/gemini-web2api-go`，AI Studio 网页链的 `Mag1cFall/AIStudio2API`。全程只读，未部署、未运行任何代理、未登录账号、未做同任务对照。

## 2. 聊天网页链

### 2.1 zexadev：多步循环与版本边界

`#91` 状态 open。报告者在 v4.31.0 遇到多步 agent 在第 1～2 个工具结果后停止调用工具，返回「额度耗尽／请回复继续」。维护者最初归因于长输入附件截断，报告者随后补充仅一个天气工具、约 4KB 请求、无附件转换的复现，单步正常、两步仍停；本地修改提示后多步端到端恢复。本轮直读近期源码，原提示、缩进工具 schema 与单次只输出一个调用的要求仍在。

- 原 issue：https://github.com/zexadev/gemini-web2api-go/issues/91
- 维护者回应：https://github.com/zexadev/gemini-web2api-go/issues/91#issuecomment-7090078427
- 短上下文复现与本地补丁：https://github.com/zexadev/gemini-web2api-go/issues/91#issuecomment-7143827923
- 源码：https://github.com/zexadev/gemini-web2api-go/blob/0eafbdb0263ca9afe5ddd5ee03cb143f6b9c7403/internal/app/messages.go#L95-L188

`#121` 状态 open。故障涉及长输入转附件、工具参数中的引用标记、裸换行或非法 JSON 转义，后果为解析失败、502 或流中断。维护者 2026-12-02 确认 main 已加入严格解析失败后的修复解析与不含正文的诊断信息，同时明确两个暂不处理的边界：坏 JSON 内嵌三反引号时可能截断调用；流式思考帧发出后的重试不做。当前 Latest `v4.33.1` 指向更早的 `3e9b91d`，不含该修复。

- 原报告与贡献者复现：https://github.com/zexadev/gemini-web2api-go/issues/121
- 维护者说明修复范围与剩余限制：https://github.com/zexadev/gemini-web2api-go/issues/121#issuecomment-7337414960
- 已合入的解析修复：https://github.com/zexadev/gemini-web2api-go/commit/62f7f92208a72ed22a81ce96e9545e9eeb4ac85e
- 修复实现：https://github.com/zexadev/gemini-web2api-go/blob/62f7f92208a72ed22a81ce96e9545e9eeb4ac85e/internal/app/messages.go#L403-L525
- `v4.33.1`：https://github.com/zexadev/gemini-web2api-go/releases/tag/v4.33.1

`v4.33.1` 的 release 说明承认 `gemini-4-neon-thinking` 目前只有普通档、没有 High，Argon-thinking 有同类限制。

其他稳定性记录：

- `#106` open，v4.32.0 坏账号健康度不更新、约半数请求 502；v4.33.0 的 CHANGELOG 与提交已修相关路径（https://github.com/zexadev/gemini-web2api-go/commit/6c8095a4b4750b87b4bf366a7223bc60c950e003、https://github.com/zexadev/gemini-web2api-go/commit/8afdc3d1a5da1d1753992a02db06d2c6304ba192）。
- `#108` open，2026-11-24 报空内容帧与 processSession status 9，正文缺少环境与复现细节，无修复讨论。
- `#88`、`#96` 已 closed，报告者确认换会话导出或调整配置后恢复。
- `#86` open，只有一句「无法调用 MCP」，维护者正在索取客户端与版本。

### 2.2 Nativu5/Gemini-FastAPI

工具调用不是原生协议：模型输出 `[ToolCalls]` / `[Call:工具名]` / `[CallParameter:参数名]` 围栏，服务端逐项组装 JSON。2026-11-24 合并的 #177 增加未声明工具拒绝整轮、`strict: true` 按 schema 校验、数字形字符串保持类型，三种 API 与流式/非流式六个入口共用校验；维护者明确注明未对真实 Gemini 测试。

- 协议提示：https://github.com/Nativu5/Gemini-FastAPI/blob/36590ce68ed51225ab43347d819bf7d2e850e814/app/utils/helper.py#L49-L105
- 解析与校验：https://github.com/Nativu5/Gemini-FastAPI/blob/36590ce68ed51225ab43347d819bf7d2e850e814/app/utils/helper.py#L679-L737
- PR #177：https://github.com/Nativu5/Gemini-FastAPI/pull/177
- 流式实现（工具调用在完整回复后逐个发送）：https://github.com/Nativu5/Gemini-FastAPI/blob/36590ce68ed51225ab43347d819bf7d2e850e814/app/server/chat.py#L1074-L1216
- README 写明 `parallel_tool_calls` 接受但忽略：https://github.com/Nativu5/Gemini-FastAPI/blob/36590ce68ed51225ab43347d819bf7d2e850e814/README.md
- 多轮历史续接：https://github.com/Nativu5/Gemini-FastAPI/blob/36590ce68ed51225ab43347d819bf7d2e850e814/app/server/chat.py#L833-L942

真实 coding agent 的长链表现未建立：Cline/Roo 经验主要来自 2025 年（https://github.com/Nativu5/Gemini-FastAPI/issues/72#issuecomment-3600322169），Kilo issue #130 随大重构 #157 关闭，未见近期完整工作流恢复确认（https://github.com/Nativu5/Gemini-FastAPI/issues/130、https://github.com/Nativu5/Gemini-FastAPI/pull/157）。

### 2.3 ntthanh2603/gemini-web-to-api

11 月底合并三个针对真实 agent 的修复：#124 改为「替外部 agent 写下一条消息」的第三人称提示，报告者称改前单工具 0/10、改后真实 `tools` 请求三账号 9/9、普通聊天 6/6；#126 把 JSON 放进代码围栏并在坏调用时重试，报告者称真实 Hermes 的 JSX patch/edit 参数不再被网页改写，六实例部署 12/12 返回完整调用；#127 修复 JSON 中非法 shell 转义。

- PR #124：https://github.com/ntthanh2603/gemini-web-to-api/pull/124
- PR #126：https://github.com/ntthanh2603/gemini-web-to-api/pull/126
- PR #127：https://github.com/ntthanh2603/gemini-web-to-api/pull/127
- 解析与重试实现：https://github.com/ntthanh2603/gemini-web-to-api/blob/0b172b2152399f26c40c0297fd1d08c2711896b1/internal/modules/openai/openai_service.go

限定：#124 只覆盖 OpenAI bridge，Claude 与 Gemini 模块未一并修改；OpenAI 的流式先完成非流式生成再转成 SSE，不是上游边生成边下发。#47 的 OpenCode 随机停止是 2026-06 的历史报告（https://github.com/ntthanh2603/gemini-web-to-api/issues/47#issuecomment-4816902540、https://github.com/ntthanh2603/gemini-web-to-api/issues/47#issuecomment-4816910940）；#129 的会话持久化修复未验证生产环境不推新会话直接重启（https://github.com/ntthanh2603/gemini-web-to-api/pull/129）。

## 3. AI Studio 网页链

### 3.1 Mag1cFall/AIStudio2API

`#137` 的后续记录里，Playground 路径仍有验证受限个案，11 月底有用户恢复使用反馈，不构成安全保证。`v0.3.16` 的 Build 对话模型默认开启，可单独关闭；旧 Build 通道默认关闭的表述不能推出所有 `-build` 模型关闭。`#351` 报 Pro/TIER1 账号调 `gemini-4-hydrogen` 持续 503，Free 账号正常，原因未定。

- Playground 受限与恢复：https://github.com/Mag1cFall/AIStudio2API/issues/137#issuecomment-7271713114
- `v0.3.16`：https://github.com/Mag1cFall/AIStudio2API/releases/tag/v0.3.16
- `#351`：https://github.com/Mag1cFall/AIStudio2API/issues/351

### 3.2 AIstudioProxyAPI 接盘 fork

GitHub 仓库检索 `AIstudioProxyAPI fork:only stars:>=10 pushed:>=2026-11-02` 命中 0；`MasuRii/AIstudioProxyAPI-EN` 在窗口内 0 次提交。没有高星活跃 fork 接盘维护。

## 4. 反方查询记录

| 工具 / 操作 | 完整 query | 命中数 | 结论 |
|---|---|---:|---|
| github search_issues | `repo:zexadev/gemini-web2api-go is:issue created:2026-11-18..2026-12-02` | 22 | 找到 #91、#121、#108、#106 等，不能维持「agent 无明显阻断」 |
| github search_issues | `repo:zexadev/gemini-web2api-go is:issue updated:2026-11-18..2026-12-02 (tool OR agent OR 封号 OR 风控 OR 封禁 OR 工具)` | 5 | 主要反证为 #91、#121；未见近期普遍封号证据 |
| github search_commits | `repo:zexadev/gemini-web2api-go "91"` | 2 | 两条无关提交，未找到 #91 的修复 |
| github search_commits | `repo:zexadev/gemini-web2api-go committer-date:2026-12-01..2026-12-02` | 7 | 找到 #121 三项修复，说明在维护，不等于 release 已包含 |
| github search_issues | `repo:Nativu5/Gemini-FastAPI is:issue updated:2026-11-18..2026-12-02` | 13 | #175 已修，其余多为历史问题随重构关闭，不等于近期 agent 好评 |
| github search_issues | `repo:Nativu5/Gemini-FastAPI ("Claude Code" OR "Cline" OR "OpenCode" OR "Roo" OR "parallel" OR "tool")` | 11 | 有历史 Cline/Roo 问题与旧成功反馈，没有近期优于 zexadev 的长链对照 |
| github search_issues | `repo:ntthanh2603/gemini-web-to-api is:issue updated:2026-11-18..2026-12-02` | 0 | 不能据此判断没有问题，关键证据在 PR |
| github search_commits | `repo:ntthanh2603/gemini-web-to-api committer-date:2026-11-18..2026-12-02` | 9 | 找到 #124、#126、#127 与 #129 |
| github search_issues | `repo:ntthanh2603/gemini-web-to-api ("Claude Code" OR "Cline" OR "OpenCode" OR "Roo" OR "parallel" OR "tool")` | 15 | 有旧 OpenCode 停止问题，没有近期全面胜出的独立对照 |
| github search_repos | `AIstudioProxyAPI fork:only stars:>=10 pushed:>=2026-11-02` | 0 | 无高星活跃 fork 接盘 |
| github search_issues | `repo:Mag1cFall/AIStudio2API is:issue created:2026-11-18..2026-12-02` | 12K 字符结果集 | 找到 #200、#228、#343 等；#228 已修，#351 仍 open |
| Tavily search | `"Gemini-FastAPI" "Cline"` | 10 | 不足以验证近期真实 agent 表现，不采纳聚合材料 |
| Tavily search | `"gemini-web-to-api" ("OpenCode" OR "Claude Code" OR "Hermes")` | 10 | 泛化命中为主，未补足独立对照 |
| Tavily search | `"gemini-web2api-go" ("工具" OR "封号" OR "tool")` | 10 | 多为镜像、聚合与其他 fork，不作为一手依据 |
| Tavily search | `"zexadev" "gemini-web2api-go"` | 1 | 限 Reddit/Linux.do/V2EX，只发现 Reddit 转介线索 |

上述 Tavily 查询带 `start_date=2026-11-02`、`end_date=2026-12-02`；返回发布日期不全，未把搜索命中一概认作近 30 天证据。

## 5. 最终判断

聊天网页链维持 zexadev，但它是运维机制较完整的网关候选，不是已经证明稳定的 coding-agent 后端：#91 多步停止仍 open；#121 主要解析修复未进 v4.33.1，且留下两个已知限制。Hermes、代码 patch、复杂 shell 参数场景把 ntthanh2603 提为优先对照候选；Nativu5 在严格参数校验上更有依据，近期真实长链优势未建立。

AI Studio 网页链维持 Mag1cFall/AIStudio2API，使用条件是 Playground 优先、部署时手动关闭 v0.3.16 默认开启的 Build 对话模型，并准备备用账号。没有高星活跃 fork 接盘 AIstudioProxyAPI。

| 工具 / 操作 | 完整 query | 命中数 | 结论 |
|---|---|---:|---|
| Tavily search | `"AIStudio2API" (不用了 OR 改用 OR 换成)` | 19K 字符结果集 | 未见可推翻主选的弃用与切换一手报告 |
| Tavily search | `"zexadev" "不能用"` | 0 | 未发现反证 |
| Tavily search | `"Nativu5"` | 0 | 未发现反证 |
| Tavily search | `"ntthanh2603"` | 0 | 未发现反证 |

## 6. 证据边界

全部结论来自 issue、评论、合并 PR、release、提交与社区原帖直读。线上成功计数均为原报告者自述，本轮未运行任何代理、未登录账号、未做三者同任务对照。各项目材料存在推广自身修复效果的利益方向，不按独立 benchmark 处理。真实多轮胜率、真实并行成功率与修复后的线上效果均 [unknown]。
