# OMP retry 预算与 fallback 链语义：19.4.0 源码与官方文档摘录

> Source: 本机安装包 `@oh-my-pi/pi-coding-agent` 19.4.0 源码（`~/.bun/install/global/node_modules/@oh-my-pi/pi-coding-agent/src/`）；本地 checkout `/home/cpf/code-inside/oh-my-pi/docs/non-compaction-retry-policy.md`；本机 `cfg://retry`、`cfg://modelRoles`、`cfg://retry/fallbackChains`、`~/.omp/agent/config.yml`（2026-12-01）
> Collected: 2026-12-01
> Published: Unknown（安装包版本 19.4.0；源码文件时间 2026-11-30）

## 1. `retry.*` 默认值（安装包 19.4.0 `src/session/settings.ts`）

```ts
export const cfgRetryEnabled = register({ id: "retry.enabled", type: "boolean", default: true });

export const cfgRetryMaxRetries = register({
	id: "retry.maxRetries",
	type: "number",
	default: 10,
	ui: {
		tab: "model",
		group: "Retry & Fallback",
		label: "Retry Attempts",
		description: "Maximum retry attempts on API errors",
		options: [
			{ value: "1", label: "1 retry" },
			{ value: "2", label: "2 retries" },
			{ value: "3", label: "3 retries" },
			{ value: "5", label: "5 retries" },
			{ value: "10", label: "10 retries" },
		],
	},
});

export const cfgRetryBaseDelayMs = register({ id: "retry.baseDelayMs", type: "number", default: 500 });

export const cfgRetryMaxDelayMs = register({
	id: "retry.maxDelayMs",
	type: "number",
	default: 5 * 60 * 1000,
	ui: {
		tab: "model",
		group: "Retry & Fallback",
		label: "Max Retry Delay",
		description:
			"Maximum wait between retries, in ms. When the retry would wait longer and no credential or model fallback succeeds, the request fails fast instead of sleeping (e.g. 3-hour Anthropic rate-limit windows). 0 disables the ceiling.",
	},
});

export const cfgRetryWaitForUsageReset = register({
	id: "retry.waitForUsageReset",
	type: "boolean",
	default: false,
	ui: {
		tab: "model",
		group: "Retry & Fallback",
		label: "Wait For Usage Reset",
		get description() {
			return `Usage-limit waits within retry.maxDelayMs are already allowed. Enable this to also wait past that cap when the provider reports a reset time, such as a 5-hour or weekly quota window. Waits are abortable (${formatKeyHint("escape")}) but also hold subagents, so leave off for unattended runs.`;
		},
	},
});

export const cfgRetryModelFallback = register({
	id: "retry.modelFallback",
	type: "boolean",
	default: true,
	ui: {
		tab: "model",
		group: "Retry & Fallback",
		label: "Retry Model Fallback",
		description:
			"Allow retry recovery to switch to models in retry.fallbackChains after provider errors. Independent of Auto-Promote Context",
	},
});

export const cfgRetryFallbackOn = register({
	id: "retry.fallbackOn",
	type: "enum",
	values: ["any", "usage-limit", "except-usage-limit"] as const,
	default: "any",
	ui: {
		tab: "model",
		group: "Retry & Fallback",
		label: "Fallback Trigger",
		description: "Which failed requests may switch to a configured fallback model",
		options: [
			{ value: "any", label: "Any error", description: "Every provider error may switch models" },
			{
				value: "usage-limit",
				label: "Usage limits only",
				description: "Switch only on a usage limit; retry other errors on the same model, then surface them",
			},
			{
				value: "except-usage-limit",
				label: "All but usage limits",
				description: "Wait out or surface a usage limit; switch on other errors",
			},
		],
	},
});

export const cfgRetryRateLimitWalksChain = register({
	id: "retry.rateLimitWalksChain",
	type: "boolean",
	default: false,
	ui: {
		tab: "model",
		group: "Retry & Fallback",
		label: "Rate Limit Walks Chain",
		description:
			"On a rate limit, do not hold the retry.fallbackChains walk for a turn whose thinking is signed by the failing model. Off (the default), such a turn keeps retrying the rate-limited model until retry.maxRetries is spent before the chain is reached.",
	},
});

export const cfgRetryUsageAwareFallback = register({
	id: "retry.usageAwareFallback",
	type: "boolean",
	default: false,
	ui: {
		tab: "model",
		group: "Retry & Fallback",
		label: "Usage-Aware Fallback",
		description:
			"Use reliable coding-plan quota reports to prefer same-provider accounts, then configured fallback models, before a hard usage limit. Ordinary configured API keys are excluded.",
	},
});

export const cfgRetryFallbackChains = register({
	id: "retry.fallbackChains",
	type: "record",
	default: EMPTY_STRING_ARRAYS_RECORD,
	ui: {
		tab: "model",
		group: "Retry & Fallback",
		label: "Retry Fallback Chains",
		description:
			'JSON object mapping model roles, model selectors ("provider/model-id"), or provider wildcards ("provider/*") to ordered fallback selectors, e.g. {"default":["openai/gpt-4o-mini"],"google/*":["google-vertex/*"]}. Model-oriented keys apply whenever that model/provider is active, regardless of role; a "provider/*" entry keeps the failing model\'s id and swaps the provider. An id-prefixed wildcard ("openrouter/google/*") re-prefixes the failing model\'s bare id (google/gemini-x -> openrouter/google/gemini-x) and, used as a key, matches only that provider\'s ids under the prefix. A fallback entry may carry an explicit thinking suffix ("provider/model:low", ":high", ":max", ":off"); a bare entry inherits the failing turn\'s effort, and "provider/*" entries always inherit.',
	},
});

export const cfgRetryFallbackRevertPolicy = register({
	id: "retry.fallbackRevertPolicy",
	type: "enum",
	values: ["cooldown-expiry", "never"] as const,
	default: "cooldown-expiry",
	ui: {
		tab: "model",
		group: "Retry & Fallback",
		label: "Fallback Revert Policy",
		description: "When to return to the primary model after a fallback",
		options: [
			{
				value: "cooldown-expiry",
				label: "Cooldown expiry",
				description: "Return to the primary model after its suppression window ends",
			},
			{ value: "never", label: "Never", description: "Stay on the fallback model until manually changed" },
		],
	},
});
```

