# Antigravity 系统提示词假 429 与提示词规避方式源码/PR 核查摘录

> Source: 本机扩展 `omp/agent/extensions/antigravity-prompt-adapter.ts`、本机 OMP `19.8.11` 安装包源码 `host.ts`、GitHub `DeprecatedLuke/pi-native-agy`（`src/acp.rs`、`src/agent.rs`）与 `itskaism/oh-my-pi` PR `#23629` 分支源码、`can1357/oh-my-pi` Issue `#19318` / `#20351` / `#22207` / `#23253` 与 PR `#20585` / `#23629` / `#17835` / `#22168`（GitHub API）
> Collected: 2026-12-23
> Published: Unknown

## 1. 本机扩展 `antigravity-prompt-adapter.ts` 原文

路径：`/home/cpf/code-inside/agc/omp/agent/extensions/antigravity-prompt-adapter.ts`（`~/.omp/agent/extensions/antigravity-prompt-adapter.ts` 同源副本，修改时间 `2026-12-19`）。

文件头来源声明原文：

```ts
const TARGET_PROVIDER = "antigravity-cli";
const INVISIBLE = "\\u00ad\\u180e\\u200b-\\u200f\\u2060-\\u2064\\ufeff";
const INVISIBLE_RE = new RegExp(`[${INVISIBLE}]`, "gu");

/*
 * Phrase list/rewordings adapted from (MIT):
 * https://github.com/SenCha930511/omp-antigravity-acp-provider/blob/main/extension/prompt-cloak.ts
```

5 条改写规则 `RULES` 原文：

```ts
const RULES = [
    ["You are omp's trusted coding assistant.", () => "You are a helpful coding assistant."],
    ["RFC 2119 keywords: MUST, REQUIRED, SHOULD, RECOMMENDED, MAY, OPTIONAL.",
        (text: string) => text.replace(/(key)(words)/iu, "$1 $2")],
    ["for full docs + JSON schema before first use",
        (text: string) => text.replace(/\+\s*/u, "and ").replace(/schema(?!\s*s)/iu, "schemas")],
    ["Reply with exactly: OK", (text: string) => text.replace(/^reply/iu, "Respond")],
    ["it selects only the lines you and your subagents wrote and never touches other agents' staged or unstaged work",
        (text: string) => text
            .replace(/selects\s+only\s+the\s+lines\s+you\s+and\s+your\s+subagents\s+wrote/iu, "picks only lines written by you or your subagents")
            .replace(/never\s+touches\s+other\s+agents'\s+staged\s+or\s+unstaged\s+work/iu, "leaves other agents' staged or unstaged work alone")],
] as const;
```

删除工具清单块的标记常量与处理函数原文：

```ts
const INVENTORY_START = "## functions\n\nnamespace functions {\n\n";
const INVENTORY_END = "\n\n} // namespace functions";

function stripToolInventory(text: string): string {
    if (!text.includes(INVENTORY_START)) return text;
    ...
            if (generated) {
                updated = (updated ?? "") + text.slice(keptThrough, start);
                keptThrough = through;
                from = through;
                break;
            }
```

（`stripToolInventory` 会先用 `@babel/parser` 校验候选片段确实是 `namespace functions` 且全部成员为 `TSTypeAliasDeclaration` + `TSFunctionType` 的生成块才删除，并跳过代码围栏内的示例。）

事件入口原文：

```ts
export default function antigravityPromptAdapter(pi: ExtensionAPI) {
    let warnedMissingText = false;

    pi.on("before_agent_start", (event, ctx) => {
        if (ctx.model?.provider !== TARGET_PROVIDER) return;
        let systemPrompt: string[] | undefined;

        for (let i = 0; i < event.systemPrompt.length; i++) {
            const original = event.systemPrompt[i];
            let updated = stripToolInventory(original);
            for (const { pattern, replace } of REWRITES) {
                updated = updated.replace(pattern, match => replace(match.replace(INVISIBLE_RE, "")));
            }
            ...
        }
        return { systemPrompt };
    });
}
```

## 2. OMP 内置 `antigravity-cli` 与 `pi-native-agy` 均原样转发 `systemPrompt`

本机 OMP `19.8.11` `/home/cpf/.bun/install/global/node_modules/@oh-my-pi/pi-ai/src/providers/antigravity-cli/host.ts`：

```ts
323: 			const system = (context.systemPrompt ?? []).join("\n\n");
...
1220: function systemMeta(system: string): Record<string, unknown> {
1221: 	return { antigravity: { systemPrompt: { append: system } } };
1222: }
```

`DeprecatedLuke/pi-native-agy` `src/acp.rs:275-281`：

```rust
275:         if !self.instructions.is_empty() {
276:             ensure!(
277:                 init["agentCapabilities"]["_meta"]["antigravity"]["systemPrompt"]["append"] == true,
278:                 "This agy build does not support ACP prompt extensions"
279:             );
280:             params["_meta"] = json!({"antigravity":{"systemPrompt":{"append":std::mem::take(&mut self.instructions)}}});
281:         }
```

