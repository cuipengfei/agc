# OMP web_search：20 引擎冒烟、4 引擎质量对照与本机链调整摘录

> Source: 本机 `@oh-my-pi/pi-coding-agent` 19.5.0 源码与 `WebSearchTool` 实测输出；`~/.omp/agent/config.yml`，2026-12-11
> Collected: 2026-12-11
> Published: Unknown

测试方式：在 eval 内核中用 `Settings.init({ cwd: "/tmp" })` 初始化设置，`cfgProvidersWebSearchProviderChoice.override(settings, true)`，构造 `new WebSearchTool({ settings, authStorage, modelRegistry })`，逐引擎调用 `execute(id, { query, limit, provider }, signal)`。除特别说明外 query 为 `Python 3.13 release date`、`limit: 2`、15 秒超时。

## 1. 源码摘录

### 1.1 `web/search/providers/tavily.ts:184-217`

```ts
	const keyOrResolver: ApiKey = params.authStorage.keys.resolver("tavily", {
		sessionId: params.sessionId,
	});
	...
	const authOptions = {
		signal: params.signal,
		missingKeyMessage:
			'Tavily credentials not found. Set TAVILY_API_KEY or configure an API key for provider "tavily".',
	};
	...
export class TavilyProvider extends SearchProvider {
	readonly id = "tavily";
	readonly label = "Tavily";

	isAvailable(authStorage: AuthStorage): boolean {
		return authStorage.keys.source("tavily") !== undefined || !!getEnvApiKey("tavily");
	}
```

结论：Tavily 只有 API key 通路，请求固定带 `Authorization: Bearer <apiKey>`；无匿名/无密钥回退，删掉 key 只会报 `Tavily credentials not found`。

### 1.2 `web/search/providers/parallel.ts:24, 73-82, 159-169, 268-279`

```ts
const PARALLEL_MCP_URL = "https://mcp.parallel.ai/mcp";
...
/** Anonymous public MCP search. Sends only the query: no session or model identifiers. */
async function searchWithPublicMcp(objective: string, queries: string[], params: {...}): Promise<ParallelSearchResult> {
	const mcpResponse = await callMCP(PARALLEL_MCP_URL, "tools/call", {
		name: "web_search",
		arguments: { objective, search_queries: queries },
	}, {...});
	...
	const hasConfiguredAuth = authStorage.keys.source("parallel") !== undefined;
	const apiKey = await authStorage.keys.get("parallel", sessionId, { signal: params.signal });
	if (!apiKey) {
		// A failed credential lookup must not admit anonymous search to the automatic chain.
		if (hasConfiguredAuth) { throw new ParallelApiError(...); }
		return searchWithPublicMcp(objective, [params.mcpQuery], params);
	}
	...
export class ParallelProvider extends SearchProvider {
	readonly id = "parallel";
	readonly label = "Parallel";

	/** Always available: without a credential, search runs through the keyless public MCP. */
	isAvailable(_authStorage: AuthStorage): boolean {
		return true;
	}
```

本机 `authStorage.keys.source('parallel')` 为 `undefined`，因此走无密钥公开 MCP。旧 wiki 记录（2026-09-19）写的 `search.parallel.ai/mcp` 与当前源码 `mcp.parallel.ai/mcp` 不一致。

## 2. 20 引擎冒烟（15 秒超时，串行并发 5）

可用 4 个：

| provider | 配置项 | 耗时 | 结果 |
|---|---|---|---|
| `exa` | `web/exa` | 2342ms | 2 条，命中 `python.org` 发布页 |
| `parallel` | `web/parallel` | 2776ms | 2 条，命中 `peps.python.org/pep-0719` |
| `firecrawl` | `web/firecrawl` | 4648ms | 2 条，命中 `docs.python.org` 3.13 文档 |
| `openai` | `copilot-api/gpt-6.1-terra` | 7164ms | 2 条引用，返回综合总结而非结果列表 |

失败 16 个：

| provider | 现象 |
|---|---|
| `tavily` | `Tavily API error (432): This request exceeds your plan's set usage limit...` |
| `kimi` | `Kimi authorization failed (403). Check API key or base URL.` |
| `duckduckgo` | bot-detection challenge（数据中心/共享出口 IP 被限流） |
| `startpage` | `Startpage returned no renderable search content.` |
| `perplexity` | 匿名配额耗尽/登录墙，返回无来源 |
| `public` | `Public Web returned no renderable search content.` |
| `mojeek` | 自动查询风控墙 |
| `ecosia` | 15 秒超时中断 |
| `google` | 15 秒超时中断 |
| `jina`、`zai`、`tinyfish`、`kagi`、`brave`、`synthetic`、`ollama` | `... web search is unavailable. Configure its credentials...` |

