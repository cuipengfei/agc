# Antigravity CLI 模型标识、推理强度与 Argon 移除

> Source: Google Antigravity Docs（Choose a model、/effort、Headless mode、Enterprise），2026-12-03 读取；本机 `agy models` 输出，2026-12-03
> Collected: 2026-12-03
> Published: Unknown

## 1. 本机 `agy models` 输出

2026-12-03 在本机运行 `agy models`，共 20 行。基础模型包括 Gemini 4 Neon、Gemini 4 Carbon、Gemini 4 Hydrogen、Claude Opus 5.5 与 Claude Sonnet 5.5，另有三个 Orchestrator 条目：

```text
gemini-4-neon-high             Gemini 4 Neon (High)
gemini-4-neon-xhigh            Gemini 4 Neon (XHigh)
gemini-4-neon-medium           Gemini 4 Neon (Medium)
gemini-4-neon-low              Gemini 4 Neon (Low)
gemini-4-carbon-medium         Gemini 4 Carbon (Medium)
gemini-4-carbon-high           Gemini 4 Carbon (High)
gemini-4-carbon-low            Gemini 4 Carbon (Low)
gemini-4-hydrogen-high         Gemini 4 Hydrogen (High)
gemini-4-hydrogen-xhigh        Gemini 4 Hydrogen (XHigh)
gemini-4-hydrogen-medium       Gemini 4 Hydrogen (Medium)
gemini-4-hydrogen-low          Gemini 4 Hydrogen (Low)
gemini-pro-orchestrator-neon   Orchestrator (Neon)
gemini-pro-orchestrator        Orchestrator (Carbon)
gemini-pro-orchestrator-argon  Orchestrator (Argon)
claude-opus-5-5-low            Claude Opus 5.5 (Low)
claude-opus-5-5-medium         Claude Opus 5.5 (Medium)
claude-opus-5-5-high           Claude Opus 5.5 (High)
claude-sonnet-5-5-low          Claude Sonnet 5.5 (Low)
claude-sonnet-5-5-medium       Claude Sonnet 5.5 (Medium)
claude-sonnet-5-5-high         Claude Sonnet 5.5 (High)
```

这份列表没有 `gemini-4-argon-*` 变体，但有 `gemini-pro-orchestrator-argon`。

## 2. 后缀与推理强度的关系

官方 `/effort` 页原文：

> The `/effort` command controls how much thinking and reasoning effort your currently selected model applies to each turn in the Antigravity CLI. When you select a new effort level, the CLI switches to that model variant for the current session and persists your choice as the default for future sessions.

官方 `Choose a model` 页原文：

> Most adjustable Gemini models offer `Low`, `Medium` (default), and `High` thinking levels. **Gemini 4 Neon** and **Gemini 4 Hydrogen** add a fourth level labeled **`Extra`** in the model selector, which sets the **Extra High** reasoning budget (`xhigh` in the Antigravity CLI, such as `--model gemini-4-neon-xhigh` or `--effort xhigh`) when a task needs maximum reasoning depth.

`/effort` 支持的档位为 `low`、`medium`、`high`、`xhigh`、`max`，可用集合取决于当前模型。

## 3. `/effort` 与 `--effort`

官方 `/effort` 页原文：

> Unlike the interactive `/effort <level>` command, the `--effort` flag applies only to the current invocation and doesn't change the default saved in your settings.

无参数 `/effort` 打开时间轴选择器，`Enter` 确认并把选择保存为默认；`--effort` 只影响当前调用或当前会话。宿主派发时用 `--model` 固定具体变体，或传基础模型加 `--effort`。

## 4. Orchestrator 不接受独立强度

官方 `Choose a model` 页原文：

> Because Orchestrator in the CLI uses a fixed reasoning budget, `--effort` and `/effort` don't apply to it; running `/effort` while Orchestrator is selected reports that effort isn't adjustable for it, for example `Effort isn't adjustable for Orchestrator (Carbon).`

规划与执行的模型及强度在 `/model` 的 Orchestrator 选项里配置。`gemini-pro-orchestrator-argon` 仍在 `agy models` 列表中，其实际规划模型与可用性本次未实测。

## 5. Argon 的移除

官方 `Choose a model` 页原文：

> Gemini 4 Argon, Gemini 3.8 Flash, GPT-OSS-120b, and Claude 4.6 models are leaving on November 30, 2026.

原文日期为 November 30, 2026，对应 2026-11-30。

官方 Enterprise 页的模型表仍列：

```text
| Gemini 4 Argon | gemini-4-argon | ✅ |
```

本次账号的 `agy models` 中没有 Argon 变体，符合“个人套餐侧移除、企业侧保留”的划分。Argon 仍出现在 Orchestrator 别名中。

## 6. 查看模型状态的工具路径

`tools/agy-acp-diagnose/status.ts` 的默认路径：

```typescript
export async function mcpStatus(configPath = join(homedir(), ".omp/agent/mcp.json")) {
```

`cli.ts` 支持 `mcp-status --config FILE`。也就是说，默认调用读的是 OMP 的 MCP 配置；查看 `agy` 的 MCP 配置需要显式传 `--config ~/.gemini/config/mcp_config.json`。输出只有 `name`、`type`、`enabled`，不打印配置值。

## 7. 证据边界

模型清单为本机会话的一次输出，账号套餐与地区会影响可见集合。官方页面读取于 2026-12-03，模型表在移除日期前后可能继续变化。`gemini-pro-orchestrator-argon` 的实际行为、Argon 在企业账号下的可用性、`--effort max` 对 Claude 模型的效果均未实测。
