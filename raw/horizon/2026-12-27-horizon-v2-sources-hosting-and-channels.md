# Thysrael/Horizon 2026-12-27 主分支演进：v2.0.0、10 类信息源、托管与消费渠道核对

> Source: GitHub 仓库 Thysrael/Horizon（https://github.com/Thysrael/Horizon）2026-12-27 主分支 repo_view、README.md、docs/configuration.md、docs/scrapers.md、src/scrapers/、src/services/pages.py、docs/feed-zh.xml、docker-compose.yml、.github/workflows/daily-summary.yml.disabled 与最新 commits
> Collected: 2026-12-27
> Published: 2026-12-27

验证级别：`[OBS]` = 2026-12-27 静态读取上游仓库主分支文档与源码；`[UNVERIFIED]` = 已知存在但未在本机实跑或送达实测。

本文件记录 2026-12-27 对 `Thysrael/Horizon` 主分支的静态核对结果，重点覆盖相对 2026-11-04 既有 wiki 记录发生的变化（含 `v2.0.0` 自定义 Profile、信息源增删、WeCom 原生卡片/附件与 Pages 分语言 Atom 订阅源）。

## 一、仓库快照与 v2.0.0 核心演进

- `[OBS]` `github repo_view --repo Thysrael/Horizon`（2026-12-27 抓取）：Primary language 为 Python，Stars `19765`，Forks `2725`，Updated `2026-12-27T03:30:33Z`，Homepage `https://www.horizon1123.top`，License MIT。
- `[OBS]` README「What's New」标明最新大版本为 **v2.0.0: Custom Profiles**；内置 Processing Profiles 增至 **5 套**（在原有 `tech-news`、`tech-blog`、`finance-news`、`ai-creator` 之外新增 `flightsim-news`），用户可复制 profile 目录仅改 Markdown 提示词与 JSON block 定义，无需改 Python 代码。
- `[OBS]` 流水线补充阶段新增历史简报检索工具 `history_search`（结合往期简报上下文、联网背景与社区评论），并支持 `digest.max_items`、`category_groups` 与 per-profile 配额均衡，避免单一高频主题刷屏。
- `[OBS]` 安装与配置入口新增 **Agent Skill**（需 Node.js 22.20+，通过 `npx skills add Thysrael/Horizon --skill horizon -g` 安装给 Claude Code、Codex、OpenCode、OpenClaw），并继续提供交互式向导 `uv run horizon-wizard` 与 `openai-chatgpt`（Sign in with ChatGPT 免 API key）支持。

## 二、信息源现状（共 10 类，OSS Insight 已移除、Bluesky 新增）

`[OBS]` 对照 `src/scrapers/`、`README.md`、`docs/configuration.md` 与 `docs/scrapers.md`：

1. **RSS / Atom**（`src/scrapers/rss.py`）：任意 RSS/Atom 订阅源，最多 3 路并发（同主机名串行）；基础安装内置 `trafilatura` 正文全文提取，亦支持接 Firecrawl、Outcrawl、SpecStream 等提取器。
2. **Hacker News**（`src/scrapers/hackernews.py`）：Firebase HN API 拉取热门条目（按 `min_score` 过滤）并并发抓取前 5 条高赞评论（单条截断 500 字符）。
3. **Reddit**（`src/scrapers/reddit.py`）：免 API key 公开抓取指定 Subreddit 与用户帖子及高赞评论（优先 `old.reddit.com` HTML，JSON 与 RSS 兜底；正文截断 1500 字符、评论截断 500 字符）。
4. **Telegram**（`src/scrapers/telegram.py`）：抓取 `https://t.me/s/<channel>` 公开网页预览，免 API key，仅支持公开频道（默认 `fetch_limit: 20`）。
5. **Twitter / X**（`src/scrapers/twitter.py`、`src/scrapers/twitter_playwright.py`）：支持两种模式——默认 **Apify** 模式（调用 `altimis/scweet` actor，需 `APIFY_TOKEN` 与额度，支持用户时间线、关键词搜索与可选高赞回复正文扩展 `fetch_reply_text`）；新增 **Playwright** 模式（`"mode": "playwright"`，需已登录 X 账号导出的 Cookie 文件，默认匹配 `data/x_cookies_*.json`，免 Apify 费用，但仅支持用户时间线，不支持关键词搜索与回复正文，且默认 `Dockerfile` 未预装 Playwright 浏览器与系统依赖）。
6. **Bluesky**（`src/scrapers/bluesky.py`，2026-12-27 提交 `9f9b2c4` 新增）：免登录调用 ATProto AppView HTTP API，支持公开账号动态与关键词搜索；默认作者流走 `https://public.api.bsky.app`，关键词搜索走 `https://api.bsky.app`（因 `public.api.bsky.app` 对未认证 `searchPosts` 返回 HTTP 403），默认 `fetch_limit: 30`（上限 100）。
7. **GitHub**（`src/scrapers/github.py`）：支持三类目标——`user_events`（公开用户活动，最多近期 300 条）、`repo_releases`（仓库发布）与新增的 **`trending`**（网页抓取 `https://github.com/trending`，支持 `since` daily/weekly/monthly、`language` 与 `spoken_language` 筛选）；可选 `GITHUB_TOKEN` 将限流从 60 提至 5000 req/hr。
8. **OpenBB**（`src/scrapers/openbb.py`）：需装可选依赖 `uv sync --extra openbb`；按观察列表（watchlist）从 yfinance、Benzinga、FMP、Intrinio、Tiingo、SEC、Federal Reserve 等抓公司新闻，并新增可选 `fetch_filings`（默认关闭，`filings_provider` 默认 `sec`）拉取监管公告元数据。
9. **GDELT**（`src/scrapers/gdelt.py`）：免费免 key 调用 GDELT 2.0 DOC API（`https://api.gdeltproject.org/api/v2/doc/doc`），按关键词及 `sourcelang:`/`sourcecountry:` 检索全球新闻，单次上限 250 条。
10. **Google News**（`src/scrapers/google_news.py`）：免费免 key 调用 `https://news.google.com/rss/search`，支持按时间窗口（100 小时内用 `when:<hours>h`，更长用 `after:YYYY-MM-DD`）与 `hl`/`gl`/`ceid` 地区语言检索。
- **已移除源（OSS Insight）**：`docs/configuration.md` 专节说明 OSS Insight 于 `2026-12-04` 关停、`api.ossinsight.io` 返回 `410 Gone`，Horizon 已移除 `ossinsight` 抓取器；旧配置中若保留 `sources.ossinsight` 仍可加载但会被忽略，若处于启用状态每次运行打印 warning。

