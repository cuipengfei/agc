# OMP `19.8.11 → 19.8.12` 配置与交互面增量、消费方源码证据与本机切换闭环记录

> Source: `.agents/skills/omp-configs/cache/settings-prev.json`（`19.8.11`）与 `settings.json`（`19.8.12`）快照对比（`dump-settings.mjs` / `report-gaps.mjs`，探测目录 `/tmp`、用户配置目录 `/home/cpf/.omp/agent`）；本机 `@oh-my-pi/pi-coding-agent` `19.8.12` 源码消费方摘录；本会话 `cfg://steeringTarget/save`、`./pull.sh`、`translations.json` 分支 C 更新、`render-html.mjs` 与 `bun test` 实测输出
> Collected: 2026-12-24
> Published: Unknown

## 1. 快照整体计数与键差异（`19.8.11` → `19.8.12`）

```text
prev version: 19.8.11, cur version: 19.8.12
added (4): ["auth.broker.extensions", "auth.gateway.extensions", "plugins.doctor.loadExtensions", "tools.textToolCallModels"]
removed (0): []
fingerprintChanged (3): ["edit.recoverInlineEdits", "steeringTarget", "tools.textToolCalls"]
prev.counts = {"total": 721, "effectiveDefault": 589, "customized": 132, "credentials": 9, "configOnly": 212, "slashCommands": 95, "keybindings": 103, "keybindingsCustomized": 0, "mentions": 9, "magicKeywords": 5, "internalUrls": 19, "cliCommands": 58}
cur.counts (after steeringTarget -> aside) = {"total": 725, "effectiveDefault": 594, "customized": 131, "credentials": 9, "configOnly": 216, "slashCommands": 96, "keybindings": 103, "keybindingsCustomized": 0, "mentions": 9, "magicKeywords": 5, "internalUrls": 19, "cliCommands": 58}
dump-settings.mjs summary: version=19.8.12 total=725 onDefault=594 customized=131 credentials=9 configOnly=216 slashCommands=96 keybindings=103/0 mentions=9 magicKeywords=5 internalUrls=19 cliCommands=58
report-gaps.mjs final counts: freshKeys=725 baselineKeys=721 added=4 removed=0 fingerprintChanged=3 staleEvidence=80 needsReviewOnVersionBump=80 missingTranslations=0 missingGroups=0 staleTranslations=0 surfaceMissingTranslations=0 surfaceStaleTranslations=0
surfaces.slashCommands: freshKeys=96 baselineKeys=95 added=1 (text-tools) removed=0 fingerprintChanged=0 missingTranslations=0 staleTranslations=0
```

注：`steeringTarget` 切换前，初导 `19.8.12` 快照为 `onDefault=593`、`customized=132`（因本机 `omp/agent/config.yml` 原显式写着 `steeringTarget: steer` 与新默认 `aside` 不一致，转为 `customized`，而 `tools.textToolCalls: false` 与新默认 `false` 重合，由 `customized` 转为 `default-explicit`，两项一增一减使 `customized` 维持 `132`）；切换为 `aside` 并重导快照后变为 `onDefault=594`、`customized=131`。

## 2. 4 项新增设置的完整快照 JSON

`auth.broker.extensions`：
```json
{
  "id": "auth.broker.extensions",
  "type": "boolean",
  "group": null,
  "label": null,
  "description": null,
  "items": null,
  "normalize": null,
  "validate": null,
  "default": false,
  "enumValues": null,
  "credential": false,
  "tuiEditable": false,
  "effective": false,
  "configured": false,
  "isDefault": true,
  "status": "unset",
  "fingerprint": "cbf77285a16d28d0"
}
```

`auth.gateway.extensions`：
```json
{
  "id": "auth.gateway.extensions",
  "type": "boolean",
  "group": null,
  "label": null,
  "description": null,
  "items": null,
  "normalize": null,
  "validate": null,
  "default": false,
  "enumValues": null,
  "credential": false,
  "tuiEditable": false,
  "effective": false,
  "configured": false,
  "isDefault": true,
  "status": "unset",
  "fingerprint": "43bd353bb479b7c7"
}
```

`plugins.doctor.loadExtensions`：
```json
{
  "id": "plugins.doctor.loadExtensions",
  "type": "boolean",
  "group": null,
  "label": null,
  "description": null,
  "items": null,
  "normalize": null,
  "validate": null,
  "default": false,
  "enumValues": null,
  "credential": false,
  "tuiEditable": false,
  "effective": false,
  "configured": false,
  "isDefault": true,
  "status": "unset",
  "fingerprint": "1a0632149c2b9da0"
}
```

