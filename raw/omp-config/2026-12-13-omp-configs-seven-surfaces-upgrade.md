# OMP `omp-configs` 七面交互清单改造取证

> Source: 本仓库 `.agents/skills/omp-configs` 脚本与测试实测（OMP 19.6.0 全局安装，2026-12-13）；`@oh-my-pi/pi-coding-agent` 19.6.0 随包源码
> Collected: 2026-12-13
> Published: Unknown

## 改造目标

原技能只覆盖配置键（`config/all-settings.ts`）。本次扩展到 7 个交互面：配置项、斜杠命令、快捷键、`@` 引用、魔法词、内部协议、CLI 子命令。第一档 4 个面纳入翻译门禁，第二档 2 个面只做差异追踪。

## 数据契约

`cache/settings.json` 顶层新增 `surfaces`，并扩展 `counts`：

```
counts: { total, effectiveDefault, customized, credentials, configOnly,
          slashCommands, keybindings, keybindingsCustomized,
          mentions, magicKeywords, internalUrls, cliCommands }
surfaces: { slashCommands[], keybindings[], mentions[],
            magicKeywords[], internalUrls[], cliCommands[] }
```

各面字段：

- `slashCommands`：`id`、`name`、`aliases`、`description`、`allowArgs`、`subcommands[{name,description}]`、`inlineHint`、`fingerprint`
- `keybindings`：`id`、`scope`（`app` | `tui`）、`description`、`defaultKeys`、`effectiveKeys`、`configured`、`isDefault`、`status`（`unset` | `default-explicit` | `customized`）、`fingerprint`
- `mentions`：`id`（`scope:*` / `prelude:*`）、`kind`、`name`、`label`、`namespace`、`category`、`description`、`settingId`、`fingerprint`
- `magicKeywords`：`id`、`word`、`label`、`description`、`settingId`、`fingerprint`
- `internalUrls`：`id`、`scheme`、`handler`、`fingerprint`
- `cliCommands`：`id`、`name`、`exportName`、`description`、`fingerprint`

`translations.json` 新增保留键 `_surfaces`，只承载第一档 4 个面的中文翻译：

```
_surfaces: { slashCommands: {<id>: {desc}}, keybindings: {<id>: {desc}},
             mentions: {<id>: {label, desc}}, magicKeywords: {<id>: {label, desc}} }
```

## 注册表来源

| 面 | 源文件 | 导出 |
|---|---|---|
| slashCommands | `slash-commands/builtin-registry.ts` | `BUILTIN_SLASH_COMMANDS` |
| keybindings | `config/keybindings/app-keybindings.ts`、`config/keybindings/config-file.ts` | `KEYBINDINGS`、`loadKeybindingsFile` |
| mentions | `autocomplete/mentions/index.ts`、`eval/mentionable-preludes.ts` | `MENTION_SCOPES`、`MENTIONABLE_PRELUDES` |
| magicKeywords | `modes/magic-keywords.ts` | `MAGIC_KEYWORDS` |
| internalUrls | `internal-urls/index.ts` | `*ProtocolHandler` 类的 `scheme` 静态字段 |
| cliCommands | `cli/command-help.ts` | `*Help` 导出对象的 `description` |

可选模块缺失时输出空数组，最小 fixture 仍可跑通。

## 只读约束

`dump-settings.mjs` 调用 `loadKeybindingsFile(join(agentDir, "keybindings.json"))` 时不传第二个参数 `writeBackPath`。源码中 `writeConfig` 只在 `writeBackPath !== undefined` 分支执行，因此探测不会写回 `~/.omp/agent`。

## 门禁分层

- 第一档（`slashCommands`、`keybindings`、`mentions`、`magicKeywords`）：`report-gaps.mjs` 报缺译与过期译；`render-html.mjs` 缺项即非零退出。
- 第二档（`internalUrls`、`cliCommands`）：只报新增、移除、指纹变化，不要求翻译。
- `_surfaces` 不参与顶层设置键的 `staleTranslations` 判定。

## 实测输出

`bun .agents/skills/omp-configs/scripts/dump-settings.mjs`：

```
version=19.6.0 total=698 onDefault=570 customized=128 credentials=9 configOnly=210 slashCommands=95 keybindings=102/0 mentions=9 magicKeywords=5 internalUrls=20 cliCommands=58
```

`report-gaps.mjs --old cache/settings-prev.json cache/settings.json`：

```
missingTranslations=0 missingGroups=0 staleTranslations=0 surfaceMissingTranslations=0 surfaceStaleTranslations=0
added=2 removed=2 fingerprintChanged=3 staleEvidence=61
```

`render-html.mjs` 生成 `cache/settings.html`，719,987 字节。

`bun test ./omp-configs.test.ts`：`23 pass`、`0 fail`、`427 expect() calls`。

`SKILL.md` 经 no-prose 与 writing-for-agents 瘦身：7,642 B → 4,191 B。

## 译文修正

`_surfaces.mentions["scope:integrations"].desc` 原为「引用 GitHub issue、PR 等外部集成资源」，与解析后的语义不符（GitHub issue/PR 走 `issue://`、`pr://`；`@int:` 承接 MCP 资源与内置 prelude）。改为「引用已连接 MCP 资源以及 @browser、@computer 等内置 eval prelude 能力」后复检全部缺项为 0。