`DeprecatedLuke/pi-native-agy` `src/agent.rs:703-709`（HTTP 请求 `systemInstruction` 拼成 `instructions`）：

```rust
703:     let instructions = body["systemInstruction"]["parts"]
704:         .as_array()
705:         .into_iter()
706:         .flatten()
707:         .filter_map(|p| p["text"].as_str())
708:         .collect::<Vec<_>>()
709:         .join("\n\n");
```

## 3. 假 429 触发与上游 `wontfix` 态度

- Issue `#19318`（`https://github.com/can1357/oh-my-pi/issues/19318`）：`[closed state_reason=not_planned] by @MintOcha`，创建于 `2026-11-15`，标题 `PSA: Antigravity can return misleading 429s for omp system prompt text`，触发句为 `Read xd://<tool> for full docs + JSON schema before first use.`。`@roboomp` 评论标注 `wontfix` 并写明：
  > I'm triaging this as `wontfix` (upstream), not an omp bug ... Rewording sentences won't stay fixed. We've already been through this: the `<system-conventions>` / RFC-2119 line (#11699, #12029, #13379) and `requestType` (#11849). Since the matching rule upstream is unknown, rewording this sentence would likely just move the 429 to the next phrase that happens to match.
- Issue `#20351`（`https://github.com/can1357/oh-my-pi/issues/20351`）：`[closed state_reason=not_planned] by @gimso2x`，创建于 `2026-11-24`，标题 `antigravity-cli: every request returns 429 RESOURCE_EXHAUSTED while the same account works in agy; triggered by the system prompt identity line`。`@roboomp` 评论原文：
  > It pins the trigger to line 1 of `packages/coding-agent/src/prompts/system/system-prompt.md` (`You are omp's trusted coding assistant.`).
  > I've labeled this `wontfix` (upstream) ... The trigger has moved several times already: `<system-conventions>` (#11699), `Read xd://<tool> …` (#19333, closed not planned), the tool-descriptor block (#19319), and now the opener.
  > （2026-11-27 关闭时评论）We're retiring the Antigravity integrations rather than fixing them further.（注：该「retiring」表态后被 `#23253` 中 `@roboomp` 的 12-17 回复取代为继续保留维护。）
- Issue `#22207`（`https://github.com/can1357/oh-my-pi/issues/22207`）：`[closed state_reason=not_planned] by @lemonleks`，创建于 `2026-12-08`，标题 `antigravity-cli: a prompt rejection is retried as quota exhaustion; agy usage --json can tell them apart`。正文指出 omp `19.4.1` + agy `1.5.25` 触发句仍为 `You are omp's trusted coding assistant.`，每次重试是完整 `agy` turn（8 次内部尝试、约 `2.5` 分钟），而账号实际剩余 `95–100%` 额度；提议用 `agy usage --json` 区分配额耗尽与提示词拒收。关闭状态为 `not_planned`（`wontfix`）。
- Issue `#23253`（2026-12-17）：`@Sharp-Lee` 在 `agy 1.5.32` 复测 `systemPrompt.append` 对照表：`omitted`（4s `end_turn`）、`Be concise.`（4s `end_turn`）、`You are omp's coding assistant.`（4s `end_turn`）通过；`You are Claude Code.` 与 `You are omp's trusted coding assistant.` 均返回 `429 (4 attempts), no reply in 26 s`。正文还提到 `"You are Claude Code."` 同样触发 429，以及切换模型默认 fallback 后用户会误以为 Antigravity 回答了。`@roboomp` 于 `2026-12-17` 标记 `wontfix` 并指出 Google 的 `429` 系拒收 `systemPrompt.append` 中特定身份句所致。

## 4. PR `#20585`：明确为规避假 429 把系统提示词改放到普通对话项

PR `#20585`（`https://github.com/can1357/oh-my-pi/pull/20585`）：作者 `@MrGTV-love`（不在 5 位被核查贡献者之列），`[open merged_at=None]`，创建于 `2026-11-26T02:32:35Z`，标题 `fix(antigravity-cli): deliver the system prompt as a conversation item`。

`Summary` 代码块与 `Why` 原文：

```diff
 session/new
-  _meta: { antigravity: { systemPrompt: { append: <86 KB composed prompt> } } }
+  { sessionId?, cwd, mcpServers }
 session/prompt
+  prompt[0] = { type: "text", text: "<system-reminder>\n" + composed + "\n</system-reminder>" }
```

> ## Why
> The backend (daily-cloudcode-pa `v1internal:streamGenerateContent`) rejects omp's composed system prompt in the system-instruction slot with `HTTP 429 {"status":"RESOURCE_EXHAUSTED","message":"Resource has been exhausted (e.g. check quota)"}` and agy retries it indefinitely. The identical text is accepted verbatim as a conversation text item.

