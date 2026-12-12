# OMP 19.5.1 配置增量、TUI 可见性与 Mnemopi 向量阈值

> Sources: 本机 `@oh-my-pi/pi-coding-agent` 19.5.1 安装包源码、`.agents/skills/omp-configs` 快照与离线测试，2026-12-12; `pi-mnemopi` 源码核对，2026-12-12; can1357/oh-my-pi v19.5.1 发布说明与 v19.5.0 配置增量, 2026-12-11 至 2026-12-12
> Raw: [OMP 19.5.1 配置增量、TUI 可见性与 Mnemopi 阈值核查摘录](../../raw/omp-config/2026-12-12-omp-19-5-1-config-delta-and-tui-editability.md); [OMP 19.5.1 发布变化、技能首轮召回修复与 handoff 文件附接机制摘录](../../raw/omp/2026-12-12-omp-19-5-1-release-and-handoff-attach.md); [OMP 19.4.11→19.5.0 配置增量与消费方源码核查摘录](../../raw/omp-config/2026-12-11-omp-19-5-0-config-delta-and-source-audit.md)
> Updated: 2026-12-12

## Overview

19.5.0 → 19.5.1 只新增 1 个配置键、不删键，两个键的描述符指纹变化都扩大了既有开关的职责：`browser.enabled` 同时管 URL 读取的无头浏览器回退，`providers.maxInFlightRequests` 把认证规则声明的套餐上限纳入默认约束。本版还引出一条配置面知识：`omp-configs` 快照现在导出 `tuiEditable`，把 OMP 不能从 TUI `/settings` 面板编辑的键显式标记出来。

## 键集合变化

采集条件 `OMP_AGENT_DIR=~/.omp/agent`、`OMP_PROBE_CWD=/tmp`。19.5.1 共 698 键（`onDefault` 569、`customized` 129、`credentials` 9），比 19.5.0 的 697 键多 1 项；`configOnly` 为 210。`report-gaps` 结果：新增 `mnemopi.denseMinCosine`，移除 0 项，指纹变化 `browser.enabled` 与 `providers.maxInFlightRequests`。

| 键 | 类型 | 默认 | 本机状态 | 说明 |
| --- | --- | --- | --- | --- |
| `mnemopi.denseMinCosine` | number | `undefined` | `unset` | 无 `ui`、无标签，只能改配置文件、环境变量或经 `cfg://` 写入 |
| `browser.enabled` | boolean | `true` | `default-explicit` | 指纹 `c89cc52fd95f3b5a` → `73d3abdc105804d5` |
| `providers.maxInFlightRequests` | record | `{}` | `default-explicit` | 指纹 `736bec126602b8b1` → `392079f920bf664c` |

## `mnemopi.denseMinCosine` 的作用链

`mnemopi/settings.ts:277-283` 注册该键时 `default: undefined`，并声明环境变量 `MNEMOPI_DENSE_MIN_COSINE`；`mnemopi/config.ts:122-123` 把值原样传给 `providerOptions.embeddings.denseMinCosine`。

`pi-mnemopi` 的 `core/embeddings.ts:218-236` 定义了三级优先级：运行时 scope 的 `embeddings.denseMinCosine` → 环境变量 `MNEMOPI_DENSE_MIN_COSINE` → 模型族默认。Qwen3 与 Harrier 嵌入模型默认 `0.5`，其余模型默认 `0.65`；非有限或非正值被忽略并继续回退，正数值上限截断为 1。

消费点有三处：`core/polyphonic-recall.ts:340-341` 用它过滤四路融合里的向量通道；`core/beam/recall.ts:1086` 用它给纯向量候选打分设下限；`core/beam/recall.ts:1366` 把它写进增强召回缓存键，因此改阈值不会串用旧缓存。

本机当前 `mnemopi.embeddingModel` 为 `text-embedding-3-small`、`mnemopi.embeddingApiUrl` 为 `http://localhost:4140/v1`、`mnemopi.polyphonicRecall` 为 `true`，而 `mnemopi.denseMinCosine` 未设置。模型名不匹配 Qwen3/Harrier，故本机生效阈值来自模型族默认 `0.65`。这条结论由源码不区分 provider 分支推断，未做召回质量 A/B。

## 两个指纹变化的键

`browser.enabled` 旧说明只覆盖「启用 browser eval 前置代码」；新说明加上 URL 读取时的无头浏览器回退。关闭该键后读取网页不会再拉起无头浏览器（#22403、#22427）。消费方见 `tools/browser/settings.ts:7-17`、`tools/fetch.ts:374`、`tools/browser/prelude-definition.ts:98`、`sdk.ts:3139,3237`、`eval/mentionable-preludes.ts:40`、`session/agent-session.ts:3801,3897-3905` 与 `slash-commands/builtin-collaboration.ts:463,467,486`。

`providers.maxInFlightRequests` 的新语义是：未列出的 provider 若有认证规则声明的套餐上限则套用该上限，否则不限；用户配置项只能调低，不能调高，清空配置后保留套餐上限。步骤摘要会像跳过用户自设上限一样跳过受套餐上限约束的 provider（#22493）。消费方见 `session/settings.ts:242-258`、`session/session-provider-boundary.ts:249-251`、`session/settings-stream-fn.ts:156-164,183`、`session/side-request.ts:119-122`、`daemon/modules/provider-slots.ts` 与 `ui/overlays/settings/provider-limits.tsx:20-29,70-100`。

## TUI 可见性与 `tuiEditable` 标记

`config/settings-defs.ts:183-248` 的 `entryToSettingDef` 以 `if (!ui) return null` 开头；`number` 且无 `ui.options`（或为 `runtime`）、`array` 且无 `ui.editor === "json"` 与 options 时同样返回 null。按 `getAllSettingDefs` 实测 698 个描述符：488 项可在 TUI `/settings` 编辑，210 项不可；后者中 172 项完全没有 `ui`，38 项有 `ui` 但仍被类型规则隐藏，例如 `tui.wheelLines`、`prewalk.escalateTimeoutMs`、`model.toolCallLoopGuard.threshold` 与 `retry.maxDelayMs`。

这 210 项并非不可修改。`cfg-protocol.ts:1-21` 的写路径对完整注册表寻址，`cfg://<setting>` 是会话级覆盖，`cfg://<setting>/save` 持久化到全局 `config.yml`，两者都需要用户批准。

`omp-configs` 已把这条规则编码进产物：`dump-settings.mjs` 逐键导出 `tuiEditable` 并给出 `counts.configOnly`，`render-html.mjs` 在 key 旁渲染「仅配置」标签并提供筛选和统计胶囊。本机快照 `configOnly` 为 210。

## 验证与边界

补齐翻译层与消费方证据后，`report-gaps` 的 `missingTranslations`、`missingGroups`、`staleTranslations` 均为 0；`render-html.mjs` 生成 581991 bytes 的本地 HTML；离线测试输出 16 pass、0 fail、324 expect() calls。`effective` 只反映配置文件解析结果，不含环境变量与命令行覆盖；210 项「不在 TUI」由源码规则推断，未在 TUI 中逐项手工尝试。

## See Also

- [OMP 19.4.11 → 19.5.0 配置增量、源码消费与本机应用](release-config-changes-19-5-0.md)
- [OMP 配置键全量清单、指纹与凭据遮蔽边界](config-key-census.md)
- [OMP cfg:// 配置解析：合并视图与 source 归属](cfg-url-resolution.md)
- [Mnemopi 数据模型与 Recall/Reflect](../omp-mnemopi/data-model-and-retrieval.md)
