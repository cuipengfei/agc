# OMP 19.4.11 → 19.5.0 配置增量与消费方源码核查摘录

> Source: 本机 `@oh-my-pi/pi-coding-agent` 19.5.0 安装包与 `.agents/skills/omp-configs` 的 dump-settings / report-gaps 输出，2026-12-11
> Collected: 2026-12-11
> Published: Unknown

## 1. dump-settings（OMP_AGENT_DIR=~/.omp/agent，OMP_PROBE_CWD=/tmp）

```
wrote .../cache/settings.json: version=19.5.0 total=697 onDefault=569 customized=128 credentials=9
```

## 2. report-gaps（--old settings-prev.json settings.json）

```json
{
  "newVersion": "19.5.0",
  "previousVersion": "19.4.11",
  "versionComparison": "upgraded",
  "counts": {
    "freshKeys": 697,
    "baselineKeys": 696,
    "added": 2,
    "removed": 1,
    "fingerprintChanged": 3,
    "staleEvidence": 53,
    "missingTranslations": 0,
    "missingGroups": 0,
    "staleTranslations": 0
  },
  "added": ["providers.anthropic.dumpRefusals", "providers.webSearchProviderChoice"],
  "removed": ["relocateForeignReasoning"],
  "fingerprintChanged": ["compaction.idleEnabled", "edit.mode", "providers.anthropic.cacheKeepalive"]
}
```

补采前同一脚本的首次输出为 `missingTranslations: 2`、`missingGroups: 0`、`staleTranslations: 1`；补齐 `translations.json` 与 `behavior-evidence.json` 后降为 0。离线测试 `bun test ./omp-configs.test.ts`：14 pass，0 fail。

## 3. 变更键描述符（快照字段）

| 键 | 类型 | 分组 | 默认（19.5.0） | 旧默认（19.4.11） | 本机 effective | 状态 |
|---|---|---|---|---|---|---|
| `providers.anthropic.dumpRefusals` | boolean | Privacy | `false` | （不存在） | `false` | unset |
| `providers.webSearchProviderChoice` | boolean | Services | `false` | （不存在） | `false` → 后改为 `true` | unset |
| `compaction.idleEnabled` | boolean | Compaction | `true` | `false` | `false` | customized |
| `edit.mode` | enum | Editing | `sloppy` | `hashline` | `"magic"` | customized |
| `providers.anthropic.cacheKeepalive` | boolean | Retry & Fallback | `true` | `false` | `true` | unset |

`edit.mode` 合法取值（快照 `enumValues`）：`apply_patch`、`hashline`、`patch`、`replace`、`sloppy`、`magic`、`none`。

描述符原文：

- `providers.anthropic.dumpRefusals`（label **Save Refused Requests**）：`When Claude refuses a request, save the request and the reply streamed before the refusal to ~/.omp/logs/http-400-requests/ (kept 7 days, 64 MB total); the error names the file`
- `providers.webSearchProviderChoice`（label **Model Picks Search Engine**）：`Let the model pick one engine from your web search chain per request. A picked engine does not fall back to the rest of the chain.`
- `compaction.idleEnabled`（label **Idle Compaction**）：`Compact context when idle exceeds threshold (warm-prefix methods run on the idle timer; prefix-free methods run on cold resumption)`
- `providers.anthropic.cacheKeepalive`：`Keep a Claude subscription session's 1-hour prompt cache warm while you are active, renewing it every 30 seconds (Anthropic cache-keepalive-2026-09-03 beta, when your account offers it). While renewed, the cache expires about 5 minutes after the last renewal instead of 1 hour after the last request.`
- `edit.mode`：`Select the edit tool variant (sloppy, replace, patch, hashline, or apply_patch); magic takes described changes that a fast model writes; none removes the edit tool and keeps bash enabled`

`relocateForeignReasoning`（19.4.11 默认 `false`）在 19.5.0 快照中已不存在。

## 4. 消费方源码摘录（安装包 19.5.0）

### 4.1 `session/settings.ts:1080-1104`

```ts
export const cfgProvidersAnthropicDumpRefusals = register({
	id: "providers.anthropic.dumpRefusals",
	type: "boolean",
	default: false,
	ui: {
		tab: "providers",
		group: "Privacy",
		label: "Save Refused Requests",
		description:
			"When Claude refuses a request, save the request and the reply streamed before the refusal to ~/.omp/logs/http-400-requests/ (kept 7 days, 64 MB total); the error names the file",
	},
});

export const cfgProvidersAnthropicCacheKeepalive = register({
	id: "providers.anthropic.cacheKeepalive",
	type: "boolean",
	default: true,
	...
});
```

