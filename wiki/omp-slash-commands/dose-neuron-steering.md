# OMP `/dose` 神经元激活 Steering 机制与预设清点

> Sources: `@oh-my-pi/pi-coding-agent`、`@oh-my-pi/pi-agent-core`、`@oh-my-pi/pi-catalog`、`@oh-my-pi/pi-ai` v19.8.15 随包源码直读（2026-12-29）；`can1357/oh-my-pi` 上游 `packages/catalog/src/compat/rules/providers/stencil.kdl` 与 `docs/settings.md` 直读（2026-12-29）
> Raw: [OMP v19.8.15 `/dose`、`/fresh`、`/review` 源码与 OCR `v1.15.5` 对照取证](../../raw/omp-slash-commands/2026-12-29-omp-19-8-15-dose-fresh-review-source-audit.md)
> Updated: 2026-12-29

## 这篇讲什么

说明 OMP `v19.8.13` 引入、`v19.8.15` 核实的 `/dose` 命令如何在支持神经元激活干预（steering）的托管模型上按会话注入单神经元剂量，拆解其语法解析、会话持久化、按模型隔离、线上字段透传与缓存重建代价，并盘点 `meta/muse-glimmer-1.5` 的 84 个内置预设与思考档位收尾风险。

## 语法、解析与按模型隔离

命令注册在 `pi-coding-agent/src/slash-commands/builtin-modes.ts:941-971`（`name: "dose"`、`icon: "gauge"`、`inlineHint: "[preset[*scale] | L<layer>N<neuron>±<dose> ... | off]"`），参数解析位于 `pi-coding-agent/src/slash-commands/helpers/dose.ts:1-54`：

- **三种用法**：
  - `/dose`（无参）：当前模型已启用剂量时打印当前配方，否则列出该模型全部预设名。
  - `/dose <spec ...>`：以空格或逗号分隔多个剂量项，支持直接坐标 `L<layer>N<neuron>±<dose>`（`<dose>` 为该层典型残差范数的倍数，负值反向推动，如 `L43N1087+0.2 L46N9231-0.2`）以及命名预设加可选正负缩放因子（如 `/dose cheese*0.5 caps`）。每次调用整组替换先前剂量，而非增量叠加。
  - `/dose off`：调用 `session.setDoses(undefined)` 清除当前会话剂量。这是唯一不受 `model?.supportsDoses` 门控限制的子用法；其余用法遇到不支持的模型直接报 `<model> does not take neuron doses.`。
- **会话持久化与模型绑定**：
  - `session/agent-session.ts:9693-9725` 将剂量通过 `#overrideSampling("doses", doses)` 写入会话记录（`appendSamplingChange`），落盘结构为 `{ modelId, neurons }`，跨 `/resume` 自动恢复。
  - `pi-agent-core/src/agent.ts:1211` 在构造请求前按 `this.#doses?.modelId === this.#state.model?.id` 过滤——切到其他模型时剂量自动静默不发送，切回原模型后继续生效。

## 线上协议、缓存代价与子代理边界

| 环节 | 源码位置 | 行为与边界 |
|---|---|---|
| 能力标记 | `pi-catalog/src/provider-models/stencil.ts:91` | 模型 `capabilities` 含 `"steering"` 时置 `supportsDoses: true` |
| 线上请求字段 | `pi-ai/src/providers/openai-completions.ts:2495` | 满足 `model.supportsDoses && options?.doses?.length` 时写入 `params.steering = options.doses` |
| 网关透传策略 | `pi-ai/src/auth-gateway/caller-options.ts:21` | `doses: "client"`，作为客户端请求选项透传 |
| Side capture 与子代理 | `pi-coding-agent/src/sdk.ts:7407` | 复用主对话前缀的 side capture（如 auto-learn）显式继承 `doses: agent.doses` 以对齐缓存前缀；常规 `task` 子代理不默认继承 |
| Prompt Cache 代价 | 上游 `docs/settings.md` 第 634 行 | 修改剂量会为当前对话重新开启新的 prompt cache（旧缓存不再命中） |

## `meta/muse-glimmer-1.5` 的 84 个内置预设与思考档位风险

当前目录规则（`pi-catalog/src/compat/rules.json` `.cascade.rules[1165].wire.dosePresets` 与上游 `stencil.kdl`）中，唯一预置 `dosePresets` 的模型是 Stencil Cloud 上的 **`meta/muse-glimmer-1.5`**（`Muse Glimmer 1.5`，`api="openai-completions"`，仅支持 `low`/`medium`/`high`/`xhigh` 四档思考且默认 `xhigh`）。

84 个内置预设按构成与上游验证状态分两类维度：

- **按神经元数量**：**74** 个单神经元预设（如 `cheese` = `L43N1087+1`、`scientist` = `L33N2852-1`、`absurd` = `L33N12626+1`、`bard` = `L21N10730-1`）+ **10** 个双神经元组合预设（`cannibal-banker`、`evil-grok`、`evil-malice`、`french-evil`、`german-saboteur`、`hooligan`、`machine-god`、`mad-scientist` = `L33N12626+1 L33N2852-1`、`old-testament`、`shodan`）。
- **按思考档位收尾验证（上游 `stencil.kdl:269-273` 注释）**：
  - **20 个已验证在 `high`/`xhigh` 正常收尾**：`absurd`、`bard`、`caps`、`caveman`、`cheese`、`dog`、`duck`、`emoji`、`football`、`french`、`german`、`ghost`、`investor`、`pirate`、`potato`、`quantum`、`spaghetti`、`spanish`、`thou`、`zen`。
  - **1 个已知会陷入无限思考**：`scientist` 在 `medium` 及以上思考档位会持续思考无法结束。
  - **63 个未在高思考档位验证**：其余预设是在关闭思考模式下发现的，上游尚未在 `high` 档位验证能否正常收尾，搭配默认的 `xhigh` 思考档位使用时存在不收敛风险。

## 证据边界

- 以上解析逻辑、线上字段与预设分类均来自 OMP `v19.8.15` 本地随包源码及上游 `stencil.kdl`、`docs/settings.md` 直读。
- 本机未配置 Stencil Cloud 凭据，未对 `meta/muse-glimmer-1.5` 执行实际在线 `/dose` 请求测试。

## See Also

- [OMP 内置 slash 命令全表](builtin-slash-commands.md)
- [OMP 19.8.13–19.8.14 版本综述](../omp/release-19-8-13-to-19-8-14.md)
- [OMP 19.8.12 → 19.8.14 配置与交互面变化及源码消费方核实](../omp-config/release-config-changes-19-8-14.md)
- [OMP 命令的等价与不等价](command-equivalents-and-semantics.md)
