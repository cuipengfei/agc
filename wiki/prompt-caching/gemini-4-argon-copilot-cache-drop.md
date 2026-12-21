# Gemini 4 Argon 上下文缓存：隐式缓存的掉点现象与社区反馈

> Sources: Google 官方论坛, 2026-10-14; Google Cloud 官方文档, 2026-10-13; googleapis/python-genai issues, 2025-12 至 2026-09; OpenCode issues, 2026-08 至 2026-10; 本机 copilot-api 源码与真实请求实测, 2026-10-31; 本机 8787 完整消息录制与受控对照, 2026-11-28
> Raw: [Argon 社区报告与官方回应](../../raw/prompt-caching/2026-10-20-gemini-4-argon-cache-community-and-official.md); [三种缓存模式官方文档](../../raw/prompt-caching/2026-10-20-gemini-caching-modes-official-docs.md); [Copilot Gemini 缓存标记注入与实测要点](../../raw/prompt-caching/2026-11-01-copilot-gemini-cache-control-and-hash-probe.md); [账号绑定与交互标识对照](../../raw/prompt-caching/2026-11-28-argon-account-binding-and-interaction-id.md); [掉点字节级取证](../../raw/prompt-caching/2026-11-28-argon-cache-drop-byte-forensics.md); [四标记实现与官方边界](../../raw/prompt-caching/2026-11-28-gemini-chat-four-marker-implementation.md); [Gemini 4 隐式缓存现状与规则](../../raw/prompt-caching/2026-12-21-gemini-4-implicit-cache-status-and-rules.md)
> Updated: 2026-12-21

## Overview

`gemini-4-argon` 仅支持隐式上下文缓存（implicit caching），不支持显式缓存（explicit caching），且默认开启持久化缓存（durable caching）。社区报告表明，该模型在经 OpenCode Go、AI Studio 直连、Vertex AI Global 直连等入口调用时，存在缓存命中不稳定的现象，具体表现为各来源观察到的不同形态：AI Studio / Vertex Global 直连连续零命中（#189019）、OpenCode Go 命中率随时间段大幅波动（#55449）。Google 官方论坛确认正在排查相关问题；用户因额外费用向 Google 投诉。

## 缓存机制：implicit / durable / explicit

Google 官方文档对 Gemini 上下文缓存三种模式的定义：

| 模式 | 含义 | Argon 支持状态 | 计费 |
|---|---|---|---|
| **Implicit caching**（隐式缓存） | 不传缓存 ID，服务端自动匹配公共前缀并打折。最低 6,144 tokens，best-effort 不保证命中。 | 唯一支持的模式 | 命中部分按缓存读取价（标准输入价的 10%），未命中部分按标准输入价 |
| **Explicit caching**（显式缓存） | 手动创建缓存对象并指定 TTL，后续请求带缓存 ID 保证命中。 | 不支持（报错 400） | 按时长收存储费 + 按缓存读取价收读取费 |
| **Durable caching**（持久化缓存） | 隐式缓存原本只放内存，开启后异步转存到持久存储层（最长 24 小时）。内存缓存被淘汰或请求切到其他机器时，仍可从持久层命中较早前缀。 | 默认开启 | 不额外收费，仍按 implicit caching 规则计费 |

> **Status: Outdated** (2026-12-21)
> 表中「最低 6,144 tokens」与「Argon 是唯一支持的模式」已过时：官方现行 Gemini 4 隐式缓存门槛为 4,096 tokens；`gemini-4-argon` 已于 2026-12-15 弃用，旧项目请求自动路由到 `gemini-4-carbon`。当前现状见 [Gemini 4 隐式缓存：官方规则与四模型实测现状](gemini-4-implicit-caching-status-and-rules.md)。

**关键推论**：Argon 不支持显式缓存，意味着开发者无法通过手动创建缓存来保底命中；只能依赖 best-effort 的隐式缓存 + 默认开启的持久化缓存。社区报告的零命中与命中率波动现象，与隐式缓存的 best-effort 特性一致。

## 社区报告与官方回应

- **Google 官方论坛 #189019**（2026-10-14）：Argon 发布次日，开发者报告 AI Studio 与 Vertex AI Global 直连零命中，显式缓存报错 400；Google 官方人员确认 Argon 不支持显式缓存，正在排查隐式缓存问题。
- **python-genai #1880**（2025-12 至 2026-09）：Vertex 与 AI Studio 隐式缓存命中率差异，Google 工程师复现并提交内部 bug；用户实测 Vertex 成本是 AI Studio 的 2.1 倍。
- **python-genai #2064**（2026-02 至 2026-09）：Vertex 与 Global 端点不一致，9k–17k 死区复现，Google 工程师确认内部缓存切换限制。
- **OpenCode #55449**（2026-10-14）：Argon 命中率随时间段波动（同一字节流不同时段 30/32 vs 1/6），字节级 diff 验证。
- **OpenCode #43628**（2026-08 至 2026-10）：Vertex 3.8 Flash 29 轮会话中 7 轮归零，跨模型命中率对比（Vertex Gemini 21%～29% vs 其他模型 0.3%～2.8%）。
- **Google 开发者论坛 #176445**（2026-07 至 2026-08）：开发者报告 Vertex 缓存命中率差，因接近 10 倍价差迁离生产流量。