### 4.2 `session/settings.ts:1594-1605`

```ts
export const cfgProvidersWebSearchProviderChoice = register({
	id: "providers.webSearchProviderChoice",
	type: "boolean",
	default: false,
	ui: {
		tab: "providers",
		group: "Services",
		label: "Model Picks Search Engine",
		description:
			"Let the model pick one engine from your web search chain per request. A picked engine does not fall back to the rest of the chain.",
	},
});
```

### 4.3 `web/search/index.ts:67-95, 333-341, 694-716`

```ts
/**
 * Tool arguments. `provider` is advertised only while `providers.webSearchProviderChoice`
 * is on (see {@link WebSearchTool.parameters}), and honored only then: it names one
 * search family of the configured `web` chain.
 */
export type SearchToolParams = typeof webSearchSchema.infer & { provider?: string };

/** Distinct search families of the `web` chain `auto` walks, in chain order. */
function webChainFamilies(activeSettings: Settings, modelRegistry: ModelRegistry): string[] {
	const chain = resolveRoleChain("web", activeSettings, roleCandidatePool("web", activeSettings, modelRegistry));
	...
}
```

```ts
	const family =
		!selector &&
		params.provider !== undefined &&
		params.provider !== "auto" &&
		cfgProvidersWebSearchProviderChoice.get(activeSettings)
			? params.provider
			: undefined;
```

```ts
	get parameters(): typeof webSearchSchema {
		const activeSettings = this.#session.settings ?? settings;
		const modelRegistry = this.#session.modelRegistry;
		if (!modelRegistry || !cfgProvidersWebSearchProviderChoice.get(activeSettings)) return webSearchSchema;
		if (!this.#providerChoiceSchema) {
			const families = webChainFamilies(activeSettings, modelRegistry);
			if (families.length === 0) return webSearchSchema;
			this.#providerChoiceSchema = webSearchSchema.merge({
				"provider?": type
					.enumerated("auto", ...families)
					.describe(
						"search engine for this request, from the user's configured web chain; omit or auto walks the whole chain with fallback. A named engine never falls back to another: report its failure, and retry without provider only when another engine is acceptable",
					),
			}) as unknown as typeof webSearchSchema;
		}
		return this.#providerChoiceSchema;
	}
```

字段说明：`provider` 为可选参数；省略或 `"auto"` 时整条 `web` 链按顺序执行并回退；指定单个引擎后不回退。枚举在会话首次读取时构建并缓存。

### 4.4 `edit/settings.ts:18-58`

```ts
export const EDIT_MODES = ["apply_patch", "hashline", "patch", "replace", "sloppy"] as const satisfies readonly EditMode[];

export type EditModeSetting = EditMode | "magic" | "none";

export const cfgEditMode = register({
	id: "edit.mode",
	type: "enum",
	values: [...EDIT_MODES, "magic", "none"] as const satisfies readonly EditModeSetting[],
	default: "sloppy",
	// Pins the variant: it also skips the per-model hashline fallback (see `utils/edit-mode.ts`).
	env: "PI_EDIT_VARIANT",
	...
});
```

### 4.5 `edit/schemas.ts:45-51`（sloppy 语法）

```ts
export const sloppyEditSchema = type({
	input: type("string").describe(
		"Under `@@:open path`, put literal old lines under `@@:find`, then literal new lines under `@@:rep` (one match) or `@@:repn` (all matches; whole words for a bare identifier). No diff prefixes. No new rows deletes; one blank row replaces with a blank line. To insert beside the Find text, use `@@:before` or `@@:after` instead.",
	),
});
```

### 4.6 `utils/edit-mode.ts:19-48`（含模型回退名单）

```ts
export function resolveEditMode(session: EditModeSessionLike): EditModeSetting {
	const mode = cfgEditMode.get(session.settings);
	if (mode === "none") return mode;

	const activeModel = session.getActiveModelString?.();
	const modelVariant = editVariantForModel(session.settings, activeModel);
	if (modelVariant) return modelVariant;
	// `PI_EDIT_VARIANT` pins the mode exactly; only settings-derived hashline adapts to the model.
	if (cfgEditMode.provenance(session.settings) === "env") return mode;
	if (mode === "hashline" && !$flag("PI_STRICT_EDIT_MODE") && activeModel) {
		const identity = classifyModel("", activeModel, { lenient: true });
		if (
			identity.class === "kimi" ||
			identity.class === "mimo" ||
			identity.class === "minimax" ||
			identity.class === "deepseek" ||
			identity.class === "stepfun" ||
			identity.family === "codex-spark" ||
			(identity.class === "glm" && identity.family === "flash" && identity.revision === "5.3.0") ||
			(identity.class === "qwen" && identity.revision === "3.8.0")
		) {
			return "replace";
		}
	}
	return mode;
}
```

