# 消费级本地编码模型可行性、MoE 内存误区与 2026 一手基准对照

- **Source**: Martin Fowler 博客系列《Exploring Generative AI》第 29–30 篇（Birgitta Böckeler，2026-07）+ Qwen3.6-35B-A3B 官方博文 + Qwen3-Coder-Next 技术报告 + Google DeepMind Gemma 4 页面
- **Collected**: 2026-12-29
- **Published**: 2026-03 至 2026-07

## 一、消费级硬件实测制约（第 29–30 篇）

- 测试设备：Apple M3 Max（`48GB` RAM）与 Apple M5 Pro（`64GB` RAM），运行时为 LM Studio，采用 `4BIT` / `Q_4_KM` 量化、GGUF 与 MLX 格式，上下文窗口上限压至 `64K`，搭配 OpenCode 与 Pi harness 且未启用任何 Skills 与 MCP 服务器。
- 关键观察：
  - 内存上限是首要硬约束：`48GB` 机舒适模型体积为 `15-25GB`；`64GB` 机运行 `45GB` Q4 权重的 `Qwen3-Coder-Next` 时，任务 1 在 `2.5` 分钟给出正确实现，随后追问时叠加 KV cache 顶穿 `64GB` 内存崩溃。
  - 自动化评测挂载浏览器传感器后，小模型未主动调用，说明靠散文提示期待小模型自纠极不可靠；人工代码审查负担在主力退回本地小模型后反而明显上升。

## 二、第 29 篇 MoE 内存表述误区纠偏

- 原文第 29 篇将 `35B` MoE 模型误述为比 `35B` 稠密模型明显更省内存，并猜测同一模型在 `64GB` 机器比 `48GB` 质量更高是因为「加载了更多专家（experts）」。
- 真实推理机制：MoE 模型推理时**全部总参数权重均须驻留内存／显存**，仅活跃参数减少每次前向传播的内存带宽读取与计算量（提速而非省总显存）；每个 token 激活的专家数量（top-k）由模型架构固定，不会随主机 RAM 增大而动态加载更多专家。同模型在不同内存机器表现差异更可能来自量化精度、上下文 KV cache 截断、运行时默认参数或采样随机性。

## 三、第 30 篇四款实测模型 2026 一手编码基准对照

以下数据来自 [Qwen3.6-35B-A3B 官方博文](https://qwen.ai/blog?id=qwen3.6-35b-a3b)（SWE-bench 在 `200K` 上下文、开启思考与 bash + 编辑工具脚手架下测得）、[Qwen3-Coder-Next 技术报告](https://arxiv.org/html/2603.00729v1) 与 [Google DeepMind Gemma 4 页面](https://deepmind.google/models/gemma/gemma-4/)：

- **Qwen3.6-35B-A3B**：MoE，`35B` 总参 / `3B` 激活；LiveCodeBench v6 `80.4%`；SWE-bench Verified `73.4%`；Terminal-Bench 2.0 `51.5%`。
- **Qwen3-Coder-Next**：MoE + 混合注意力，`80B` 总参 / `3B` 激活；SWE-bench Verified `70.6%`–`71.3%`（其余两项未列同口径）。
- **Gemma 4 31B**：Dense，`30.7B`；LiveCodeBench v6 `80.0%`；SWE-bench Verified `52.0%`；Terminal-Bench 2.0 `42.9%`。
- **Gemma 4 26B-A4B**：MoE，`26B` 总参 / 约 `4B` 激活；LiveCodeBench v6 `77.1%`；SWE-bench Verified `17.4%`（Qwen 同台代理脚手架下 Tool Decathlon 仅 `12.0%`，与其在第 30 篇自动化评测 `3/3` 全败一致）；Terminal-Bench 2.0 `34.2%`。

## 四、适用边界结论

- 四款模型在代理修仓能力上存在显著断层，不能笼统归为「全都太小没法用」；但受消费级 `48GB`–`64GB` 内存、Q4 量化与 `64K` 窗口限制，均不适合替代云端旗舰模型担任主力端到端代理编码，其合理位置限于离线／数据合规硬约束、前沿模型先做好精确方案后的单文件执行（配确定性测试兜底）或轻量本地杂活。
