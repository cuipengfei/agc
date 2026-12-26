# native outpost client_tools 工具桥接

> Raw: [aws-quick2api native outpost 工具桥接：client_tools 的真实链路](../../raw/aws-quick2api/2026-12-27-native-outpost-client-tools-bridge.md)
> Updated: 2026-12-27

## 机制：推理在云端，工具动作经网关借道本机执行

`client_tools` 不是"会话连接了一个独立 MCP server，转交给云端模型"——方向是反的。真实链路：

1. 本机请求 `tools` 数组里的全部条目，被网关整理成一份能力清单（`tool-registry.ts:13-14` 定义 `NATIVE_CLIENT_CONNECTOR_NAME = "mcp__client_tools"`、`NATIVE_PRELOAD_SKILLS = ["client_tools"]`）。
2. 网关调用 `putOutpost(...)`（`native-turn-runner.ts:585-589`）把这份清单作为虚拟 outpost 设备的 `capabilities` 注册到 AWS Quick 云端，并在出站帧带 `preload_skills: ["client_tools"]`，让云端提前加载这个内置技能定义。
3. 云端模型据此发出 `tool_call` 帧，经网关路由回本机（`native-stream-loop.ts`）在真实文件系统/shell 执行，结果传回云端继续推理。

## 过滤边界：按数量上限，不按名字前缀

`native-turn-runner.ts:272,510` 直接把请求 `tools` 数组整体注册，`tool-registry.ts:16` 只设总数上限 `MAX_NATIVE_OUTPOST_TOOLS = 128`，**不按 MCP 前缀或工具来源过滤**。只要请求的 `tools` 数组里带了某个第三方 MCP 工具，它就会一起注册进 `mcp__client_tools`，云端模型即可调用。

## 实测对照：同一 OMP 会话，两种 toolCount

本机 `request-traces.json` 的真实记录：

- 带第三方 MCP 的请求：`toolCount: 35`，除本地工具外还包含 Codegraph、Context7、DeepWiki、Gemini Web、Graphify、grep.app、Tavily 等 MCP 工具（如 `_mcp__codegraph_explore`、`_mcp__graphify_query_graph`、`_mcp__search_tavily_tavily_search` 等）。
- 仅本地工具的请求：`toolCount: 18`，名单为 `_read`、`_bash`、`_edit`、`_ask`、`_eval`、`_glob`、`_grep`、`_find`、`_context_notes`、`_new_context`、`_task`、`_wait`、`_todo`、`web_search`（注意无下划线前缀）、`_write`、`_learn`、`_manage_skill`、`_agy_web_search`。

**结论**：某次请求只看到 18 个工具，是因为这次请求本身只带了这 18 个，不是网关或协议对第三方 MCP 工具设了限制。

## See Also

- [aws-quick2api 本机部署与模型路由实测](deployment-and-model-routing.md) — 本机部署环境背景
