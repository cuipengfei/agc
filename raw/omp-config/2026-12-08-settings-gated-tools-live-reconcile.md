# 设置门控工具的热更新路径与 `omp config set` 的写入归一化

> Source: 本机安装包 `@oh-my-pi/pi-coding-agent` 19.4.9 源码直读（`~/.bun/install/global/node_modules/@oh-my-pi/pi-coding-agent/src/`）；`can1357/oh-my-pi` 本地 clone（`/home/cpf/code-inside/oh-my-pi`，HEAD `6e374adc76`，2026-11-13）；本机命令输出
> Collected: 2026-12-08
> Published: Unknown

本次取证对象是本机安装包 `@oh-my-pi/pi-coding-agent` 版本 19.4.9，`omp --version` 的原始输出见文末命令块。

## 摘录 1：checkpoint/rewind 的姐妹工具自动补全（tools/registry.ts:755-767 逐字）

```ts
	// Checkpoint and rewind are a pair: listing one without the other strands
	// the agent (it can checkpoint but not rewind, or vice versa). Auto-include
	// the sister tool so a one-sided frontmatter `tools:` entry still works.
	// Unlike the AST/auto-learn convenience auto-includes below, this is a
	// safety pairing — it applies to restricted sessions too.
	if (requestedTools && cfgCheckpointEnabled.get(session.settings)) {
		if (requestedTools.includes("checkpoint") && !requestedTools.includes("rewind")) {
			requestedTools.push("rewind");
		} else if (requestedTools.includes("rewind") && !requestedTools.includes("checkpoint")) {
			requestedTools.push("checkpoint");
		}
	}
```

## 摘录 2：暴露条件（tools/registry.ts:855-861 逐字）

```ts
		if (name === "context_notes" || name === "new_context")
			return cfgCompactionExperimentalContextManagement.get(session.settings);
		if (name === "checkpoint" || name === "rewind")
			return (
				cfgCheckpointEnabled.get(session.settings) &&
				((session.taskDepth ?? 0) === 0 || requestedTools !== undefined)
			);
```

## 摘录 3：热更新的设计说明（sdk.ts:4464-4468 逐字）

```ts
		// Settings-gated tools follow live settings: `AgentSession.reconcileBuiltinTools`
		// (run on every gating setting change) calls this under the registry lock.
		// Built-ins re-run the shared `createTools` plan, so explicit lists, restricted
		// sessions and task depth are honored exactly as at construction; a same-named
		// extension tool keeps its registry slot and only its native backing changes.
```

## 摘录 4：监听入口（sdk.ts:6088-6100 逐字）

```ts
		// Tool-gating settings add or remove the tools they gate and refresh the
		// prompt once per coalesced change. Restricted (structured) sessions keep the
		// exact host-provided tool list they were built with.
		if (!restrictToolNames) {
			const reconcileGatedTools = async (options?: { refreshPrompt?: boolean }): Promise<void> => {
				try {
					await session.reconcileBuiltinTools(options);
				} catch (error) {
					session.emitNotice("error", `Failed to apply tool settings: ${error}`);
				}
			};
			cfgSessionToolGates.listen(session, () => reconcileGatedTools());
```

## 摘录 5：配置文件轮询与重载（config/settings.ts:1556-1613 逐字，节选）

```ts
	/** Every current config source, resolved; missing ones are polled too, so their creation is seen. */
	#configWatchPaths(): Set<string> {
		const projectCwd = path.resolve(this.#cwd);
		const projectConfigDir = getProjectAgentDir(projectCwd);
		const files = [
			...MAIN_CONFIG_FILENAMES.map(filename => path.join(this.#agentDir, filename)),
			path.join(projectConfigDir, "config.yml"),
			path.join(projectConfigDir, "settings.json"),
			...this.#projectSourcePaths,
			...this.#configFiles,
		];
		return new Set(files.map(file => path.resolve(file)));
	}
```

