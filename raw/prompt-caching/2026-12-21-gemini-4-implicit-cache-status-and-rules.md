# Gemini 4 隐式缓存：官方规则、社区实测与本机观测摘录

> Source: Google AI Studio 文档（`https://aistudio.google.com/docs/caching`、`https://aistudio.google.com/docs/changelog`、`https://aistudio.google.com/docs/deprecations`、`https://aistudio.google.com/docs/pricing`）；Google Cloud Documentation（`https://docs.cloud.google.com/gemini/platform/models/capabilities/context-caching`、`https://docs.cloud.google.com/gemini/platform/models/gemini/4-neon`、`https://docs.cloud.google.com/gemini/platform/models/gemini/4-carbon`、`https://docs.cloud.google.com/gemini/platform/models/gemini/helium`）；Google Cloud Model Garden 定价页（`https://cloud.google.com/model-garden/pricing`）；GitHub issues（`https://github.com/google-antigravity/antigravity-cli/issues/1533`、`https://github.com/google-antigravity/antigravity-cli/issues/1720`、`https://github.com/google-antigravity/antigravity-cli/issues/2712`、`https://github.com/can1357/oh-my-pi/issues/21722`、`https://github.com/anomalyco/opencode/issues/73787`）；Google AI Developers Forum（`https://discuss.ai.google.dev/t/gemini-4-carbon-implicit-cache-frequent-full-misses-with-byte-identical-prefixes-gaps-5-min/201474`）；Sulat AI & Tech News（`https://news.sulat.com/2026/12/06/gemini-prompt-caching/`）；本机 `copilot-api` SQLite 用量库（`/home/cpf/.local/share/copilot-api/copilot-api.sqlite`）
> Collected: 2026-12-21
> Published: 混合；官方文档多为 2026-12，issue 与论坛帖按各自日期，本机观测覆盖 2026-12-18 至 2026-12-21

以下按来源分组保存摘录。数字、日期与原话保持来源原样；方括号内是整理说明，不是来源原文。

## 1. 官方：AI Studio《Context caching》（Published: Unknown，2026-12-21 读取）

URL: `https://aistudio.google.com/docs/caching`

- 「Implicit caching is enabled by default on all Gemini 2.5 and newer models.」
- 模型表（Minimum input tokens / Cache discount / Storage fee）：
  - Gemini Neon (`gemini-4-neon`)：4,096 / 95% (all tiers) / None
  - Gemini Carbon (`gemini-4-carbon`)：4,096 / 95% (all tiers) / None
  - Gemini Helium (`gemini-helium`)：4,096 / 95% (all tiers) / None
  - Gemini Hydrogen (`gemini-4-hydrogen`)：4,096 / 95% (all tiers) / None
  - Gemini 3.8 Flash (`gemini-3.8-flash`)：4,096 / 90% (all tiers) / None
