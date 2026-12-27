# Magic Edit：主模型描述、辅助模型修改

> Sources: 本机 `@oh-my-pi/pi-coding-agent` 19.1.1 源码与工具提示词, 2026-11-23; 本机配置读取与临时文件实测, 2026-11-23; can1357/oh-my-pi Magic Edit 三次实现提交与 Can Bölük Hashline 博客, 2026-11-20 至 2026-11-23; 本机 model_usage 十二轮轨迹, 2026-11-23; 本机 19.5.0 源码与 release notes, 2026-12-11; 本机 OMP 19.8.14 源码与 cfg:// 取证, 2026-12-27; 本会话 7 档候选模型 Magic Edit 两阶段对照与 :4142 网关冒烟实测, 2026-12-27
> Raw: [Magic Edit 源码与本机运行取证](../../raw/omp-tools/2026-11-23-magic-edit-source-and-runtime.md); [Magic Edit 实现演进与真实十二轮轨迹](../../raw/omp-tools/2026-11-23-magic-edit-evolution-and-twelve-turn-trace.md); [Hashline 公开基准](../../raw/omp-tools/2026-11-23-harness-problem-hashline-public-evidence.md); [OMP 19.4.11→19.5.0 配置增量与消费方源码核查摘录](../../raw/omp-config/2026-12-11-omp-19-5-0-config-delta-and-source-audit.md); [Vibe fast/good 解耦、sonic 覆盖边界与 good prewalk 继承（OMP 19.8.14）](../../raw/omp-modes/2026-12-27-vibe-fast-sonic-override-and-good-prewalk.md); [OMP Magic Edit 7 档候选模型两阶段基准对照与本地网关冒烟实测](../../raw/omp-tools/2026-12-27-magic-edit-7-variant-benchmark-and-gateway-smoke.md); [VS Code Copilot 隐藏上游 API 盘点、proxy/models、配额头与 FIM 实测记录](../../raw/copilot-gateway/2026-12-28-vscode-copilot-hidden-apis-proxy-models-fim-and-quota-probe.md)
> Updated: 2026-12-28

## Overview

Magic Edit 让主模型用按文件分组的修改描述调用 `edit`，由 apply model 在内存草稿上执行 `read`、`search`、`replace`，通过检查后提交。它把行号、精确文本匹配和补丁生成从主模型交给辅助模型。默认 apply model 来自 `@smol`，也可用 `edit.magic.model` 指定其他模型或角色。

它是 `edit` 工具内部的辅助模型循环，不经过通用 `task` 子代理。把它称为「轻量子代理」可以帮助理解分工，但成本优势需要单独测量。

`edit.magic.model` 的推理开关按**解析后的 `thinkingLevel`** 判定（`edit/magic.ts:346-355, 392-393`、`config/model-resolver.ts:1720-1756`、`thinking/levels.ts:116-120`）：经 `resolveModelRoleValue` 展开 `@smol` 等角色别名时，即使别名自身没有后缀，也会继承对应角色配置中的档位（如 `copilot-api/gpt-6.1-terra:low`）；只有解析结果无具体档位（例如直接填写不带 `:level` 的具体模型 ID，或目标角色自身未带档位 / 为 `off` / `inherit`）时，才会传入 `disableReasoning: true` 关闭推理。若只需单独替换 Vibe `fast` 模型而保持 Magic Edit 用 `@smol`，优先在 `task.agentModelOverrides` 覆写 `sonic`，无需改动 `modelRoles.smol` 或 `edit.magic.model`。

## 同一个修改，两种调用方式

假设文件包含：

```python
def greet(name: str) -> str:
    return f"Hello, {name}!"


def add(a: int, b: int) -> int:
    return a + b
```

目标是把问候语改为 `Hi`，并把 `add()` 改名为 `sum_two()`。

### hashline：主模型生成补丁

主模型先读取最新文件视图，取得行号和快照 tag，再提交精确替换。两种模式的 `edit` schema 都只有 `{ input: string }`：

```json
{
  "input": "[src/example.py#A1B2]\nPUT 2.=2:\n+    return f\"Hi, {name}!\"\nPUT 4.=4:\n+def sum_two(a: int, b: int) -> int:"
}
```

`#A1B2` 是这里的示例 tag。hashline 要求修改后重新读取，因为行号和 tag 会变化。

### magic：主模型描述意图

