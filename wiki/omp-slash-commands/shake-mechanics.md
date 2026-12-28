# OMP Shake 机制：外科式上下文裁剪

> Sources: OMP upstream source code（本地树 HEAD 73a11421fe，v18.2.11-58）；`@oh-my-pi/pi-coding-agent` 与 `@oh-my-pi/pi-ai` 18.18.3 源码；`copilot-api` 源码；OpenAI Reasoning 指南与 Responses API 参考；OMP 19.4.8 的 `shake.ts`／`reconcile.ts`／`session-maintenance.ts` 直读与 `bun` 合成的 `planTurn` 重现，2026-12-08；`@oh-my-pi/pi-coding-agent` 19.8.15 `shake.ts` 四档递进与 `/compact shake` 预算差异源码直读与本机配置核对，2026-12-29
> Raw: [Compaction 阈值与 Shake 机制源码取证](../../raw/omp-config/2026-10-01-compaction-threshold-and-shake-mechanics.md); [OMP /shake thinking 保留提示与 Responses 原生重放取证](../../raw/omp-slash-commands/2026-11-09-omp-shake-thinking-and-responses-replay.md); [Argon 掉点字节级取证（含 shake 与保温器交互）](../../raw/prompt-caching/2026-11-28-argon-cache-drop-byte-forensics.md); [/shake 触发 antigravity-cli 账本失配与截断](../../raw/omp-auth/2026-12-08-omp-shake-antigravity-ledger-reseed-and-truncation.md); [OMP `/compact` 六选项、smolscan 机制与 shake 四档递进源码取证](../../raw/omp-config/2026-12-29-compact-smolscan-spotlight-and-shake-tiers.md)
> Updated: 2026-12-29

## 结论

shake 不调用 LLM，按区域把重内容替换成占位符（`[shaken ~N tokens — recover: artifact://…]`，原文写入 artifact 可回收）。对话散文骨架完整保留；被裁的是 tool result 正文和消息文本里的大块代码/XML。

## 裁剪对象（collectShakeRegions）

1. **Tool result 正文**：整体替换为占位符。跳过：受保护工具（skill、skill read、artifact recovery 读取）、已 prune 的、`isError` 的。
2. **消息文本中的大块**：user / developer / assistant / custom 消息的 text 里，≥400 token（`fenceMinTokens`）的 fenced code block 与顶层 XML 段。块外文字原样不动。

边界：

- 最近 `protectTokens` 的上下文整体保护（自动档 16000、手动 `/shake` 档 4000、rescue 档 0）。
- `useless === true` 且非错误的 tool result 即使在保护窗内也照裁。
- `toolCall` 块永远不碰，call/result 配对保持完整；区域不跨消息边界。
- 最近一次 compaction boundary 之前的 entry 跳过（那些内容已被摘要取代）。
- XML 检测保守：只认小写标签名的顶层段，大写/混写忽略。
- 总节省估计低于 `minSavings`（自动档 4000）时整体 no-op。

两类区域的落写方式不同：`toolResult` 区域把占位符写进结果正文并给消息打 `prunedAt`（`shake.ts:445`）；块区域只在文本块内做字符串替换（`shake.ts:448-464`），不设任何标记。以消息指纹对账的有状态 provider 只认前一类改写：OMP `antigravity-cli` 的 `holds()`（`reconcile.ts:117-130`）放行带 `prunedAt` 的 `toolResult` 与图片预算裁剪，块替换或 `thinking` 删除会让它判为历史不符，进而退回全量重放（详见 [OMP antigravity-cli ACP provider](../omp-auth/antigravity-cli-acp-provider.md)）。

## 三档预设

| 预设 | 用途 | protectTokens | minSavings | 保护工具 |
|---|---|---|---|---|
| DEFAULT | 自动 shake | 16000 | 4000 | skill、skill read、artifact recovery |
| AGGRESSIVE | 手动 `/shake` | 4000 | 0 | skill、skill read |
| RESCUE | 压缩死路自救 | 0 | 0 | 同 AGGRESSIVE + artifact recovery |

手动档保留 4000 尾部是为不撕掉 agent 正在用的 tool result（issue #7776）。

## 变体与对比