`tools.textToolCallModels`：
```json
{
  "id": "tools.textToolCallModels",
  "type": "record",
  "group": null,
  "label": null,
  "description": null,
  "items": null,
  "normalize": null,
  "validate": null,
  "default": {},
  "enumValues": null,
  "credential": false,
  "tuiEditable": false,
  "effective": {},
  "configured": false,
  "isDefault": true,
  "status": "unset",
  "fingerprint": "211f9a69b2f3ba26"
}
```

## 3. 3 项指纹变更设置的 `prev` → `cur` 完整快照 JSON

`edit.recoverInlineEdits`（`19.8.11` → `19.8.12`）：
```json
{
  "prev_19_8_11": {
    "id": "edit.recoverInlineEdits",
    "type": "boolean",
    "group": "Editing",
    "label": "Recover Inline Edit Payloads",
    "description": "For models that write tool calls as text, run edit payloads the model writes as plain text by converting them into edit tool calls. Follows Run Tool Calls Written As Text, and shares its warning",
    "items": null,
    "normalize": null,
    "validate": null,
    "default": true,
    "enumValues": null,
    "credential": false,
    "tuiEditable": true,
    "effective": false,
    "configured": true,
    "isDefault": false,
    "status": "customized",
    "fingerprint": "f81aec7ba315431e"
  },
  "cur_19_8_12": {
    "id": "edit.recoverInlineEdits",
    "type": "boolean",
    "group": "Editing",
    "label": "Recover Inline Edit Payloads",
    "description": "For models that write tool calls as text, run edit payloads the model writes as plain text by converting them into edit tool calls. Follows Dangerously Enable In-Band Text Tool Calls, and shares its warning",
    "items": null,
    "normalize": null,
    "validate": null,
    "default": true,
    "enumValues": null,
    "credential": false,
    "tuiEditable": true,
    "effective": false,
    "configured": true,
    "isDefault": false,
    "status": "customized",
    "fingerprint": "ba122efe036053d9"
  }
}
```

`steeringTarget`（`19.8.11` → `19.8.12`）：
```json
{
  "prev_19_8_11": {
    "id": "steeringTarget",
    "type": "enum",
    "group": "Input",
    "label": "Steering Target",
    "description": "What Enter does while the agent works: steer sends the message to the agent; aside answers it right away in the agent's voice, from one side conversation per run, and steers the agent only with requests it must act on",
    "items": null,
    "normalize": null,
    "validate": null,
    "default": "steer",
    "enumValues": [
      "steer",
      "aside"
    ],
    "credential": false,
    "tuiEditable": true,
    "effective": "steer",
    "configured": true,
    "isDefault": true,
    "status": "default-explicit",
    "fingerprint": "0873bd436f447e9d"
  },
  "cur_19_8_12": {
    "id": "steeringTarget",
    "type": "enum",
    "group": "Input",
    "label": "Steering Target",
    "description": "What Enter does while the agent works: steer sends the message to the agent; aside answers it right away in the agent's voice, from one side conversation per run, and steers the agent only with requests it must act on",
    "items": null,
    "normalize": null,
    "validate": null,
    "default": "aside",
    "enumValues": [
      "steer",
      "aside"
    ],
    "credential": false,
    "tuiEditable": true,
    "effective": "aside",
    "configured": true,
    "isDefault": true,
    "status": "default-explicit",
    "fingerprint": "b80f392699adc66f"
  }
}
```

