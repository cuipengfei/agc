# Gemini Helium：代际定位、性能权衡与本机 OMP 渠道状态

> Sources: Google Keyword、Google DeepMind Model Card、Google Antigravity Blog、Google AI Studio 文档（`gemini-helium`、`choosing-a-model`、`whats-new-gemini-helium`、`deprecations`）、Artificial Analysis、9to5Google（2026-12-18）; 本机 CLI 与代理目录核查及 `can1357/oh-my-pi` 上游对照（2026-12-19）; 本机 OMP `19.8.6` 四渠道复测、GitHub Copilot 定价与公告及 `aistudio-local` 配置补齐（2026-12-20）
> Raw: [Gemini Helium 发布规格、官方模型卡与 Artificial Analysis 评测摘录](../../raw/ai-coding-agents/2026-12-18-gemini-helium-release-and-benchmarks.md); [Gemini Helium 在本机 OMP 与关联渠道的可用性核查（2026-12-19）](../../raw/ai-coding-agents/2026-12-19-gemini-helium-omp-and-local-channels.md); [info-tracker 2026-12-20 运行记录、Copilot 定价与公告、Plannotator v0.29.41–v0.29.47 及本机 Gemini Helium 渠道复测](../../raw/agent-tooling/2026-12-20-info-tracker-run-copilot-and-plannotator.md)
> Updated: 2026-12-20

## Overview

`Gemini Helium`（稳定 API ID `gemini-helium`）于 `2026-12-18` 发布，属于 **Gemini 4 代**模型族中 **Hydrogen 同档位的接替者**，定价与 Hydrogen 相同（`$1.50` / `$7.50` 每百万 token），低于 Neon 与 Carbon。官方去掉了版本号中的 `4`，将其定位为高速日常编码、范围明确修改与并行子代理执行器。基准测试显示其在保持同价位的同时显著拉升了编码与知识工作分数，但 AA-Omniscience 幻觉率相比 Hydrogen 明显上升。截至 `2026-12-19`，原生 `agy` `1.6.1` 与 OMP `19.8.2` 的 `google` / `opencode-zen` / `openrouter` 渠道已可见 Helium，`antigravity-cli`（待上游发版）、本机 `8083`（`gemini-web-local`）与 `2048`（`aistudio-local`）目录尚未出现。

## 代际归属与命名变化

尽管公开品牌名不再带数字 `4`，两份一手官方技术文档仍把 Helium 归在 Gemini 4 谱系下：

- Google AI Studio `deprecations.md` 将 `gemini-helium`（Release date `December 18, 2026`）排在 `## Gemini 4 models` 表格首位，与 `gemini-4-neon`、`gemini-4-hydrogen`、`gemini-4-carbon`、`gemini-4-live` 并列。
- DeepMind Model Card 在依赖、架构与训练数据段落均写明 `Gemini Helium is adapted from Gemini 4 Hydrogen (“Gemini Hydrogen”).`（知识截止 `March 2026`）。
- 9to5Google 报道指出 Google 正在取消当前系列名称中的 `4` 代际号以简化命名；OMP 上游 `[Unreleased]` 目录在登记 `gemini-helium` 时暂保留 `gemini-4-helium` 别名。

## 档位定位与接口规格

在 Google AI Studio `choosing-a-model` 的通用推理梯度里，Helium 承接 Hydrogen 位置，位于 `gemini-3.5-flash-lite` 之上、`gemini-4-neon` 与 `gemini-4-carbon` 之下：

| 模型 | 速度定位 | 思考档位 | 单价（输入 / 输出，每百万 token） | 典型分工 |
|---|---|---|---:|---|
| `gemini-4-carbon` | Deliberate | `low`、`medium`（默认）、`high` | `$4.00` / `$20.00` | 长程异步深挖、跨仓根因排查、安全审计 |
| `gemini-4-neon` | Moderate | `low`、`medium`、`high`（默认）、`xhigh` | `$3.00` / `$15.00` | 复杂规划、架构设计、多文件重构 |
| `gemini-helium` | Fast | `minimal`、`low`、`medium`、`high`（默认）、`xhigh` | `$1.50` / `$7.50` | 日常编码、范围明确改动、并行子代理、多模态批处理 |
| `gemini-3.5-flash-lite` | Fastest | `minimal`（默认）、`low`、`medium`、`high` | `$0.30` / `$2.50` | 亚秒级低成本提取、翻译与分类 |

