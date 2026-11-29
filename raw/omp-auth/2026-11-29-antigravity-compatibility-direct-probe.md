# OMP 19.3.0 Antigravity 兼容扩展与直连身份句对照

> Source: 本会话 OMP 19.3.0 随包源码及扩展源码；2026-11-29T12:39:23+00:00 启动的隔离 mihomo 探测报告与已执行脚本；用户批注
> Collected: 2026-11-29
> Published: 2026-11-29

## 直接 API 探测方法

探测日期为 2026-11-29，启动时刻为 `2026-11-29T12:39:23+00:00`。

本机 agy 版本为 1.5.20。本次直接请求不经过 agy，使用当日 agy 1.5.19 抓包记录中的客户端参数。

- Endpoint: `https://daily-cloudcode-pa.googleapis.com/v1internal:streamGenerateContent?alt=sse`
- User-Agent: `antigravity/cli/1.5.19 (aidev_client; os_type=linux; arch=amd64; cl=1031513713; auth_method=consumer)`
- 顶层字段：`model`、`project: aicode-consumers`、`requestType: agent`、`userAgent: antigravity`、`requestId`。
- 系统指令结构：`request.systemInstruction: {parts: [{text: <待测句子>}]}`。
- 中性句：`You are a helpful coding assistant.`
- OMP 原始身份句：`You are omp's trusted coding assistant.`
- 对照用户消息：`Say OK only.`；`maxOutputTokens: 16`；工具声明为空。
- token 在脚本运行时读取，仅放入 Authorization 请求头，不打印、不写入报告。

隔离 mihomo 使用与生产相同的 Windows `verge-mihomo.exe` 二进制，启动独立进程。临时配置由当前生产 controller 的 agy 组名单与生成配置的已展开节点定义组成；不重新获取订阅。隔离配置设 `mixed-port: 17897`、`external-controller: 127.0.0.1:19097`，TUN 关闭，规则为 `MATCH,PROBE`。

Python 请求固定使用 `127.0.0.1:17897` 代理。切换使用 `PUT /proxies/PROBE`，随后 GET 核对 `now`。请求进行期间每 0.4 秒采样 `/connections`，同时检查目标 host 与节点 `chains`。这项观测记录请求使用的代理节点，没有采集节点出口的固定 IP 或 Google 边缘服务器 IP。

## 身份句对照结果

全部身份句请求使用 JP-03，链路采样命中目标节点。每个模型先发送中性对照，随后发送原始身份句两次。

| 实际模型 ID | 中性对照 | 身份句 #1 | 身份句 #2 |
|---|---|---|---|
| gemini-4-hydrogen-medium | 200，2482 ms | 429，1196 ms | 429，1242 ms |
| gemini-3.8-flash-high | 200，3799 ms | 429，1196 ms | 429，1192 ms |

四次 429 的正文为 `Resource has been exhausted (e.g. check quota).`。相同账号、节点与生成封装，仅更换 systemInstruction 文本，两个模型均从中性句 200 变为身份句 429。本次结果支持保留身份句替换，结论适用于此直接 API 封装。

脚本首先尝试裸 `gemini-3.8-flash`，门槛未通过后使用 `gemini-3.8-flash-high` 获得中性对照 200。报告未保存裸模型那次失败的具体 HTTP 状态。该观察只记录本次接口与账号下的模型选择。

## 节点复测结果

当前 agy 组 10 个节点，A 段每节点 3 轮横向交错请求，共 30 个请求。A 段使用 `gemini-4-hydrogen-medium`、用户消息 `hi`、无 systemInstruction、`maxOutputTokens: 1`。

