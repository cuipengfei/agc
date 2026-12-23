# OMP 19.8.11 配置与交互面变化（相对 19.8.9）及本机核对

> Sources: `.agents/skills/omp-configs/` 在 `/tmp` 探测目录对 OMP `19.8.9` 与 `19.8.11` 的快照对比（用户配置目录 `/home/cpf/.omp/agent`）、本机 `@oh-my-pi/pi-coding-agent` `19.8.11` 源码 `task/settings.ts` 与 `task/executor.ts` 直读、本仓配置核对与端口实测, 2026-12-23
> Raw: [OMP `19.8.9 → 19.8.11` 配置增量与 `capEffortAtParent` 源码摘录](../../raw/omp-config/2026-12-23-omp-19-8-11-config-delta-and-local-audit.md)
> Updated: 2026-12-23

## Overview

OMP 从 `19.8.9` 升至 `19.8.11` 后，`total` 设置键保持 `721` 项不变（`added` 与 `removed` 均为空），仅 `btw.inject` 和 `providers.fireworksTier` 两项的 `fingerprint` 变化；六类交互面计数全部不变（`slashCommands` `95`、`keybindings` `103`、`mentions` `9`、`magicKeywords` `5`、`internalUrls` `19`、`cliCommands` `58`）。本机状态计数变化全部来自 `btw.inject` 默认值翻转后与原配置值重合：`effectiveDefault` 从 `588` 变为 `589`、`customized` 从 `133` 变为 `132`（`credentials` 仍为 `9`、`configOnly` 仍为 `212`），不是用户删减了配置。

## 两项指纹变更设置

| 设置 ID | 变化项 | 新默认值 | 本机状态变化（探测环境） |
| --- | --- | --- | --- |
| `btw.inject` | 默认值 `false` 翻为 `true`，行为与描述更新 | `true` | `customized` 变为 `default-explicit`（本机原配 `true`） |
| `providers.fireworksTier` | 仅描述与适用范围扩展，默认值不变 | `"standard"` | 保持 `default-explicit`（可选 `standard` / `priority`） |

- **`btw.inject`**：新描述为 `When /btw gets an actionable request, correction, or preference for the main session, offer a drafted steer in <inject> tags to send with a click or Alt+I (app.btw.inject)`。`fingerprint` 由 `ca129c670e934287` 变为 `bc9204e17b91a8b6`。
- **`providers.fireworksTier`**：新描述明确覆盖 `Fireworks and Fireworks Nexus requests`，并列出忽略该设置的模型类型（`Fast (-fast)`、`Ultrafast`、`Flex` 以及无 Priority lane 的 router 模型）。`fingerprint` 由 `8c28e5ccc080006c` 变为 `88c78e482d040a43`。

## 翻译与源码证据工具的判读边界

本次核对暴露出 `omp-configs` 两个容易误读的状态口径：

- **`staleTranslations` 只查孤儿键，不查文案过期**：`report-gaps` 对 `19.8.9 → 19.8.11` 输出 `staleTranslations: 0`、缺译 `0`，但直接打开 `translations.json` 比对可见 `btw.inject` 和 `providers.fireworksTier` 的旧中文 `desc` 仍停留在旧版英文语义（前者没写默认主动提供改写建议，后者漏了 Fireworks Nexus 和 Ultrafast / Flex / router 例外）。要判断是否需更新中文译文，必须比对英文 `description` 本身，不能只看 `staleTranslations`。
- **`staleEvidence` 按版本号标记**：`behavior-evidence.json` 中有 `80` 项既有设置的记录版本低于 `19.8.11`，被整体标为待复核；本次只核对了新增/变更相关项，未对这 `80` 项做全量重扫。

## `task.capEffortAtParent` 精确上限语义补充

在 [OMP 19.8.9 配置与交互面变化](release-config-changes-19-8-9.md) 的基础上，按 `19.8.11` 的 `task/settings.ts:728-739` 与 `task/executor.ts:5889-5899` 源码补齐四条精确边界（该设置默认 `true`）：

