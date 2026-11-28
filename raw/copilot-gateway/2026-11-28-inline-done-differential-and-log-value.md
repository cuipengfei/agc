# inline.done 的真实接收差分、自然日志与失败日志价值评估

> Source: microsoft/vscode-copilot-chat 官方源码与 microsoft/vscode Issue #277422；本机 copilot-api 源码、真实 HTTP 手动验收及 tmux 日志；同一会话用户反馈与验证结果
> Collected: 2026-11-28
> Published: Unknown

## 官方发送代码

官方 `src/extension/conversation/vscode-node/userActions.ts` 在用户接受或撤销 inline 编辑后构造：

```ts
const sharedMeasures: TelemetryEventMeasurements = {
  selectionLineCount: selection ? Math.abs(selection.end.line - selection.start.line) : -1,
  wholeRangeLineCount: wholeRange ? Math.abs(wholeRange.end.line - wholeRange.start.line) : -1,
  editCount: editCount > 0 ? editCount : -1,
  editLineCount: editLineCount > 0 ? editLineCount : -1,
  isNotebook: isNotebookDocument,
  problemsCount: diagnosticsTelemetryData?.fileDiagnosticsTelemetry.problemsCount ?? 0,
  selectionProblemsCount: diagnosticsTelemetryData?.selectionDiagnosticsTelemetry.problemsCount ?? 0,
  diagnosticsCount: diagnosticsTelemetryData?.fileDiagnosticsTelemetry.diagnosticsCount ?? 0,
  selectionDiagnosticsCount: diagnosticsTelemetryData?.selectionDiagnosticsTelemetry.diagnosticsCount ?? 0,
};

const accepted = (kind === InteractiveEditorResponseFeedbackKind.Accepted) ? 1 : 0;
this.telemetryService.sendMSFTTelemetryEvent('inline.done', sharedProps, {
  ...sharedMeasures, accepted
});
this.telemetryService.sendGHTelemetryEvent('inline.done', sharedProps, {
  ...sharedMeasures, accepted
});
```

来源：

- https://github.com/microsoft/vscode-copilot-chat/blob/main/src/extension/conversation/vscode-node/userActions.ts#L476-L510
- https://github.com/microsoft/vscode-copilot-chat/blob/main/src/platform/telemetry/common/baseTelemetryService.ts
- https://github.com/microsoft/vscode-copilot-chat/blob/main/src/platform/telemetry/common/ghTelemetrySender.ts

官方随后还发送 `inlineConversation.accept` 或 `inlineConversation.undo`。当前本机 `schedulePostResponseEvents()` 在成功响应后的定时器中发送合成 `accepted: 1`，再发送已有的 `inlineConversation.accept`。

VS Code Issue #277422 标题为「Telemetry event `inline.done` isn't send for v2 inline chat sessions」，创建于 2025-11-14，状态 CLOSED / COMPLETED。维护者于 2025-11-18 回复：「I can see the inline.done event -> adding verified label」。https://github.com/microsoft/vscode/issues/277422

## 真实 HTTP 探针的方法与边界

用户明确授权真实 HTTP 遥测定位，未授权业务发送调整、部署、重启、推送或模型生成。探针使用 4142 实例的账户，在独立 Bun 进程中通过 token exchange 取得实际 `endpoints.telemetry`，不打印凭据。遥测 POST 的目标为 `https://telemetry.business.githubcopilot.com/telemetry`，没有模型生成请求。

探针只捕获未修改 `schedulePostResponseEvents` 生成的 envelope，然后用原 `fetch` 发送 baseline 与 `inlineConversation.accept` control。之后在同账户、同 headers、同业务载荷下，一次只修改一个变量。保存的 envelope 已把账户、机器、设备、会话、请求、消息标识替换为 `[REDACTED]`；私有原始请求文件已删除。

## baseline 的脱敏载荷与原始回执

baseline 包含四个 tags 和当前公共属性，事件部分为：