### 4.7 `task/executor.ts:5598-5613`（Sub-agent 设置继承）

```ts
	const subagentSettings = createSubagentSettings(
		settings,
		{
			...compactionThresholdSettings(options.compactionThresholdOverride),
			...cacheRetentionSettings(options.cacheRetentionOverride),
			...subagentLspWritethroughSettings(settings),
			...(agent.readSummarize === false ? { "read.summarize.enabled": false } : undefined),
			...(agent.memory === false ? MEMORY_OFF_SETTINGS : undefined),
			// Isolated runs must not expose roots outside the worktree.
			...(worktree !== undefined ? { "workspace.additionalDirectories": [] } : undefined),
			...(advisorSelection ? { "advisor.enabled": true } : undefined),
		},
		options.parentServiceTier,
	);
```

覆盖项中没有 `edit.mode`，因此 Sub-agent 继承父会话的 `edit.mode`；`edit.modelVariants` 命中模型时按模型覆盖。

### 4.8 `eval/mentionable-preludes.ts:25-44`

```ts
export const COMPUTER_PRELUDE: MentionablePrelude = {
	name: "computer",
	label: "Computer use",
	description: "Screenshots, input and accessibility on this machine",
	icon: "computer",
	setting: cfgComputerEnabled,
};

const BROWSER_PRELUDE: MentionablePrelude = {
	name: "browser",
	label: "Browser",
	description: "Scripted browser automation",
	icon: "globe",
	setting: cfgBrowserEnabled,
};

export const MENTIONABLE_PRELUDES: readonly MentionablePrelude[] = [COMPUTER_PRELUDE, BROWSER_PRELUDE];
```

`switchPrelude()` 以 `prelude.setting.override(host.settings, on)` 写会话级覆盖，不落配置文件。

### 4.9 `autocomplete/mentions/sources/integrations.ts:1-7`

```ts
/**
 * Unified mention source for integrations (`@int:`): MCP resources (`mcp://<resource-uri>`) and
 * the eval preludes a mention switches on (`help://eval/<name>`, see {@link MENTIONABLE_PRELUDES}).
 * ...
 */
```

### 4.10 `session/compaction/local-handoff.ts:9-65`

```ts
export function localHandoff(entries: readonly SessionEntry[], cwd: string): string | undefined {
	...
	for (let i = entries.findLastIndex(e => e.type === "reset_boundary") + 1; i < entries.length; i++) { ... }
	...
	return JSON.stringify(
		{
			cwd,
			requests,
			imagesToReattach,
			pathsNamedByCalls: { read: readFiles, writeOrEdit: modifiedFiles },
			toolActivity: Object.fromEntries(activity),
		},
		null,
		2,
	);
}
```

`toolActivity` 每项计数为 `calls` / `ok` / `errors` / `notExecuted` / `unknown`。`slash-commands/builtin-lifecycle.ts:56-67` 的 `saveLocalHandoff()` 提示：`Local handoff: <path>` / `No model was called; the original session is unchanged.`

## 5. 本机 `provider` 枚举实测

用 `Settings.loadReadOnly('/tmp')` + `resolveRoleChain('web', ...)` 计算（`modelKind(model) === "search"` 取 `model.id`，否则取 `model.webSearch`，按链顺序去重）：

- 调整前链：`web/firecrawl` → `web/tavily` → `web/exa` → `web/parallel` → `copilot-api/gpt-6.1-terra`，枚举为 `auto`、`firecrawl`、`tavily`、`exa`、`parallel`、`openai`。
- 调整后链：`web/exa` → `web/parallel` → `web/firecrawl` → `copilot-api/gpt-6.1-terra` → `web/tavily`，枚举为 `auto`、`exa`、`parallel`、`firecrawl`、`openai`、`tavily`。
- `xSearchAvailable` 本机为 `false`，因此 `web_search` 描述不含 `x.com` 提示行。
