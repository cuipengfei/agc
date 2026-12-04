# OMP Advisor 备用链在长驻进程中失效：Provider 改名与模型注册表陈旧（推断）

> Source: 本机会话与日志取证（`~/.omp/logs/`、`~/.omp/agent/sessions/*/__advisor.default.jsonl`、`~/.omp/agent/config.yml`、`~/.omp/agent/models.yml`）；安装版 `@oh-my-pi/pi-coding-agent` 与 `@oh-my-pi/pi-ai` 19.4.3 源码直读；隔离探针 `/tmp/omp-advisor-registry-probe.ts`
> Collected: 2026-12-05
> Published: Unknown

## 问题

Advisor（`sensenova/glm-5.3`）触发 429 限流后，配置了备用链 `copilot-api/gpt-6.1-terra`，但某个会话中 Advisor 始终只记录 GLM 请求，没有一次 Terra 调用，并反复出现「连续失败三次丢弃 backlog」。

## 三份 Advisor 记录对照

会话 `01a241b7`（23:41 前后，provider 尚为 `c8787`）：

```json
{"timestamp":"2026-12-04T15:41:32.947Z","provider":"sensenova","model":"glm-5.3","stopReason":"error","errorMessage":"429 rpm exhausted (type=quota_exceeded_error param=8)"}
{"timestamp":"2026-12-04T15:41:46.572Z","provider":"c8787","model":"gpt-6.1-terra","stopReason":"stop","errorMessage":null}
```

当前会话 `01a241f5`（provider 已为 `copilot-api`）：

```json
{"timestamp":"2026-12-04T16:53:04.755Z","provider":"sensenova","model":"glm-5.3","stopReason":"error","errorMessage":"429 inference exceeds tpm/rpm limit (type=rate_limit_error param=RateLimitExceeded.EndpointTPMExceeded)","errorStatus":429,"errorId":135168}
{"timestamp":"2026-12-04T16:53:09.136Z","provider":"copilot-api","model":"gpt-6.1-terra","stopReason":"stop","errorMessage":null}
```

异常会话 `01a241bf`（ACP 调研）：所有 assistant 记录的 `provider` 均为 `sensenova`、`model` 均为 `glm-5.3`，无任何 `gpt-6.1-terra` 记录。其失败记录结构一致：

```json
{"timestamp":"2026-12-04T16:15:09.169Z","errorStatus":429,"errorId":135168,"toolCalls":0}
{"timestamp":"2026-12-04T16:15:26.524Z","errorStatus":429,"errorId":135168,"toolCalls":0}
{"timestamp":"2026-12-04T16:15:44.510Z","errorStatus":429,"errorId":135168,"toolCalls":0}
```

该会话被记录为「failed consecutively 3 times; dropping backlog」的时间点包括 00:15:44、00:16:35、00:30:55、00:48:20。

## 进程与配置时间线

`ps` 显示两个进程：

```text
    PID                  STARTED COMMAND
2139170 Fri Dec  4 23:40:48 2026 bun /home/cpf/.bun/bin/omp
2434215 Sat Dec  5 00:49:06 2026 bun /home/cpf/.bun/bin/omp
```

`stat` 显示两个配置文件在同一时刻被更新：

```text
2026-12-04 23:41:56.277994825 +0800 /home/cpf/.omp/agent/config.yml
2026-12-04 23:41:56.278365248 +0800 /home/cpf/.omp/agent/models.yml
```

`~/.omp/logs/omp.2026-12-04.2139170.log` 第 84–85 行（pid 2139170）：

```json
{"timestamp":"2026-12-04T23:41:56.538+08:00","level":"warn","pid":2139170,"message":"No models match pattern \"copilot-api/*\""}
{"timestamp":"2026-12-04T23:41:56.539+08:00","level":"warn","pid":2139170,"message":"No models match pattern \"copilot-api-chat/*\""}
```

同一进程启动阶段（23:40:50、23:40:54、23:40:57）只有 `kiro/*` 与 `typesafe-zen/*` 相关告警，没有 `copilot-api` 字样。

## 当前生效配置片段（`~/.omp/agent/config.yml`）

```yaml
retry:
  enabled: true
  maxRetries: 5
  baseDelayMs: 500
  maxDelayMs: 300000
  modelFallback: true
  fallbackChains:
    advisor:
      - copilot-api/gpt-6.1-terra
```

```yaml
modelRoles:
  advisor: sensenova/glm-5.3:low
```

`cfg://retry/fallbackRevertPolicy` 返回 `"cooldown-expiry"`，`cfg://retry/fallbackOn` 返回 `"any"`。

## 源码证据（19.4.3）

注册表在构造时同步加载模型配置：

```ts
// src/config/model-registry.ts:987-988
// Load config and cache-backed layers synchronously in the constructor.
this.#loadModels();
```

`refreshIfStale()` 只在 `models.yml` 的 mtime 变化时离线重载：

```ts
// src/config/model-registry.ts:1553-1556
if (this.#modelsConfigFile.getMtimeMs() !== this.#lastStaticLoadMtime) {
	await this.refresh("offline");
	changed = true;
}
```