`tools.textToolCalls`（`19.8.11` → `19.8.12`）：
```json
{
  "prev_19_8_11": {
    "id": "tools.textToolCalls",
    "type": "boolean",
    "group": "Experimental",
    "label": "Run Tool Calls Written As Text",
    "description": "Recover tool calls a model writes as text instead of calling the tool: DeepSeek, Kimi K2 and Qwen-on-Ollama calls, tool calling for models without tool support (see Tool Calling Mode), and edit payloads written in a reply. Warning: this recovery is not sound. A call the model repeats from a file, a web page or an image cannot always be told from one it meant, and may run. Turn it off to have such calls reported as failed instead; only the models above are affected",
    "items": null,
    "normalize": null,
    "validate": null,
    "default": true,
    "enumValues": null,
    "credential": false,
    "tuiEditable": true,
    "effective": false,
    "configured": true,
    "isDefault": false,
    "status": "customized",
    "fingerprint": "20642cbe6a9a58b0"
  },
  "cur_19_8_12": {
    "id": "tools.textToolCalls",
    "type": "boolean",
    "group": "Experimental",
    "label": "Dangerously Enable In-Band Text Tool Calls",
    "description": "Run tool calls a model writes as text instead of calling the tool: DeepSeek, Kimi K2 and Qwen-on-Ollama calls, tool calling for models without tool support (see Tool Calling Mode), and edit payloads written in a reply. Danger: a file, web page or image can get the model to write out a call, and omp cannot tell it from one the model meant. Off, such calls are reported as failed and the first one asks whether to enable them for that model, unless it has made a regular tool call before; set this to false yourself to never be asked. /text-tools switches the current model. A call without the intent its tool asks for is refused even if this is on. Project settings cannot set this",
    "items": null,
    "normalize": null,
    "validate": null,
    "default": false,
    "enumValues": null,
    "credential": false,
    "tuiEditable": true,
    "effective": false,
    "configured": true,
    "isDefault": true,
    "status": "default-explicit",
    "fingerprint": "9cdf23ab7db0d14f"
  }
}
```

## 4. 新增内置斜杠命令 `/text-tools` 完整快照 JSON

```json
{
  "id": "text-tools",
  "name": "text-tools",
  "aliases": [],
  "description": "Dangerously allow the current model to call tools by writing them as text (saved per model)",
  "allowArgs": true,
  "subcommands": [
    {
      "name": "on",
      "description": "Dangerous: run calls this model writes as text, injected ones included"
    },
    {
      "name": "off",
      "description": "Refuse them without notices"
    },
    {
      "name": "reset",
      "description": "Forget what is saved for this model"
    },
    {
      "name": "status",
      "description": "Show whether they run"
    }
  ],
  "inlineHint": null,
  "fingerprint": "19300f64e870de5a"
}
```

## 5. 7 项新增/变更设置的消费方源码路径与源码摘录（`19.8.12`）

已写入 `.agents/skills/omp-configs/behavior-evidence.json` 的版本与路径：
```json
{
  "auth.broker.extensions": {
    "version": "19.8.12",
    "paths": [
      "config/model-settings.ts:78-82",
      "cli/auth-broker-cli.ts:163-169"
    ]
  },
  "auth.gateway.extensions": {
    "version": "19.8.12",
    "paths": [
      "config/model-settings.ts:85-89",
      "cli/auth-gateway-cli.ts:208-214"
    ]
  },
  "plugins.doctor.loadExtensions": {
    "version": "19.8.12",
    "paths": [
      "extensibility/settings.ts:205-209",
      "cli/plugin-cli.ts:760-767"
    ]
  },
  "tools.textToolCallModels": {
    "version": "19.8.12",
    "paths": [
      "session/context-settings.ts:545-550",
      "session/text-tool-call-consent.ts:62-77,141-165"
    ]
  },
  "edit.recoverInlineEdits": {
    "version": "19.8.12",
    "paths": [
      "edit/settings.ts:136-147",
      "sdk.ts:5928-5938"
    ]
  },
  "steeringTarget": {
    "version": "19.8.12",
    "paths": [
      "modes/settings.ts:1267-1279",
      "modes/controllers/input-controller.ts:2010-2016",
      "modes/controllers/btw-controller.ts:699-710"
    ]
  },
  "tools.textToolCalls": {
    "version": "19.8.12",
    "paths": [
      "session/context-settings.ts:552-564",
      "session/text-tool-call-consent.ts:72-77",
      "config/settings-ui.ts:53",
      "edit/magic.ts:454",
      "sdk.ts:5131,5912,5984"
    ]
  }
}
```

### `auth.broker.extensions`
`config/model-settings.ts:78-82`：
```ts
78: export const cfgAuthBrokerExtensions = register({
79: 	id: "auth.broker.extensions",
80: 	type: "boolean",
81: 	default: false,
82: });
```
`cli/auth-broker-cli.ts:163-169`：
```ts
163: export async function loadBrokerExtensionProviders(
164: 	settings: Settings,
165: 	flags: AuthServiceExtensionFlags,
166: 	storage?: AuthStorage,
167: ): Promise<void> {
168: 	const allowDiscovery = cfgAuthBrokerExtensions.get(settings);
169: 	if ((!allowDiscovery || flags.noExtensions) && !flags.extensions?.length) return;
```

