# Jev 在 OMP、Codex、OpenCode 的现成集成盘点

> Sources: 本会话只读调查（typesafe-ai 官方 org、GitHub code/issues/repos 搜索、registry 元数据、社区仓库）, 2026-09-19; 本会话只读直读（typesafe-ai/skills、antfu/skills-cli、官方文档页）, 2026-09-19; OpenAI DevDay 2026 recap 与 Decisions API 端点未公开核验, 2026-09-30; jevgrep README 与 docs/architecture.md 抓取（dzhng/jevgrep）, 2026-10-01; OpenAI Decisions API beta 发布与字段级 schema 逐字核验, 2026-10-07; OpenAI Decisions API 当前状态与请求格式核验, 2026-10-15; 本机 OMP judgment wire 源码直读, 2026-11-09; can1357/oh-my-pi PR #19060 与 Google Decisions 文档, 2026-11-12; OpenCode 2.5.1 decision 模型包与路径实测, 2026-12-13
> Raw: [jev-ready-made-integrations](../../raw/ai-coding-agents/2026-09-19-jev-ready-made-integrations.md); [jev-three-host-sidecar-integration](../../raw/ai-coding-agents/2026-09-19-jev-three-host-sidecar-integration.md); [jev-official-skill-host-support](../../raw/ai-coding-agents/2026-09-19-jev-official-skill-host-support.md); [jev-channel-pricing-verification](../../raw/ai-coding-agents/2026-09-19-jev-channel-pricing-verification.md); [jev-omp-compatibility-probes](../../raw/ai-coding-agents/2026-09-19-jev-omp-compatibility-probes.md); [openai-decisions-api-announcement](../../raw/ai-coding-agents/2026-09-30-openai-decisions-api-announcement.md); [jevgrep-readme-and-architecture](../../raw/ai-coding-agents/2026-10-01-jevgrep-readme-and-architecture.md); [openai-decisions-api-beta-schema](../../raw/ai-coding-agents/2026-10-07-openai-decisions-api-beta-schema.md); [gemini-decisions-api-and-copilot-support](../../raw/ai-coding-agents/2026-11-13-gemini-decisions-api-and-copilot-support.md); [OpenCode V2 2.5.1：provider、decision 模型与 MCP 的实测结构](../../raw/opencode/2026-12-13-opencode-v2-provider-decision-and-mcp-schema.md)
> Updated: 2026-12-13

## Overview

三宿主中，只有 OMP 对 Jev（TypeSafe System One）有**一方原生**集成（18.2.4 已发布，本机 18.2.5 已核验，ready-to-use）；Codex 与 OpenCode 均无原生支持，现成路径是社区 MCP server（jev-mcp 等）+ 各宿主自己的 MCP 配置机制。证据分级：**OMP 原生 = 本机会话核验**；Codex/OpenCode 的 jev-mcp、Jevbridge 等 = README/仓库层面的社区可配置方案，本轮**未本机安装、未注册、未调用任何端点**，不能视为已验证 ready-to-use。`@ai-sdk/typesafe-ai` 是 Vercel AI SDK 的 provider 组件，属 SDK 层，不是任何宿主的原生聊天 provider。

## 判定词汇表

- **ready-to-use（原生）**：装/配即用的一方内置支持。
- **社区 MCP 可配**：第三方 MCP server + 宿主 MCP 配置，理论配了即用，但未经本机运行验证。
- **仅 instruction skill**：只教 agent 怎么设计与编写集成，不含可执行组件。
- **通用 SDK**：官方库，需自行开发业务代码。
- **System One adapter**：方向相反——用 OpenAI/Anthropic LLM 模拟 System One API，不是调 Jev。
- **同名噪声 / demo**：名字撞车或示例项目，非宿主集成。

## OMP：一方原生集成（已发布，本机已核验）

