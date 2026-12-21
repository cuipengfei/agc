# OMP web search: provider 清单、fallback 与凭证来源

> Sources: OMP pi-coding-agent dist/cli.js + types (installed, 2026-09-19); OMP pi-coding-agent source (installed, 2026-09-29); 本机 OMP 19.5.0 源码与 WebSearchTool 实测, 2026-12-11; OMP 19.8.6 cli.js、dist/types/ 与本地 gemini-web MCP web_search 实测, 2026-12-21
> Raw: [web-search-provider-inventory](../../raw/omp-tips/2026-09-19-web-search-provider-inventory.md); [OMP Tavily 原生搜索与本地登录源码摘录](../../raw/omp-tips/2026-09-29-omp-web-search-tavily-source.md); [OMP Tavily 凭据设置的会话摘录](../../raw/omp-tips/2026-09-29-tavily-auth-storage-session.md); [OMP web_search 20 引擎冒烟、4 引擎质量对照与本机链调整摘录](../../raw/omp-tips/2026-12-11-omp-web-search-provider-smoke-and-quality-bench.md); [gemini-web MCP web_search 实测与 OMP 19.8.6 搜索回退链边界摘录](../../raw/ai-coding-agents/2026-12-21-gemini-web-mcp-web-search-probe-and-omp-fallback-boundary.md)
> Updated: 2026-12-21

## Provider 清单

OMP 的 `web_search` 内置工具支持 25 个 provider，分四类：

| 类别 | Provider | 凭证 |
|---|---|---|
| 元选项 | `auto`, `parallel`, `public` | 见下 |
| LLM 原生工具 | `codex`, `anthropic`, `gemini`, `xai` | 各平台 OAuth 或 API key |
| LLM 合成 | `perplexity` | 订阅或 API key |
| API | `exa`, `tavily`, `jina`, `kagi`, `brave`, `zai`, `kimi`, `synthetic`, `ollama`, `tinyfish` | 各 API key |
| API | `firecrawl` | `FIRECRAWL_API_KEY` 或 keyless MCP |
| 自托管 | `searxng` | SEARXNG_ENDPOINT |
| 免凭证爬虫 | `startpage`, `duckduckgo`, `ecosia`, `google`, `mojeek` | 无 |

### 元选项

- `auto`：自动选第一个可用的
- `parallel`：Parallel.ai 搜索 API（`api.parallel.ai/v1beta/search`），**不是**并发编排器。有 `PARALLEL_API_KEY` 走 hosted API；无 key 且无已配置 auth 时 fallback 到 keyless MCP 通道（`search.parallel.ai/mcp`）。已配置 auth 但凭证解析失败时直接报错，不走 keyless。
  > **Status: Outdated** (2026-12-11)
  > 19.5.0 源码常量为 `PARALLEL_MCP_URL = "https://mcp.parallel.ai/mcp"`，本机 `authStorage.keys.source('parallel')` 为 `undefined` 时走该无密钥 MCP 通路；此处旧记的 `search.parallel.ai/mcp` 与当前源码不一致。
- `public`：并发调 5 个免凭证爬虫引擎（startpage/google/duckduckgo/ecosia/mojeek），`Promise.all` 并发 + URL 去重合并。不碰需凭证的 provider。

## Tavily 原生搜索的凭证来源

`web/tavily` 不读取 `search-tavily` MCP URL 里的 `tavilyApiKey`。它通过 AuthStorage 读取 provider `tavily`，也可使用 `TAVILY_API_KEY` 环境变量；`isAvailable()` 只在凭据库已有 `tavily` 或环境变量有值时报告可用，没有凭据的候选会在 `web_search` 串行链中被跳过。缺钥错误提示列出的支持方式为设置 `TAVILY_API_KEY` 或给 provider `tavily` 配置 API key。

可手动执行：

```bash
omp auth-broker login tavily
```