1. **只封顶、不拉齐**：它用父会话 thinking 等级限制子 agent 自身的等级、`effort` hint 以及后续（含 revive 后）的等级调整；子 agent 原本配得更低时保持自己的较低档，不会被拉高到父级水平。关闭它（设为 `false`）才会让每个子 agent 完全按自己配置的档位运行。
2. **父级 `off` 联动关闭、父级 `inherit` 不限**：`parentThinking` 为 `Off` 时子 agent 派生即为关闭思考；`executor.ts` 在计算 `parentEffort` 时把 `Off` 和 `Inherit` 一并映射为 `undefined`（`Off` 在子 agent 侧触发关闭逻辑，`Inherit` 不设置父级 effort 上限）。
3. **用户显式 `^model:level` 标签豁免**：官方描述原文为 `A user's ^model:level tag is never capped.`。
4. **模型自身最低档优先于父级上限**：若目标模型支持的最低思考档（floor）高于父级上限，代码注释明确写明它 `runs at its floor instead of failing the spawn`（按模型最低档运行，而不是像 `task.maxEffortByModel` 等显式调用方上限那样让 spawn 直接失败）。

对本机而言，`omp/agent/config.yml:234` 写着 `defaultThinkingLevel: high`；如果用户临时把主会话调低或关掉 thinking，在未配置 `task.capEffortAtParent: false` 时子 agent 的上限会随之收紧（关闭 thinking 时也会连带关闭）。

## 本机配置核对快照（2026-12-22 深夜至 12-23 00:00 时点）

注：本节是时点观测快照（尤其端口模型清单与监听端口），随本机服务重启或刷新而变化，不代表固定配置事实。

- **本机 `copilot-api` 通道没有 Claude 5.6 与 GPT-Ada**：实测 `localhost:4140` 与后端实例 `4142`–`4146` 的 `/v1/models` 各返回 `18` 个模型，其中 Claude 模型数量为 `0`，也未包含 GPT-Ada。当时 `/status` 显示 `company`（端口 `4142`，`healthy: true`）在运行。
- **OMP 主配置无需为此硬塞 `models.yml`**：`omp/agent/config.yml` 的 `disabledProviders` 已禁用 `claude-plugins`、`opencode`、`claude`，主力角色绑定在 `opencode-go` 上，`enabledModels` 放行 `opencode-zen/*` 与 `opencode-go/*` 等；`retry.fallbackChains` 检查无环形引用（`19.8.9` 新增的环形链报错不会触发）。
- **三处时点漂移（只读记录，未改动配置）**：
  1. Codex `config.toml` 的 `cop` provider 与 Prime `models.json` 的 `c8787` 指向 `http://localhost:8787/v1`，但当时 `ss -tln` 未显示 `8787` 在监听（在监听的端口为 `4140`、`4142`–`4146`、`2048`、`8083`），直接请求 `8787` 超时。
  2. `opencode/opencode.jsonc:199` 锁定 `"oh-my-openagent@5.1.108"`（早于当时上游 `v5.1.183` 以上版本）；`./pull.sh` 输出 `updated=0, missing=2`，缺失项是本机 `/home/cpf/.config/opencode/plugins/` 下的 `rtk.ts` 和 `win-ntf-notify.ts`。
  3. `omp/agent/extensions/opencode-request-adapter.ts:33` 中的 UA 为 `const USER_AGENT = "opencode/2.0.29"`（低于当时 OpenCode 上游版本，网关未因 UA 拒绝时不影响使用）。

## See Also

- [OMP 19.8.9 配置与交互面变化](release-config-changes-19-8-9.md)
- [OMP 19.8.10–19.8.11 版本综述](../omp/release-19-8-10-to-19-8-11.md)
- [OMP 配置键全量清单、指纹与凭据遮蔽边界](config-key-census.md)
