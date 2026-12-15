# Gemini 网页池额度：官方口径、社区估算与本机实测修正

> Sources: Google AI Studio 与 Gemini 应用额度文档；Mag1cFall/AIStudio2API Issue #367、#387；Reddit r/GeminiAI 与 r/google_antigravity 用户样本，2026-11 至 2026-12 检索；本机 `gemini.db` 与 OMP 历史记录，2026-12-09；Google AI plans 文档、论坛 #199806/#210752 与本机 2048 /api/usage 核对，2026-12-14；2026-12-15 核查 Google AI plans、AI Studio 排查文档、论坛 #185935/#180857/#202963/#210752、AIStudio2API quota.go 与提交 287693fc、本机会话与 systemd 日志；本机 gemini-web2api-go 本地 429、/admin/api/usage 与 requests 表核对，2026-12-15
> Raw: [Gemini 网页池实测用量与额度修正](../../raw/ai-coding-agents/2026-12-09-gemini-web-pool-measured-usage.md); [AIStudio2API 本机用量统计、Playground 额度面板核查、Gemini 4 四型号权限与 OMP Argon 配置（2026-12-14）](../../raw/ai-coding-agents/2026-12-14-aistudio2api-usage-quota-and-argon-omp-config.md); [AI Studio 每日额度耗尽后的请求判定与 AIStudio2API 本地代理行为（2026-12-15）](../../raw/ai-coding-agents/2026-12-15-aistudio-daily-quota-429-smaller-request-research.md); [Gemini Web2API 本地 IP Slot 限流与 RPH 80 依据（2026-12-15）](../../raw/ai-coding-agents/2026-12-15-gemini-web2api-rph-local-slot-429.md)
> Updated: 2026-12-15

## Overview

Google 对 AI Pro 的两个网页池都不公布固定请求数或 token 上限。2026-11 至 2026-12 的社区样本把额度描述得很紧，本机 2026-12-09 的单账号实测 8 天约 405 次、约 5,000 万输入 tokens、0 次 429；单看 Neon 一周约 260 次。按这 8 天的日均强度折算 30 天，估算值比社区月估高出一截。这个差距主要来自输出长度、思考档与对话长度的差异，社区的高消耗样本不能直接当作单次平均消耗。

## 官方计量

- AI Studio Playground 按每个模型分别计算日额度，太平洋时间午夜重置；2026-09-29 起改为按模型计算；订阅池没有余额面板。
- Gemini 应用按算力计量，免费版的 4 倍，每 5 小时刷新，叠加每周总上限；2026-05-17 起取消固定条数。
- 官方不公布 Pro 档的固定请求数或 token 上限；面板只给剩余百分比与重置时间。
- 2026-12-14 复核 `https://aistudio.google.com/docs/google-ai-plans` 与论坛主题 `#199806/9`、`#210752`、`#203148`：AI Studio 的 `/usage` 与 `/rate-limit` 仅统计 API key 请求，Playground 网页池甚至在 `$99.99/mo` 的 Ultra 档也无用量进度条；经本机 `127.0.0.1:2048` 转发的 Playground 已用请求与 token 只能通过 `GET /api/usage?from=<RFC3339>&to=<RFC3339>`（或 Web 控制台 Usage 页）统计。

## 社区估算

AI Studio 侧，2026-12 的削量样本把单号主力模型压到约 20 次/天，单模型月估 600–1,500 次；多模型轮换可到 2,000–5,000+ 次/月。Gemini 应用侧，长上下文 Neon High 约 4–8 条打满 5 小时窗，普通短对话约 15–25 条/5 小时窗，月估 180–650 次；多用 Hydrogen 可到 600–2,000 次。

## 本机实测

2026-12-09 20:00–23:19，同一 5 小时窗口内，单 Pro 账号：

- `gemini-4-neon` 75 次（74 次成功），输入 821 万 tokens，单次最高 18 万 tokens，输出 3.59 万 tokens。
- `gemini-4-hydrogen` 21 次（19 次成功），输入 146 万 tokens。
- `gemini-4-carbon` 11 次（9 次成功），输入 26 万 tokens。
- 合计 107 次（102 次成功），近 1,000 万输入 tokens，0 次 429。

2026-12-02 至 2026-12-09，单账号：

- `gemini-4-neon` 约 260 次，输入约 3,100 万 tokens。
- `gemini-4-hydrogen` 约 82 次；`gemini-4-carbon` 约 63 次。
- 合计约 405 次，输入约 5,000 万 tokens；`gemini-web2api.service` 日志 0 次上游额度耗尽。

