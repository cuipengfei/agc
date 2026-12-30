# OMP 19.8.16 → 19.9.0 配置增量与 Yield to Ask / Media 机制源码摘录

> Source: 本机 `.agents/skills/omp-configs` 在 `/tmp` 探测目录对 OMP `19.8.16` 与 `19.9.0` 的快照对比（用户配置目录 `/home/cpf/.omp/agent`）；本机 `@oh-my-pi/pi-coding-agent@19.9.0` 源码直读
> Collected: 2026-12-30
> Published: Unknown

## report-gaps 19.8.16 → 19.9.0 摘要

下方以统一格式摘记两次差异报告的计数和键名，省略历史证据清单；不是命令的原始 JSON。

```json
{
  "previousVersion": "19.8.16",
  "newVersion": "19.9.0",
  "versionBumped": true,
  "versionComparison": "upgraded",
  "counts": {
    "freshKeys": 731,
    "baselineKeys": 729,
    "added": 4,
    "removed": 2,
    "fingerprintChanged": 3,
    "staleEvidence": 96,
    "needsReviewOnVersionBump": 96,
    "missingTranslations": 0,
    "missingGroups": 0,
    "staleTranslations": 0,
    "surfaceMissingTranslations": 0,
    "surfaceStaleTranslations": 0
  },
  "added": [
    "dev.perfPush.endpoint",
    "dev.perfPush.token",
    "features.yieldToAsk",
    "media.enabled"
  ],
  "removed": [
    "generate_image.enabled",
    "speechgen.enabled"
  ],
  "fingerprintChanged": [
    "paste.autoFileThreshold",
    "paste.largeMenuThreshold",
    "tts.localSpeed"
  ],
  "surfaces": {
    "slashCommands": { "freshKeys": 97, "baselineKeys": 97, "added": 0, "removed": 0, "fingerprintChanged": 0 },
    "keybindings": { "freshKeys": 103, "baselineKeys": 103, "added": 0, "removed": 0, "fingerprintChanged": 0 },
    "mentions": { "freshKeys": 10, "baselineKeys": 9, "added": 1, "removed": 0, "fingerprintChanged": 0, "addedIds": ["prelude:media"] },
    "magicKeywords": { "freshKeys": 5, "baselineKeys": 5, "added": 0, "removed": 0, "fingerprintChanged": 0 },
    "internalUrls": { "freshKeys": 19, "baselineKeys": 19, "added": 0, "removed": 0, "fingerprintChanged": 0 },
    "cliCommands": { "freshKeys": 58, "baselineKeys": 58, "added": 0, "removed": 0, "fingerprintChanged": 0 }
  }
}
```

按差异报告，斜杠命令 97、快捷键 103、魔法关键词 5、内部 URL 19、CLI 子命令 58，数量和指纹均不变。验收时，设置与交互面均无漏译或过期译文，分组无缺译。7 项变化设置的证据均为 19.9.0；omp-configs 单测输出为 24 pass、0 fail、579 expect() calls；生成的 HTML 在浏览器中显示 @media 的中文条目。

快照级计数变化（19.8.16 → 19.9.0）：`total` 729→731，`effectiveDefault` 598→601，`customized` 131→130，`credentials` 9→10，`configOnly` 218→218，`mentions` 9→10。两版保留的设置逐项比较 default 字段，没有发现差异。

## 新增/移除/变化设置的字段快照摘录

19.8.16 快照中 `generate_image.enabled`：`{"description": "Enable the generate_image tool (text-to-image generation and editing). Mounted as a tool command when tools.commands is on.", "default": false, "status": "customized", "effective": true}`（本机显式开启）。

19.8.16 快照中 `speechgen.enabled`：`{"description": "Enable the tts tool for on-device (Phonon) or xAI Grok Voice speech-file synthesis", "default": false, "status": "default-explicit", "effective": false}`（本机显式关闭）。

