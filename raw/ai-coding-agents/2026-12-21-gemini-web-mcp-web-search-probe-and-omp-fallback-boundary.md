# gemini-web MCP web_search 实测与 OMP 19.8.6 搜索回退链边界摘录

> Source: 本机直连 http://127.0.0.1:8083/mcp 实测、8 条返回 URL HTTP 检查、OMP 19.8.6 cli.js 与 dist/types/（extensions/types.d.ts、config/model-registry.d.ts）直读及 /home/cpf/.omp/agent/config.yml 核对
> Collected: 2026-12-21
> Published: Unknown

注：请求头从 `/home/cpf/.omp/agent/mcp.json` 内存读取，未打印或记录认证字面值。

## 1. `http://127.0.0.1:8083/mcp` `web_search` 接口与鉴权

- 不带认证头调用 `initialize` 返回 `HTTP Error 401: Unauthorized`。
- 带认证头后 `initialize`、`tools/list`、`tools/call` 均返回 HTTP `200`（`Content-Type: application/json`，无 `mcp-session-id`）。
- 工具 schema：`name: "web_search"`，唯一必填参数 `query`（string），无 `recency`、`limit`、`site` 等过滤参数。
- 返回格式：单个 `text` block，含 Markdown 综合回答与末尾 `Sources:` 直链列表，无 `structuredContent`。

## 2. 两轮现场冒烟（2026-12-21）

### TEST 1：`Google Gemini Decisions API gemini-decision-2 pricing and question types`

- 耗时：`13.69s`，`raw_len=2419`，`block 0 len=2317`。
- 内容与官方文档口径一致：`2026-12-15` 发布、1,000 题、262,144 input tokens、`$0.10` / 1M 输入、0 output tokens、`noul`（0–1）/`choice`（2–255）/`score`（spread-aware confidence）。
- 4 条返回 URL 检查：
  - `OK 200`：`https://aistudio.google.com/docs/models/gemini-decision-2`
  - `OK 200`：`https://www.rezolve.ai/blog/gemini-decisions-api`
  - `OK 200`：`https://viktor.com/blog/gemini-decision-2-question-types`
  - `OK 200`：`https://vercel.com/i/what-is-gemini-decision-2`

### TEST 2：`fal Stencil Labs acquisition December 2026`

- 耗时：`15.37s`，`raw_len=2191`，`block 0 len=2100`。
- 内容命中 `2026-12-17` 收购、`fal Agent`、`fal Worlds`、Can Bölük 与 Meehir Patel；但将 `omp pass` Core 季付折合价（`$29.67` 每 3 个月即 `$9.89`/月，月付 `$14.99`/月）压成一句 `starting at $9.89/month`。
- 4 条返回 URL 检查（全部为二手聚合站，未给 `fal.ai` / Stencil 官博或 `https://pass.omp.sh/`）：
  - `OK 200`：`https://dealroom.co/news/183124-fal-buys-stencil-labs-to-put-coding-agents-under-its-ai-video-tools/`
  - `OK 200`：`https://www.findgoodai.com/fal-acquires-omp-launches-omp-pass/`
  - `ERR URLError`（`SSL: UNEXPECTED_EOF_WHILE_READING`）：`https://i10x.ai/news/fal-acquires-stencil-labs-omp-coding-agent-ai-video`
  - `OK 200`：`https://explainx.ai/blog/fal-acquires-stencil-labs-omp-creative-coding-fal-agent-fal-worlds-omp-pass-december-2026`

## 3. OMP 19.8.6 `retry.fallbackChains.web` 与扩展接口边界

- `omp models --kind search` 固定列出 25 个内置引擎：`brave`, `deepseek`, `duckduckgo`, `ecosia`, `exa`, `firecrawl`, `google`, `hackernews`, `hosted`, `jina`, `kagi`, `keenable`, `kimi`, `mojeek`, `ollama`, `parallel`, `perplexity`, `public`, `searxng`, `sofya`, `startpage`, `synthetic`, `tavily`, `tinyfish`, `zai`。
- 本机 `/home/cpf/.omp/agent/config.yml` 当前配置：`webSearchProviderChoice: true`（第 63 行）、`modelRoles.web: web/exa`（第 96 行）、`retry.fallbackChains.web`（第 280–284 行）依次为 `web/parallel`、`web/firecrawl`、`copilot-api/gpt-6.1-terra`、`web/tavily`（完整配置链：`web/exa` → `web/parallel` → `web/firecrawl` → `copilot-api/gpt-6.1-terra` → `web/tavily`）。
- `cli.js` 的 `tpi()` 通过 `Hu("web", s, a)` 与 `rVl(e)` 解析 `web` 角色链（`Ci(e)==="search"?e.id:e.webSearch`），不支持直接挂载自定义 HTTP MCP。当 `webSearchProviderChoice` 开启且显式传入非 `"auto"` 的 `provider` 参数时，`tpi()` 执行 `f = f.filter((P) => rVl(P.model) === d)`（为空则直接返回错误），仅保留匹配的候选，不会按整条回退链继续回退；显式传入 `n.model` 时同样仅执行该单模型。
- `ExtensionAPI` 无独立 `registerSearchProvider` 钩子，但源码存在两条扩展候选路径（均未实测或安装）：
  1. `registerProvider` 的 `webSearch` 回调：`dist/types/config/model-registry.d.ts`（第 479、505、673 行）与 `dist/types/extensibility/extensions/types.d.ts`（第 2001、2036、2057 行）提供 `ProviderConfigInput.webSearch?(params: SearchParams): Promise<SearchResponse>` 与 `getProviderWebSearch(provider)`；`cli.js` 的 `tpi()` 在解析候选并通过 `B.webSearch`/`isAvailable` 检查后，执行 `Q = a.getProviderWebSearch(B.provider), z = await (Q ? Q(X) : N.search(X))` 替代原 grounding 请求。该方案尚未实测，端到端可行性未知。
  2. `registerTool` 同名重注册 built-in 工具并经原生委托调用原实现（先走当前配置链 `web/exa` → `web/parallel` → `web/firecrawl` → `copilot-api/gpt-6.1-terra` → `web/tavily`，失败后再回退至本地 `http://127.0.0.1:8083/mcp` `web_search`），同样未编写或安装。