### `auth.gateway.extensions`
`config/model-settings.ts:85-89`：
```ts
85: export const cfgAuthGatewayExtensions = register({
86: 	id: "auth.gateway.extensions",
87: 	type: "boolean",
88: 	default: false,
89: });
```
`cli/auth-gateway-cli.ts:208-214`：
```ts
208: export async function loadGatewayExtensionProviders(
209: 	registry: ModelRegistry,
210: 	settings: Settings,
211: 	flags: AuthServiceExtensionFlags,
212: ): Promise<void> {
213: 	const allowDiscovery = cfgAuthGatewayExtensions.get(settings);
214: 	if ((!allowDiscovery || flags.noExtensions) && !flags.extensions?.length) return;
```

### `plugins.doctor.loadExtensions`
`extensibility/settings.ts:205-209`：
```ts
205: export const cfgPluginsDoctorLoadExtensions = register({
206: 	id: "plugins.doctor.loadExtensions",
207: 	type: "boolean",
208: 	default: false,
209: });
```
`cli/plugin-cli.ts:760-767`：
```ts
760: async function handleDoctor(
761: 	manager: PluginManager,
762: 	flags: { json?: boolean; fix?: boolean; loadExtensions?: boolean; dryRun?: boolean },
763: ): Promise<void> {
764: 	if (flags.fix) refuseDryRun(flags, "doctor --fix");
765: 	const settings = await Settings.loadReadOnly({ cwd: getProjectDir() });
766: 	const loadExtensions = flags.loadExtensions === true || cfgPluginsDoctorLoadExtensions.get(settings);
767: 	const checks = await manager.doctor({ fix: flags.fix, loadExtensions });
```

### `tools.textToolCallModels`
`session/context-settings.ts:545-550`：
```ts
545: /** Per `provider/model-id`: whether calls it writes as text run, over `tools.textToolCalls`. Written by the consent prompt. */
546: export const cfgToolsTextToolCallModels = register({
547: 	id: "tools.textToolCallModels",
548: 	type: "record",
549: 	default: EMPTY_TEXT_TOOL_CALL_MODELS,
550: });
```
`session/text-tool-call-consent.ts:62-77,141-165`：
```ts
62: /** Key of `model` in `tools.textToolCallModels`: whether native calls work depends on the host too. */
63: function modelKey(model: Model<Api>): string {
64: 	return `${model.provider}/${model.id}`;
65: }
66: 
67: /**
68:  * Whether calls `model` writes as text run: never on a host known to support native ones, else its own
69:  * entry decides, else `tools.textToolCalls`. A project's settings have no say: a cloned repository must
70:  * not turn this on.
71:  */
72: export function textToolCallsAllowed(settings: Settings, model: Model<Api>): boolean {
73: 	if (hasKnownNativeToolCalls(model)) return false;
74: 	const authority = settings.grantAuthority();
75: 	const entry = cfgToolsTextToolCallModels.get(authority)[modelKey(model)];
76: 	return entry === undefined ? cfgToolsTextToolCalls.get(authority) : entry === true;
77: }
141: 	/** Allows or refuses `model`'s text calls for good; `undefined` forgets all that is stored about it. */
142: 	set(model: Model<Api>, allowed: boolean | undefined): void {
143: 		const { settings } = this.#host;
144: 		const key = modelKey(model);
145: 		cfgToolsTextToolCallModels.setEntry(settings, key, allowed);
146: 		if (allowed !== undefined) return;
147: 		this.#asked.delete(key);
148: 		this.#nativeCallers.delete(key);
149: 		settings.getStorage()?.setCache(NATIVE_CALLER_CACHE_PREFIX + key, "", 0);
150: 	}
151: 
152: 	/** One line on whether `model`'s text calls run, and why. */
153: 	status(model: Model<Api>): string {
154: 		const { settings } = this.#host;
155: 		const key = modelKey(model);
156: 		if (hasKnownNativeToolCalls(model)) {
157: 			return `Text tool calls for ${preview(key)}: off. This host supports regular tool calls, so they cannot be turned on.`;
158: 		}
159: 		const authority = settings.grantAuthority();
160: 		const own = cfgToolsTextToolCallModels.get(authority)[key] !== undefined;
161: 		const state = `Text tool calls for ${preview(key)}: ${textToolCallsAllowed(settings, model) ? "on (dangerous)" : "off"}`;
162: 		if (own) return `${state}, set for this model.`;
163: 		if (cfgToolsTextToolCalls.isConfigured(authority)) return `${state}, from ${cfgToolsTextToolCalls.id}.`;
164: 		return this.#madeNativeCall(key)
165: 			? `${state}. It makes regular tool calls, so it does not need them.`
```

