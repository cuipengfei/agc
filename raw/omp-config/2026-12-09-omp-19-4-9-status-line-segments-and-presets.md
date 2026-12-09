# OMP 19.4.9 状态栏段、预设解析与徽章取证

> Source: 本机 `@oh-my-pi/pi-coding-agent` `19.4.9` 安装源码直读（`/home/cpf/.bun/install/global/node_modules/@oh-my-pi/pi-coding-agent/src`），2026-12-09；本机 `/home/cpf/.omp/agent/config.yml` 改前改后实测与 `Settings.loadReadOnly` 输出
> Collected: 2026-12-09
> Published: Unknown

本文摘录基于 OMP 19.4.9（@oh-my-pi/pi-coding-agent）安装包源码与 2026-12-09 的本机实测；下文行号仅作定位线索。

## 1. 段 ID 全集与 custom 兜底默认（`src/config/status-line-schema.ts`）

```ts
export const STATUS_LINE_SEGMENT_IDS = [
	"pi",
	"status",
	"model",
	"mode",
	"path",
	"git",
	"pr",
	"subagents",
	"token_in",
	"token_out",
	"token_total",
	"token_rate",
	"cost",
	"context_pct",
	"context_total",
	"time_spent",
	"time",
	"session",
	"hostname",
	"cache_read",
	"cache_write",
	"cache_hit",
	"cache",
	"session_name",
	"usage",
	"collab",
	"stream",
	"vim",
	"tree",
] as const;

/** Baseline segments used when Custom is selected without segment overrides. */
export const CUSTOM_STATUS_LINE_DEFAULTS: {
	readonly left: StatusLineSegmentId[];
	readonly right: StatusLineSegmentId[];
} = {
	left: ["vim", "model", "mode", "path", "git", "pr"],
	right: ["session_name", "token_total", "cost", "context_pct"],
};

export const CONTEXT_LINE_MODE_VALUES = ["off", "percentage", "annotated", "embedded"] as const;

export const STATUS_LINE_PRESET_VALUES = ["default", "minimal", "compact", "full", "nerd", "ascii", "custom"] as const;

export const STATUS_LINE_SEPARATOR_VALUES = [
	"powerline",
	"powerline-thin",
	"slash",
	"pipe",
	"block",
	"none",
	"ascii",
] as const;
```

计数：`STATUS_LINE_SEGMENT_IDS` 共 29 项。

## 2. 预设定义（`src/modes/view-model/status-line/presets.ts`）

```ts
export const STATUS_LINE_PRESETS: Record<StatusLinePreset, PresetDef> = {
	default: {
		leftSegments: ["pi", "vim", "model", "mode", "collab", "stream", "path", "git", "pr", "context_pct", "cost"],
		rightSegments: ["session_name"],
		separator: "powerline-thin",
		segmentOptions: {
			model: { showThinkingLevel: true },
			path: { abbreviate: true, maxLength: 40, stripWorkPrefix: true },
			git: { showBranch: true, showStaged: true, showUnstaged: true, showUntracked: true },
		},
	},
	// … minimal / compact / full / nerd / ascii 省略
	custom: {
		// User-defined - these are just defaults that get overridden
		leftSegments: [...CUSTOM_STATUS_LINE_DEFAULTS.left],
		rightSegments: [...CUSTOM_STATUS_LINE_DEFAULTS.right],
		separator: "powerline-thin",
		segmentOptions: {},
	},
};
```

旁证：`full` 的 `rightSegments` 含 `cache_hit`、`nerd` 的 `rightSegments` 含 `cache`、`token_*`、`time`、`usage`，两者 `leftSegments` 都含 `subagents`。

## 3. 生效设置的计算（`src/ui/status/segments.ts`）

