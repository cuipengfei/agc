# AWS Quick 个人与组织账号的 Opus 可用性

> Sources: AWS Quick 定价、FAQ 与用户指南；本机 aws-quick2api 源码与用量账本；kuk-888/aws-quick2api 与 httpdone/magpie-aws-quick 维护者及用户报告；2026-12-27 公开检索
> Raw: [Opus 可用性查证记录](../../raw/aws-quick2api/2026-12-27-free-tier-opus-access-audit.md); [本机部署与出口对照](../../raw/aws-quick2api/2026-12-27-deployment-and-model-routing.md)
> Updated: 2026-12-27

所查 AWS Quick 官方文档未承诺个人档位使用 Claude Opus。本机个人账号的 Smart 与任务流样本都跑在 Sonnet 5；本轮公开检索也未找到近期同时标明账号套餐与实际服务模型的 Opus 成功案例。单凭升级 Plus 或 Max 不能预期拿到 Opus。

## 账号套餐与证据范围

| 账号 | 官方文档与当前证据 |
| --- | --- |
| 个人 Free | 定价与套餐文档未列出 Opus 权益。试用结束后的 Free 账号缺少近期带模型 ID 的样本。 |
| 新账号的 Plus 试用 | 新注册个人账号有 30 天 Plus 试用。早期用户看到过 Smart 的 Opus 菜单文案；一些社区报告称曾实际命中，所用套餐或原始模型日志不完整。 |
| 付费 Plus / Max | 所查定价与聊天指南未承诺 Opus；本轮未找到近期付费账号的可核对路由样本。 |
| 组织账户 | Quick Automate 支持配置自有 Bedrock 模型，按 Bedrock 单独计费。该入口与 Quick 个人聊天的模型路由分开。 |

官方聊天指南把 Fast、Balanced、Smart 描述为响应模式。Research、Flows、定时任务也没有公布固定的模型映射。本次未实测官方界面的这些入口，也未读取本机账号的实时套餐与试用状态。

## 历史记录与本机样本

- `2026-12-03`：`aws-quick2api` 的任务流文档报告，当时通常观察到 `us.anthropic.claude-opus-5-5`。被测账号的套餐未注明。
- `2026-12-18`：维护者在 issue #33 报告多数档位切到 `claude-sonnet-5`；v0.1.44 的说明改为由服务端动态路由。随后 issue #34 和 Magpie issue #66 也有请求未命中 Opus 的反馈，报告没有完整的套餐与模型日志。
- 本机同一账号通过香港与美国 Virginia 两个出口测试，`quick-opus55` 两次都落到 Sonnet 5。给 Smart 或任务流显式设置 `effort=high` 的样本也没有命中 Opus。
- 本机 Advanced 请求未得到模型结果。`403 model_not_available` 是网关对 Advanced 未被前置规则分类的上游致命事件所做的转换。Magpie issue #23 另记录 Lite 试用号的 Advanced 权益限制；它的网关可回退到 Smart，返回成功只表明回退请求成功。

## 怎么判定一条成功案例

同时记录请求日期、账号套餐或试用状态、使用入口，以及同一轮上游用量事件里的 `served_model_id` / `resolved_model_id`。`quick-opus55` 等网关别名、界面菜单文案与流式首包的预估标签都不足以确认这一轮用了哪个模型。

本轮查了 AWS 官方站、公开网关的提交和 issue、中英文用户报告；[原始查询记录](../../raw/aws-quick2api/2026-12-27-free-tier-opus-access-audit.md#e-反方查询记录)保留了检索词和返回条数。早期报告与本机部署都不能给其他账号定性，付费档和官方 Research / Flows 的实际模型仍待实测。

## See Also

- [aws-quick2api 本机部署与模型路由实测](deployment-and-model-routing.md) — 本机账号的路由和网关版本
- [Claude 模型发布日期、公开评测与 Quick 路由](model-lineage-and-bench-positioning.md) — Sonnet、Haiku 版本与评测条件
- [quick-opus55 首字延迟与批量吐出现象](task-stream-ttft-batching.md) — 同一任务流通道的延迟实测
