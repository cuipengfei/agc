# Antigravity 配额池机制与全员重置历史（2026-05 至 2026-12）

- **Sources**:
  - Google Antigravity Docs — Plans, Quotas, and AI Credits: https://antigravity.google/docs/plans/
  - Google Antigravity CLI Docs — Model Quotas (`/usage`): https://antigravity.google/docs/cli/commands/usage/
  - Varun Mohan (`@_mohansolo`) X Post (2026-12-28 21:11 UTC): https://x.com/_mohansolo/status/2137657618319728735 (mirror: https://teapawt.org/_mohansolo/status/2137657618319728735)
  - Varun Mohan (`@_mohansolo`) X Post (2026-12-24 22:51 UTC): https://x.com/_mohansolo/status/2136233307503525904
  - AgentGid — Did Antigravity Reset Today? Gemini Quota Reset Tracker: https://agentgid.com/limits/resets/antigravity/
  - AIHOT — Antigravity Quota Reset Tracker: https://aihot.news/en/antigravity-reset
- **Published**: 2026-12-28 (latest entry; tracker spans 2026-05-21 to 2026-12-28)
- **Collected**: 2026-12-29

---

## 1. 配额池与刷新规则摘录

From Google Antigravity Docs (https://antigravity.google/docs/plans/ & https://antigravity.google/docs/cli/commands/usage/), cross-checked with DidReset (https://didreset.com/guides/antigravity-quota-reset-time) and Quotum (https://quotum.app/guides/antigravity-usage-limits):

- Models in a group share a weekly limit and a five-hour limit: one group is the Gemini models, the other is Claude and GPT models.
- On Google AI Pro and Ultra, quota refreshes every 5 hours until the weekly limit is reached; past that point, only the weekly reset brings it back. (User CLI observation on 2026-12-29: `agy usage` showed `Weekly Limit Remaining 0%` and `Five Hour Limit Remaining disabled` simultaneously for Claude and GPT models; official docs do not explicitly state whether weekly 0% causes the `disabled` label.)
- On Free and Google AI Plus, quota refreshes on a weekly rate limit (Gemini Helium and Gemini Hydrogen; AI credit overages not available).
- Eligible paid users can enable AI credit overages under Settings → Usage → Model Credits.
- In the Antigravity CLI, `/usage` (alias `/quota`) displays remaining quota percentages and reset timers for each model pool.

## 2. 2026-12-24 与 2026-12-28 全员重置原帖摘录

### 2026-12-28 21:11 UTC（北京时间 2026-12-29 05:11 CST）

Varun Mohan (`@_mohansolo`):

> Resetting Gemini quota again for all Antigravity users without changing weekly refresh time! Want to give you all one final push with Neon and Helium for the end of the year! Once again, very thankful to all our users for building with us and trusting us 🙂

### 2026-12-24 22:51 UTC

Varun Mohan (`@_mohansolo`):

> Santa is in town with gifts, resetting Gemini quota on Antigravity🎅 We’ve changed the reset system so your weekly refresh time is unchanged.

## 3. AgentGid 重置历史统计与全量明细（2026-05-21 至 2026-12-28）

From https://agentgid.com/limits/resets/antigravity/ (collected 2026-12-29):

- Resets landed since May 21, 2026 (through Dec 24, 2026): **20** (about 2.8 a month), forming **19** gaps between past resets.
- Average gap between resets: **11.5 days**.
- Longest wait without a reset: **44.0 days**.
- Plus the reset announced on Dec 28, 2026 21:11 UTC: **21** total recorded resets.
- Next reset status (AgentGid & AIHOT): There is no public calendar of resets; `Next reset: Not announced`.

### Full Reset History Table (21 entries)

| Date (UTC) | Days after previous reset | What Google did | Plans and models | Source |
| --- | --- | --- | --- | --- |
| 2026-12-28 21:11 | — | Announced, not landed yet: Announced a Gemini quota reset for all Antigravity users without changing the weekly refresh time, as a final end-of-year push with Neon and Helium. | all Antigravity users; Gemini quota | https://x.com/_mohansolo/status/2137657618319728735 |
| 2026-12-24 22:51 | 19.0 | Announced a reset of Gemini quota on Antigravity, and said the weekly refresh time stays unchanged, so quotas due to reset soon still will. | plans not named; Gemini quota | https://x.com/_mohansolo/status/2136233307503525904 |
| 2026-12-05 22:05 | 4.7 | Announced a Gemini quota reset for everyone, as Antigravity hit 5 million weekly active users. | everyone; Gemini quota | https://x.com/_mohansolo/status/2129336314948681895 |
| 2026-12-01 06:19 | 5.0 | Announced a reset of Gemini quota on AGY for all users, as some models like Gemini 3.8 Flash and Argon are leaving AGY to consolidate capacity. | all users; Gemini quota | https://x.com/_mohansolo/status/2127648858826223888 |
| 2026-11-26 07:19 | 2.5 | Announced a reset of Gemini quota for all Antigravity users for Thanksgiving. | all Antigravity users; Gemini quota | https://x.com/_mohansolo/status/2125851902009311306 |
| 2026-11-23 20:16 | 2.5 | Announced a reset of Gemini quotas on Antigravity for everyone because models are being upgraded across tiers, with Carbon for paid Pro users and Hydrogen for all users. | everyone; Gemini quota | https://x.com/_mohansolo/status/2124960419429458207 |
| 2026-11-21 09:18 | 3.4 | Reset Gemini quota on Antigravity for everyone; caching improvements also increased the amount you can get done within quota by 22%. | everyone; Gemini quota | https://x.com/_mohansolo/status/2124070033534161407 |
| 2026-11-17 23:38 | 4.0 | Announced a quota reset for everyone across all models in honor of Antigravity turning 1. | everyone; all models quota | https://x.com/_mohansolo/status/2122836883877347836 |
| 2026-11-13 23:13 | 7.0 | Announced a reset of everyone's Gemini quota on Antigravity to mark a week of relentless shipping. | everyone; Gemini quota | https://x.com/_mohansolo/status/2121380918355234957 |
| 2026-11-06 23:57 | 21.1 | Announced a quota reset for everyone's Gemini and Argon usage on Antigravity so users can build over the weekend after many updates this week. | everyone; Gemini and Argon quota | https://x.com/_mohansolo/status/2118855362518675720 |
| 2026-10-16 22:18 | 30.7 | Announced a reset of Argon and Gemini model quotas for everyone on Antigravity after heavy excitement for the models this week. | everyone; Argon and Gemini quota | https://x.com/_mohansolo/status/2111220356178751860 |
| 2026-09-16 05:03 | 12.5 | Rolled out quota resets for everyone after fixing the issue. | everyone | https://x.com/_mohansolo/status/2100088051934601229 |
| 2026-09-03 17:42 | 44.0 | Announced a reset of Gemini quotas on Antigravity, citing heavy 3.8 Flash usage straining TPUs while wanting users to keep building. | plans not named; Gemini quota | https://x.com/_mohansolo/status/2095568203799806235 |
| 2026-07-21 18:34 | 32.0 | Reset everyone's weekly quotas alongside the launch of Gemini 3.6 Flash on Antigravity. | everyone; weekly | https://x.com/_mohansolo/status/2079636156589994347 |
| 2026-06-19 19:31 | 8.0 | Reset weekly Gemini quotas for everyone after fixing high rates of output text looping in Gemini 3.5 Flash with a new model export, so users can try it in Antigravity. | everyone; Gemini quota weekly | https://x.com/_mohansolo/status/2068054113104069058 |
| 2026-06-11 19:47 | 8.8 | Announced a reset of everyone's weekly Gemini quotas, rolling out, alongside a new, more detailed model quota usage dashboard in the Antigravity 2.0 settings pane. | everyone; Gemini quota weekly | https://x.com/_anshulr/status/2065159034869830019 |
| 2026-06-02 23:59 | 8.9 | Reset Gemini rate limits for all users so they could start running the newly rolled out Gemini 3.5 Flash version in Antigravity immediately. | all users; Gemini quota | https://x.com/_mohansolo/status/2061960989143441735 |
| 2026-05-25 02:47 | 2.3 | Reset quota on all plans, four minutes after a post about Gemini 3.5 Flash (Low); the rollout for everyone finished that evening. | all plans | https://x.com/_mohansolo/status/2058741714513481739 |
| 2026-05-22 19:44 | 0.7 | Announced a reset of everyone's weekly Gemini quota after Antigravity IDE feedback, with new releases clarifying IDE connection, fixing Windows opening issues and adding restore instructions. | everyone; Gemini quota weekly | https://x.com/_mohansolo/status/2057910616153882949 |
| 2026-05-22 02:55 | 0.9 | Reset Gemini quotas on all paid plans and tripled the weekly Gemini quotas again on all paid plans, after limits were tripled the previous day. | all paid plans; Gemini quota | https://x.com/_mohansolo/status/2057656550286885284 |
| 2026-05-21 05:25 | — | Announced a reset of everyone's Gemini quota for the week, along with tripling Gemini rate limits across all paid tiers in Antigravity. | everyone; Gemini quota weekly | https://x.com/_mohansolo/status/2057331857755422922 |
