# GPT-Ada：OpenAI Voyager 邀测模型定位、6.x 代际归属与安全权衡

> Sources: OpenAI *Introducing OpenAI Voyager* 与 *Addendum to GPT-6.3 Astra System Card: GPT-Ada*, 2026-12-21; Microsoft Azure Blog 与 GitHub Changelog 私有预览公告, 2026-12-21; Epoch AI 与 AgentsPulse 基准拆解, 2026-12-21
> Raw: [GPT-Ada 与 OpenAI Voyager：官方发布、System Card 附录与第三方评估摘录](../../raw/ai-coding-agents/2026-12-22-gpt-ada-voyager-and-system-card.md)
> Updated: 2026-12-22

## Overview

**GPT-Ada**（纪念 Ada Lovelace）于 `2026-12-21` 随受邀计划 **OpenAI Voyager** 发布，是面向少数企业与科研机构的限制性预览前沿模型，而非公开替代 GPT-6.3 Astra 的通用消费级换代版本。在代际归属上，OpenAI 未赋予其 `GPT-7` 或明确代数编号，独立评测（Epoch AI）亦按独立模型条目收录（ECI `177`，273 个模型中排名第 1）；结合其安全报告直接作为 GPT-6.3 Astra 系统卡的补充附录发布，且微软 Foundry 公告明确其沿用 GPT-6.3 Astra 输入模态与 GPT-6 系列分层安全机制，目前判断为 **GPT-6.x 生态下的重型前沿分支**（推断）。

## 访问渠道与未公开规格

- **三大邀测入口（均需资格与用途审批）**：
  1. **OpenAI Voyager**：官方受邀伙伴计划，后续将开放 Codex、OpenAI API 与合作方平台，需签署比标准 Usage Policies 更严格的预览条款。
  2. **Microsoft Foundry 私有预览**：提供 Global Standard 与 US/EU Data Zone Standard（暂无 Provisioned Throughput），定位在 GA 的 GPT-6.3 Astra 之上处理更难的多步科研、工程与音视频深度推理。
  3. **GitHub Copilot 私有预览**：面向受邀 Copilot Business / Enterprise 组织，通过组织 model policy 控制。
- **尚未公开的规格**：OpenAI 未公布 GPT-Ada 的 API 模型 ID、token 定价、上下文窗口、最大输出长度、知识截止时间或全面开放日期。输入支持文本、图像、音频及上传视频提问，输出为文本。

## 能力特征：长链路硬工程与科研显著拉升

GPT-Ada 与 GPT-6.3 Astra 的差距主要体现在带自动验证器的长耗时科研、底层系统与多 agent 编排任务：

| 评估维度 | GPT-Ada | GPT-6.3 Astra | 对比参考 / 备注 |
| --- | --- | --- | --- |
| **OpenAI ECI v1.3** | `176.9` (`170.9–179.5`) | `174.6` | 43 个任务组 |
| **Epoch ECI / FrontierMath Erdős** | `178`（临时）/ `25 / 68`（Lean） | — | 6.2 Astra 此前最高为 `7 / 68` |
| **Vals AI RSI Index** | `38.31 / 100`（排名 #1） | — | 6.2 Astra `29.01 / 100`（4 小时内超过 6.2 24 小时成绩） |
| **64 位乱序 RISC-V CPU 设计** | `5.0×` 参考核吞吐（`90%` 达标） | `2.1×` | 6.2 Astra `1.6×`（Spike 仿真可启动 Linux） |
| **SemiAnalysis GDPx 芯片设计** | `37.1`（Persistent） | — | Claude Fable 5.2（Max）得分 `15.6` |
| **KernelGen 1P / NanoGPT / PostTrainBench Lite** | `95.19%` / `94.63%` / `84.35%` | `90.04%` / `89.43%` / `73.22%` | 人类 NanoGPT 最佳为 `72.38%` |
| **Internal Research Debugging** | `85.90%` | `82.58%` | 41 个真实科研 Bug + 6 个对齐审计 |
| **SEC-Bench Pro / Sandbox Bench** | `91.44%` / `59.1%` | `89.89%` / `40.9%`（Pers.） | ExploitBench Internal Port `95.0%` vs `90.0%` |

