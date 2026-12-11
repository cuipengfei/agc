# OMP 19.4.11 → 19.5.0 配置增量、源码消费与本机应用

> Sources: 本机 `@oh-my-pi/pi-coding-agent` 19.5.0 安装包, 2026-12-11; `.agents/skills/omp-configs` 的 dump-settings / report-gaps / render-html 输出, 2026-12-11
> Raw: [OMP 19.4.11→19.5.0 配置增量与消费方源码核查摘录](../../raw/omp-config/2026-12-11-omp-19-5-0-config-delta-and-source-audit.md); [OMP v19.5.0 发布说明摘录](../../raw/omp/2026-12-11-omp-19-5-0-release-notes.md)
> Updated: 2026-12-11

## Overview

19.4.11 的 696 键到 19.5.0 的 697 键之间，新增 2 个键、移除 1 个、3 个键的描述符或默认值发生变化。三处默认值改动全部改变日常行为：`edit.mode` 换默认格式，`compaction.idleEnabled` 与 `providers.anthropic.cacheKeepalive` 改为默认开启。两项新增配置都默认关闭，分别控制被拒请求落盘与模型自选搜索源。

## 键集合计数

| 版本 | total | onDefault | customized | credentials |
|---|---|---|---|---|
| 19.4.11 | 696 | 569 | 127 | 9 |
| 19.5.0 | 697 | 569 | 128 | 9 |

`dump-settings.mjs` 输出行：`version=19.5.0 total=697 onDefault=569 customized=128 credentials=9`。`customized` 多出的 1 项来自显式写了 `false` 的 `compaction.idleEnabled`——默认值改为 `true` 后，该键从 `default-explicit` 变成 `customized`，配置文件值没变。

## 增删改清单

| 键 | 类型 | 分组 | 旧默认 | 新默认 | 本机 effective |
|---|---|---|---|---|---|
| `providers.anthropic.dumpRefusals` | boolean | Privacy | （不存在） | `false` | `false`（unset） |
| `providers.webSearchProviderChoice` | boolean | Services | （不存在） | `false` | 先 `false`，后改 `true` |
| `relocateForeignReasoning` | boolean | Thinking | `false` | （移除） | — |
| `compaction.idleEnabled` | boolean | Compaction | `false` | `true` | `false`（customized） |
| `edit.mode` | enum | Editing | `hashline` | `sloppy` | `"magic"`（customized） |
| `providers.anthropic.cacheKeepalive` | boolean | Retry & Fallback | `false` | `true` | `true`（unset） |

`report-gaps.mjs` 计数：`added: 2`、`removed: 1`、`fingerprintChanged: 3`、`staleEvidence: 53`、`missingTranslations: 2`（补翻译前）、`staleTranslations: 1`。补齐 `translations.json` 与 `behavior-evidence.json` 并删除过期条目后，`missingTranslations`、`missingGroups`、`staleTranslations` 均为 0；`bun test ./omp-configs.test.ts` 为 14 pass、0 fail。

## 两项新增键的消费路径

**`providers.anthropic.dumpRefusals`** 定义在 `session/settings.ts:1080-1091`，经 `session/settings-stream-fn.ts` 传入 `StreamOptions.dumpRefusals`，最终由 `pi-ai` 的 Anthropic provider 在请求被拒时落盘。目录为 `~/.omp/logs/http-400-requests/`，保留 7 天、总量 64 MB，错误文本带文件路径。

**`providers.webSearchProviderChoice`** 定义在 `session/settings.ts:1594-1605`，消费点在 `web/search/index.ts`：

- `WebSearchTool.parameters` 在开关打开时把 `webSearchSchema` 合并出 `provider?` 字段，取值为 `"auto"` 加 `webChainFamilies()` 的去重列表；枚举首次构建后缓存。
- `executeSearch` 只在开关打开且 `provider` 既非空也非 `"auto"` 时把请求固定到该家族；否则跑整条链。
- 家族名规则：`modelKind(model) === "search"` 取 `model.id`（即 `web/<engine>` 的引擎名），否则取 `model.webSearch`（例如带联网能力的对话模型映射为 `openai`）。

因此该开关不改变 `web_search` 的说明文字，只改变参数 schema 与执行分流。点名引擎失败时没有回退，这是设计行为。

## `edit.mode` 的默认切换

`edit/settings.ts:18-58` 定义 `EDIT_MODES = ["apply_patch", "hashline", "patch", "replace", "sloppy"]`，注册值为这五种加 `magic`、`none`，`default: "sloppy"`，并绑定环境变量 `PI_EDIT_VARIANT`。

`sloppy` 的输入格式由 `edit/schemas.ts:45-51` 固定：`@@:open path` 起头，`@@:find` 后接原始旧行，`@@:rep`（单次）或 `@@:repn`（全部）接新行，或用 `@@:before` / `@@:after` 插入；不加 diff 前缀。

`utils/edit-mode.ts:23-48` 保留 hashline 的模型级回退：kimi、mimo、minimax、deepseek、stepfun、`codex-spark`、GLM flash 5.3.0、Qwen 3.8.0 在 `hashline` 下自动改用 `replace`；设置 `PI_EDIT_VARIANT` 后该回退不再生效（环境变量精确钉住模式）。

## Sub-agent 是否继承

`task/executor.ts:5598-5613` 的 `createSubagentSettings` 覆写项只有：压缩阈值、缓存保留、LSP 写穿、`read.summarize.enabled`、memory 开关、隔离运行的 `workspace.additionalDirectories`、advisor 开关、advisor 角色。没有 `edit.mode`，所以 Sub-agent 继承父会话设置；`edit.modelVariants` 命中时按模型覆盖，`edit.mode: "none"` 优先于模型变量。

## `@int:` 与 `/handoff --local` 的配置面

- `@int:` 不新增配置键。`eval/mentionable-preludes.ts` 把 Computer use 与 Browser 注册为可提及 prelude，各自绑定 `cfgComputerEnabled`、`cfgBrowserEnabled`；`switchPrelude()` 用 `setting.override()` 写会话级值。
- `/handoff --local` 也不新增键。`session/compaction/local-handoff.ts` 输出 `cwd`、`requests`、`imagesToReattach`、`pathsNamedByCalls`、`toolActivity` 五项，`toolActivity` 计 `calls` / `ok` / `errors` / `notExecuted` / `unknown`。

## 本机应用

`providers.webSearchProviderChoice` 写入 `~/.omp/agent/config.yml` 的 `providers:` 段后，`web` 角色与回退链一并调整为 `web/exa` → `web/parallel` → `web/firecrawl` → `copilot-api/gpt-6.1-terra` → `web/tavily`。`Settings.loadReadOnly('/tmp')` 计算出的 `provider` 枚举为 `auto`、`exa`、`parallel`、`firecrawl`、`openai`、`tavily`；重启进入 19.5.0 后与该枚举一致。

## 证据边界

- 计数与增删改清单来自 `dump-settings.mjs` / `report-gaps.mjs` 的实际输出。
- 行为结论来自安装包 19.5.0 源码直读；未做运行时行为回放（除上述枚举计算与重启后的工具声明核对）。
- `staleEvidence` 的 53 个键只更新了本次涉及的 5 个，其余保留旧核对版本，未逐个重查。