```json
{
  "name": "copilot-chat/inline.done",
  "properties": {
    "common_extname": "copilot-chat",
    "common_extversion": "0.72.0",
    "common_vscodeversion": "1.144.0",
    "common_vscodesessionid": "[REDACTED]",
    "common_vscodemachineid": "[REDACTED]",
    "client_machineid": "[REDACTED]",
    "client_deviceid": "[REDACTED]",
    "client_sessionid": "[REDACTED]",
    "common_uikind": "desktop",
    "common_remotename": "none",
    "common_isnewappinstall": "",
    "editor_version": "vscode/1.144.0",
    "editor_plugin_version": "copilot-chat/0.72.0",
    "sku": "copilot_for_business_seat_quota",
    "copilot_trackingId": "[REDACTED]",
    "unique_id": "[REDACTED]",
    "conversationId": "[REDACTED]",
    "requestId": "[REDACTED]",
    "languageId": "markdown",
    "replyType": "inlineEdit",
    "command": "inline"
  },
  "measurements": {
    "timeSinceIssuedMs": 6967,
    "accepted": 1,
    "editCount": 3,
    "editLineCount": 33
  }
}
```

真实响应（headers 按 fetch 返回形式，request ID 另行脱敏）：

```json
{
  "status": 200,
  "headers": {
    "content-length": "62",
    "content-security-policy": "default-src 'none'; sandbox",
    "content-type": "application/json",
    "date": "Sat, 28 Nov 2026 11:23:45 GMT",
    "server": "github.com",
    "strict-transport-security": "max-age=31536000",
    "x-content-type-options": "nosniff",
    "x-frame-options": "DENY",
    "x-github-backend": "Kubernetes",
    "x-github-edge-region": "iad",
    "x-github-request-id": "<REQUEST_ID>",
    "x-xss-protection": "0"
  },
  "body": {
    "itemsReceived": 0,
    "itemsAccepted": 0,
    "appId": null,
    "errors": []
  }
}
```

成功对照 `inlineConversation.accept` 的完整响应 headers 具有相同的其余字段，但 `content-type` 为 `application/json; charset=utf-8`，body 为：

```json
{"itemsReceived":1,"itemsAccepted":1,"appId":null,"errors":[]}
```

## 单变量对照结果

全部请求 HTTP 200、`errors: []`：

| label | 唯一改动 | itemsReceived / itemsAccepted | content-type |
|---|---|---:|---|
| baseline-repeat | 无 | 0 / 0 | application/json |
| baseline-name-only（两次） | `inline.done` 改为 `inlineConversation.accept` | 1 / 1 | application/json; charset=utf-8 |
| baseline-plus-seven-measurements | 仅补七个官方数值字段 | 0 / 0 | application/json |
| control-name-only | 原样 accept control 改为 `inline.done` | 0 / 0 | application/json |
| accepted-event-control | 原样 accept control | 1 / 1 | application/json; charset=utf-8 |

补齐字段为 `selectionLineCount`、`wholeRangeLineCount`、`isNotebook`、`problemsCount`、`selectionProblemsCount`、`diagnosticsCount`、`selectionDiagnosticsCount`。实验沿用官方无范围与无诊断值：行数为 -1，诊断数量为 0。

这些字段描述选择范围行数、是否 Notebook 和诊断数量，不包含代码内容、诊断代码正文或工作区文件。结果支持「事件名影响当前接收分支」的判断；服务端具体筛选规则未从公开资料取得。Content-Type 的差异属于本轮观测，不作为普遍协议规则。

用户随后明确表示「业务修改建议是停止向该 GitHub 通道发送 inline.done；not yet」，未执行该调整。

## 重启后的自然流量

统计区间为 2026-11-28 18:58 重启至 19:37 日志快照，包含监听开始前的认证日志。tmux session 为 `copilot-20261123-194505-9028`，pane `%0` 对应 4142，pane `%4` 对应 4145。

当前代码共有 19 种事件。以下数字是日志中最后一次打印的 count；代码在每种事件第 1 次成功及每 10 次成功打印，`initTelemetry()` 会清空计数，因此它们是下限而非精确累计。

