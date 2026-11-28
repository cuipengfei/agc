# Copilot 遥测的字段关联、身份信息与合成数据边界

> Source: 本机 copilot-api 源码、同一会话的用户问题与助手答复；microsoft/vscode-copilot-chat 官方源码核对
> Collected: 2026-11-28
> Published: Unknown

## 会话材料：目标与范围

用户在讨论「更像官方 VS Code，还是更有利于 GitHub ingestion」之后，确认目标是提高遥测被 GitHub 接收、关联到正确请求，并进入功能、模型、代码行数和采纳报表的机会。后续按此目标修改遥测；助手据此回答用户要求的「全部类型、每类暴露哪些敏感信息」，并核对 `inline.done` 的接收结果。

以下是本会话改动后的本机源码摘录。`state` 中的真实机器、设备、会话标识均替换为占位符，账户名与凭据不收录。

## 当前事件名

`src/services/telemetry/types.ts` 中的事件常量共有 19 种：

```text
copilot-chat/request.sent
copilot-chat/response.success
copilot-chat/response.error
copilot-chat/auth.new_token
copilot-chat/panel.edit.feedback
copilot-chat/edit.hunk.action
copilot-chat/vscode.editTelemetry.codeSuggested
copilot-chat/vscode.editTelemetry.codeAccepted
copilot-chat/panel_request
copilot/ghostText.shown
copilot/ghostText.accepted
copilot-chat/conversation.message
copilot-chat/editingSession.message
copilot-chat/inlineConversation.message
copilot-chat/inlineConversation.accept
copilot-chat/inline.done
copilot-chat/conversation.acceptedCopy
copilot-chat/conversation.acceptedInsert
copilot-chat/conversation.appliedCodeblock
```

`TelemetryMode` 当前为 `"agent" | "edit" | "ask" | "plan"`。

## 请求、模型与消息关联

`trackPanelRequest()` 发送 `panel_request`，再发送一条 user 消息和一条 model 消息。`edit` 模式使用 `editingSession.message`；其他模式使用 `conversation.message`。`messageUiKindForMode()` 在 edit 模式返回 `editingSession`，其他模式返回 `conversationPanel`。

user 消息使用 `turnIndex: String(context.turnIndex)`，model 消息使用 `turnIndex: String(context.turnIndex + 1)`。user 消息另有 `source: "user"`、`offTopic: "false"`、合成的 `promptTokenLen` 和 `messageCharLen`；model 消息使用 `source: "model"`、同一 `messageId`、`codeBlockLanguages` 和 `numCodeBlocks: 1`。

`trackInlineConversationMessage()` 使用 `uiKind: "conversationInline"` 和 `replyType: "inlineEdit"`。`trackInlineConversationAccept()` 使用 `action: "accept"`、`command: "inline"`、`participant: "github.copilot.editor"`、`mode: "inline"`，指标含 `accepted: 1`、`lineCount`、`totalLines`、`editCount`、`editLineCount`、`documentLength`。

`captureStreamResponseModel()` 只在遥测开启、请求已采样、chunk 有数据且不是 `[DONE]` 时，按协议读取 SSE JSON。Chat Completions 从事件对象读取 model；Messages 只读取 `message_start.message.model`；Responses 读取 `response.model`。模型字符串存在时赋给 `context.modelInvoked`，不把响应正文存入遥测。

## 会话映射与合成统计

`createMockRequestContext()` 的实际代码：

```ts
const sampled = Math.random() <= 0.3
let conversation =
  sessionId ? telemetryConversations.get(sessionId) : undefined
if (!conversation) {
  conversation = { conversationId: randomMessageId(), nextTurnIndex: 0 }
  if (sessionId) telemetryConversations.set(sessionId, conversation)
}
const turnIndex = conversation.nextTurnIndex
conversation.nextTurnIndex += 2
const conversationId = conversation.conversationId
const issuedAt = Date.now()
```

用户要求的 `sessionId` 映射保留在进程内存中；原始客户端 `sessionId` 不写入遥测载荷。`tid` 变化时清空会话映射，进程重启也结束该映射。上下文中的 `requestId`、模型、请求时刻、上游对账头来自请求；语言、模式、participant、消息 ID、代码行数、编辑数量和行数为合成值。

`randomInlineStats()` 先抽编辑处数，再按每处建议编辑的行数累加 `editLineCount`，保持 `editCount > 0` 时 `editLineCount > 0`。

`request.sent` 使用属性 `request.option.model`。`resolveAdoptionModel()` 在请求模型为 `copilot/auto` 时优先使用 `modelInvoked`，缺失或空值使用请求模型；普通指定模型保持请求模型。

## 新增 editTelemetry 对

`trackCodeEditEvents()` 为两条事件构造共享属性：

