# OpenCode V2 无通用文本模型回退、`tanc/opencode-advisor` 限流回退缺口与本机技能调用语法

> Source: 本机 `github:tanc/opencode-advisor` 0.1.0 / commit `ccd35d1` 源码直读；OpenCode V2 官方文档（`https://opencode.ai/docs/config`、`https://opencode.ai/docs/build/plugins/server`、`https://opencode.ai/docs/skills`、`https://opencode.ai/docs/commands`，2026-12-29 抓取）；GitHub `tanc/opencode-advisor` issue #1；本机 `~/.config/opencode/opencode.jsonc` 与 `~/.config/opencode/WATCHDOG.yml` 配置项检查
> Collected: 2026-12-29
> Published: Unknown

## 1. `tanc/opencode-advisor` 的重试范围与缺口

本机插件源码路径：`~/.cache/opencode/npm/git-opencode-advisor-f2d1968fa40b/1798479381190/node_modules/opencode-advisor`。`package.json` 版本 `0.1.0`，对应上游 commit `ccd35d1`。

`plugin/engine.ts` 单模型重试常量：

```ts
/** Attempts per reviewer model call: one retry for a fast transient failure. */
const MAX_MODEL_ATTEMPTS = 2
const TRANSIENT_FAILURE = /ECONN|ECONNRESET|ETIMEDOUT|EAI_AGAIN|ENOTFOUND|EPIPE|socket hang up|getaddrinfo|network|stream ended|streaming response failed|finish_reason|premature close|connection (lost|reset|closed)|provider closed the stream|completion marker|mid-stream|fetch failed|upstream service timeout|server_error|overloaded|service unavailable|internal server error|bad gateway|gateway timeout|\b(429|502|503|504)\b/i
```

`describeFailure`：

```ts
if (attempts <= 1) return `${message} (one attempt; not retried: not a transient failure)`
```

`#callModel` 只在 `isTransientFailure(err)` 命中时重试同一模型一次；超时明确不重试；没有跨模型候选列表：

```ts
for (let attempt = 0; attempt < MAX_MODEL_ATTEMPTS; attempt++) {
	...
	return await this.#host.generate({ model, prompt, signal: controller.signal })
	} catch (err) {
		...
		if (timedOut) {
			throw new Error(`timed out after ${Math.round(this.#config.requestTimeoutMs / 1000)}s (no retry: a timeout is not retried)`)
		}
		if (attempt < MAX_MODEL_ATTEMPTS - 1 && isTransientFailure(err)) {
			...
			continue
		}
		throw new Error(describeFailure(err, attempt + 1, firstError))
	}