## 2. TurnRecovery 的预算与重置（安装包 19.4.0 `src/session/turn-recovery.ts`）

> 代码块为源码节选；方法体片段统一去掉最外层一个缩进以避免横向滚动，标识符、关键字和数值保持源码原文。

```ts
const GENERIC_ABORT_MAX_RETRIES = 2;
```

```ts
	// All attempts on the current model are spent. Don't fail yet: the
	// fallback chain below gets one last consult. Credential rotation can
	// consume the entire budget without the fallback branch ever running
	// (every rotation sets switchedCredential and skips it), so without
	// this last resort a provider-wide usage cap never fails over to the
	// configured chain.
	const maxRetries = this.#isBoundedThinkingStreamClose(message)
		? Math.min(retrySettings.maxRetries, 1)
		: retrySettings.maxRetries;
	const errorMessage = message.errorMessage || "Unknown error";
	const id = this.#classifyRetryMessage(message);
	// The transport already spent this model's retry budget on the status:
	// no same-model replay, but the fallback chain still gets its turn.
	const transportRetriesExhausted = AIError.is(id, AIError.Flag.RetriesExhausted);
	const retryBudgetExhausted =
		transportRetriesExhausted ||
		this.#retryAttempt > maxRetries ||
		this.#genericAbortStreak > GENERIC_ABORT_MAX_RETRIES;
```