```json
{
  "input": "# src/example.py\n- `greet()` > change `\"Hello, {name}!\"` to `\"Hi, {name}!\"`.\n- rename `add()` to `sum_two()`."
}
```

主模型不提供快照 tag、替换行号或完整新代码。OMP 把文件视图和描述交给 apply model，由它在草稿中定位并修改。

## 后台循环做什么

apply model 收到一段很短的系统提示：完成这一文件的请求修改，全部完成后回复 `DONE`，无法完成则回复 `CANNOT: <reason>`。它只有三类内存文件操作：

- `read`：查看草稿的精确行；
- `search`：查找文字片段；
- `replace`：用唯一的 `old_string` 替换文本。

成功的替换会保留在草稿里。主模型最后收到写入后的 diff，或没有写入时的失败原因。

## 十二轮错误如何发生

`MAX_APPLY_TURNS = 12` 计的是 apply model 的回复次数。一次回复可以包含多个内部工具调用，这些调用在同一轮内顺序执行，所以十二轮不等于十二次工具调用。

以下情况会让 OMP 把反馈发给 apply model，继续消耗下一轮：

| 情况 | OMP 的处理 |
|---|---|
| 输出达到 token 上限 | 要求用更小的 `replace` 分段修改 |
| 工具调用格式无效 | 要求使用原生工具调用或规定的 JSON 代码块 |
| `replace` 找不到唯一匹配 | 要求检查草稿并修正失败替换 |
| 只读取或搜索，尚未修改 | 要求先应用请求的修改再回复 `DONE` |
| 回复 `DONE` 但草稿语法无效 | 返回语法错误，要求修复草稿 |
| 没有实际修改就回复 `DONE` | 拒绝完成并继续反馈 |

连续出现相同错误且中间没有成功替换时，`MAX_REPEATED_ERRORS = 2` 会提前终止。整个 apply 过程还有 120 秒时限。

十二轮耗尽时，实际错误文本有两种形式：

```text
The change to <path> did not finish; the file is unchanged. <最后一轮反馈>
```

```text
The change to <path> did not finish in 12 turns; the file is unchanged.
```

超时会返回：

```text
The edit timed out after 120s waiting on <model>; the file is unchanged.
```

### 一次真实十二轮轨迹

| 轮次 | reply 中的操作 |
|---|---|
| 1–2 | search/read 元数据 |
| 3–5 | 修改 Sources、Raw、Updated |
| 6–9 | 读取并修改工具表格、Outdated 块和关键边界 |
| 10–12 | 两次 read 后修改 See Also |

model_usage 保留了每轮 reply；第 12 轮仍为 `toolUse`，没有 `DONE`，文件因此未提交。完整 tool results 未保存，不能把每次 `replace` 都视为已观测成功。

### 第二次重试

第二次输入减少了 See Also 修改，并给出行号和完整四列表格，最终 reply 为 `DONE`。基于这两次输入，使用时可将长文件、多区域和复杂表格的修改拆分，并明确位置。

## 三次实现演进与 hashline 的边界

- 2026-11-20：[SEARCH/REPLACE 单轮实现](https://github.com/can1357/oh-my-pi/commit/009b48e82f00)。
- 2026-11-21：[行号 JSON 操作](https://github.com/can1357/oh-my-pi/commit/5ace9b70d29f)。
- 2026-11-23：[多轮内存草稿 replace 循环](https://github.com/can1357/oh-my-pi/commit/a479eee49a2d)。

第三版的作者公开基准中，DeepSeek V4.1 Flash、Inkling 2 Mini、Gemma 4 26B 均为 16/16，Mistral Nemo 12B 为 14/16，Gemma 3 12B 为 13/16，Llama 3.1 8B 为 2/16。这些是作者基准，不是本机模型对照。

Hashline 博客的 16 模型、180 tasks、3 runs，以及 Grok Code Fast 1 从 6.7% 到 68.3% 的结果，针对单模型直接编辑，不直接证明 Magic apply loop 的效果。作者没有公开声明 Magic 内部不用 hashline 的原因；认为多轮草稿操作可通过读取和修正逐步定位，因此不一定需要主模型提供 hashline，是架构推断，不是作者解释。

## 失败后主模型收到什么、做什么

单个文件只有在收到有效 `DONE`、没有失败替换且语法检查通过后才提交，因此十二轮失败时该文件保持原样。文件在编辑期间被其他程序修改，也会因快照不一致而拒绝提交。

多文件调用按 `# path` 独立处理。模型补全可以并行，实际写入串行；一个文件失败不会撤销其他文件的成功修改。只有全部文件都失败时，整个工具结果才标记为错误。

