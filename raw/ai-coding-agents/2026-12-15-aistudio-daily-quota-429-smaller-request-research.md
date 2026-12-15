# AI Studio 每日额度耗尽后的请求判定与 AIStudio2API 本地代理行为（2026-12-15）

> Source: Google AI plans 官方文档（https://aistudio.google.com/docs/google-ai-plans，2026-12-15 读取）；Google AI Studio 排查文档（https://aistudio.google.com/docs/troubleshoot-ai-studio，2026-12-15 读取）；Google AI Developers Forum 主题 #185935（https://discuss.ai.google.dev/t/daily-usage-limits-for-models-in-ai-studio/185935，公告 2026-09-29）；主题 #180857（https://discuss.ai.google.dev/t/ai-pro-subscription/180857/222、/225）；主题 #202963（https://discuss.ai.google.dev/t/daily-quota-limit-appears-before-first-build-request-on-new-free-tier-account/202963/3）；主题 #210752（https://discuss.ai.google.dev/t/benchmark-diy-meter-measured-ai-studio-daily-token-limits-free-vs-ultra-and-why-ai-studio-needs-the-gemini-apps-usage-limits-ui/210752，2026-12-07）；Mag1cFall/AIStudio2API `internal/aistudio/quota.go`（https://github.com/Mag1cFall/AIStudio2API/blob/9de92b17e7358e9507c2945495e8b524e67c5780/internal/aistudio/quota.go）与提交 `287693fc91dccfde0dac11bc0461f007602aee3e`（https://github.com/Mag1cFall/AIStudio2API/commit/287693fc91dccfde0dac11bc0461f007602aee3e）；本机会话 `01a279a3-4d32-760c-a9eb-5d72b4cc396f`、`01a279db-ad1a-7143-8a9f-f0a594786282`、systemd `aistudio2api.service` 日志与 `/home/cpf/code-inside/aistudio2api/auth/<ACCOUNT>/runtime-state.json`
> Collected: 2026-12-15
> Published: Unknown

## 1. 官方文档口径

Google AI plans（2026-12-15 读取）原文：

> Google AI Pro and Ultra subscriptions unlock paid models and higher daily rate limits across the Playground and Build interfaces, including the Code Assistant in Build mode. Daily allowances reset each day rather than using rolling windows.

同一文档的模型权限原文：

> Gemini 4 Hydrogen is available on all plans, including Free. Gemini 4 Neon is available on AI Pro and AI Ultra.

AI Studio 排查文档（2026-12-15 读取）把相关症状合并列出：

> If requests fail with `429` quota errors, a model is unavailable, or you hit a daily limit in AI Studio:

官方文档只说明按模型开放额度、每日重置，没有承诺额度耗尽后较短请求可以通过。

## 2. 论坛证据

### 主题 #185935 公告（Mustansir Lokhandwala，2026-09-29）

> To keep AI Studio fast and available for everyone, we're adding daily usage limits for each model in the AI Studio playground, starting today. Limits are much higher for Google AI Pro and Ultra subscribers.

> Limits are per model, so you can switch to another Gemini model and keep working.

### 同帖长对话与新对话记录（@Gladiator7G，2026-09-29）

> Today I encountered an issue where Gemini 3.1 Pro, in long chats with extensive context (over 300,000 tokens), generated only 5 messages for me before starting to return a quota-exceeded error. And this error occurs in all long chats with extensive context. In short chats, Gemini 3.1 Pro generates responses normally.

> Volume of the conversation in which the issue occurred: approximately 830,000 tokens ... Account subscription status: Google AI Pro ... Model: Gemini 3.1 Pro ... Issue: I was only able to get 5 responses from the model, 2 of which resulted in an “Internal Error.” After that, the model hit the limit in all long chats with extensive context, but continues to work in short and new chats

### 同帖第 67 楼反例（@tokichi，2026-11-12）

> On the morning of November 12, I was able to send one message using version 3.1 Pro. After that, however, the “limited” message appeared even when I sent a short greeting in a new chat.

### 主题 #202963 第 3 楼反例

> I continue to receive the “You’ve reached your daily quota limit” message across multiple Gemini models, even after waiting and trying a new chat. The Send button remains disabled.

### 主题 #180857 第 222 楼与第 225 楼

第 222 楼：

> In a brand-new chat, uploading this .md file immediately triggers the “daily token limit reached” error on the very first prompt. However, uploading a 470k-token PDF file into a fresh chat processes and generates responses co…

第 225 楼：

> Both models report that they’ve reached the token usage limit, but if you upload a PDF to the new chat with a token count comparable to the number of tokens in the chat, they continue to …

### 主题 #210752 实测（@nsmxx2，2026-12-07）

标题：`[Benchmark + DIY Meter] Measured AI Studio Daily Token Limits (Free vs. Ultra) and why AI Studio needs the Gemini app's Usage Limits UI`。

> All runs used fresh 1-turn chats with the same ~930k-937k token codebase paste, Thinking Level set to Medium, and Grounding with Google Search on, sent one at a time until the `"daily limit of tokens for this model"` lockout popped up.

表格原文要点：