- 「Implicit caching is opportunistic and offers no guaranteed retention window or cost savings.」
- 「Implicit cache entries remain isolated to your project, with a best-effort time to live (TTL) of up to 24 hours in memory (RAM). The server evicts entries based on capacity and request routing, so priming or periodic keep-alive requests do not guarantee that a prefix stays cached.」
- 「On Gemini 3 and earlier models, cached prefixes stay in RAM only. To increase cache hit rates, Gemini 4 models may store evicted prefixes in encrypted durable storage (SSD) for up to 12 hours. Durable storage adds no storage fee, and cache hits from SSD get the same 95% cached input discount as in-memory hits.」
- 2027-01-12 预告：「Starting January 12, 2027, cache writes on all Gemini 4 models cost 1.25x your service tier's base input rate. In exchange, prompt caching becomes more predictable with a default minimum 5-minute TTL for the 95% read discount (0.05x). You can opt out of cache writes ahead of time.」
- 同一节的细节：「Once context is written to the cache, it stays eligible for the 95% read discount for a default minimum window (TTL) of 5 minutes.」「Cache read pricing: Cached reads remain at a 95% discount (0.05x of your service tier's base input rate).」「You can add `cache_control` to your requests ahead of time. It takes effect when paid cache writes begin on January 12, 2027.」示例用 `cache_control={"mode": "off"}` 关闭写入。
- Batch 例外原文：「Batch API: Batch jobs are not part of this change and continue to use free implicit caching with no cache-write charges for now. Batch API support for the updated caching model will follow in a future update.」
- ZDR 例外原文：「Durable storage does not apply to projects with an approved zero data retention (ZDR) exception, which remain on in-memory (RAM-only) caching.」
- 「All Gemini 4 models support implicit caching only.」
- 2,050 尾窗规则：「On Gemini 4, every request recomputes a trailing 2,050-token window at the standard input rate. Gemini caches the full previous request only when the new turn adds at least 2,050 tokens. Model output, thinking tokens, tool calls, tool results, and the new user message all count toward that 2,050-token threshold.」「When a turn adds fewer than 2,050 tokens, cache lookup snaps back. Gemini reprocesses the last 2,050 tokens of the previous turn at the standard input rate.」
- 示例表：Short chat follow-up：Turn 1 total prefix 10,000；Tokens added before turn 2 400；Turn 2 cached tokens 7,950；Turn 2 billed at standard rate 2,450 (last 2,050 of turn 1 plus 400 new)。Agent tool-use turn：10,000；3,200；10,000；3,200。
- 请求序列化顺序（原文四段）：
  1. Model configuration and built-in server tools：「Your `thinking_level` setting comes first.」「changing it busts 100% of the cache」
  2. Tools and function declarations：「placed before `system_instruction`」「Non-deferred MCP server tools always append after all custom `function` declarations」
  3. Developer `system_instruction`
  4. Conversation history and user `input`
- 六类 cache breaker 表（原文要点）：
  - Changing `thinking_level` mid-session → 100% of the prompt prefix
  - Mutating or reordering non-deferred `tools` → Tools, `system_instruction`, and all turns
  - Putting timestamps, UUIDs, or session IDs in `system_instruction` → `system_instruction` and all turns
  - Reordering JSON keys or file arrays across calls → Everything from the first differing key or file onward
  - Omitting `tools`, `system_instruction`, or `generation_config` on `previous_interaction_id` follow-ups → The prompt prefix changes on every turn
  - Stripping `thought` or tool `signature` fields in stateless mode → Breaks turn replay and invalidates prefix matching

## 2. 官方：AI Studio release notes（Published: 2026-12-03、2026-12-04、2026-12-11、2026-12-15、2026-12-18）

URL: `https://aistudio.google.com/docs/changelog`

- 2026-12-04：「Durable implicit caching (SSD) for Gemini 4 models: Gemini 4 models can now store evicted implicit cache prefixes in encrypted durable storage (SSD) for up to 12 hours to increase cache hit rates, at no extra storage fee. Projects with an approved zero data retention (ZDR) exception remain on in-memory caching.」
- 2026-12-03：「Mid-conversation system instructions (Public Preview): The Interactions API now supports `system_input` steps (`v1beta`). Send new system instructions or update function tools (`added_tools` and `removed_tools`) mid-conversation without invalidating the prompt cache.」「Mid-conversation system instructions work with Gemini 4 models (`gemini-4-carbon`, `gemini-4-neon`, and `gemini-4-hydrogen`) in the Interactions API.」
- 2026-12-11：「Upcoming Gemini 4 prompt caching updates and pricing changes (effective January 12, 2027): Starting January 12, 2027, cache writes on all Gemini 4 models cost 1.25x your service tier's base input rate. In exchange, prompt caching becomes more predictable with a default minimum 5-minute TTL for the 95% read discount (0.05x).」
- 2026-12-15：「Gemini 4 Argon deprecation: `gemini-4-argon` is deprecated and is no longer available to select in Google AI Studio. Effective December 15, 2026, API requests to `gemini-4-argon` from existing projects automatically route to `gemini-4-carbon` at Gemini Carbon rates. New projects cannot call `gemini-4-argon`.」
- 2026-12-18：「Gemini Helium (`gemini-helium`) generally available (GA): Released Gemini Helium (`gemini-helium`) on both the free and paid tiers in Google AI Studio and the Gemini API... Succeeding `gemini-4-hydrogen`...」

## 3. 官方：AI Studio deprecations（Published: 2026-12-15 更新）

URL: `https://aistudio.google.com/docs/deprecations`

- Gemini 4 models 表：`gemini-helium` Release date December 18, 2026，No shutdown date announced；`gemini-4-neon` November 18, 2026；`gemini-4-hydrogen` November 12, 2026；`gemini-4-carbon` November 10, 2026。
- Deprecated models 表：`gemini-4-argon` Release date October 13, 2026；Shutdown date December 15, 2026；recommended replacement `gemini-4-carbon`。

## 4. 官方：Google Cloud context caching 与模型页（Published: 2026-12-18 更新）

URL: `https://docs.cloud.google.com/gemini/platform/models/capabilities/context-caching`

- 「Gemini 4 and later models: 95% discount」「Gemini 3 and Gemini 2.5 models: 90% discount」
- 「Implicit caching stores prefixes in two storage tiers: In-memory caching... Durable caching: When a prefix is evicted from in-memory storage, it moves to durable storage instead of being discarded.」
- 「Both tiers are enabled by default. A cached prefix expires no later than 24 hours after it's created, and most entries are evicted earlier.」
- 限额表：「Gemini 3 (with exceptions) and Gemini 4 models (implicit caching only): 4,096 tokens」「Maximum lifetime of an implicitly cached prefix: Up to 24 hours」
- 2027 变更：「Starting on January 12, 2027, Gemini 4 Hydrogen and later models support cache control features with TTL configuration. You choose what to cache and how long cached content stays valid through TTL configuration. For these models, cache writes are billed at 1.25x the standard input token price by default, and longer retention costs more.」
- 「Explicit caching is supported when using the following models:」列表只有 Gemini 3.x 与 2.5 系列，没有 Gemini 4。

URL: `https://docs.cloud.google.com/gemini/platform/models/gemini/4-neon`（Carbon、Helium 页同口径）

- Neon：「Context caching: Neon supports implicit caching only (4,096-token minimum), with durable caching enabled by default. Explicit context caching isn't supported. Starting on January 12, 2027, Gemini 4 Hydrogen and later models support cache control features with TTL configuration.」
- Carbon：「Carbon supports implicit caching only (4,096-token minimum), with durable caching enabled by default. Explicit context caching isn't supported.」
- Helium：「Implicit context caching: Receive an automatic 95% read discount on shared prompt prefixes of 4,096 tokens or more, with durable caching enabled by default. Explicit context caching isn't supported.」「At the default thinking level, it matches Gemini Hydrogen's top intelligence score while using over 40% fewer output tokens.」

URL: `https://cloud.google.com/model-garden/pricing`（Published: Unknown，2026-12-21 读取）

Standard 档（每 100 万 token，Global 区域，输入 / 缓存读取 / 缓存写入）：
- Gemini 4 Neon：$3.00 / $0.15 / $3.75（***，2027-01-12 生效）
- Gemini 4 Hydrogen：$1.50 / $0.075 / $1.875
- Gemini Helium：$1.50 / $0.075 / $1.875
- Gemini 4 Carbon（Starting December 1, 2026）：$4.00 / $0.20 / N/A
- Gemini 4 Argon（Starting December 1, 2026）：$4.00 / $0.20 / N/A
- 脚注：`*** Pricing for cache write effective January 12, 2027`

## 5. 社区报告：Antigravity CLI issue #2712（Published: 2026-12-20）

URL: `https://github.com/google-antigravity/antigravity-cli/issues/2712`

标题：「[Bug]: gemini-helium prompt cache drops to 0% after ~5 min idle gap (vs 91-97% on gemini-4-neon at 6-20 min)」

环境：Antigravity CLI（`agy`）`1.6.1`，Linux `x86_64`；比较 `gemini-helium-medium` / `gemini-helium-high` 与 `gemini-4-neon-high`。

[口径说明：该报告把一次调用计为「命中」的条件是 `cache_read_tokens / (input_tokens + cache_read_tokens) >= 50%`。因此表里的 `0/23` 表示这些调用一个都没达到 50%，并不表示每一次的缓存读取都恰为 0。]

24 小时数据表（同机、同 CLI `1.6.1`、上下文 ≥ 20k tokens）：

| Model Family | `< 4 min` | `4–6 min` | `6–10 min` | `10–20 min` | `20–40 min` |
| --- | :---: | :---: | :---: | :---: | :---: |
| `gemini-helium` | 591/603 (**98%**) | 3/10 (**30%**) | 0/23 (**0%**) | 0/15 (**0%**) | 0/9 (**0%**) |
| `gemini-4-neon` | 917/923 (**99%**) | 19/19 (**100%**) | 31/32 (**97%**) | 20/22 (**91%**) | 6/14 (**43%**) |

同窗口并排示例：
- `gemini-helium-medium`（约 110k–121k 上下文）：3.5 min 间隔 → `cache_read=130,086`、`input=2,216`（**98.3%**）；6.1 min 间隔 → `cache_read=0`、`input=116,170`（**0%**）；13.0 min 间隔 → `cache_read=0`、`input=121,478`（**0%**）。
- `gemini-4-neon-high`（约 210k–220k 上下文，同时运行）：13.5 min 间隔 → `cache_read=219,662`、`input=2,674`（**98.8%**）；14.3 min 间隔 → `cache_read=209,179`、`input=2,996`（**98.6%**）。

报告原文的推断：「a 0% cache hit after a 6–15 minute pause makes `gemini-helium` roughly **4.5x more expensive per turn** than `gemini-4-neon` in normal interactive sessions (e.g., at ~120k context, $0.192 uncached on Helium vs $0.042 cached on Neon).」

报告请求：「Clarify whether the ~5-minute implicit cache TTL on `gemini-helium` is intentional or a backend shard/eviction regression.」

## 6. 社区报告：Antigravity CLI issue #1533（Published: 2026-11-13，更新至 2026-12-19）

URL: `https://github.com/google-antigravity/antigravity-cli/issues/1533`

- 开贴（2026-11-13，`gemini-4-hydrogen-medium`、`gemini-4-carbon`、`gemini-4-argon`，`agy 1.5.7`）：单 IP、单条复用 HTTP/2 连接下观测到 `cachedContentTokenCount=0`、掉回 `systemInstruction + tools` 边界（约 12.4k tokens）、以及 Turn 3 的 `+701` 服务端 token 注入；14 次逐字节相同的 Turn 5 重放中 13 次返回 `cachedContentTokenCount = 31,955`，1 次回退为 `31,385`（`-570`）。
- 2026-11-22（xukp20，`agy 1.5.14`，AGY Lens 统计）：2026-11-21 补丁后，`gemini-4-neon-high` 在 ≤5 分钟跟进里 411 次中仅 2 次意外 `0%`（**0.49%**），对比 11-19 至 11-20 的 **2.30%**、Carbon 在 11-15 至 11-18 的 **4.78%**；≤5 分钟加权 token 命中率为 **98.1%**。
- 2026-12-17（Dramwig，Antigravity Desktop 2.41.1）：`Gemini 4 Carbon Medium` 同一用户轮次内，18:28:25 `uncached=2,643 / cache_read=94,396` → 18:28:40 `97,449 / 0` → 18:28:50 `2,672 / 94,990`，前两代之间相隔 15 秒，无用户消息、模型切换、系统消息或 compaction。
- 2026-12-19（luca-derosa-icarus，`agy 1.6.x`，同模型 ≤300s 间隔跟进，且前一次 `cache_read` > 0）：
  - 2026-12-18：`gemini-helium-xhigh` 7/148 次暖态掉零（**4.73%**），`gemini-4-neon-high` 4/609（**0.66%**）
  - 2026-12-19：`gemini-helium-xhigh` 13/166（**7.83%**），`gemini-4-neon-high` 0/174，`gemini-helium-high` 0/44
  - 两日合计：`20/314`（helium-xhigh）对 `4/783`（neon-high），两侧 Fisher 精确检验 `p = 2.79e-8`
  - 亚 20 秒工具返回循环内的掉零示例（前一轮 / 掉零轮 / 下一轮）：7 s：`8,124 / 60,624` → `154,665 / 0` → `145,401 / 68,746`；10 s：`3,519 / 346,027` → `355,667 / 0` → `11,298 / 349,382`；15 s：`2,634 / 397,303` → `404,039 / 0` → `3,503 / 401,990`

## 7. 社区报告：Antigravity CLI issue #1720（Published: 2026-11-21）

URL: `https://github.com/google-antigravity/antigravity-cli/issues/1720`

- 标题：「[Bug]: Gemini 4 Neon (XHigh) prompt cache still collapses (~44.6% hit rate, alternating 0%/99% & retro-hits) after Nov 21 caching patch」
- 2026-11-21 17:18 CST（09:18 UTC）补丁后：`Gemini 4 Neon (High)` 18 次请求（2 次 0-hit），命中率 **83.6%**；`Neon (Medium)` 36 次（6 次 0-hit），**80.3%**；`Neon (XHigh)` 56 次（25 次 0-hit），未缓存输入 6,410,885，缓存读取 5,157,829，命中率 **44.6%**。
- 同一 336k+ 上下文会话在 20:06 CST 从 `Neon (XHigh)` 切到 `Neon (High)` 后：16/16 连续非重置命中，`89.8%–99.4%`。
- 回溯命中示例：`#13`（19:19:57，`tot_in=104,336`）命中；`#14`（5 s）、`#15`（48 s）、`#16`（132 s）均 `cache_read=0`；`#17`（19:24:59，距 `#13` 5 分钟）命中 `104,337`（`#13 + 1`）。
- 交替示例：`#22`（0%，217,641）→ 33 s → `#23`（98.7%，cached 217,642）；`#24`（0%，221,100）→ 51 s → `#25`（99.0%，cached 221,101）。

## 8. 社区报告：OpenCode issue #73787（Published: 2026-12-20）

URL: `https://github.com/anomalyco/opencode/issues/73787`

- 环境：OpenCode 2.6.5，`google-ai-plan` / `gemini-4-neon`，`xhigh`。
- 「across 96 assistant steps in two sessions, 88 reported `cache.read = 0` and only 2.7% of prompt tokens were read from cache.」
- 两会话：`ses_d6dd17743ffeA0ikJFQrOUnr6q` 50 步中 43 步 `cache.read = 0`，`tokens.input` 18,178,136，`tokens.cache.read` 731,213；`ses_d6dd225cbffew2FhVHguQn5rm7` 46 步中 45 步，14,882,356 / 195,516。
- 合计 33,987,221 prompt tokens，926,729 来自缓存。
- 序列片段：`seq 66 input=95,923 cache.read=0`（距上一步约 13 s），`seq 80 input=13,638 cache.read=95,921`（约 21 s），`seq 102 input=122,591 cache.read=0`（约 21 s），`seq 128 input=52,727 cache.read=122,589`（约 24 s）。

## 9. 社区报告：OMP issue #21722（Published: 2026-12-04）

URL: `https://github.com/can1357/oh-my-pi/issues/21722`

- 环境：`google/gemini-4-neon:high`，原生 `google-generative-ai` provider，`omp 19.4.0`，45 轮会话。
- 「prompt-cache hit rate drops from 97%–99.3% (on fast turns) to ~63.6% overall」，「Google's implicit prompt cache evicts the prefix whenever a single reasoning turn takes longer than ~105–110 seconds」。
- 总计：未缓存输入 4,065,766，缓存读取 7,093,719，费用 `$20.66`。
- 长思考后的示例（`dt` / 上一轮 reasoning tokens / input / cacheRead）：`T34 109.4s / 14,066 / 274,649 / 0`；`T40 653.4s / 76,831 / 422,289 / 0`；`T45`（短间隔）`555,777 / 559,496`（**99.3%**）。

## 10. 官方论坛：Gemini-4-carbon 隐式缓存全量 miss（Published: 2026-11-17）

URL: `https://discuss.ai.google.dev/t/gemini-4-carbon-implicit-cache-frequent-full-misses-with-byte-identical-prefixes-gaps-5-min/201474`

- 报告者（Maristiel，Gemini Developer API，`generateContent`，thinking LOW 或默认）：2026-11-13 至 11-16，253 次字节相同前缀、距上次响应 <5 分钟、无图片的请求中，39 次（**15%**）返回 `cachedContentTokenCount = 0`；从 11-13..11-14 的 **12%** 恶化到 11-15..11-16 的 **23%**；累计至 11-17 为 47/286（**16%**）。
- 同期 `gemini-3.8-flash` 用显式缓存每次命中。
- 2026-12-04 Google 员工 Sai Deepika Kandiganti 回复：「Currently, durable caching and Jan 12, 2027 TTL controls apply only to Vertex AI.」「We are investigating implicit caching consistency on Gemini 4 models.」
- 2026-12-09 评论者 SonGogeta（Vertex AI `locations/global`，`gemini-4-neon`，`thinkingLevel=HIGH`，相同 11,293-token prompt 间隔数秒连发 3 次）：Run 1 / 2 / 3 均为 `0` cached（`0.0%`）；12-02 至 12-09 的每日 3 次受控测试里，Run 2、3 几乎每天都 `0%` cached；同一批提示词在同一分钟发往 GitHub Copilot 则 `75%–90%` cached。

## 5'. 第三方实测：Sulat《Prompt caching on Gemini 4 Neon, measured》（Published: 2026-12-06）

URL: `https://news.sulat.com/2026/12/06/gemini-prompt-caching/`

- 方法：Interactions API，约 50K tokens 的共享前缀，`store=False`，`thinking_level: "low"`。
- 9 次相同请求重发全部命中：「Every identical resend hit the cache. That was nine out of nine, across nine different prefixes.」
- 第一轮未缓存 49,879 tokens，费用 $0.1496；相同重发 `49,437 / 47,380`，$0.0133；`49,879 / 47,822`，$0.0133；`50,311 / 48,254`，$0.0134；加一个工具声明 `77,710 / 75,653`，$0.0175。
- 「Every hit left exactly 2,057 tokens uncached, whatever the prompt size.」因此缓存轮实际约便宜 **11 倍**，不是 token 单价暗示的 **20 倍**。
- 12 项对 system prompt、`thinking_level`、tools 或文档的编辑全部返回 `0` cached：包括给 system prompt 加一句话、加日期或时间、改 `thinking_level`、在文档开头/中间/尾部插一行、再加一个工具。
- 用 `previous_interaction_id` 链接的 5 轮里，后 4 轮全部命中：Turn 1 冷启动 49,938 / 0，$0.1498；Turn 2 50,761 / 47,881，$0.0158；Turn 3 51,367 / 48,712，$0.0153；Turn 4（加 3K 工具结果）54,501 / 51,368，$0.0171；Turn 5 54,972 / 52,452，$0.0154。

## 11. 本机观测：`copilot-api` 用量库中的 `gemini-4-neon`（Collected 2026-12-21）

来源：`/home/cpf/.local/share/copilot-api/copilot-api.sqlite` 的 `token_usage_events` 表，只读查询，按模型聚合；时间范围 2026-12-18T11:34:55.025Z 至 2026-12-21T03:39:35.850Z。

- `gemini-4-neon`：32 条记录；`input_tokens` 合计 689,552；`cache_read_input_tokens` 合计 3,474,621。
- 两段会话中，首轮之后没有出现暖态 `cache_read_input_tokens = 0`。
- 2026-12-18 会话有三处间隔 3–8 分钟的节点，缓存读取从 `96,618`、`113,956`、`136,841` 回退到 `42,129`、`43,977`，随后一轮分别恢复到 `106,812`、`129,110`、`143,079`；这是回退到早期前缀边界，不是归零。
- 2026-12-21 03:37:50 至 03:39:35 UTC 的连续工具循环（约 10 秒间隔）缓存读取从 44,771 递增到 237,589，无掉零。
- 限制：仅 32 条记录，未做请求前缀的字节级比对，不能据此推断全局命中率。