OMP 不会在十二轮循环外自动替主模型重试。主模型应检查返回的 diff 和失败原因，必要时重新读取目标文件，再对失败文件发送更精确的修改描述。

## 与通用 task 子代理的关系

相同点是主模型把一段工作交给另一个模型，由后者进行多轮工具操作后返回结果。

Magic Edit 的范围固定在单文件内存草稿，只有三种内部操作，没有通用 `task` 子代理的文件探索、bash 和独立会话结构。主模型也不需要为它编写完整子任务提示或管理工作区。

「减少主模型输出和中间上下文」可以由调用结构解释；「一定更便宜、一定更快」仍未经过本会话的对照测量。

> **Status: Outdated** (2026-12-27)
> 已于 2026-12-27 补齐 7 档 apply model 候选在真实 OMP `EditTool` 下的两阶段对照（共 240 次独立任务编辑）及 `4142` 网关单次冒烟，结果仍支持保留 `gpt-6.1-terra:low`；详情见下文「2026-12-27：七档候选模型两阶段对照实测」。

## 19.5.0 的默认变化与 Sub-agent 继承

19.5.0 把 `edit.mode` 的默认值从 `hashline` 换成 `sloppy`。sloppy 用 `@@:open path`、`@@:find`、`@@:rep` / `@@:repn` / `@@:before` / `@@:after` 定位，不依赖行号与快照哈希；`utils/edit-mode.ts` 在 `hashline` 下对 kimi、deepseek、mimo、minimax、stepfun、`codex-spark`、GLM flash 5.3.0、Qwen 3.8.0 自动退回 `replace`，说明这些模型难以稳定产出 hashline 锚点。

Sub-agent 跟随父会话的 `edit.mode`：`createSubagentSettings` 的覆写项只有压缩阈值、缓存保留、LSP 写穿、`read.summarize`、memory、隔离目录、advisor 与角色，不含编辑模式。因此带 `edit` 工具的 Sub-agent 也会走 `magic`，由 `smol` 角色写补丁；`edit.modelVariants` 命中模型时按模型覆盖，`edit.mode: "none"` 优先于模型变量。

## 本机实测

本机 `edit.mode` 与 `PI_EDIT_VARIANT` 均为 `magic`，`@smol` 当前值为 `c8787/gpt-6.1-terra:low`。此前的 `c8787/gpt-6-luna:high` 记录属于当时配置，未做 terra/luna 对照实验。重启后 `cfg://edit.mode` 显示 `magic`，来源为环境变量。

> **Status: Outdated** (2026-12-27)
>
> 本机当前 `modelRoles.smol` 为 `copilot-api/gpt-6.1-terra:low`，`edit.magic.model` 维持 `null`，`edit.mode` 仍由 `PI_EDIT_VARIANT` 生效为 `magic`；Vibe `fast` 已通过 `task.agentModelOverrides.sonic: copilot-api/gpt-6.2-sol:high` 单独拆出（改配置后未单独重跑 Magic Edit 临时文件测试）。

临时文件 `/tmp/magic-edit-test.py` 接受两条自然语言修改后，`greet()` 的问候语和 `add()` 的函数名都按请求改变。临时文件随后删除。这次实测只覆盖一个短文件的两项修改，没有测量长文件、多文件失败或十二轮耗尽的实际耗时。

### 2026-12-27：七档候选模型两阶段对照实测

最初的 10 次调用内存试验中，`mai-code-2:low` 一度以约半价显得有吸引力，`gpt-41-copilot` 的 `/responses` 工具调用则返回 HTTP 400。但长文件提示词直接点名 `shouldRetry`，使 OMP 能预先裁出目标上下文，因此该试验结论撤回。

随后使用 OMP 19.8.14 的真实 `EditTool` 交错运行两阶段基准：`edit.mode: "magic"`、`tools.textToolCalls: false`、`edit.autoRepair.enabled: false`、`enableLsp: false`。`cases.mjs` / `run.mjs` 写入真实文件，验证运行时行为及受保护区域；12 个发现任务各运行两次，另有 4 个 holdout 任务各运行两次。

