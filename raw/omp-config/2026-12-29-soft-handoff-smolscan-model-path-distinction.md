# OMP soft/handoff/smolscan 三条独立模型选择路径源码取证（含订正）

> Source: 本机已安装 `@oh-my-pi/pi-coding-agent` 19.8.15 随包源码直读；本次 Plannotator advisory 纠偏核实
> Collected: 2026-12-29
> Published: Unknown

## 订正：三者不是「共用同一压缩模型」，而是三条独立路径的本机巧合

最初表述「soft 和 smolscan 实际都在调同一个模型」是对本机配置巧合的误读，经核实应更正为：三条模型选择路径彼此独立，本机表现一致是因为 `modelRoles.smol` 的配置值与 `compactionModel` 的配置值恰好指向同一个底层模型，且当前对话的 `activeModel` 这次也恰好一致。

| 压缩方式 | 模型选择路径 | 源码依据 |
|---|---|---|
| `handoff` | 固定用当前主模型 `activeModel`，不查 `compactionModel` | `session-maintenance.ts:2164`：`generateHandoffDocument(..., { model: activeModel, messages: snapshot?.messages, signal: compactionSignal })` |
| `smolscan` | 固定解析 `modelRoles.smol` 角色位，不查 `compactionModel`，不查 `activeModel` | `session-maintenance.ts:8453`：`resolveRoleModelFull(this.#host.settings, "smol", available, activeModel)`；取不到该角色直接抛错 `"smolscan requires a configured @smol model"` |
| `soft` | 走独立候选链 `#buildCompactionModelCandidates`：第一优先 `resolveCompactionConfiguredTarget(preferredModel, availableModels)`（即 `compactionModel`），其后依次候选当前模型、各 chat role 模型、窗口最大模型 | `session-maintenance.ts:5016-5075` |

因此只要切换主模型，或把 `modelRoles.smol` 改配成另一个模型，三者会立刻分叉：`handoff` 跟随新的 `activeModel`，`smolscan` 跟随新的 `modelRoles.smol`，`soft` 仍优先读 `compactionModel`，三者互不影响、互不耦合。

## soft/handoff/smolscan 的产物本质差异（独立于模型选择路径）

| 维度 | `soft` | `handoff`（= `/handoff`） | `smolscan` |
|---|---|---|---|
| 产物本质 | 压缩模型重写出的摘要（把旧对话转纯文本喂模型写新总结） | 当前主模型在对话末尾写的交接文档（固定章节：Goal/Progress/Key Decisions/Next Steps） | 程序剪贴出的原文合集：小模型只报编号，不重写原文；程序据编号从原历史直接剪原文拼新上下文 |
| 请求方式 | 独立系统提示词重开请求，吃不到主对话热缓存；另发 `generateShortSummary` | 作为新 `user` 消息追加到当前活对话末尾（同系统提示词/工具表/路由键，`toolChoice: "none"`），复用主对话热缓存 | 单独发给 `@smol` 模型 |
| 前台/后台 | 前台阻塞 | 后台运行（`background: true`），基于分支 `snapshot`，期间若会话 `generation` 变化则提交前丢弃并报错 | 前台阻塞 |
| 保真方式 | 靠压缩模型转述，细节可能被概括 | 靠主模型自己提炼，结构化但仍是转述；超窗直接报错不回退 | 选中片段由程序直接拷原文，仅未选中片段改写为简短笔记 |
| 找回机制 | 不生成 `local://N.log` | 不生成 `local://N.log` | 生成 `local://N.log`，正文附 `Full archived turns:` 链接 |
| smolscan 候选切分范围 | — | — | 含对话正文（user/assistant 发言）与工具调用+结果；大轮次（>10,000 字符）拆成「对话正文块」与「工具调用与结果块」，工具调用极多时再对半拆 |

## `soft` 菜单文案「locally」释疑

`soft` 在 OMP 内部菜单文案里的 `locally` 一词，是相对 `remote`（走 OpenAI/Anthropic 服务端原生压缩端点）而言——指「不走服务商专用的服务端压缩接口，由客户端自己组织一次摘要请求」，与「离线本地跑模型」无关；`soft` 实际仍会调用（远程）模型完成摘要。
