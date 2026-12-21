# Google AI Pro 下 Claude Opus 5.5 与 Gemini 4 Neon 的渠道及 OMP 接入

> Sources: Google Antigravity 模型、ACP、FAQ 与条款文档；Google 官方论坛员工回复（2026-11-12、2026-11-20）；Google AI Studio 套餐文档；Gemini 套餐页与 Google One 帮助页；Google Developer Program 权益页；Google Cloud 与 Anthropic 的 Claude 托管文档；can1357/oh-my-pi 官方文档与源码；相关 GitHub 项目的 README 与源码元数据；本机 OMP 19.3.0 静态读取，2026-11-29 采集；GitHub Copilot 官方计费文档、Cursor 与 Kiro 官方模型页，2026-11-30 采集; Google AI Studio 账单与领取文档、Cloud Billing spend cap 文档、本机 OMP 与 Gemini API 实测，2026-12-02 采集; 本机 OMP 19.8.6 agent.db 元数据与三通道生图冒烟, 2026-12-21
> Raw: [Google AI Pro 的 Opus 5.5 与 Neon 渠道及 OMP 接入证据](../../raw/ai-coding-agents/2026-11-29-google-ai-pro-opus55-neon-channels-omp.md); [Neon 订阅与非订阅渠道](../../raw/ai-coding-agents/2026-11-30-gemini-4-neon-subscription-channels.md); [AI Studio Prepay、Spend Cap 与 OMP Google Provider 摘录](../../raw/ai-coding-agents/2026-12-02-ai-studio-prepay-billing-spend-cap-and-omp-google.md); [本机 OMP 19.8.6 接入 Nano Banana 3 三通道与 gemini-web MCP 实测记录](../../raw/ai-coding-agents/2026-12-21-omp-nano-banana-3-channels-and-gemini-web-mcp.md)
> Updated: 2026-12-21

## Overview

只看 Claude Opus 5.5 和 Gemini 4 Neon 两个模型，Google AI Pro 订阅下的官方渠道如下。

- **Neon**：Antigravity、Gemini 应用、AI Studio 网页、Gemini API（用每月 $10 credits）四处都有。OMP 里最直接的路线是内置 `google` provider 配 Gemini API key，Google 官方论坛回复也推荐这条路。
- **Opus 5.5**：Pro 订阅里只有 Antigravity 一个入口，且限非试用订阅。Gemini 应用、AI Studio、Android Studio 与 Developer Program 权益材料中没有发现独立的 Opus 5.5 入口。非 Antigravity 的官方 Opus 路线是 Google Cloud 上另开通、另计费的两种托管 API，不随 Pro 附送。
- **OMP 接入**：Antigravity 一侧，官方明确不允许把 ACP 注册成 OMP 这类第三方 harness 的模型来源；这是一项政策结论，不等于技术上跑不起来。

## 渠道清单

| 渠道 | 额度来源 | Claude Opus 5.5 | Gemini 4 Neon |
|---|---|---|---|
| Antigravity | Pro 订阅编程池 | 非试用 Pro | 付费 Pro 或符合条件的设备试用 |
| Gemini 应用 | 聊天池，5 小时刷新、有周上限 | 未发现 | Pro |
| AI Studio 网页 | 网页每日池，只在网页内生效 | 未发现 | Pro |
| Gemini Developer API | 每月 $10 credits 加付费 key | 未发现 | 可用 |
| Cloud Google-managed（Agent Platform，原 Vertex） | 另开通、另计费 | GA | OMP catalog 含 `gemini-4-neon`，端点与授权未闭环（未确认） |
| Cloud Anthropic-managed（Marketplace） | Marketplace 计费 | 已列出 | 不适用 |
| Gemini for business | 企业计费 | 本次未查 | 官方发布 |

Antigravity 的官方模型页对 Pro 一栏的 Opus 5.5 脚注原文为：“Available on Google AI Pro for non-trial subscriptions only.” Neon 在 Antigravity 的上下文为 512K，与 Gemini API 渠道的上限不同。

2026-11-30 补充：本次核对的订阅渠道中，含 Neon 的渠道不限于 Google，GitHub Copilot Pro+（$39）与 Max（$100）按 AI credits 扣 $3.00 / $15.00 提供 Neon（Neon 仅 Pro+ 及以上）；Cursor Premium（$30）官方明确 Neon 属第三方模型，The X Subscription 从 prepaid credit 扣费、legacy plans 从 Other Models pool 扣费；Kiro 官方模型目录（2026-11-27）无任何 Gemini 模型。本机 2026-12-02 已配置 API key 并完成上述调用；$10 credits 的余额、spend cap 与 Prepay 激活条件见 [Google AI Studio Prepay 账单、月度 Credits 与 Spend Cap 边界](google-ai-studio-prepay-billing-and-spend-cap.md)。

