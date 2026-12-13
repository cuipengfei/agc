# OpenCode v2 下的 OMO 替代方案与生态热度

> Sources: GitHub REST API 与 npm downloads API 实测（2026-12-13）；`code-yeongyu/oh-my-openagent` Issue #8485/#9389/#12028；`alvinunreal/oh-my-opencode-slim` 文档与 Issue #1002；`obra/superpowers`；`open-gsd/gsd-core`；`Tarquinen/opencode-dynamic-context-pruning`；`openchamber/openchamber`；`agnusdei1207/opencode-orchestrator`；`jcarlosrodicio/opencode-agent-orchestration-kit`；`ecmwf/ecmwf-multi-agents`；`fazulfi/omo-v2`；Reddit `r/opencode` 与 `r/opencodeCLI` 讨论
> Raw: [OpenCode v2 下的 OMO 替代方案与生态热度调查摘录](../../raw/opencode/2026-12-13-opencode-v2-omo-alternatives-survey.md)
> Updated: 2026-12-13

OMO（`code-yeongyu/oh-my-openagent`）转向基于 `senpi` 的独立版 OmO Native 后，官方在 Issue #8485、#9389 与 #12028 明确不合并完整 OpenCode 2 移植，OpenCode 2 侧只保留 load-only 提示（机制详见 [OMO 5.0：独立版与插件版](../ai-coding-agents/omo-native-vs-plugin.md)）。留在 OpenCode v2 的用户实际分流到四条路线。

## 热度总览（2026-12-13 实测）

下表 GitHub 指标采自 2026-12-13 实时接口，npm 周下载统计窗口为 2026-12-06 至 2026-12-12。跨宿主项目的星标与下载量覆盖多款 coding agent，不能等同于 OpenCode 单宿主装机规模。

| 项目 | GitHub Stars / Forks（最近推送） | npm 近 7 日下载 | 路线与 OpenCode v2 状态 |
| --- | --- | --- | --- |
| `code-yeongyu/oh-my-openagent`（基线） | 71,503 / 5,868（2026-12-13） | `oh-my-openagent` 35,972；`omo-ai` 10,172 | OpenCode 2 仅 load-only 提示迁往 OmO Native |
| `alvinunreal/oh-my-opencode-slim` | 10,526 / 635（2026-12-13） | 10,574 | 路线一：OpenCode v2 专属多模型编排套件（v3.0.9，要求 `>=2.4.3`） |
| `obra/superpowers` | 337,066 / 30,092（2026-12-12） | 无独立 npm 计数 | 路线二：跨宿主技能与流程框架，含 OpenCode 2 插件（v6.4.2） |
| `open-gsd/gsd-core` | 12,235 / 889（2026-12-13）；原归档仓 64,043 / 5,449 | 23,545 | 路线二：跨宿主规格驱动与阶段循环框架，安装器支持 OpenCode |
| `Tarquinen/opencode-dynamic-context-pruning` | 4,588 / 293（2026-12-03） | 24,355 | 路线三：OpenCode v2 单项上下文裁剪插件（新特性优先进 `sleev`） |
| `openchamber/openchamber` | 13,712 / 1,623（2026-12-13） | 未单独查 npm | 路线三：基于 OpenCode 的 Web/桌面代理工作台 |
| `agnusdei1207/opencode-orchestrator` | 292 / 27（2026-10-29） | 961 | 路线四：OpenCode 2 专属轻量 4 角色编排插件 |
| `jcarlosrodicio/opencode-agent-orchestration-kit` | 173 / 12（2026-12-07） | 未单独查 npm | 路线四：有界工程团队套件（OAK），OpenCode 2 为 experimental |
| `ecmwf/ecmwf-multi-agents` | 3 / 2（2026-11-22） | 89 | 路线四：ECMWF OpenCode 2 多 agent 套件（Emerging） |
| `fazulfi/omo-v2` | 8 / 4（2026-10-01） | 无 npm 包 | 路线四：基于 OMO v5.1.4 的社区 v2 完整移植 |

## 路线一：直接替代 OMO 的多模型套件（`oh-my-opencode-slim`）

`https://github.com/alvinunreal/oh-my-opencode-slim` 原为 OMO 精简分支，在 2026-09-15 关闭的 Issue #1002（PR #979、#1100、#1109）完成 v2 适配，至 v3.0.9 已移除 OpenCode 1 运行时，要求 OpenCode `>=2.4.3`。

- **机制变化**：v2 下默认 `backgroundJobs.mode: "native"`，子任务生命周期交给 OpenCode 原生 Job，不再自维护任务板。
- **保留能力**：多模型角色分工（Orchestrator、Explorer 等）、`/deepwork` 分阶段开发与 Oracle 审查、`/interview` 需求访谈、Agent Marketplace、ACP（委派 Claude Code）及 tmux / Zellij / Herdr / WezTerm / kitty / Orca / cmux-tui 分屏。
- **使用限制**：v2 下终端分屏依赖共享后台服务或显式 `--server`，`--standalone` 模式不能挂分屏。
- **生态位置（推断）**：在 OpenCode 专属编排插件中星标（10,526）与 npm 周下载（10,574）最高，且在 OMO Issue #9389 与 `r/opencodeCLI` 讨论中被高频点名，是留在 OpenCode v2 内最主流的 OMO 直接替代品。