`/shake` 三种模式：elide（默认）/ images / thinking，均无 LLM 调用。

与 compact 对比：shake 按区域撕重内容、骨架（全部对话文字）留着；compact 把旧消息整体替换成 LLM 摘要，只留摘要加最近 `keepRecentTokens`（默认 20000）的原文。

`protectTokens: 16000` 与模型输出上限无关：该常量在 shake 引入提交（417a1a1d32，2026-05-31）中即为字面量，全仓库无从 `model.maxTokens` 派生的路径，提交记录未留取值理由。

## 带目标预算时的分级递进与预算差异（2026-12-29 补，2026-12-29 订正）

上面的「裁剪对象」与「三档预设」描述的是 shake 的区域选择规则与保护/节省阈值；当某次 shake 调用带了 `targetTokens`（目标预算）时，`pi-agent-core/src/compaction/shake.ts:132-261, 440-850, 984-1337` 的处理顺序不是对全部内容统一走完一档再统一走下一档，而是先铲除死重，再按**相关度分两轮**分别推进第二、三档，最后才视情况进入第四档：

1. **第一档——清理死重**：已被后续重复读取或编辑覆盖的旧文件读取结果、标记 `useless` 且非错误的工具结果，连同可释放的旧 `thinking` 块一并直接删除。
2. **第二、三档——先处理低相关内容，再处理高相关内容**：先把**低相关**的长工具结果/代码块压成「保留前 6 行 + 后 4 行 + 含 `error`/`fail`/diff 头/函数定义等关键信号的行，最多 20 行」的骨架（第二档），骨架仍放不下就整段折叠成一行 `[shaken ~N tokens — recover: local://...]`（第三档），紧接着把低相关的工具调用+结果配对也折叠；**只有这些都做完仍超预算**，才对**高相关**内容重复同样的「压骨架→整段折叠→配对折叠」流程。
3. **第四档——深度裁剪长文与放宽保护区**：前面各档做完仍超预算时，才裁剪较早轮次里超过 600 tokens 的长段聊天正文，并进一步放宽受保护尾部区域（始终保留最新用户消息和最后一次助手回复完整）。

**触发条件订正**：第四档（以及整个按相关度分级的第二、三档流程）**不是「仅手动 `/compact shake` 触发」**，而是只要这次 shake 调用带了 `targetTokens` 就会进入——这包括手动 `/compact shake`（`compaction.spotlightTargetTokens`，默认 64,000）、手动/自动的 `spotlight` 方式，以及**空闲（idle）自动触发的 shake**（源码同样对它套用 `{ ...AGGRESSIVE_SHAKE_CONFIG, targetTokens }`）。真正「不带目标预算、从不进入这套分级流程」的只有：不带预算的手动 `/shake`（默认 `elide`，走单独的无预算算法）、阈值/溢出触发的普通自动 shake（`DEFAULT_SHAKE_CONFIG` 无 `targetTokens`），以及压缩死路自救（`RESCUE_SHAKE_CONFIG`，同样无 `targetTokens`）。

`/shake`（默认 `elide`，无预算）走的是另一套更简单的算法：先铲除死重，`thinking` 块固定清除，其余候选按裁剪优先级排序后，排在后面（最不相关）的一截整体折叠/配对折叠，排在前面的一截压成骨架（放不下才改为折叠）——不涉及上面按相关度分两轮的第二/三/四档结构。

**配置可见性坑**：`compaction.spotlightTargetTokens` 是手动 `/compact shake`、`/compact smolscan` 与自动 `spotlight`/idle 场景共用的目标预算配置项，默认 64,000；在 TUI 设置界面里只有开启 Spotlight（`spotlightEnabled`）时才显示，未开启 Spotlight 的安装看不到这项设置，只能直接编辑 `~/.omp/agent/config.yml` 调整该值。

### thinking 与 images 的覆盖范围对照

| 项 | `/shake`（三个子命令） | `/compact shake`（固定走 `elide`） |
|---|---|---|
| `thinking`（思考块） | `/shake thinking` 专门删思考块；默认 `/shake`（`elide`）也会删可释放 token 的旧思考块 | 会删：第一档里紧跟纯垃圾之后、动任何工具输出之前即删除旧思考块 |
| `images`（图片块） | `/shake images` 专门移除图片块 | 不会删：`elide` 只处理文本块，含图片的工具结果保留图片块，也跳过成对折叠 |

