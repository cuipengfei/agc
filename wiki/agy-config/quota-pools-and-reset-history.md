# Antigravity 配额池机制与全员重置历史

> Sources: Google Antigravity Docs (Plans & CLI `/usage`); Varun Mohan (`@_mohansolo`, 2026-12-24, 2026-12-28); AgentGid Reset Tracker (2026-12-29); AIHOT Reset Tracker (2026-12-29)
> Raw: [2026-12-29-antigravity-quota-pools-and-reset-history.md](../../raw/agy-config/2026-12-29-antigravity-quota-pools-and-reset-history.md)
> Updated: 2026-12-29

## 配额池与刷新规则

Google Antigravity 将模型配额拆分为两个独立配额池，同一池内的模型共享 5 小时限额与周限额：

- **Gemini 模型池**：原生 Gemini 模型共享一个 5 小时 + 周限额池。
- **Claude / GPT 模型池**：第三方 Claude 与 GPT 模型共用另一个独立池，与 Gemini 池互不影响。

在 Google AI Pro 与 Ultra 档位下，配额每 5 小时刷新一次，直到触达周限额；触达周限额后仅能等待周刷新恢复，符合条件的付费用户也可在 Settings → Usage → Model Credits 中开启 AI credit overages。本机 2026-12-29 `agy usage` 实测同时观测到 Claude / GPT 池周限额 `0%` 与 5 小时窗口 `disabled`，`disabled` 的具体触发条件待查。Free 与 Google AI Plus 档位按周限额刷新，不支持 AI credit overages。在 Antigravity CLI 中执行 `/usage`（别名 `/quota`）可查看各模型池的剩余百分比与刷新时间。

## 全员重置机制与规律

Antigravity 团队（主要由负责人 Varun Mohan `@_mohansolo` 宣布，2026-06-11 一条由 `@_anshulr` 宣布）会不定期面向用户执行临时全员配额重置，官方不公布固定重置日历（AgentGid 与 AIHOT 均显示 `Next reset: Not announced`）。

1. **不改周刷新时间的新机制（2026-12-24 起）**：2026-12-24 22:51 UTC 圣诞夜重置时，团队宣布改动重置系统，全员重置不再推迟用户原有的周刷新时间点；2026-12-28 21:11 UTC 年底重置沿用了同一机制。
2. **覆盖范围几乎固定为 Gemini 池**：2026-05-21 至 2026-12-28 共 21 次公开重置中，仅 **2026-11-17**（Antigravity 一周年）明确覆盖全部模型（`all models`），其余绝大多数仅重置 Gemini（及部分时期的 Argon）配额池。
3. **历史频率**：2026-05-21 至 2026-12-24 共落地 20 次重置，形成 19 段间隔，平均间隔 **11.5 days**，最长间隔 **44.0 days**（加上 2026-12-28 公告共 21 次）。
4. **常见触发场景**：新模型上线/升级/退场整合（如 Gemini 3.5 Flash、Gemini 3.6 Flash、Carbon/Hydrogen 分级升级、Gemini 3.8 Flash 与 Argon 退场、缓存优化提效 22%）、故障修复与高负载补偿（输出死循环修复、Windows/IDE 连接修复、3.8 Flash 压垮 TPU）、节假日与周年庆（一周年、感恩节、圣诞夜、年底收官）、产品里程碑与档位调整（5 million weekly active users、Antigravity 2.0 配额仪表盘、付费档位周限额三倍调整、密集发版后的周末开发冲刺）。

### 推断与边界

- **为何全员重置通常不覆盖 Claude / GPT 池（推断）**：原帖未解释原因；结合双池结构推测，自家 Gemini 算力成本可内部消化，而第三方 Claude / GPT 涉及外部结算，因此后续临时全员重置大概率仍以 Gemini 池为主。
- **年底前是否还会再重置（推断）**：Varun Mohan 在 2026-12-28 21:11 UTC 原帖中称此次为 `one final push with Neon and Helium for the end of the year`，据此推断 2026 年底剩余时间大概率不再加餐，但原帖并未作硬性承诺。

## 2026-05-21 至 2026-12-28 全部 21 次公开重置明细

| 日期 (UTC) | 距上次间隔 (天) | 覆盖范围 | 事由与节点 |
| --- | --- | --- | --- |
| 2026-12-28 21:11 | — | all Antigravity users; Gemini quota | Announced, not landed yet（截至采集时 AgentGid 标为已宣布、尚无落地确认）；年底冲刺（Neon 与 Helium），不改周刷新时间 |
| 2026-12-24 22:51 | 19.0 | plans not named; Gemini quota | 圣诞夜节日重置，并上线不改周刷新时间的新机制 |
| 2026-12-05 22:05 | 4.7 | everyone; Gemini quota | Antigravity 达到 5 million weekly active users |
| 2026-12-01 06:19 | 5.0 | all users; Gemini quota | Gemini 3.8 Flash 与 Argon 退场以整合算力 |
| 2026-11-26 07:19 | 2.5 | all Antigravity users; Gemini quota | Thanksgiving 节日重置 |
| 2026-11-23 20:16 | 2.5 | everyone; Gemini quota | 全档位模型升级（付费 Pro 上 Carbon、全员上 Hydrogen） |
| 2026-11-21 09:18 | 3.4 | everyone; Gemini quota | 缓存优化使同配额可完成工作量提升 22% |
| 2026-11-17 23:38 | 4.0 | everyone; all models quota | Antigravity 上线一周年纪念 |
| 2026-11-13 23:13 | 7.0 | everyone; Gemini quota | 纪念一周密集发版 |
| 2026-11-06 23:57 | 21.1 | everyone; Gemini and Argon quota | 当周大量更新后方便用户周末开发 |
| 2026-10-16 22:18 | 30.7 | everyone; Argon and Gemini quota | 当周新模型热度高，临时重置 |
| 2026-09-16 05:03 | 12.5 | everyone | 故障修复后全员补偿 |
| 2026-09-03 17:42 | 44.0 | plans not named; Gemini quota | Gemini 3.8 Flash 高负载压垮 TPU 后补偿 |
| 2026-07-21 18:34 | 32.0 | everyone; weekly | 配合 Gemini 3.6 Flash 上线 Antigravity |
| 2026-06-19 19:31 | 8.0 | everyone; Gemini quota weekly | 修复 Gemini 3.5 Flash 高频输出死循环并发布新导出版本 |
| 2026-06-11 19:47 | 8.8 | everyone; Gemini quota weekly | Antigravity 2.0 设置页上线新版配额用量仪表盘（`@_anshulr` 公布） |
| 2026-06-02 23:59 | 8.9 | all users; Gemini quota | 配合新版 Gemini 3.5 Flash 推送让用户立即试用 |
| 2026-05-25 02:47 | 2.3 | all plans | 紧随 Gemini 3.5 Flash (Low) 发布贴后 4 分钟重置 |
| 2026-05-22 19:44 | 0.7 | everyone; Gemini quota weekly | 响应 IDE 反馈，修复 Windows 打开与 IDE 连接问题并补恢复说明 |
| 2026-05-22 02:55 | 0.9 | all paid plans; Gemini quota | 全付费档位周限额次日再次翻三倍并重置 |
| 2026-05-21 05:25 | — | everyone; Gemini quota weekly | 首次记录：全付费档位 Gemini 限额翻三倍并全员重置 |
