# Headroom 真实账单收益的外部独立实测与社区反馈（2026-12-19 检索）

> Source: https://brandonbarker.me/writing/headroom-fewer-tokens-bigger-bill；https://codepointer.dev/p/cutting-llm-token-costs-with-rtk；https://www.reddit.com/r/OpenAI/comments/1wbmtw2/i_tested_rtk_and_headroom_the_two_moststarred/；https://github.com/headroomlabs-ai/headroom/issues/855；https://github.com/headroomlabs-ai/headroom/issues/327；https://www.reddit.com/r/PiCodingAgent/comments/1u12sed/and_now_there_is_headroom_how_many_of_these_hyped/
> Collected: 2026-12-19
> Published: 2026-07-28 (Brandon Barker); 2026-06-18 (CodePointer); 2026-09-09 (r/OpenAI); 2026-06-11 (Issue #855); 2026-04-30 (Issue #327); 2026-06-09 (r/PiCodingAgent)

以下数字与结论均为各来源作者自报；本次只逐篇打开核对原文，没有复跑原始程序。

## 1. Brandon Barker：25 个任务受控 A/B（2026-07-28）

- 测法：用 harbor 在 senior-swe-bench-v2026.06 上取 25 个任务（有意偏向 Headroom 有利的场景），走 Anthropic API key（按量计费，无订阅价），三条臂：无压缩基线、Headroom `token` 模式、Headroom `cache` 模式（几乎不改内容，用来量同配置重复跑的噪音）。
- 数字：`token` 模式总输入 token 从 215m 降到 132m，少发 **39%** prompt token；但未命中缓存的占比从 **1.7% 升到 7.4%（4.4 倍）**，未命中按全价计费、是缓存读取的 10 倍。按任务平均，`token` 模式便宜 **\$0.37**，但中位数为负，25 个任务里 **9 个更便宜、13 个更贵**（Wilcoxon p=0.656，Cohen's dz=0.13）；`cache` 模式同一配置重复跑一遍就"省" **\$0.730/任务**（17 便宜 / 8 更贵，p=0.156，dz=0.291），`token` 模式的 \$0.367 落在噪音带内。`token` 模式打断缓存 **123 次**（`cache` 模式 14 次），缓存读取/写入比从 **38:1 降到 11:1**，把 **6,062,098** 个 token 踢出缓存转全价计费，损失 **\$16.37** 缓存折扣，对应 Headroom 自报的 **\$15.41** 节省。账本按目录价给被删 token 计价、且不扣缓存失效，虚高约 **1.9 倍**；去掉提前崩溃的试次后，剩余任务比基线**多花 \$8.98**，仪表盘仍显示省了 \$15.41。解题率：token 5/25、基线 4/25、cache 4/25。
- 作者结论：多轮 agent 场景"realistically it's probably not saving money at all"，建议跳过；压缩的价值在上下文窗口不足时省内存，不是省钱。作者注明样本只有 25 个任务，应视为一个数据点。

## 2. CodePointer：614M token 真实流量回放（2026-06-18）

- 测法：从 2,182 个 Claude Code 会话里按项目分层抽 500 个，组成 **614M token** 语料（基线花费 **\$926.31**），逐轮重算 Headroom 压缩器作用在每条工具结果上的反事实；RTK 与 Caveman 为按公开规则估算。
- 数字：在单独 grep/diff 样本上，Headroom 中位压缩 **54%**；放回真实流量后，Headroom 只在 **45%** 的 payload 上触发、中位压缩 **25%**（高压缩策略只在 2,781 次触发里出现 46 次）。折算到整份会话账单：Headroom 省 **2.8%**、RTK **0.5%**、Caveman **0.4%**，三者合计 **3.7%**。样本支出大头是 `cache_create`（42%）与输出（29%），而 Headroom 砍掉的多是单价最低的 `cache_read`（全价输入的十分之一）。安全边界：Headroom 作为代理能看到完整 prompt、响应与 `Authorization` 头，其 CCR 缓存会把未压缩原文短暂写入本地 SQLite。
- 作者结论：宣传的 60%–95% 在单一最理想 payload 上可复现，不是造假；分母换成整场账单加真实流量后，账单收益落到个位数百分点。

## 3. GPT-6 Astra 60 场受控对跑（2026-09-09，r/OpenAI）

- 测法：Rust 仓库 5 个编码题，GPT-6 Astra + bash 工具，四组配置（无工具 / RTK / Headroom / 两者并用）× 各跑 3 轮 = **60 场会话**；60 场全部答对，按真实 API 含缓存费率计价。逐轮明细见 https://astra-token-burn.vercel.app
- 数字（5 题总计、3 轮均值）：无工具 **\$0.154**、RTK **\$0.139**、Headroom **\$0.158**、两者并用 **\$0.175**。Headroom 只在 JSON 输出题上 3 轮全胜：**\$0.0054 vs \$0.0066**。20 个格子中 9 个三轮内差异在 10% 以内，5 个差 2 倍以上，一个差 13 倍；模型自己选命令的波动大于工具影响。
- 作者结论：两者并用平均最贵，常规编码任务里 Headroom 没有省出钱。

## 4. Headroom Issue #855：缓存失效 A/B 实测（2026-06-11 开帖，2026-06-12 评论）

- 测法：用户 `@T-unity` 用 `headroom-ai 0.24.0`、Claude Opus 4.8、effort=xhigh，做相同提示词、相同本地文件、相同环境的受控 A/B，直接读官方 `/cost`；
- 数字（n=2）：
  - 重复 agent 任务（错误日志排查）：缓存写入 **51.8k → 170.7k（3.3 倍）**，缓存读取 342.9k → 437.4k（1.28 倍），实际费用 **\$1.08 → \$2.38（2.2 倍）**；代理自报节省 tokens 6.2%。
  - 单次、本就是压缩有利场景的任务（解析约 1,000 行 nginx 日志）：缓存写入 **22.2k → 49.9k（2.25 倍）**，费用 **\$0.60 → \$0.94（1.57 倍）**；代理自报节省 8.4%。
  - 两臂输出质量一致。
- 维护者/贡献者回应：`CacheAligner` 当时只是检测器，代理实例化 `enabled=False`，在 0.24.x/0.25.0 上是空操作；实际缓存影响来自压缩层和前缀冻结。`#856` 讨论净收益门控（预估压缩收益大于缓存失效惩罚才改写），`#857` 已合并 `net_mutation_gain`，`#903`/`#905` 仍开放。
- 作者结论：原地改写历史轮次让前缀缓存失效，多付的缓存重建费盖过压缩省下的 token。

## 5. Headroom Issue #327： Anthropic + agent harness 压缩率偏低（2026-04-30 开帖）

- `@SvenMeyer` 2026-05-03 评论：`headroom-ai 0.20.13`，全新 Claude Code + Sonnet 4.6 会话，**106 条请求**后为 4%，平均 **2.6%**；更早版本还出现过 230 条请求全部 0%。
- 维护者 2026-05-05 回复：多位用户（`@manorit2001` 等）在 Anthropic 模型 + Claude Code/opencode 上看到 1–4% 区间，旧版预期 15–35%；0.20.13 把一部分压缩移到 live-zone 边界之后，因为激进改写缓存前缀"lose more on cache-write than we save on compression"，部分工作负载净花费上升；仪表盘有 `cache_write > 2x cache_read` 警示。

## 6. r/PiCodingAgent 社区实测（2026-06-09 起）

- `u/dirtisfood`：自述用 Claude Code + Headroom 做过中等规模 SWE-bench 和 Terminal-bench 测试，实际 API 费用只省 **0–1%**；并说结构类压缩器（Search、Diff、SmartCrusher/JSON）几乎不动，基本只有 Kompress 在工作。
- `u/mastervbcoach`：50K 行代码库做数据表重构，RTK 约省 15%、Headroom 约省 **5%**；同帖稍后更新为"about 10% token cost. RTK about 6.5% and 3.5% headroom (first day tracking it). This factors in caching. the actual token savings is much larger, but a lot of that is in cached reads and writes."
- `u/santanah8`：简单配置下 Headroom 省 **10%**，并附 The Applied Substack 的长文。
- `u/Extreme-Guarantee-80`：Claude Max \$100 计划下超过 4.5M token，"its summirizing only 4 percent"。
- `u/criticasterdotcom`：只配 Claude Code，"Headroom 100% works in my experience."

## 7. 汇总对照

- 外部四份定量实测的 Headroom 实际账单收益：2.8%（真实流量回放，CodePointer）、净多花 \$0.96 且中位数更贵（25 任务 A/B，Brandon Barker）、平均略贵于不用（60 场对跑，GPT-6 Astra）、净花费 1.57–2.2 倍（Issue #855 缓存失效）。社区经验值集中在 0–10%，多数在 0–5%。
- 共同结论：在依赖前缀缓存的常规多轮编码会话里，压缩带来的直接 token 节省很容易被缓存命中率/缓存重建成本抵消或反超；大段重复 JSON、日志或恰好压回上下文价格线以内时才可能有可见收益。
