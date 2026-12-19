# Gemini Helium 发布规格、官方模型卡与 Artificial Analysis 评测摘录

> Source: https://models.dev/models/google/gemini-helium/ ; https://blog.google/innovation-and-ai/models-and-research/gemini-models/introducing-gemini-helium/ ; https://deepmind.google/models/model-cards/gemini-helium/ ; https://antigravity.google/blog/gemini-helium-in-google-antigravity/ ; https://aistudio.google.com/docs/models/gemini-helium ; https://aistudio.google.com/docs/choosing-a-model.md ; https://aistudio.google.com/docs/whats-new-gemini-helium.md ; https://aistudio.google.com/docs/deprecations.md ; https://artificialanalysis.ai/articles/gemini-helium ; https://artificialanalysis.ai/articles/artificial-analysis-intelligence-index-v5-1 ; https://artificialanalysis.ai/models/gemini-4-neon ; https://9to5google.com/2026/12/18/gemini-helium/
> Collected: 2026-12-19
> Published: 2026-12-18

## 1. 代际归属与去版本号命名

### Google AI Studio `deprecations.md`（`## Gemini 4 models`）

`gemini-helium` 列在 `## Gemini 4 models` 表格第一行：

- Model: `gemini-helium`
- Release date: `December 18, 2026`
- Shutdown date: `No shutdown date announced`
- 同表其余条目：`gemini-4-live`（`December 2, 2026`）、`gemini-4-live-translate`（`December 2, 2026`）、`gemini-4-neon`（`November 18, 2026`）、`gemini-4-hydrogen`（`November 12, 2026`）、`gemini-4-carbon`（`November 10, 2026`）；已退役栏 `gemini-4-argon`（`October 13, 2026` 发布，`December 15, 2026` 起自动路由至 `gemini-4-carbon`）。

### DeepMind Model Card（`deepmind.google/models/model-cards/gemini-helium/`）

- Published: `18 December 2026`
- Model dependencies / Architecture / Training Dataset / Acceptable Usage: `Gemini Helium is adapted from Gemini 4 Hydrogen (“Gemini Hydrogen”).`
- Knowledge cutoff: `March 2026`
- Outputs 口径：`1M unified context window with up to 128K default synchronous output tokens / up to 1M via background long decode.`

### 9to5Google 报道（Abner Li，`Dec 18 2026`）

- 标题：`Google announces ‘Gemini Helium’ to replace one-month-old Hydrogen`
- 原文：`Google is dropping the “4” generation number before “Helium” as part of a simplified naming scheme for all current models.`
- （备注：另尝试读取 `https://arstechnica.com/ai/2026/12/google-drops-ai-version-numbers-announces-gemini-helium-as-new-lightweight-option/` 时返回 HTTP 405，未取到正文。）

## 2. 官方规格、定价与行为变更

### `models.dev/models/google/gemini-helium/` 与 AI Studio `docs/models/gemini-helium`

- Model code（Stable）: `gemini-helium`（`models.dev` 汇总 10 个 provider，Release `2026-12-18`）
- Context window（unified input and output token limit）: `1,048,576`
- AI Studio `models/gemini-helium` Max output：`65,536 (default per request) / up to 1,048,576 (shared across the unified 1M-token context window)`（与 DeepMind 模型卡的 `128K default synchronous output tokens` 表述并存）。
- Pricing（Paid Tier, per 1M tokens in USD；Free Tier 免费）：
  - Input: `$1.50`
  - Output (including thinking tokens): `$7.50`
  - Implicit Context Caching（95% 折扣）：`$0.075`（`choosing-a-model.md`：`Runs by default on Gemini 4 prompts of at least 4,096 tokens and discounts cached input tokens by 95%.`）
  - Explicit caching（`cachedContents` / `caches.create`）：`not-supported`（`Supported (Implicit only)`）
- Thinking levels：`minimal`, `low`, `medium`, `high` (default), `xhigh`（新增 `minimal` 为近关闭思考档；`whats-new-gemini-helium.md` 注：默认 `high` 不同于 Gemini 3.8 Flash 的默认 `medium`）。
- 采样参数与工具声明（`whats-new-gemini-helium.md` 从 `3.8-flash` 迁移清单）：
  - 范围内 `temperature` 与 `top_p` 被忽略（越界报 `400`），`top_k` 在 Interactions API 不支持且一律返回 `400`。
  - 未声明任何原生工具而靠 system instruction 要求输出裸 JSON 工具调用可能返回 `MALFORMED_FUNCTION_CALL`。
- 视频与 PDF 默认行为（`whats-new-gemini-helium.md`）：
  - 视频：`Defaults unspecified video parts to "auto"`（同步请求自动把短片走 static、长视频走 agentic；`background=true` 回退为 `"static"`）。
  - PDF：省略 `processing` 选项时默认仅发 288 DPI 渲染页图（`page_image`），不再同时计费抽取嵌入文本（`page_text`）；需要抽取文本时设 `content_layers: ["page_image", "page_text"]`。

### `choosing-a-model.md` 定位对照

| Model | Speed | Thinking levels | Input / Output（per 1M tokens） |
|---|---|---|---|
| `gemini-4-carbon` | Deliberate | `low`, `medium` (default), `high` | `$4.00` / `$20.00` |
| `gemini-4-neon` | Moderate | `low`, `medium`, `high` (default), `xhigh` | `$3.00` / `$15.00` |
| `gemini-helium` | Fast | `minimal`, `low`, `medium`, `high` (default), `xhigh` | `$1.50` / `$7.50` |
| `gemini-3.5-flash-lite` | Fastest | `minimal` (default), `low`, `medium`, `high` | `$0.30` / `$2.50` |