```ts
	if (
		!staleOpenAIResponsesReplayError &&
		!switchedCredential &&
		!stripDemotedReasoning &&
		!resampleMidStreamRefusal &&
		currentSelector
	) {
		// The retry budget bounds same-model retries against a failing provider. A
		// classifier refusal is not that: retrying the same model reproduces a refusal
		// of the request itself (the mid-stream kind is resampled above), and
		// the next model in the chain is one request away and often answers. Stopping
		// the walk at the budget ends the turn with models left untried.
		//
		// The budget was also what terminated the walk: `retryFallbackChainKeys`
		// consults the current model's own chain as well as the pinned one, so chains
		// that name each other alternate rather than loop in place, and every hop used
		// to spend an attempt. The walk is bounded here instead — a refusal visits any
		// one model at most once per turn, so A -> B -> A terminates whatever the
		// chains say.
		const refusalWalkKey = this.#refusalWalkKey(currentSelector);
		const refusalWalkRepeats = classifierRefusal && this.#refusalWalkTried.has(refusalWalkKey);
		if (
			allowModelFallback &&
			retrySettings.modelFallback &&
			retryFallbackAdmits(retrySettings.fallbackOn, AIError.is(id, AIError.Flag.UsageLimit)) &&
			!staleUsageLimit &&
			!thinkingLoop &&
			!sameModelSteerReplay &&
			(!waitForSiblingCredential || billingCap) &&
			!refusalWalkRepeats &&
			!this.#isFirstAttemptMidStreamSocketDrop(message, id, retryBudgetExhausted)
		) {
			...
			switchedModel = await this.#tryRetryModelFallback(currentSelector, message, {
				...
				sameModelRetryAvailable:
					!retryBudgetExhausted &&
					!sourceRateLimited &&
					!classifierRefusal &&
					!accountPolicyDenial &&
					!(
						(options?.fireworksFastFallback || options?.hardErrorFallback) &&
						!this.isRetryableError(message)
					) &&
					!billingCap &&
					!exceedsDelayCap(
						usageLimitWaitMs === undefined && parsedRetryAfterMs && parsedRetryAfterMs > delayMs
							? parsedRetryAfterMs
							: delayMs,
					),
			});
		}
```

```ts
	if (retryBudgetExhausted && staleUsageLimit) {
		// The spent attempts and their backoff belong to the replaced provider.
		// Give the selected model its first request without inheriting the old
		// provider's fail-fast cap or reset window.
		this.#retryAttempt = 1;
		delayMs = 0;
	} else if (retryBudgetExhausted) {
		if (!switchedModel && !switchedCredential) {
			const attempt = this.#retryAttempt - 1;
			// A transport-exhausted failure was never retried here; its own message already says what happened.
			message.errorMessage =
				transportRetriesExhausted && attempt === 0
					? terminalError
					: `Retry budget exhausted after ${attempt} ${attempt === 1 ? "retry" : "retries"}: ${terminalError}`;
			await this.#closeRetrySaga(
				{ success: false, attempt, finalError: terminalError },
				{ terminalTurn: message, retryErrors: { status: "superseded" } },
			);
			return false;
		}
		// A fallback model gets a fresh retry budget. Credential rotation
		// instead keeps the cumulative attempt count while bypassing the
		// same-route budget: every distinct account must be tried first.
		if (switchedModel) {
			this.#retryAttempt = 1;
			this.#genericAbortStreak = 0;
		}
	}
```

`isRetryableError` 的 replay-safety 检查：

```ts
	const replaySafeUnexecutedTools =
		(this.isClassifierRefusal(message) ||
			AIError.is(id, AIError.Flag.MalformedFunctionCall) ||
			AIError.retriable(id)) &&
		this.#unexecutedToolCallsReplaySafe(message);
	if (this.#hasReplayUnsafeOutput(message) && !replaySafeUnexecutedTools) return false;
```

`isRetryableError` 对 transport 耗尽标记的特别放行：

```ts
	if (AIError.is(id, AIError.Flag.AccountPolicy) || this.isClassifierRefusal(message)) return true;
	// Admitted only so the retry handler can walk the fallback chain; it treats the
	// flag as this model's spent budget and never replays the same model.
	if (AIError.is(id, AIError.Flag.RetriesExhausted)) return true;
	return AIError.retriable(id);
```

已知 thinking 后 stream close 路由的一击上限：

```ts
	/**
	 * Known provider routes can repeatedly close after completing an expensive
	 * reasoning phase. One retry covers a transient edge failure; the normal
	 * ten-retry budget would otherwise replay the same reasoning cycle unchanged.
	 */
	#isBoundedThinkingStreamClose(message: AssistantMessage): boolean {
```

### fallback 切换后的抑制窗口

```ts
	noteRetryFallbackCooldown(currentSelector: string, retryAfterMs: number | undefined, errorMessage: string): void {
		let cooldownMs = retryAfterMs;
		if (!cooldownMs || cooldownMs <= 0) {
			const reason = parseRateLimitReason(errorMessage);
			cooldownMs = reason === "UNKNOWN" ? 5 * 60 * 1000 : calculateRateLimitBackoffMs(reason);
		}
		this.#host.modelRegistry.suppressSelector(currentSelector, Date.now() + cooldownMs);
	}
```

