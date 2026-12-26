# AWS Quick2API 本机部署与模型路由实测

> Raw: [aws-quick2api 本机部署与模型路由实测](../../raw/aws-quick2api/2026-12-27-deployment-and-model-routing.md)
> Updated: 2026-12-27

## 部署形态

本机 `aws-quick2api`（commit `76aaf89`）本地构建（非 Docker）、Node v24.24.0，由 systemd 用户服务托管，仅监听 `127.0.0.1:3456`；账号经浏览器 OAuth 两步流程接入，写入 `pool-state.json`。

## 实测路由映射

OMP 侧配置的 4 个模型 ID 实际全部落到两个底层模型，第 5 档被拒：

| OMP 模型 ID | 实测路由 |
| --- | --- |
| `quick-fast` | `claude-haiku-5-5` |
| `quick-balanced` | `claude-sonnet-5` |
| `quick-smart` | `claude-sonnet-5`（`effort=high` 也不改变） |
| `quick-opus55` | `claude-sonnet-5`（`task_stream` 实验性通道，`effort=high` 也不改变） |
| `quick-advanced` | HTTP `403 model_not_available` |

## IP 出口地区不是 Opus 5.5 不可用的原因

用临时隔离的 mihomo+网关克隆进程分别把出口切到香港与美国 Virginia，两次 `quick-opus55` 均仍路由到 `sonnet-5`，未解锁 Opus 5.5。这排除了换个地区出口就能拿到 Opus 5.5 的猜测。

## 根因是服务端路由收紧（社区二手证据，非一手公告）

`aws-quick2api` 仓库 2026-12-09（`81dbb21`）与 2026-12-18（`40d8699`/v0.1.44）两次提交、及其 issue #33/#34，与 `magpie-aws-quick` issue #66，都指向 AWS Quick 在 2026-12 收紧了服务端模型路由，社区观察普遍只能拿到 haiku5.5 和 sonnet5。这是社区观察汇总，不是对 AWS Quick 官方公告的直接核实。

## OMP 侧接入事故：未声明 contextWindow/maxTokens 时默认回退 128000/16384

接入时 `~/.omp/agent/models.yml` 漏填这两项，OMP `custom-models.ts:137-138`（`finalizeCustomModel`）对不在内置参考表里的模型 ID 回退到硬编码默认值 `contextWindow: 128000`、`maxTokens: 16384`。但上游真实窗口是 `1,000,000`（`usage-ledger.json` 实测一笔 `quick-balanced` 请求输入达 206,695 tokens 仍 200 成功；`/v1/models` 同样上报 `context_length: 1000000`）。按 128000 判断导致一次 206K-207K tokens 的会话被提前压缩到 51K。补齐 `contextWindow: 1000000`、`maxTokens: 128000` 后解决。

## See Also

- [quick-opus55 首字延迟与批量吐出现象](task-stream-ttft-batching.md) — 同一部署下 `task_stream` 通道的延迟实测
- [SHOW_ROUTED_MODEL_IN_THINKING 注入机制](routed-header-injection-mechanism.md) — 本文路由结果在思考块里如何展示
- [native outpost client_tools 工具桥接](native-outpost-client-tools-bridge.md) — 同一网关的工具调用链路