- 配对模式：`A common pattern pairs gemini-4-neon or gemini-4-carbon with gemini-helium. Have Carbon or Neon design system interfaces or isolate a hard bug on the first turn. Then pass previous_interaction_id to Helium to write the code edits, run parallel subagent tasks, and iterate on tests at lower latency and cost.`

## 3. Google 官方与 Google Antigravity 博客要点（`2026-12-18`）

- Google Keyword（Koray Kavukcuoglu）：
  - 默认思考档追平 Hydrogen 最高智能分且输出 token 少超过 `40%`；内部实时编码测试中 `medium` 估算成本降 `20%` 至 `30%`，`xhigh` 编码轮次快至 `2x`，回退或取消减少 `40%`，重复读文件减少 `54%`。
  - Code Arena: WebDev 为 `1,755`（Hydrogen `1,699`）；SWE-sweep（`xhigh`）mini-SWE `9.1%` vs `5.3%`、Antigravity CLI 并行子代理 `18.9%` vs `13.5%`；TrustyWebBench v1.8 `7.5%` vs `1.5%`；Agents’ Last Exam `74.3%` vs `67.3%`；GraphWalks（256k–1M）`86.8%` vs `58.5%`；AutomationBench v1.5 `52.0%` vs `44.0%`；HLE-Diamond（`xhigh`）`64.7%` vs `58.8%`。
  - 上线范围：Gemini API、Google AI Studio（免费与付费）、Google Antigravity（含 Gemini for business、app、CLI、IDE 扩展）、Gemini app（默认供 Gemini agent 使用，全员可用 / 免费走 Auto）、AI Mode in Search（Pro 与 Ultra）、部分 Workspace 功能。
- Antigravity 博客：
  - Antigravity 内提供四档思考：`Low`, `Medium`, `High`, `Extra High`（即 `low`/`medium`/`high`/`xhigh`）。
  - Orchestrator 支持以 Helium 作为执行器模型，配合 Neon 或 Carbon 规划模型。

## 4. Artificial Analysis 独立测评（`2026-12-18`）

### `artificialanalysis.ai/articles/gemini-helium`

- Intelligence Index v5.1：
  - `Gemini Helium (xhigh)`: `55`（比 `Gemini 4 Hydrogen (xhigh, 50)` 高 `5` 分，比 `GPT-6.2 Sol (max, 54)` 高 `1` 分，与 `Claude Opus 5.5 (max, 55)` 持平，单任务成本为 Opus 的约 `32%`：`$3.80` vs `$11.99`）。
  - `Gemini Helium (high)`: `50`，追平 `Hydrogen (xhigh, 50)`，单任务成本低约 `37%`（`$2.28` vs `$3.61`）。
  - 对比 `artificialanalysis.ai/models/gemini-4-neon`：`Gemini 4 Neon (Xhigh)` 得分为 `59`（`$3.00` / `$15.00`，单任务 `$7.52`，耗时 `20.9` 分钟）。
- 版本口径变化（`artificialanalysis.ai/articles/artificial-analysis-intelligence-index-v5-1`，`2026-12-18`）：`v5.1` 用 `FrontierPhysics` 替换 `CritPt v2 (Hard Subset)` 并升级 `AutomationBench-AA 1.5` 与 `GDP.pdf v1.1`，各模型平均比 `v5.0.2` 低约 `3` 分（`Scores fall ~3 points on average from v5.0.2`）。`v5.1` 同口径分数：`Claude Fable 5.2 (max)` `62`（`$32.63`）、`GPT-6.3 Astra (max)` `61`（`$8.06`）、`Gemini 4 Neon (xhigh)` `59`（`$7.52`）、`Claude Opus 5.5 (max)` `55`（`$11.99`）、`Gemini 4 Carbon (high)` `55`（从 `v5.0.2` 的 `60` 下降）、`GPT-6.2 Sol (max)` `54`（`$1.14`）、`Gemini Helium (xhigh)` `55`（`$3.80`）、`Gemini 4 Hydrogen (xhigh)` `50`（`$3.61`）。
- AA-Briefcase：`Helium (xhigh)` `1753` Elo（高于 `Hydrogen (xhigh)` `1563`，持平 `GPT-6.3 Astra (max)` `1751`），Presentation Elo `1884`（第一名，高于 `GPT-6.3 Astra (max)` `1802`）。
- 终端与编码：Terminal-Bench 4.1 `62%`（Hydrogen `55%`；DeepMind 模型卡按作弊调整口径列 `60.0%` vs `59.7%`）；Terminal-Bench-Science `59%`（Hydrogen `50%`；DeepMind 模型卡 native harness 列 `61.0%` vs `52.9%`）。
- **幻觉率回退（AA-Omniscience）**：
  - `Hydrogen` 幻觉率为 `8%`。
  - `Helium (xhigh)` 升至 `18%`（准确率为 `56%` vs `50%`），低于 `Claude Opus 5.5 (max, 50%)` 与 `GPT-6.2 Sol (max, 55%)`，但高于所有 Gemini 4 同代最高档模型。
  - 降低 Helium 思考档位时幻觉率继续上升：`low` 档为 `30%`，`minimal` 档为 `59%`。