## 三、托管方式与社区入口

- `[OBS]` 仍为批处理形态，无官方托管云服务，4 种运行方式：GitHub Actions + GitHub Pages 定时工作流（`.github/workflows/daily-summary.yml.disabled`，cron 为 `0 23 * * *`，新增 `bash scripts/pages-language-index.sh --include-published` 步骤生成按月分语言索引后部署 `./docs` 到 `gh-pages`）、本机/VPS Python（`uv`）加系统 cron / systemd timer、Docker / Docker Compose（`restart: "no"`，定时靠宿主机触发）、以及 MCP Server（`uv run horizon-mcp`，7 个阶段工具）与 Agent Skill。
- `[OBS]` README 列出两个第三方社区项目（非官方内置）：**MastHead**（`https://github.com/ianewsfr-a11y/masthead`，本地 Web 控制台，可分阶段运行并查看每条新闻入选/合并/淘汰原因）与 **Hovq**（`https://github.com/DEGSOL/HorizonManager`，Android 伴侣 App，经 SSH 连至用户自建 Ubuntu Server 24.04 LTS 或 Debian 12 VPS 安装与管理 Horizon）。

## 四、消费渠道增量（WeCom 原生模式与 Pages 分语言 Atom 订阅源）

- `[OBS]` **Webhook 新增企业微信群机器人原生支持**（`platform: "wecom"`，`src/services/wecom.py` 与 `docs/configuration.md`）：
  - 在 `delivery: "summary"` 模式下检查渲染后 Markdown（含标题）的 UTF-8 字节数是否超过企业微信 **4096 字节**上限：未超限直接发单条 Markdown；超限时自动转为单张 `template_card`（`text_notice`），显示头条摘要与完整版入口。
  - 若配置了 `published_url`（支持 `#{year}`、`#{month}`、`#{day}`、`#{language}` 等占位符），卡片与跳转行直接打开托管网页版，不上传附件；若未配置 `published_url`，自动调用机器人 `upload_media` 接口上传 `Horizon-<date>-<lang>.md` 作为卡片附件（`type: 2`），卡片主点击动作指向头条原文 URL。
  - `delivery: "summary_and_items"` 模式下按条发送 Markdown，不自动切卡片，每条须各自不超过 4096 字节；同时通用 webhook 新增 `overview_position`（`first` 或 `last`）和 `horizon-webhook --dry-run` 预检命令。
- `[OBS]` **GitHub Pages 静态站自带按语言分流的 Atom 订阅源**（`docs/feed-zh.xml`、`docs/feed-en.xml`、`docs/feed-ar.xml`）：由 Jekyll 模板生成，按 `lang` 过滤 `site.posts` 并各保留最近 **7 篇**完整 HTML 内容，可直接导入任意 RSS 阅读器；`src/services/pages.py` 亦对阿拉伯语等 RTL 语言自动包裹 `<div dir="rtl" ...>`。
- `[OBS]` Email（支持纯发信 SMTP 如 Resend 并设 `imap_enabled: false`，或开启 IMAP 监听 `SUBSCRIBE`/`UNSUBSCRIBE`）、WeChat iLink Bot（每条上限 `chunk_size` 4000 字，实测每轮用户消息上下文上限 10 条回复，凭据存于 `<data-dir>/wechat_session.json` 权限 `0600`）、本地 Markdown（`<data-dir>/summaries/`）与 MCP 对话拉取保持延续。

## 五、未测边界

- `[UNVERIFIED]` 未在本机运行 `horizon` 抓取任一信息源，未实测 Playwright X Cookie、Bluesky、WeCom `upload_media`/卡片、WeChat iLink Bot 或 GitHub Pages 实际部署。
- `[UNVERIFIED]` 未审计第三方社区项目 MastHead 与 Hovq 的源码或安全性。
