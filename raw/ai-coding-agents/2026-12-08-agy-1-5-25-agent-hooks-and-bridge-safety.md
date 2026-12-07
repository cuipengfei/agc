# `agy 1.5.25` Agent 发现路径、`init.tools` 与 Hook Fail-Open 边界

> Source: 本机 `strace -f -e trace=openat,newfstatat,statx agy agents` 与 `agy --help` / `agy acp --help` 输出，2026-12-07 至 12-08；`ImplementAgySearch` 在本机 `agy 1.5.25` 上的正反实测与 `antigravity-web-search.ts` 源码，2026-12-07 至 12-08；`trozzelle/omp-antigravity-bridge`（commit `ede47e0bf61ee6fc1174a9d71a1e8274ca01dda4`，包版本 `1.21.1-omp`）`src/approval-hook.ts`、`src/ask-tool.ts`、`src/lean-agent.ts`、`src/acp/message-budget.ts`、`src/frame-guard.ts`、`src/stream-sanitizer.ts`、`src/web-tools.ts` 源码直读，2026-12-07 至 12-08；`SenCha930511/omp-antigravity-acp-provider` 发布与 `Devin Desktop`（Google AI Developers Forum `209953`，2026-12-06）、`nightly-labs/openbot` 检索摘录，2026-12-07
> Collected: 2026-12-08
> Published: Unknown

## `agy 1.5.25` 自定义 Agent 与 Hook 发现路径（`strace` 实测）

`strace -f -e trace=openat,newfstatat,statx agy agents` 在本机记录了 `agy` 枚举自定义 agent 与加载 hook/plugin 时的实际文件系统探测顺序（工作目录 `/home/cpf/code-inside/agc`）：

- 工作区 `.agents/`：`newfstatat` 检查 `.agents/hooks.json`、`.agents/plugins.txt`、`.agents/plugins.json`、`.agents/agents.txt`、`.agents/agents.json`，`openat` 检查 `.agents/plugins` 与 `.agents/agents`（同时还会尝试 `_agent`、`_agents`、`.agent` 目录并返回 `ENOENT`）。
- 全局配置目录：`~/.gemini/antigravity-cli/hooks.json`、`~/.gemini/config/hooks.json`、`~/.gemini/antigravity-cli/plugins`、`~/.gemini/config/plugins`、`~/.gemini/config/plugins.json`、`~/.gemini/antigravity-cli/agents`、`~/.gemini/agents`、`~/.gemini/config/agents`、`~/.gemini/config/agents.json`、`~/.gemini/config/agents.txt`。
- 平铺文件与目录形式的差异：写入平铺文件 `~/.gemini/config/agents/agc-search-path-probe.md` 后，`agy agents` 退出码 `0` 并列出 `agc-search-path-probe`（`strace` 命中 `openat` 读取该 `.md` 文件）；而写入目录形式 `~/.gemini/config/agents/<name>/agent.md` 时，`agy agents` 忽略该目录。

## `stream-json` 下 `init.tools`、`inheritCustomizations: false` 与 `PreToolUse` 实测

- **`init.tools` 不是权限隔离边界**：`ImplementAgySearch` 在 `agy 1.5.25` 运行 `agy --agent <name> --print <query> --output-format stream-json --disable-slash-commands --add-dir <cwd>`，即便临时 agent 声明 `tools: [search_web]` 与 `excludeDefaultComponents: true`，`init` 事件仍列出约 60 个默认工具（包含 `run_command`、MCP 与浏览器工具）。
- **`inheritCustomizations: false` 屏蔽工作区 `.agents/hooks.json`**：把 `hooks.json` 只放在空临时 `cwd/.agents/hooks.json`、不在 agent frontmatter 声明 `hooks:` 时，正向搜索虽出现 `search_web:ACTIVE -> search_web:DONE` 与 `result.status: "SUCCESS"`，但 `permissions.jsonl` 审计日志为空（`hookDecisions: []`）。
- **显式挂载 `hooks:` 的正向验证与诊断 wrapper 负向验证**：
  - 正向验证（保留平铺 agent 与 `--agent`，并在 frontmatter 显式加入 `hooks:` 指向 `cwd/.agents/hooks.json`）：查询 `search_web` 产生 `hookDecisions: [{"tool": "search_web", "decision": "allow"}]`、`toolSteps: ["search_web:ACTIVE", "search_web:DONE"]`、`resultStatus: "SUCCESS"`、`exitCode: 0`，证明本机 `agy 1.5.25` 的原生 `search_web` 确实经过本地 `PreToolUse` hook。
  - 负向验证（独立诊断 wrapper 临时移除 `--agent` 让模型能尝试 `run_command`，并复用扩展生成的同一 `cwd/.agents/hooks.json`）：模型尝试用 `run_command` 在空临时 cwd 创建标记文件时，`PreToolUse` 审计记录 `[{"tool": "run_command", "decision": "deny"}]`、`toolSteps: ["run_command:ACTIVE", "run_command:ERROR"]`、`markerCreated: false`，扩展拒绝该调用并回收临时文件；该结果验证的是该诊断调用中 `cwd/.agents/hooks.json` 的 `PreToolUse` 拒绝路径，而非带 `--agent` 参数时的执行条件。

