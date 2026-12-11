# OMP 19.5.0：按使用行为看变化

> Sources: can1357/oh-my-pi v19.5.0 发布说明, 2026-12-11; 本机 19.5.0 源码与配置快照, 2026-12-11
> Raw: [OMP v19.5.0 发布说明摘录](../../raw/omp/2026-12-11-omp-19-5-0-release-notes.md); [OMP 19.4.11→19.5.0 配置增量与消费方源码核查摘录](../../raw/omp-config/2026-12-11-omp-19-5-0-config-delta-and-source-audit.md)
> Updated: 2026-12-11

## Overview

19.5.0 一次改了五处日常默认行为：编辑工具的默认格式从 `hashline` 换成 `sloppy`；空闲压缩与 Claude 订阅缓存保活改为默认开启；新增被拒请求落盘与「让模型自选搜索源」两个开关；`@mcp:` 统一为 `@int:`，并允许在提示里用 `@computer`、`@browser` 临时开启能力；新增零模型调用的 `/handoff --local`。同时移除了切换到 Claude 时保留其他模型推理的设置。

## 默认编辑格式改为 sloppy

`edit.mode` 的默认值由 `hashline` 改为 `sloppy`。sloppy 用纯文本锚点定位：

```
@@:open path
@@:find <原始旧行>
@@:rep <新行>          # 单次匹配
@@:repn <新行>         # 全部匹配
@@:before / @@:after   # 在 Find 文本旁插入
```

正文写原始源码，不加 diff 前缀；字面量以 `@@` 开头的行需前置反斜杠转义。合法取值共七种：`apply_patch`、`hashline`、`patch`、`replace`、`sloppy`、`magic`、`none`。

换默认值的动机可以从 `utils/edit-mode.ts` 的兼容分支读出：当模式为 `hashline` 时，OMP 会对 kimi、mimo、minimax、deepseek、stepfun、`codex-spark`、GLM flash 5.3.0、Qwen 3.8.0 等模型自动退回 `replace`，说明这些模型难以稳定产出 hashline 的行号与哈希锚点。sloppy 不依赖行号与快照哈希，对全谱系模型的容错更高，因此适合做开箱默认。

各模式适用面：

| 模式 | 适用 |
|---|---|
| `sloppy` | 多模型混用、日常通用编辑 |
| `hashline` | 固定使用头部模型，需要快照哈希严格防漂移 |
| `replace` | 只做精确 `old_string` → `new_string` 替换 |
| `patch` / `apply_patch` | 模型对 unified diff 或 `*** Begin Patch` 有专门训练 |
| `magic` | 主模型只描述改动，由 `edit.magic.model`（未设则 `smol` 角色）写补丁 |
| `none` | 注销 `edit` 工具，保留 `bash` |

`edit.mode` 通过 `createSubagentSettings` 原样继承给 Sub-agent：该函数只覆写压缩阈值、缓存保留、LSP、`read.summarize`、memory、worktree 目录与 advisor，不碰编辑模式。因此凡是拿到 `edit` 工具的 Sub-agent 都跟随父会话的 `edit.mode`，仅当 `edit.modelVariants` 命中其模型时按模型覆盖。

## 两项默认开启

**空闲压缩**：`compaction.idleEnabled` 默认改为 `true`。提示词缓存变冷后，超过 200K token 的会话在下一次提示前压缩，优先用 Spotlight，不可用时用 shake；压缩标签会标出方法与冷恢复（雪花或 ASCII `[cold]`）。

**Claude 订阅缓存保活**：`providers.anthropic.cacheKeepalive` 默认改为 `true`。活跃期间每 30 秒续期一次 1 小时提示词缓存（需要账号支持 `cache-keepalive-2026-09-03` beta）；保活期间 OMP 跳过自己的缓存刷新请求，恢复会话时也不触发压缩。`cache` 指示器在模型未声明缓存寿命时按 5 分钟估算。

