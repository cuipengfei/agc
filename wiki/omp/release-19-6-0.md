# OMP 19.6.0 版本综述：`/precise` 模式、`persistent` 推理、Copilot 决策模型与 Usage Lines

> Sources: `can1357/oh-my-pi` v19.6.0 Release Notes（2026-12-13）；本机 OMP 19.6.0 配置快照与源码核查（2026-12-13）；GitHub Copilot 决策模型公告与本机实测（2026-12-13）
> Raw: [OMP v19.6.0 Release Notes 摘录](../../raw/omp/2026-12-13-omp-19-6-0-release-notes.md); [OMP 19.6.0 配置增量、/precise 门控与 Shake 配对折叠源码取证](../../raw/omp-config/2026-12-13-omp-19-6-0-config-precise-and-shake-audit.md); [GitHub Copilot 决策模型公开预览、本机实测与 OpenCode Go 价格变更](../../raw/copilot-gateway/2026-12-13-copilot-decision-models-ga-preview-and-live-check.md)
> Updated: 2026-12-13

## 这篇讲什么

总结 `@oh-my-pi/pi-coding-agent` v19.6.0（2026-12-13 发布）在交互模式、模型推理、原生判别模型、上下文压缩与终端 UI 展示上的核心变化，并串联配置增量与本机核查结论。

## 核心新特性

### 1. `/precise` 模式与自动防偷工减料

- 新增 `/precise` 模式（与 `/plan`、`/vibe`、`/goal` 互斥）：当 Jev 判定回答存在敷衍或省略步骤（cut corners）时自动继续推进，单轮最多触发 3 次自动修正。
- 详细判定流程、7 个正交问题阈值与 `unexpected stop detection` 的边界对照见 [OMP `/precise` 模式与防偷工减料门控](../omp-modes/precise-mode-and-corner-cut-gating.md)。

### 2. `persistent` 推理档位与 GPT-6.3 Astra 支持

- `pi-agent-core`、`pi-ai`、`pi-catalog` 与 `pi-coding-agent` 同步加入 `ThinkingLevel.Persistent`（可通过 `/effort persistent` 或 `--thinking persistent` 启用），面向支持持续推理与可续期任务时限的 Codex 模型（如 GPT-6.3 Astra）。
- `pi-catalog` 在 `openai`、`openai-codex`、`opencode-zen`、`openrouter`、`vercel-ai-gateway` 捆绑目录中加入 GPT-6.3 Astra（272K 以上长上下文计费、Codex 计费、922K 最大输入与付费计划门控）。
- 同步修复第三方 OpenAI Responses 代理复用 GPT-6.3 Astra 缓存系统提示的问题（#22716），并在 `models.yml` 提供 `compat.uncachedInstructions: false` 供拒绝 `developer` 消息的代理回退至 `instructions` 字段。
- `/ultrafast` 与 `ultrafast` 服务层在不支持 Ultrafast 但支持 Fast 的模型（如 GPT-6.3 Astra）上自动降级为 `priority`。

### 3. 原生接入 GitHub Copilot 决策模型

- `pi-ai` 与 `pi-catalog` 原生接入 `github-copilot/gpt-6-luna-decisions` 与 `github-copilot/microsoft-decision-1-1` 作为判别模型（#22722），直接复用已登录的 Copilot 凭据并遵循 `COPILOT_INTEGRATION_ID`。
- 搭配 GitHub Copilot 2026-12-12 发布的决策模型公开预览，本机经 `copilot-api` 走 `createNativeJudge` 实测两个模型均返回 HTTP 200（`523ms` / `598ms`），REST 结构无变更，详见 [SystemOne 路由、判别链路与 OMP 配置](../copilot-gateway/systemone-route-judge-chain-and-omp-config.md)。

### 4. Usage Lines 统一用量展示

