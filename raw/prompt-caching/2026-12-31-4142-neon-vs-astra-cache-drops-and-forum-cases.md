# 本机 `:4142` Neon 对 Astra 掉缓存分桶核查与 Gemini 4 论坛跨客户端实证摘录

> Source: 本机 `copilot-api` 用量库与 `request_traces`（`2026-12-24` 至 `2026-12-30` 对照窗口脱敏统计）；GitHub Docs《Model hosting》（https://docs.github.com/en/copilot/reference/ai-models/model-hosting）；Google AI Studio Caching 文档（https://aistudio.google.com/docs/caching）；Google Cloud Context Caching 文档（https://docs.cloud.google.com/gemini/platform/models/capabilities/context-caching）；Google AI Developers Forum `#203273`（https://discuss.ai.google.dev/t/gemini-4-neon-frequent-0-cache-hits-mid-session-4s-30s-gaps-and-partial-cache-drops/203273）、`#203761`（https://discuss.ai.google.dev/t/antigravity-implicit-prompt-cache-stops-hitting-for-one-google-ai-ultra-account-account-scoped-onset-2026-11-22-0935-utc/203761）、`#203824`（https://discuss.ai.google.dev/t/gemini-4-neon-high-cache-misses-on-unchanged-prefix-still-burn-quota-after-nov-21-fix-data-from-nov-22/203824）
> Collected: 2026-12-31
> Published: 2026-12-31

## 1. 本机对照窗口内的同会话大面积掉缓存统计（2026-12-24 至 2026-12-30，2026-12-31 核查）

按同一会话的时间顺序配对相邻请求，定义「大面积掉缓存」事件为：总输入增幅 `0 <= Δ < 10K` tokens，同时缓存读取量相比上一轮骤降 `≥ 50K` tokens。

| 指标 | Gemini 4 Neon | GPT-6.3 Astra |
| --- | ---: | ---: |
| 大面积掉缓存占全部请求比例 | 5.4% | 0.24% |
| 占该模型全部未缓存输入的比例 | 52% | 3.1% |
| 排除此类事件后的均次未缓存输入比（Neon / Astra） | 1.52×（原为 2.91×） | — |

上述 5.4% 的异常请求解释了两模型均次未缓存输入差距的约四分之三（约 76%）。

对 Neon 全部大面积掉缓存事件的进一步分桶与归因排查：

- **掉落形态分桶**：约 22% 完全归零（cache read = 0），约 62% 停留在 39K–45K tokens 固定前缀区间，约 16% 落到其他中间前缀位置。
- **上游账号一致性**：超过 90%（92%）发生前后位于同一上游账号，账号切换只涉及不足 5% 的样本（其余缺少 trace 账号记录）。
- **轮间间隔**：约 28% 发生在间隔不到 60 秒的连续工具循环内。代表性样本包括：间隔 27 秒、总输入仅增加约 1.6K tokens（524K → 525K）时缓存读取从 521K 骤降到 0；间隔 15 秒、总输入增加约 2K tokens（262K → 264K）时缓存读取从 256K 骤降到 42K。
- **下一轮恢复率**：存在后续请求的样本中，95% 在紧接着的下一轮即恢复至接近完整上下文的缓存命中。
- **观测边界**：本地数据库不保存逐轮原始请求体，因此停留在 39K–45K tokens 固定区间的样本尚未经逐段前缀 hash 验证，无法仅凭用量表彻底排除客户端在系统提示词与工具定义之后改写历史消息的可能性。

## 2. 官方托管与缓存口径确认

- GitHub Docs `model-hosting` 确认 GitHub Copilot 的 Gemini 模型（含 Gemini 4 Neon、Carbon、Hydrogen、Helium）托管在 Google Cloud Platform，并使用 Google Durable Caching（加密存储、最长保留 24 小时，不用于模型训练）。
- Google AI Studio `caching` 文档原文：`Implicit caching is opportunistic and offers no guaranteed retention window or cost savings.` 与 `The server evicts entries based on capacity and request routing, so priming or periodic keep-alive requests do not guarantee that a prefix stays cached.`
- Google Cloud `context-caching` 文档原文：`A cached prefix expires no later than 24 hours after it's created, and most entries are evicted earlier.`
- Google 已公布 `2027-01-12` 起 Gemini 4 缓存写入按基准输入 1.25× 计费，换取默认最低 5 分钟 TTL 的 95% 缓存读折扣（GitHub Copilot 是否同步采用该计价与保障待 GitHub 公布）。

## 3. 本仓尚未收录的论坛跨客户端实测案例摘录

（注：`#207624` 严格 append-only JSON 对比确认 0 命中与 12-14 复现、以及 `#202481` 400K–500K 上下文 64.5% 未命中已收录于既有 `raw/prompt-caching/2026-12-27-copilot-neon-xhigh-active-cache-drops-and-forum-update.md`，此处仅补录未收录的三则独立帖子。）

- **Google AI Developers Forum `#203273`（2026-11-20）**：Antigravity 客户端 8 个 Gemini 4 Neon 会话汇总（Medium / High / XHigh 档位）在活跃工具循环中出现多起短间隔 0% 归零，包括间隔 4 秒（357K → 358K → 0）、17 秒（358K → 382K → 0）、31 秒（320K → 321K → 0）、16 秒（321K → 324K → 0）与 20 秒（167K → 167K → 0）；同期约 30.6% 的连续暖态调用出现超过 2,000 tokens 的部分缓存掉落。
- **Google AI Developers Forum `#203761`（2026-11-22）**：在同机、同 `language_server` 进程与相同未改动对话下，某一账号突然对 `gemini-4-neon` 与 `gemini-4-carbon` 持续返回 0 缓存命中（`gemini-4-hydrogen` 基本不受影响）；在不重启进程的情况下切换至另一账号后立即恢复正常连续命中，指向服务端按账号生效的路由或缓存后端分配状态变化。
- **Google AI Developers Forum `#203824`（2026-11-22）**：11-21 缓存补丁之后，Antigravity 桌面端 Gemini 4 Neon（High）在 50K–500K 上下文下随长度升高出现显著 0 命中比例（50–100K 约 10%，100–250K 约 29%，250–300K 约 43%，300–500K 约 65%）；且在两段会话中观察到 29 次回溯命中（retro-hit），例如连续 5 轮 0 命中后，下一轮重新精准命中约 5 分钟前的完整 384K 上下文前缀，排除了客户端持续改写前缀的解释。