19.9.0 快照中 `media.enabled`：`{"description": "Enable media in eval: images, speech and transcription, audio, video, 3D meshes, and hosted jobs. Available actions depend on local models and provider logins", "default": true, "status": "unset", "effective": true, "tuiEditable": true}`。

19.9.0 快照中 `features.yieldToAsk`：`{"description": "Detect when the assistant yields in prose asking for confirmation or a choice and open an interactive ask form before marking the turn complete.", "default": "auto", "status": "unset", "effective": "auto", "tuiEditable": true, "enumValues": ["auto", "on", "off"]}`。

19.9.0 快照中 `dev.perfPush.endpoint`：`{"description": "Full URL that receives a summary of the CPU samples every 12 hours while Background CPU Sampling is on; needs the digest token too. It names omp's own functions, threads and times, never your projects, prompts or commands", "default": null, "status": "unset", "effective": null, "tuiEditable": true}`。

19.9.0 快照中 `dev.perfPush.token`：`{"description": "Bearer token sent to the CPU sampling digest endpoint", "default": null, "status": "unset", "effective": null, "credential": true, "tuiEditable": true}`。

19.9.0 快照中 `paste.autoFileThreshold`（19.8.16 描述："Pastes over this many lines skip the large-paste menu and save straight to a local:// file. 0 disables auto-saving."）变为：“For pastes over this many lines, the large-paste menu lists "Attach as local file" first and selects it. 0 keeps the usual order.”，`default` 与 `effective` 均保持 `2000`，`status` 为 `unset`。

19.9.0 快照中 `paste.largeMenuThreshold`（19.8.16 描述结尾多一句 "pastes over paste.autoFileThreshold lines skip the menu and save to a local:// file"）变为去掉该句的版本，`default` 与 `effective` 均保持 `100`，`status` 为 `default-explicit`。

19.9.0 快照中 `tts.localSpeed` 描述由 "Speaking rate of the local TTS backend (tts tool, omp say). 1 = normal; clamped to 0.8–1.3" 变为 "Speaking rate of the local TTS backend (media.speech.speak, omp say). 1 = normal; clamped to 0.8–1.3"，`default` 与 `effective` 均保持 `1`。

19.9.0 快照中新增 `surfaces.mentions` 条目 `prelude:media`：`{"id": "prelude:media", "kind": "prelude", "name": "media", "label": "Media generation", "namespace": "int", "category": "integrations", "description": "Images, speech, video, music and 3D models", "settingId": "media.enabled", "fingerprint": "85a3f3a1ce177e79"}`。

## 源码摘录：media.enabled 消费方

`tools/settings.ts:954-964`：
```ts
export const cfgMediaEnabled = register({
	id: "media.enabled",
	type: "boolean",
	default: true,
	...
});
```

`sdk.ts:3351-3357`：
```ts
if (cfgMediaEnabled.get(settings)) {
	mediaPrelude ??= createMediaPrelude({
		available: availableMedia,
		context: () => ({ sessionManager, modelRegistry, model: session?.model ?? model, settings }),
	});
	builtins.push(mediaPrelude);
}
```

`sdk.ts:6601-6610`：
```ts
const refreshMediaRoster = (force = false): void => {
	if (!cfgMediaEnabled.get(settings) || !toolRegistry.has("eval")) return;
	if (peekStencilAuth(authStorage).status === "missing") return;
	const cloud = { authStorage, sessionId: sessionManager.getSessionId() };
	void refreshMediaKinds(cloud, settings.getStorage(), force).then(invalidateMedia);
};
...
refreshMediaRoster();
cfgMediaEnabled.listen(session, () => refreshMediaRoster());
```

`eval/mentionable-preludes.ts:42-58`：
```ts
/** Images, speech and hosted media models. */
const MEDIA_PRELUDE: MentionablePrelude = {
	name: "media",
	label: "Media generation",
	description: "Images, speech, video, music and 3D models",
	icon: "eye",
	symbol: "icon.camera",
	setting: cfgMediaEnabled,
};

/** Every mentionable prelude, in palette order. */
export const MENTIONABLE_PRELUDES: readonly MentionablePrelude[] = [COMPUTER_PRELUDE, BROWSER_PRELUDE, MEDIA_PRELUDE];
```