| Plan | When (EST) | Model | Chats | Raw Total | 5x Weighted |
| :--- | :--- | :--- | :---: | ---: | ---: |
| Free | Sun Dec 6 (PM) | `4-hydrogen` | 7 (8 turns) | **6.64M** | **7.17M** |
| Free | Mon Dec 7 (AM) | `4-hydrogen` | 5 | **4.87M** | **5.74M** |
| Free | Mon Dec 7 (AM) | `3.8-flash` | 4 | **4.01M** | **5.07M** |
| Ultra ($99.99) | Mon Dec 7 (11a-2:45p) | `3.8-flash` | 26 (+2 crashes) | **25.80M** | **31.68M** |

帖子要点原文：

> Per-model caps are completely separate: Right after maxing out `gemini-4-hydrogen` (4.87M) on a Free account, switching to `gemini-3.8-flash` on the same account still gave a full 4 chats (3.90M+)

> Weekday peak load seems to drop the cap ~25-30%: `gemini-4-hydrogen` on Free went from 6.64M raw (7.17M weighted) on Sunday afternoon down to 4.87M raw (5.74M weighted) on Monday morning.

> Safety blocks still count toward your daily cap: One `3.8 Flash` prompt hit a Safety block (no visible output, 936,775 input tokens saved in Drive) and still counted as 1 of the 4 chats before lockout.

## 3. AIStudio2API 源码与提交

`internal/aistudio/quota.go` 注释原文：

> 判断冷却原因是上游按每个请求判定是否放行的套餐限额或每日限额，用尽后较短的请求仍可能完成

提交 `287693fc91dccfde0dac11bc0461f007602aee3e` 说明原文：

> fix: 改回就绪保留模型冷却并减少全部账户限额后的重试
>
> - 账户状态改回就绪时只解除受限与账户整体的冷却，各模型的额度冷却保留到恢复时间
> - 套餐限额冷却中的账户被拒后记下请求大小，同样大或更大的请求在 5 到 60 分钟内跳过该账户，全部跳过时立即返回 429
> - 套餐限额再次被拒时恢复时间相差不到一分钟沿用原值，冷却日志只在恢复时间变化时输出

这些内容说明本地代理在套餐限额冷却期内会按请求大小决定是否跳过账户，属于本地代理行为，不是 Google 官方规则。

## 4. 本机实测记录（2026-12-15）

本地相关文件：

- 会话：`/home/cpf/.omp/agent/sessions/-code-inside-agc/2026-12-15T12-17-54-994Z_01a279a3-4d32-760c-a9eb-5d72b4cc396f.jsonl`
- 会话：`/home/cpf/.omp/agent/sessions/-code-inside-agc/2026-12-15T13-19-29-562Z_01a279db-ad1a-7143-8a9f-f0a594786282.jsonl`
- 代理日志：`journalctl --user -u aistudio2api.service`（2026-12-15 19:00 起）
- 运行状态：`/home/cpf/code-inside/aistudio2api/auth/<ACCOUNT>/runtime-state.json`

时间线（本地时间，UTC+8）：

- 20:47:25：`gemini-4-neon` 请求完成，输入 `199,774` 字符，input tokens `242,417`。
- 20:50:09–20:50:13：输入 `209,282` 字符的请求返回 HTTP 429，提示 `resets in 19 hours, 9 minutes`；代理日志记录冷却 `until=2026-12-16T15:59:13+08:00`。
- 20:50:23–20:50:40：会话切至 `gemini-4-hydrogen`，请求用 `232,015` 字符，返回 HTTP 200。
- 21:19:52–21:20:08：新会话首次 `gemini-4-neon` 请求，输入 `140,987` 字符，`43,948` input tokens，HTTP 200。
- 21:20:08–21:20:13：`gemini-4-neon` 请求输入 `140,987` 字符，`45,082` input tokens，HTTP 200。
- 21:22:22–21:22:35：`gemini-4-neon` 请求输入 `141,254` 字符，`45,262` input tokens，返回 HTTP 200，3 个工具调用。
- 21:22:35–21:22:40：加入工具结果后请求体大小 `194,183` 字节，返回 HTTP 429，提示 `resets in 18 hours, 37 minutes`；代理日志记录冷却 `until=2026-12-16T15:59:40+08:00`。
- 21:22:55：切至 `gemini-4-hydrogen`，输入 `143,487` 字符，`51,893` input tokens；21:23:32 请求返回 HTTP 200。
- `runtime-state.json` 当前记录：`gemini-4-neon` 的 `rejected_size` 为 `194183`，`rejected_level` 为 `1`，`rejected_until` 为 `2026-12-15T13:27:40.906114236Z`（即本地时间 21:27:40），`until` 为 `2026-12-16T07:59:40.905917909Z`（即本地时间 15:59:40）。

现象汇总：同一账号、同一重置窗口内，较小请求连续成功 3 次，请求体涨到 `194,183` 字节后再次收到 429。Google 服务端按什么条件放行小请求，没有公开说明；两种解释都符合现有记录：按剩余额度与单次请求成本判定，或服务端计数在不同节点间短暂不同步。