- SG-01、JP-03、JP-04、JP-05、JP-06、US-07、US-08、US-09、US-10：各 3/3 返回 200，链路均匹配。
- SG-02：200，4117 ms；200，4308 ms；`net:eof`，5002 ms。第三轮链路采样记为 `stall`。
- 合计 9/10 节点 3/3 全通过；SG-02 为 2/3。
- 用户决定：SG-02 继续保留，agy 组继续使用当前 10 个节点。
- B 段 hydrogen 三次，flash 裸模型门槛失败一次、带后缀中性对照一次、身份句两次，共 7 个请求；本轮合计 30 + 7 = 37 个生成请求。
- token 用量未采集：脚本提取 usage 的正则未匹配，原因未核实。报告中的计数器零值不作为实际 token 消耗。

第一次脚本写入的节点配置曾为目录 775、文件 664；12:33:47 写入，12:39:23 之前收紧权限并删除，可读取窗口少于 5 分 36 秒。是否有其他用户读取未核实。后续运行改用目录 0700、配置 0600；隔离进程、17897/19097 端口及含凭据的临时配置已经清理。节点凭据与账号 token 不收入原始材料。

## OMP 19.3.0 源码观察

`@oh-my-pi/pi-coding-agent/src/prompts/tools/commit-guidance.md` 的当前全文：

```text
When committing, use the eval `commit` namespace (`d = await commit.draft()`, then `await d.commit("subject", ["- body"])`) rather than `git add`/`git commit`: it captures only the lines you and your subagents wrote, leaving other agents' staged and unstaged work untouched.
```

当前提交指导与旧扩展 COMMIT_ORIGINAL 的整串匹配不同。维护后的 prompt 扩展仅替换身份句，目标缺席时警告一次，其他 provider 原样返回。扩展从 `~/.omp/agent/extensions/` 自动发现，config.yml 中的该显式路径已删除。

`@oh-my-pi/pi-ai/src/providers/antigravity-cli/host.ts`：

```ts
function systemMeta(system: string): Record<string, unknown> {
    return { antigravity: { systemPrompt: { append: system } } };
}

function toMcpTool(tool: Tool): McpToolDefinition {
    const schema: unknown = normalizeSchemaForMCP(toolWireSchema(tool));
    if (!isRecord(schema)) throw new Error(`Invalid schema for Antigravity CLI tool ${tool.name}`);
    return { name: tool.name, description: tool.description, inputSchema: schema };
}
```

`toMcpTool` 仍使用一般 wire 转换，没有移除 enum 中 null 的 provider 专用步骤。本会话 `schema --live --server search-tavily` 的输出在 topic、search_depth、time_range 上仍有 `enumIncludesNull: true`。本次维护保留 schema 扩展，补测试覆盖二次转换与会话模型切换。

同一 host 的 `#stream` 对 `quotaNotice(RETRY_NOTICE, text)` 调用 `#rateLimited`；后者取消当前 turn，再通过 `rateLimitError` 交给 OMP。注释明确写明用于停止 agy 早期版本的内部 quota 重试并交给 OMP 轮换凭据或 fallback。

凭据护栏继续用于读取前阻断七个已知文件及其父目录；无关断链路径交由读取工具处理。grep 省略 path 或只传 `!notes` 等排除项时，按宿主语义以 cwd 作为搜索范围；真实存在的字面 `!` 路径仍作为搜索目标。OMP 内置 secrets 混淆作用于模型可见文本，不提供上述文件路径的 tool_call 阻断。

## 退场条件与本次边界

schema 扩展在 OMP 上游 toMcpTool 自行移除 enum 中 null 时可删除；仅检查一个 MCP 服务的当前字段不能作为全局退场条件。另一条验收路径是检查实际启用的全部工具声明（包括内建工具、扩展工具和 MCP 工具）并在真实 ACP 会话验证。未来新增工具时仍需重新检查。

本次身份句实验测试直接 API，未捕获 agy 最终生成请求，也未验证 excludeDefaultComponents 对最终 prompt 的裁剪。没有在线测试 OMP 19.3.0 当前提交指导文本或可空 enum 的接受情况。诊断 CLI 的 mcp-status/schema 本地行为和离线模拟已核对，diagnose 的真实模型调用未在本次维护中执行。
