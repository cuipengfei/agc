# OMP `19.8.9 → 19.8.11` 配置增量、`capEffortAtParent` 源码语义与本机配置核对快照

> Source: `.agents/skills/omp-configs/cache/settings-prev.json`（`19.8.9`）与 `settings.json`（`19.8.11`）快照对比（`dump-settings.mjs`，探测目录 `/tmp`、用户配置目录 `/home/cpf/.omp/agent`）；本机 `@oh-my-pi/pi-coding-agent` `19.8.11` 源码 `src/task/settings.ts` 与 `src/task/executor.ts`；本仓配置副本 `omp/agent/config.yml`、`opencode/opencode.jsonc`、`omp/agent/extensions/opencode-request-adapter.ts`；本会话 `curl` 端口探测
> Collected: 2026-12-23
> Published: Unknown

## 1. 快照整体计数与键差异（`19.8.9` → `19.8.11`）

```text
prev version: 19.8.9, cur version: 19.8.11
added: []
removed: []
fingerprint changed: ['btw.inject', 'providers.fireworksTier']
prev.counts = {"total": 721, "effectiveDefault": 588, "customized": 133, "credentials": 9, "configOnly": 212, "slashCommands": 95, "keybindings": 103, "keybindingsCustomized": 0, "mentions": 9, "magicKeywords": 5, "internalUrls": 19, "cliCommands": 58}
cur.counts = {"total": 721, "effectiveDefault": 589, "customized": 132, "credentials": 9, "configOnly": 212, "slashCommands": 95, "keybindings": 103, "keybindingsCustomized": 0, "mentions": 9, "magicKeywords": 5, "internalUrls": 19, "cliCommands": 58}
```

补充口径核查（会话内读 `.agents/skills/omp-configs/scripts/report-gaps.mjs` 行为及运行输出确认）：
- `report-gaps` 输出的 `staleTranslations` 只检查 `translations.json` 中存在但当前快照已不存在的孤儿键，不检查现存键的英文 `description` 变更。
- 运行 `report-gaps` 对 `19.8.9 → 19.8.11` 输出 `staleTranslations: 0`、缺译 `0`；`behavior-evidence.json` 中 `80` 项既有设置的源码证据版本低于 `19.8.11`（`staleEvidence`）。

## 2. 两项指纹变更设置的完整快照 JSON

`btw.inject`（`prev` → `cur`）：

```json
{
  "id": "btw.inject",
  "type": "boolean",
  "group": "Input",
  "label": "/btw Steering Inject",
  "description": "When you ask /btw for a steering prompt, it drafts one in <inject> tags, highlighted in the answer; Alt+I (app.btw.inject) sends it to the main session",
  "default": false,
  "tuiEditable": true,
  "effective": true,
  "configured": true,
  "isDefault": false,
  "status": "customized",
  "fingerprint": "ca129c670e934287"
}
```
（上块为 19.8.9 节选；`prev.btw.inject` 完整未列字段为 `"items": null, "normalize": null, "validate": null, "enumValues": null, "credential": false`。）

```json
{
  "id": "btw.inject",
  "type": "boolean",
  "group": "Input",
  "label": "/btw Steering Inject",
  "description": "When /btw gets an actionable request, correction, or preference for the main session, offer a drafted steer in <inject> tags to send with a click or Alt+I (app.btw.inject)",
  "default": true,
  "tuiEditable": true,
  "effective": true,
  "configured": true,
  "isDefault": true,
  "status": "default-explicit",
  "fingerprint": "bc9204e17b91a8b6"
}
```

`providers.fireworksTier`（`prev` → `cur` 仅 `description` 与 `fingerprint` 变化，其余字段不变）：
- 旧 `description`：`Serving path for Fireworks requests. Priority sends service_tier: "priority" for higher reliability during peak traffic at a higher price; Standard omits it. Fast (-fast) models ignore this — Fast is its own serving path.`（`fingerprint: "8c28e5ccc080006c"`）
- 新 `description`（完整 JSON 原样）：