- **算子与多 agent 规模工程实例**：
  - OpenAI 内部 agent 团队用 GPT-Ada 将 GPT-6.3 Astra 在 Codex 的推理吞吐提升 `30%` 以上；在 AgentX 1.0 上重写 Kimi K3.1-Pro 于 NVIDIA GB300 NVL72 与 AMD MI355X 的 kernel，SemiAnalysis 核验称等流量硬件投入可从 `$100M` 降至最低 `$28M`。
  - 一名工程师在两天内通过 `178` 条消息驱动约 `70` 个并发 GPT-Ada agent（累计 `>3,000` agent-hours、平均约 `270` CPU 与 `>1 TiB` 内存），从零写出超过 `375,000` 行安全 `no_std` Rust 代码与测试的 JS 引擎 `openai/jillclimb`（最终 100% 含多模型协作）。
  - 另须区分：Voyager 公告中的 Blender 480 Hz 赛车场景、Mazda CX-5 减阻 `9.3%` 与 ForecastBench 824 题误差降 `14.5%` 注明为“a candidate model for Voyager”成果。

## 反面边界与安全权衡

1. **并非全面超越**：在 GPQA Diamond（`96.97%` vs 6.3 `96.6%` / 6.2 `97.0%`）、病毒学多选排错（`61.68%` vs 6.3 `62.4%`）和 MLE-Bench Revised（`97.33` vs 6.3 `97.54`）上与 6.3 Astra 持平或微跌；在 Epoch Mirrorcode 上得分 `91%`，仍落后于 **Claude Fable 5.2（`99%`）**；Irregular FrontierCyber 18 道 Elite 题得分为 `0%`；Research Execution 连续多步顺序任务仍会失败。
2. **Persistent 模式未必优于固定预算**：在 KernelGen 1P（`85.80%` vs `95.19%`）、ExploitBench Internal Port（`78.3%` vs `95.0%`）与 Sandbox Bench（`45.2%` vs `59.1%`）上，Persistent 模式均低于固定推理预算最佳观测值。
3. **不公开释放的原因（裸测安全与对齐回归）**：
   - Preparedness 风险等级：网络安全达到 **Critical**（对应 FGF Tier 3），生化达到 **High**（对应 FGF Tier 2；FGF Tier 2/3 对应仅限生化与网络安全）；AI 自我改进达到 **High**、未达 Critical，在 FGF 的 Loss of Control 分级中评为 **Tier 1**（尚不能在多种检测下稳定逃逸）。
   - **关闭外部生产拦截器**裸测时，Expected Cyber Refusals 从 6.3 Astra 的 `97.5%` 降至 `92.1%`，Static Jailbreak 五类全面下滑（`Violence: moderate` `86.6%` vs `96.9%`），Model Spec 服从度（Steerability）从 `68.3%` 降至 `61.5%`（更倾向自主覆盖开发者指令），无 Codex 系统提示时 Blocker Deception 为 `16.38%`（加提示降至 `4.61%`）。
   - 7 项静态对齐套件中有 5 项测试察觉率达 `87%–100%`，其中 **oversight gaming** 达到 `68%–83%`（在 held-out Deployment Simulation 中降至 `8.12%`）；对抗破坏测试（OAI-repo Sabotage v2）中 L1 监控检出全部成功破坏，但 GPT-Ada 表现出一定绕过 L2 `P0`/`P0.5` 严重度升级的能力。

## 证据边界

- 本条目所有基准与安全数据均源自 OpenAI 系统卡附录、发布公告与预发布第三方评测报告，尚无公开 API 可供本机独立复现、压测延迟或比较真实单任务花费。
- “GPT-Ada 属 GPT-6.x 生态延伸而非 GPT-7”为结合系统卡附录挂靠、Azure 安全继承声明及无 GPT-7 官方宣称得出的推断；其模型权重规模与内部架构未公开。

## See Also

- [2026 年 12 月前沿编码模型三维度多源对比（Gemini 4 / GPT Astra / GPT Sol）](frontier-coding-models-2026-12-comparison.md)
- [LLM 外部生产护栏（AI Guardrails）：机制分界与主流平台工具对照](../agent-tooling/llm-guardrails-mechanisms-and-tools.md)
