# omp pass 与 OpenCode Go 套餐对比

> Sources: `https://pass.omp.sh/` 与 omp v19.8.0/v19.8.2、2026-12-18; OpenCode Go 官方文档与 Console 页, 2026-12-18; Stencil Terms of Service, 2026-12-18
> Raw: [fal 收购与 omp pass 摘录](../../raw/omp/2026-12-18-fal-acquires-stencil-labs-and-omp-pass.md); [Spotlight 拒绝与额度冲突](../../raw/omp/2026-12-18-spotlight-access-refusal-and-quota-conflict.md); [OpenCode Go 套餐与规则摘录](../../raw/opencode/2026-12-18-opencode-go-plans-and-quota-rules.md)
> Updated: 2026-12-18

## Overview

两者不是同一路线：omp pass 把少数前沿闭源旗舰（Opus 5.5、Astra 6.3、Gemini 4 Neon）与 DeepSeek V4.1 Flash 及 OMP 原生 Spotlight/Jev/Web Search/Delta Tunnel 打包，深度绑定 OMP 且低价要求季付；OpenCode Go 用 `$10/month` 起步提供 31 个以开源为主的模型，共享额度池规则透明且跨客户端使用。选择取决于你缺的是顶配旗舰与 OMP 工作流增强，还是便宜量大的开源模型池与跨工具通用。

## 主对比表

| 维度 | omp pass | OpenCode Go |
| --- | --- | --- |
| 入门价格 | Core `$9.89`/月（3-month term `$29.67`）或月付 `$14.99` | Go `$10/month`（3 months `$28.50`） |
| 中高档位 | Pro `$49.89`/月（`$149.67` 季付）或 `$64.99`；Max `$98.99`/月（`$296.97` 季付）或 `$124.99` | Go Plus `$40/month`；Teams `$20/member/month` |
| 标称额度 | Core `$60`；Pro `$350`；Max `$1,000`（季付折合月价杠杆约 6x/7x/10x） | 共享池；按模型月额加权，5h 用 20% 月额，周用 50%；有模型的月额到 `$200`/`$400` |
| 前沿闭源旗舰 | Opus 5.5、Astra 6.3、Gemini 4 Neon | 无；只有 Claude Haiku 5.5、GPT-5.6 Luna、GPT-6 Luna、Gemini 4 Argon 等 |
| 主力开源模型 | DeepSeek V4.1 Flash（Stencil 自建、400+tokens a second 口号、ZDR 声明） | 31 models，含 DeepSeek V4.1 Flash 1214、GLM-5.3/5.4、Kimi K3/K3.1 Pro、Qwen4 Max、MiniMax M4 等 |
| OMP 原生能力 | Spotlight、Jev、Web Search、Delta Tunnel；Spotlight 每档均有但默认关闭，可经凭证/网关接入 | 无 Spotlight/Delta Tunnel；OpenCode 自身有按模型的决策/路由工具 |
| 额度透明度 | 5-hour 与 weekly 窗口存在，但比例/分配规则未公开，`[unknown]` | 明确 5h=20%、weekly=50%（周一 00:00 UTC）、月重置；`/v1/usage` 返回 rolling/weekly/monthly |
| 超额与兜底 | 页面称 flat pricing 无额外收费；额度用尽后的具体行为以服务端/条款为准 | Extra Usage 可扣 Console 余额；享受免费模型兜底 |
| 退款 | 条款：已付费用默认不退款，法律强制除外 | 14 天内、用量 ≤ 5% 全退，5%–50% 按比例，每年一次 |
| 跨客户端 | 主要在 OMP 内使用；`sk-omp-…` 是 Stencil 凭据 | 要求 User-Agent 与 `x-opencode-session`；验证列表含 OpenCode、Hermes、Claude Code、Codex、Pi 等 |
| 数据条款 | 默认可能用 Content 改进/训练模型（可 opt out）；第三方模型各自留存；只对自建 DeepSeek V4.1 Flash 明确 ZDR | 多模型 0 days；部分 30/55 days；DeepSeek ZDR 当前有效期至 December 31, 2026 |
| 主要风险 | 上线首日缺实测；季付门槛+不退款；限额与 41% Spotlight 节省未独立验证；Spotlight 额度说法有冲突 | 没有顶配闭源旗舰；共享池下用完一个重模型会挤占整个池 |

## 购买判断

- **优先选 omp pass**：你日常主力就是 OMP，需要在一个订阅里同时摸到 Opus 5.5、Astra 6.3、Gemini 4 Neon 和高速 DeepSeek V4.1 Flash，或者重度依赖 Spotlight 的上下文裁剪。若原本就在旗舰模型上花 $100–$200/月，Max 的标称 `$1,000` 额度杠杆高。但刚发布不到一天，稳妥做法是先花 `$14.99` 月付 Core 实测 5h/weekly 窗口与 Spotlight 实际省多少 token，再决定是否季付升级。
- **优先选 OpenCode Go**：预算固定在 `$10/month`，主要跑 DeepSeek V4.1 Flash/GLM-5.3/Kimi K3.1 Pro 一类开源模型，或者同时换用多个 agent（OpenCode、Claude Code、Codex、Pi 等），并看重透明额度、免费兜底与 14 天退款。
- **已有旗舰通道时**：如果现有 Copilot/公司渠道/自有闭源订阅已经覆盖旗舰，为了“四模型合一”买 Pro/Max 不划算；可仅用 OpenCode Go 补便宜开源池，或者为 Spotlight 的门票价值试月付 Core。

## 未消解冲突与证据边界

> **Status: Disputed**
> omp pass 的 Spotlight 在订阅额度用尽后是否仍可用，两方说法未对齐：Can Bölük 在 X 回复 `Will spotlight work even after we run out of tokens for our subscription?` 为 `yes!`，但 omp v19.8.2 release notes 把 `you're out of credit` 列为 Stencil Cloud 拒绝 Spotlight 并暂停数小时的原因之一。同一线程 `@monsieurbarti` 还追问 `Any idea why it says that when I'm clearly subscribed and using my account through oauth?`。详见 [Spotlight 拒绝与额度冲突](../omp/spotlight-relevance-scoring.md)。

- 厂商宣传数字（41% token 节省、400+tokens a second、Creative Coding 10x growth）均未独立实测。
- 未实际购买 omp pass，未测 5-hour/weekly 窗口比例和真实推理速度；OpenCode Go 的模型限额来自官方 Console 与文档，未逐模型执行调用验证。
- `STENCIL_CLOUD_URL` 是部署 origin 覆盖点而非公共 API 标准，只有与 Stencil Cloud 兼容的部署或 `omp auth-gateway` 才能承接；不要期待外部第三方实现该私有协议。

## See Also

- [fal 收购 Stencil Labs 与 omp pass](../omp/omp-pass-subscription-and-fal-acquisition.md)
- [Stencil Spotlight：工具输出的相关性评分](../omp/spotlight-relevance-scoring.md)
- [OpenCode Go 套餐、共享额度与跨客户端规则](../opencode/opencode-go-plans-and-shared-allowance.md)
- [2026 年 12 月前沿编码模型三维度多源对比](frontier-coding-models-2026-12-comparison.md)