```ts
/** The preset's segments and options under the user's overrides; segment lists apply to `custom` only. */
export function effectiveStatusSettings(settings: StatusLineSettings): EffectiveStatusSettings {
	const preset = STATUS_LINE_PRESETS[settings.preset ?? "default"] ?? STATUS_LINE_PRESETS.default;
	const custom = settings.preset === "custom";
	const options: Record<string, Record<string, unknown>> = {};
	for (const source of [preset.segmentOptions, settings.segmentOptions] as Record<string, object>[]) {
		for (const id in source) options[id] = { ...options[id], ...source[id] };
	}
	return {
		...settings,
		leftSegments: custom ? (settings.leftSegments ?? preset.leftSegments) : preset.leftSegments,
		rightSegments: custom ? (settings.rightSegments ?? preset.rightSegments) : preset.rightSegments,
		separator: settings.separator ?? preset.separator,
		segmentOptions: options as StatusLineSegmentOptions,
	};
}
```

## 4. 段渲染取值（`src/ui/status/segments.ts`）

```ts
function contextSeg(input: SegInput): SegView {
	const { facts } = input;
	const { percent, window, tokens } = facts.context;
	const level = contextLevel(percent ?? 0, window);
	const color = contextColor(level);
	const text = percent === null && window > 0 ? formatNumber(window) : formatContextUsage(percent, window, tokens);
	// …
}
```

```ts
function clock(now: number, opts: StatusLineSegmentOptions["time"]): string {
	const date = new Date(now);
	let hours = date.getHours();
	let suffix = "";
	if (opts?.format === "12h") {
		suffix = hours >= 12 ? "pm" : "am";
		hours = hours % 12 || 12;
	}
	let text = `${hours}:${date.getMinutes().toString().padStart(2, "0")}`;
	if (opts?.showSeconds) text += `:${date.getSeconds().toString().padStart(2, "0")}`;
	return text + suffix;
}
```

```ts
function usageSeg(input: SegInput): SegView | null {
	const quota = input.facts.quota;
	const resets = input.options.usage?.showResetCredits === false ? undefined : quota?.resetCredits;
	// …
}
```

```ts
		case "context_total": {
			const window = facts.context.window;
			if (!window) return null;
			const text = formatNumber(window);
			const spans = [span(text, "statusLineContext")];
			const pieces: LookPiece[] = [
				{ icon: "context", s: "statusLineContext" },
				{ t: text, s: "statusLineContext" },
			];
			const mark = compactionMark(facts.context);
			if (mark) {
				spans.push(span(mark, "dim"));
				pieces.push({ t: mark, s: "dim" });
			}
			return view(input, spans, pieces, "context");
		}
```

```ts
		case "subagents":
			return facts.subagents > 0 ? statSeg(input, facts.subagents, "agents", "statusLineSubagents") : null;
```

```ts
		case "session_name": {
			const name = facts.sessionName ? sanitizeStatusText(facts.sessionName) : "";
			if (!name) return null;
			// …
		}
```

## 5. 自动徽章与 `subagents` 段跳过（`src/ui/status/status-line.tsx`）

```ts
/** The bar's segments, in order, for `settings` over `facts`. */
export function statusSegs(settings: StatusLineSettings, facts: StatusFacts): StatusSeg[] {
	const effective = effectiveStatusSettings(settings);
	const badge = facts.subagents > 0;
	const collect = (ids: readonly StatusLineSegmentId[]) =>
		ids.flatMap(id => {
			if (badge && id === "subagents") return [];
			const segView = segmentView(id, facts, effective);
			return segView ? [{ id, view: segView }] : [];
		});
	const left = collect(effective.leftSegments);
	const right = collect(effective.rightSegments);
	const badges: StatusSeg[] = [];
	if (badge) {
		const count = `${facts.subagents}`;
		badges.push({
			key: "subagent-badge",
			side: "right",
			priority: 0,
			icon: "agents",
			spans: [{ t: count, s: "statusLineSubagents" }],
			look: {
				pieces: [
					{ icon: "agents", s: "statusLineSubagents" },
					{ t: count, s: "statusLineSubagents" },
				],
			},
		});
	}
	if (facts.jobs > 0) {
		const count = `${facts.jobs}`;
		badges.push({
			key: "jobs",
			side: "right",
			priority: 0,
			icon: "job",
			spans: [{ t: count, s: "statusLineSubagents" }],
			look: {
				pieces: [
					{ icon: "job", s: "statusLineSubagents" },
					{ t: count, s: "statusLineSubagents" },
					...(facts.jobGlance ? jobGlancePieces(facts.jobGlance) : []),
				],
			},
		});
	}
```

