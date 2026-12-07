# GitHub Blog 迁移与 changelog 采集器修复取证

> Source: 本仓库 `.agents/skills/info-tracker/{SKILL.md,sources.json,scripts/*,requirements.txt}`、`tests/test_info_tracker*.py`、`.github/workflows/skills.yml`、`tools/tern-maintain/ci/check.sh`；GitHub Blog 官方页面与 Feed 直读，2026-12-07
> Collected: 2026-12-07
> Published: Unknown

## A. 失效面

2026-12-07 运行 info-tracker 时，GitHub Copilot changelog 源返回：

```text
GitHub Copilot changelog: HTTP Error 404: Not Found
```

直读结果：

- `https://github.blog/changelog/` 返回 301，`Location: https://blog.github.com/changelog/`。
- 旧文章 URL 仍返回 301 并指向新域名，例如 `https://github.blog/changelog/2026-11-10-github-app-support-for-enterprise-copilot-seat-management` 跳到 `https://blog.github.com/changelog/2026-11-10-github-app-support-for-enterprise-copilot-seat-management/`。
- `https://blog.github.com/wp-json/wp/v2/changelogs?per_page=1` 返回 404。
- `https://blog.github.com/changelog/feed/` 返回 10 条全站最新 changelog；item 带 `<category>`；最新 10 条的发布时间为 2026-12-04 至 2026-12-03，无法覆盖 28 天回溯。

## B. 页面结构

年度列表：

- `https://blog.github.com/changelog/`、`https://blog.github.com/changelog/2026/`、`https://blog.github.com/changelog/2025/` 由 `a[rel="next"]` 串接。
- 条目节点为 `li[data-entry][data-labels]`，常带 `hidden` 属性。
- 标签写在 `data-labels`，按空格分词；`copilot` 需要精确匹配单词。
- 日期在 `time[datetime]`，值为 `YYYY-MM-DD`，只有日期粒度。
- 文章链接为 `a[href^="/changelog/"]`。

文章页：

- `link[rel="canonical"]` 给出文章 URL。
- `script[type="application/ld+json"]` 的 `@graph` 中有一个 `BlogPosting`，包含 `headline`、`datePublished`、`dateModified`。
- 正文容器为 `.markdown-body--changelog`。

## C. 采集器行为

- 文章标识为 canonical URL 的路径，例如 `/changelog/example-1`。
- 旧状态中的 WordPress 整数 ID 按文章 URL 路径迁移到新标识；cutoff 保持 `2026-10-14T14:20:11.678696Z` 不变。
- 列表 cutoff 按 UTC cutoff 减一天；条目日期与标签同时满足才抓取。
- 已跟踪文章每轮重新抓取；新增只在 `published_at >= cutoff` 时报告；归一化记录不同则报告 `modified`。
- 状态写入使用 `release.py` 的 `_write_json`：先写同目录临时文件，再替换目标文件。
- 空列表、缺日期、缺链接、缺 JSON-LD、缺 canonical、缺正文、非法 JSON、非法日期、分页循环都抛出 `ValueError`；任何异常都让来源返回 `status: error`，`changes` 为空，旧状态保留。

## D. 依赖与检查

`requirements.txt`：

```text
beautifulsoup4==4.14.3
```

运行命令：

```bash
uv run --with-requirements .agents/skills/info-tracker/requirements.txt .agents/skills/info-tracker/scripts/run.py
```

CI：

- `.github/workflows/skills.yml` 增加 `astral-sh/setup-uv@v6`，Release tracker 步骤使用同一条 `uv run --with-requirements` 命令。
- `tools/tern-maintain/ci/check.sh` 末尾的根目录 unittest 也改用同一条命令。
- CI 步骤为 6 个。

测试运行：

```text
uv run --with-requirements .agents/skills/info-tracker/requirements.txt python -m unittest discover -s tests -p 'test_info_tracker*.py' -v
...
Ran 29 tests in 0.139s
OK
```

隔离冒烟：

```json
{
  "status": "ok",
  "changes": 5,
  "saved_articles": 5,
  "recent_three_found": 3,
  "recent_titles": [
    "Copilot usage metrics API adds user pull request activity",
    "GitHub Copilot in VS Code, November 2026 releases",
    "GitHub Copilot server-to-server authentication is now generally available"
  ]
}
```

## E. 证据边界

- 测试使用 fixture 模拟页面结构，不访问真实站点。
- 隔离冒烟使用临时副本、空状态和 `2026-12-03T00:00:00Z` cutoff。
- 生产状态仍有 74 篇文章使用旧整数 ID，本次没有执行真实迁移。
- 正文修改路径只有单元测试覆盖，没有在真实站点观察到一次修改。
- 页面结构由站点维护，后续可能变化；空列表与解析失败会直接报错。