`eval/mentionable-preludes.ts:76-85`（`switchPrelude`）：
```ts
export function switchPrelude(host: PreludeHost, prelude: MentionablePrelude, on: boolean): boolean {
	const previous = prelude.setting.get(host.settings);
	prelude.setting.override(host.settings, on);
	if (!on || host.getEvalPreludes().some(definition => definition.name === prelude.name)) return true;
	prelude.setting.override(host.settings, previous);
	return false;
}
```

## 源码摘录：语音文件合成不自动播放

`tools/media/speech.ts:2421-2427`（本地 WAV）：
```ts
const file = await saveAudioFile(
	encodeWav(audio.pcm, audio.sampleRate),
	".wav",
	run.outputPath,
	run.cwd,
	run.callId,
);
```

`tools/media/speech.ts:2542`：
```ts
const file = await saveAudioFile(result.audio, `.${result.format}`, run.outputPath, run.cwd, run.callId);
```

`tools/media/speech.ts:2361-2366` 选择目标文件、写入音频字节并返回路径；该证据指向 speak 合成。转写由另一 action 负责，返回文本，并可按请求另存转写文件。

`speech.enabled`（自动朗读回复，与 `media.enabled` 是独立设置）在本机 19.9.0 快照中仍为 `{"default": false, "status": "default-explicit", "effective": false}`，未受本次升级影响。

## 源码摘录：features.yieldToAsk 与 judge 门控

`session/settings.ts:1294-1310`：
```ts
export const cfgFeaturesYieldToAsk = register({
	id: "features.yieldToAsk",
	type: "enum",
	values: ["auto", "on", "off"] as const,
	default: "auto",
	ui: {
		tab: "interaction",
		group: "Agent",
		label: "Yield to Ask",
		description:
			"Detect when the assistant yields in prose asking for confirmation or a choice and open an interactive ask form before marking the turn complete.",
		options: [
			{ value: "auto", label: "Auto", description: "Enabled when a native judge is available (default)" },
			{ value: "on", label: "On", description: "Always classify text-only stops in interactive TUI sessions" },
			{ value: "off", label: "Off", description: "Disabled" },
		],
	},
});
```

`judgment/index.ts:494-502`（`judgeGateOpen`）：
```ts
export function judgeGateOpen(
	mode: "auto" | "on" | "off",
	settings: Settings,
	registry: ModelRegistry | undefined,
	sessionModel?: Model,
): boolean {
	if (mode !== "auto") return mode === "on";
	return registry !== undefined && hasNativeJudge(settings, registry, sessionModel);
}
```

`judgment/index.ts:465-468`（`hasNativeJudge`）：
```ts
export function hasNativeJudge(settings: Settings, registry: ModelRegistry, sessionModel?: Model): boolean {
	const primary = primaryJudgeCandidate(settings, registry, sessionModel);
	return primary !== undefined && kindOf(primary) === "native";
}
```

`judgment/index.ts:297-301`（`textJudgeRoleChain`）：
```ts
function textJudgeRoleChain(chain: RoleChainCandidate[]): RoleChainCandidate[] {
	const firstNative = chain.findIndex(candidate => kindOf(candidate) === "native");
	if (firstNative < 0) return chain;
	return chain.filter((candidate, index) => index < firstNative || kindOf(candidate) === "native");
}
```

`judgment/index.ts:480-487` 的 `primaryJudgeCandidate` 从允许的候选中取首个没有生效拒绝记录的候选；链中较早的普通候选可以排在原生候选之前。