想单独清图片只能跑 `/shake images`（或 `/drop-images`），`/compact shake` 清不掉图片。

## `/shake thinking` 的保留判定

v18.18.2 起，`thinking` 模式只删除请求会从 `content` 重建的那些轮次；请求会原生重放 `providerPayload` 的轮次保持原样，并单独计数。

汇总文案有三种形态，与 `ShakeResult` 的 `thinkingBlocksDropped`、`thinkingBlocksKept` 对应：

| 情况 | 文案 |
|---|---|
| 只删除 | `Dropped N thinking blocks from this session (~M tokens freed).` |
| 只保留 | `N thinking blocks were kept because removing them would not change what the model receives.` |
| 两者都有 | `Dropped ...; N thinking blocks were kept because ...` |

释放量后缀只在 `tokensFreed > 0` 时出现，因此只保留的运行永远不带该后缀。删除数为 0 时，TUI 把结果当作状态行输出，不重建聊天记录，也不改写会话条目。

自动上下文维护只调用 `elide`（`shake("elide")` 出现在 rescue 与自动压缩路径），`thinking` 模式只由手动命令触发。

### 判定分三层

1. `openAIResponsesReplaysNativeHistory(model, providerSessionState)` 读会话冷暖状态。只有 `openai-responses` 与 `openrouter` 两个 api 会查询状态；其余 api 直接返回 `true`（没有会话状态或 api 不符都按重放处理，这意味着 `/shake thinking` 对非 Responses api 不保留任何轮次）。
2. `replaysNativeResponsesHistory(message, model, { nativeHistoryReplay })` 先要求这一轮由同一个 api、同一个模型产生，再从 `providerPayload` 取 `openaiResponsesHistory` 载荷，并核对载荷里的 provider 与当前 provider 一致。载荷通过清理后仍有可重放条目，才算命中。
3. `replaysNativeResponsesTurn` 组合两步：暖会话直接命中；冷会话要求这一轮里没有字符串类型的 `id`、没有字符串类型的 `encrypted_content`（`null` 视为通过），且每个 `reasoning` 条目都带明文 `reasoning_text`。

这个函数是「唯一的重放决策」，请求构造、tokenizer 本地计数、上下文维护三处共用。请求构造器 `buildResponsesInput` 仍有两项自己的处理没有搬进该函数：补建被输出上限截断的工具调用，抑制清理后为空的轮次。因此判定函数描述的是分支条件，不等于整个构造流程。

### 会出现保留的模型

| api | 是否可能保留 | 依据 |
|---|---|---|
| `openai-responses` | 是，暖会话总是；冷会话看三条件 | 请求构造读取 `providerSessionState.nativeHistoryReplayWarmed`，成功响应后转暖 |
| `openai-codex-responses` | 是，有载荷就重放，没有冷热判断 | Codex 分支只按 `api` 与 `model` 匹配，命中即 `continue` |
| `openrouter` | 是，默认路由到 Responses | `PI_OPENROUTER_RESPONSES !== "0"` 时转入 `streamOpenAIResponses`；设为 `0` 改走 chat completions，不产生这种载荷 |
| `azure-openai-responses` | 否 | 请求端设 `nativeHistory: { replay: true }`，但该文件不写 `providerPayload`，没有可重放载荷 |
| 其他 api | 否 | 不产生 `openaiResponsesHistory` 载荷 |

### 冷会话的例外

两类宿主在首个请求前处于冷态：声明 `connectionBoundNativeHistory` 的宿主（目录里 `github-copilot` 为 `true`），以及任意宿主在 `close()` 之后到下一次成功响应之前。冷态下判定改为按三条件筛选，未通过的轮次回落到 `content` 重建，那些轮次的 thinking 块照常删除。原因写在判定函数注释里：部分后端把原生条目绑定到单条连接，GitHub Copilot 曾返回 `401 input item does not belong to this connection`。

### 保留的原因

