# OMP TUI `:::steps` 等列表型容器块与 `renderBlocks` 系统提示词门控源码摘录

> Source: 本机 `@oh-my-pi/pi-tui` `19.8.13` / `19.8.14` 源码（`src/text/markdown/directives.ts`、`src/text/markdown/render.ts`）与 `@oh-my-pi/pi-coding-agent` `19.8.13` / `19.8.14` 源码（`src/prompts/system/system-prompt.md`、`src/sdk.ts`）直读
> Collected: 2026-12-24
> Published: 2026-12-24

## 1. 核对版本

- `@oh-my-pi/pi-coding-agent`: `19.8.14`（初查于 `19.8.13`，`19.8.14` 复读行号与正文完全一致）
- `@oh-my-pi/pi-tui`: `19.8.14`

## 2. 指令词表与别名（`pi-tui/src/text/markdown/directives.ts:58-105`）

```ts
/** The vocabulary. */
export const DIRECTIVES: Readonly<Record<DirectiveName, DirectiveSpec>> = {
	note: { kind: "callout", label: "Note", tone: "accent" },
	tip: { kind: "callout", label: "Tip", tone: "success" },
	important: { kind: "callout", label: "Important", tone: "violet" },
	warning: { kind: "callout", label: "Warning", tone: "warning" },
	caution: { kind: "callout", label: "Caution", tone: "error" },
	insight: { kind: "callout", label: "Insight", tone: "teal" },
	details: { kind: "fold", label: "Details", tone: "neutral" },
	tabs: { kind: "tabs", label: "", tone: "neutral" },
	tab: { kind: "tab", label: "", tone: "neutral" },
	columns: { kind: "columns", label: "", tone: "neutral" },
	column: { kind: "column", label: "", tone: "neutral" },
	steps: { kind: "steps", label: "", tone: "neutral" },
	stats: { kind: "stats", label: "", tone: "neutral" },
	tree: { kind: "tree", label: "", tone: "neutral" },
	cards: { kind: "cards", label: "", tone: "neutral" },
	card: { kind: "card", label: "", tone: "neutral" },
};

/** Lowercase names and aliases → canonical name. */
const NAMES = new Map<string, DirectiveName>([
	...(Object.keys(DIRECTIVES) as DirectiveName[]).map(name => [name, name] as const),
	["info", "note"],
	["hint", "tip"],
	["warn", "warning"],
	["danger", "caution"],
	["error", "caution"],
	["fold", "details"],
	["timeline", "steps"],
	["metrics", "stats"],
	["grid", "cards"],
]);
```

## 3. 指令分发与列表块渲染（`pi-tui/src/text/markdown/render.ts:303-327, 554-657`）

### 3a. `renderDirective` 分发（L303–327）

```ts
function renderDirective(r: Renderer, token: DirectiveToken, width: number, ctx: InlineContext): Row[] {
	switch (DIRECTIVES[token.name].kind) {
		case "callout":
			return renderCallout(r, token, width, ctx);
		case "fold":
			return renderFold(r, token, width, ctx);
		case "tabs":
			return renderTabs(r, token, "tab", width, ctx);
		case "columns":
			return renderColumns(r, token, "column", width, ctx);
		case "tab":
			return renderTabs(r, token, undefined, width, ctx);
		case "column":
			return renderColumns(r, token, undefined, width, ctx);
		case "cards":
			return renderCards(r, token, "card", width, ctx);
		case "card":
			return renderCards(r, token, undefined, width, ctx);
		case "steps":
		case "stats":
		case "tree":
			return renderListBlock(r, token, width, ctx);
	}
}
```

### 3b. `renderListBlock`、`stepOf` 与 `renderSteps`（L554–657）

- `renderListBlock` 只遍历 `token.tokens`（不读取 `token.title` 或 `token.titleTokens`），因此 `:::steps 标题`、`:::stats 标题`、`:::tree 标题` 的 opener 标题均被忽略。
- `steps` 跨整块列表连续计数（`total` 为块内所有 `list` 子项总数），每条列表项经 `stepOf` 剥离状态前缀后自动编号并绘制左侧暗色连接竖线 `│`。

