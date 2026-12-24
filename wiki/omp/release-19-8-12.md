# OMP 19.8.12 版本综述：文本工具调用默认关闭、跨仓编辑隔离、steeringTarget 切为 aside 与扩展加载收口

> Sources: `can1357/oh-my-pi` GitHub Release（`v19.8.12` 2026-12-23，经 `info-tracker` 2026-12-24 采集）；本机 `.agents/skills/omp-configs` 配置快照核查（2026-12-24）
> Raw: [OMP `v19.8.12` 发布说明摘录](../../raw/omp/2026-12-24-omp-release-19-8-12.md); [OMP `19.8.11 → 19.8.12` 配置与交互面增量摘录](../../raw/omp-config/2026-12-24-omp-19-8-12-config-delta-and-local-apply.md)
> Updated: 2026-12-24

## Overview

`v19.8.12`（`2026-12-23T16:37:22Z`）围绕三条主线演进：将模型以纯文本写出的工具调用与行内编辑恢复默认改为关闭并收紧单次编辑的同仓隔离；将 `steeringTarget` 默认值从 `steer` 翻为 `aside`；以及为 `omp auth-broker`、`omp auth-gateway` 与 `omp plugin doctor` 补齐按需扩展加载和错误隔离，同时落地服务端托管上下文感知、Antigravity CLI 一次性进程回收与多处签名代理修复。配置总键数由 `721` 增至 `725`（新增 4 项、移除 0 项、指纹变化 3 项），内置斜杠命令由 `95` 条增至 `96` 条（新增 `/text-tools`）。

## 破坏性变更与安全收口

- **纯文本工具调用与行内编辑恢复默认关闭**（`@oh-my-pi/pi-agent-core`、`@oh-my-pi/pi-ai`、`@oh-my-pi/pi-coding-agent`）：
  - 底层默认忽略 `dialect` 与 `dialectResolver`，并拒绝执行模型以纯文本写出的工具调用与行内编辑载荷（默认按失败的工具调用上报），防范文件、网页或图片中的内容诱导模型伪造调用。底层 `textToolCalls` 也支持传函数按模型判定，`textCallLacksIntent` 可在开启状态下继续拒绝单次缺失意图的调用。
  - 首次触发文本调用时，OMP 展示模型尝试执行的动作并询问是否为该模型永久开启（持久化至新增配置 `tools.textToolCallModels`），后续可通过新增命令 `/text-tools`（子命令 `on` / `off` / `reset` / `status`）修改。只要该模型此前已发起过常规原生工具调用，就直接拒绝而不弹窗询问；OpenAI、Anthropic、Google、DeepSeek、Moonshot、Kimi Code 与 xAI 自有 API 等已知支持原生工具调用的宿主机永不运行或提示开启，且忽略行内 `tools.format` 取值。
  - 开启 intent tracing 时，缺失工具所要求 `intent` 的文本调用即使已授权也会被拒绝；无原生工具支持的模型在用户明确允许前不具备工具。可在全局设置 `tools.textToolCalls: true` 对其他宿主机放行，或显式设为 `false` 静默拒绝不再询问；项目级配置禁止开启该项。`edit.recoverInlineEdits` 同步跟随新标签 `Dangerously Enable In-Band Text Tool Calls`（详见 [OMP 19.8.12 配置与交互面变化](../omp-config/release-config-changes-19-8-12.md)）。
- **单次 `@@` / magic edit 同仓隔离**：单次 `@@` 或 magic edit 调用中的所有文件现在必须位于同一个仓库，防止复制进编辑载荷的文本把修改重定向到 home 目录、其他项目或 git hook；跨仓修改须拆分为独立调用。
- **Marketplace `sha` pin 防分支名欺骗**：修复按 `sha` 锁定插件时，若插件仓库存在与该 SHA 同名的分支可能检出不同代码的安全缺陷（与 `CVE-2026-86063` 同类）；现在 `sha` 必须为完整 commit SHA，且未检出精确目标 commit 时安装直接失败。

## 默认交互变更与扩展加载治理

