# Gemini 网页池反代项目对照与工具调用机制

> Sources: GitHub API 仓库元数据（stars/forks/language/pushed_at），2026-12-02 快照；各仓库 README 与源码直读——HanaokaYuzu/Gemini-API、Mag1cFall/Gemini-Web2API、FarisHijazi/gemini-web-api、Sophomoresty/gemini-web2api、zexadev/gemini-web2api-go、Nativu5/Gemini-FastAPI、ntthanh2603/gemini-web-to-api、foxhui/WebAI2API、CJackHwang/AIstudioProxyAPI、Mag1cFall/AIStudio2API，2026-12-02
> Raw: [Gemini 网页池反代项目对照：星标、认证方式与工具调用实现](../../raw/ai-coding-agents/2026-12-02-gemini-web-reverse-proxy-ecosystem.md)
> Updated: 2026-12-02

## Overview

把 Gemini 网页会话转成标准 API 的项目分属两个额度池：`gemini.google.com` 聊天池与 AI Studio 网页池。聊天池的八个项目里，没有一个能在协议层提供 function calling——网页端本身没有这个能力，所有工具调用都是让模型按约定格式吐 JSON 再解析。选型的关键因此不在「有没有工具调用」，而在多账号、出口稳定、多轮续接和解析失败后的补救。

## 两个池子，十条项目

聊天池（`gemini.google.com`）：HanaokaYuzu/Gemini-API（3873 星，库）、Sophomoresty/gemini-web2api（3660，单文件 Python）、foxhui/WebAI2API（1434，浏览器驱动）、zexadev/gemini-web2api-go（1121，单二进制）、Nativu5/Gemini-FastAPI（724）、ntthanh2603/gemini-web-to-api（710）、Mag1cFall/Gemini-Web2API（179）、FarisHijazi/gemini-web-api（9）。

AI Studio 池：CJackHwang/AIstudioProxyAPI（2533，Playwright + Camoufox）、Mag1cFall/AIStudio2API（1283，MakerSuite RPC）。这一池的 `GenerateContent` RPC 原生支持函数与 Google 工具，比聊天池的提示词模拟可靠，代价是要过 BotGuard（Camoufox 或 SpiderMonkey）。

## 认证与运行时依赖

三种认证形态：网页 Cookie（`__Secure-1PSID` / `__Secure-1PSIDTS`，多数项目）、浏览器自动化（Camoufox / Playwright 驱动真实页面）、扩展驱动（FarisHijazi 的 `chrome` 后端让扩展操作已登录标签页，经 WebSocket 转发）。

Cookie 形态在运行时不需要浏览器，但 Cookie 会过期；Chromium 的 Device Bound Session Credentials 会让 Cookie 只存活数小时，Gemini-API 建议改用 Firefox 取。浏览器形态没有过期问题，但必须常驻浏览器进程。

## 工具调用：聊天池全是提示词级

聊天池的约定格式分两派：

- **代码块派**：要求模型输出 ` ```tool_call {"name":…,"arguments":{…}}``` `，正则提取。Sophomoresty 与 zexadev 都是这个形状；zexadev 在 README 里直说「不是真协议层」，`tool_choice: required` 也只加强制措辞，模型仍可能直接作答。
- **单 JSON 派**：要求模型只回一个 JSON 对象，内含 `tool_calls` 数组。ntthanh2603 用 `"tool_calls"\s*:` 定位并按 schema 校验必填项；Nativu5 在回复完整后校验，调用了未提供的工具返回 502；Mag1cFall 解析失败时换账号重试。

HanaokaYuzu/Gemini-API 与 foxhui/WebAI2API 不提供工具调用——前者是库，后者只做聊天格式转换。

AI Studio 池是例外：`GenerateContent` 的 RPC 原文包含「文本、思考、函数、Google 工具」，这一侧的函数调用来自上游协议，不是提示词模拟。

## 排序（面向 agentic 用途）

判据权重：工具调用可靠性 > 多轮与状态 > 多账号与出口稳定 > 维护活跃度 > 星标。

1. zexadev/gemini-web2api-go——Cookie 池、每账号粘住出口、服务端多轮续接、MCP server，当天仍在推送，README 记录了大型系统提示冲掉工具指令的修复。
2. Nativu5/Gemini-FastAPI——继承最成熟的 `gemini_webapi` 核心，多账号各配代理，工具校验明确。
3. ntthanh2603/gemini-web-to-api——工具调用有 schema 校验与嵌套误匹配拒绝，三协议齐全。
4. Mag1cFall/Gemini-Web2API——四协议、失败换账号重试，但星标低。
5. Sophomoresty/gemini-web2api——星标最高的一批里唯一三个月未更新的，单轮、工具仅正则。
6. HanaokaYuzu/Gemini-API——核心最成熟，但只是库。
7. foxhui/WebAI2API——无工具调用，价值在 `/v1/cookies` 续登。
8. FarisHijazi/gemini-web-api——扩展后端思路独特，9 星无验证。

## 负结果与边界

页面加载阶段捕获到的 clients6 家族域名只有 `waa-pa`、`ogads-pa`、`signaler-pa`，没有 `geminiweb-pa.clients6.google.com`（生成通道）也没有 `alkalimakersuite-pa.clients6.google.com`（AI Studio）。前者只在代理协议文档里出现，真实页面发消息时是否触发未测；后者与 `gemini.google.com` 无关。

全部项目都靠网页 Cookie 或浏览器会话访问消费者服务，属第三方软件访问，许可需按各自服务条款判断；Antigravity 条款只约束 Antigravity。

## See Also

- [Google Gemini API CLI 与 AI Pro 四池 Neon 渠道](google-gemini-api-cli-and-neon-channels.md) — 四个额度池的归属与官方 API key 通道
- [Antigravity 第三方客户端政策、执行范围与计费边界](antigravity-third-party-policy.md) — 条款边界与封禁先例
