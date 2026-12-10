# Oxylabs 官方 MCP：web-api-mcp 能力、定价与 OMP 侧对照

> Source: https://github.com/oxylabs/web-api-mcp ；https://github.com/oxylabs/oxylabs-mcp ；https://developers.oxylabs.io/ai-workflows/mcp ；https://oxylabs.io/products/web-api/search/pricing ；https://oxylabs.io/products/web-api/scrape/pricing ；本机 OMP 19.4.9/19.4.11 源码与 `omp/agent/config.yml`、`omp/agent/mcp.json`
> Collected: 2026-12-10
> Published: Unknown

## 仓库检索结果（GitHub search_repos，2026-12-10）

- `oxylabs/oxylabs-mcp`：Official Oxylabs MCP integration，Python，106 stars，29 forks，2 open issues，updated 2026-11-30T11:48:15Z。
- `oxylabs/web-api-mcp`：Self-hostable MCP server for the Oxylabs Web API，Python，108 stars，18 forks，0 open issues，updated 2026-12-09T06:31:15Z。
- 同组织还有 `oxylabs/Agent-browser-mcp`（0 stars）与 `oxylabs/oxylabs-ai-studio-mcp-js` / `-py`（各 1 star）。

## 两个仓库的分工（README 原文摘录）

`oxylabs/oxylabs-mcp` README：

> This repository is still fully supported, but if you are using Oxylabs Web API please refer to Web API MCP repository: Web API MCP

> **About these tools:** Web Scraper API is currently available to existing customers only — the documentation now lists it as *Web Scraper API (Classic)*. These four tools stay here for customers who already use it. For a new integration, use the Oxylabs Web API MCP server instead.

旧仓库仍保留两套工具：Web Scraper API Classic 四件（`universal_scraper`、`google_search_scraper`、`amazon_search_scraper`、`amazon_product_scraper`）与 AI Studio 六件（`ai_scraper`、`ai_crawler`、`ai_browser_agent`、`ai_search`、`ai_map`、`generate_schema`）。

`oxylabs/web-api-mcp` README 工具表（七个工具，全部标注 `readOnlyHint`）：

| Tool | 说明 |
|---|---|
| `search` | 搜索实时网页，返回排名的自然结果（title、outline 片段、URL） |
| `search_companies` | 按名称或描述搜公司，返回行业、规模、总部、融资、营收、流量等画像 |
| `scrape` | 读取一个或一组 URL，默认 Markdown，含 JS 重页面；可要截图，或传 `json_prompt` / `json_schema` 抽字段 |
| `list_scrapers` | 列出 API 实现的抓取端点（按解析器支持分组），或描述单个端点的参数 |
| `run_scraper` | 跑专用抓取端点，返回内容或结构化 JSON；`url`/`query` 传列表可批量 |
| `check_requests` | 收取后台排队请求的结果 |
| `read_result` | 按 request id 分段读取过长结果 |

托管端点：`https://mcp.oxylabs.io/web-api-mcp`，认证头 `Authorization: Bearer <key>`。自托管要求 Python 3.10+ 与 `uv`。

## `search` 工具的参数面（`src/oxylabs_web_api_mcp/tools.py:48-108`）

```python
async def search(
    query: str,                       # min_length=1, max_length=2048
    max_results: int = 10,            # ge=1, le=20
    location: str | None = None,      # pattern="^[A-Za-z]{2}$"; Field 描述为 "ISO 3166-1 alpha-2 country code to rank results for."
    ...
)
```

location 参数的 Field 描述把取值定义为 ISO 3166-1 alpha-2 国家码（两位字母，不接地名）。

query 的长度上限是 2048 字符，max_results 的上限是 20。

docstring 原文（去代码标记）：Returns titles, an outline (a list of snippet strings) and URLs, not page content. The outline is truncated snippets and no substitute for the page: follow up with scrape on the URLs actually worth reading.

docstring 原文要点：

> Returns titles, an `outline` (a list of snippet strings) and URLs, not page content. The outline is truncated snippets and no substitute for the page: follow up with `scrape` on the URLs actually worth reading.

即：无时间范围参数、无域名白名单参数、无站点过滤语法；要读正文必须再调 `scrape` 并再次计费。

