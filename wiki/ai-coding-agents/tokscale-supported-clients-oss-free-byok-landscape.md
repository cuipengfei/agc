# Tokscale 支持的 68 款客户端：开源、免费与无厂商锁定全景（2026-12-29）

> Sources: [tokscale.ai/tracker](https://tokscale.ai/tracker)、GitHub REST API（2026-12-29 实测）、各项目官方仓库与文档
> Raw: [2026-12-29-tokscale-68-clients-oss-free-byok-audit.md](../../raw/ai-coding-agents/2026-12-29-tokscale-68-clients-oss-free-byok-audit.md)
> Updated: 2026-12-29

截至 2026-12-29，[tokscale.ai/tracker](https://tokscale.ai/tracker) 共列出 68 个受支持的客户端。按「严格 OSI 开源」「工具本身免费」「可自配 LLM Provider（无厂商/协议锁定）」三个维度筛选后，严格 OSI 开源共 38 个（全部免费），已确认同时满足三项条件的共 31 个（主力 Coding Agent 24 个、广义周边 7 个），已确认满足「免费 + 无锁定」的共 46 个，明确无免费档 4 个，另有 4 个客户端的 provider 配置细节尚待核实。

## 判定口径与排序指标

- **开源**：仅计入严格 OSI 开源协议（MIT、Apache-2.0、GPL-3.0、AGPL-3.0）；源码可用（如 FSL-1.1-MIT）或仅客户端开源的混合模式单列为边缘项。
- **免费**：指工具本身无需付费订阅即可使用（不含用户自付的模型 API 费用），涵盖完全免费与含可用 Free 档的 Freemium 工具。
- **可自配 LLM Provider（无厂商/协议锁定）**：工具必须原生支持通用的 OpenAI `/v1/chat/completions` 协议，或同时原生支持 OpenAI、Anthropic 等多套主流协议，允许直接接入第三方服务商与本地模型，无需强制依赖协议转译网关。「支持本地模型」不构成独立豁免——若本地与云端都必须走单一厂商协议，仍判定为单协议锁定。
- **排序指标**：全部排行按 2026-12-29 GitHub API 实测 Stars 降序排列。开源项目取主仓 Stars；闭源项目取官方伴随仓、分发仓或 Issue 仓 Stars 作为可核对代理指标（不代表真实商业用户规模）；无公开仓库的闭源项标为「未知」。

## 组合交集排行

### 1. 「开源 + 免费 + 无锁定」与「开源 + 无锁定」（完全重合，已确认 31 个）

本清单中所有严格 OSI 开源项目同时都免费，因此两项交集完全一致，已确认 31 个（其中主力 Coding Agent 24 个、广义周边 7 个）；另有 Gajae Code（3,207）、Kimchi（2,311）两项的 provider 配置待核实，暂未计入。

| 排名 | 名称 | 类型 | GitHub Stars | 协议 | 官方仓库与要点 |
| ---: | --- | --- | ---: | --- | --- |
| 1 | OpenClaw | 广义周边 | 397,023 | MIT | `openclaw/openclaw`，通用自托管 AI 助手框架 |
| 2 | DeepSeek Harness | 主力 Agent | 302,162 | MIT | `deepseek-ai/deepseek-harness`，支持 OpenAI 兼容端点 |
| 3 | Hermes Agent | 广义周边 | 277,244 | MIT | `NousResearch/hermes-agent`，通用自进化 AI Agent |
| 4 | OpenCode | 主力 Agent | 237,489 | MIT | `anomalyco/opencode`（原 `sst/opencode`） |
| 5 | Pi | 主力 Agent | 130,452 | MIT | `earendil-works/pi`（原 `badlogic/pi-mono`） |
| 6 | Zed Agent | 主力 Agent | 97,818 | GPL-3.0 + Apache-2.0 | `zed-industries/zed`，编辑器整体仓 |
| 7 | Unsloth | 广义周边 | 85,704 | Apache-2.0 / AGPL-3.0 | `unslothai/unsloth`，Open-core 本地微调与推理平台 |
| 8 | Hindsight | 广义周边 | 77,026 | MIT | `hindsightai/hindsight`，Agent 记忆服务器，原生支持 25+ LLM providers |
| 9 | Cline | 主力 Agent | 72,431 | Apache-2.0 | `cline/cline`，VS Code 扩展 |
| 10 | OpenCodeReview | 广义周边 | 62,323 | Apache-2.0 | `alibaba/open-code-review`，专用代码审查 CLI |
| 11 | Goose | 主力 Agent | 58,358 | Apache-2.0 | `aaif-goose/goose`（原 `block/goose`） |
| 12 | Cherry Studio | 广义周边 | 54,942 | AGPL-3.0 | `CherryHQ/cherry-studio`，桌面多模型聊天客户端 |
| 13 | Oh My Pi | 主力 Agent | 42,195 | MIT | `can1357/oh-my-pi` |
| 14 | Reasonix | 主力 Agent | 35,828 | MIT | `esengine/DeepSeek-Reasonix`，已于 2026-11-12 归档停更（终版 v2.61.0） |
| 15 | 9Router | 广义周边 | 33,747 | MIT | `decolua/9router`，本地多提供商模型路由器 |
| 16 | Qwen | 主力 Agent | 31,676 | Apache-2.0 | `QwenLM/qwen-code` |
| 17 | Grok Build | 主力 Agent | 28,473 | Apache-2.0 | `xai-org/grok-build` |
| 18 | Kilo | 主力 Agent | 28,439 | Apache-2.0 | `Kilo-Org/kilocode` |
| 19 | Jcode | 主力 Agent | 24,253 | MIT | `1jehuang/jcode` |
| 20 | Roo Code | 主力 Agent | 24,215 | Apache-2.0 | `RooCodeInc/Roo-Code`，已归档 |
| 21 | Prime Agent | 主力 Agent | 23,361 | MIT | `PrimeIntellect-ai/prime-agent` |
| 22 | Codebuff / Freebuff | 主力 Agent | 15,241 | Apache-2.0 | `CodebuffAI/freebuff`（占 Tokscale 2 项，`CodebuffAI/codebuff` 重定向至此） |
| 23 | MiMo Code | 主力 Agent | 13,811 | MIT | `XiaomiMiMo/MiMo-Code` |
| 24 | ZCode | 主力 Agent | 9,329 | Apache-2.0 | `zai-org/ZCode` |
| 25 | Kimi | 主力 Agent | 8,521 | MIT | `MoonshotAI/kimi-code` |
| 26 | Mistral Vibe | 主力 Agent | 5,817 | Apache-2.0 | `mistralai/mistral-vibe` |
| 27 | MiniMax Code | 主力 Agent | 4,478 | MIT | `MiniMax-AI/minimax-code` |
| 28 | Proma | 主力 Agent | 2,249 | OSI 双许可 | `proma-ai/Proma`，当前根 LICENSE 待核实 |
| 29 | Mux | 主力 Agent | 2,095 | AGPL-3.0 | `coder/xum`（原 `coder/mux`） |
| 30 | Senpi (OmO Native) | 主力 Agent | 550 | MIT | `code-yeongyu/senpi` |

### 2. 「开源 + 免费」（共 38 个）

包含上方已确认的 31 个，加上以下 7 个未计入三项交集的严格 OSI 开源项目：

- **协议锁定或网关绑定（3 个）**：Codex CLI（`openai/codex`，140,567，Apache-2.0，锁定 `/v1/responses`）、Gemini CLI（`google-gemini/gemini-cli`，110,386，Apache-2.0，锁定 Gemini 协议）、Fx（`vercel-labs/fx`，4,438，Apache-2.0，BYOK 需走 Vercel AI Gateway）。
- **编排外壳、依赖底层 Agent（2 个）**：BB（`get-bb/bb`，7,177，MIT）、Sable（`Leonxlnx/sable`，74，MIT）。
- **Provider 配置待核实（2 个）**：Gajae Code（`Yeachan-Heo/gajae-code`，3,207，MIT）、Kimchi（`getkimchi/kimchi`，2,311，Apache-2.0）。

### 3. 「免费 + 无锁定」（已确认 46 个，与单维度「无锁定」完全重合）

包含已确认的 31 个开源项，以及以下 15 个非严格全开源/闭源项：

- **有可核对 Stars 指标（7 个）**：Warp（66,469，`warpdotdev/Warp`，客户端 AGPL-3.0/MIT、服务端闭源）、Crush（29,888，`charmbracelet/crush`，FSL-1.1-MIT 源码可用）、Copilot（11,615，`github/copilot-cli`，CLI 支持 `~/.copilot/providers.json`）、LM Studio（5,535，`lmstudio-ai/lms`）、Command Code（4,340，`CommandCodeAI/command-code`）、Empryo（1,730，`proxysoul/Empryo` 旧版仓）、Droid（150，`Factory-AI/factory`）。
- **无公开可核对 Stars 指标（8 个，标为未知）**：Amp、Aside、Capy、CodeBuddy、Factory Cloud、Junie、Raven（许可证未公开）、WorkBuddy。

## 单维度补充边界

- **非严格全开源边缘项（3 个）**：Warp（客户端开源、服务端闭源）、Crush（FSL-1.1-MIT 源码可用，2 年后转 MIT）、Trae（Tokscale 追踪闭源 Freemium 的 TRAE IDE；字节另开源 MIT 协议的 `bytedance/trae-agent` CLI，12,261 stars）。
- **免费维度**：含工具完全免费与 Freemium 共 64 个；明确无免费档 4 个——Augment Code（`augmentcode/auggie`，301）、Devin Cloud（未知）、Muse Code（未知）、Synthetic（未知，本身为推理 provider）。闭源免费头部伴随仓 Stars 为 Claude Code（`anthropics/claude-code`，160,884）、Cursor（`cursor/cursor`，33,434）、Kiro（`kirodotdev/Kiro`，4,580）、Devin CLI（`CognitionAI/devin-cli`，27）。
- **无锁定维度排除项（18 个明确未满足 + 4 个待核实）**：
  - 单协议锁定（2 个）：Claude Code（锁定 `/v1/messages`）、Codex CLI（锁定 `/v1/responses`）。
  - 依赖底层 Agent / 网关绑定（3 个）：BB、Fx、Sable。
  - 强绑定单一厂商或受限（13 个）：Gemini CLI、Cursor、Kiro、Augment Code、Devin CLI、Antigravity、Antigravity CLI、Antigravity IDE Extension、Devin Cloud、Muse Code、Qoder、Trae（IDE）、Synthetic。
  - Provider 状态待核实（4 个，单列）：Gajae Code、Kimchi、Devin Desktop、Xiaomi MiMo AI。

## 重点个案核实

- **Codex CLI 协议收窄**：[openai/codex Discussion #7782](https://github.com/openai/codex/discussions/7782) 确认自 2026 年 2 月初彻底移除 `wire_api = "chat"`（`/v1/chat/completions`），现配置直接报错 `no longer supported`；`model_providers` 仅认 `POST /v1/responses`，原生不支持 Anthropic `/v1/messages`。虽可通过 LM Studio（`oss_provider = "lmstudio"`）或适配 `/v1/responses` 的 Ollama 跑本地模型，但仍属单协议锁定。
- **Hindsight 多提供商确认**：[hindsightai/hindsight](https://github.com/hindsightai/hindsight) 官方文档确认通过 `HINDSIGHT_API_LLM_PROVIDER` 原生支持 25+ LLM providers（含 `openai`、`openai-responses`、`anthropic`、`gemini`、`ollama`、`lmstudio`、`llamacpp`）及自定义 `HINDSIGHT_API_LLM_BASE_URL`。
- **Freebuff / Codebuff 合并**：`CodebuffAI/codebuff` 已重定向至 `CodebuffAI/freebuff`（Apache-2.0，15,241 stars），主打广告资助的免费无限额度（内置 DeepSeek V4.1 Flash 等，无需信用卡或 API Key），同时支持自带 API Key 或 ChatGPT 订阅；团队累计融资 $15M（含 $13.3M Series A），自述年化收入 $7M（92% 来自广告）。
- **Senpi (OmO Native) 的 Stars 口径**：`code-yeongyu/senpi` 建于 2026-03-06，实测 550 stars。同作者主力仓 `code-yeongyu/oh-my-openagent` 为 71,672 stars（另 `code-yeongyu/lazycodex` 为 4,032 stars），但两仓人气不可互换，排名保留 Senpi 自身 550 stars。

## 尚缺证据

- Gajae Code、Kimchi、Devin Desktop、Xiaomi MiMo AI 共 4 项的 provider 配置细节，以及 Proma 根仓库当前 `LICENSE` 文件尚未直读一手源码确认。
- 15 个闭源免费/Freemium 客户端（Amp、Antigravity 家族 3 项、Aside、Capy、CodeBuddy、Devin Desktop、Factory Cloud、Junie、Qoder、Raven、Trae IDE、WorkBuddy、Xiaomi MiMo AI）无公开可核对的 GitHub Stars 代理指标。

## See Also

- [开源 Harness 与托管推理不是一回事](open-harness-vs-hosted-inference.md) — 客户端、runtime、Provider 主权与自托管的概念边界
- [AI Coding Agent 对比：真正独特优势（19 家）](4-agent-comparison.md) — 各家 harness 独有机制裁定