- `judgment` 子系统内建 `TypeSafeJudge`，随 v18.2.4（2026-09-17）发布；本机 18.2.5 安装包内已核实存在。ready-to-use：设置 `TYPESAFE_API_KEY` 或 `/login typesafe`。
- 定位边界：这是把 Jev 用作 **OMP 内部 judgment 后端**（给 auto-thinking 分类、smart unexpected-stop、git TUI AI staging、eval `judge()` 供电），**不是把 Jev 暴露为 OMP 的聊天主模型**；auth 注册表注释亦写明 "TypeSafe (System One judgments) is not a chat-model provider"。
- 机制细节（后端、三值、回退链、消费方）见 [OMP judgmentProvider、TypeSafe Judgment 与 eval judge() 的行为边界](../omp/judgment-provider-and-eval-judge.md)。
- **Jev 不是 OMP 里唯一的判断后端**：`openai-decisions`、`openrouter-decisions`、`workers-ai-systemone`、`google-decisions` 四个 wire 与 `typesafe` 并列，`hasNativeJudge` 对五者同样返回真，`noul`/`choice`/`score` 五者都支持。差别在这三处：`box`（图片边界框坐标题）只有 `typesafe` 与 `openrouter-decisions` 支持，`openai-decisions` 直接抛 `ValidationError`，`workers-ai-systemone` 与 `google-decisions` 未声明该能力；图片限制各 wire 不同——`typesafe` 限 PNG/JPEG 且需 opt-in、不设张数上限，`openrouter-decisions` 不设限，`workers-ai-systemone` 上限 4 张，`openai-decisions` 上限 128 张，`google-decisions` 按解码字节 75,000,000 计；认证头也不同——`google-decisions` 用 `x-goog-api-key`，其余用 `Authorization`，且它的 `questions` 是对象 map、问题键受 `[A-Za-z0-9_-]{1,64}` 限制。也就是说，除 `box` 之外的内置判断功能都能换成 OpenAI Decisions 或 Google Decisions 后端。（[openai-decisions raw](../../raw/omp/2026-11-09-openai-decisions-judge-wire.md) §①；[Gemini Decisions raw](../../raw/ai-coding-agents/2026-11-13-gemini-decisions-api-and-copilot-support.md) §⑥）

## Codex：无原生；社区 MCP（README 层面，本轮未安装运行）

- 原生支持：GitHub code search `typesafe repo:openai/codex` 仅 3 个命中，全为 `typesafe_overrides`（Rust/serde 字段名），**同名噪声**；在所查范围未找到 Codex 对 TypeSafe/Jev 的原生支持。
- 社区 MCP（均走 `[mcp_servers.*]` 配置）：
  - `blakestone-x/jev-mcp`（Python，7★）：README 直接给出 `~/.codex/config.toml` 片段（`uvx --from git+.../jev-mcp@v0.2.1 jev-mcp`），附 Claude Code / Cursor 配置与 `scripts/register.sh`；工具面 classify/score/check/match/screen。成熟度：7★、3 commits、单人、无 CI、无测试目录（所查范围）、SECURITY.md 存在；本轮对 `src/` 核心 5 文件 + `uv.lock` 做过代码抽查，与 README 声称一致、未见 key 外传——但**抽查 ≠ 背书**，且 `uvx --from git+...` 每次冷启动执行远端代码，生产应 pin tag + 复核或 vendor。
  - `jkudish/jev-mcp`（TypeScript，69★，自述 "Proof of concept" → PoC）；另有 `itsmostafa/typesafe-mcp`（Go，62★）、`rashedInt32/jev-mcp`、`Brainwires/jevwire`、`arunav25/jev-mcp` 等，均未逐一审计。
- 结论：走 MCP 为社区可配路径；无官方/原生。本轮未安装运行，实际可用性未验证。

## OpenCode：无原生；复用同一份 jev-mcp（本轮未安装运行）

- 原生支持：code search `typesafe`/`jev` 在 anomalyco/opencode 的命中均为 i18n 子串与测试噪声；在所查范围未找到官方集成或 opencode 插件市场上的 TypeSafe 插件。

> **Status: Outdated** (2026-12-13)
> 「OpenCode 无原生支持」只对「把 Jev 当聊天模型」成立。OpenCode 2.5.1 已原生认识 `type: "decision"` 的模型类，提供 `@opencode/ai/providers/openai/decisions`、`openai-compatible/decisions` 与 `typesafe-ai/decisions` 三套包，decision 模型可直接写进 `providers.<名>.models`。它仍不是聊天 provider。

OpenCode 的 decision 模型走独立类型，不参与主对话。路径上要留意：OMP 的 typesafe wire 在 `baseUrl` 后追加 `/v1/systemone`，OpenCode 只追加 `/systemone`，所以同一网关模型的 `baseURL` 必须写到 `/v1`。2.5.1 下本机已注册 `gpt-6-luna-decisions`、`microsoft-decision-1-1`、`jev-1.13`、`jev-1.13-free` 四个 decision 模型。