同文件：`const JOB_GLANCE_SPARK_CELLS = 8;`、`function jobGlancePieces(view: JobWidgetView): LookPiece[]`。

## 6. Tern 原生 composer 的独立槽位（`src/ui/status/composer-facts.tsx`）

```ts
/** Segments a native terminal shows outside the composer's facts. */
const HOMED: Partial<Record<StatusLineSegmentId, true>> = {
	pi: true,
	model: true,
	context_pct: true,
	context_total: true,
	cost: true,
	path: true,
	pr: true,
	session_name: true,
	subagents: true,
	vim: true,
};
```

```ts
		const collect = (side: "left" | "right", ids: readonly StatusLineSegmentId[]): void => {
			ids.forEach((id, index) => {
				if (badge && id === "subagents") return;
				// …
			});
		};
```

```ts
	// The session's spend (a Nerd Font subscription marker in it travels as an `icon` span).
	const cost = computed(
		() =>
			segmentView("cost", props.facts(), effective())
				?.spans.map(part => part.t)
				.join("") ?? "",
	);
```

```ts
		usage: (
			<text
				key="usage"
				role="omp.composer.usage"
				text={cost}
				spend={() => (cost() ? spendTotals(props.facts()) : undefined)}
				wrap="none"
				title={() => (cost() ? `Session cost ${cost()}` : undefined)}
				actions={{ click: "status.cost" }}
			/>
		),
```

## 7. 顶部挂件与形状（`src/ui/styles/status/top.ts`、`src/ui/styles/composer/shapes.ts`）

`top.ts` 模块注释：

```text
 * - `top-rule-chip` (claude, rule): the right group alone as a chip on the
 *   status background, joined by the plain glyph of the configured separator
 *   (the theme's dot for the powerline styles), no caps.
```

```ts
	const chip = look.attachment === "top-rule-chip";
	const band = look.attachment === "top-band";
	const sep: Separator = chip ? plainSeparator(look.separator, theme) : separatorOf(look.separator, theme);
	const bg = look.transparent ? BG_DEFAULT : bgSgr(theme, "statusLineBg");
	const caps = sep.caps && !look.transparent ? sep.caps : undefined;
```

```ts
	const embedded =
		!chip &&
		look.contextLine === "embedded" &&
		look.context.window > 0 &&
		segs.some(isContext) &&
		segs.some(seg => !isContext(seg) && !BADGES.has(seg.key() ?? ""));
```

```ts
	if (width === 0 || (chip && (!leftRow || !rightRow))) row = leftRow + (leftRow && rightRow ? " " : "") + rightRow;
	else row = leftRow + gauge(look, Math.max(1, width - fit.leftWidth - fit.rightWidth), embedded, cx) + rightRow;
```

```ts
/** Live-work badges the bar adds in front of the configured right segments. */
const BADGES = new Set(["subagent-badge", "jobs"]);
```

`shapes.ts`：

```ts
/** Rules above and below, a `❯` prompt, the status docked on the top rule. */
const claude: ComposerShape = {
	id: "claude",
	label: "Claude Code",
	description: "Full-width horizontal rules above and below, status line at bottom",
	statusAttachment: "top-rule-chip",
	bottomBar: "left",
	sideBorders: false,
	gutter: "❯ ",
	paddingX: 0,
	sideWidth: paddingX => paddingX,
	top: topRule,
	row: cx => [cx.gutter + cx.text + cx.pad],
	bottom: fullRule,
};
```

`bottomBar: "left"` 与 `shapePlacement` 对应底部独立栏只画左侧分组。

## 8. 后台作业计数排除子代理（`src/modes/interactive/status-line.ts`）

```ts
	readonly #jobs = computed((previous: Pick<StatusFacts, "jobs" | "jobGlance"> | undefined) => {
		this.#revision();
		this.#toolRevision();
		const subagents = this.#subagents();
		let jobs = 0;
		for (const job of this.#session.getAsyncJobSnapshot({ recentLimit: 0 })?.running ?? []) {
			if (job.type !== "task" || job.agentId === undefined || !subagents.has(job.agentId)) jobs++;
		}
		const jobGlance = jobs > 0 ? latestJobWidget(this.#session.getRunningJobWidgets?.() ?? [])?.view : undefined;
		return previous?.jobs === jobs && previous.jobGlance === jobGlance
			? previous
			: { jobs, ...(jobGlance ? { jobGlance } : {}) };
	});
```

