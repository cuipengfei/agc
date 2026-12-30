# Gemini 4 隐式缓存：官方规则与四模型实测现状

> Sources: Google AI Studio 文档, 2026-12-21; Google Cloud Documentation, 2026-12-18; Google Antigravity issue #1533, 2026-12-19; #1720, 2026-11-21; #2712, 2026-12-20; OMP issue #21722, 2026-12-04; OpenCode issue #73787, 2026-12-20; Google AI Developers Forum #201474, 2026-11-17; #203273, 2026-11-20; #203761, 2026-11-22; #203824, 2026-11-22; Sulat AI & Tech News, 2026-12-06; 本机 copilot-api 用量库, 2026-12-21; Google AI Studio 通知邮件（0.1x TPM）, 2026-12-22 采集; Google AI Studio rate-limits.md / gemini-4-neon.md, 2026-12-22; 本机 :4142 近 7 天 Neon xhigh 活跃掉缓存统计与 Google 论坛 #207624 12 月中旬跟进, 2026-12-27; 本机 :4142 Neon 对 Astra 掉缓存分桶核查（2026-12-24 至 2026-12-30）, 2026-12-31
> Raw: [Gemini 4 隐式缓存：官方规则、社区实测与本机观测摘录](../../raw/prompt-caching/2026-12-21-gemini-4-implicit-cache-status-and-rules.md); [Gemini 4 Neon 付费档隐式缓存 0.1x TPM 通知邮件与官方文档口径对照](../../raw/prompt-caching/2026-12-22-gemini-4-neon-0-1x-tpm-cache-limit.md); [本机 Copilot 渠道 Neon xhigh 活跃掉缓存统计与论坛跟进](../../raw/prompt-caching/2026-12-27-copilot-neon-xhigh-active-cache-drops-and-forum-update.md); [本机 :4142 Neon 对 Astra 掉缓存分桶核查与 Gemini 4 论坛跨客户端实证摘录](../../raw/prompt-caching/2026-12-31-4142-neon-vs-astra-cache-drops-and-forum-cases.md)
> Updated: 2026-12-31

## Overview

Gemini 4 全系（Neon、Hydrogen、Carbon、Helium）都只支持隐式前缀缓存，不支持显式 `cachedContents`。官方的最小门槛是 4,096 tokens，命中部分按 95% 折扣计费，并默认开启 SSD 持久缓存（有 ZDR 特批的项目仍只用内存缓存），但官方同时明确这是 opportunistic、best-effort，不承诺留存窗口。2026 年 11 月下旬的补丁曾让短间隔命中明显改善，可 2026 年 12 月中旬的多个独立日志仍在四款模型上记录到暖态掉零、掉回 `systemInstruction + tools` 边界，以及「中间几轮 0 命中、几分钟后却精准命中更早一轮前缀」的回溯命中现象。2027 年 1 月 12 日起，Google 会改为对缓存写入收 1.25x 输入价，并给出默认最低 5 分钟 TTL，这是协议层面的一次大改。

## 官方机制：只有隐式缓存

- AI Studio 文档的模型表把 `gemini-4-neon`、`gemini-4-carbon`、`gemini-helium`、`gemini-4-hydrogen` 都列为 4,096 tokens 最低输入、95% 折扣、无存储费；原文写明「All Gemini 4 models support implicit caching only.」
- 显式缓存的受支持模型列表里只有 Gemini 3.x 与 2.5 系列，没有 Gemini 4。
- 隐式缓存分两层：内存缓存与持久化缓存。前缀被内存挤出后会转入加密 SSD，而不是直接丢弃；SSD 命中同样享受 95% 折扣。Gemini API 文档写 SSD 持久化最长 12 小时，隐式前缀在内存里的最长寿命为 24 小时；Google Cloud 文档写缓存前缀最迟在创建后 24 小时过期，大多数条目更早被淘汰。
- `gemini-4-argon` 已于 2026 年 12 月 15 日弃用：旧项目对它的 API 请求自动路由到 `gemini-4-carbon`，新项目无法调用。

## 公开的计费与序列化规则