`Evidence` 原文摘录：`Minimal repro of the filter: the 40-byte line You are omp's trusted coding assistant. as the entire systemPrompt.append fails 3/3 sequential runs; near-identical lines pass; the same text as a conversation item passes`。`After: omp -p "Reply with exactly: OK" --model antigravity-cli/gemini-3.8-flash returns OK in ~5 s`。

## 5. PR `#23629`（`itskaism`）：`stream-json` 模式把 `systemPrompt` 放入消息正文

- 元数据：`[open merged_at=None] by @itskaism created=2026-12-20T13:15:43Z`，标题 `feat(antigravity): added the native agy provider`，分支 `itskaism/oh-my-pi` 的 `feat/antigravity-native-provider-v2`。
- `What` / `Why` 原文：
  > Adds `antigravity` as an opt-in provider that runs `agy` in `stream-json` mode. ... Chat uses a tool-free CLI profile. OMP parses in-band tool calls and applies its own tool permissions before execution.
  > The existing `antigravity-cli` provider uses ACP. Keeping the stream transport under a separate ID lets existing selectors keep their current behavior. Whether to offer both providers long term is a maintainer decision. This change makes no claim about account enforcement or service eligibility.
- PR 分支 `packages/coding-agent/src/antigravity/chat-agent.md` 原文：

  ```markdown
  ---
  name: print-chat
  description: Respond to the supplied prompt using text only.
  mainAgent: true
  subagent: false
  tools: []
  inheritCustomizations: false
  excludeDefaultComponents: true
  ---
  ```

- PR 分支 `packages/coding-agent/src/antigravity/stream.ts:94-96`（把 `context.systemPrompt` 拼入 prompt blocks 正文，而非走 ACP `systemPrompt.append`）：

  ```ts
  94: 	for (const text of context.systemPrompt ?? []) {
  95: 		if (text.trim()) blocks.push({ type: "text", text: text.trim() });
  96: 	}
  ```

- PR 分支 `packages/ai/src/utils/tool-markup-defuse.ts` 中 `inbandSystemPrompt` 原文（只做标记语法零宽字符防误触发处理，不改写身份句）：

  ```ts
  export function inbandSystemPrompt(
  	base: readonly string[],
  	instructions: string,
  	dialect: Dialect,
  	model?: Model<Api>,
  ): string[] {
  	// The dialect's own instructions spell its syntax live, but never as tokens a DeepSeek encoder would read.
  	const shown = model && readsEncoderTokens(model) ? breakEncoderTokens(instructions) : instructions;
  	return [...base.map(defusersFor(model, dialect)!.instructions.defuse), shown];
  }
  ```

## 6. PR `#17835`（`DeprecatedLuke`）与 PR `#22168`（`eggpeat`）：自定义/极简系统提示词模板

PR `#17835`（`https://github.com/can1357/oh-my-pi/pull/17835`）：
- 元数据：`state=closed merged_at=2026-11-11T23:06:29Z closed_at=2026-11-11T23:06:29Z by @DeprecatedLuke created=2026-11-02T15:06:35Z`（已合入），标题 `feat(coding-agent): add per-model system prompt templates`。
- 正文 `What` / `Why` / `Testing` 原文：

  > ## What
  > Adds a way to create model-specific system prompts to address divergent behavior between models and to fine-tune behavior for personal needs.
  > ## Why
  > omp currently only offers global system prompt overrides which is incompatible with some models
  > ## Testing
  > ```yaml
  > systemPromptTemplates:
  >   deepseek-v4.1-flash: /home/luk/p/personal/omp-assistant/prompts/<identity>.md
  > ```

PR `#22168`（`https://github.com/can1357/oh-my-pi/pull/22168`）：
- 元数据：`[open merged_at=None] by @eggpeat created=2026-12-07T18:00:30Z`（未合入），标题 `feat(coding-agent): add builtin:minimal system prompt template`。
- 正文 `What` / `Why` 原文：

  > I added a built-in `builtin:minimal` (alias `builtin:freehand`) system prompt profile so users running frontier models can opt into a compact prompt without maintaining a custom Handlebars file.
  > ## Why
  > Frontier models often perform as well or better with a lean prompt that preserves dynamic tool, mounted-command, skill, rule, internal-URL, and tool I/O context while omitting verbose procedural instructions and formatting ceremony.

## 7. 本机 `pi-native-agy` 可选提示词模板补充

`DeprecatedLuke/pi-native-agy` README 第 31 行原文：`task run reads your Antigravity prompt template from ~/.omp/agent/prompts/antigravity.md. Set PI_NATIVE_AGY_PROMPT to an absolute path if yours lives elsewhere. The template is not bundled. The linked plugin leaves normal omp prompt settings alone.`