模型选择器的 F5 走单 provider 刷新：

```ts
// src/ui/overlays/pickers/model-hub-state.ts:1046-1050
async #refreshProvider(providerId: string, refreshCommandCredentials = false): Promise<void> {
	try {
		if (refreshCommandCredentials)
			await this.registry.refreshProvider(providerId, "online", { refreshCommandCredentials: true });
		else await this.registry.refreshProvider(providerId, "online");
```

Advisor 恢复时按 provider/id 查找候选，找不到就跳过：

```ts
// src/session/session-advisors.ts:2390-2396
const resolved = resolveModelOverride([selector.raw], this.#host.modelRegistry, this.#host.settings);
const candidate = resolved.model ?? this.#host.modelRegistry.find(selector.provider, selector.id);
if (!candidate || modelsAreEqual(candidate, currentModel)) continue;
...
const apiKey = await this.#host.modelRegistry.getApiKey(candidate, advisor.providerSessionId, { signal });
if (!apiKey) continue;
```

失败批次在连续三次后丢弃：

```ts
// src/advisor/runtime.ts:1782-1791
this.#consecutiveFailures++;
if (this.#consecutiveFailures >= 3) {
	logger.warn("advisor failed consecutively 3 times; dropping backlog to prevent stall");
```

限流冷却常量为 30 秒：

```ts
// src/error/rate-limit.ts:17-18
const QUOTA_EXHAUSTED_BACKOFF_MS = 30 * 60 * 1000; // 30 min
const RATE_LIMIT_EXCEEDED_BACKOFF_MS = 30 * 1000; // 30s
```

历史重放检查只约束 provider 原生压缩历史：

```ts
// src/session/session-advisors.ts:2190-2194
#canReplayAdvisorHistory(advisor: ActiveAdvisor, model: Model): boolean {
	return advisor.agent.state.messages.every(
		message =>
			message.role !== "compactionSummary" ||
			canReplayRemoteCompaction((message as AdvisorCompactionSummaryMessage).preserveData, model),
	);
}
```

## 链解析验证（真实函数，离线）

```json
{"key":"advisor","candidates":["copilot-api/gpt-6.1-terra"]}
```

## 错误分类验证（真实 `AIError`，离线）

三种日志错误原文的分类结果一致：

```json
{"message":"429 inference exceeds tpm/rpm limit (type=rate_limit_error param=RateLimitExceeded.EndpointTPMExceeded)","usage":false,"transient":true,"retry":true,"reason":"RATE_LIMIT_EXCEEDED"}
{"message":"429 inference exceeds tpm/rpm limit (type=rate_limit_error param=RateLimitExceeded.EndpointRPMExceeded)","usage":false,"transient":true,"retry":true,"reason":"RATE_LIMIT_EXCEEDED"}
{"message":"429 rpm exhausted (type=quota_exceeded_error param=8)","usage":false,"transient":true,"retry":true,"reason":"RATE_LIMIT_EXCEEDED"}
```

## 隔离注册表探针

脚本 `/tmp/omp-advisor-registry-probe.ts` 使用真实 `AuthStorage.create(":memory:")` 与真实 `ModelRegistry`，临时目录中的 `models.yml` 先从 `old-probe` 改为 `new-probe`，`fetch` 直接抛错以禁止网络：

```ts
await writeFile(modelsPath, config("old-probe"));
const auth = await AuthStorage.create(":memory:");
const registry = new ModelRegistry(auth, modelsPath, {
	fetch: () => { throw new Error("诊断禁止网络请求"); },
});
assert.ok(registry.find("old-probe", "terra-probe"));
await writeFile(modelsPath, config("new-probe"));
const missingBeforeRefresh = registry.find("new-probe", "terra-probe") === undefined;
await registry.refresh("offline");
const foundAfterRefresh = registry.find("new-probe", "terra-probe") !== undefined;
```

运行输出：

```json
{"missingBeforeRefresh":true,"foundAfterRefresh":true,"networkRequests":0}
```

## 推断与未确定项

以下为推断或未确定项；现场记录本身不包含候选查找返回值。

- 历史长度：`#canReplayAdvisorHistory` 只检查 `compactionSummary` 的 provider 原生载荷，不按 token 数、`toolResult` 数或消息数量拒绝。这是源码事实；现场无候选检查日志，不能据此断定历史长度与失败无关。
- 冷却抑制：无法证明 Terra 在 23:41:56 后是否进入冷却期，也无法证明它被跳过。
- 已排除：限流不可恢复。三种 429 均被判为 `Transient`、`UsageLimit` 为 false。现场记录显示结构化失败保留（`stopReason: "error"`、`errorStatus: 429`、无 `toolCall`）。
- 同进程对照：`01a241b7` 在 23:41:56 改名之前的 15:41:46.572Z 有 `c8787/gpt-6.1-terra` 成功记录；`01a241bf` 自改名后无 Terra 记录。不能因此把「旧进程从未使用 Terra」当作事实。