## 3. 退避与链键解析（安装包 19.4.0 `src/session/retry-fallback-chains.ts`）

```ts
const RETRY_BACKOFF_MAX_DELAY_MS = 8_000;
const RETRY_BACKOFF_JITTER_RATIO = 0.25;

/** Calculates capped exponential retry delay with downward jitter. */
export function calculateRetryBackoffDelayMs(baseDelayMs: number, attempt: number): number {
	const cappedDelayMs = Math.min(Math.max(0, baseDelayMs) * 2 ** Math.max(0, attempt - 1), RETRY_BACKOFF_MAX_DELAY_MS);
	const jitter = 1 - Math.random() * RETRY_BACKOFF_JITTER_RATIO;
	return cappedDelayMs * jitter;
}
```

```ts
/** Whether `retry.fallbackOn` lets a failure walk the fallback chain. */
export function retryFallbackAdmits(fallbackOn: RetrySettings["fallbackOn"], usageLimit: boolean): boolean {
	switch (fallbackOn) {
		case "any":
			return true;
		case "usage-limit":
			return usageLimit;
		case "except-usage-limit":
			return !usageLimit;
	}
}
```

链键解析顺序（`resolveRetryFallbackChainKey`）：

```ts
	// 1. Model-selector keys — most specific. Parsed exact effort beats
	//    model-normalized effort, which beats a suffixless (any-effort) key,
	//    regardless of object/YAML order. Efforts that remain distinct after
	//    normalization never match.
	...
	// 2. Provider wildcards — an id-prefixed key (`openrouter/google/*`)
	//    beats the plain `provider/*` key for ids under its prefix.
	...
	// 3. The hinted role, then role keys matched by their assigned model.
	// A shared assignment (default and vision both the same model) must not
	// let yaml insertion order steal the live role's chain. Prefer the hint,
	// then `default` when it also matches. A role assigned the live model at a
	// different explicit effort (spawn `effort`, `/thinking`) still owns it,
	// but only after every role whose effort matches. Model-kind roles (`web`,
	// `judge`, ...) never match by model: a shared model assignment does not
	// mean the chat session owns the kind role (kind chains may hold chat
	// models too), so it must not adopt that chain. They apply only through the
	// explicit role hint above.
	...
	// 4. The default chain. Use it even when `default` has an explicit role
	//    primary that is a *different* model than the live one (#12421): a
	//    /model switch or a mid-chain hop onto Fable/Astra must still reach
	//    glm/grok/… instead of resolving no key and aborting on wait > maxDelayMs.
	const defaultChain = context.chains.default;
	if (Array.isArray(defaultChain) && defaultChain.length > 0) {
		return "default";
	}
	return undefined;
```

## 4. 角色链解析（安装包 19.4.0 `src/config/model-resolver.ts`）

```ts
/** Resolve a role's primary and retry candidates in effective attempt order. */
export function resolveRoleChain(role: string, settings: Settings, pool: Model<Api>[]): RoleChainCandidate[] {
	const configuredRoles = settings.getModelRoles();
	const configured = settings.getModelRole(role)?.trim();
	const primarySelector = configured || formatModelRoleAlias(role);
	const configuredFallbacks = cfgRetryFallbackChains.get(settings)[role];
	const hasConfiguredFallbackChain = Array.isArray(configuredFallbacks);
	const fallbackSelectors = hasConfiguredFallbackChain ? configuredFallbacks : rolePriorityDefaults(role);
	const selectors = [
		{ selector: primarySelector, explicit: Object.hasOwn(configuredRoles, role) },
		...fallbackSelectors.map(selector => ({ selector, explicit: hasConfiguredFallbackChain })),
	];
```

## 5. Web 搜索的独立候选循环（安装包 19.4.0 `src/web/search/index.ts`）

```ts
/** How long an engine that answered HTTP 429 is skipped by the automatic chain. */
const RATE_LIMIT_COOLDOWN_MS = 5 * 60 * 1000;
...
const rateLimitedUntil = new Map<string, number>();
```

```ts
		: resolveRoleChain("web", activeSettings, pool);
	...
	for (const candidate of expanded) {
		...
		const cooldownEnds = rateLimitedUntil.get(engineKey);
		if (cooldownEnds !== undefined && !params.model) {
			if (cooldownEnds > Date.now()) {
				const minutes = RATE_LIMIT_COOLDOWN_MS / 60_000;
				failures.push({
					provider: candidateMeta,
					error: new Error(`skipped: rate-limited (429) within the last ${minutes} minutes`),
				});
				continue;
			}
			rateLimitedUntil.delete(engineKey);
		}
		...
		} catch (error) {
			...
			failures.push({ provider: provider ?? candidateMeta, error });
			if (error instanceof SearchProviderError && error.status === 429) {
				rateLimitedUntil.set(engineKey, Date.now() + RATE_LIMIT_COOLDOWN_MS);
			}
		}
	}