**2,050 token 尾窗。** Gemini 4 每个请求都会按标准输入价重算末尾 2,050 tokens；只有当新一轮至少新增 2,050 tokens 时，上一轮完整请求才会被缓存。官方示例里，短追问只新增 400 tokens 时，Turn 2 只有 7,950 tokens 命中，末尾 2,050 tokens 加 400 新 tokens 按标准价计费；agent 工具轮新增 3,200 tokens 时，上一轮的 10,000 tokens 全部命中。

**四段顺序。** 每个请求按固定顺序序列化：`thinking_level` 等模型配置与内置工具 → `tools`（非延迟工具按数组顺序，MCP 工具追加在自定义函数之后）→ `system_instruction` → 对话历史与用户输入。越靠前的部分一变，后面全部失效。

**六类常见 cache breaker。** 中途改 `thinking_level`（官方说会让 100% 的前缀失效）；增删或重排非延迟 `tools`；在 `system_instruction` 里放时间戳、UUID 或会话 ID；跨请求重排 JSON key 或文件数组；在 `previous_interaction_id` 追问时漏传 `tools`、`system_instruction` 或 `generation_config`；无状态模式下剥掉 `thought` 或工具 `signature`。

**可绕过前缀变化的接口。** 2026 年 12 月 3 日起，Interactions API 支持 `system_input` 以及 `added_tools` / `removed_tools`，可以在会话中途增改指令和工具而不打穿既有缓存（Public Preview，适用 Carbon、Neon、Hydrogen）。

**2027 年 1 月 12 日变更。** 缓存写入从免费改为按服务档位基准输入价的 1.25x 计费，换取默认最低 5 分钟 TTL 的 95% 读折扣（0.05x）；该变更适用于 Gemini API 的各服务档位，但 Batch API 暂不适用：Batch 任务继续使用免费的隐式缓存，官方称后续再跟进；可按请求传 `cache_control: {"mode": "off"}` 关闭写入。官方口径存在一处不一致：AI Studio 文档写「所有 Gemini 4 模型」，Google Cloud 文档写「Gemini 4 Hydrogen 及更新模型」，而 Model Garden 价格表里 Carbon 与 Argon 的 Cache write 一栏标为 `N/A`。

## 四款模型与多通道实测状态

| 模型 | 官方缓存规格 | 2026 年 11 月下旬至 12 月的实测状态 |
|---|---|---|
| Gemini 4 Neon（`gemini-4-neon`） | 仅隐式 + SSD 持久缓存；4,096 门槛；95% 折扣 | 分化最大。Antigravity 上 High / Medium 在 11 月 21 日补丁后短间隔较稳：≤5 分钟跟进 411 次里仅 2 次意外 0%（0.49%），加权命中 98.1%；#1720 里 High 档 83.6%，从 XHigh 切回 High 后 16/16 连续命中（89.8%–99.4%）。但 XHigh 档仍反复出现 0% ↔ 99% 交替与回溯命中（#1720 的 XHigh 命中率 44.6%；#73787 在 12 月 20 日的两段 OpenCode 会话里 96 步有 88 步归零，仅 2.7% prompt tokens 来自缓存）。原生 Gemini API 上，单轮深度思考超过约 105–110 秒后常见前缀过期（#21722 整体约 63.6%，快速轮为 97%–99.3%）。 |
| Gemini 4 Carbon（`gemini-4-carbon`） | 仅隐式 + SSD 持久缓存；4,096 门槛；95% 折扣 | 短间隔全量归零仍在发生。Developer API 上 253 次字节相同、间隔 <5 分钟的请求有 39 次（15%）返回 `cachedContentTokenCount = 0`，累计 47/286（16%），从 11-13 至 11-14 的 12% 恶化到 11-15 至 11-16 的 23%。Antigravity Desktop 2.41.1 在 2026 年 12 月 16 日仍记录同一轮内 15 秒间隔的 94,396 → 0 → 94,990 瞬掉再恢复。 |
| Gemini 4 Hydrogen（`gemini-4-hydrogen`） | 仅隐式 + SSD 持久缓存；4,096 门槛；95% 折扣 | 活跃循环内通常较高，但会掉回约 12.4k 的 `systemInstruction + tools` 边界，或在 5–10 分钟闲置后过期。 |
| Gemini Helium（`gemini-helium`，2026-12-18 发布） | 仅隐式 + SSD 持久缓存；4,096 门槛；95% 折扣 | 发布三天内已有一手报告：#2712 的同机 24 小时对照显示，Helium 在 <4 分钟间隔命中 591/603（98%），4–6 分钟降到 3/10（30%），6 分钟以后 0/23、0/15、0/9；同时并行的 Neon 在 6–20 分钟仍为 97%、91%。#1533 里 2026 年 12 月 19 日 `gemini-helium-xhigh` 13/166（7.83%）暖态掉零，`gemini-4-neon-high` 0/174，`gemini-helium-high` 0/44。 |