```ts
	#scheduleWatchReload(): void {
		if (!this.#watchingFiles) return;
		clearTimeout(this.#watchReloadTimer);
		this.#watchReloadTimer = setTimeout(() => {
			this.#watchReloadTimer = undefined;
			void this.#reloadFromWatch();
		}, CONFIG_WATCH_DEBOUNCE_MS);
		this.#watchReloadTimer.unref();
	}

	async #reloadFromWatch(): Promise<void> {
		if (!this.#watchingFiles) return;
		try {
			await this.#exclusive("keep-last-good", () => this.#reloadPersistedLayers("keep-last-good"));
		} catch (error) {
			logger.warn("Settings: failed to apply on-disk config change", { error: String(error) });
		}
		// Sources may have appeared, moved, or vanished; re-target the polls.
		this.#syncConfigPolls();
	}
```

## 摘录 5b：磁盘重载会通知变更监听者（config/settings.ts:1475-1485 逐字）

```ts
	/**
	 * Notifies change listeners for every setting whose effective value differs from
	 * `previous` (disk reload, save-time merge, project re-scope).
	 */
	#fireChangesSince(previous: readonly unknown[]): void {
		const settings = allSettings();
		for (let i = 0; i < previous.length; i++) {
			const setting = settings[i];
			if (!settingValuesEqual(setting.get(this), previous[i])) this.#notifyChange(setting);
		}
	}

	#fireIfChanged(setting: AnySetting, prev: unknown): void {
```

## 摘录 6：门控集合成员（tools/settings.ts 逐字）

```ts
export const cfgBuiltinToolGates = combine({
	ask: cfgAskEnabled,
	astEdit: cfgAstEditEnabled,
	astGrep: cfgAstGrepEnabled,
	async: cfgAsyncEnabled,
	autolearn: cfgAutolearnEnabled,
	bash: cfgBashEnabled,
	checkpoint: cfgCheckpointEnabled,
	contextManagement: cfgCompactionExperimentalContextManagement,
	debug: cfgDebugEnabled,
	editMode: cfgEditMode,
	evalJs: cfgEvalJs,
	evalPy: cfgEvalPy,
	find: cfgFindEnabled,
	github: cfgGithubEnabled,
	gitlab: cfgGitlabEnabled,
	glob: cfgGlobEnabled,
	grep: cfgGrepEnabled,
	launch: cfgLaunchEnabled,
	lsp: cfgLspEnabled,
	security: cfgSecurityEnabled,
	taskMaxRecursionDepth: cfgTaskMaxRecursionDepth,
	todo: cfgTodoEnabled,
	webSearch: cfgWebSearchEnabled,
});

/** Settings that add or remove the built-in tools they gate (`AgentSession.reconcileBuiltinTools`). */
export const cfgSessionToolGates = combine({
	builtins: cfgBuiltinToolGates,
	generateImage: cfgGenerateImageEnabled,
	speechgen: cfgSpeechgenEnabled,
	toolCommands: cfgToolsCommands,
});
```

## 摘录 7：门控名单包含除记忆后端工具外的全部内建工具（tools/registry.ts 逐字）

```ts
export const SETTINGS_GATED_BUILTIN_TOOL_NAMES: readonly BuiltinToolName[] = (
	Object.keys(BUILTIN_TOOLS) as BuiltinToolName[]
).filter(name => name === "learn" || !(MEMORY_BACKEND_TOOL_NAMES as readonly string[]).includes(name));
```

## 摘录 8：`images.autoResize` 的迁移（config/settings.ts:3567-3572 逐字）

```ts
		// `images.autoResize` became the opt-out `images.noAutoResize`. An old value is dropped, not carried
		// over: full-size images are an explicit opt-in under the new key.
		const images = raw.images;
		if (isRecord(images)) delete images.autoResize;
		delete raw["images.autoResize"];
```

## 摘录 9：`secrets.enabled` 从布尔迁移为枚举

config/settings.ts:502-512 逐字：

