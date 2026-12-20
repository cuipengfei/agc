# OMP 19.8.3–19.8.6 版本综述：显式缓存头、子代理思考封顶、新 Provider 与 `/wrapped` 移除

> Sources: `can1357/oh-my-pi` GitHub Releases (`v19.8.3`、`v19.8.4`、`v19.8.6`，含 `19.8.5` 合并说明) 与上游 commit `366a505cb84e`、`fb6f97f703a9`, 2026-12-20; 本机 OMP `19.8.6` 源码与 OpenCode Console 模型价格实测, 2026-12-20
> Raw: [OMP v19.8.3–v19.8.6 发布变更与核心机制核对摘录](../../raw/omp/2026-12-20-omp-release-19-8-3-to-19-8-6.md)
> Updated: 2026-12-20

## Overview

`can1357/oh-my-pi` 在 `2026-12-18`（`19.8.2`）至 `2026-12-20`（`19.8.6`）间跨四个版本发布（`19.8.5` 合并入 `v19.8.6` 说明），主线集中在四块：模型与 provider 目录扩张（Gemini Helium、Muse Glimmer 1.5、原生 SubQ、TypeSafe Jev 1.16）及两项破坏性移除（Factory Droid 与 omp Wrapped）；OpenAI GPT-5.6+ 显式缓存头共享与子代理思考强度封顶；切模型延迟生效及图片/压缩热缓存保护；以及覆盖编辑器、LSP、SQLite 读取、文件锁与协作安全的工程加固。

## 模型、Provider 与破坏性移除

- **新增模型与 Provider（`v19.8.3`）**：
  - **Gemini Helium**：接入 Google、Google AI Ultra 与 Antigravity CLI（`gemini-helium`，别名 `gemini-4-helium`，1M 上下文、`minimal`–`xhigh` 默认 `high`），Google AI Ultra 默认模型由 Gemini 4 Neon 换为 Gemini Helium。
  - **Muse Glimmer 1.5**：Stencil 账号免费可用，支持图文、工具与 1M 上下文。
  - **原生 SubQ provider**（`https://api.subq.ai`，`/login subq` 或 `SUBQ_API_KEY`，preview 阶段 catalog 标 `$0`）：同时提供两条线——**Savant** 对话模型（`subq-savant-1.4`、`subq-savant-latest`，4M 上下文、128K 输出、固定 `temperature=1`、强制推理并支持隐藏原样回放加密 `rt1.…` 轨迹；定位与独立评测见 [SubQ Savant 1.4](../ai-coding-agents/subq-savant-1-4-long-context-model-profile.md)）与 **Snap** 决策模型（`subq-snap-1.3`、`subq-snap-latest`，专用 `subq-systemone` 协议 `POST /v1/systemone`，属 `judge` 角色不进聊天选择器，393,216 上下文、单次最多 128 题，Snap 1.3 支持附带最多 16 张图）。
  - **TypeSafe Jev 1.16**：新增可选 `typesafe/jev-1.16.0`（支持原生图片评判，默认 judge 链不变）。2026-12-20 实测 OpenCode Zen / Console 确认 `jev-1.13-free` 仍为唯一免费档，`jev-1.16` 为付费模型（2026-12-31 前五折 `$0.021` / M input，原价 `$0.042`，输出免费），本机 `fallbackChains.judge` 中的 `typesafe-zen/jev-1.13-free` 无需更换。
- **两项破坏性移除**：
  - **Factory Droid（`#23382`，`v19.8.3`）**：因上游拒绝声明 omp 内置工具的请求，移除 `factory-droid` provider、`/login factory-droid`、费率徽章及 `pi-ai`/`pi-catalog` 对应导出与策略轴。
  - **omp Wrapped（`v19.8.4`）**：2026-12-17 由 `366a505cb84e` 上线，两天后于 2026-12-19 由 `fb6f97f703a9`（`feat(coding-agent)!: removed omp wrapped`）整块移除 `/wrapped`、`omp wrapped`、12 月启动弹窗、keygen 背景音、GIF 分享 worker 及对应导出，并将 `omp-stats` 活动 worker 还原为单一 `load` 请求；上游未说明具体下线动机。
- **Provider 与路由修复**：DeepSeek V4 在 `low/high/max` 宿主上把 Medium 与 XHigh 映射到 `high`；本地代理（loopback）改为遵守首事件超时、仅本地推理引擎保持无限等待（`#22092`）；模型发现改走 `PI_PROXY_<PROVIDER>`（`#23150`）；`provider/*` 可匹配 ID 含斜杠的模型（`#23334`）；`modelOverrides` 支持 `*` 通配符按文件顺序叠合；Antigravity CLI 过长重放改报 context-overflow 触发自动压缩（`#23376`）且侧请求完毕立即停掉 `agy` 并删分叉会话（`#22085`）；Google AI Ultra 验证保留链接（`#23483`）；中转 `upstream_http2_stream_error` 与 `upstream_stream_truncated`（含已输出 reasoning）同模型自动重试一次（`#23444`、`#23487`）；Stencil Cloud 单次请求图片上限由 5 张提至 90 张（64 MiB 请求上限内）。

