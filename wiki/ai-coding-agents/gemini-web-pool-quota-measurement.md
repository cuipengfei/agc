# Gemini 网页池额度：官方口径、社区估算与本机实测修正

> Sources: Google AI Studio 与 Gemini 应用额度文档；Mag1cFall/AIStudio2API Issue #367、#387；Reddit r/GeminiAI 与 r/google_antigravity 用户样本，2026-11 至 2026-12 检索；本机 `gemini.db` 与 OMP 历史记录，2026-12-09；Google AI plans 文档、论坛 #199806/#210752 与本机 2048 /api/usage 核对，2026-12-14
> Raw: [Gemini 网页池实测用量与额度修正](../../raw/ai-coding-agents/2026-12-09-gemini-web-pool-measured-usage.md); [AIStudio2API 本机用量统计、Playground 额度面板核查、Gemini 4 四型号权限与 OMP Argon 配置（2026-12-14）](../../raw/ai-coding-agents/2026-12-14-aistudio2api-usage-quota-and-argon-omp-config.md)
> Updated: 2026-12-14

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

## 边界

单账号、约一周、单一使用形态；0 次 429 只说明这 8 天未触顶；30 天折算可能跨过周上限，Pro 档的实际月上限仍未知。输出长度、思考档、附件与对话长度未做受控对照；跨账号与跨时段的可比性未验证。

## See Also

- [Google Gemini API CLI 与 AI Pro 四池 Neon 渠道](google-gemini-api-cli-and-neon-channels.md) — 四个额度池与官方口径
- [AIStudio2API 的账户状态与 Windows 远程续签](aistudio2api-account-state-and-pairing.md) — AI Studio 网页池的验证闸门与续签
- [Gemini 网页池反代项目对照与工具调用机制](gemini-web-reverse-proxy-ecosystem.md) — 两个网页池的代理与工具调用差异
