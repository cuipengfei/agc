# aws-quick2api native outpost 工具桥接：client_tools 的真实链路

> Source: `/home/cpf/code-inside/aws-quick2api` 源码（`src/core/outpost-tools/tool-registry.ts`、`src/core/outpost-tools/native-turn-runner.ts`、`src/core/outpost-tools/native-stream-loop.ts`）；本机 `request-traces.json` 实测 trace 记录
> Collected: 2026-12-27
> Published: Unknown

## 机制：推理在云端，工具动作经网关借道本机执行

这不是"会话连接了一个独立 MCP server，转交给云端模型调用"，方向是反的。实际链路：

1. **本机工具打包成虚拟 outpost 设备**：`tool-registry.ts:13-14` 定义 `NATIVE_CLIENT_CONNECTOR_NAME = "mcp__client_tools"`、`NATIVE_PRELOAD_SKILLS = ["client_tools"]`。网关把当次 Anthropic 请求 `tools` 数组里的全部条目整理成一份能力清单。
2. **网关向 AWS Quick 云端登记这台"设备"**：`native-turn-runner.ts:585-589` 调用 `putOutpost(...)`，把该能力清单作为 `capabilities: [mcp__client_tools]`、状态 `ONLINE` 注册；出站帧同时带 `preload_skills: ["client_tools"]`（该文件头部注释 `:5-8`），让云端提前加载"client_tools"这个云端内置技能定义。
3. **云端模型发指令，真正执行在本机**：云端据此发出 `tool_call` 帧，经 WebSocket 传回网关，再由 `native-stream-loop.ts` 路由到 OMP，在本机真实文件系统/shell 落地执行，结果原样传回云端继续推理。

## 过滤边界：按数量上限，不按名字前缀

`native-turn-runner.ts:272,510` 直接用 `new NativeOutpostToolRegistry(turn.tools, ...)` 把请求 `tools` 数组整体注册，`tool-registry.ts:16` 只设总数上限 `MAX_NATIVE_OUTPOST_TOOLS = 128`，**没有**按 MCP 前缀或工具来源做任何过滤。因此只要 OMP 这次请求的 `tools` 数组里带了某个 MCP 工具，它就会一起注册进 `mcp__client_tools`，云端模型即可调用。

## 实测对照：同一本机 OMP 会话，两种 toolCount

本机 `request-traces.json` 的真实 trace 记录：

- `req_7fba00afcf`：`toolBridge: native_outpost`，`toolCount: 35`。`toolNames` 除 `_read`/`_manage_skill`/`_learn`/`_agy_web_search` 等本地工具外，还包含第三方 MCP 工具：`_mcp__codegraph_explore`、`_mcp__context7_query_docs`、`_mcp__context7_resolve_library_id`、`_mcp__deep_wiki_ask_wiki_question`、`_mcp__deep_wiki_read_wiki_contents`、`_mcp__deep_wiki_read_wiki_structure`、`_mcp__gemini_web_create_video_task`、`_mcp__gemini_web_generate_image`、`_mcp__gemini_web_generate_music`、`_mcp__gemini_web_get_video_status`、`_mcp__gemini_web_web_search`、`_mcp__graphify_affected`、`_mcp__graphify_get_community`、`_mcp__graphify_get_neighbors`、`_mcp__graphify_get_node`、`_mcp__graphify_get_pr_impact`、`_mcp__graphify_get_section`、`_mcp__graphify_god_nodes`、`_mcp__graphify_graph_stats`、`_mcp__graphify_import_cycles`、`_mcp__graphify_list_prs`、`_mcp__graphify_query_graph`、`_mcp__graphify_shortest_path`、`_mcp__graphify_triage_prs`、`_mcp__grep_app_github_searchgithub`、`_mcp__search_tavily_tavily_crawl`、`_mcp__search_tavily_tavily_extract`、`_mcp__search_tavily_tavily_map`、`_mcp__search_tavily_tavily_research`、`_mcp__search_tavily_tavily_search`、`_report_issue`。
- 本次会话同类 trace（如 `req_6c96717f48` 等 14 条）：`toolCount: 18`，`toolNames` 为 `["_read","_bash","_edit","_ask","_eval","_glob","_grep","_find","_context_notes","_new_context","_task","_wait","_todo","web_search","_write","_learn","_manage_skill","_agy_web_search"]`。注意检索工具的真实名字是 **`web_search`**（无下划线前缀），与其余 17 个带下划线前缀的工具不同。

**结论**：本次会话只看到 18 个工具，是因为这次请求本身只带了这 18 个（未挂载 Codegraph/Context7/DeepWiki/Gemini Web/Graphify/Tavily 等 MCP server），不是网关或协议对 MCP 工具设了限制。
