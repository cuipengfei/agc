# FreeHand：极简模型接口、宿主自愈基建与模型档位边界

> Sources: Microsoft Research (arXiv:2612.02442), 2026-12-06; microsoft/FreeHand (v0.1.3), 2026-12-08
> Raw: [microsoft/FreeHand 仓库源码、文档与公开 Issue 摘录](../../raw/ai-coding-agents/2026-12-08-microsoft-freehand-repo-and-issues.md); [Freehand 论文 (arXiv:2612.02442) 摘录](../../raw/ai-coding-agents/2026-12-08-freehand-paper-2612-02442.md)
> Updated: 2026-12-08

## Overview

`microsoft/FreeHand` 是微软研究院发布的开源通用 Agent Harness（PyPI 包名 `freehand-ai`，2026-12-06 发布 `0.1.3`，当前处于 Alpha 阶段）。它把执行策略、命令工具与工作记忆全部交还给模型：模型面只保留约 200 词纯描述性提示词、唯一工具 `bash(command, timeout_s?)`、可读写原始历史文件 `transcript.json` 和每回合 1 行资源仪表盘；同时在宿主侧配备了原子回退、带外内容寻址审计轨、历史缓存断点锚定和三路行级撤销等基础设施。实测在 `GPT-6-astra`、`Claude Opus 5.5`、`Gemini 4 Carbon` 等旗舰推理模型上全面领先主流 Harness 且成本减半，但在较弱模型上反过来落后 5.1 到 6.7 个百分点。

## 核心设计：模型侧减法与操控杆

主流 Harness 通常在模型见到任务之前写死三类决策：A1 策略规则与运行期催促、A2 数十个专用工具与固定超时、A3 只增不减的日志与固定阈值摘要。FreeHand 删掉了这三层预设，同时把对应的操控杆直接交给模型：

| 决策轴 | 主流 Harness 常见预设 | FreeHand 模型侧设计 |
|---|---|---|
| A1 策略与节奏 | 1.5K–3.9K 词流程规则，如 Claude Code 每任务注入 38–199 次 `<system-reminder>` | `src/freehand/prompt.md` 仅约 200 词（~0.35K 静态前缀），零规则、零运行期催促 |
| A2 动作与等待 | 4–34 个内置工具，固定 30s/120s 超时或分步轮询 | 唯一工具 `bash(command, timeout_s?)`，模型现场写脚本并按任务自定超时（最长 24 分钟实测案例） |
| A3 工作记忆 | append-only 历史与 80%–90% 窗口被动摘要 | 会话历史存为可编辑 `transcript.json`，每回合末尾附加 1 行上下文、token、花费与耗时指标 |

模型看图同样不依赖专用工具：按照 `prompt.md` 说明，模型通过 `bash` 将裁剪后的图片转成 base64，作为原生图像块写进 `transcript.json`，在下一轮看完后直接从文件中删掉，从而兼顾多模态检查与上下文清理。自动压缩功能在 FreeHand 中仍作为可选项保留（代码改编自 `pi`），但默认关闭。

## 宿主侧工程基建

尽管模型看到的表面只有几百 token，FreeHand 宿主代码（`src/freehand/` 下 41 个模块）承担了大量无额外 token 税的防御与恢复工作（一手源码直读）：