- **`steeringTarget` 默认切为 `aside`**：agent 运行期间按回车提交的消息默认改由每次 run 独立的旁白会话即时作答，仅将需要主 agent 行动的请求转发为 steering 消息。
- **`omp auth-broker` 与 `omp auth-gateway` 扩展按需加载与容错**（`#23405`）：两者现支持在 `config.yml` 中配置 `auth.broker.extensions` / `auth.gateway.extensions`（均默认 `false`）或通过命令行 `-e` 与 `--no-extensions` 控制扩展 provider 发现；损坏的扩展告警跳过，`oauth.modifyModels` 异常输出、扩展凭据源格式错误的登录或扩展 usage provider 抛错均不再中断进程或遮蔽其他 provider。
- **`omp plugin doctor` 扩展加载检查**（`#23995`）：通过 `plugins.doctor.loadExtensions: true` 或 `--load-extensions` 按需检查已启用的 npm、git 或 linked 插件扩展是否加载失败（例如导入 `@earendil-works/pi-tui`）。
- **网关与扩展路由修复**：`omp auth-gateway` Responses 端点现接受 `stream`、`store`、`parallel_tool_calls`、`previous_response_id`、`service_tier` 为 `null` 而不再报 400（`#23951`）；`/v1/pi/models` 保留 Devin priority-lane 使网关转发的 Devin 模型恢复 `/fast`（`#23846`）；`--model provider/id:level` 支持扩展注册的模型（`#23987`）；扩展 web search hooks 不再因内置 grounding 不支持自定义 API 而被跳过（`#23414`）；Fireworks Nexus 上带日期后缀的 DeepSeek V4.1 Flash 快照（`deepseek-v4.1-flash-1214`、`-1017` 及 `-flex` / `-ultrafast` / `-us` 通道）恢复思考力度选择器（`#23955`）。

## 上下文管理、传输代理与稳定性修复

- **服务端托管上下文与历史重建重试上限**（`#22321`）：provider 可声明哪些会话在服务端压缩并上报服务端实测上下文占用，在请求被拒后触发历史压缩；若服务端仍有足够余量，OMP 不再仅因本地转录体积大而触发压缩或切换模型；当 provider 拒绝历史重建时，OMP 最多连续尝试压缩两次，仍失败或压缩无效则直接停止，不切模型也不静默继续。
- **Antigravity CLI 一次性进程回收**（`#23786`）：压缩摘要、分支摘要以及 annotate 摘要、会话标题、commit 信息、图片问答、记忆提取等一次性请求结束后，不再残留 Antigravity CLI 进程及其会话文件，同时保留普通对话的已存会话。
- **签名代理与压缩修复**：修复 Anthropic 兼容签名代理下回复引用推理标签或编辑头导致卡死 HTTP 500（`#23978`）、shake 或 Spotlight 改写前文导致前缀绑定 Claude 会话反复 HTTP 400（`#23906`）、shake 缩短回复未同步丢弃带签名空 thinking 导致反复 HTTP 500（`#23979`，`ShakeConfig.thinkingSavings` 返回 `undefined` 保留、返回 `0` 丢弃）以及 Gemini 推理提及隐藏密文后报 HTTP 400 `missing a thought_signature`（`#23977`）；修复 smolscan 压缩下 `@smol` 失败被静默吞掉的问题（`#23773`）；修复 Ollama 结构化工具调用跨轮复用 ID 及 snapcompact 全局按 ID 错配问题（`#23520`）。
- **持久化、守护进程与运行体验修复**：`history.db` 写入时若仅 `history.db-wal` 损坏，保留既有已保存提示词（`#24012`）；等待额度重置的会话与自动压缩在其他账号（含其他 omp 进程）登录后数秒内恢复（`#24007`）；修复 mise 托管 Node 下全局 npm 安装执行 `omp update` 误升级 Node 的问题（`#23993`）；`pi-natives` 修复禁止创建 Unix socket 的 Linux 沙箱中保存设置与会话报 `Operation not permitted`（`#23983`）；`pi-mnemopi` 修复恢复 embedding 重建时压垮 worker 反复超时，改为每批完成后即保存（`#23911`）；`pi-utils` 的 `materializeString` 保持 ASCII 与 Latin-1 为 8-bit，将截断工具输出与原始 SSE 调试行的驻留内存减半（`#23526`）；守护进程遵循 `OMP_DAEMON_IDLE_GRACE_MS`（`-1` 永不空闲退出，`0` 保持 `3 s` 默认，`#23847`）；暂停 goal 不再触发隐藏 todo 提醒重启 agent（`#22752`）；Tern 修复折叠 aside/`/btw` 省略号与代码块渲染、`/git` 输入框失焦（`#23900`）、`/pause` 结算状态（`#23897`）与压缩时消息瞬时重影（`#23866`）。

## See Also

- [OMP 19.8.10–19.8.11：Fireworks Nexus 与 Kimi K3.2 Flash、`/btw` 主动建议与 Prompt Cache 保护](release-19-8-10-to-19-8-11.md)
- [OMP 19.8.0–19.8.2 版本综述：Stencil 体系、`tools.textToolCalls`、`steeringTarget: aside` 与 MCP 命名空间](release-19-8-0-to-19-8-2.md)
- [OMP 19.8.12 配置与交互面变化（相对 19.8.11）及本机切换与闭环](../omp-config/release-config-changes-19-8-12.md)
- [OMP Auth Broker 与 Gateway](../omp-auth/auth-broker-gateway.md)
