# aws-quick2api 本机部署与模型路由实测

> Source: 本机 `aws-quick2api`（commit `76aaf89`）部署会话；`omp models --json`；`usage-ledger.json`；隔离出口对照实验；`aws-quick2api` 仓库 commits `81dbb21`(2026-12-09)、`40d8699`/v0.1.44(2026-12-18)，issues #33 #34；`magpie-aws-quick` issue #66
> Collected: 2026-12-27
> Published: Unknown

## 部署形态

本机通过 Node v24.24.0 本地构建（非 Docker，按用户要求）部署 `aws-quick2api`，由 `~/.config/systemd/user/aws-quick2api.service` 托管，仅监听 `127.0.0.1:3456`。账号接入走浏览器 OAuth 两步流程（`http://127.0.0.1:3456/dashboard`），登录后账号自动写入 `pool-state.json`。`GATEWAY_TOKEN` 与 OMP 侧 `AWS_QUICK2API_KEY` 同值同步。

## 实测路由映射（4 档 + 1 个拒绝档）

| OMP 模型 ID | 实测路由到的底层模型 |
| --- | --- |
| `quick-fast` | `claude-haiku-5-5` |
| `quick-balanced` | `claude-sonnet-5` |
| `quick-smart` | `claude-sonnet-5`（即使 `effort=high` + 高难度提示词） |
| `quick-opus55` | `claude-sonnet-5`（`task_stream` 实验性通道；即使 `effort=high` + 高难度提示词） |
| `quick-advanced` | HTTP `403 model_not_available`（未接入 OMP） |

## 隔离出口对照实验（排除 IP 地区因素）

用临时隔离的 mihomo + 网关克隆进程（独立端口 17897/13456，测后已清理，未保留节点入口/名称/出口地址）分别把出口切到香港与美国 Virginia（`agy` 组节点），两次请求 `quick-opus55` 仍然路由到 `sonnet-5`，未解锁 Opus 5.5。**结论：IP 出口地区不是 Opus 5.5 不可用的原因。**

## 根因推断（社区旁证，非一手证据）

`aws-quick2api` 仓库 commit `81dbb21`（2026-12-09）与 `40d8699`/v0.1.44（2026-12-18）、issue #33、#34 记录了 2026-12 的服务端路由收紧；`magpie-aws-quick` issue #66 同期报告"目前只能拿到 haiku5.5 和 sonnet5"。这些是社区二手记录，未直接核实 AWS Quick 官方公告。

## OMP 侧 contextWindow/maxTokens 未声明时的默认回退（接入时的真实事故）

接入 OMP 时 `~/.omp/agent/models.yml` 的 `aws-quick-local` 四个模型最初未声明 `contextWindow`/`maxTokens`。OMP 源码 `/home/cpf/code-inside/oh-my-pi/packages/coding-agent/src/config/custom-models.ts:137-138`（`finalizeCustomModel` 函数）：

```
contextWindow: resolvedModel.contextWindow ?? reference?.contextWindow ?? (options.useDefaults ? 128000 : null),
maxTokens: resolvedModel.maxTokens ?? reference?.maxTokens ?? (options.useDefaults ? 16384 : null),
```

这几个模型 ID（`quick-balanced` 等）不在 OMP 内置参考表（`getBundledModelReferenceIndex()`）里，因此 `reference` 为空，最终回退到硬编码默认值 `contextWindow: 128000`、`maxTokens: 16384`。`omp models --json` 实测当时四个 `aws-quick-local` 选择器均显示 `"contextWindow": 128000`、`"maxTokens": 16384`。

但 `usage-ledger.json` 的真实请求记录（`src/core/turn-protocol-state.ts:203` 仅在上游 `turn_usage.context_window > 0` 时写入）显示上游真实窗口是 `1,000,000`，一笔 `quick-balanced` 请求输入达 `206,695` tokens（`contextPercent: 20.9`）仍 HTTP 200 成功。本机 `http://127.0.0.1:3456/v1/models` 同样为这四个模型上报 `context_length: 1000000`、`max_input_tokens: 1000000`（定义于 `src/services/model-catalog.ts:411-442`）。

由于 OMP 侧按 128000 的窗口判断，一次已达 206K-207K tokens 的会话被判定为超限，触发了一次将上下文从 209K 压缩到 51K 的自动压缩。修复方式：在 `~/.omp/agent/models.yml` 的 `aws-quick-local.models` 下为四个模型补上 `contextWindow: 1000000`、`maxTokens: 128000`（后者对齐 OMP 内置 `claude-sonnet-5-5` 规格），`omp models --json` 验证后四个选择器均变为 `"contextWindow": 1000000`、`"maxTokens": 128000`。