### $10 credits 与 Claude 的判定边界

Developer Program 权益页把 credits 适用范围写到 Gemini API、AI Studio 与 Gemini Enterprise Agent Platform，但同时限定为符合资格的用量，并链接一张排除表。排除表含 Generative AI、Marketplace 与第三方产品类别。AI Studio 套餐文档对 Gemini API 有明确的抵扣许可；没有找到材料批准把这 $10 用于 Opus 5.5 的具体 SKU。因此 `[unknown]`：不能承诺 $10 抵得了 Claude，也不能断言一定抵不了。

### Cloud 上的 Opus 5.5（非 Antigravity 的官方路线）

- Google-managed：Gemini Enterprise Agent Platform（原 Vertex AI）已上架，模型 ID `claude-opus-5-5`，GA，另开通模型并按量计费，请求走 `rawPredict` / `streamRawPredict`。
- Anthropic-managed：经 Google Cloud Marketplace 订阅并计费，需要单独的 Anthropic organization 与 workspace，认证用 Google IAM / ADC。
- 两者都是 Cloud 用量账单，与 Pro 的 Antigravity 订阅额度无关。

## OMP 接入

本机 OMP 版本 19.3.0。该版 CHANGELOG 已移除旧的 `google-antigravity` 与 `google-gemini-cli` 两个直连 provider，注明 Gemini 通过 Gemini API key 或 Vertex AI 使用。

| OMP provider | 对应渠道 | 目标模型的本机静态目录 | 状态 |
|---|---|---|---|
| `google` | Gemini Developer API，`GEMINI_API_KEY` | `gemini-4-neon` | 官方推荐，合规 |
| `google-vertex` | Google Cloud，ADC | `gemini-4-neon`、`claude-opus-5-5@default` | 官方 API；Opus 路线未实测 |
| `antigravity-cli` | 本地 `agy acp` 子进程，API 名 `antigravity-acp` | `gemini-4-neon`、`claude-opus-5-5` | 官方不允许在 OMP 中以消费级登录使用 |
| 自定义 provider（`models.yml`） | 任意兼容端点 | 取决于端点 | 只转换接入形态，不改变上游许可 |

2026-12-02 本机已登录 Google AI Studio API key 并启用 `google` provider：`~/.omp/agent/config.yml` 的 `enabledModels` 加入 `google/*`，`omp models refresh` 列出 66 个模型（含 `gemini-4-neon`）。实测 `google/gemini-4-neon` 返回 402 `Your prepayment credits are depleted.`，同日稍后 `google/gemini-4-hydrogen` 正常生成。API key 模式的运行期端点只有 `generativelanguage.googleapis.com`：列表 `GET /v1beta/models`，生成 `POST /v1beta/models/<model>:streamGenerateContent?alt=sse` 或 `:generateContent`；`aiplatform.googleapis.com` 只属于 `google-vertex`，`oauth2.googleapis.com` 只用于 Antigravity 凭据与 Vertex ADC。

2026-12-21 复查与生图实测：OMP 实际凭据库是 `/home/cpf/.omp/agent/agent.db`（`auth_credentials` 11 行，`id=11` 为 `provider=google`、`credential_type=api_key`、`disabled=None`），同目录 `auth.db` 的 `auth_credentials` 为 0 行空库；`~/.bashrc` 与 `~/.zshrc` 中导出的 5 位同名 `GEMINI_API_KEY`（非 `AIza` 开头，请求 `models/gemini-nano-banana-3` 返回 HTTP `400 API_KEY_INVALID`）与 OMP `agent.db` 无关。使用 `agent.db` 现有凭据调用 `generate_image --model google/gemini-nano-banana-3 --aspect-ratio 1:1` 成功出图（耗时 `8.26s`，产物 `174.3K` jpg / `271.4K` png）。同日在 `models.yml` 的 `aistudio-local` 下新增 `gemini-nano-banana-3`（`kind: image`、`input: [text, image]`），`omp models --kind image` 识别为 `131K / 66K / images: yes`，实测出图耗时 `16.96s`（`1.9M` jpg / `4.2M` png）；本机已设 `modelRoles.image` 为 `aistudio-local/gemini-nano-banana-3`、`retry.fallbackChains.image` 为 `["google/gemini-nano-banana-3"]`。

本机目录只是静态候选，不是服务端资格检查。

### 官方对 ACP 的政策分界

