# OMP Compaction 阈值解析机制

> Sources: OMP upstream source code（本地树 HEAD 73a11421fe，v18.2.11-58）；OMP 19.8.15 客户端与 Gemini Web2API v4.37.0 日志对账，2026-12-29
> Raw: [Compaction 阈值与 Shake 机制源码取证](../../raw/omp-config/2026-10-01-compaction-threshold-and-shake-mechanics.md); [8787 实测 limits 与 maxTokens 调整](../../raw/copilot-gateway/2026-10-01-v1-models-live-limits.md); [aws-quick2api 本机部署与模型路由实测](../../raw/aws-quick2api/2026-12-27-deployment-and-model-routing.md); [Gemini Web2API 续接失败与压缩对账](../../raw/ai-coding-agents/2026-12-29-gemini-web2api-compaction-and-continuation.md)
> Updated: 2026-12-29

## 结论

auto-compact 阈值的基数只有模型的 `contextWindow`。自定义 provider 模型定义里的 `maxTokens`（输出上限）不进阈值计算；它只约束单次响应长度。

## 阈值三模式（resolveThresholdTokens，compaction.ts:389-413）

入参是 `(contextWindow, settings)`，按优先级：

1. `compaction.thresholdTokens > 0`：固定值，clamp 到 `[1, contextWindow - 1]`。
2. `compaction.thresholdPercent > 0`：`floor(contextWindow × percent/100)`，percent clamp 到 [1, 99]。
3. 两者均为默认 -1：`contextWindow − resolveBudgetReserveTokens(...)`。

reserve 规则：`max(floor(contextWindow × 0.15), reserveTokens ?? 16384)`；reserve 未显式配置且默认值相对小窗口不可行时退回比例 reserve `max(1, floor(contextWindow × 0.15))`。`DEFAULT_RESERVE_TOKENS = 16384`。

## 默认值变迁

settings-schema 当前默认 `thresholdPercent: -1`、`thresholdTokens: -1`（默认走 reserve 模式）。2026-09-06 的取证记录 thresholdPercent 默认 85；该默认值已被 -1 取代（见 [内置 slash 命令](builtin-slash-commands.md) 十问补遗第 2 条的 Outdated 标注）。

## `maxTokens` 在 compaction 里的唯一角色

`compaction.ts` 中出现的 `maxTokens` 全部是**摘要生成自身的输出预算**：`min(floor(0.8 × reserveTokens), MAX_SUMMARY_TOKENS)`，`MAX_SUMMARY_TOKENS = 16384`（与 DEFAULT_RESERVE_TOKENS 同值）。摘要输入预算按 `floor(model.contextWindow × 0.8) − 摘要预算` 计算，同样不读 `model.maxTokens`。

## 配置含义

- `contextWindow` 配小了，阈值基数、可用性判断整体偏小。例：实际 1050000 的窗口配成 272000，reserve 模式下 reserve = max(floor(272000×0.15), 16384) = 40800，阈值 = 272000 − 40800 = 231200，窗口约四分之一处就开始压。
- `maxTokens` 配错不影响何时压，只影响单次输出上限与摘要预算等派生值。

## 第二个同类教训：未声明时的默认回退值

自定义 provider 模型若完全不声明 `contextWindow`/`maxTokens`，且模型 ID 不在 OMP 内置参考表中，`custom-models.ts:137-138`（`finalizeCustomModel`）会回退到硬编码默认值 `contextWindow: 128000`、`maxTokens: 16384`。实例：`aws-quick2api` 接入 OMP 时漏填这两项，上游真实窗口是 1,000,000（`usage-ledger.json` 实测请求达 206,695 tokens 仍 200 成功），但 OMP 按 128000 判断，导致一次 207K tokens 的会话被提前压缩到 51K。补齐 `contextWindow: 1000000`/`maxTokens: 128000` 后解决。详见 [aws-quick2api 本机部署与模型路由实测](../aws-quick2api/deployment-and-model-routing.md)。

## 反代拒绝超长请求时，低于阈值也会压缩

OMP 19.8.15 的 Gemini Web 会话显示 `190K→55K` 时，常规阈值仍为 `943,718` tokens。反代续接失败后尝试重发历史，首条消息超过它的 `700,000` 字节限制；OMP 收到 `context_length_exceeded`，随后压缩重试。诊断时先看压缩前一轮的 provider 错误，再决定查模型窗口配置还是反代限制。详见 [Gemini Web2API：OMP 提前压缩、续接失败与 Responses 切换](../gateway-maintenance/gemini-web2api-compaction-and-responses.md)。

## See Also

- [OMP Compaction Model 与 Thinking Level](compaction-model.md) — 谁压、thinking 从哪来
- [OMP Shake 机制](../omp-slash-commands/shake-mechanics.md) — 无 LLM 的外科式裁剪
- [OMP 配置语义手册](config-semantics.md) — compaction 各开关的触发条件
- [GPT-5.6 Luna 真实规格](../copilot-gateway/gpt-5.6-luna-specs.md) — contextWindow 配总窗口的教训出处
- [aws-quick2api 本机部署与模型路由实测](../aws-quick2api/deployment-and-model-routing.md) — 未声明 contextWindow 时默认回退 128000 的实例