**第一阶段**：5 档候选直连上游，共 144 次编辑、17.761464 AI Credits。为 `reconcile#1` 的断言沙箱放行 `node:util` 后：

| 候选 | 发现任务 | Holdout | 观察 |
|---|---|---|---|
| `gpt-6.1-terra:low` | 24/24，5.222 秒，0.28112 AI Credits | 8/8，5.053 秒，0.31596 AI Credits | 全部通过 |
| `mai-code-2:low` | 23/24，7.509 秒，0.26373 AI Credits | 8/8，8.030 秒，0.22807 AI Credits | 一次删掉受保护的 `serialize` |
| `gpt-5.4-nano:low` | 23/24 | 6/8 | `cleanup-order` 两次出现重复 `close()`；0 AI Credits |
| `mai-code-2-flash:low` | 21/24 | — | `no-legacy` 两次、`reconcile` 一次错误写入，首轮淘汰 |
| `gpt-5.4-nano:none` | 18/24 | — | 首轮淘汰 |

合并 16 个任务，Terra 在 14/16 个任务上快于 MAI，配对耗时差中位数为 3.41 秒、速度为 1.66 倍；MAI 节省 12.2% AI Credits，在 holdout 上节省 27.8%。

**第二阶段**：3 档候选同轮交错，共 96 次编辑、42.460717 AI Credits。

| 候选 | 通过 | 耗时中位数（范围） | 调用 | 每次调用 | 每次通过成本 | 观察 |
|---|---|---|---|---|---|---|
| `gpt-6.1-terra:low` | 32/32 | 4.43 秒（2.46–14.15 秒） | 110 | 1.95 秒/次 | 0.272 AI Credits | 全部通过 |
| `gpt-5.3-codex:low` | 32/32 | 5.43 秒（2.98–29.57 秒） | 125 | 2.44 秒/次 | 1.012 AI Credits | 成本为 Terra 的 3.7 倍，14/16 个任务慢于 Terra |
| `gpt-6-luna:low` | 30/32 | 6.96 秒（3.19–34.80 秒） | 161 | 1.86 秒/次 | 0.046 AI Credits | 比 Terra 便宜约 83%；两次 `reconcile` 均因删掉 `serialize` 失败；共同通过的 15 个任务中 13 个慢于 Terra，调用次数多 46% |

**网关验证**：`gpt-6.1-terra:low` 经本地 `http://127.0.0.1:4142/v1` 通过三文件 `replay` holdout，耗时 5.355 秒，6 轮 HTTP 200，消耗 0.33369 AI Credits。

**决定与边界**：`@smol` 保持 `copilot-api/gpt-6.1-terra:low` 不变。尚未测量 `gpt-6-luna:none`、`expires` / `import-row` holdout、本地 `4142` 网关的多模型并发、大型真实仓库文件，以及每任务至少 5 次重复。

### 与 VS Code Fast Apply 的适配边界

VS Code `proxy/models` 暴露 `gpt-4o-instant-apply-full-ft-v66` 和 `gpt-4o-instant-apply-full-ft-v66-short`：`InstantApplyChat` 使用 `prediction: true` 进行整文件重写，带 `Copilot-Edits-Session`，客户端能力声明为 `tool_calls: false`。这与 OMP `magic` 模式的 `read` / `search` / `replace` 工具调用循环不匹配（`src/edit/magic.ts`、`src/edit/magic-tools.ts`）。整文件 `prediction` 重写适配器相对于 `gpt-6.1-terra:low` 的通过率、延迟和 AI Credits 成本仍未测试。

## See Also

- [OMP 19.1.1–19.0.1 配置项增量](../omp-config/release-config-changes-19-1-1-to-19-0-1.md)
- [OMP 配置语义手册](../omp-config/config-semantics.md)
- [OMP 19.5.0：按使用行为看变化](../omp/release-19-5-0.md)
- [OMP 工作模式与 Magic Keywords](../omp-modes/modes-and-magic-keywords.md)
- [OMP @smol 角色：直接使用、后级回退与本机模型](../omp-config/smol-role-consumers.md)
- [Copilot Business 上游全量目录、本地过滤与新模型实测定位](../copilot-gateway/copilot-business-catalog-hidden-models-and-mai-code-2.md)
- [VS Code Copilot 隐藏上游 API、proxy/models 与 FIM / 配额头实测评估](../copilot-gateway/vscode-copilot-hidden-apis-proxy-models-and-fim.md)