## 路线二：跨宿主工程工作流框架（Superpowers 与 GSD Core）

不想绑定专有多模型路由器的用户，常把 OpenCode v2 当执行底座，叠加跨宿主的工程纪律框架：

- **`obra/superpowers`**（`https://github.com/obra/superpowers`）：通过技能集约束 brainstorming 澄清设计、写计划、子 agent 执行与双阶段审查（规格一致性 + 代码质量）、TDD 与系统化排障，带 OpenCode 2 插件（`.opencode/plugins/superpowers.js`）。优点是流程约束强，代价是子 agent 审查循环可能推高 token 消耗且不提供多模型路由。
- **`open-gsd/gsd-core`**（`https://github.com/open-gsd/gsd-core`，2026-06-26 从原归档仓 `https://github.com/gsd-build/get-shit-done` 迁移）：通过 `npx @opengsd/gsd-core@latest` 安装并原生支持 OpenCode，以 Discuss → Plan → Execute（并行波次、独立 200k 上下文子 agent、逐任务原子提交）→ Verify → Ship 五步循环搭配 `STATE.md` / `CONTEXT.md` 对抗长任务上下文腐化。早期的 OpenCode 独立移植 `https://github.com/rokicool/gsd-opencode`（827 stars）自 2026-05-16 起已停更。

## 路线三：原生 OpenCode v2 + 单项轻量插件

OpenCode v2 自身异步子 agent 稳定性与插件 API 提升后，一批反感重型提示词套件的用户转回原生 OpenCode v2（部分搭配 `https://github.com/openchamber/openchamber` 工作台），只按需装单项小插件：

- 上下文裁剪：`@tarquinen/opencode-dcp`（`https://github.com/Tarquinen/opencode-dynamic-context-pruning`）通过 `opencode plugin add @tarquinen/opencode-dcp@latest` 安装，周下载量（24,355）高于 `oh-my-opencode-slim`（10,574），侧面印证轻量化路线用户体量可观；需留意作者已将新特性重心转向跨宿主代理 `sleev`（机制对比见 [OMP 实验性上下文管理与 OpenCode DCP 对比](../omp-config/experimental-context-vs-dcp.md)）。
- 配套工具：社区常见组合包括 `@slkiser/opencode-quota@next`（v5 配额查询）、`opencode-snip`（shell 输出过滤）与 `opencode-tokenscope`。

## 路线四：新兴 v2 编排插件与社区移植

- **`agnusdei1207/opencode-orchestrator`**（`https://github.com/agnusdei1207/opencode-orchestrator`，292 stars / 周下载 961）：仅支持 OpenCode 2 与 Node.js >=24，提供 Commander / Planner / Worker / Reviewer 四角色，调用原生 subagent 工具并在 `.opencode/` 持久化状态，刻意不改写系统提示词与对话前缀以保住 prompt cache。
- **`jcarlosrodicio/opencode-agent-orchestration-kit`（OAK）**（`https://github.com/jcarlosrodicio/opencode-agent-orchestration-kit`，173 stars）：面向有界研发流程，强调独立审查者 APPROVE 签署门控，OpenCode 2 支持尚处 experimental。
- **`ecmwf/ecmwf-multi-agents`**（`https://github.com/ecmwf/ecmwf-multi-agents`，3 stars / 周下载 89）：ECMWF 开源的 OpenCode 2 多 agent 套件，单一 `lead` 协调助手并严格隔离 git 与目录写入，体量极小。
- **社区 OMO v2 移植分支**：如 `https://github.com/fazulfi/omo-v2`（8 stars，基于 OMO v5.1.4，自 2026-10-01 未再更新），单人维护风险高，实际采用极少。

## 不换插件的三条旁路

原 OMO 用户中，未在 OpenCode v2 内寻找替代插件的群体主要走三条旁路：跟着迁去基于 `senpi` 的 **OmO Native**（`omo-ai`）；将 OpenCode 锁在 **1.x** 并关闭自动更新以继续运行旧版 OMO 插件；或直接更换其他 coding agent 宿主（如 Pi / OMP、Claude Code）。

## 证据边界

- GitHub 星标、分支数、归档状态与最近推送日期为 2026-12-13 GitHub REST API 实时值；npm 周下载量为 2026-12-06 至 2026-12-12 窗口的 npm API 实时值。
- 缺少 OpenCode 官方插件安装遥测，「最主流直接替代品」与路线体量对比基于公开指标与社区讨论综合推断。
- `oh-my-openagent` 的 npm 周下载（35,972）混含 OpenCode 1.x 旧装机与自动拉取；`obra/superpowers` 与 `open-gsd/gsd-core` 为跨多宿主汇总值。

## See Also

- [OMO 5.0：独立版（omo-ai）与插件版（oh-my-openagent）](../ai-coding-agents/omo-native-vs-plugin.md)
- [OpenCode V2 迁移：发布、破坏变更与本机兼容性](opencode-v2-migration.md)
- [OMP 实验性上下文管理与 OpenCode DCP 对比](../omp-config/experimental-context-vs-dcp.md)
