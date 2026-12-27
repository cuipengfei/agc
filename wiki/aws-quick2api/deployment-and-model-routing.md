# AWS Quick2API 本机部署与模型路由实测

> Raw: [aws-quick2api 本机部署与模型路由实测](../../raw/aws-quick2api/2026-12-27-deployment-and-model-routing.md); [Opus 可用性查证记录](../../raw/aws-quick2api/2026-12-27-free-tier-opus-access-audit.md); [OMP Magic Edit 增补四档实测（SenseNova / aws-quick-local）、回退链源码审计与上游 #23630 反馈](../../raw/omp-tools/2026-12-28-magic-edit-sensenova-aws-quick-and-fallback-audit.md)
> Updated: 2026-12-28

## 部署形态

本机 `aws-quick2api`（commit `76aaf89`）本地构建（非 Docker）、Node v24.24.0，由 systemd 用户服务托管，仅监听 `127.0.0.1:3456`；账号经浏览器 OAuth 两步流程接入，写入 `pool-state.json`。

## 实测路由映射

OMP 侧配置的 4 个模型 ID 实际全部落到两个底层模型，第 5 档被拒：

| OMP 模型 ID | 实测路由 |
| --- | --- |
| `quick-fast` | `claude-haiku-5-5`（Fast 关闭扩展思考） |
| `quick-balanced` | `claude-sonnet-5` |
| `quick-smart` | `claude-sonnet-5`（`effort=high` 也不改变） |
| `quick-opus55` | `claude-sonnet-5`（`task_stream` 实验性通道，`effort=high` 也不改变） |
| `quick-advanced` | HTTP `403 model_not_available`（网关分类） |

## 两个出口的任务流对照

用临时隔离的 mihomo+网关克隆进程分别把出口切到香港与美国 Virginia，两次 `quick-opus55` 均仍路由到 `sonnet-5`，未解锁 Opus 5.5。

## 服务端路由变化的社区记录

`aws-quick2api` 维护者在 issue #33 报告，多数档位在 `2026-12-18` 切到 `claude-sonnet-5`。issue #34 与 `magpie-aws-quick` issue #66 也有未命中 Opus 或只见 Haiku 与 Sonnet 的报告，发帖人没有提供足以跨套餐比较的记录。

所查 AWS 官方定价与套餐文档未列出 Opus 权益。付费 Plus / Max 或组织账号在 12 月下旬的实际模型仍待实测，详见 [AWS Quick 个人与组织账号的 Opus 可用性](free-tier-opus-access-audit.md)。

## OMP 侧接入事故：未声明 contextWindow/maxTokens 时默认回退 128000/16384

接入时 `~/.omp/agent/models.yml` 漏填这两项，OMP `custom-models.ts:137-138`（`finalizeCustomModel`）对不在内置参考表里的模型 ID 回退到硬编码默认值 `contextWindow: 128000`、`maxTokens: 16384`。但上游真实窗口是 `1,000,000`（`usage-ledger.json` 实测一笔 `quick-balanced` 请求输入达 206,695 tokens 仍 200 成功；`/v1/models` 同样上报 `context_length: 1000000`）。按 128000 判断导致一次 206K-207K tokens 的会话被提前压缩到 51K。补齐 `contextWindow: 1000000`、`maxTokens: 128000` 后解决。

## Magic Edit 适配实测（2026-12-28）

在 OMP Magic Edit 发现题基准中，`quick-balanced:low`（9/19，中位 23.48 秒，5.24 秒/次）与 `quick-fast:none`（10/20，中位 22.28 秒，5.38 秒/次）均在提前中止前因同一问题淘汰：20/20 次失败都已调用 `replace`，但在 `DONE` 前后附带说明文字未通过 `magic.ts` 的 `/^DONE[.!]?$/i` 校验并因重复纠错中止，叠加 5.24–5.38 秒单次延迟而不适配 Magic Edit，详见 [Magic Edit：主模型描述、辅助模型修改](../omp-tools/magic-edit.md)。

## See Also

- [quick-opus55 首字延迟与批量吐出现象](task-stream-ttft-batching.md) — 同一部署下 `task_stream` 通道的延迟实测
- [SHOW_ROUTED_MODEL_IN_THINKING 注入机制](routed-header-injection-mechanism.md) — 本文路由结果在思考块里如何展示
- [native outpost client_tools 工具桥接](native-outpost-client-tools-bridge.md) — 同一网关的工具调用链路
- [AWS Quick 个人与组织账号的 Opus 可用性](free-tier-opus-access-audit.md) — 套餐说明与路由证据
- [Claude 模型发布日期、公开评测与 Quick 路由](model-lineage-and-bench-positioning.md) — Sonnet 与 Haiku 的公开评测及本机设置
- [Magic Edit：主模型描述、辅助模型修改](../omp-tools/magic-edit.md) — `quick-fast` 与 `quick-balanced` 在 Magic Edit 中的 DONE 协议冲突实测