```json
{
  "id": "providers.fireworksTier",
  "type": "enum",
  "group": "Fireworks",
  "label": "Fireworks Tier",
  "description": "Serving path for Fireworks and Fireworks Nexus requests. Priority sends `service_tier: \"priority\"` for higher reliability during peak traffic at a higher price; Standard omits it. Fast (`-fast`), Ultrafast, Flex, and router models without a Priority lane ignore this.",
  "default": "standard",
  "enumValues": [
    "standard",
    "priority"
  ],
  "tuiEditable": true,
  "effective": "standard",
  "configured": true,
  "isDefault": true,
  "status": "default-explicit",
  "fingerprint": "88c78e482d040a43"
}
```

## 3. `task.capEffortAtParent` 源码定义与运行时封顶逻辑原文

`src/task/settings.ts:728-739`（本机 `19.8.11`）：

```ts
export const cfgTaskCapEffortAtParent = register({
	id: "task.capEffortAtParent",
	type: "boolean",
	default: true,
	ui: {
		tab: "tasks",
		group: "Subagents",
		label: "Cap Subagent Effort at Parent",
		description:
			"Keep subagents from thinking harder than the session that spawned them: the parent's thinking level caps the child's own level, `effort` hints and later effort changes, also after a revive, and a parent thinking `off` spawns its subagents with thinking off. Disable to let each subagent think at its own configured level. A user's `^model:level` tag is never capped.",
	},
});
```

`src/task/executor.ts:5889-5899`（本机 `19.8.11` 源码注释与计算逻辑）：

```ts
5889: 			// The parent's effort caps the child on top of that ceiling; unlike it, a model whose floor is above the
5890: 			// parent's effort runs at its floor instead of failing the spawn (see capEffortCeilingAtParent).
5891: 			const taskCeiling =
5892: 				options.effort !== undefined || options.perCallModelGrants ? taskEffortCeiling(settings) : undefined;
5893: 			const parentThinking = cfgTaskCapEffortAtParent.get(settings) ? options.parentThinkingLevel : undefined;
5894: 			const parentEffort =
5895: 				parentThinking === ThinkingLevel.Off || parentThinking === ThinkingLevel.Inherit
5896: 					? undefined
5897: 					: parentThinking;
5898: 			const spawnEffortCeiling = parentEffort ? capEffortCeilingAtParent(taskCeiling, parentEffort) : taskCeiling;
5899: 			const modelEffortCeiling = effortCeilingFor(spawnEffortCeiling, model);
```

（源码事实小结：父会话 thinking 作为子 agent 等级、`effort` hint 与后续变更的上限，不拉高子 agent 原本更低的配置；`parentThinking` 为 `Off` 时子 agent 关闭思考，`Inherit` 不施加父级上限；`^model:level` 标签豁免；目标模型自身最低档高于父级上限时按模型最低档运行而 spawn 不失败。）

## 4. 本机配置核对快照（12-22 23:57 至 12-23 00:00 时点）

- `omp/agent/config.yml` 相关行：

  ```yaml
  27:   - opencode-zen/*
  28:   - opencode-go/*
  41: disabledProviders:
  42:   - claude-plugins
  44:   - opencode
  45:   - claude
  91:   task: opencode-go/glm-5.3:max
  95:   default: opencode-go/deepseek-v4.1-flash-fast:max
  234: defaultThinkingLevel: high
  ```

- `opencode/opencode.jsonc:198-202`：

  ```json
  198:   "plugins": [
  199:     "oh-my-openagent@5.1.108",
  200:     "@tarquinen/opencode-dcp",
  201:     "@plannotator/opencode"
  202:   ],
  ```

- `omp/agent/extensions/opencode-request-adapter.ts:33`：`const USER_AGENT = "opencode/2.0.29"`。
- 本机 `curl http://localhost:4140/v1/models` 与后端 `4142`–`4146` 各端口 `/v1/models` 实测（2026-12-22 23:58 至 2026-12-23 00:00）：各实例均返回 `18` 个模型（含 `gpt-6-astra`、`gpt-6.2-sol`、`gpt-6.3-astra`、`gemini-4-carbon`、`gemini-4-hydrogen`、`gemini-4-neon` 等），匹配 `claude` 的模型数量为 `0`；`4140` 上 `gpt-ada` 亦未出现。4140 当时 `/status` 显示 `company`（端口 `4142`，`healthy: true`）在运行。
- 端口监听与 `./pull.sh` 检查（同一时点）：`ss -tln` 监听列表含 `4140`、`4142`–`4146`、`2048`、`8083`，无 `8787`（Codex `config.toml` 的 `cop` provider 与 Prime `models.json` 的 `c8787` 指向 `http://localhost:8787/v1`，当时连接超时）；`./pull.sh` 结果 `updated=0, missing=2`，缺失项为本机 `/home/cpf/.config/opencode/plugins/` 下的 `rtk.ts` 与 `win-ntf-notify.ts`。

> 注：本节是时点观测快照（尤其端口模型清单与监听端口），随本机服务重启或刷新而变化，不代表固定配置事实。
