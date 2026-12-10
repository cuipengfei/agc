# OMP 状态栏压缩计数：context_total 的 ×N 与本机应用

> Source: 本机 @oh-my-pi/pi-coding-agent 19.4.9/19.4.11 安装源码直读（~/.bun/install/global/node_modules/@oh-my-pi/pi-coding-agent/src）；本机 ~/.omp/agent/config.yml 改动、dump-settings.mjs 与 sync.py status 输出；2026-12-10
> Collected: 2026-12-10
> Published: Unknown

会话开始时本机安装包为 19.4.9；复核时已升级到 19.4.11。下列路径与行号以 19.4.11 为准，19.4.9 已核对同一组事实。

## 1. 问题与结论

目标：在自定义状态栏的 `context_pct` 后显示压缩次数。

结论：内置段里没有只显示压缩次数的 ID；`context_pct` 不读取压缩计数，`context_total` 会在窗口值后追加 ` ×N`。因此只改配置时，唯一可选做法是同时保留 `context_pct` 和 `context_total`，代价是窗口值重复。`composer.shape: claude` 使用 `top-rule-chip`，`contextLine: embedded` 的嵌入仪表盘在该形状下不参与，计数必须走 bar 段。

## 2. 段目录

`src/config/status-line-schema.ts:16-17`：

```ts
"context_pct",
"context_total",
```

段 ID 列表还包含 `cost`、`time_spent` 等，完整目录见同文件 `STATUS_LINE_SEGMENT_IDS`。

## 3. `context_pct` 不读压缩计数

`src/ui/status/segments.ts:500-515`：

```ts
function contextSeg(input: SegInput): SegView {
	const { facts } = input;
	const { percent, window, tokens } = facts.context;
	const level = contextLevel(percent ?? 0, window);
	const color = contextColor(level);
	const text = percent === null && window > 0 ? formatNumber(window) : formatContextUsage(percent, window, tokens);
	const spans: TspSpan[] = [span(text, color)];
	const pieces: LookPiece[] = [{ icon: "context" }, { t: text, s: color }];
	if (facts.autoCompact) {
		const speculation = facts.speculation ?? "idle";
		const lit = speculation !== "idle";
		pieces.push({ icon: "auto", s: lit ? lookAccent(input, "accent") : color, space: "before", bare: true });
		const auto: TspSpan = { t: ` ${glyph(input, "icon.auto")}`, s: lit ? nativeAccent(input, "accent") : color };
		spans.push(speculation === "running" ? { ...auto, fx: "pulse" } : auto);
	}
	return view(input, spans, pieces, "context", contextTone(level));
}
```

`context_pct` 分支直接调用该函数；代码中没有 `compactionMark`。

## 4. `context_total` 追加 `×N`

`src/ui/status/segments.ts:736-747`：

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

`src/ui/status/format.ts:61-62`：

```ts
export function compactionMark(context: StatusContext): string {
	return context.compactions ? ` ×${context.compactions}` : "";
}
```

`×N` 只在 `compactions` 非零时出现，首次压缩前为空。

## 5. 计数来源

`src/modes/interactive/status-line.ts:702-709`：

```ts
		const compactions = session.sessionManager.getCompactionCount();
		return previous?.tokens === tokens &&
			previous.window === contextWindow &&
			previous.percent === percent &&
			(previous.compactions ?? 0) === compactions
			? previous
			: { tokens, window: contextWindow, percent, ...(compactions > 0 ? { compactions } : {}) };
```

`src/session/session-manager.ts:4718-4721`：

```ts
	/** How many times the active branch's context was compacted (the status line's `1M ×2`). */
	getCompactionCount(): number {
		return this.#index.compactionCount();
	}
```

计数随活动分支变化，不是整个会话文件里所有 compaction 条目的总数。

## 6. 形状与 `contextLine`

`src/ui/styles/status/top.ts:210-215`：

```ts
	const embedded =
		!chip &&
		look.contextLine === "embedded" &&
		look.context.window > 0 &&
		segs.some(isContext) &&
		segs.some(seg => !isContext(seg) && !BADGES.has(seg.key() ?? ""));
```

`src/ui/styles/composer/shapes.ts:266-270`：

```ts
const claude: ComposerShape = {
	id: "claude",
	label: "Claude Code",
	description: "Full-width horizontal rules above and below, status line at bottom",
	statusAttachment: "top-rule-chip",
```

`chip` 为真时 `embedded` 不成立，`context_pct` 留在 bar 组里；`contextLine` 的 `embedded` 值在该形状下不改变外观。

## 7. 本机配置变更

改动前 `~/.omp/agent/config.yml` 的 `statusLine.leftSegments` 尾部为：

```yaml
    - pr
    - context_pct
    - cache_hit
    - cache
```

改动后（当前 `statusLine.leftSegments` 块）：

```yaml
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
    - context_total
    - cache_hit
    - cache
  rightSegments:
    - session_name
```

备份文件：`~/.omp/agent/config.yml.bak-compact-count-20261210-211645`。

`diff -u` 只产生一行差异：

```diff
@@ -126,6 +126,7 @@
     - git
     - pr
     - context_pct
+    - context_total
     - cache_hit
     - cache
```

## 8. 验证输出

`bun .agents/skills/omp-configs/scripts/dump-settings.mjs` 退出码 0；快照版本 `19.4.11`，`statusLine.leftSegments` 生效值为：

```json
[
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
  "context_total",
  "cache_hit",
  "cache"
]
```

仓库同步使用定向 pull：

```python
entries = [e for e in load_entries() if e.name == "omp-config"]
run(entries)
```

输出：

```text
pull: updated: omp-config: /home/cpf/code-inside/agc/omp/agent/config.yml
pull: updated=1 would_update=0 unchanged=0 missing=0 protected_slots=0
```

随后 `./sync.py status`：

```text
pull: unchanged: omp-config: /home/cpf/code-inside/agc/omp/agent/config.yml
pull: would-update: agents-skill-lock: /home/cpf/code-inside/agc/agents/skill-lock.json
```

`agents-skill-lock` 是无关的技能锁差异，未纳入本次 pull。`git status --short` 只有：

```text
 M omp/agent/config.yml
```

## 9. 显示形态与证据边界

按 `formatContextUsage` 与 `compactionMark` 的拼接，两段文本分别是 `<百分比>%/<窗口>` 与 `<窗口> ×N`，中间由配置的 `separator: slash` 连接。例如百分比 22、窗口 200K、压缩 2 次时，两段文本为 `22.0%/200K` 与 `200K ×2`。

这条显示例子是按代码拼接规则推出的，本轮没有在真实压缩后的会话里目视确认。`context_total` 在首次压缩前只显示窗口值，与 `context_pct` 的窗口部分重复。内置段没有“只显示 `×N`”的计数段；要单独显示需要改 OMP 源码或增加扩展。

本轮开始时安装包为 19.4.9，配置改动后的首次 `dump-settings.mjs` 快照也报 19.4.9；复核时安装包已变为 19.4.11。段目录、`context_total` 的 `×N` 路径、`getCompactionCount()` 与 `top-rule-chip` 的 `embedded` 条件在 19.4.11 上均未变化。