- 协议边界：TypeSafe API 不兼容 OpenAI/Anthropic 聊天协议，**不能当聊天 provider 靠填 baseURL 直连**；decision 类型是例外，按 decision 包填 baseURL 即可。
- 最短路径：`opencode.json` 的 `mcp` map 配与 Codex 完全同一份 `jev-mcp`（宿主无关的 stdio MCP server），MCP tools 自动对 LLM 可见。
- 其他社区桥：`gamesonrblx/Jevbridge`（TS，13★，ACP/MCP 桥，5 commits）、`flaviusapop/jev-router`（JS，0★，turn-router）；均为 Jev 发布后数日内新建，**生态整体处于早期**。

## 官方 typesafe-ai/skills：仅 instruction skill

- 性质：纯 instruction skill——只教 agent 怎么设计与编写 TypeSafe 集成（选 primitive、设计原子 question、定阈值），不含任何 scripts/CLI/MCP/tool；真正调用 Jev 需要 agent 现场写代码（经 SDK 或 HTTP）。
- 官方点名 Claude Code 与 Codex，外加 "other agent environments"；OpenCode 可确认发现（skills-cli 目标表 `.opencode/skills/` + opencode 仓库自带 `.opencode/skills/` 两条独立证据）；**OMP 不可确认**——skills-cli 列的是 "Pi"，未列 oh-my-pi/omp，此项标 [未公开]。

## SDK / provider 组件（单独分层）

| 组件 | 分层判定 |
|---|---|
| `typesafe-sdk`（PyPI 0.7.0，MIT） | 官方通用 Python SDK，需自行开发 |
| `@typesafe-ai/sdk`（npm） | 官方通用 JS SDK，需自行开发 |
| `@ai-sdk/typesafe-ai`（npm 3.0.3，Apache-2.0） | Vercel AI SDK 官方 provider 组件——**SDK/provider 层，不是宿主原生聊天 provider** |
| `system-one-adapter-python`（PyPI `system-one-adapter`，MIT） | System One adapter，方向相反（LLM 模拟 System One API），非调 Jev |
| PyPI `typesafe-ai` 包 | 同名噪声：社区 anti-squat 占位 redirect shim，非官方包 |
| Netlify AI Gateway 上架 Jev | 平台托管集成，非本三宿主 |

2026-09-19 渠道实测更新：上述平台托管渠道已完成七渠道全景核验（TypeSafe 直连 / OpenRouter / Vercel / Netlify / Cloudflare / OpenCode Zen / Vivgrid）——输入定价基本一致（$0.042/M，Netlify 表取整 $0.04），免费条款差异大。**两处对此文此前结论的更正**：① OpenRouter 上**没有免费 jev**（jev-1.13 $0.042/M、is_free:false、无 :free 变体；此前「新用户免费 allowance」的表述已更正为账户通用额度 ≠ 模型免费），且其 jev 挂在 /api/alpha/decisions，与 OMP 硬编码的 /v1/systemone 路径不匹配，env 无解；② 平台托管集成 ≠ 可直接给 OMP 用——OMP judgment 只认 /v1/systemone 形状，七渠道中已实测可用的仅 OpenCode Zen 一家（原生暴露 /zen/v1/systemone；jev-1.13-free 限时免费，当日真 key 撞 429 FreeUsageLimitError、匿名通道 200）。Vercel/Netlify 为文档级协议兼容（分别差 key、需先生产部署站点），Cloudflare 需翻译 shim。判定明细见 [Jev 七渠道定价与 OMP systemone 兼容性判定](jev-omp-systemone-channel-compatibility.md)。

- OpenAI 在 DevDay 2026（2026-09-29）宣布 Decisions API，与 Jev 属同一产品形态（分类、路由、选择下一步行动）。2026-10-06 进入 public beta，端点 `POST /v1/decisions` 与字段级 schema 已公开。详细状态与请求格式见 [OpenAI Decisions API：当前状态与请求格式](openai-decisions-api.md)。

