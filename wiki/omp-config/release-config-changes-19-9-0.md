# OMP 19.8.16 → 19.9.0 配置与交互面变化及 Yield to Ask 门控机制

> Sources: `.agents/skills/omp-configs/` 在 `/tmp` 探测目录对 OMP `19.8.16` 与 `19.9.0` 的快照对比（用户配置目录 `/home/cpf/.omp/agent`）、本机 `@oh-my-pi/pi-coding-agent@19.9.0` 源码直读与 `omp-configs` 同步验收输出, 2026-12-30
> Raw: [OMP 19.8.16 → 19.9.0 配置增量与 Yield to Ask / Media 机制源码摘录](../../raw/omp-config/2026-12-30-omp-19-9-0-config-delta-and-yield-to-ask-audit.md)
> Updated: 2026-12-30

## Overview

在 `/tmp` 探测目录下将 `.agents/skills/omp-configs` 从 `19.8.16` 基线推进至 `19.9.0` 后，设置总键数由 `729` 增至 `731`（`+4` 新增、`-2` 移除、`3` 项指纹变化，`effectiveDefault` 由 `598` 增至 `601`，`customized` 由 `131` 降至 `130`，`credentials` 由 `9` 增至 `10`，`configOnly` 维持 `218`）；`@` 引用从 `9` 条增至 `10` 条（新增 `prelude:media`），其余五类交互面（`slashCommands` 97、`keybindings` 103、`magicKeywords` 5、`internalUrls` 19、`cliCommands` 58）均无增减。

## 新增 4 项

| 设置 ID | 类型与默认 | 本机状态 | 消费方源码路径 | 行为要点 |
| --- | --- | --- | --- | --- |
| `media.enabled` | boolean，默认 `true` | `unset`（`effective: true`） | `tools/settings.ts:954-964`、`sdk.ts:3351-3357,6601-6610`、`eval/mentionable-preludes.ts:42-58,76-85` | 控制 `eval` 里整个 `media` prelude（图片/语音/音频/视频/3D/托管任务），接替被移除的 `generate_image.enabled`/`speechgen.enabled`；该 prelude 内没有单独的语音文件生成开关，无法只保留图片而关闭语音文件生成 |
| `features.yieldToAsk` | enum（`auto`/`on`/`off`），默认 `auto` | `unset`（`effective: "auto"`） | `session/settings.ts:1294-1310`、`judgment/index.ts:494-502,465-468`、`session/agent-session.ts:3256-3266,7079-7094`、`session/turn-recovery.ts:1846-1870`、`session/yield-to-ask.ts:38-56,222-268,459-560` | 交互式主会话纯文字停止时，先用 `judge` 角色打分（`auto` 要求首位候选为原生判断 API），命中后用 `@smol` 角色抽成 `ask` 表单；单指令最多连续触发 3 次 |
| `dev.perfPush.endpoint` | string，默认未设置 | `unset` | `perf/settings.ts:23-35`、`perf/digest.ts:29-30,56-64,70-95`、`perf/sampler.ts:170-173,190`、`daemon/modules/perf.ts:72-73` | 接收 CPU 热点摘要的完整 URL；需同时配置 token 与开启 `dev.perfSampling` 才会发送 |
| `dev.perfPush.token` | string（凭据），默认未设置 | `unset`（生效值为空） | 同上 | 发送摘要请求时使用的令牌 |

4 个新增设置均可在 TUI 中编辑。

## 移除 2 项

| 设置 ID | 升级前本机状态 | 去向 |
| --- | --- | --- |
| `generate_image.enabled` | `status: customized`，`effective: true`（`modelRoles.image` 为 `aistudio-local/gemini-nano-banana-3`） | 并入 `media.enabled`（默认 `true`） |
| `speechgen.enabled` | `status: default-explicit`，`effective: false` | 并入 `media.enabled`（默认 `true`）；原先「关闭语音生成」的偏好在新开关下不可单独表达 |

## 指纹变化 3 项