`session/turn-recovery.ts:1846-1870`（`handleYieldToAskStop` 入口判定链）：
```ts
async handleYieldToAskStop(assistantMessage: AssistantMessage): Promise<YieldToAskOutcome> {
	const mode = cfgFeaturesYieldToAsk.get(this.#host.settings);
	const model = this.#host.model();
	if (!judgeGateOpen(mode, this.#host.settings, this.#host.modelRegistry, model)) return "pass";
	if (this.#host.agentKind?.() === "sub") return "pass";
	if (!this.#host.canPromptYieldAsk?.()) return "pass";
	...
	if (assistantMessage.stopReason !== "stop") return "pass";
	if (assistantMessage.content.some(block => block.type === "toolCall")) return "pass";
	if (this.#host.hasQueuedMessages?.() || this.#host.abortInProgress() || this.#host.isDisposed()) {
		return "pass";
	}
	if (this.#yieldAskCount >= YIELD_TO_ASK_MAX_PER_TURN) return "pass";
	...
}
```

`session/agent-session.ts:3256-3266`（`canPromptYieldAsk`）：
```ts
canPromptYieldAsk: () =>
	this.backgroundLifecycle === "interactive" &&
	this.#evalToolSession?.tuiTranscript === true &&
	this.#agentKind === "main" &&
	this.#interactivePrompts &&
	!this.#collabReplica &&
	!this.activeVoiceCall &&
	this.#extensionRunner?.hasUI() === true &&
	typeof this.#extensionRunner.getUIContext().formDialog === "function" &&
	this.getEnabledToolNames().includes("ask") &&
	this.getToolByName("ask") !== undefined,
```

`session/agent-session.ts:7079-7094`：
```ts
if (msg.stopReason === "stop" && emptyOutputRecovery !== "terminal") {
	const yieldAskOutcome = await this.#recovery.handleYieldToAskStop(msg);
	if (yieldAskOutcome === "handled") {
		maintenanceRoute("yield-to-ask-handled");
		endLoop({ continuing: true });
		return;
	}
	...
}
```

`session/yield-to-ask.ts:38-45`：
```ts
export const YIELD_TO_ASK_MAX_PER_TURN = 3;
export const YIELD_TO_ASK_JUDGE_TIMEOUT_MS = 4_000;
export const YIELD_TO_ASK_EXTRACT_TIMEOUT_MS = 10_000;
```

`session/yield-to-ask.ts:52-56`：
```ts
export const YIELD_TO_ASK_THRESHOLDS = {
	minAsksGreenlight: 0.85,
	maxEndOfWorkWrapup: 0.5,
	maxNeedsUserPrereq: 0.6,
} as const;
```

提问阶段最多 3 次。turn-recovery.ts:1892-1920 以 4 秒和 10 秒为两段各自的最长预算，还受更短的会话判断超时约束。yield-to-ask.ts:222-230 从 0.85 起接受确认分数，还要求 actionKind 非 none/commit_ship、endOfWorkWrapup 小于 0.5、needsUserPrereq 小于 0.6。

`session/yield-to-ask.ts:233-268`（`classifyYieldToAsk`，节选）：
```ts
export async function classifyYieldToAsk(
	input: YieldToAskTurnInput,
	deps: ClassifyYieldToAskDeps,
): Promise<YieldToAskVerdict | undefined> {
	try {
		const judge = resolveJudge({
			settings: deps.settings,
			registry: deps.registry,
			sessionModel: deps.model,
			sessionId: deps.sessionId,
			metadataResolver: deps.metadataResolver,
			purpose: "yield-to-ask",
			onUsage: deps.onUsage,
			telemetry: deps.telemetry,
			cache: sharedJudgmentCache(),
		});
		const state = buildYieldToAskState(input);
		const { answers } = await judge.judge({ state, questions: QUESTIONS }, { signal: deps.signal });
		...
		return { shouldExtract: evaluateYieldToAskScores(scores), scores };
	} catch (error) {
		...
		return undefined;
	}
}
```

