# Antigravity CLI 模型标识与推理强度

> Sources: Google Antigravity Docs（Choose a model、/effort、Headless mode），2026-12-03; 本机 `agy models` 输出，2026-12-03；Antigravity 后端 responseModel 与路由后缀调查，2026-12-15; 本机 agy 1.6.1 models 输出（2026-12-19）
> Raw: [Antigravity CLI 模型标识、推理强度与 Argon 移除](../../raw/ai-coding-agents/2026-12-03-agy-model-variants-and-argon-removal.md); [Antigravity 后端 response_model 与路由后缀调查](../../raw/ai-coding-agents/2026-12-15-antigravity-response-model-and-routing-suffixes.md); [Gemini Helium 在本机 OMP 与关联渠道的可用性核查（2026-12-19）](../../raw/ai-coding-agents/2026-12-19-gemini-helium-omp-and-local-channels.md)
> Updated: 2026-12-19

## Overview

`agy models` 列出的每个基础模型会按思考强度展开成多个变体，名称后缀 `low`、`medium`、`high`、`xhigh` 表示同一个模型的不同推理预算。`/effort` 切换的就是这些变体；`--effort` 只影响当前一次调用。Orchestrator 使用固定推理预算，独立的强度参数对它不生效。

## 本机模型清单

2026-12-03 在本机运行 `agy models`，共 20 行，覆盖五个基础模型：

| 基础模型 | 可选强度 | 本机条目数 |
|---|---|---:|
| Gemini 4 Neon | low、medium、high、xhigh | 4 |
| Gemini 4 Carbon | low、medium、high | 3 |
| Gemini 4 Hydrogen | low、medium、high、xhigh | 4 |
| Claude Opus 5.5 | low、medium、high | 3 |
| Claude Sonnet 5.5 | low、medium、high | 3 |

另有三个 Orchestrator 条目：`gemini-pro-orchestrator-neon`、`gemini-pro-orchestrator`、`gemini-pro-orchestrator-argon`。

2026-12-19 在本机升级后运行 `agy --version`（`1.6.1`）与 `agy models`，清单共 22 行：在保留 Gemini 4 Neon / Carbon / Hydrogen 与 Claude Opus 5.5 / Sonnet 5.5 全部档位的基础上，新增 `gemini-helium` 四档（`low`、`medium`、`high`、`xhigh`）；Orchestrator 条目余 `gemini-pro-orchestrator-neon` 与 `gemini-pro-orchestrator` 两项（原 `gemini-pro-orchestrator-argon` 不再列出）。

## 后缀就是强度变体

官方 `/effort` 页说明，选择新的强度时 CLI 会切换到该模型的变体，并把选择保存为后续会话的默认值。`Choose a model` 页把 Neon 与 Hydrogen 的第四档写作 `Extra`，对应 CLI 的 `xhigh`，示例即 `--model gemini-4-neon-xhigh` 或 `--effort xhigh`。

因此在派发时既能写 `--model gemini-4-hydrogen-high`，也能写 `--model gemini-4-hydrogen --effort high`。前一种固定到具体变体，后一种由 `agy` 解析。

## 客户端强度后缀与服务端 responseModel 后缀

`agy models` 中的 `-low`、`-medium`、`-high`、`-xhigh` 是可由用户通过 `--model` 或 `--effort` 选择的思考强度变体。服务端返回的模型名还可能带另一类后缀，例如 2026-12-15 本机数据库中出现的 `gemini-4-neon-b`，以及社区记录的 `-n`、`-r`、`-h`、`-control`、`-trial` 等。这类后缀不在 `agy models` 或官方文档里，属于 Antigravity 后端的内部路由/变体标签，与可选的强度变体不是同一层；详见 [Antigravity 后端 responseModel 与路由后缀](../ai-coding-agents/antigravity-response-model-suffixes.md)。

## `/effort` 与 `--effort` 的差别

不带参数的 `/effort` 打开时间轴选择器，`Enter` 确认后写入默认设置。带参数的 `/effort low` 直接切换并保存。`--effort` 只作用于当前调用，不改变已保存的默认值。

支持的档位是 `low`、`medium`、`high`、`xhigh`、`max`，实际可选集合取决于当前模型；模型不支持该档位时，CLI 会列出可用档位。

## Orchestrator 的固定预算

官方 `Choose a model` 页写明 Orchestrator 使用固定推理预算，`--effort` 与 `/effort` 对它不适用；在 Orchestrator 上运行 `/effort` 会返回类似 `Effort isn't adjustable for Orchestrator (Carbon).` 的提示。规划与执行模型及其强度在 `/model` 的 Orchestrator 选项里配置，细节见 [Antigravity Orchestrator 机制](../ai-coding-agents/antigravity-orchestrator-mechanism.md)。

`gemini-pro-orchestrator-argon` 仍出现在本机列表中，实际调用哪个规划模型、账号是否可用，本次未实测。

## Argon 的可见性

官方 `Choose a model` 页标注 Gemini 4 Argon、Gemini 3.8 Flash、GPT-OSS-120b 与 Claude 4.6 于 2026-11-30 移除。本机 2026-12-03 的 `agy models` 没有 `gemini-4-argon-*`，但保留 `gemini-pro-orchestrator-argon`。官方 Enterprise 页的模型表仍把 `gemini-4-argon` 标为可用。

这组证据支持“个人套餐侧移除、企业侧保留”的划分。账号套餐与地区会影响实际列表，其他账号可能看到不同结果。

## See Also

- [Antigravity Orchestrator 机制](../ai-coding-agents/antigravity-orchestrator-mechanism.md) — 规划与执行的分工、固定预算与控制权交接
- [Antigravity CLI 配置文件地图与调优项](config-file-map.md) — `/model`、`settings.json` 与 MCP 配置位置
- [在任意 coding agent 里调用完整 agy：三种通用委派方案](../ai-coding-agents/agy-harness-delegation-tools.md) — 派发时如何传 `--model` 与 `--effort`
- [Antigravity 后端 responseModel 与路由后缀](../ai-coding-agents/antigravity-response-model-suffixes.md) — 服务端 responseModel 路由后缀、历史别名与 tokscale 计价