```ts
function renderListBlock(r: Renderer, token: DirectiveToken, width: number, ctx: InlineContext): Row[] {
	const out: Row[] = [];
	// Steps are numbered through the whole block.
	let total = 0;
	if (token.name === "steps") {
		for (const child of token.tokens) if (child.type === "list") total += (child as Tokens.List).items.length;
	}
	let number = 0;
	for (const child of token.tokens) {
		if (isBlank(child)) continue;
		let rows: Row[];
		if (child.type !== "list") rows = renderBlock(r, child, width, ctx);
		else if (token.name === "steps") {
			const items = (child as Tokens.List).items;
			rows = renderSteps(r, items, number, total, width, ctx);
			number += items.length;
		} else if (token.name === "stats") rows = renderStats(r, child as Tokens.List, width);
		else rows = renderTree(r, child as Tokens.List, "", width, ctx);
		if (rows.length === 0) continue;
		if (out.length > 0) out.push("");
		out.push(...rows);
	}
	return out;
}

type StepStatus = "done" | "failed" | "pending";

const STEP_MARKER = /^(✓|✔|\[[xX]\]|✗|✘|\[!\]|○|\[ \])\s+/;
const STEP_STATUS: Readonly<Record<string, StepStatus>> = {
	"✓": "done",
	"✔": "done",
	"[x]": "done",
	"[X]": "done",
	"✗": "failed",
	"✘": "failed",
	"[!]": "failed",
	"○": "pending",
	"[ ]": "pending",
};

function stepOf(item: Tokens.ListItem): { status: StepStatus; blocks: Token[] } {
	if (item.task) return { status: item.checked ? "done" : "pending", blocks: item.tokens };
	const index = item.tokens.findIndex(child => !isBlank(child));
	const first = item.tokens[index] as Tokens.Text | Tokens.Paragraph | undefined;
	const lead = first?.tokens?.[0];
	const marker = lead?.type === "text" ? STEP_MARKER.exec((lead as Tokens.Text).text) : null;
	if (!first || !lead || !marker) return { status: "pending", blocks: item.tokens };
	// strips marker prefix and returns STEP_STATUS[marker[1]]
	...
}

const STEP_LOOK = {
	done: { symbol: "md.stepDone", fallback: "✓", tone: "success" },
	failed: { symbol: "md.stepFailed", fallback: "✗", tone: "error" },
	pending: { symbol: "md.stepPending", fallback: "○", tone: "muted" },
};

function renderSteps(r, items, start, total, width, ctx): Row[] {
	const { styles, options } = r;
	const digits = String(total).length;
	const connector = styles.dim(options.theme.symbols.symbol("md.vertical") || "│");
	const out: Row[] = [];
	items.forEach((item, index) => {
		const number = start + index + 1;
		const { status, blocks } = stepOf(item);
		const look = STEP_LOOK[status];
		const glyph = options.theme.symbols.symbol(look.symbol) || look.fallback;
		const head = `${tone(`${glyph} ${String(number).padStart(digits)}.`)} `;
		const gutter = visibleWidth(head);
		const rows = renderBlocks(r, blocks, Math.max(1, width - gutter), ctx, true);
		const hang = (number < total ? connector : " ") + spaces(gutter - 1);
		out.push(...(rows.length > 0 ? prefixRows(rows, head, hang) : [head]));
	});
	return out;
}
```

## 4. 系统提示词与 `renderBlocks` 门控

### 4a. `pi-coding-agent/src/prompts/system/system-prompt.md:31-43`

```markdown
{% if renderBlocks %}
- Structure: multi-part answer? `##`/`###` sections. Blocks: `:::name Title` … `:::`, any Markdown inside; nest by giving the outer fence more colons (`::::tabs` around `:::tab`).
  - `note`, `tip`, `important`, `warning`, `caution`, `insight`: callout for what the reader NEVER miss; few per reply, NEVER for routine prose.
  - `details`: folded; long evidence (logs, full listings) that would bury the answer.
  - `tabs` of `tab Label`: alternatives of one thing (per language, per option, before/after).
  - `columns` of `column Title`: short side-by-side comparison.
  - `cards` of `card Title`: options or findings, wrapping grid.
  - `steps`: list, each item `✓`/`✗`/`○` then text: what you did and what you verified.
  - `stats`: list, each item `value · label` or `before → after · label`: measurements, sizes, counts.
  - `tree`: nested list, directories end in `/`: file or dependency trees.
- Code references as `path:line` (`src/foo.ts:42`) render as clickable chips. Changes as a ` ```diff ` fence with `---`/`+++` headers or the path after the language (` ```diff src/foo.ts `).
- Subagent or background job in prose: `agent://<id>` / `proc://<id>`; renders as a live status chip. A bare name stays plain text.
{% endif %}
```

### 4b. `pi-coding-agent/src/sdk.ts:2466, 5233-5237`

```ts
2466: const tuiTranscript = options.tuiTranscript === true && !isSubagentSession;
...
5233: renderMermaid: tuiTranscript && cfgTuiRenderMermaid.get(settings),
5234: renderSvg: tuiTranscript && cfgTuiRenderSvg.get(settings),
5235: renderEmbeds: tuiTranscript && cfgTuiRenderEmbeds.get(settings),
5236: autoGraph: tuiTranscript && cfgTuiAutoGraph.get(settings) !== "off",
5237: renderBlocks: tuiTranscript,
```

可见 `renderBlocks` 直接等于 `tuiTranscript`（仅非子代理的主 TUI 会话为真），源码中没有挂单独的 `config.yml` 配置开关；而紧邻的 `renderMermaid`、`renderSvg`、`renderEmbeds`、`autoGraph` 各自带有设置开关。