> **Status: Outdated** (2026-10-07)
> 2026-10-06 OpenAI 官方 changelog 以 beta 发布 Decisions API，端点 `POST /v1/decisions`，仅配 `gpt-6-luna`。官方 guides/decisions 指南页与 API reference create 方法页已公开字段级 schema：请求体 `model`/`input`/`questions`（predicate/choice/score 三题型）+ `safety_identifier`，响应 `answers`（含 refusal 变体）+ `usage`；定价 input $0.10/M 只计 input。访问门槛仅据第三方单账号实测报错 "Decision API is not enabled for this user"，不能推广到所有 key。详见 [openai-decisions-api-beta-schema raw](../../raw/ai-coding-agents/2026-10-07-openai-decisions-api-beta-schema.md)。
- GitHub 生态当日出现 OpenDecisions/OpenDecisions（0★，公告当天更新）：自建 `POST /v1/decisions` 服务，用开源模型在本地回答预定义选项问题，同时兼容 TypeSafe System One（`POST /v1/systemone`）；provider 路由表无 OpenAI 项，README 仅在图像输入格式处引用 OpenAI。其 `/v1/decisions` 形状属该项目自定，不构成 OpenAI 官方端点证据（推断）。
- 含义：截至 2026-10-07，OpenAI 已有公开 beta Decisions API（端点 + 字段级 schema + 定价均已公开），旧记录"Jev 仍是唯一有可验证公开 API 的决策模型产品"的唯一性结论不再成立；不对 Jev GA 等级作判断。上文集成盘点结论不受影响。
## 2026-10-01 生态补充：jevgrep（agent 无关 CLI + skill）

- 形态：独立 CLI（npm `@dzhng/jevgrep`，Node 22+，macOS/Linux，MIT，2026-10-01 抓取时 1967★），配 `jg skill` 安装器——README 原文 "The installer detects your coding agents (Claude Code, Codex, OpenCode and others) and asks where to install."。与本盘点其他条目的层次差异：它不是「宿主接 Jev」，而是把 Jev 封装成语义检索工具，再经 skill 装进宿主机。
- 检索机制：层级语义遍历，无 lexical 关键词阶段——架构文档原文 "Hierarchical traversal uses directory metadata and content previews to decide where to explore. It does not upload the entire tree first."；不设固定 top-N；声明级解析（tree-sitter 支持 Python/Go/Rust，TS compiler 支持 TS/JS）；评估答案本地缓存。与 OMP find（jfind cascade）的入口机制对照见 [OMP find 工具的 cascade 架构](../omp/find-tool-cascade.md)。
- provider：README 要求 "a key for Vercel AI Gateway, TypeSafe, OpenRouter, OpenCode Zen, or a custom TypeSafe-compatible endpoint"；架构文档 "Provider selection changes transport and authentication, not retrieval semantics."——其 OpenRouter 可用是靠按 provider 换传输，与 OMP 路径硬编码接不进 OpenRouter 的结论不冲突（见 [Jev 七渠道定价与 OMP systemone 兼容性判定](jev-omp-systemone-channel-compatibility.md)）。
- 基准声明（README 自报，未独立复验）：10 个 SWE-bench 任务与无 Jev 基线均解 8 个，Sol 成本 $7.62 → $5.44（28.6%）；0.4.3 含 Jev 总成本 25.8% 更低。
- 判定级别：README/架构文档层面，本轮未本机安装、未调用任何端点。

## 证据边界（未验证清单）

- Codex/OpenCode 侧的 jev-mcp、Jevbridge、jev-router 均**未本机安装、未注册、未调用任何端点**——它们是 README/仓库层面的社区可配置方案，本 wiki 不将其表述为已验证 ready-to-use。
- key 获取流程（console.typesafe.ai 是否即时自助或需审批）未验证。
- mcpmarket.com 所列 "Askjev" 等 MCP registry 条目的源码仓库未核实；@thdxr 关于 opencode Jev 驱动权限插件的 X 帖线索未核实 repo。
- jevgrep 未本机安装运行；其 README 基准声明未独立复验；`packages/core/src/retrieve.ts` 源码未逐行核对。
- 调查范围之外一律记 "在所查范围未找到"，不作绝对断言。

## See Also

- [OMP judgmentProvider、TypeSafe Judgment 与 eval judge() 的行为边界](../omp/judgment-provider-and-eval-judge.md)
- [Jev 七渠道定价与 OMP systemone 兼容性判定](jev-omp-systemone-channel-compatibility.md)
- [四 Agent CLI 能力面对比](cli-capability-surface.md)
- [OMP find 工具的 cascade 架构：lexical 粗筛 + 三波 noul 判分](../omp/find-tool-cascade.md)