该命令把交互输入保存到 OMP 的凭据库（本机路径 `~/.omp/agent/agent.db`）。2026-09-29 在本机 OMP `omp/18.4.3` 上验证过：凭据记录存在且启用，记录与 `search-tavily` 的 MCP URL 中的 key 相同，新进程读取 `AuthStorage.keys.source("tavily")` 可用。未验证 Tavily 服务端是否接受该 key、当前额度，以及已经运行的 OMP 会话是否自动刷新新凭据。轮换 key 时，需要同时更新 MCP URL 和 OMP 凭据库，才能让两个入口继续使用同一把 key。

## Fallback 逻辑

串行链：按顺序逐个尝试，失败换下一个。

1. `isAvailable()` 检查凭证/端点 → 不可用则 auto 跳过、显式指定则报错
2. 搜索失败 → 记录到 `failures[]` → 继续下一个
3. 全部失败 → 汇总输出
4. 每 provider 默认 60 秒超时，上限 300 秒（`providers.webSearchTimeoutSeconds`）

**不支持**并发多 provider + 合并结果。fallback 是串行的，一次只试一个。

## webSearchOrder 语义

已列 provider 优先；**未列 provider 仍按内置相对顺序追加**。不会因为有 webSearchOrder 就丢掉没列的 provider。

## LLM 可见的工具 schema

LLM 只能传 `query`（必填）、`limit`、`max_tokens`、`num_search_results`、`recency`、`temperature`。**不能选 provider**。
> **Status: Outdated** (2026-12-11)
> 19.5.0 起，开关 `providers.webSearchProviderChoice` 打开时 `web_search` 额外暴露可选参数 `provider`，取值为 `auto` 加当前 `web` 链的搜索引擎家族（去重）。省略或 `auto` 走整条链并回退；点名单个引擎失败时不回退。枚举在会话首次读取时构建并缓存。

## 查询语法增强

OMP 解析 query 中的 `site:`、`before:`/`after:`、`intitle:`、`inurl:`、`filetype:`、`"exact phrase"`、`-term`、`OR`。支持原生过滤的 provider 映射到 API 参数；不支持的做后置过滤。

## 引擎实测质量（19.5.0，本机）

20 引擎冒烟后只有 4 个返回结果：`exa`（2342ms）、`parallel`（2776ms）、`firecrawl`（4648ms）、`openai`（`copilot-api/gpt-6.1-terra`，7164ms）。其余失败形态：`tavily` 返回 432 套餐额度用尽；`kimi` 403；`duckduckgo` 触发 bot 校验；`startpage` 与 `public` 无可渲染内容；`perplexity` 匿名配额/登录墙；`mojeek` 风控墙；`ecosia` 与 `google` 15 秒超时；`jina`、`zai`、`tinyfish`、`kagi`、`brave`、`synthetic`、`ollama` 未配置凭据。

在 `Settings.init({ cwd: "/tmp" })` 之后复测 9 项，排除初始化不全造成的假阴性：7 个未配置凭据的引擎仍不可用，`perplexity` 命中 5 分钟 429 冷却。**教训**：脚本直调 `WebSearchTool` 前不初始化设置，会让依赖全局设置的引擎（如 `exa`）误报 `Settings not initialized`。

3 题质量对照（当日 GitHub 新发布、中文 WSL2+mihomo 排障、Anthropic 官方文档 `OR` 查询），放宽到 90 秒超时后按内容质量排序：`exa` > `openai`（`copilot-api/gpt-6.1-terra`）> `parallel` > `firecrawl`。`exa` 三题都是 5 条零重复且摘录切中答案段；`openai` 的 Q1/Q3 准确但 Q2 返回 504，且只给综合摘要；`parallel` 摘录最长（单条最长 3989 字符）但去重差、Q1 连续两轮 `ECONNRESET`；`firecrawl` 最稳但极新内容索引滞后、摘录偏页头。

## 无匿名通路的引擎