## 9. 上下文与路径格式化（`src/ui/status/format.ts`）

```ts
/** `25.0%/200K`; `<tokens>/?` when the window is unknown (`?` percent while usage is unknown). */
export function formatContextUsage(percent: number | null, window: number, tokens: number): string {
	if (!Number.isFinite(window) || window <= 0) return `${formatNumber(tokens)}/?`;
	return `${percent === null ? "?" : `${percent.toFixed(1)}%`}/${formatNumber(window)}`;
}

/** ` ×2` after the context window (`1M ×2`): the active branch was compacted twice; empty before the first. */
export function compactionMark(context: StatusContext): string {
	return context.compactions ? ` ×${context.compactions}` : "";
}
```

```ts
/** Directories whose children are throwaway (shown with the scratch icon, relative to the root). */
function scratchRoots(home: string): string[] {
	const roots = [os.tmpdir(), path.join(home, "tmp"), "/tmp", "/var/tmp"];
	if (process.platform === "darwin") roots.push("/private/tmp", "/private/var/tmp");
	return roots.map(root => path.resolve(root));
}
```

```ts
	if (options.strip) {
		for (const root of scratchRoots(home)) {
			const relative = within(root, dir);
			if (relative !== null) {
				scratch = true;
				text = relative || cwd;
				break;
			}
		}
		if (!scratch) {
			for (const root of [path.join(home, "Projects"), path.join(home, "repos"), "/work"]) {
				const relative = within(path.resolve(root), dir);
				if (relative) {
					text = relative;
					break;
				}
			}
		}
	}
```

## 10. 描述符默认值（`src/modes/settings.ts`）

| 键 | 类型 | 默认值 |
| --- | --- | --- |
| `statusLine.preset` | enum | `default` |
| `statusLine.separator` | enum | `powerline-thin` |
| `statusLine.contextLine` | enum | `embedded` |
| `statusLine.sessionAccent` | boolean | `true` |
| `statusLine.transparent` | boolean | `false` |
| `statusLine.compactThinkingLevel` | boolean | `true` |
| `statusLine.showHookStatus` | boolean | `true` |
| `statusLine.leftSegments` | array | `CUSTOM_STATUS_LINE_DEFAULTS.left` |
| `statusLine.rightSegments` | array | `CUSTOM_STATUS_LINE_DEFAULTS.right` |
| `statusLine.segmentOptions` | record | `EMPTY_UNKNOWN_RECORD` |

`statusLine.contextLine` 的描述符说明原文：`How the line between the left and right segments reflects context usage (box composer only)`。

## 11. 本机改动前的 `statusLine` 块

```yaml
statusLine:
  preset: default
  separator: slash
  sessionAccent: true
  transparent: false
  compactThinkingLevel: false
  showHookStatus: true
  leftSegments: []
  rightSegments: []
  segmentOptions: {}
  contextLine: annotated
```

## 12. 本机改动后的 `statusLine` 块（第 111–150 行，12 个左段）

```yaml
statusLine:
  preset: custom
  separator: slash
  sessionAccent: true
  transparent: true
  compactThinkingLevel: false
  showHookStatus: true
  leftSegments:
    - pi
    - vim
    - model
    - mode
    - collab
    - stream
    - path
    - git
    - pr
    - context_pct
    - cache_hit
    - cache
  rightSegments:
    - session_name
  segmentOptions:
    pi:
      showProfile: true
    model:
      display: name
      showProvider: true
      showThinkingLevel: true
    path:
      abbreviate: true
      stripWorkPrefix: true
    git:
      showBranch: true
      showUnstaged: true
      showStaged: true
      showUntracked: true
    time:
      showSeconds: true
    usage:
      showResetCredits: true
  contextLine: embedded
```

本机 `composer.shape` 为 `claude`；`symbolPreset` 为 `nerd`。

## 13. 验证运行输出

