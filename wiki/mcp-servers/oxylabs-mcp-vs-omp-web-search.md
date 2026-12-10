# Oxylabs 官方 MCP 与 OMP 内置/现有搜索的取舍

> Sources: Oxylabs `web-api-mcp` 与 `oxylabs-mcp` README 及 `src/oxylabs_web_api_mcp/tools.py`, 2026-12-10; Oxylabs 官方定价页, 2026-12-10; 本机 `@oh-my-pi/pi-coding-agent` 19.4.9/19.4.11 源码与 `omp/agent/{config.yml,mcp.json}`, 2026-12-10
> Raw: [Oxylabs 官方 MCP：web-api-mcp 能力、定价与 OMP 侧对照](../../raw/mcp-servers/2026-12-10-oxylabs-mcp-web-api-capabilities-and-pricing.md)
> Updated: 2026-12-10

## Overview

Oxylabs 有两个官方 MCP 仓库：现行主线是 `oxylabs/web-api-mcp`（7 个只读工具、托管或自托管），旧仓库 `oxylabs/oxylabs-mcp` 保留给 Web Scraper API Classic 与 AI Studio 的老客户。它把能力押在代理网络、地理定向、强反爬抓取与大站专用解析器上，搜索接口本身很薄。对日常检索它不如 OMP 内置 `web_search` 的多源回退，也不如 `search-tavily` 的检索参数面；对强反爬抓页、按国家取真实结果、批量结构化抽取与公司画像，它能做前两者做不到的事。

## 两个仓库的分工

`oxylabs/web-api-mcp` 面向 Oxylabs Web API，README 明确要求新接入使用它。`oxylabs/oxylabs-mcp` 仍受支持，但 README 写明：

> This repository is still fully supported, but if you are using Oxylabs Web API please refer to Web API MCP repository

旧仓库的 Web Scraper API 四件工具只对既有客户开放（文档已改称 *Web Scraper API (Classic)*），另有一套 AI Studio 六件工具。

## 七个工具与搜索参数面

`web-api-mcp` 的工具：`search`、`search_companies`、`scrape`、`list_scrapers`、`run_scraper`、`check_requests`、`read_result`，全部标注 `readOnlyHint`。

`search` 的参数只有三个（`src/oxylabs_web_api_mcp/tools.py:48-108`）：

- `query`：1–2048 字符；
- `max_results`：1–20，默认 10；
- `location`：两位 ISO 3166-1 alpha-2 国家码。

没有时间范围、域名白名单、`site:`/`filetype:` 之类过滤，返回只有标题、`outline` 片段与 URL。docstring 原文：

> Returns titles, an outline (a list of snippet strings) and URLs, not page content. The outline is truncated snippets and no substitute for the page: follow up with scrape on the URLs actually worth reading.

要读正文必须再调 `scrape`，并按抓取另计费。

## 抓取侧的能力

- 代理网络覆盖 195+ 国家，`scrape` 与 `run_scraper` 支持按国家码切换出口、桌面/移动视口、`run_js` 渲染与截图。
- 薄内容检测：可见字符少于 500 或出现 “please enable JavaScript” 时返回 `content_thin`，提示是否改用渲染。
- 同步超时转异步：API 超时、网关 504 或 200 秒无应答时同一请求转异步端点，返回 `request_id` 由 `check_requests` 收取。
- 批量：单次最多 50 个 URL 或 query，前 5 个同步并跑，其余走批量端点。
- token 预算：`OXYLABS_MAX_INLINE_TOKENS` 默认 10000，本地运行超出写 spill 目录（6 小时清理），HTTP 运行截断。
- 结构化：站点专用解析器不额外计费，失败或无专用解析器时回退 AI 解析器（抓取费之上另计）。
- `search_companies` 直接返回公司画像（行业、规模、总部、融资、营收、流量），同类能力在内置搜索与 `search-tavily` 中都没有对应入口。

## 定价

- `/Search`：`$1/1K searches`；官方页面同时列 `$15/mo`、`$100/mo`、`$500/mo` 与 `$2,500/mo` 起的档位。
- `/Scrape`：从 `$0.50/1K res.` 起，按档位降至 `$0.25/1K res.`。
- 旧仓库（Classic）没有永久免费档，试用需提交申请审批。

## 三方对照

| 维度 | Oxylabs `web-api-mcp` | `search-tavily` MCP | OMP 内置 `web_search` |
| --- | --- | --- | --- |
| 搜索参数 | 只有 `query`/`max_results`/`location` | 主题、时间范围、域名过滤、深度 | `recency` 与 `site:`/`before:`/`intitle:`/`filetype:` 语法解析 |
| 返回内容 | 标题 + 截断片段 + URL，正文要再抓 | 预过滤片段，可直接用于回答 | 依后端返回摘要、引用或合成答案 |
| 强反爬与地理 | 195+ 国家住宅代理、验证码处理、JS 渲染 | 弱于强风控站点 | `fetch`/`browser` 走本机出口 |
| 结构化与专有能力 | 大站专用解析器、AI JSON 抽取、公司画像 | `extract`/`crawl`/`map`/`research` | 无专用解析器与公司库 |
| 容灾 | 单供应商单点 | 单供应商单点 | 主通道加 19 路串行回退 |
| 成本门槛 | `$15/mo` 起，无永久免费档 | 每月免费额度 | 复用现有密钥加多路免凭证引擎 |

内置 `web_search` 的现场容灾证据：本会话调用时首行返回 `Note: answered by Tavily after Firecrawl failed (ECONNRESET…)`，即 `web/firecrawl` 失败后自动切到 `web/tavily`。本机 `search-exa` 条目被 `filterExa`（默认 `true`）按设计过滤，实际可用的是 `search-tavily`。

## 取舍

- 日常开发、文档查证、技术调研：用内置 `web_search` 与 `search-tavily`，不需要 Oxylabs。
- 需要绕 Cloudflare/Akamai、按国家看真实搜索结果或本地价格、批量抽电商/垂直站结构化数据、查商业公司画像：接 `web-api-mcp` 才值回月费。
- 接法：托管端点为 `https://mcp.oxylabs.io/web-api-mcp`，认证头 `Authorization: Bearer <key>`；自托管需 Python 3.10+ 与 `uv`。

## 证据边界

Oxylabs 侧的仓库、工具表、参数与定价来自 README、`tools.py` 与官方定价页直读；未购买账号做同查询盲测，因此「Oxylabs 在强反爬场景更强」属机制判断，不是实测对比。OMP 侧的 provider 清单、回退链与 `filterExa` 来自本机 19.4.9/19.4.11 源码与配置。

## See Also

- [OMP web search provider 清单与 fallback](../omp-tips/web-search-provider-inventory.md)
- [Agent 浏览器与 chrome-devtools-mcp 的分工](../agent-tooling/agent-browser-vs-chrome-devtools-mcp.md)