| 事件（省略 copilot-chat/ 前缀） | 4142 | 4145 |
|---|---:|---:|
| request.sent | 成功，10 | 成功，20 |
| response.success | 成功，10 | 成功，20 |
| response.error | 未出现 | 未出现 |
| auth.new_token | 未出现 | 成功，1（启动监听前） |
| panel.edit.feedback | 成功，10 | 成功，20 |
| edit.hunk.action | 成功，10 | 成功，20 |
| vscode.editTelemetry.codeSuggested | 成功，10 | 成功，20 |
| vscode.editTelemetry.codeAccepted | 成功，10 | 成功，20 |
| panel_request | 成功，10 | 成功，20 |
| copilot/ghostText.shown | 成功，10 | 成功，20 |
| copilot/ghostText.accepted | 成功，10 | 成功，20 |
| conversation.message | 成功，10 | 成功，30 |
| editingSession.message | 成功，10 | 成功，10 |
| inlineConversation.message | 成功，10 | 成功，20 |
| inlineConversation.accept | 成功，10 | 成功，20 |
| inline.done | 零接受，14 条 warning | 零接受，22 条 warning |
| conversation.acceptedCopy | 成功，1 | 成功，1 |
| conversation.acceptedInsert | 成功，1 | 成功，1 |
| conversation.appliedCodeblock | 成功，1 | 成功，1 |

`auth.new_token` 使用独立 30% 采样。4145 同期有一次 ECONNRESET 和五次 EPROTO 导致 `/v1/responses` 返回 500；这些异常经过 `fetchUpstreamWithLifecycle()`，在 `createHttpResponses()` 等待上游响应时提前退出。当前 `trackResponseError()` 在取得响应后的 `!response.ok` 分支才调用，所以六次失败没有生成 `response.error`。另有一次等待响应头超时导致 `/v1/chat/completions` 返回 504。

因此：已出现的事件里，`inline.done` 是唯一持续零接受者；`response.error` 还存在网络失败未进入该事件的观测缺口。两类问题分开记录。

## 失败响应与增强日志的价值

响应 body 给出接收/接受数量，`errors` 为空。headers 的 `x-github-request-id` 可以供服务端定位请求；本次没有详细拒收原因。

曾临时修改四个文件，让失败日志增加 HTTP 状态、received/accepted、服务端 request ID、脱敏 errors 和 512 字符非 JSON 摘要，并区分 `not received` 与 `rejected`。当时的遥测相关测试为 158 pass、0 fail，typecheck 和目标 ESLint 通过，隔离日志冒烟也打印了预期内容。

用户看到近乎真实的输出后反馈：

> nope, that does not really add value, agree ?

随后用户要求：「in that case we do not need the code changes ? revert them if agree」。助手同意这些日志没有为本次 `errors: []` 的拒收提供新原因，使用文件编辑工具手动撤销 `src/services/telemetry/telemetry.ts`、`tests/telemetry.test.ts`、`src/services/telemetry/AGENTS.md`、`docs/local-features.md` 中的本次修改，没有用 Git 回滚，也没有触碰用户的 `.scratch/gemini-copilot-cache-breakpoints/`。

撤销后执行 `bun run test tests/telemetry*.test.ts`：5 个文件 153 pass、0 fail、1420 次断言；`bun run typecheck` 与目标文件 ESLint 通过。发送行为调整仍未实施。

## 证据保存

- 脱敏原样 envelope 与响应：`/tmp/copilot-inline-telemetry-Q4vf6z/report.redacted.json`
- 五次单变量对照：`/tmp/copilot-inline-telemetry-Q4vf6z/differential.redacted.json`
- 重启后逐条遥测日志与计数：会话脱敏产物 `local://telemetry-restart-coverage.json`

三个临时探针脚本、私有原始请求文件和临时原始 pane 快照已清理。原始 tmux scrollback 保留在用户实例中，未写入本 raw 文件。