| 设置 ID | 变化内容 | 默认值/生效值是否变化 |
| --- | --- | --- |
| `paste.autoFileThreshold` | 描述由「自动跳过菜单直接落盘」改为「菜单启用且纯文本超过阈值时，预选『附为本地文件』，需确认后落盘」；`0` 保持菜单顺序 | 否，`default`/`effective` 均保持 `2000` |
| `paste.largeMenuThreshold` | 描述删去「超过 `autoFileThreshold` 行跳过菜单直接存 `local://`」的衔接句；`0` 关闭菜单 | 否，`default`/`effective` 均保持 `100` |
| `tts.localSpeed` | 描述中的消费方提示由 `tts tool, omp say` 改为 `media.speech.speak, omp say` | 否，`default`/`effective` 均保持 `1`，限幅仍为 0.8–1.3 |

快照对比中，所有保留设置的默认值均未变化。

## `features.yieldToAsk`：`auto` 与 `on` 的差异

两者只在入口门控 `judgeGateOpen`（`judgment/index.ts:494-502`）的一个条件上分叉：

```ts
export function judgeGateOpen(mode, settings, registry, sessionModel) {
	if (mode !== "auto") return mode === "on";
	return registry !== undefined && hasNativeJudge(settings, registry, sessionModel);
}
```

- `auto`：取允许使用且没有生效拒绝记录的首个 `judge` 候选。该候选采用原生判断 API 才继续。
- `on`：跳过「首个候选必须原生」这项检查。仍需满足交互式主会话、`ask` 可用、当前助手回复以 `stop` 结束且无工具调用、无待处理输入等条件。
- `off`：本轮跳过自动表单。

两个开启档共用判断候选链。若首个原生候选前有普通模型，`on` 可以先尝试普通模型，`auto` 会跳过；原生候选之后的非原生项会被过滤。若剩下的原生候选都处于拒绝冷却且没有前置普通候选，`auto` 在入口跳过，`on` 仍进入分类流程，但没有可调用的候选，结果同样不弹表单。

`judge` 先根据本轮请求和助手回复判断是否在等用户确认或选择。确认分数至少 0.85，并通过收尾和手动前置步骤等筛选后，OMP 才让 `@smol` 抽取结构化选项，由 OMP 校验并显示表单。两段调用的最长预算分别为 4 秒和 10 秒；提交答案后按用户输入续跑，同一条用户指令最多连续弹 3 次。

## 本机配置与预期触发条件

本机以 `/tmp` 为探测目录的快照中，`features.yieldToAsk` 未显式设置，配置层取 `auto`；`ask.enabled` 为 `true`，`models.noJudge` 和 `models.offline` 均为 `false`。用户配置的 `judge` 首选为 `copilot-api/microsoft-decision-1-1`，同步的脱敏模型定义声明其 API 为 `typesafe`。配置的回退顺序为 `copilot-api/gpt-6-luna-decisions`、`google/gemini-decision-1`、`typesafe-zen/jev-1.13-free`、`@tiny`、`@smol`、`@default`。表单抽取首选 `copilot-api/gpt-6.1-terra:low`。

按这套配置，若运行时解析出的首个允许且未被拒绝的候选仍是原生判断模型，`auto` 与 `on` 在此轮有同样的入口效果。模型协议取自仓库脱敏副本，角色与回退取自本机配置。没有确认实时候选健康状态，也未观察到此功能实际弹出。

## See Also

- [OMP 19.8.14 → 19.8.15 配置与交互面变化及 /extended-context 源码机制](release-config-changes-19-8-15.md)
- [OMP @smol 角色：直接使用、后级回退与本机模型](smol-role-consumers.md)
- [OMP judge 角色链解析](../omp/judge-role-chain-and-jev-latest-400.md)
- [OMP 19.9.0 版本综述：媒体生成并入 Eval、Yield to Ask 自动追问与压缩/粘贴行为调整](../omp/release-19-9-0.md)