官方 `whats-new-gemini-helium` 与 `models/gemini-helium` 文档给出四项工程行为约束：

- **上下文与输出口径差异**：统一上下文窗口为 `1,048,576` token。AI Studio 模型页标注单次默认同步输出上限 `65,536`（可走后台模式共享 `1,048,576` 窗口），DeepMind 模型卡则写为默认同步输出最高 `128K`（后台长解码 `1M`），两份官方页面表述不一致。
- **思考档位与采样参数**：新增近零思考的 `minimal` 档用于低延迟路由；默认档为 `high`（不同于 `gemini-3.8-flash` 的 `medium`）。范围内 `temperature` 与 `top_p` 会被服务端忽略（越界返回 `400`），`top_k` 在 Interactions API 返回 `400`。
- **隐式缓存与工具声明**：不支持显式上下文缓存（`cachedContents`），改由 `4,096` token 以上的默认隐式缓存提供 `95%` 输入折扣（`$0.075` / 百万 token）。文档要求原生声明函数或结构化输出 schema，避免在无声明工具时用 system instruction 诱导裸 JSON 工具调用（可能触发 `MALFORMED_FUNCTION_CALL`）。
- **媒体默认行为**：同步视频请求省略 `processing` 时默认走 `"auto"`（短片静态、长片代理式）；PDF 省略处理选项时默认仅发 288 DPI 渲染页图（`page_image`），不再默认同时抽取并计费嵌入文本（`page_text`）。

## 性能提升与幻觉率权衡

在 Google 官方测试与 Artificial Analysis（AA）`2026-12-18` 独立评测中，Helium 对 Hydrogen 形成同价位替换，但带有一项明显的事实准确度权衡：

- **综合智能与成本效率**：AA Intelligence Index v5.1 中，Helium（`xhigh`）得 `55` 分，领先 Hydrogen（`xhigh`）`5` 分、领先 GPT-6.2 Sol（`max`）`1` 分、持平 Claude Opus 5.5（`max`，`55`），单任务成本约为 Opus 5.5 的 `32%`（`$3.80` vs `$11.99`），仍低于 Gemini 4 Neon（`xhigh`，`59` 分，单任务 `$7.52`）（注：Intelligence Index 于 2026-12-18 刚从 v5.0.2 升至 v5.1，平均分低约 3 分；同在 v5.1 口径下 GPT-6.3 Astra (max) 为 61、Gemini 4 Carbon (high) 由 60 降为 55）。默认 `high` 档得 `50` 分，追平 Hydrogen `xhigh` 且单任务成本低约 `37%`（`$2.28` vs `$3.61`）。
- **编码与长文本**：Antigravity CLI 下 SWE-sweep 达 `18.9%`（Hydrogen `13.5%`），mini-SWE 为 `9.1%`（Hydrogen `5.3%`）；GraphWalks（256k–1M）从 `58.5%` 升至 `86.8%`；AA-Briefcase 达 `1753` Elo（Presentation `1884` 居榜首）。Google 内部测试报告重复读文件降 `54%`、开发者回退或取消降 `40%`。
- **AA-Omniscience 幻觉率上升**：Hydrogen 原以 `8%` 幻觉率见长；Helium（`xhigh`）准确率虽由 `50%` 升至 `56%`，但幻觉率翻倍至 `18%`（仍低于 Claude Opus 5.5 的 `50%` 与 GPT-6.2 Sol 的 `55%`），且随思考档位下调进一步走高——`low` 档为 `30%`，`minimal` 档达 `59%`。因此低思考档适合提取、格式转换或受限工具路由，不宜直接依赖无验证的事实回忆。

Google 官方文档与 Antigravity 博客均推荐与 Neon/Carbon 分工：由 `gemini-4-neon` 或 `gemini-4-carbon` 担任规划与复杂根因定位，再把 `previous_interaction_id` 或子任务交给 `gemini-helium` 执行编码修改、测试与并行排查。

## 本机与 OMP 渠道可用性核查（`2026-12-19`）

在未发送模型推理请求的前提下，本机只读检查结果如下：