关于 Helium 的 5 分钟说法需要收窄：#2712 把 `cache_read_tokens / (input_tokens + cache_read_tokens) >= 50%` 计为一次命中，表里的 0/23 表示这些调用没有一个达到 50%，不是每一次的缓存读取都恰为 0；报告者自己也在问这是有意的约 5 分钟 TTL 还是后端分片/淘汰回归。样本来自单机、单个 CLI `1.6.1`，不能当成固定 TTL 或普遍规律。

## 真掉缓存、预期行为与客户端踩坑

```mermaid
flowchart TD
    A[看到缓存命中骤降或未缓存输入飙高] --> B{是固定多计约 2,050 tokens<br/>还是大面积/归零?}
    B -->|固定多计约 2,050 tokens| C[Gemini 4 既定计费规则<br/>每轮重算末尾 2,050 token 尾窗]
    B -->|掉到 0 或掉回系统提示词边界| D{前缀字节是否 100% 一致?}
    D -->|否| E[客户端/协议踩坑<br/>改 thinking_level、工具顺序变化、<br/>system 里带时间戳、丢 thought signature]
    D -->|是| F{同一会话下一轮是否立刻恢复<br/>或命中更早一轮?}
    F -->|是| G[可能是多副本/分片路由漂移<br/>推断，待核查]
    F -->|否| H[可能是缓存淘汰或保留期到期<br/>推断，待核查]
```

**后端问题（与提示词无关）。** 多个独立日志抓到「连续几轮 0 命中，隔几分钟后精准命中 5–10 分钟前某一轮 `total + 1` tokens」的回溯命中，以及 7–15 秒工具循环内 99% → 0% → 99% 的来回跳（#1533、#1720）。XHigh 档位与 250k–500k 大上下文时段最严重。通道差异也很明显：2026 年 12 月 9 日同一套 11,293-token 提示词，Vertex AI `global` 连发 3 次全部 0% 命中，同一分钟发往 GitHub Copilot 则命中 75%–90%。

**预期行为（不是 bug，但吃掉折扣）。** 2,050 尾窗让缓存轮实际约便宜 11 倍，而不是 token 单价暗示的 20 倍（Sulat 在约 50K tokens 的实测里，每次命中都恰好留下 2,057 tokens 未缓存）。四段顺序里的任何一处变动都会让后面全部失效：Sulat 试的 12 项编辑全部返回 0 命中，包括给 system prompt 加一句话、加日期、改 `thinking_level`、在文档开头/中间/尾部插一行、再加一个工具。

**客户端踩坑。** 常见来源是每轮变化的 system prompt 字段、MCP 工具重启后注册顺序变化、无状态模式下没有原样追加带 `thought` / `signature` 的模型步骤。

## 归因（推断）

证据支持的排序是：Google 侧多副本 KV cache 路由 / 分片亲和 > 隐式缓存的容量淘汰与不透明保留期 > 接入路径的转发与配置 > 客户端本地链路。主要依据是回溯命中与前缀零改动的 0% ↔ 99% 交替；但 Google 没有确认这一点，官方口径仍是 best-effort。2026 年 12 月 4 日 Google 员工在论坛的回复只说到「We are investigating implicit caching consistency on Gemini 4 models.」

## 本机观测

本机 `copilot-api` 用量库里 `gemini-4-neon` 共 32 条记录（2026-12-18 至 2026-12-21），输入合计 689,552 tokens，缓存读取合计 3,474,621 tokens。首轮之后没有暖态归零；12 月 18 日是三处回退到早期前缀边界（42,129、43,977），随后一轮恢复；12 月 21 日的连续工具循环从 44,771 递增到 237,589，无掉零。样本很小，且未做请求前缀的字节级比对，只作为本机 Copilot 路径的观察。