- 终端 UI 现与 Tern 一致，在回答末尾显示单轮耗时、token 与费用（`4.0s · 3K tok · $0.02 this turn`）。
- 新增 `display.usage.enabled` 与 `display.usage.items`（12 个可选指标），替代原有的 `display.showTokenUsage` 与 `display.showTurnTime` 并自动迁移旧值。详细键变更见 [OMP 19.5.1 → 19.6.0 配置增量](../omp-config/release-config-changes-19-6-0.md)。

### 5. `git://show/<rev>:<path>` 替代 `read` 的 `rev` 参数

- 支持通过 `git://show/<rev>:<path>` 直接读取任意 Git 版本的文件或目录，无需检出工作区。
- 移除 `read` 工具的 `rev` 参数。

## 上下文压缩、模型切换与缓存修复

- **Shake 配对折叠**：不再把 `[shaken ~N tokens …]` 占位文本写入旧 `toolCall.arguments`，改为把超大输入与对应输出成对折叠，避免模型把占位符复制到新工具调用中。详见 [OMP 上下文压缩策略与 `history://` URI](../omp-config/compaction-methods-and-history-uri.md)。
- **即时切模型**：`/switch` 或 Alt+P 立即生效，即使当前上下文超出新模型窗口；压缩推迟到下一条消息前按 spotlight → shake 执行，且取消压缩不再取消切模型。
- **旁路请求缓存命中**：修复 OpenRouter（#22582）与 OpenAI / OpenAI 兼容网关（#22717）的旁路请求（输入预测、标题、回顾）丢失父会话 `session_id` / `session-id` 导致无法命中提示缓存的问题；当 `cacheRetention: "none"` 时，旁路请求保持独立会话路由（#22717）。
- **Snapcompact 调整**：Gemini 4 Hydrogen 在所有提供方统一按 `1568px` 渲染帧以恢复在 `2048px` 损失的召回（#22549）；Codex GPT-6.3 Astra、GPT-6.2 Astra 与 GPT-6.2 Sol 在上下文受限时保留更多归档历史（#22642）。
- **Gemini 4 缓存写入计费说明**：自 `2027-01-12` 起，Gemini API 上的 Gemini 4 以及 Vertex 上的 Neon、Hydrogen 缓存写入按 1.25x 输入计费；因 Google 未返回缓存写入 token 计数，记录的用量费用暂不含该溢价（#22670）。

## 稳定性、安全与 UI 修复

- **守护进程隔离**：在 Paseo 等会终止子进程树的监管器下关闭单个会话，不再连带终止其他会话共用的 omp 守护进程（#22618）。
- **会话日志脱敏与粘贴检测**：保存到会话文件的 bash 输出不再保留子命令参数（如 `curl -H "Authorization: Bearer $(secret-tool lookup …)"`，#22555）；粘贴凭据检测移除对普通 `KEY=value` 赋值的猜测，仅标记已知凭据模式、连接串密码与独立高熵 token。
- **其他修复**：修复队列后续消息或 aside 抛出不可转字符串错误时丢失 aside 并掩盖原始错误（#22598）；修复末次响应计费但上报零上下文占用时跳过前文及 Antigravity CLI 漏计中断请求 token（#22573）；修复 Tern 长会话丢失近期对话却保留旧工具卡片（#22592）；`omp usage` 与 `/usage` 合并展示 Google AI Ultra 账号级月度共享额度与各模型占比；Tern 中 `/tan` 发送后立即展示卡片；`pi-tui` 中 `persistent` 推理改用单个无穷符号；新增 Muse Ember 1.1 至 Muse Code（#22576）。

## 延伸阅读

- [OMP 19.5.1 → 19.6.0 配置增量](../omp-config/release-config-changes-19-6-0.md)
- [OMP `/precise` 模式与防偷工减料门控](../omp-modes/precise-mode-and-corner-cut-gating.md)
- [OMP 配置键全量清单、指纹与凭据遮蔽边界](../omp-config/config-key-census.md)
- [OMP 上下文压缩策略与 `history://` URI](../omp-config/compaction-methods-and-history-uri.md)
- [SystemOne 路由、判别链路与 OMP 配置](../copilot-gateway/systemone-route-judge-chain-and-omp-config.md)