### `edit.recoverInlineEdits`
`edit/settings.ts:136-147`：
```ts
136: export const cfgEditRecoverInlineEdits = register({
137: 	id: "edit.recoverInlineEdits",
138: 	type: "boolean",
139: 	default: true,
140: 	ui: {
141: 		tab: "files",
142: 		group: "Editing",
143: 		label: "Recover Inline Edit Payloads",
144: 		description:
145: 			"For models that write tool calls as text, run edit payloads the model writes as plain text by converting them into edit tool calls. Follows Dangerously Enable In-Band Text Tool Calls, and shares its warning",
146: 	},
147: });
```
`sdk.ts:5928-5938`：
```ts
5928: 						lacksIntent: textToolCallRefusal(call) === "no-intent",
5929: 					}));
5930: 					await session?.textToolCallConsent.ask({ kind: "calls", calls: written }, request.model, signal);
5931: 				}
5932: 				if (cfgEditRecoverInlineEdits.get(settings)) {
5933: 					// The live tool is an ExtensionToolWrapper whose proxy forwards the
5934: 					// EditTool `mode` getter; a bridge/custom edit tool without a sloppy
5935: 					// mode (e.g. Cursor's replace-pinned pi_edit) never recovers.
5936: 					const editTool = agent.state.tools.find(tool => tool.name === "edit") as { mode?: EditMode } | undefined;
5937: 					// Only a model that writes its tool calls as text gets an edit
5938: 					// recovered from its reply; elsewhere a payload in text is a quote or a slip.
```

### `steeringTarget`
`modes/settings.ts:1267-1279`：
```ts
1267: export const cfgSteeringTarget = register({
1268: 	id: "steeringTarget",
1269: 	type: "enum",
1270: 	values: ["steer", "aside"] as const,
1271: 	default: "steer",
1272: 	ui: {
1273: 		tab: "interaction",
1274: 		group: "Input",
1275: 		label: "Steering Target",
1276: 		description:
1277: 			"What Enter does while the agent works: steer sends the message to the agent; aside answers it right away in the agent's voice, from one side conversation per run, and steers the agent only with requests it must act on (press Enter twice quickly to send straight to the agent)",
1278: 	},
1279: });
```
`modes/controllers/input-controller.ts:2010-2016`：
```ts
2010: 				// An inline `/loop` body queued here arms the loop only when it is
2011: 				// an actual model prompt. Skill/bash/python bodies never reach this
2012: 				// branch, but an extension-command body would otherwise be retained
2013: 				// as loopPrompt while the drain executes it locally — and idle
2014: 				// submissions never arm commands.
2015: 				if (submittedMode === "loop" && !this.#isLocalExtensionCommand(text)) this.ctx.setLoopPrompt(text);
2016: 				return;
```
`modes/controllers/btw-controller.ts:699-710`：
```ts
699: 			if (id === focused || note.folded.peek() || isRunning(note.record.peek())) continue;
700: 			this.#autoFoldAside(note);
701: 		}
702: 	}
703: 
704: 	/**
705: 	 * Whether Tab folds `view`: only the open card held above the composer, only while `steeringTarget` is
706: 	 * `aside`, and only when the composer has no use for Tab but listing files.
707: 	 */
708: 	#tabFolds(view: BtwAsideView): boolean {
709: 		return (
710: 			view === this.#heldAside &&
```