| 渠道 / 工具 | 检查对象 | `2026-12-19` 现状 | 说明与限制 |
|---|---|---|---|
| 原生 `agy` `1.6.1` | `agy models` | **已提供**（4 档） | 列出 `gemini-helium-low`/`medium`/`high`/`xhigh` |
| OMP `19.8.2` `google` | `omp models --json` | **已列出**（`gemini-helium`、`gemini-4-helium`） | 对应 Gemini Developer API，新配置宜用正式 ID `gemini-helium`；本轮未发实测请求 |
| OMP `19.8.2` `opencode-zen` / `openrouter` | `omp models --json` | **已列出** | `opencode-zen/gemini-helium`、`openrouter/google/gemini-helium` 等 |
| OMP `19.8.2` `antigravity-cli` | `omp models --json` | **本机尚未列出**（`8` 项） | 上游 `can1357/oh-my-pi` `packages/catalog/CHANGELOG.md` `[Unreleased]` 已为 `google`、`google-ai-ultra`、`antigravity-cli` 加入 `gemini-helium`（并把 Ultra 默认由 Neon 换为 Helium），尚未包含在 `v19.8.2`（`2026-12-18T06:43:42Z`）中 |
| 本机 `gemini-web-local`（`8083`） | `GET /v1/models` | **未列出**（HTTP `200`，`23` 项） | 只含 `gemini-4-hydrogen`/`neon`/`carbon` 及其 `-thinking`；官方 Gemini app 已开始向全员推出 |
| 本机 `aistudio-local`（`2048`） | `GET /v1beta/models?pageSize=200` | **当前返回未列出**（HTTP `200`，`68` 项） | 官方 AI Studio 已支持；因 `AIStudio2API` 存在本地目录缓存机制，是否已同步上游须先在管理面板刷新目录后再判定 |
| `copilot-api` / `opencode-go` | `omp models --json` | **未列出** | 本机 `copilot-api`（`9` 项）与 `opencode-go`（`33` 项）均未收录 |

## 2026-12-20 复测更新（OMP `19.8.6` 与本机渠道）

- **OMP `19.8.6` `antigravity-cli`**：已随 `v19.8.3` 内置 `antigravity-cli.kdl` 收录 `antigravity-cli/gemini-helium`（支持 `minimal`–`xhigh`，默认 `high`），搭配本机 `agy 1.6.1` 与已放行的 `antigravity-cli/*` 开箱可用。
- **本机 `aistudio-local`（`127.0.0.1:2048/v1beta`）**：`/v1beta/models` 已返回 `models/gemini-helium` 与 `models/gemini-helium-search`；2026-12-20 已向 `/home/cpf/.omp/agent/models.yml` 补入 `gemini-helium`（`1048576` 上下文、`65536` 输出、图文与推理、`compactionModel: copilot-api/gpt-6.1-terra`）并同步提交 `69715a8`。
- **本机 `gemini-web-local`（`127.0.0.1:8083/v1`）**：`/v1/models` 共 23 个模型，仍未出现 `gemini-helium`。
- **GitHub Copilot 与本机 `copilot-api`（`127.0.0.1:4140/v1`）**：GitHub Copilot 官方已于 2026-12-18 宣布 Gemini Helium GA（`$1.50` / `$0.075` / `$7.50`，含 Pro 在内全套餐开放），但本机 `copilot-api` `/v1/models`（共 18 个模型）暂未列出 `gemini-helium`。

## 证据边界

- 本页规格与跑分数字来自 Google、DeepMind、Artificial Analysis 与 9to5Google 公开页面；`arstechnica.com` 报道链接返回 HTTP `405` 未读取，不作依据。
- 本机核查覆盖 CLI 版本、内置模型目录与本地代理 `/models` 接口返回，未向任何渠道发起真实生成调用；账号配额、API key 计费权限与端到端延迟未实测。

## See Also

- [2026 年 12 月前沿编码模型三维度多源对比（Gemini 4 / GPT Astra / GPT Sol）](frontier-coding-models-2026-12-comparison.md)
- [Antigravity CLI 模型标识与推理强度](../agy-config/model-variants-and-effort.md)
- [OMP `antigravity-cli`：Antigravity CLI 的 ACP provider](../omp-auth/antigravity-cli-acp-provider.md)
- [AIStudio2API 双进程运行手册（WSL 服务端 + Windows 续签客户端）](../gateway-maintenance/aistudio2api-dual-process-runbook.md)