这几轮请求本来就从 `providerPayload` 构造推理条目，`content` 里的 thinking 块不上线路。删掉它省不到线上 token，还会让 provider 的 prompt cache 前缀失配。这些块的 token 已经计费，删掉也不退。计数时用 `excludeEncryptedReasoning: true`，避免把加密推理算进释放量。

## OpenAI `reasoning` 条目与 OMP 本地 `thinking` 块

两者都描述模型的推理过程，数据表示不同。

OpenAI 文档里没有 `thinking` 这个条目类型。Responses API 返回 `type: "reasoning"` 条目，内含三类字段：`summary` 是推理摘要，`content`（可选）里是 `reasoning_text`，`encrypted_content` 是加密版 reasoning tokens。官方说明 reasoning tokens 不可通过 API 看到，但仍占用上下文窗口并按 output tokens 计费。`encrypted_content` 在无状态模式下（`store: false` 或 ZDR）默认返回，回传时服务端在内存里解密、用于生成下一轮、随后销毁。

OMP 把这一条拆成两份存放：`content` 里生成 `type: "thinking"` 块，文本取自 `summary`，没有摘要时取 `content[0].reasoning_text`，并把整个原生条目的 JSON 写进 `thinkingSignature`；`providerPayload` 里保存清理后的原生条目，保留 `id`、`summary`、`content`、`encrypted_content`。

因此删除 `content` 里的 thinking 块不会碰到原生条目里的密文，两者不是同一份数据。

## 与 copilot-api 条件剥除重试的边界

`copilot-api` 面对同一个上游错误，但位置在代理转发层，改写对象是请求 `input`。

首发原样转发。收到 `400 <= status < 500` 且 `error.message` 含 `belong`、同时请求里存在带 `encrypted_content` 的 `reasoning` 条目时，把每个 `reasoning` 条目改写为只保留 `id`、`type`、`summary`，重试一次，并按会话身份（identity、model、url、Authorization 散列、session token 散列）记入上限 1024 条的学习缓存。同会话后续请求在首发前就剥除。

两侧的因果是两个方向：

- OMP 保留本地 thinking 块这个动作不改变发往代理的请求。请求由 `providerPayload` 构造，`/shake thinking` 从不修改该字段。把同一轮的本地 thinking 强行删掉，发出的请求仍然一样，代理触发重试的条件也不变。
- 只有某轮不走原生重放、改由 `content` 重建时，删掉 thinking 块（连同其中的 `thinkingSignature`）才会改变实际请求，那一轮不再携带 `reasoning` 条目。

代理侧是否真的重试，取决于上游是否返回带 `belong` 的 4xx，与本地的保留或删除没有因果关系。

## 与缓存前缀的交叉影响（2026-11-28 补）

shake 原地改写消息内容，会让上游缓存前缀在改写处截断。

一次实测掉点从 102,728 tokens 降到 51,527 tokens：252 条消息的前 241 条逐字节相同，下标 241 的工具消息内容被替换为占位符，字节数从 294 变为 133。5 秒后的下一次请求恢复到 105,800 tokens。

115 条请求、110 组配对中有 4 次严重掉点，其中三次的首个不一致下标分别为 346、241、559，角色都是 tool、字段都是 `$.content`；另一次从 238,770 降到 0 的 451 条历史消息逐字节相同，与 shake 无关。

闲置压缩入口在裁剪前取消保温器，手动 `/shake` 与 `/drop-images` 没有这一步。缓存变更检测按对象引用比较，原地改写后两侧引用相同，因此检测不到变更，保温器可能继续按改写前的快照重放。该缺陷已作为上游 issue 提交，本地未打补丁。

## See Also

- [OMP 内置 slash 命令全量枚举](builtin-slash-commands.md) — /shake 行与十问补遗
- [OMP Compaction 阈值解析机制](../omp-config/compaction-threshold.md) — 何时触发自动压缩
- [OMP Advisor 上下文标记](../omp-config/advisor-context-markers.md) — advisor 侧 shaken 占位符与 evictStaleResults 的区别
- [OMP 缓存保温的调度、门槛与实测边界](../prompt-caching/omp-cache-warming-tuning.md)
- [OMP Smolscan 机制：小模型挑原文、程序剪原文](smolscan-mechanics.md) — 同样依赖 `local://` 找回、但调用小模型做选择的压缩方法