## 3. `Settings.init()` 假阴性复测

首轮 `web/exa` 报 `Settings not initialized. Call Settings.init() first.`。改用 `Settings.init({ cwd: "/tmp" })` 后 `exa` 正常（2342ms，2 条）。

对其余 9 项同环境复测：

| provider | 复测耗时 | 结果 |
|---|---|---|
| `jina`、`zai`、`tinyfish`、`kagi`、`brave`、`synthetic`、`ollama` | 54–128ms | 仍报未配置凭据 |
| `public` | 5033ms | 仍无可渲染内容 |
| `perplexity` | 14ms | `skipped: rate-limited (429) within the last 5 minutes` |

## 4. 4 引擎质量对照（3 题）

题目：

- **Q1**：`site:github.com "can1357/oh-my-pi" "19.5.0" OR "webSearchProviderChoice"`（当日刚发布内容）
- **Q2**：`WSL2 mirrored 模式 mihomo TUN 配置 注意事项`（中文排障）
- **Q3**：`site:docs.anthropic.com OR site:platform.claude.com prompt caching 1 hour ttl cache_control`（官方文档 + OR）

### 4.1 首轮（25 秒超时，`limit: 5`）

| 引擎 | Q1 | Q2 | Q3 |
|---|---|---|---|
| `exa` | 5531ms，5 条全中（`v19.5.0`、`CHANGELOG.md`、`docs/tools/web_search.md`、PR `#21775`） | 1670ms，5 条一手来源 | 821ms，5 条官方页，摘录含 `ttl: "1h"` |
| `firecrawl` | 4821ms，5 条泛命中（仓库首页、Pulse、Issues 列表） | 6589ms，前 3 条准 | 1484ms，5 条官方页 |
| `parallel` | 3229ms，`ECONNRESET` | 2294ms，3 条重复英文文档 | 1480ms，前 3 条同页不同参数 |
| `openai` | 25004ms 超时 | 25001ms 超时 | 25001ms 超时 |

### 4.2 放宽（90 秒超时，引擎间并行、引擎内串行）

| 引擎 | Q1 | Q2 | Q3 |
|---|---|---|---|
| `exa` | 739ms，5/5 精准 | 1208ms，5/5 一手 | 950ms，5/5 不同官方页 |
| `firecrawl` | 1714ms，未命中今日发布与 PR | 518ms，前 3 条准、后 2 条漂题 | 1652ms，5 条不同官方页，第 5 条漂到 Bedrock |
| `parallel` | 19288ms，`ECONNRESET` | 1886ms，含 3989 字符长摘录 | 1536ms，5 条中 4 条同页不同 query 参数 |
| `openai` | 49061ms，答出 `v19.5.0`（12-11）与 PR `#21775`（12-10），返回综合摘要 | 52894ms，`OpenAI Responses API request failed (504): type=upstream_timeout` | 25688ms，给出 `cache_control` JSON 与 Python 示例，引用 5 条中 4 条为同页不同参数 |

质量排序结论：`exa` > `openai`（`copilot-api/gpt-6.1-terra`）> `parallel` > `firecrawl`。

## 5. 本机配置调整

`~/.omp/agent/config.yml`：

```yaml
modelRoles:
  web: web/exa
retry:
  fallbackChains:
    web:
      - web/parallel
      - web/firecrawl
      - copilot-api/gpt-6.1-terra
      - web/tavily
providers:
  webSearchProviderChoice: true
```

`Settings.loadReadOnly('/tmp')` 核验：

- `providers.webSearchProviderChoice = true`
- `modelRoles.web = web/exa`
- 解析链：`['web/exa', 'web/parallel', 'web/firecrawl', 'copilot-api/gpt-6.1-terra', 'web/tavily']`
- `provider` 枚举：`['auto', 'exa', 'parallel', 'firecrawl', 'openai', 'tavily']`

重启进入 19.5.0 后，会话内 `web_search` 工具声明中的 `provider` 枚举与上述一致。