`python3 -c "import yaml; yaml.safe_load(...)"` 输出 `YAML OK`。

`Settings.loadReadOnly({ agentDir: "/home/cpf/.omp/agent", cwd: "/tmp" })` 加 `effectiveStatusSettings` 后输出：

```json
{
  "loaderWarnings": [],
  "sentinels": {
    "modelRolesCount": 16,
    "composerShape": "claude"
  },
  "effective": {
    "preset": "custom",
    "leftSegments": [
      "pi",
      "vim",
      "model",
      "mode",
      "collab",
      "stream",
      "path",
      "git",
      "pr",
      "context_pct",
      "cache_hit",
      "cache"
    ],
    "rightSegments": [
      "session_name"
    ]
  }
}
```

上一轮未加 `cache_hit`/`cache` 时的同形态输出还包含 `separator: "slash"`、`transparent: true`、`contextLine: "embedded"`、`hasCost: false`、`hasContextTotal: false`，以及完整的六组 `segmentOptions`。

## 14. 设置读取 API 的实际形态与一次失败

首次临时脚本使用 `const s = await Settings.loadReadOnly(...)` 后调用 `s.get("statusLine.preset")`，运行时报：

```text
TypeError: s.get is not a function. (In 's.get("statusLine.preset")', 's.get' is undefined)
    at /tmp/verify-omp-statusline.ts:17:12
Bun v1.4.5 (Linux x64)
```

`Settings.loadReadOnly` 返回的是设置管理器实例；按单键取值要走注册表描述符。`raw/` 之外的既有脚本 `.agents/skills/omp-configs/scripts/dump-settings.mjs` 的用法为：

```js
for (const setting of orderedSettings()) {
	const effective = setting.get(settings);
	const configured = settings.isConfigured(setting);
	// …
}
```

改用描述符后同一验证通过。另：验证脚本最初对模块路径写 `await import(\`${ompRoot}/...\`)` 并触发项目内 `ts-no-dynamic-import` 风格规则；改为静态 `import` 后无规则命中。

## 15. 图标字形的两档来源（`@oh-my-pi/pi-tui/src/theme/data/symbols.json`）

`unicode` 档（节选）：

```json
"sep.dot": " · ",
"sep.slash": " / ",
"icon.model": "⬢",
"icon.worktree": "🌳",
"icon.folder": "📁",
"icon.scratchFolder": "🗑",
"icon.git": "⎇",
"icon.branch": "⑂",
"icon.pr": "⤴",
"icon.tokens": "🪙",
"icon.context": "◫",
"icon.cost": "💲",
"icon.subscription": "(sub)",
"icon.advisor": "👁",
"icon.advisorClosed": "🙈",
"icon.time": "⏱",
"icon.omp": "π",
"icon.ghost": "👻",
"icon.agents": "👥",
"icon.job": "⚙",
"icon.cache": "💾",
"icon.cacheWarm": "●",
"icon.cacheCold": "⊘",
"icon.input": "⤵",
"icon.output": "⤴",
"icon.throughput": "⚡",
"icon.host": "🖥",
"icon.session": "🆔",
"icon.vimNormal": "■",
"icon.vimInsert": "▎",
"icon.vimVisual": "◉",
"icon.vimVisualLine": "≡",
"icon.vimReplace": "▁",
"thinking.high": "◒ high",
"thinking.autoPending": "⟳",
"status.disabled": "⦸",
```

`nerd` 档同键位（私有区码位，终端按 Glyph Protocol 注入）：

```json
"sep.slash": "",
"icon.model": "",
"icon.folder": "",
"icon.git": "",
"icon.pr": "",
"icon.advisor": "",
"icon.advisorClosed": "",
"icon.time": "",
"icon.omp": "󰵗",
"icon.ghost": "󰊠",
"icon.agents": "",
"icon.job": "",
"icon.cache": "",
"icon.cacheWarm": "󱘲",
"icon.cacheCold": "󱘱",
"icon.vimInsert": "",
"thinking.high": "󰪣 high",
"status.disabled": "",
```

`symbols.json` 末尾另有别名映射：`"tree": "icon.worktree"`、`"advisor": "icon.advisor"`、`"branch": "icon.branch"` 等。