`web/tavily` 只有 API key 通路：`isAvailable()` 要求凭据库有 `tavily` 或环境变量 `TAVILY_API_KEY`，请求固定带 `Authorization: Bearer <apiKey>`，无匿名回退，删掉 key 只会报 `Tavily credentials not found`。

`web/parallel` 相反：`isAvailable()` 恒为 `true`，无凭据时走公开 MCP（只发查询与目标，不带会话或模型标识），已配置凭据但解析失败则直接报错、不降级到匿名。

## 2026-12-21 核查：自定义 HTTP MCP 接入 `retry.fallbackChains.web` 的边界（OMP 19.8.6）

- **固定内置目录与当前配置链**：`omp models --kind search` 固定列出 25 个内置引擎（`brave`、`deepseek`、`duckduckgo`、`ecosia`、`exa`、`firecrawl`、`google`、`hackernews`、`hosted`、`jina`、`kagi`、`keenable`、`kimi`、`mojeek`、`ollama`、`parallel`、`perplexity`、`public`、`searxng`、`sofya`、`startpage`、`synthetic`、`tavily`、`tinyfish`、`zai`）。本机 `/home/cpf/.omp/agent/config.yml` 当前配置为 `webSearchProviderChoice: true`、`modelRoles.web: web/exa`，`retry.fallbackChains.web` 为 `web/parallel` → `web/firecrawl` → `copilot-api/gpt-6.1-terra` → `web/tavily`（完整链：`web/exa` → `web/parallel` → `web/firecrawl` → `copilot-api/gpt-6.1-terra` → `web/tavily`）。
- **不可直挂自定义 HTTP MCP 及显式选路边界**：OMP 19.8.6 `cli.js` 中 `tpi()` 经 `Hu("web", s, a)` 与 `rVl(e)` 解析 `web` 角色链（`Ci(e)==="search"?e.id:e.webSearch`），只识别内置 `search` 引擎或具备 `webSearch` 能力的模型，不支持将本地 `http://127.0.0.1:8083/mcp` 的 `web_search` 直接配进 `retry.fallbackChains.web`。当 `webSearchProviderChoice` 开启且调用方显式指定非 `"auto"` 的 `provider` 时，`tpi()` 通过 `f = f.filter((P) => rVl(P.model) === d)` 仅保留匹配项（为空直接报错），不会按整条配置链回退；显式指定 `n.model` 时同样只走该单模型。
- **两条扩展候选路径（均未实测或安装）**：`ExtensionAPI` 无独立 `registerSearchProvider` 钩子，但源码提供两条可能路径：① `registerProvider` 的 `webSearch` 回调（`dist/types/config/model-registry.d.ts` 与 `dist/types/extensibility/extensions/types.d.ts` 定义 `ProviderConfigInput.webSearch?(params: SearchParams): Promise<SearchResponse>`，`cli.js` 的 `tpi()` 经 `getProviderWebSearch(B.provider)` 在 `B.webSearch` 与 `isAvailable` 检查后调用 `Q(X)` 替代 `N.search(X)`），该方案尚未实测，端到端可行性未知，不能排除；② `registerTool` 同名重注册 built-in 工具并委托原实现（先走当前配置链 `web/exa` → `web/parallel` → `web/firecrawl` → `copilot-api/gpt-6.1-terra` → `web/tavily`，失败后再回退至 `http://127.0.0.1:8083/mcp` `web_search`）。该 MCP 工具仅接收 `query`（无 `recency`/`limit`/`site` 且无 `structuredContent`），两条扩展路径当前均未编写或安装。

## See Also

- [自定义 Responses API 端点接入](web-search-custom-responses-provider.md)
- [OMP 19.5.0：按使用行为看变化](../omp/release-19-5-0.md)
- [OMP 中 Gemini Web 模型的双通道机制与平台原生能力边界](../ai-coding-agents/gemini-web-native-capabilities-in-omp.md)
