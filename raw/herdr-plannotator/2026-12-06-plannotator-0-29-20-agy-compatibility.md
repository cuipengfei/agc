# Plannotator 0.29.20 命令面与 Antigravity CLI（`agy`）兼容性核查

> Source: 本机 `/home/cpf/.local/bin/plannotator`（`0.29.20`）与 skills 文件；`https://github.com/backnotprop/plannotator`（`main` 提交 `75ab8322`、`apps/`、`apps/gemini/README.md`、`docs/agent-guides/annotate.md`、Issues 检索），2026-12-06
> Collected: 2026-12-06
> Published: 2026-12-06

## 1. 本机 `plannotator 0.29.20` 命令面摘要

```text
Usage:
  plannotator --help
  plannotator --version, -v
  plannotator [--browser <name>]
  plannotator review [--git | --gitbutler] [--base <ref>] [--diff-type <type>] [--patch-file <path | ->] [--title <text>] [--tailscale | --cloudflare-access] [--gate] [DIRECTORY | PR_URL]
  plannotator annotate <file.md | file.txt | file.html | https://... | folder/>  [--markdown] [--no-jina] [--title <text>] [--tailscale | --cloudflare-access] [--gate] [--json] [--hook] [--require-approval] [--result-file <path>]
  plannotator diagram new <name | path.diagram.json>
  plannotator diagram render <input.diagram.json> -o <output.svg>
  plannotator annotate-last [--stdin] [--title <text>] [--tailscale | --cloudflare-access] [--gate] [--json] [--hook]
  plannotator copilot-last [--gate] [--json] [--hook]
  plannotator setup-goal <interview|facts> <bundle.json | -> [--json]
  plannotator last
  plannotator archive
  plannotator guide list|export|share|unshare|import
  plannotator sessions
  plannotator data-dir
  plannotator inbox [--background | --no-open | --open [<thread>]] [--tailscale]
  plannotator inbox mcp [--t3]
  plannotator inbox status [--json] | stop | restart
  plannotator inbox projects ...
  plannotator inbox call [--session <id>] <action> [<json> | -]
  plannotator inbox connection --host <host> [--plugin-version <v>] [--no-wake]
  plannotator t3 login | logout --url <T3 MCP URL>
  plannotator card <create|move|say|link|ship|drop|list|initiative_delete> ...
  plannotator feedback --stdin ...
  plannotator theme add|use|list|remove
  plannotator update [--check]
  plannotator uninstall [--purge] [--yes] [--dry-run]
  plannotator improve-context
```

- `plannotator annotate` 新增参数说明：支持一次传入多个已有文件路径作为同一组评审（`annotate-bundle`）；支持 `--cloudflare-access`、`--require-approval`（未批准退出 1，需 `--gate --json`）、`--result-file <path>`。

## 2. `backnotprop/plannotator` 仓库支持范围（`75ab8322`，2026-12-06 检索）

- `apps/` 子目录：`amp-plugin`、`cline-plugin`、`codex`、`copilot`、`droid-plugin`、`dsh-plugin`、`feedback-service`、`gemini`、`guides-show`、`hermes-plugin`、`hook-run`、`hook`、`inbox`、`kiro-cli`、`marketing`、`mobile`、`openclaw-plugin`、`opencode-plugin`、`paste-service`、`pi-extension`、`portal`、`qwen-code`、`relay`、`review`、`skills`、`telemetry`、`vibe`、`vscode-extension`、`waitlist-service`、`zcode`。没有 `antigravity` 或 `agy` 目录。
- `gh search issues --repo backnotprop/plannotator "antigravity OR agy"` 返回 `[]`。
- `apps/gemini/README.md` 针对 **Gemini CLI（0.36.0+）**：安装器检测 `~/.gemini` 并写入 `~/.gemini/policies/plannotator.toml`（允许 `exit_plan_mode`）、`~/.gemini/settings.json`（`hooks.BeforeTool` 匹配 `exit_plan_mode`，命令 `plannotator`）与 `~/.gemini/commands/`（`/plannotator-review`、`/plannotator-annotate`）。
- `README.md` 列出的 `PLANNOTATOR_ORIGIN` 覆盖取值：`claude-code`、`amp`、`droid`、`opencode`、`codex`、`copilot-cli`、`gemini-cli`、`kiro-cli`、`pi`、`oh-my-pi`、`mistral-vibe`、`qwen-code`、`dsh`、`zcode`。

## 3. 在 `agy` 中使用的现成原生入口

- `agy` 忽略 `~/.gemini/settings.json` 中的 `hooks` 键，生命周期 hooks 读取 `~/.gemini/config/hooks.json`（含 `PreToolUse`、`PostInvocation`、`PreInvocation`、`Stop` 等事件），MCP 服务器读取 `~/.gemini/config/mcp_config.json`。
- `~/.agents/skills/` 下已安装的 `plannotator`、`plannotator-annotate`、`plannotator-review`、`plannotator-last` 技能直接驱动本机 `plannotator` CLI（如 `plannotator annotate <path>` 或 `--gate --json`），在 `agy` 中配合终端后台执行与完成后 stdout 回传可正常收发批注。
- `plannotator inbox mcp` 为标准 stdio MCP 服务，可直接配置进 `mcp_config.json`。
