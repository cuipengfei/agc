# Antigravity 条款改写：允许跨 harness 调用 AGY（2026-12-01）

> Source: Google Antigravity Additional Terms of Service（https://antigravity.google/terms/），2026-12-02 直读；Varun Mohan X 帖（https://x.com/_mohansolo/status/2127598572006744189），2026-12-02 直读页面正文；微信公众号「AI范儿」图文《谷歌宣布允许跨工具调用agy》，2026-12-01，二手来源；GitHub can1357/oh-my-pi PR 21239 / PR 21240 / Issue 20891 / Issue 19688，2026-12-02 直读
> Collected: 2026-12-02
> Published: 2026-12-01

## 1. 条款第 6 条现行原文（逐字）

> Do not abuse, harm, interfere with, or disrupt the Service. This includes, but is not limited to: (a) using entitlements or credentials (such as OAuth tokens) provided by the Antigravity service directly within third-party software, tools, or services outside the official Antigravity runtime; (b) modifying or bypassing the Antigravity runtime, or repurposing the Antigravity harness to act as a raw model proxy for an external agent loop or inference backend; or (c) sharing, pooling, or reselling individual entitlements across multiple users. However, running the unmodified Antigravity harness through its supported interfaces—such as wrapping it with a third-party UI (e.g., via agent client protocol), calling it as a tool or subagent from another harness, using the Antigravity CLI in headless mode, or configuring it through supported customization and extension mechanisms (such as custom agents, MCP servers, skills, rules, hooks, plugins, or supported prompt extensions)—is permitted. Violations may result in suspension of your Antigravity access with an appeal path for re-enablement. This will have no impact on your broader Google account.

同一页第 5 条关于数据使用的两句（本次同时核对）：

> Even when your Telemetry is toggled off, Google still uses your data to provide the service, process any feedback and help keep Antigravity safe.

> Google employees and contractors may access, view, review and use Interactions.

同页新增一段关于 AGY Skill 的免责：

> We may permit you to use our contextual auxiliary files that help the Service perform chain of thought and agentic tasks more effectively ("AGY Skill(s)"). We make no warranties or guarantees regarding the AGY Skills.

## 2. 宣布帖原文（逐字）

Varun Mohan（Antigravity 负责人），`https://x.com/_mohansolo/status/2127598572006744189`：

> Hey all, we heard your feedback that our previous Antigravity Terms of Service caused some confusion, so we've updated them to be more clear about what's acceptable use, including allowing developers to call the AGY harness from other harnesses. More importantly, we're being explicit that violations of these terms would only impact AGY access with an appeal path for reenablement. This will have no impact on your broader Google account.
>
> We want you to build amazing things with AGY and we hope this helps!

## 3. 与 2026-11-22 版本的差别

2026-11-22 采集的版本（见 `2026-11-22-antigravity-third-party-policy-enforcement.md`）把第三方访问整体列为违约，原文为「Using third party software, tools, or services to access the Service (e.g. using OpenClaw with Antigravity OAuth) is a breach of this Agreement」，后果「suspension or termination of your Antigravity and/or Gemini CLI accounts」。

现行版本把同一段拆成三层：三条禁止行为（凭证外借、改造/绕过运行时或当裸模型代理、共享拼池转售），一段明确允许（未修改 harness + 受支持接口），以及一句处置范围（只影响 Antigravity，带申诉恢复路径，不影响 Google 主账号）。

## 4. 二手来源：微信公众号图文

公众号「AI范儿」2026-12-01 发布的图文把新条款归纳为「3 条明确允许 + 3 条封号红线 + 兜底保障」，与官网原文一致。其配图引用的第 6 条在「calling it as a tool or subagent from another harness,」处用省略号截断，未列出后半段 `using the Antigravity CLI in headless mode` 与扩展机制清单。正文另点名 `cc-switch` 与 `Magpie`：切换正规 API key 无问题，抽取 AGY 订阅凭证做纯模型反代或拼池仍属禁止。

## 5. OMP 仓库的反应（2026-12-02 直读）

- **PR 21239**（作者 @jerryfane，状态 open，存在合并冲突）标题 `delegate subagents to the official Antigravity CLI`。PR 描述原文：`running its own native tools and loop, with zero credential staging or tool stripping.` 实现方式为启动官方 `agy` 的 `stream-json` 会话，把子任务 prompt 作为用户消息写入 stdin，持续读取事件并在 OMP 侧展示进度、取消、续聊。
- **PR 21240**：让 `omp stats` 读取本地 `agy` 会话用量，同样未合并。
- **Issue 20891 评论**（作者 @roboomp，仓库自动账户，非维护者本人）：列举现有 ACP provider 符合允许清单的方面——推理由未修改的官方二进制执行、登录交给 `agy`、工具走 MCP；并指出争议点在于 OMP 自己控制循环与工具执行，原文 `Whether that counts as "wrapping via ACP" or "a raw model proxy for an external agent loop" is up to Google. I can't settle that from the text.`
- **Issue 19688**：建议 OMP 托管完整 `agy`，2026-11-27 被关闭为 `NOT_PLANNED`，回复说明正在退出 Antigravity 集成。

## 6. 证据边界

条款与帖文均为 2026-12-02 直读原文。公众号为二手转述，仅用于对照，不单独支撑结论。OMP 侧记录为仓库页面直读；PR 未运行，未验证其行为。Google 未对任何具体第三方实现（含 OMP 现有 ACP provider）逐条表态，哪一侧落进第 6(b) 条属解释问题。