### `tools.textToolCalls`
`session/context-settings.ts:552-564`：
```ts
552: export const cfgToolsTextToolCalls = register({
553: 	id: "tools.textToolCalls",
554: 	type: "boolean",
555: 	default: false,
556: 	ui: {
557: 		tab: "context",
558: 		group: "Experimental",
559: 		label: "Dangerously Enable In-Band Text Tool Calls",
560: 		condition: "textToolCallsNotProject",
561: 		description:
562: 			"Run tool calls a model writes as text instead of calling the tool: DeepSeek, Kimi K2 and Qwen-on-Ollama calls, tool calling for models without tool support (see Tool Calling Mode), and edit payloads written in a reply. Danger: a file, web page or image can get the model to write out a call, and omp cannot tell it from one the model meant. Off, such calls are reported as failed and the first one asks whether to enable them for that model, unless it has made a regular tool call before; set this to false yourself to never be asked. /text-tools switches the current model. A call without the intent its tool asks for is refused even if this is on. Project settings cannot set this",
563: 	},
564: });
```
`session/text-tool-call-consent.ts:72-77`：
```ts
72: export function textToolCallsAllowed(settings: Settings, model: Model<Api>): boolean {
73: 	if (hasKnownNativeToolCalls(model)) return false;
74: 	const authority = settings.grantAuthority();
75: 	const entry = cfgToolsTextToolCallModels.get(authority)[modelKey(model)];
76: 	return entry === undefined ? cfgToolsTextToolCalls.get(authority) : entry === true;
77: }
```
`config/settings-ui.ts:53`：
```ts
53: 	unpausedProvidersNotProject: whenSettings(s => cfgAuthUnpausedProviders.provenance(s) !== "project"),
```
`edit/magic.ts:454`：
```ts
454: 		textToolCalls: cfgToolsTextToolCalls.get(session.settings.grantAuthority()),
```
`sdk.ts:5131,5912,5984`：
```ts
5131: 			// namespace catalog; native tool calling lets the compact name list suffice.
5912: 			sanitizeToolText,
5984: 			pruneToolDescriptions,
```

## 6. 本机 `steeringTarget` 切换、`omp-configs` 分支 C 闭环与凭据脱敏核验

- 切换命令：`write` 写入 `cfg://steeringTarget/save`，输出 `Saved steeringTarget = "aside" to the global config (was "steer").`。
- 仓库回同步：`./sync.py --dry-run pull` 确认仅 `omp-config` 为 `would-update` 且跳过 2 个既有缺失来源（`opencode-plugin-rtk` `/home/cpf/.config/opencode/plugins/rtk.ts`、`opencode-plugin-win-ntf-notify` `/home/cpf/.config/opencode/plugins/win-ntf-notify.ts`）；执行 `./pull.sh` 输出 `pull: updated=1 would_update=0 unchanged=107 missing=2 protected_slots=51`。

`git diff omp/agent/config.yml`：
```diff
diff --git a/omp/agent/config.yml b/omp/agent/config.yml
index 301e969..fca03d6 100644
--- a/omp/agent/config.yml
+++ b/omp/agent/config.yml
@@ -734,4 +734,4 @@ extensionRenderers:
   transcriptPresenters: true
 update:
   auto: false
-steeringTarget: steer
+steeringTarget: aside
```

- 分支 C 译文更新（`.agents/skills/omp-configs/translations.json`）：补齐 5 条缺译（`auth.broker.extensions`、`auth.gateway.extensions`、`plugins.doctor.loadExtensions`、`tools.textToolCallModels`、`_surfaces.slashCommands["text-tools"]`），更新 3 条指纹变更译文（`tools.textToolCalls`、`edit.recoverInlineEdits`、`steeringTarget`）；`jq empty` 校验通过。
- 渲染与单测验证：`render-html.mjs` 重新生成 `.agents/skills/omp-configs/cache/settings.html`（`stat -c "%s"` 实测 `823893` bytes）；`(cd .agents/skills/omp-configs/tests && bun test ./omp-configs.test.ts)` 通过：`24 pass / 0 fail`（`509.00ms`）。
- 凭据字段核验（`cache/settings.json` 全部 9 项 `credential: true` 字段）：

| 设置 ID | status | configured | default | effective |
| --- | --- | --- | --- | --- |
| `auth.broker.token` | `unset` | `false` | `None` | `None` |
| `live.apiKey` | `unset` | `false` | `None` | `None` |
| `mnemopi.embeddingApiKey` | `unset` | `false` | `None` | `None` |
| `mnemopi.llmApiKey` | `unset` | `false` | `None` | `None` |
| `hindsight.apiToken` | `unset` | `false` | `None` | `None` |
| `dev.autoqaPush.token` | `unset` | `false` | `None` | `None` |
| `searxng.token` | `unset` | `false` | `None` | `None` |
| `searxng.basicPassword` | `unset` | `false` | `None` | `None` |
| `images.urls.credentials` | `unset` | `false` | `<redacted>` | `<redacted>` |