`session/yield-to-ask.ts:459-490`（节选）：
```ts
function getSmolModelCandidates(
	registry: ModelRegistry,
	settings: Settings,
	activeProvider?: string,
): Array<{ model: Model<Api>; thinkingLevel?: ThinkingLevel }> {
	const availableModels = cfgOffline.get(settings)
		? registry.getAvailable().filter(model => activeProvider !== undefined && model.provider === activeProvider)
		: registry.getAvailable();
	if (availableModels.length === 0) return [];
	...
	const configuredSmol = resolveModelRoleValue(settings.getModelRole("smol"), availableModels, {
		settings,
		matchPreferences,
	});
	addCandidate(configuredSmol.model, concreteThinkingLevel(configuredSmol.thinkingLevel));
	...
}
```

`session/yield-to-ask.ts:493-560` 逐个尝试表单模型：先解析配置的 smol，再按内置 smol 候选补充；从模型响应解析结构化选项并生成表单。`session/turn-recovery.ts:1956-1991` 将已提交的答案作为用户 follow-up 续跑，未提交或无有效结果则放行原本的结束流程。session/yield-to-ask.ts:552-554 先解析结构，再由 renderExtractedAskHtml 渲染；其内部用 parseHtmlForm 校验。

## 粘贴与性能摘要的消费方

`modes/controllers/input-controller.ts:4057-4067` 先按 `paste.largeMenuThreshold`（默认 100 行，0 关闭菜单）检查，达到阈值才弹出菜单；`4092-4098` 对纯文本超过 `paste.autoFileThreshold`（默认 2000 行）预选 "Attach as local file"；`4117-4119` 仅在选择该项后才保存。`perf/digest.ts:29-30,56-64` 规定 12 小时间隔，地址和令牌都必须非空；`perf/sampler.ts:170-173,190` 将上报安排在后台采样路径。`tts/models.ts:130-141,224-228,245-248` 将本地语速限制在 0.8–1.3。

## 本机配置核对

直接读取本机配置的匹配行（`/home/cpf/.omp/agent/config.yml:93,101,288-294,373-376`；下列为这些行的 YAML 摘编）：

```yaml
modelRoles:
  smol: copilot-api/gpt-6.1-terra:low
  judge: copilot-api/microsoft-decision-1-1
retry:
  fallbackChains:
    judge:
      - copilot-api/gpt-6-luna-decisions
      - google/gemini-decision-1
      - typesafe-zen/jev-1.13-free
      - "@tiny"
      - "@smol"
      - "@default"
ask:
  timeout: 0
  notify: "on"
  enabled: true
```

本机 `models.yml` 读取被拦截，模型 API 定义仅来自脱敏后的仓库版本。

`omp/agent/models.yml:139-160`（摘编）：
```yaml
- id: gpt-6-luna-decisions
  name: GPT-6 Luna Decisions
  api: openai-decisions
  reasoning: false
  input: [text, image]
- id: microsoft-decision-1-1
  name: Microsoft-Decision-1.1
  api: typesafe
  baseUrl: http://localhost:4140
  reasoning: false
  input: [text]
```

`models.noJudge`、`models.offline` 本机均为 `false`（19.9.0 快照 `status: unset`，`effective: false`）。

其他前置开关（19.9.0 本机快照）：`features.unexpectedStopDetection` → `{"status": "customized", "effective": "smart"}`；`speech.enabled` → `{"status": "default-explicit", "effective": false}`；`stt.enabled` → `{"status": "default-explicit", "effective": false}`；`dev.perfSampling` → `{"status": "unset", "effective": false}`；三个相关环境变量 `PI_PERF_SAMPLING`、`PI_PERF_PUSH_URL`、`PI_PERF_PUSH_TOKEN` 在本会话环境中均未设置。

`modelRoles` 选摘（19.9.0 快照 `effective` 字段）：`judge: copilot-api/microsoft-decision-1-1`、`smol: copilot-api/gpt-6.1-terra:low`、`tiny: aistudio-local/gemini-helium:high`、`default: sensenova/deepseek-flash:max`；`image: aistudio-local/gemini-nano-banana-3`（两版快照相同）。

本次没有向模型发送试验请求，也没有观测到通过此机制弹表单或媒体文件实际生成。快照来自 /tmp，不含当前项目或会话覆盖。
