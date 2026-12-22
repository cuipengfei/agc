# NVIDIA NOCA：安全隔离多机 Computer Use 及与 OMP、Skydive 对照

> Sources: `NVIDIA/NOCA` 仓库与架构文档（`README.md`、`docs/architecture.md`、`docs/controllers.md`、`agent/docs/architecture.md`）及论文 `arXiv:2612.29645`, 2026-12-22; 本仓 OMP `computer` 源码与 WSL 探针记录, 2026-10-26 至 2026-11-23; OpenAI Skydive 发布页、系统卡与社区逆向记录, 2026-12-14 至 2026-12-19
> Raw: [NVIDIA Open Computer Agent (NOCA): Architecture, Security Controls, Controllers, and Benchmarks](../../raw/agent-tooling/2026-12-22-nvidia-noca-architecture-and-benchmarks.md); [computer prelude 与桌面后端摘录](../../raw/omp-tools/2026-10-26-omp-computer-prelude-and-desktop-backends.md); [computer use 文档摘录：browser 分工、控制语义与平台边界](../../raw/omp-tools/2026-11-20-omp-computer-use-doc-boundary-and-control.md); [OMP 19.1.1–19.0.1 配置项增量](../../raw/omp-config/2026-11-23-omp-19-1-release-config-inventory.md); [WSL 回环与桌面能力实测](../../raw/wsl-windows/2026-10-26-wsl-mirrored-loopback-and-desktop-capability-probe.md); [OMP 批准与投递源码摘录](../../raw/omp-tools/2026-11-09-omp-computer-approval-and-delivery-source.md); [OpenAI Skydive 发布页、系统卡与媒体引述](../../raw/openai-api/2026-12-19-skydive-official-launch-and-system-card.md); [Skydive WebRTC 逆向与第三方分析摘录](../../raw/openai-api/2026-12-19-skydive-webrtc-reverse-engineering.md); [Skydive WebRTC 载荷、事件与无回传音频观测](../../raw/openai-api/2026-12-19-skydive-webrtc-payload-and-events.md)
> Updated: 2026-12-22

## Overview

**NVIDIA Open Computer Agent（NOCA）**（`NVIDIA/NOCA`，Apache-2.0，配套论文 `arXiv:2612.29645`，2026-12-22 快照 `7,747` stars / `716` forks）是 NVIDIA 实验室开源的安全 computer-use 实验框架，支持从单个终端并行编排多台隔离目标桌面（演示为 `8` 台 VM、`8` 个沙盒、`8` 个并行任务），跨桌面图形应用、浏览器与终端执行长链路任务。它与本仓既有记录的 **OMP 原生 `computer`**、**OpenAI Skydive** 同属让 AI 操作电脑图形界面的 computer use 范畴，但在运行位置、安全隔离、传输延迟与人机协作哲学上处于三条截然不同的路线。

## NVIDIA NOCA 架构、跑分与安全边界

NOCA 由三层物理与权限分离的组件构成：

1. **Go CLI 与控制面**：通过 `OpenShell v0.1.4` 网关管理沙盒（镜像 `ghcr.io/nvidia/noca` 拉取前经 Cosign 验签），通过 Multipass 克隆 Ubuntu Xfce 基础镜像或经 SSH 注册外部 BYOVM（支持 Linux / Windows / macOS 目标机，控制器安装包经 Ed25519 清单验签），并由宿主机 **NOCA Model Router**（可选 NeMo Guardrails 输入审查）代理模型请求，**确保模型商 API 凭据不进入 Agent 沙盒**。
2. **沙盒内 Python Agent（`noca-agent`，Pydantic AI）**：由确定性 **Orchestrator** 与本地 **SQLite** 状态机主导，严格分权为 **Planner**（生成带依赖的计划）、**Executors**（顺序或并行执行步骤，冲突操作串行化，支持外接 MCP 及可选 Codex CLI 适配）与 **Assessor**（按证据逐条核验要求）。模型无权自行宣告完成，任务状态支持崩溃恢复、`pause`、人工 `respond` + `resume` 与 `replan`；规划/验收与执行可配置不同 OpenAI 兼容模型（不含自带权重）。
3. **目标机三套独立 HTTPS FastAPI 控制器**：`Computer`（`HTTPS :8000`，截图 + AT-SPI/UIA/AX 语义树 + 绑定 `state_id` 的动作提交与幂等记录，防观测与动作间界面漂移）、`Browser`（`HTTPS :8001`，DOM 索引、标签页与下载）、`Terminal`（`HTTPS :8002`，持久串行 shell 与异步 `operation_id`）。

**公开基准成绩（官方 README，结果取决于所配模型）**：
- OSWorld 1.0（360 题，Claude Opus 5.5）：**88.1%** 完全通过（`90.8%` 含部分分）。
- OSWorld 2.1（108 题，Claude Opus 5.5）：**44.4%** 完全通过（`83.0%` 含部分分）；示例调图任务 `061` 记录 `predictions: 25`、`terminal_commands: 7`、`used_requests: 27`。
- WebArena-Verified（Claude Opus 5.5）：**76.4%**（`678` / `812`）。
- MyPCBench（184 题）：**63.6%**（Claude Opus 4.8）、**60.3%**（GPT-5.6-sol）；WeaveBench（114 题，Opus 4.7）：**42.1%**。

