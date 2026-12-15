# OMP cfg:// 写入保存实测与 stt.enabled 停用源码摘录

> Source URL: 本机安装源码 `/home/cpf/.bun/install/global/node_modules/@oh-my-pi/pi-coding-agent/src/`（`internal-urls/cfg-protocol.ts`、`modes/interactive-mode.ts`、`stt/settings.ts`）与本会话 `cfg://` 实测
> Collected: 2026-12-15
> Published: 2026-12-15

## 1. `cfg-protocol.ts` 写入门控与 `/save` 落盘摘录

来源：`/home/cpf/.bun/install/global/node_modules/@oh-my-pi/pi-coding-agent/src/internal-urls/cfg-protocol.ts`

- 第 357-373 行（`writerSettings`）：

```ts
function writerSettings(context: WriteContext | undefined): Settings {
	const session = callerSession(context);
	if ((session.taskDepth ?? 0) > 0) {
		throw new Error(
			`Subagents cannot change settings. Report the setting you need changed to the parent agent instead of writing ${CFG_URL_PREFIX}.`,
		);
	}
	if (session.settingsApproval !== true) {
		throw new Error(
			`Changing settings requires user approval, but this session has no interactive UI. Ask the user to change the setting themselves.`,
		);
	}
	return session.settings;
}
```

- 第 387-389 行（`promptDoc`）：

```ts
	/** Advertised only where writes can be approved; subagents and headless sessions never see `cfg://`. */
	promptDoc(host: SchemeHost): string | undefined {
		return host.settingsApproval ? cfgPromptDoc.trim() : undefined;
	}
```

- 第 418-556 行（`write` 关键路径）：
  - 先调用 `leaf.assertWritable(value)` 校验写入值，在提示审批前拦截非法值；
  - 若非 `/save` 且受非 fallback 环境变量等高层覆盖（`shadowingLayer`），直接抛错；若为 `/save` 且存在更高层覆盖（`ABOVE_GLOBAL = ["env", "runtime", "overlay", "project"]`），在 `request.shadowedBy` 记录遮蔽层并仍询问保存；
  - 经 `approvalQueue` 串行调用 `decide(host, request, sessionId, context?.signal)`；
  - `/save` 分支执行 `leaf.set(persistent, value)`（record 类型按 entry 写入 `record.setEntry`）后调用 `await persistent.flush()` 写入 `~/.omp/agent/config.yml`；若 `settings === persistent` 则调用 `leaf.clearOverride(settings)`，随后调用 `host.applied({ path: leaf.id, value: leaf.get(settings), settings, save })` 通知当前会话立即应用。

## 2. 本会话 `write cfg://<key>/save` 三次实测输出（2026-12-15）

1. 关闭语音听写输入：
   - 写入 `cfg://stt/enabled/save`，内容 `"false"`
   - 返回：`Saved stt.enabled = false to the global config (was true).`
   - 回读 `cfg://stt/enabled`：
     - `stt.enabled: false`
     - `type: boolean`
     - `default: false`
     - `source: global config`
     - `description: Enable speech-to-text input via microphone`
   - 磁盘文件 `~/.omp/agent/config.yml`（第 335-338 行）保留显式键值：
     ```yaml
     stt:
       enabled: false
       language: en
       submitTrigger: never
     ```

2. 切换全屏模式并恢复：
   - 写入 `cfg://tui/screen/save`，内容 `"fullscreen"` -> 返回 `Saved tui.screen = "fullscreen" to the global config (was "inline").`
   - 回读 `cfg://tui/screen`：`tui.screen: "fullscreen"`、`source: global config`；`~/.omp/agent/config.yml` 第 202 行写入 `screen: fullscreen`。
   - 再次写入 `cfg://tui/screen/save`，内容 `"inline"` -> 返回 `Saved tui.screen = "inline" to the global config (was "fullscreen").`
   - 回读 `cfg://tui/screen`：`tui.screen: "inline"`、`default: "inline"`、`source: global config`；`~/.omp/agent/config.yml` 第 202 行写回 `screen: inline`。

## 3. `interactive-mode.ts` 对 `stt.enabled` 与 `tui.screen` 的实时消费

来源：`/home/cpf/.bun/install/global/node_modules/@oh-my-pi/pi-coding-agent/src/modes/interactive-mode.ts`

- 第 2107-2110 行（订阅 `cfgSttEnabled` 更新输入框控件）：

```ts
		const syncDictation = (enabled: boolean): void =>
			this.#frame.dictation.set(enabled ? (this.#sttController?.state ?? "idle") : undefined);
		syncDictation(cfgSttEnabled.get(settings));
		this.#eventBusUnsubscribers.push(cfgSttEnabled.listen(settings, syncDictation));
```

- 第 2240 行与第 3947-3956 行（`tui.screen` 变更同步到 `#frame.screen`）：

```ts
		this.#frame.screen.set(cfgTuiScreen.get(this.settings));
```

- 第 7825-7842 行（`dictationSpaceHold` 与 `#readySTTController` 门控）：

```ts
	dictationSpaceHold(target: DictationTarget): SpaceHoldHandler {
		return {
			enabled: () => cfgSttEnabled.get(settings),
			onStart: () => void this.#readySTTController()?.start(target, this.#dictationCallbacks(target)),
			onEnd: () => void this.#sttController?.stop(),
		};
	}

	#readySTTController(): STTController | undefined {
		if (this.#liveCommandController.active) {
			this.showWarning("End live mode before using push-to-talk speech input.");
			return undefined;
		}
		if (!cfgSttEnabled.get(settings)) {
			this.showWarning("Speech-to-text is disabled. Enable it in settings: stt.enabled");
			return undefined;
		}
```
