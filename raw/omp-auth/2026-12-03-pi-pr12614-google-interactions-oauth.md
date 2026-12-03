# 上游 pi PR #12614 与 Google Interactions 每用户配额通道源码摘录

> Source: `earendil-works/pi` PR #12614（`google-ai-plan` 分支 `google-ai-ultra.ts` 与 `google-interactions.ts`），`can1357/oh-my-pi` 提交 `3c7c414`（2026-11-27）与 `b883264`（2026-12-03），2026-12-03 直读
> Collected: 2026-12-03
> Published: 2026-12-03

## 1. 上游 `earendil-works/pi#12614` 登录与授权机制

PR #12614（`https://github.com/earendil-works/pi/pull/12614`，分支 `google-ai-plan`，状态 draft）提供 Google AI Ultra 套餐登录，源码位于 `packages/ai/src/auth/oauth/google-ai-ultra.ts`、`packages/ai/catalog/providers/google-ai-ultra.ts` 与 `packages/ai/src/providers/google-ai-ultra.ts`。

客户端归属与审批要求：源码注释写明 `Not part of builtinProviders(): Google approves each app's client separately, so an app must register its own`。每个接入应用必须自行注册 Google Desktop app 类型的 OAuth 客户端，并单独获得 Google 对 AI Ultra 套餐的批准；`pi` 不内置客户端，由接入方将 `clientId` 与 `clientSecret` 传入 `googleAiUltraProvider(client)`。未获批的客户端在授权页会显示 `This app is blocked`。

登录与令牌绑定流程：

- 浏览器授权加本地回环回调：在 `127.0.0.1` 随机端口接收 `code`，执行 PKCE 校验，并核对 ID token 的 issuer、audience 与 nonce。
- 刷新令牌绑定：Google 将 refresh token 绑定到本机生成的一对 P-256 密钥，后续每次刷新 token 均需附带 RFC 9449 DPoP 签名。
- 授权范围：`https://www.googleapis.com/auth/generative-language.peruserquota`。

## 2. Gemini API `google-interactions` 端点与模型目录

请求实现位于 `packages/ai/src/api/google-interactions.ts`：

```text
POST [https://generativelanguage.googleapis.com/v1beta/interactions:createPerUserQuota](https://generativelanguage.googleapis.com/v1beta/interactions:createPerUserQuota)
Authorization: Bearer <access token>
```

请求体设置 `store: false`、`stream: true`，每轮将完整历史按 `user_input`、`thought`、`function_call`、`function_result`、`model_output` 步骤重发；响应为 SSE 步骤流。

目录包含四个模型：Gemini 4 Hydrogen、Gemini 4 Neon、Gemini 4 Carbon、Gemini 3.5 Flash-Lite，按套餐额度计费，目录成本记为 0。

## 3. PR 评论与上线阻塞（2026-12-02 至 2026-12-03）

- 2026-12-02 至 2026-12-03 的评论显示，Google 侧登录被 `disabled_client` 阻断，上线推迟，只有早先登录过的账号仍可使用。
- 评论指出该配额与 Antigravity 额度分开计算并按天重置。
- 有用户在评论中询问 Google AI Pro 是否可用，截至 2026-12-03 无作者回复。

## 4. 与 Antigravity 的边界及 OMP 仓库现状

该通道直连 `generativelanguage.googleapis.com` 的 Gemini API，使用接入应用自己的 OAuth 客户端与 Google AI 套餐每用户配额，不调用 `agy` 二进制，不使用 Antigravity 凭据或 AGY 额度，目录中仅包含 Gemini 模型，不含 Claude 或 GPT 模型。

OMP 仓库（`can1357/oh-my-pi`）现状：

- 2026-11-27 提交 `3c7c414`（`https://github.com/can1357/oh-my-pi/commit/3c7c414`）新增 `google-interactions` API 及 `createPerUserQuota` 路径，并注明尚无内置 provider 使用。
- 2026-12-03 提交 `b883264`（`https://github.com/can1357/oh-my-pi/commit/b883264`）补回 RFC 9449 DPoP 实现。
- 代码搜索显示 `google-interactions` 已注册进 `register-builtins`，但仓库内没有使用它的内置 provider，也没有自带获批的 Google OAuth 客户端。
- 维护者未说明上述代码与所称“受支持的 Antigravity 替代方案”之间的关系；将其关联起来的仅为 Issue #21519 中的用户推测评论。

## 5. 证据边界

本次仅直读 `earendil-works/pi` `google-ai-plan` 分支源码、`can1357/oh-my-pi` 提交记录与 PR 评论；未核实 Google 实际批准了哪些第三方客户端，也未验证 Google AI Ultra 以外套餐的可用模型范围。