1. **可编辑历史与原子回退（`src/freehand/runtime/agent.py`）**：`load_transcript_if_edited` 通过 SHA-256 识别模型对 `transcript.json` 的修改，将当轮新增尾部拼回并按字节重估 token，`viewed_images` 自动区分「仅增删图片」与「裁剪上下文」。一旦模型改坏 JSON 或触发 API `HTTP 400/422` 拒绝，宿主立刻从 `.state/transcript.last_good.json` 恢复并注入错误提示；进程崩溃留下的悬空 `tool_call` 由 `repair_tool_pairs` 自动补齐错误 `tool_result`。
2. **Anthropic 历史前缀缓存断点补打（`src/freehand/runtime/providers.py`）**：Anthropic 自动缓存仅向前查找约 20 个 block；当模型修改 `transcript.json` 尾部（例如插删截图）导致最新缓存点失效时，`Anthropic.cache_points` 在最近 3 次请求的结束位置（`request_ends`）补打显式 `cache_control: {"type": "ephemeral"}` 断点，保住编辑点之前的长前缀命中。
3. **带外内容寻址审计轨（`src/freehand/runtime/calltrace.py`）**：真实请求日志存放在会话目录外的 `$FREEHAND_HOME/trace/<id>`，避免保留在模型日常读写的会话目录内（由于 `bash` 以当前用户权限运行且无内置沙箱，模型仍可通过 `bash` 按用户权限访问该路径）。`blobs.jsonl` 按 JSON 的 SHA-256 去重存值，`requests.jsonl` 记录 `frame`、`keep` 与 `add` 增量以及序列化 HTTP 字节的 `sha`（`cache_points` 在落库前剥离以免移动断点污染哈希），支持 `Reader.check` 精确到字节重放核验。
4. **零 Schema 注入的 MCP CLI 与 ACP 会话墓碑（`src/freehand/mcp.py`、`src/freehand/acp_mcp.py`）**：无论配置多少个 MCP 服务，模型 `tools` 数组始终只有 `bash`。首条消息仅提示服务名称与 `freehand mcp tools <server>` / `freehand mcp call <server> <tool>` 用法（支持 `0600` Unix socket 守护进程，空闲 300s 退出）。在 `freehand acp` 模式下，客户端注入的最多 64 个会话级 MCP 凭据仅走匿名管道且不落盘，并在 `session.json` 记录 `acp_mcp_names` 与 `.state/acp-mcp.json` 墓碑，断开后直接报错，防止静默回退到同名全局 MCP 服务。
5. **借用对象库的回合级三路合并撤销（`src/freehand/snapshots.py`）**：为工作目录在 `~/.freehand/snapshots/` 建立私有 Git 仓，在已有 Git 项目中通过 `objects/info/alternates` 零拷贝借用项目 `.git/objects`（排除 `.gitignore` 文件、超过 1 MB 的文件与依赖目录）。回合开始快照由 `Agent.tools_gate` 门控；执行 `/undo` 或 `restore_to` 时调用 `git merge-file -p`，只撤销 Agent 修改的行并保留人类后续改动（标记 `kept`），同行冲突触发 `SnapshotConflict` 保护，多会话在同一目录时间重叠时拒绝一键撤销。
6. **毒丸图片剥离、截断续跑与纯标准库容器运行时**：`image_mime` 在入列前检查 PNG/JPEG/GIF/WEBP 魔数头（拒绝把 HTML 错误页保存为 `.png` 的伪图片），`Anthropic.materialize_images` 仅在发包时解析本地路径，若仍被上游拒绝则自动将历史图片替换为文本占位符重试；响应被 `max_output_tokens` 截断（`status == "incomplete"`）时自动续跑；`switch_api` 在 `openai-responses`、`anthropic`、`openai-chat` 间转换历史并在验签失败时剥离旧 reasoning 块；`_innermost` 剥离网关嵌套报错；`src/freehand/runtime/` 全程使用 Python 3.9+ 纯标准库（含 `wsclient.py` 手写 RFC 6455 客户端发送 OpenAI `response.steer` 中途转向），可直接复制到裸评测容器中执行（`src/freehand/integrations/harbor.py`）。

## 基准实证与模型档位反转边界

基于 `arXiv:2612.02442` 跨五大基准（Terminal-Bench 4、Terminal-Bench Science、Agents' Last Exam、OSWorld 2.1、AutomationBench）共 191 轮对照测试，FreeHand 的表现呈现明显的模型能力分水岭：