```

源码检索（2026-12-01）：`src/web/search/index.ts` 不含 `cfgRetry`、`maxRetries`、`baseDelayMs`、`fallbackOn`、`fallbackRevertPolicy`、`rateLimitWalksChain` 字面量。

## 6. Judge 的独立候选循环（安装包 19.4.0 `src/judgment/index.ts`）

```ts
const CANDIDATE_TIMEOUT_COOLDOWN_MS = 30_000;
const CANDIDATE_TTL_MS = 1_000;
```

```ts
	const candidates = this.#resolveCandidates(request);
	...
	const lastExplicitIndex = candidates.findLastIndex(candidate => candidate.explicit);
	let timedOutBefore = false;
	for (const [index, candidate] of candidates.entries()) {
		...
		const rejection = rejections.get(identity);
		if (rejection !== undefined) {
			if (rejection.until > Date.now()) {
				lastUnavailable = `${identity} ${rejection.reason} recently`;
				continue;
			}
			rejections.delete(identity);
		}
		const timeoutKey = `${this.#deps.sessionId ?? ""}\0${identity}`;
		if (configuredFallbackRemains && (timeouts.get(timeoutKey) ?? 0) > Date.now()) {
			lastUnavailable = `${identity} timed out recently`;
			timedOutBefore = true;
			continue;
		}
		...
		} catch (error) {
			...
			if (timedOut) {
				timeouts.set(timeoutKey, Date.now() + CANDIDATE_TIMEOUT_COOLDOWN_MS);
				timedOutBefore = true;
			}
			...
		}