## 两项新增开关

**`providers.anthropic.dumpRefusals`**（默认 `false`）：Claude 拒绝请求时，把请求与拒绝前已流式返回的部分回复写入 `~/.omp/logs/http-400-requests/`，保留 7 天、总量上限 64 MB，错误信息里给出文件路径。该目录可能含私有请求与回复内容。

**`providers.webSearchProviderChoice`**（默认 `false`）：在 `web_search` 参数中暴露 `provider` 字段，取值为 `"auto"` 加当前 `web` 链中各搜索引擎家族的去重列表。省略或传 `"auto"` 时整条链按序执行并回退；点名某个引擎后，该引擎失败直接报错，不回退到其他引擎。枚举在会话首次读取工具参数时生成并缓存，避免每次请求变动破坏 prompt cache。

## `@int:` 与 `@computer` / `@browser`

`@mcp:` 被 `@int:`（Integrations）取代，主题符号 `mention.mcp` 改名为 `mention.integration`。新入口把两类东西并在一张列表里：MCP 服务器暴露的资源（`mcp://<resource-uri>`），以及两个 eval prelude——Computer use（本机截屏、输入、无障碍）与 Browser（脚本化浏览器自动化）。

在提示里写入 `@computer`、`@browser` 或从 `@int:` 选单选中，会以会话级覆盖打开对应设置，不写配置文件，因此不必为了偶发的桌面或网页操作长期挂着一整套工具文档。

## `/handoff --local`

普通 `/handoff` 调模型生成压缩摘要；`/handoff --local` 完全不调模型，直接从当前活跃分支导出 JSON 简报：`cwd`、`requests`、`imagesToReattach`、`pathsNamedByCalls`（读过的与被改写的文件）、`toolActivity`（每个工具的 `calls`/`ok`/`errors`/`notExecuted`/`unknown` 计数）。

它从最后一次 `reset_boundary` 之后开始扫描，刻意不含 assistant 推理与原始工具输出，适合在供应商拒答、上游故障或离线时脱身。执行后原会话不变，提示里给出文件路径，再到同一工作区 `/new` 并附上该文件即可。

与直接读旧会话 JSONL 的差别在语义处理：它复用了分支视图、文件操作提取与合流逻辑，自动跳过被截断的历史与排除出上下文的消息，并按工具结果区分「未执行」与「状态未知」；代价是不保留具体排查结论与报错细节。

## 移除跨模型推理保留

`relocateForeignReasoning` 与其底层 `StreamOptions.relocateDemotedReasoning` 一并移除。切到 Claude 时，其他模型推理里的代码块与技术笔记不再塞进工具结果；归档推理也从 Claude 可见历史、归档工具与 SDK profiler 快照中排除。已保存的 transcript 与原生推理重放不受影响。

## 其他值得注意

- `pi-catalog` 用 `prompt-cache-refresh` 轴（`"prewarm"` 或 `"replay"`）取代布尔型 `prompt-cache-prewarm`，Amazon Bedrock Converse 声明 `"replay"`。
- Anthropic 订阅回复不再在服务端暂停或触达输出/时间上限后自动续写，改为返回部分回复。
- 判断缓存磁盘占用降到约三分之一，每个问题跨 judge 模型保留最新 10,000 条答案，旧缓存后台迁移。
- `omp mv` 支持跨文件系统移动，并在守护进程兼容时原地暂停/恢复会话。

## See Also

- [OMP 19.4.11 到 19.5.0 的配置增量](../omp-config/release-config-changes-19-5-0.md)
- [OMP 19.4.10–19.4.11：按使用行为看变化](release-19-4-10-to-19-4-11.md)
- [Magic Edit：主模型描述、辅助模型修改](../omp-tools/magic-edit.md)
- [OMP web search：provider 清单、fallback 与凭证来源](../omp-tips/web-search-provider-inventory.md)