2026-11-12 官方员工回复允许人直接操作的交互式 ACP 客户端使用未修改的 ACP 二进制，同时写明：“wrapping `antigravity-acp` as a model provider (`antigravity-acp/*`) inside a third-party coding agent harness like Oh My Pi (OMP) is not permitted on consumer `oauth-personal` plans”。回复给出的合规替代是在 OMP 里用 Google AI Studio 的 Gemini API key 使用 Gemini。`omp acp` 是 OMP 作为 ACP server 的启动模式，不构成 Google 的授权。社区插件 `omp-antigravity-acp-provider` 自述不是 Google 或 OMP 的官方集成，改模型前缀不改变这一结论。

所以 OMP 里的 Opus 5.5 目前只有 Antigravity 订阅池这一条订阅路线，而这条路线在 OMP 中被官方回复明确排除；其余是 Cloud 另付费路线。

## 社区代理

| 项目 | 对接的池 | 目标模型自述 | 许可状态 |
|---|---|---|---|
| Mag1cFall/AIStudio2API | AI Studio 网页池 | README 列 `gemini-4-neon`，无 Opus 5.5 | 未找到 Google 对该网页代理的许可 |
| Mag1cFall/Gemini-Web2API | Gemini 应用聊天池 | README 列 Neon，工具调用靠提示词模拟 | 同上 |
| CJackHwang/AIstudioProxyAPI、FarisHijazi/gemini-web-api | 网页池 | 未明确声明 Neon ID | 同上 |
| router-for-me/CLIProxyAPI | Antigravity OAuth | registry 含 Opus 5.5 与 Neon | 2026-11-20 官方回复点名不允许 |
| Mag1cFall/Antigravity2API | Antigravity OAuth | README 列 Opus 5.5 与 Neon | 同用 Antigravity 登录，政策同样禁止 |

条款范围需要分开看。Antigravity 附加条款第 6 条与两次官方回复只确认适用于 Antigravity 登录、ACP harness 和 proxy。AI Studio 与 Gemini 应用的网页代理把消费者网页会话转成 API，其许可需按各服务条款分别核对；本次核对了 AI Studio 条款与 Google 通用条款，没有单独核对 Gemini 应用专属的第三方访问条款。所有社区项目的目标模型、WSL2 浏览器联动、工具调用与额度扣减均未实测。

## 前提与限制

- Gemini 帮助页的可用地区列表不含中国大陆；Antigravity 另有资格与地区要求。能连通不等于服务端批准使用。
- `$10` credits 只发给主订阅账号，家庭成员没有。
- Google One 可购买的 consumer AI credits 是另一套系统。官方原文：“Google One AI credits are a separate consumer credit system. They do not work in AI Studio and do not overlap with Google Cloud credits.” 这份余额不能用来接 OMP 的 Gemini API。
- Neon 在 Gemini API 的计费以付费 key 为准，订阅本身不是 API key。
- 未解决项：Opus 5.5 的 Cloud 动态价格行未取得；企业 Neon 的 Agent Platform 精确端点与地区未闭环；独立的 Code Assist 消费级 OAuth 池是否向 OMP 提供这两个模型，一手材料未证实。

## 证据边界

官方文档、论坛回复与 OMP 官方文档由一手直读；社区项目为固定提交 README、源码与 GitHub 元数据，属项目自述；本机只做静态读取（19.3.0 包、模型目录与非凭据配置字段），没有登录、没有模型推理、没有部署任何代理。兼容 API 到 `models.yml` 的拼接方式是 `[INFERENCE]`。

## See Also

- [Google Gemini API CLI 与 AI Pro 四池 Neon 渠道](google-gemini-api-cli-and-neon-channels.md) — 四个额度池、gemini-api CLI 与网页逆向代理
- [Antigravity 第三方客户端政策、执行范围与计费边界](antigravity-third-party-policy.md) — 条款第 6 条与论坛官方回复
- [Google Antigravity：套餐、模型、额度与地区](google-antigravity-plans-and-regions.md) — 档位与模型清单
- [Google AI 套餐权益目录：Pro 相对免费与 Plus 解锁什么](google-ai-pro-plan-benefits.md) — Pro 权益全清单
- [OMP `antigravity-cli`：Antigravity CLI 的 ACP provider](../omp-auth/antigravity-cli-acp-provider.md) — 内置 ACP provider 的接入机制
- [Google AI Studio Prepay 账单、月度 Credits 与 Spend Cap 边界](google-ai-studio-prepay-billing-and-spend-cap.md) — 赠金激活条件、spend cap 口径分歧与命令行查询边界
- [Nano Banana 3 与 noslop 提示词规则（minimaxir 实测笔记）](nano-banana-3-and-noslop-prompting.md) — 模型底座、定价、系统提示词越狱与 noslop 规则