```

源码检索（2026-12-01）：`src/judgment/index.ts` 不含 `cfgRetry`、`maxRetries`、`baseDelayMs`、`fallbackOn`、`fallbackRevertPolicy`、`rateLimitWalksChain` 字面量。

## 7. Advisor 的用量等待规划（安装包 19.4.0 `src/session/session-advisors.ts`）

```ts
export interface AdvisorUsageLimitWaitArgs {
	...
	retry: { enabled: boolean; baseDelayMs: number; maxDelayMs: number; maxRetries: number };
	attempt: number;
	nowMs: number;
}
...
export function planAdvisorUsageLimitWait(args: AdvisorUsageLimitWaitArgs): number | undefined {
	...
	if (!retry.enabled) return undefined;
	// A direct compare keeps maxRetries=0 meaning "no retries" (latch immediately),
	// matching the primary retry path's exhausted-budget semantics.
	if (attempt >= retry.maxRetries) return undefined;
	...
	const retryBackoffMs = calculateRetryBackoffDelayMs(retry.baseDelayMs, attempt + 1);
	...
	if (retry.maxDelayMs > 0 && Math.max(earliestUnblockMs, retryBackoffMs) > retry.maxDelayMs) return undefined;
```

```ts
		const retrySettings = cfgRetry.get(this.#host.settings);
		...
		if (!retrySettings.enabled || !retrySettings.modelFallback) return waitOrDecline();
		if (!retryFallbackAdmits(retrySettings.fallbackOn, usageLimit)) return waitOrDecline();
```

## 8. 官方文档（本地 checkout `docs/non-compaction-retry-policy.md`）

```text
- `retry.maxRetries` (default `10`)
...
Attempt numbering:
- attempt counter is incremented before max-check
...
6. When allowed, consult configured model fallback chains. `retry.fallbackOn` decides whether this error class may (`any`, `usage-limit`, `except-usage-limit`). A switch uses delay `0`; classifier refusals and account-policy denials only continue when a credential or model switch succeeds. ...
7. If the current model's retry budget is exhausted, stop unless a model switch or confirmed credential reset permits continuation. A fallback model receives a fresh retry budget; credential recovery keeps the cumulative count. ...
```

## 9. 本机配置与生效值（2026-12-01）

`~/.omp/agent/config.yml` 第 213-251 行：

```yaml
retry:
  enabled: true
  maxRetries: 5
  baseDelayMs: 500
  maxDelayMs: 300000
  modelFallback: true
  usageAwareFallback: false
  usageReservePct: 10
  usageReservePolicy: confirm
  fallbackChains:
    advisor:
      - c8787/gpt-6.1-terra
    web:
      - web/tavily
      - web/exa
      - c8787/gpt-6-luna
      - web/duckduckgo
      - web/jina
      - web/kimi
      - web/startpage
      - web/ecosia
      - web/google
      - web/mojeek
      - web/public
      - web/parallel
      - web/perplexity
      - web/zai
      - web/tinyfish
      - web/kagi
      - web/brave
      - web/synthetic
      - web/ollama
    judge:
      - c8787/gpt-6-luna-decisions
      - typesafe-zen/jev-1.13-free
      - "@tiny"
      - "@smol"
      - "@default"
  fallbackRevertPolicy: cooldown-expiry
```

`cfg://retry` 的 effective 值：

```text
retry.maxRetries: 5
type: number
default: 10
source: global config

retry.fallbackOn: "any"
source: default

retry.rateLimitWalksChain: false
source: default

retry.waitForUsageReset: false
source: default
```

`cfg://modelRoles` 的当前角色模型：

```text
default: opencode-go/deepseek-v4.1-flash:max
advisor: sensenova/glm-5.3:max
judge: c8787/microsoft-decision-1-1
web: web/firecrawl
```

`cfg://retry/fallbackChains`：

```json
{"advisor":["c8787/gpt-6.1-terra"],"web":["web/tavily","web/exa","c8787/gpt-6-luna","web/duckduckgo","web/jina","web/kimi","web/startpage","web/ecosia","web/google","web/mojeek","web/public","web/parallel","web/perplexity","web/zai","web/tinyfish","web/kagi","web/brave","web/synthetic","web/ollama"],"judge":["c8787/gpt-6-luna-decisions","typesafe-zen/jev-1.13-free","@tiny","@smol","@default"]}
```

本地没有 `default` 链；主模型 `opencode-go/deepseek-v4.1-flash:max` 也没有匹配的模型键或 `opencode-go/*` 通配键，因此按 `resolveRetryFallbackChainKey` 的规则没有 fallback 候选。

2026-12-01 本次会话把 `maxRetries` 从 `10` 改成 `5`；改后 `cfg://retry/maxRetries` 返回 `5`。AGC 仓库镜像 `omp/agent/config.yml` 第 215 行在同步前仍是 `10`，需运行 `./pull.sh`。

## 10. 按源码推导的请求次数示例（非实测）

- `x = 3`、链为主模型 → 第一个 fallback：主模型首次失败后计数器为 1，切到 fallback；fallback 的失败把计数器推到 2、3、4，计数器 4 大于 3 时结束。请求：主模型 1 次，fallback 3 次，总计 4 次。
- `x = 1`、链为主模型 → 第一个 fallback → 第二个 fallback：主模型失败后计数器为 1；第一个 fallback 失败后计数器为 2，大于 1，切到第二个 fallback 并把计数器重置为 1；第二个 fallback 失败后计数器为 2，大于 1，结束。请求：三个模型各 1 次，总计 3 次。
- `x = 3`、链为主模型 → 第一个 fallback，且切换发生在预算耗尽之后：主模型首次请求加 3 次重试，共 4 次；计数器 4 大于 3 时切到 fallback 并重置为 1；fallback 再发 3 次请求。总计 7 次。
- `x = 0`、链为主模型 → 第一个 fallback → 第二个 fallback：主模型失败后计数器为 1，大于 0，切到第一个 fallback 并重置为 1；第一个 fallback 失败后计数器为 2，大于 0，切到第二个 fallback 并重置为 1；第二个 fallback 失败后计数器为 2，大于 0，结束。请求：三个模型各 1 次，总计 3 次。