**2026-12-27 扩样统计（`2026-12-20T16:00:00Z` 至 `2026-12-27T04:11:20Z`）**：本机 `:4142` 共记录 `gemini-4-neon` `275` 次请求（`6` 个会话，核对 OMP 会话日志全部运行在 `xhigh` 档位，总花费 `$26.5929`，未命中输入花费 `$13.8660`）。其中 `15` 次发生在 ≤5 分钟内的活跃期掉缓存（`5.45%`，烧 `$4.4254`）、`8` 次发生在 >5 分钟间隔后的过期重灌（`2.91%`，烧 `$3.1534`），仅这 `23` 次跌落（占请求 `8.36%`）合计消耗 `$7.5788`，占 Neon 全部未命中输入费 `54.7%`、7 天总账 `28.5%`；同期 `gpt-6.1-sol`（`1,685` 次）≤5 分钟活跃跌落仅 `2.02%`、>5 分钟过期仅 `0.30%`。同一 `xhigh` 长会话内多次观察到隔 `12.0s`–`80.2s` 突然回退至 `43,805` 或早期前缀（如 `337,540 → 165,863`、`305,778 → 184,205`），并在 `+10.4s`–`+20.4s` 后的下一轮立刻满血恢复；与同期 Google 论坛 `#207624` 的最新进展一致——虽然 Google 员工在 `2026-12-07` 确认 `2026-12-04` 已为 `gemini-4-neon` 开启加密 SSD 持久层，但付费开发者在 `2026-12-15` 报告 `2026-12-14` 仍出现连续零命中，Google 员工于 `2026-12-17` 继续收集响应 ID 与时间戳排查。账单三层拆解另见 [本机 `:4142` 账单实证拆解](../copilot-gateway/neon-vs-sol-usage-cost-decomposition.md)。

**2026-12-31 扩样分桶与跨客户端案例补充（`2026-12-24` 至 `2026-12-30` 对照窗口）**：将本机 `:4142` `gemini-4-neon` 与 `gpt-6.3-astra` 按同会话相邻请求比对（定义「大面积掉缓存」为总输入增幅 `0 <= Δ < 10K` tokens 而缓存读骤降 `≥ 50K` tokens），Neon 发生率为 `5.4%` 并贡献了 `52%` 的未缓存输入，Astra 仅 `0.24%`（贡献 `3.1%`）；剔除这类事件后，两者均次未缓存输入比从 `2.91×` 收窄至 `1.52×`（单因素解释约 `76%` 的新输入差距）。Neon 掉缓存事件按形态拆分为：约 `22%` 完全归零（如间隔 `27` 秒 `524K → 525K` 缓存读 `521K → 0`）、约 `62%` 停留在 `39K–45K` tokens 固定前缀区间（如间隔 `15` 秒 `262K → 264K` 缓存读 `256K → 42K`）、约 `16%` 落到其他中间位置；其中 `92%` 前后处于同一上游账号，约 `28%` 发生在间隔不到 `60` 秒的连续工具循环内，存在下一轮的样本有 `95%` 在紧接着的下一轮立即恢复近完整命中。同期补充三则 Google 论坛独立实证：Antigravity 8 会话在 `4`–`31` 秒短间隔反复 0% 归零与约 `30.6%` 暖态部分掉落（`#203273`）；同机同进程切换账号后 0 命中立即恢复的账号级服务端路由状态变化（`#203761`）；11-21 补丁后 Neon High 在 `50K–500K` 上下文 0 命中率随长度从 `10%` 升至 `65%`，并出现 `29` 次连续 5 轮 0 命中后再精准命中约 5 分钟前 `384K` 前缀的回溯命中（`#203824`）。成本价差收敛拆解另见 [GPT-6.3 Astra 与 Gemini 4 Neon 实付价差收敛](../copilot-gateway/astra-vs-neon-usage-cost-decomposition.md)。

## Neon 付费档 0.1x TPM 限流变更（2026-12-22）

Google AI Studio 通知邮件（主题 `Fewer 429s on Gemini 4 Neon: cached tokens now 0.1x TPM`）宣布：Gemini 4 Neon paid tiers 下，缓存命中输入 token 按 `0.1x` 计入 TPM，无需改代码，token 单价不变，标准价仍为输入 `$3.00`、缓存命中 `$0.15`、输出 `$15.00` / 1M tokens：`Effective TPM = Uncached input tokens + (0.1 × Cached input tokens)`。