**费用影响**：按 token 计费入口上，掉缓存的未命中部分按标准输入价计费（比缓存价贵 10 倍）。社区用户实测在 Vertex 上多付 2.1 倍成本；有开发者称这种额外费用为 "Gemini Tax" 并迁走流量。

## 归因（推断）

证据支持的排序：**Google 侧隐式缓存路由与持久化快照策略** > **接入路径的路由与配置** > 客户端本地链路。

- Argon 仅支持隐式缓存 + 默认开持久化缓存，无保底机制；社区报告的缓存不稳定现象与隐式缓存的 best-effort 特性一致。
- 同一字节流在不同时间段命中率差异巨大（OpenCode #55449），说明云端路由/分片策略是主要变量。
- 各接入路径（OpenCode Go、AI Studio、Vertex AI Global）到 Google 后端的内部转发不可见，无法与 Google 内部路由做完全切割。

## 证据边界

- 社区报告的模型版本、输入规模与接入方式各不相同，Argon 个案与 3.x 个案不可互相外推。
- 未用自有 GCP 账号直接测试 Google Cloud 上的 Argon 隐式缓存行为。
- Google 未公布全局隐式缓存命中率统计，总体发生比例无法确认。

## 本机代理链路的标记注入与实测

`copilot-api` 在发往 Copilot `/chat/completions` 前，对被 `state.models` 判定为 Gemini family 的模型自动补消息级缓存标记。2026-11-28 起 Gemini 采用四标记策略：预算 4 个，自尾部逆扫当前 user、当前 tool 批次末尾与不带非空 `tool_calls` 的 assistant，有余量再从开头连续 `system`、`user` 补位；已有标记计入预算且不覆盖。Chat Completions、Messages 的 Chat fallback、Responses 的 Chat fallback 共用同一实现；非 Gemini 的 Messages→Chat 保持前 2 条非空 `system` 加最后 1 条非空非 `system`。

同账户内的成对对照没有出现稳定方向的差异。跨账户发送相同正文时观察到缓存互相命中，两组因此不再是独立对照，看到的费用差异不能归因于标记。

> **Status: Outdated** (2026-11-28)
> 跨账户共享缓存的判断已撤回：五端口轮换请求全部 0 命中，复访各实例才各自命中，说明缓存跟随 GitHub 账号。同账号更换 token 与 vscode-sessionid 后仍命中 3,268 tokens。

连续请求探针里，工具定义与顶层字段的哈希恒定，前缀改写不是这组请求的变量。

结论：标记能否带来收益，需要账户内、前缀受控的对照才能判定；现有证据既不足以支持它提高命中，也不足以支持它在同账户内增加费用。

## 账号绑定与受控对照（2026-11-28）

五端口 4142–4146 各绑一个不同账号，轮换时五次全部 0 命中，复访时 4146 命中 3,181 tokens、4142 命中 2,833 tokens，复访量均比首轮输入少 2,049 tokens（对应官方 2026 年 12 月公开的 2,050 尾窗重算规则）；同账号更换 token 与会话标识仍命中 3,268 tokens，换账号归零。`x-interaction-id` 固定与轮换各 20 次追加请求，两臂都是 1 次严重掉点、1 次归零，命中比例 0.8931 至 0.8934，未观察到固定标识的优势。

字节级取证覆盖 115 条请求、110 组配对，其中 4 次严重掉点、105 组保持完整前缀。四次掉点中三次的首个不一致下标分别为 346、241、559，角色都是 tool、字段都是 `$.content`；`238,770 → 0` 那次的 451 条历史消息逐字节相同。`102,728 → 51,527` 那次的前缀在第 241 条下标之前完全一致，该条工具内容被 `/shake` 替换为占位符，字节从 294 变为 133，5 秒后恢复到 105,800。

## See Also

- [Gemini 4 隐式缓存：官方规则与四模型实测现状](gemini-4-implicit-caching-status-and-rules.md)
- [Gemini 3.8 Flash 经 Copilot 的缓存归零与恢复](gemini-38-flash-copilot-cache-drop.md)
- [Prompt Cache：前缀匹配与 cache key 的真实分工](cache-key-and-prefix-matching.md)
- [Copilot 网关 cache retention 字段实测与 warming 不触发根因](copilot-gateway-cache-retention-forensics.md)
- [Copilot Chat 生成失败：跨协议传递、用量保留与 OMP 重试边界](../model-gateway-mismatch/copilot-chat-generation-failure-and-omp-retry.md) — 同一模型的流内 `finish_reason: "error"` 与网关侧的失败传递
- [OMP 缓存保温的调度、门槛与实测边界](omp-cache-warming-tuning.md)
- [copilot_cache_control 的选点规则与 Gemini 适用性](copilot-cache-control-breakpoint-placement.md)