## 修正

按这 8 天未触顶的日均强度折算 30 天，单 Pro 账号 Gemini 网页版约为 1,500–2,000+ 次请求；单看 `gemini-4-neon` 约为 1,000+ 次/30 天；输入 tokens 约为 2 亿/30 天以上。这是假设同强度持续的估算，不是月度实测下界。旧判断 Gemini 网页版 Neon 每月 180–650 次、AI Studio 是 Gemini 网页版的 3–4 倍，两条都作废：这 8 天的日均强度已经高于旧月估上限所隐含的日均强度。

本机样本的输出很克制：74 次 `gemini-4-neon` 平均输出约 485 tokens，没有拉满高思考，也没有混跑 Deep Research 或生图/视频。社区抱怨帖多来自长输出、高思考、长对话场景，单次扣减远高于本机样本。这个差异是推断，尚未做受控对照。

## 429 之后小请求能否通过（2026-12-15 查证）

官方规则是 AI Studio Playground 日额度按模型分别计算，在太平洋时间午夜重置；官方不公布固定额度数字，也没有承诺额度耗尽后较小请求仍可通过。

公开记录相互冲突：有用户称长对话触限后短请求或新对话仍可使用，也有短问候被拒或新账号即被拦截的报告。论坛 #210752 的 token 基准使用 ~930k-937k token 的提示词，Free 档原始用量为 4.87M 和 6.64M tokens，并报告工作日下降 ~25-30%；这些样本不能确定单请求的放行规则。

本机 20:50:09–20:50:13 的 209,282 字符请求触限；21:19:52–21:20:08（140,987 字符）、21:20:08–21:20:13（140,987 字符）与 21:22:22–21:22:35（141,254 字符）三次请求通过；21:22:35–21:22:40 的 194,183 字节请求再次触限。AIStudio2API 提交说明写明：套餐限额冷却中的账户被拒后记下请求大小，同样大或更大的请求在 5 到 60 分钟内跳过该账户。这是本地代理行为，Google 内部的判定条件仍未知。

## 本地反代限流与 Google 额度是两套限制（2026-12-15）

gemini-web-local 走本机 gemini-web2api-go（127.0.0.1:8083）。它的 429 direct IP slot full: rph limit reached 来自按 IP slot 的本地限流器，默认 per_ip_rph=80、per_ip_rpm=30、per_ip_concurrent=5，与 Google 网页端 26% / 每周 3% 的订阅池额度不是同一套计数。2026-12-15 实测直连 slot 当前 rph=80/80；最近 60 分钟 requests 表中 gemini-4-hydrogen 成功 52 条、gemini-4-neon 成功 28 条，合计正好 80，另有 27 条被本地 429 拦截。默认 80 是作者按单 IP 突发 80-180 次触发 /sorry 取的区间下沿，不是 Google 的每小时额度；细节与处置见 [Gemini Web2API 本地 IP Slot 限流与 RPH 80 依据](../gateway-maintenance/gemini-web2api-rate-limit-and-ip-slots.md)。

## 边界

单账号、约一周、单一使用形态；0 次 429 只说明这 8 天未触顶；30 天折算可能跨过周上限，Pro 档的实际月上限仍未知。输出长度、思考档、附件与对话长度未做受控对照；跨账号与跨时段的可比性未验证。2026-12-15 证据边界：官方未写明额度耗尽后单请求如何放行；论坛记录相互冲突；本机 3 次成功与 194,183 字节被拒属于单账号单次观察，AIStudio2API 按大小跳过是本地代理行为。

## See Also

- [Gemini Web2API 本地 IP Slot 限流与 RPH 80 依据](../gateway-maintenance/gemini-web2api-rate-limit-and-ip-slots.md) — 本地 429 的 slot 模型、默认值与排查入口
- [Google Gemini API CLI 与 AI Pro 四池 Neon 渠道](google-gemini-api-cli-and-neon-channels.md) — 四个额度池与官方口径
- [AIStudio2API 的账户状态与 Windows 远程续签](aistudio2api-account-state-and-pairing.md) — AI Studio 网页池的验证闸门与续签
- [Gemini 网页池反代项目对照与工具调用机制](gemini-web-reverse-proxy-ecosystem.md) — 两个网页池的代理与工具调用差异