结合 Gemini 4 固定按未缓存重算末尾 `2,050` tokens 的尾窗规则，实际省下的 TPM 倍率随总上下文增大而上升。邮件示例中 90% 命中时约省 5x：`10 + 0.1 × 90 = 19`，即 100/19 ≈ 5.26x。按尾窗 `2,050` tokens 估算，总输入 10K 时未缓存 2,050、命中 7,950，等效 `2,845`，约省 3.5x；总输入 50K 时等效 `6,845`，约省 7.3x；总输入 100K 时等效 `11,845`，约省 8.4x。

> **Status: Disputed**
> 邮件正文称 `0.1x` 已在 Gemini API 自动生效，但 2026-12-22 直读官方 https://aistudio.google.com/docs/rate-limits.md（第 70–71 行）仍写明 `standard tokens per minute (TPM) limits count cached input tokens at a 1:1 ratio toward total input tokens.`，文档尚未同步。

- 只放宽 TPM，不改 RPM、滚动 10 分钟 spend-based rate limit（Tier 1 `$10`、Tier 2 `$200`、Tier 3 `$200`，缓存命中已按折扣价计入）或月度账单上限（Tier 1 `$250`）。
- 适用于 Gemini Developer API paid tier，含绑定付费账单后用 AI Pro 每月 `$10` credits 抵扣的 paid API key；仅放宽每分钟并发上限，不增加可用金额。不适用于 AI Studio 网页每日池、Gemini 应用池或 `agy`（Antigravity 容量队列）。
- 若发生前文所述的隐式缓存掉零，该轮仍按 100% 未缓存输入扣 TPM，调高并发时需留余量。

## 实用建议

- 同一会话内不要切 `thinking_level`；不要把时间戳、UUID、会话 ID 放进 `system_instruction`；保持 MCP 工具列表顺序稳定。
- 需要中途改指令时，优先用 `system_input` 与 `added_tools` / `removed_tools`，而不是重写 system prompt。
- 避开无必要的 XHigh 档位；大上下文下如果准备停顿超过几分钟，Helium 可能比 Neon High 更容易冷掉。
- 2027 年 1 月 12 日后，单轮直调且不打算复用上下文的脚本可以加 `cache_control: {"mode": "off"}`，避免白付 1.25x 缓存写价。

## 证据边界

官方机制与规则来自 Google 文档；社区数字来自各 issue 作者的本地 SQLite / transcript 统计，存在「踩坑者更愿意发帖」的选择偏倚；Helium 数据来自单机对照且发布仅三天；本机 `2026-12-27` 样本为 275 条 xhigh 档位，`2026-12-31` 对照窗口虽已分桶并核验上游账号一致性，但停留在 `39K–45K` tokens 固定区间的样本仍未做逐段前缀 hash 比对，尚未彻底排除客户端改写历史消息的叠加影响；2027 年 1 月 12 日的新机制尚未实际运行，GitHub Copilot 是否同步采用待公布。未验证项：Google 的真实淘汰算法与单池容量、各档位是否独立容量池、Carbon 是否纳入 2027 年缓存写计费。

## See Also

- [Gemini 4 Argon 上下文缓存：隐式缓存的掉点现象与社区反馈](gemini-4-argon-copilot-cache-drop.md)
- [Gemini 3.8 Flash 经 Copilot 的缓存归零与恢复](gemini-38-flash-copilot-cache-drop.md)
- [Prompt Cache：前缀匹配与 cache key 的真实分工](cache-key-and-prefix-matching.md)
- [copilot_cache_control 的选点规则与 Gemini 适用性](copilot-cache-control-breakpoint-placement.md)
- [本机 `:4142` 账单实证拆解：Gemini 4 Neon 与 GPT-6.1 Sol 的 3.2241× 单请求成本差](../copilot-gateway/neon-vs-sol-usage-cost-decomposition.md)
- [本机 `:4142` 账单实证拆解：GPT-6.3 Astra 与 Gemini 4 Neon 实付价差收敛](../copilot-gateway/astra-vs-neon-usage-cost-decomposition.md)