## `--mode plan`、`PreToolUse` Fail-Open 与 `trozzelle` 源码摘录

来自 `trozzelle/omp-antigravity-bridge`（commit `ede47e0`）源码核对：

- **计划模式不保证只读**：`src/ask-tool.ts:61-63,125-135` 说明 `--mode plan` 与 `--disable-slash-commands` 不能保证禁止写入，自定义 agent 的工具列表限制也只是缓解措施。
- **`PreToolUse` 异常/超时 fail-open**：`src/approval-hook.ts:92-167` 记录 `agy 1.5.25+` 的 `PreToolUse` hook 在异常、非零退出或未知 `decision` 时可能放行。该仓库生成脚本在内部捕获全部异常、输出明确 `deny` 且以 `0` 退出；本机 `antigravity-web-search.ts` 同样在 `gateSource` 内捕获异常输出 `{"decision":"deny","reason":"Only search_web is allowed"}` 并退出 `0`，再于进程结束后校验证据审计文件 `permissions.jsonl`。
- **ACP 历史预算与版本差异**：`src/acp/message-budget.ts:9-18,54-79` 基于作者对 `agy 1.5.22` 的截断实验选用 **96,000 UTF-8 字节**作为历史摘要保守预算，并按 UTF-8 字节数而非字符数收缩摘要以避免中文估算不足（若提示词自身已超预算，普通请求仍发送只记警告：`provider.ts:2752-2769`）。
- **精简 agent 探测**：`src/lean-agent.ts:1-16`（2026-12-02 新增）记录作者在 `agy 1.5.22` 上的探测：精简 surface 约 689 输入 token，默认组件约 19,300；未知 agent 名会使 `session/new` 挂住。
- **流净化与帧保护**：`src/stream-sanitizer.ts:15-24,67-95,148-165` 跨 chunk 缓存并剥离模型回显的 `<SYSTEM_MESSAGE>` 块；`src/frame-guard.ts:15-37` 设置 32 MiB 帧上限，并清除浏览器登录产生的 `Opening in existing browser session.` 噪声（含与 JSON 粘连的情况）。

## 同周期第三方集成动态（2026-12-01 至 12-07）

- `SenCha930511/omp-antigravity-acp-provider` 于 2026-12-02 至 12-04 连发 `0.3.5`、`0.3.6`、`0.3.7`，其中 `0.3.5` 新增 `nativeTools: "search"` 模式（`extension/tool-routing.ts:7,398-400` 在 `_meta.antigravity` 传 `enabledTools: ["search_web"]` 与 `disabledTools: []`）。
- `trozzelle/omp-antigravity-bridge` 于 2026-12-01 至 12-06 连发 8 个版本（最新 `v1.21.1-omp.1`）。
- Google 官方论坛帖 `209953`（2026-12-06）记录 `Devin Desktop`（`3.16.16`）接入 `agy_acp_server` 的协议细节讨论；`nightly-labs/openbot` 在 12 月发布了基于 `agy acp` 与 `agy -p /usage` 的接入指南。

## 证据边界

`strace`、`init.tools` 与正反 `PreToolUse` 结果来自本机 `agy 1.5.25` 实测；`trozzelle` 的 96,000 字节预算、`689` vs `19,300` token、`PreToolUse` fail-open 说明与 `Devin Desktop`/`OpenBot` 动态来自源码与论坛检索摘录，未在本机独立构造 hook 异常注入或安装运行 `trozzelle` 插件复测。