## 抓取侧机制（README）

- 薄内容检测阈值：可见字符 500 以下或出现 “please enable JavaScript” 时，返回 `content_thin` 并提示改用 `run_js=True`。
- 批量：一次调用最多 50 个 URL 或 query；前 5 个走同步端点，更多走批量端点。
- 同步超时（API 自身超时、网关 504、或 200 秒无应答）时，同一请求转异步端点并返回 `request_id`，由 `check_requests` 收取。
- token 预算：`OXYLABS_MAX_INLINE_TOKENS` 默认 10000；本地运行时超出部分写 spill 目录，HTTP 运行时截断。spill 文件 6 小时后删除。
- 结构化：先试站点专用解析器（不额外计费），失败或无专用解析器时回退 AI 解析器（在抓取费之上另计）。
- 安全：`OXYLABS_RATE_LIMIT` 可按窗口限制花费，默认关闭；HTTP 传输默认拒绝未在 `MCP_ALLOWED_HOSTS` 中的 Host。

## 定价（官方定价页，2026-12-10 检索）

- Web API `/Search`：`$1/1K searches`，页面同时列出 `$15/mo`、`$100/mo`、`$500/mo` 与 `$2,500/mo` 起的档位。
- Web API `/Scrape`：从 `$0.50/1K res.` 起，按档位降至 `$0.25/1K res.`。
- 旧仓库（Web Scraper API Classic）无永久免费档，试用需提交申请审批。
- 第三方汇总口径（Tavily / Exa / Firecrawl 对照）显示：Tavily 与 Exa 提供每月免费额度，Firecrawl 有 1,000 credits/mo 档；Oxylabs 没有对应的永久免费档。

## OMP 侧对照证据

- 19.4.11 下核对：`wiki/omp-tips/web-search-provider-inventory.md`（2026-09-29）记内置 `web_search` 支持 25 个 provider、串行 fallback、`webSearchOrder` 只追加不删除、LLM 只能传 `query`/`limit`/`max_tokens`/`num_search_results`/`recency`/`temperature`，不能选 provider。
- `omp/agent/config.yml`：`modelRoles.web: web/firecrawl`；`retry.fallbackChains.web` 依次为 `web/tavily`、`web/exa`、`copilot-api/gpt-6.1-terra`、`web/duckduckgo`、`web/jina`、`web/kimi`、`web/startpage`、`web/ecosia`、`web/google`、`web/mojeek`、`web/public`、`web/parallel`、`web/perplexity`、`web/zai`、`web/tinyfish`、`web/kagi`、`web/brave`、`web/synthetic`、`web/ollama`。
- 本会话调用内置 `web_search` 时，返回首行：

  > Note: answered by Tavily after Firecrawl failed (ECONNRESET: The socket connection was closed unexpectedly…)

  即主通道失败后自动切到 Tavily，属 OMP 内置回退链的现场输出。
- 本机 `omp/agent/mcp.json` 中 `search-exa` 条目为 `https://mcp.exa.ai/mcp?exaApiKey=<REDACTED>`；`src/mcp/config.ts:147,249` 的 `filterExa` 默认 `true`，按设计过滤该条目（OMP 已有原生 Exa 接入）。`search-tavily` 条目为 `https://mcp.tavily.com/mcp/?tavilyApiKey=<REDACTED>`，实际可用。
- `src/web/search/providers/` 在 19.4.9 下列出 35 个 provider 实现文件（含 `tavily.ts`、`exa.ts`、`firecrawl.ts`、`duckduckgo.ts`、`google.ts`、`mojeek.ts`、`startpage.ts`、`public.ts`、`parallel.ts` 等），与 wiki 的 25 个 provider 计数口径不同（后者按可选 provider 名计）。

## 判断要点（本会话结论，非上游声明）

- 常规检索、文档查证：Oxylabs `search` 参数少于 `search-tavily` 与内置 `web_search`，且只回片段，需二次抓取；单次成本高。
- 强反爬抓页、按国家取真实结果、批量结构化抽取、公司画像：Oxylabs 的代理网络与专用解析器是 `search-tavily`、内置 `fetch`/`browser` 拿不到的。
- 内置 `web_search` 的容灾面（19 路回退）是单供应商 MCP 不具备的。