| 对比组 | 任务数 / 轮数 | 得分对比 | 成本 / Token 对比 | 统计边界 |
|---|---|---|---|---|
| 三大旗舰模型全集（11 settings） | 5 基准合计 191 轮 | 均分领先第一方 Harness `+5.1 pp`；10 组均分 `63.2%` 对 `58.4%`（Pi `59.3%`） | 单任务均价 `$3.73` 对 `$7.34`（`-49%`）；累计输入降 `44%–91%` | 42 组两两对比全部胜出；41/42 成本通过 42 重 Holm 校正（`p < 0.001`） |
| `Claude Sonnet 5.5` vs `Opus 5.5`（TB4） | 63 tasks × 5 轮 | Sonnet 5.5 落后 `-6.7 pp`（`34.9%` 对 `41.6%`）；Opus 5.5 领先 `+7.0 pp`（`61.9%` 对 `54.9%`） | Sonnet 5.5 单任务 `$1.75` 对 `$1.70` | 配对 DiD 净反转 `+13.7 pp`（`p_perm < 0.001`，Holm `p = 0.001`） |
| `GPT-6 Sol` vs `GPT-6-astra`（TB4） | 63 tasks × 5 轮 | GPT-6 Sol 落后 `-5.7 pp`（`29.2%` 对 `34.9%`）；Astra 领先 `+2.5 pp`（`57.1%` 对 `54.6%`） | GPT-6 Sol 单任务 `$0.97` 对 `$2.42`（`-60%`） | 配对 DiD 净反转 `+8.3 pp`（`p_perm = 0.052`；两家族合并 `+11.0 pp`，`p < 0.001`） |
| `DeepSeek V4.1 Flash`（TB4） | 63 tasks × 5 轮 | 落后 DeepSeek Harness `-5.1 pp`（`23.8%` 对 `28.9%`） | 累计输入 `18.46M` 对 `24.72M`（`-25%`） | 同一版 `DeepSeek Harness (0.2.2rc2)` 在旗舰模型上反而落后 FreeHand `4.4–6.0 pp` |

受控消融实验（GPT-6-astra）把准确率和费用的来源切分得很清楚：

- **提分与大头省钱来自拿掉预设规则与专用工具**：在 FreeHand 循环内加回 Codex 提示词与专用工具（`Freehand (+Codex Prompt+Tools)`），ALE 得分下降 `3.8 pp`（`67.5% -> 63.7%`，`p = 0.016`）、花费暴涨 `68%`（`$1.92 -> $3.23`）；TB4 得分下降 `2.5 pp`、花费暴涨 `53%`。典型故障包括 OSWorld 2.1 单步 GUI 点击工具把简单操作拖成数百轮，OpenCode `read` 把 78 页 PDF 全文塞进上下文（`9.09M` tokens 对 FreeHand 磁盘 `pdftotext` + `grep` 的 `1.16M` tokens），`mini-swe-agent` 的 30s 固定超时在 TB4 中断 60%（38/63）任务并引发 334 次轮询（`$70.77` 对 `$2.28`），以及 Codex 提示词导致 `zdock` 良性蛋白对接任务 10/10 首轮误拒。
- **自管上下文主要负责长程任务再省钱**：把自管换成 90% 阈值自动压缩（`Freehand (w/o Self-Management)`），ALE 得分差仅 `+0.3 pp`（90% TOST 区间 `[-2.0, +2.6] pp` 落在 `±3 pp` 等效带内），但 ALE 与 TB4 的输入 token 分别上升 `56%` 和 `41%`（花费分别多 `19%` 与 `7%`）。在实际轨迹中，模型在短任务（AutomationBench）有 `99.8%` 的回合零编辑上下文，而在长科研任务（TB-Science）中编辑率达 `58.6%–64.3%`，常在子任务收尾处做锯齿状清理（如 `microarch-modeling` 6 次重置把峰值压在 `48.7K` 对 Codex 的 `241.6K`），在 OSWorld 2.1 中则有 `77.8%–91.7%` 的任务用 `transcript.json` 裁剪并插删截图。

## 相对既有 19 家 Agent 的独有性裁定

沿用本仓 B→A 对比标准，FreeHand 源码（`[single-source]` 一手源码直读）相对 [AI Coding Agent 对比：真正独特优势（19 家）](4-agent-comparison.md) 已审计 19 家工具的裁定如下：

