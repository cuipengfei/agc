# OMP 19.5.1 配置增量、TUI 可见性与 Mnemopi 阈值核查摘录

> Source: 本机 `@oh-my-pi/pi-coding-agent` 19.5.1 安装包源码、`.agents/skills/omp-configs` 快照与测试输出，2026-12-12
> Collected: 2026-12-12
> Published: 2026-12-11

## 1. 配置快照与差异

本次核查与快照采集日期为 2026-12-12。

采集条件 `OMP_AGENT_DIR=~/.omp/agent`、`OMP_PROBE_CWD=/tmp`。`dump-settings.mjs` 输出 `wrote ... version=19.5.1 total=698 onDefault=569 customized=129 credentials=9 configOnly=210`。基线为 `.agents/skills/omp-configs/cache/settings-prev.json`（19.5.0）。

`report-gaps.mjs --old cache/settings-prev.json cache/settings.json` 输出：`newVersion 19.5.1`、`previousVersion 19.5.0`、`versionComparison upgraded`、`added ["mnemopi.denseMinCosine"]`、`removed []`、`fingerprintChanged ["browser.enabled","providers.maxInFlightRequests"]`、`staleEvidence 58`、`missingTranslations 1`、`missingGroups 0`、`staleTranslations 0`。补齐翻译层与消费方证据后复跑：`missingTranslations 0`、`missingGroups 0`、`staleTranslations 0`。`render-html.mjs` 写出 `cache/settings.html (581991 bytes)`。离线测试 `bun test ./omp-configs.test.ts` 输出 `16 pass`、`0 fail`、`324 expect() calls`。

## 2. `mnemopi.denseMinCosine`

19.5.1 新增描述符号 `mnemopi.denseMinCosine`：`type number`、`default undefined (!)`、`env MNEMOPI_DENSE_MIN_COSINE`、`effective null`、`status unset`、无 `ui`。

本机 mnemopi 相关生效值：`memory.backend mnemopi`、`mnemopi.noEmbeddings false`、`mnemopi.embeddingModel text-embedding-3-small`、`mnemopi.embeddingApiUrl http://localhost:4140/v1`、`mnemopi.autoRecall true`、`mnemopi.polyphonicRecall true`、`mnemopi.recallRelevance on`、`mnemopi.denseMinCosine null`。

源码摘录（`src/mnemopi/settings.ts:277-283`）：

```ts
export const cfgMnemopiDenseMinCosine = register({
 id: "mnemopi.denseMinCosine",
 type: "number",
 default: undefined,
 // Undefined leaves the dense-cosine floor to Mnemopi's family default.
 env: { name: "MNEMOPI_DENSE_MIN_COSINE", fallback: "blank" },
});
```

`src/mnemopi/config.ts:122-123` 把它按原值传给 `providerOptions.embeddings.denseMinCosine`，注释说明非正值由 mnemopi 回退到环境变量或模型默认。

`~/.bun/install/global/node_modules/@oh-my-pi/pi-mnemopi/src/core/embeddings.ts:218-236`：

```ts
export function denseMinCosineForModel(model: string): number {
 return /qwen3|harrier/i.test(model) ? 0.5 : 0.65;
}
export function effectiveDenseMinCosine(model: string): number {
 const usable = (value: number | undefined): value is number =>
  value !== undefined && Number.isFinite(value) && value > 0;
 const override = activeEmbeddingOptions()?.denseMinCosine;
 if (usable(override)) return Math.min(1, override);
 const envValue = Number.parseFloat($env.MNEMOPI_DENSE_MIN_COSINE ?? "");
 if (usable(envValue)) return Math.min(1, envValue);
 return denseMinCosineForModel(model);
}
```

按源码实现的文字概括：Qwen3 与 Harrier 嵌入模型的默认最小余弦相似度是 0.5，其余模型是 0.65；非有限或非正值忽略，正值上限截断为 1。

消费点：`src/core/polyphonic-recall.ts:340-341` 的 `const minCosine = effectiveDenseMinCosine(model)` 用于向量通道过滤；`src/core/beam/recall.ts:1086` 的 `const denseFloor = effectiveDenseMinCosine(currentEmbeddingModel())` 用于候选打分；`src/core/beam/recall.ts:1366` 把 `denseMinCosine` 放进增强召回缓存键。

## 3. 两个指纹变化的键

`browser.enabled`：旧描述 `Enable the browser eval prelude for scripted browser automation`；新描述 `Enable the browser eval prelude and the headless browser fallback for URL reads`。指纹从 `c89cc52fd95f3b5a` 变为 `73d3abdc105804d5`。本机 `effective true`、`status default-explicit`。消费方：`src/tools/browser/settings.ts:7-17`、`src/tools/fetch.ts:374`、`src/tools/browser/prelude-definition.ts:98`、`src/sdk.ts:3139,3237`、`src/eval/mentionable-preludes.ts:40`、`src/session/agent-session.ts:3801,3897-3905`、`src/slash-commands/builtin-collaboration.ts:463,467,486`。

`providers.maxInFlightRequests`：新描述 `Omitted providers use their auth rule's cap, if any, and are otherwise unlimited; an entry may lower that cap but never raise it.`。指纹从 `736bec126602b8b1` 变为 `392079f920bf664c`。本机 `effective {}`、`status default-explicit`。消费方：`src/session/settings.ts:242-258`、`src/session/session-provider-boundary.ts:249-251`、`src/session/settings-stream-fn.ts:156-164,183`、`src/session/side-request.ts:119-122`、`src/daemon/modules/provider-slots.ts`、`src/ui/overlays/settings/provider-limits.tsx:20-29,70-100`。

## 4. TUI 可见性规则与 `tuiEditable` 标记

`~/.bun/install/global/node_modules/@oh-my-pi/pi-coding-agent/src/config/settings-defs.ts:183-248` 的 `entryToSettingDef` 以 `const { path, ui } = entry; if (!ui) return null;` 开头。因此无 `ui` 的键不进入 TUI `/settings`。另外 `number` 且 `ui.options` 缺失或为 `runtime` 返回 null，`array` 且无 `ui.editor === "json"` 与 options 也返回 null。

以 `getAllSettingDefs` 对 698 个描述符实测：`tuiEditable true` 488 项，`tuiEditable false` 210 项；其中 172 项完全无 `ui`，38 项有 `ui` 但仍被类型规则隐藏。后一类例子：`tui.wheelLines`、`prewalk.escalateTimeoutMs`、`model.toolCallLoopGuard.threshold`、`retry.maxDelayMs`、`providers.ollama-cloud.maxConcurrency`。

`src/internal-urls/cfg-protocol.ts:1-21` 写明写路径：`cfg://<setting>` 是会话级覆盖，`cfg://<setting>/save` 写入全局 `config.yml`，因此不在 TUI 显示的键仍可由 agent 经 `cfg://` 写入并经用户审批。

`.agents/skills/omp-configs/scripts/dump-settings.mjs` 新增 `tuiEditable` 字段和 `counts.configOnly`；`scripts/render-html.mjs` 新增「仅配置」标签与筛选；`tests/omp-configs.test.ts` 新增两条行为测试。18 项改动后离线测试输出 `16 pass`、`0 fail`、`324 expect() calls`。

## 5. 证据边界

`effective` 只反映配置文件解析结果，不含环境变量与命令行覆盖。210 项「不在 TUI」由源码规则推断，未在 TUI 中逐项手工尝试。向量召回阈值的跨端点一致性由 `effectiveDenseMinCosine` 不区分 provider 分支推断，未做召回质量 A/B。