```

因为正则没有 `tpm exhausted`、`rate limit`、`quota` 等措辞，实际报错 `resource pool tpm exhausted` 与 `tpm exhausted` 不命中，首次失败即输出 `(one attempt; not retried: not a transient failure)`。本机 OpenCode TUI 收到的三条失败通知均以此句式开头，说明 reviewer 模型调用失败且 session 没有获得建议。

`plugin/config.ts` 的配置类型只允许单个模型字符串，没有 fallback 数组：

```ts
export interface AdvisorEntry {
  name: string
  model?: string
  enabled?: boolean
  tools?: string[]
  ...
}
export interface AdvisorSpec {
  ...
  /** Explicit model selector; undefined falls back to the plugin default. */
  model?: string
  ...
}
```

`plugin/index.ts` 调用宿主生成接口：

```ts
async generate({ model, prompt, signal }) {
	const input = model ? { prompt, model } : { prompt }
	const result = await ctx.generate.text(input, { signal } as never)
	return result.text
}
```

## 2. OpenCode V2 宿主没有通用文本模型 fallback chain

官方 Plugin Server 文档对生成接口的定义：

> Generate with a selected model without creating a session, invoking tools, or adding to session history. These APIs may change. `ctx.generate.text` still works but is deprecated in favor of `ctx.experimental.generate.text`.

示例为单模型调用：

```ts
const review = await ctx.experimental.generate.text({
  model: { providerID: "anthropic", id: "claude-sonnet-5-5" },
  prompt: "Review this proposed action.",
})
```

官方 Config 文档里明确写“自动挑选另一个模型”的只有实验性工具配置：

> `image_generate` sets the default model for the `generate_image` tool... When that model isn't available or can't handle a request, OpenCode picks another image model automatically.

> `video_generate` sets the default model for the `generate_video` tool... When that model is not available, OpenCode picks another video model automatically.

插件拿到的是一次单模型调用接口，失败错误抛回插件，由插件决定是否重试或换模型；V2 官方 Config 与 Plugin Server 文档没有为通用 `generate.text` 提供候选模型数组或自动跨模型回退。

## 3. 上游 feature request（已创建）

本机用户明确授权后，通过 `gh issue create --repo tanc/opencode-advisor` 创建：

- URL：`https://github.com/tanc/opencode-advisor/issues/1`
- 标题：`Support model fallback chain on 429 / rate-limit / transient failures`
- 状态：`OPEN`
- 创建时间：`2026-12-29T05:07:13Z`
- 正文要点：
  - 当前每个 advisor 只接受单个 `model`（`AdvisorOptions.model` / `WATCHDOG.yml` `advisors[].model`），`#callModel()` 最多对同一模型重试一次后放弃。
  - 缺少类似 OMP `retry.fallbackChains.advisor` 的 `fallbackModels`（或有序 `models` 列表）。
  - `TRANSIENT_FAILURE` 漏掉 `resource pool tpm exhausted` / `tpm exhausted` / `rate limit` / `quota exceeded`，这些错误首次即失败并显示 `(one attempt; not retried: not a transient failure)`。
  - 建议在插件 options 与 `WATCHDOG.yml` 增加可选有序 `fallbackModels?: string[]`；扩展限流措辞匹配；主模型遇到限流、瞬态传输错误或超时时按列表回退；可选参考 OMP `cooldown-expiry` 做短冷却。

## 4. 本机配置切换与验证边界

- `~/.config/opencode/WATCHDOG.yml` 中 advisor 的 `model` 从 `sensenova/deepseek-flash#high` 改为 `copilot-api/gpt-6.1-terra`。
- `~/.config/opencode/opencode.jsonc` 插件 `github:tanc/opencode-advisor` 的 `options.model` 同步改为 `copilot-api/gpt-6.1-terra`。
- 切换后 OpenCode TUI 继续收到新的 advisor 评审消息，说明插件已重新加载并正常工作。
- 证据边界：`~/.cache/opencode-advisor/notes/<claimKey>.jsonl` 的记录含 `sessionID`、`advisor`、`severity`、`note`、`instance` 字段，没有 `model` 字段；`~/.cache/opencode-advisor/status/<claimKey>.json` 存在较早实例的旧快照。notes 文件本身不能证明该条评审由哪个模型生成，确认运行时模型需在 TUI 执行 `/advisor status`。

## 5. OpenCode V2 手动调用 skill 的语法与 `@` 补全边界

官方 Skills 文档：

> At each model step, OpenCode lists permitted skills that have a description and do not set `opencode/autoinvoke` to `false`. The list includes only the ID, name, and description, not the full Markdown body.

> The model loads a skill by calling the `skill` tool with its exact ID: ...

> To load a skill yourself, mention it in your prompt as `@skill-id`.

官方 Commands 文档只把 `/` 命令绑定到命令目录与 `commands` 配置：

> Put global commands in `~/.config/opencode/commands/` and project commands in `.opencode/commands/`. Only `.md` files are discovered. Nested paths become command names with `/` separators.

- 结论：手动加载 skill 用 `@<skill-id>`（例如 `@wiki-session-extract`），不是 `/skill-name`；除非在 `commands/` 或 `commands` 配置中另建命令包装，否则 skill 目录不会自动成为 `/` 命令。
- 证据边界：官方 Skills 文档确认 `@skill-id` 语法，但 TUI 文档只说明 `@` 的文件搜索补全；`@` 自动补全菜单是否列出 skill 本次未查 TUI 实现也未实测，不能确认。