| 机制 | 裁定 | 依据与边界 |
|---|---|---|
| 原生格式带内可编辑 `transcript.json` + `.last_good` 自动回退 + 原生图像块自注入 | 真独有候选 `[single-source]` | Prime Agent RLM 操作 IPython Python 对象而非发包用原生 JSON 文件，且未用自编辑替代看图工具；OMP 为 `new_context` 整窗切换 |
| 面向尾部自编辑的 Anthropic 历史前缀缓存断点锚定（`Anthropic.cache_points`） | 真独有候选 `[single-source]` | 区别于 Claude Code 的跨用户静态前缀共享与常见单端断点，专门应对模型改写历史尾部导致的最近断点失效 |
| 带外内容寻址、按请求帧增量去重的审计轨（`calltrace.py`） | 真独有候选 `[single-source]` | trace 存放在会话目录外，bash 仍可按用户权限访问（仅减少在会话目录内的默认暴露）；JSON 值 SHA-256 去重并保留 `keep`/`add` 索引与 HTTP 字节 SHA 校验 |
| 零 Schema 注入的 MCP CLI 下沉 + ACP 会话墓碑防回退（`mcp.py` / `acp_mcp.py`） | 真独有候选 `[single-source]` | 区别于 Claude Code/Copilot CLI 的延迟 JSON tool 发现（`ToolSearch`），工具数组始终只有 `bash`，ACP 断开后以墓碑阻断同名全局回退 |
| 借用 Git 对象库的回合级三路行级 `/undo`（`snapshots.py`） | 同轴领先 `[single-source]` | 结合 `objects/info/alternates` 零拷贝、回合起止边界与 `git merge-file` 保留人工改动并拦截并发重叠；OMP 有 `selective commit` 但职责为提交阶段而非交互式 `/undo` |
| 彻底取消仓库级配置（Zero Repo-Config） | 同轴不同实现 `[single-source]` | 不存在 `.freehand/config.json`，比 Codex `HookTrustStatus` 更彻底地切除项目级配置与 hook 攻击面 |
| `freehand stats` 并排扫描本地 Codex / Claude Code 日志计价（`stats.py`） | 实用特性（非核心智能） `[single-source]` | 类似能力通常由独立账本工具（如 `tokscale`）承担，内置进 Coding Agent CLI 中较少见 |

## 产品形态、受众边界与实践迁移

FreeHand 从研究项目演化为面向日常使用的开源工具，但仍处在快速修补的 Alpha 周期：

- **产品覆盖面**：支持 macOS、Linux 与 WSL2（原生 Windows 尚未支持），提供 CLI、无头模式（`freehand -p`）、带令牌本地 Web 服务（`freehand web`）、未签名预览版 Electron 桌面端（文件树、Git diff、工作树、内嵌 3,000 行滚动 PTY 终端、`/undo`、中英文界面）与 `freehand acp`；登录支持 ChatGPT Plus/Pro、OpenAI、Anthropic、Bedrock、Azure、Vertex AI、LiteLLM 与实验性 Copilot SDK。
- **Alpha 期已知局限与 `2026-12-08` 公开故障**：内置无沙箱、无命令审批弹窗，依赖外部容器/VM 与用户全局 `config.json` 的 `pre_bash` hook / `shell_environment_policy` 防护；2026-12-08 当天公开 issue 仍存在阻断问题，包括 Copilot 设备码登录失败（`#344`）、Bedrock Claude Opus 5.5 拒绝模型编辑 `transcript.json`（`#334`）、ACP 回放超 128 条历史静默退出（`#341`）及尚不支持直接接入 Claude 订阅（`#349`）。
- **适合人群与场景**：适合持有前沿旗舰模型、能自行配置容器/VM 隔离边界、需要跑长耗时编译/科学计算/跨领域脚本或大量外部工具调用的开发者与科研评测人员；不适合主力依赖中轻量模型、依赖审批弹窗与团队仓库级配置、需要开箱即稳或使用原生 Windows 的用户。
- **向现有主力 Harness 的可迁移做法（推断）**：在旗舰模型上尽量精简步骤规则并允许现场写脚本批处理与长超时等待；在长程任务中于子阶段收尾时主动重置或提炼上下文，替代等窗口满载再被动摘要；低频外部工具改用 CLI 按需调用，减少每轮静态 schema 开销。

## See Also

- [AI Coding Agent 对比：真正独特优势（19 家）](4-agent-comparison.md) — 既有 19 家 Agent 的 B→A 独有性裁定与 2026-12-08 FreeHand 增补
- [开源 Harness 与托管推理不是一回事](open-harness-vs-hosted-inference.md) — 区分客户端 harness、Provider 接入与计费主权
- [copilot_cache_control 的选点规则与 Gemini 适用性](../prompt-caching/copilot-cache-control-breakpoint-placement.md) — 网关侧与客户端缓存断点策略对照
- [Harness 格式与上下文载体](../harness-engineering/harness-formats-and-context-carriers.md) — 编辑原语与压缩载体的互补视角
- [专家级 AI 协作、介入规律与问题专用 Harness](../harness-engineering/expert-ai-collaboration-and-intervention-patterns.md) — 问题专用边界与模型自主性边界