## 缓存、压缩与子代理行为

- **OpenAI GPT-5.6+ 共享静态缓存头（`v19.8.6`）**：取消按会话隔离的 `prompt_cache_key`，改用显式静态头断点（`long` 仅保静态头 12 小时，对话正文走 30 分钟档），配套 `task.promptCacheFanout`；完整机制与 Copilot 实测见 [OpenAI 显式缓存断点与 Fanout](../prompt-caching/openai-explicit-breakpoints-copilot-and-fanout.md)。
- **子代理思考强度封顶（`v19.8.6`）**：子代理思考级别受父代理当前级别（含 `auto` 解析后档位）封顶，覆盖子代理 `auto`、agent 定义、`:level`、`effort` 提示及 revive 后修改；父代理 `off` 时子代理关闭思考，仅用户显式标 `^model:level` 不受限。子代理托盘与 Tape 改为最新启动排在最前。
- **切模型延迟生效与缓存保护（`v19.8.3` / `v19.8.6`）**：切换模型与思考级别在下一次发消息时生效，发送前切回原模型保留 Responses 连续性、Codex 连接与热缓存；切到不同 tokenizer 模型时上下文条立即重算。
- **压缩与图片缓存稳定性（`v19.8.6`）**：被裁剪图片在当前热缓存期内保持丢弃，防止回流击穿缓存；Snapcompact 在热缓存期内不再在帧与文本间切换已发工具结果；`providerFrameBudget()` 将归档限制在图片预算一半以内；Spotlight 压缩与 `planProgressiveShake` 优先丢弃旧 thinking 块再动文件读取。

## 交互、工具、安全与 SDK/RPC 变更

- **交互与终端**：修复 Herdr 等复用器窗格失焦后全屏滚轮失效（`#23494`）；Tern 中 `read` 读取的图片/SVG 在画廊与放大查看器直接显示原文件与矢量图；Tern `ask` 卡片链接可点击且流式 SVG 逐笔渲染；`/restart` 与 Tern 恢复会话在最后动作为 `!`/`$` 命令后不再误重跑上轮；文本终端 SVG 显示短 `/copy` 提示；`ask` 表单 `<pre>` 自动换行；Vim Normal 模式 Tab 重开补全可导航；Agent Hub `/` 过滤可搜任务摘要。
- **工具与安全**：`edit` 不再误解析替换文本内的编辑头或块尾多插空行，内联文本工具调用失败不再插零宽空格（`#23472`）；`read` 精确显示 SQLite 超过 2^53 的 64 位整数（`#23556`）；`gitlab.com` 支持环境变量 token 或 `glab` 读私有仓（`#23281`）；`lsp rename` 不再写入外部已改动文件的过期行号（`#23553`），取消启动中的共享语言服务器不再废掉整场会话（`#23558`）；`bash`/`eval` 遵守 `tools.artifactSpillThreshold`/`TailBytes`/`TailLines`（`#23172`）并修复多字节边界乱序（`#23559`）；修复 Linux 多 `omp` 进程读 `/proc/locks` 拖慢系统文件锁（`#23233`）；`browser.targets()` 修正短 URL 前缀误匹配（`#23563`）；`omp browser-relay chill` 15 秒未退出自动强杀重启并恢复标签页。安全加固覆盖协作访客禁跑定时/续行、浏览器中继仅认已注册扩展、MCP OAuth 限 HTTP/HTTPS、预览过滤终端控制序列及 VCS 不穿透工作树软链接。
- **SDK、RPC 与可观测性**：两处破坏性变更——`RpcClient.handoff` 改为 options 对象并支持 `local: true`（`#23369`），`flattenLine` 从 `@oh-my-pi/pi-tui/text/sanitize` 迁至 `@oh-my-pi/pi-utils`；npm 包新增独立 `<omp-tool-view>`（`dist/tool-views.js`）；RPC `get_state` 补齐 `advisorEnabled` / `advisors` / `dictationAvailable` / `extendedContextEnabled` / `computerActive` / `planModeEnabled` / `fastModeSupported`；新增 `OMP_OTEL_JUDGMENT_ATTRIBUTES=1`、`OMP_OTEL_USER_ID` 并修复 `OTEL_SPAN_ATTRIBUTE_VALUE_LENGTH_LIMIT`（`#23053`）。

## See Also

- [OMP 19.8.6 配置与交互面变化（相对 19.8.2）](../omp-config/release-config-changes-19-8-6.md)
- [OMP 19.8.0–19.8.2 版本综述](release-19-8-0-to-19-8-2.md)
- [OpenAI GPT-5.6+ 显式缓存断点、Copilot `/responses` 实测与子代理 Fanout](../prompt-caching/openai-explicit-breakpoints-copilot-and-fanout.md)
- [SubQ Savant 1.4：4M 上下文的稀疏注意力推理模型](../ai-coding-agents/subq-savant-1-4-long-context-model-profile.md)