```ts
function migrateBooleanSecretsEnabled(raw: RawSettings): void {
	const secrets = raw.secrets;
	if (Object.hasOwn(raw, "secrets.enabled") && !(isRecord(secrets) && Object.hasOwn(secrets, "enabled"))) {
		setByPath(raw, ["secrets", "enabled"], raw["secrets.enabled"]);
	}
	delete raw["secrets.enabled"];
	const canonical = raw.secrets;
	if (isRecord(canonical) && typeof canonical.enabled === "boolean") {
		canonical.enabled = canonical.enabled ? "on" : "off";
	}
}
```

secrets/settings.ts:13-35 逐字（节选）：

```ts
export const SECRETS_MODES = ["auto", "on", "off"] as const;
export type SecretsMode = (typeof SECRETS_MODES)[number];

export function isSecretsScannerEnabled(mode: SecretsMode): boolean {
	return mode === "on";
}
...
export const cfgSecretsEnabled = register({
	id: "secrets.enabled",
	type: "enum",
	values: SECRETS_MODES,
	default: "auto",
```

即 `secrets.enabled` 的权威类型是三值枚举 `auto|on|off`，默认 `auto`；旧布尔值由迁移函数改写为 `on`/`off` 字符串。

## 版本证据：热更新能力不是从一开始就有

```text
$ cd /home/cpf/code-inside/oh-my-pi && git log -n 5 --format="%h %ad %s" --date=short -S"reconcileBuiltinTools" -- packages/coding-agent/src/sdk.ts
6962d5cd2e 2026-09-24 feat: implemented centralized settings registry and internal URL routing
```

`grep -rn cfgCheckpointEnabled` 的消费点只有 `tools/registry.ts:94,760,857` 与 `tools/settings.ts:1151,1577`（本次检索结果）；`grep -rn reconcileBuiltinTools` 命中 `sdk.ts:4464,6095`、`session/session-tools.ts:716,2980`、`session/agent-session.ts:8678`、`session/agent-session-types.ts:359`。

## 本机一手记录：开启 checkpoint 并核对写入

```text
$ omp --version
omp/19.4.9

$ omp config get checkpoint.enabled
false

$ cp ~/.omp/agent/config.yml ~/.omp/agent/config.yml.bak-checkpoint-$(date +%Y%m%d-%H%M%S)
$ omp config set checkpoint.enabled true
Set checkpoint.enabled = true

$ omp config get checkpoint.enabled
true
```

同一命令后的整文件 diff（样例 3 段）：

```diff
146d145
<   autoResize: true
529c528
<   enabled: false
---
>   enabled: true
633c632
<   enabled: true
---
>   enabled: on
```

解析核对：

```text
$ omp config get images.autoResize
Unknown setting: images.autoResize

$ omp config get images.noAutoResize
false

$ omp config get secrets.enabled
on

$ python3 -c "import yaml; d=yaml.safe_load(open('/home/cpf/.omp/agent/config.yml')); print(d['checkpoint']['enabled'], d['secrets']['enabled'], type(d['secrets']['enabled']).__name__)"
True True bool
```

`omp config set` 重写整份文件并顺带执行架构迁移：废弃键 `images.autoResize` 被删除，旧布尔 `secrets.enabled: true` 被迁移为枚举字符串 `on`。后者的语义由 `SECRETS_MODES` 决定（`on` = 额外扫描环境变量、secrets.yml 与内建凭据模式），与 `true` 等效，但不是同一类型；PyYAML 把未加引号的 `on` 读成布尔 `True` 是 YAML 1.1 的读法，不能代表 OMP 的类型。上述命令只涉及开关取值，不含任何凭据内容。

## 未验证项

- 未在改动前后对同一运行中会话逐轮抓取工具表，验证「外部进程写入配置文件 → 运行中会话工具表面刷新」的端到端时序；只有代码路径与当前会话工具表包含 `checkpoint`/`rewind` 两项旁证。
- 未测量热更新对已缓存 system prompt 前缀的影响。
