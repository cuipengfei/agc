# 长驻 OMP 进程的模型注册表陈旧：Provider 改名后备用链可能失效

> Sources: 本机会话与日志取证, 2026-12-05; `@oh-my-pi/pi-coding-agent` 与 `@oh-my-pi/pi-ai` 19.4.3 源码直读, 2026-12-05
> Raw: [advisor-fallback-stale-registry](../../raw/omp-config/2026-12-05-advisor-fallback-stale-registry.md)
> Updated: 2026-12-05

## Overview

OMP 的 `ModelRegistry` 在进程启动时同步读取 `models.yml`。核对的运行期重载入口只有三个：打开模型列表触发的 `refreshIfStale()`（按 mtime 判断）、模型选择器中对单个 provider 的 F5 刷新、进程重启；代码里没有后台文件监听。因此 provider 改名后，长驻进程可能仍持有旧名字的模型集合。本次异常会话与此相符：配置在 `23:41:56` 从 `c8787` 改名为 `copilot-api`，同一进程随后告警 `No models match pattern "copilot-api/*"`，该进程的 ACP 会话 `01a241bf` 此后没有 Terra 记录，只有连续失败与批次丢弃。这条因果链由告警语义与源码推断，现场未记录候选查找的返回值。

## 注册表何时读取 `models.yml`

构造 `ModelRegistry` 时直接调用 `#loadModels()`，因此注册表的内容是进程启动那一刻的磁盘快照。

运行期有三条重新加载路径：

| 路径 | 触发条件 | 范围 |
|---|---|---|
| `refreshIfStale()` | 打开模型列表时比较 `models.yml` 的 mtime | 全场离线重载 |
| `refreshProvider(id, "online")` | 模型选择器中对 provider 按 F5 | 单个 provider |
| 进程重启 | 用户重启 omp | 全新构造 |

`refreshIfStale()` 的 mtime 判断是把磁盘状态带进内存的唯一自动入口；没有后台文件监听。

## 陈旧注册表的信号

同一进程的日志里出现该进程启动时没有的 provider 名，并且告警为：

```text
No models match pattern "copilot-api/*"
```

本次现场：pid `2139170` 于 2026-12-04 `23:40:48` 启动，启动阶段只有 `kiro/*` 与 `typesafe-zen/*` 相关告警；`23:41:56` 两个配置文件同时更新，同一条日志在 `23:41:56` 出现 `No models match pattern "copilot-api/*"` 与 `No models match pattern "copilot-api-chat/*"`。

告警来自 `resolveModelScope`，含义是某个 scope 模式在 `modelRegistry.getAvailable()` 中匹配不到聊天模型。配置写入与告警同刻是日志事实；把它解释为「设置侧已按新 `enabledModels` 解析、注册表仍是旧内容」属于推断。

## Advisor 备用链的失败链

1. 备用链配置为 `fallbackChains.advisor: [copilot-api/gpt-6.1-terra]`，主模型 `modelRoles.advisor: sensenova/glm-5.3:low`。
2. GLM 返回 429。错误被分类为 `Transient`，`UsageLimit` 为 false，但保留结构化失败记录（`errorStatus: 429`、`errorId: 135168`、无 `toolCall`），满足进入恢复流程的条件。
3. 按机制推断，Advisor 恢复解析候选时调用 `resolveModelOverride` 与 `modelRegistry.find("copilot-api", "gpt-6.1-terra")`；源码在该分支拿不到 candidate 时 `continue`。旧注册表缺少新 provider 名，因此候选会被跳过。现场没有记录这次查找的返回值。
4. 恢复失败后回落到等待或当前模型重试。AdvisorRuntime 连续三次失败即记录 `advisor failed consecutively 3 times; dropping backlog to prevent stall` 并丢弃批次。

对照证据：同一进程的另一会话 `01a241b7` 在改名前的 `15:41:46.572Z` 使用 `c8787/gpt-6.1-terra` 成功完成审查，`c8787` 是该 provider 的旧名；改名后的 ACP 会话 `01a241bf` 没有 Terra 记录。`00:49:06` 启动的新进程中，GLM 于 `16:53:04.755Z` 报 429 后 `copilot-api/gpt-6.1-terra` 于 `16:53:09.136Z` 成功回复。备用链配置与 429 分类在旧进程里同样成立，差异因此指向进程内状态或未记录的选择条件。

## 尚不确定的原因

- **历史长度**：`#canReplayAdvisorHistory` 只检查 `compactionSummary` 是否带 provider 原生载荷，不按 token 数、`toolResult` 数量或消息数拒绝。这是源码事实；现场没有候选检查日志，不能据此断定历史长度与失败无关。
- **冷却抑制**：没有日志能证明 Terra 在 `23:41:56` 后是否进入过冷却，也无法证明它被跳过。未确定。
- **已排除：限流错误不可恢复**。三种 429 原文都被分类为可重试的 `Transient`。

补充一条与诊断无关但容易误判的行为：`retry.fallbackRevertPolicy` 为 `cooldown-expiry` 时，成功切到 Terra 后，GLM 的限流冷却约 30 秒（`RATE_LIMIT_EXCEEDED_BACKOFF_MS = 30 * 1000`）结束就会切回 GLM；随后再次遇到 429 属于预期，不是切换失败。

## 恢复与规避

让承载目标会话的进程重新加载注册表：

- 重启该 omp 进程，再恢复原会话。
- 或在模型列表中打开对应 provider，触发 `refreshProvider`；`refreshIfStale()` 也会在 mtime 变化时重载。
- 新建会话不够：注册表属于进程，同一进程里新建的会话仍是旧注册表。

改名类操作的检查清单：

1. 改 `models.yml` 后，确认目标进程日志出现新 provider 名称的模型，而不是 `No models match pattern`。
2. 核对 Advisor 或其消费者的备用链是否使用新名字。
3. 需要立即生效时重启进程，并在重启后观察一次真实的限流切换。

## 证据边界

- 已核实：配置内容、日志时间线、三份 Advisor 记录的模型字段、`#loadModels()` 与 `refreshIfStale()` 的 mtime 判断、候选查找的 `continue` 分支、连续三次失败丢弃批次。
- 已用真实 `ModelRegistry` 隔离验证：provider 改名后刷新前找不到新名字，`refresh("offline")` 后能找到，零网络请求。
- 未核实：ACP 会话中候选查找是否真的因注册表缺少 `copilot-api` 而失败，以及旧进程重启后下一次真实 429 的切换行为。现场只证明同一进程的 ACP 会话没有 Terra 记录，改名前的另一会话与改名后的新进程都有 Terra 成功记录。

## See Also

- [OMP advisor fallback 链解析与 web 角色 effort 层级坑](advisor-web-fallback-chain.md)
- [OMP retry 预算与 fallback 链语义](retry-budget-and-fallback-chain-semantics.md)
- [OMP 本机 provider 端点切换与 openai-codex 移除](local-provider-endpoint-switch.md)
