---
name: wiki-session-extract
description: 当用户要求把本次会话沉淀到 wiki、做会话提炼、或说「wiki 提炼」「沉淀本次会话」「总结并提案入库」时使用。
---

# Wiki 会话提炼

将当前会话提炼为 Karpathy LLM Wiki 的入库提案。本 skill 仅产出提案、不写入任何文件；写入 `raw/` 与 `wiki/` 必须等用户明确批准。

## 步骤

1. **梳理用户问题与会话动作**：列出用户在本次会话中提出的问题、疑虑和关切，按时间顺序列出围绕这些问题完成的动作与改动。
2. **提炼持久可复用结论**：按上述问题抽象出机制、决策理由、证据边界与方法论教训，区分「源材料可查证的事实」与「从机制推断的结论」。过滤易过期的瞬时数值（如单次巡检计数、文件字节数、版本号清单、实时价格）；仅当某个数字直接决定边界、阈值或复现条件时才保留，并注明时间或版本前提。
3. **加载 `karpathy-llm-wiki` skill**，按其 Ingest 流程判定目标 `raw/` 子目录与 Disposition（`New` / `Update` / `Disputed` / `No material`）。
4. **按 Disposition 分流输出提案**：
   - **New / Update / Disputed**：逐项列出每个 `raw/` 文件路径与内容要点、每篇 `wiki/` 文章的新建或更新范围、`index.md` / `log.md` 改动，以及已存在的重叠 skill 或文章（如有）与去重理由。
   - **No material**：说明判定理由（如仅为时效性快照或已被现有文章覆盖）并提出零写入结案，不机械罗列空的改动项。

## 边界

- 用户批准后的写入阶段遵循 `karpathy-llm-wiki` 的 Grounding Invariant 与本仓 `AGENTS.md`。
- 本 skill 仅面向 `raw/` 与 `wiki/` 提案，不触及任何外部长期记忆系统。