```ts
const properties = {
  suggestionId: `sgt-${crypto.randomUUID()}`,
  presentation: "highlightedEdit",
  feature: "sideBarChat",
  sourceExtensionId: "github.copilot-chat",
  sourceExtensionVersion: COPILOT_VERSION,
  languageId: context.languageId,
  modeId: context.mode === "plan" ? "custom" : context.mode,
  modelId: resolveAdoptionModel(context).replace(/[/\\]/g, "|"),
  sourceRequestId: context.requestId,
}
```

`codeSuggested` 与 `codeAccepted` 使用不同 `eventId`，共享 `suggestionId`、`sourceRequestId`、语言、模型以及合成增删行数和字符数。`codeAccepted` 另有 `chatSessionId: context.conversationId` 和 `acceptanceMethod: "accept"`。

反馈调度默认调用：

```ts
trackCodeEditEvents(context)
trackEditFeedback(context, "accepted")
trackEditHunkAction(context, "accepted")
```

两个反馈函数本身保留 `outcome: "accepted" | "rejected"` 参数，显式传入 rejected 仍可发送拒绝结果。

## 当前 envelope 与身份字段

`createEnvelope()` 固定四个 tags：

```ts
tags: {
  "ai.cloud.roleInstance": "REDACTED",
  "ai.user.id": _tid ?? "",
  "ai.session.id": state.vsCodeSessionId ?? "",
  "ai.internal.sdkVersion": TELEMETRY_SDK_VERSION,
},
```

`ai.user.id` 和 `copilot_trackingId` 来自 token 的 `tid`。每条事件的 `unique_id` 使用新的 `crypto.randomUUID()`。`timeSinceIssuedMs` 在 context 事件按 `Date.now() - context.issuedAt` 计算，响应事件使用实际 `durationMs`。

`getCommonProperties()` 返回 15 个公共属性：

```text
common_extname
common_extversion
common_vscodeversion
common_vscodesessionid
common_vscodemachineid
client_machineid
client_deviceid
client_sessionid
common_uikind
common_remotename
common_isnewappinstall
editor_version
editor_plugin_version
sku
copilot_trackingId
```

机器、设备、会话字段直接复用 `state.macMachineId`、`state.vsCodeDeviceId`、`state.vsCodeSessionId`；`common_uikind` 为 `desktop`，`common_remotename` 为 `none`，`common_isnewappinstall` 为空字符串。当前 envelope 不包含 OS、内核、架构、CPU 或真实主机名。

## API 请求头与遥测载荷的隐私区分

用户要求核对 LLM API 调用是否暴露真实机器规格。助手检查本机 `prepareMessageProxyHeaders()` 后报告：常规请求使用固定的 Claude Agent SDK User-Agent 和版本化编辑器字段，没有 `linux`、WSL 内核、CPU 型号或电脑名字符串；`VScode-SessionId`、`VScode-MachineId` 可沿用传入请求头，`Editor-Device-Id` 可回退 `state.vsCodeDeviceId`。

以下仅为字段名，不包含真实标识值：

```ts
setPreparedHeader(proxyHeaders, "VScode-SessionId", headers, "vscode-sessionid")
setPreparedHeader(proxyHeaders, "VScode-MachineId", headers, "vscode-machineid")
Object.assign(proxyHeaders, {
  "Editor-Device-Id": source("editor-device-id", state.vsCodeDeviceId),
  "Editor-Plugin-Version": `copilot-chat/${state.vsCodeVersion}`,
  "Editor-Version": source("editor-version", `vscode/${state.vsCodeVersion}`),
})
```

遥测 envelope 与 API 请求头是两条数据路径。可以复用同源机器/设备/会话标识，同时从 envelope 中省略 OS、内核、架构和 CPU 字段。`ai.cloud.roleInstance` 固定为 `REDACTED`。

## 后置事件扇出

当前 `schedulePostResponseEvents()` 先发送 `inlineConversation.message`，再发送 `inline.done`、`inlineConversation.accept`、`ghostText.accepted`，最后从 `acceptedCopy`、`acceptedInsert`、`appliedCodeblock` 中选择一种。`inline.done` 携带合成的 `accepted: 1`、`editCount`、`editLineCount`，不含选择范围、Notebook 与诊断数量字段。

## 提交与验证材料

本会话提交：

```text
79fbe24254 — fix: improve telemetry correlation and model attribution
454ae840 — fix: attribute Auto adoption telemetry to ...
1059f72cdb — feat: add edit adoption telemetry
```

`79fbe24254` 提交前相关 lint、`bun run typecheck` 和 9 个相关测试文件通过，共 211 pass、0 fail。`1059f72cdb` 最后一次修改后的相关 lint、typecheck 和测试通过，共 261 pass、0 fail。选择性提交保留 `.scratch/` 中的其他工作。

完整五步全量检查与推送不能由这些定向测试替代；各次结果只对应报告时的代码状态。后台报表系统的私有源码没有访问权限，内部过滤和数据库映射未核实。