**明确边界**：OpenShell 沙盒不隔离控制器对目标桌面造成的副作用，风险隔离依赖目标机本身是独立 VM；控制器内的观测与幂等结果驻留内存、服务重启丢失；目标机需要活跃交互式桌面会话（仅 SSH 不足）；整套部署依赖重，定位于安全研究与隔离自动化而非轻量桌面小工具。

## 三方同尺对照：NVIDIA NOCA vs OMP 原生 `computer` vs OpenAI Skydive

| 维度 | NVIDIA NOCA | OMP 原生 `computer` | OpenAI Skydive |
| --- | --- | --- | --- |
| 定位与形态 | 独立开源编排框架（Apache-2.0），Go CLI + 沙盒 Python Agent + 3 个目标机 HTTPS 服务 | 注入 OMP `eval` 的内建对象（非独立工具），Rust 原生 `DesktopSession`；网页归同批 `browser` prelude | OpenAI 闭源桌面功能（`2026-12-14` 发布），绑定 ChatGPT 桌面端 |
| 感知与传输 | 回合制 HTTPS；截图 + AX 树（`state_id` 绑定）+ DOM 索引 + 持久 shell | 回合制进程内直调；AX 树（`ax()` `800` 节点 / `find()` `5000` 节点）与像素严格分路 | 持续直播流（社区逆向观测走 WebRTC：`30` fps H.264 整屏视频 + `48 kHz` Opus 语音 + SCTP 命令通道） |
| 隔离与安全 | Agent 进 OpenShell 沙盒、桌面在独立 VM、API Key 外置宿主机路由、镜像与包验签 | 无沙盒，直接操作本机且 `eval` 拥有完整宿主 Bun/Node 权限；靠审批档位与人工确认 | 整屏持续传往 OpenAI 服务端（官方称默认不存音视频，风险触发留文本摘要）；服务端同步探针 + `computer.confirm` |
| 人机共处 | 面向隔离 VM 无人值守；`state_id` 防漂移，需人工决策时任务暂停等 `respond`/`resume` | 专为共用本机打磨：默认后台投递、4 档 `computer.takeover`（`fallback`/`foreground`/`always`/`refuse`）、接管前等 `5` 秒空闲、`UserIntervened`、物理 `Esc` 急停、跨进程 `5` 秒输入锁 | 前台高速接管（Fastest 可达 `300` 次点击/分），支持边说话边打断，屏幕墨迹 `computer.ink` 标注 |
| 模型与编排 | 自带 Planner / Executor / Assessor；自配任意 OpenAI 兼容模型（支持规划与执行混搭） | 工具层无模型与循环，完全复用 OMP 当前会话所选模型 | 服务端锁定 GPT-6.1 Terra，按套餐每周限时（Pro 100 `5 hours/week`、Pro 200 `10 hours/week`、Pro 500 `25 hours/week` 或 Fastest `2.7 hours/week`） |
| 速度特征 | 慢而稳，重多步校验与完整轨迹审计（单任务常需数十次请求） | 取决于所选宿主模型单轮延迟；AX 控件操作免截图（本仓无 OSWorld 跑分） | 极快；逆向与第三方观测移动目标点击延迟由 `4,656 ms` 降至 `276 ms`（17 倍）与 `178 ms`（26 倍），OSWorld 2.1 由约 `11` 分钟缩至约 `2` 分钟 |
| 平台与 WSL 边界 | 目标机支持 Linux / Windows / macOS；跨机 SSH/HTTPS 架构不依赖 WSL 宿主机窗口可见性（未在 WSL2 实测 OpenShell 网关，属架构推断） | 支持 macOS / Windows / Linux；本机 WSL2 探针确认 `displayCount: 0`，看不到 Windows 宿主窗口，控 Windows 桌面须在 Windows 侧跑 OMP | 绑定 ChatGPT 桌面端（逆向基于 macOS 构建 `26.1213.1002518`），与 GitHub Copilot computer use 独立 |

## 选型结论

- **日常在自己电脑上写代码、顺手测本地程序或网页**：用 **OMP 原生 `computer` + `browser`**。无 VM 开销、后台不抢焦点、按 `Esc` 秒停且模型自由（WSL2 下网页走 `browser`，Windows 原生应用需在 Windows 侧跑 OMP）。
- **要求严格凭据隔离、多 VM 并行、无人值守长任务或可审计评测**：选 **NVIDIA NOCA**。三角色证据验收、凭据不进沙盒与 `state_id` 防漂移是其相对轻量本地工具的决定性优势。
- **需要 200–300 ms 级实时视觉操作、边口述边执行复杂界面任务（且接受闭源订阅与整屏上传）**：选 **OpenAI Skydive**。

## 证据边界与未确认项

- NOCA 数据全部来自官方仓库文档、README 基准表与论文元数据，本机尚未安装 OpenShell 网关或跑通 Multipass/BYOVM。
- Skydive 的 WebRTC 协议、延迟数值（`276 ms`/`178 ms`）来自客户端逆向与第三方测试，非 OpenAI 官方协议文档口径。
- 三方不存在同机同模型同任务的受控横向跑分对比。

## See Also

- [OMP computer prelude 与桌面自动化](../omp-tools/computer-prelude-desktop-automation.md)
- [Cua Driver 与 OMP computer use 对照](cua-driver-vs-omp-computer-use.md)
- [OMP computer use 与 agent-desktop 对照](omp-computer-use-vs-agent-desktop.md)
- [Skydive：实时计算机使用的模型、WebRTC 链路与 Copilot 边界](../openai-api/skydive-realtime-computer-use.md)
