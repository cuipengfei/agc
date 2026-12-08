# Web 信息源变更后的增量采集设计

> Sources: 本仓库 info-tracker 采集器源码、测试与运行记录，2026-12-07 至 2026-12-08；GitHub Blog 官方页面与 Feed 直读，2026-12-07
> Raw: [GitHub Blog 迁移与 changelog 采集器修复取证](../../raw/agent-tooling/2026-12-07-github-copilot-changelog-collector-repair.md); [info-tracker 2026-12-08 运行记录与 Copilot Changelog 摘录](../../raw/agent-tooling/2026-12-08-info-tracker-run-and-copilot-changelog.md)
> Updated: 2026-12-08

## Overview

采集器把上游当成不稳定接口：传输方式、文章身份、正文内容和本地状态会分别变化。四层分开处理，源变更时只替换传输层，身份与状态可以迁移，失败也不会被当成「无变化」。

## 四层模型

| 层 | 失效表现 | 设计规则 |
|---|---|---|
| 传输 | API 路径 404，域名跳转 | 读取官方当前页面；RSS 只用于新鲜度 |
| 身份 | 旧整数 ID 不再出现 | 使用 canonical URL 路径；换键时迁移旧记录 |
| 内容 | 修改时间不变，正文已改 | 归一化后比较完整正文 |
| 状态 | 重复报新增或漏报修改 | 完整采集成功后原子写入；失败保留旧状态 |

GitHub Blog 的案例里，`https://github.blog/changelog/` 301 到 `https://blog.github.com/changelog/`，`/wp-json/wp/v2/changelogs` 返回 404。旧文章 URL 仍返回 301 并指向新域名，身份层还能靠旧路径迁移。

## 身份与迁移

文章身份选稳定的 canonical URL 路径或 slug，避免依赖平台分配的整数 ID。换标识方案时，用旧记录的 URL 路径映射到新键，保留 cutoff 与已见文章集合；先归一化再比较。否则下一次运行会把历史文章全部报成新增。

## 增量判定

发布时间决定新增，修改时间不足以决定修改。已跟踪的文章要重新抓取并比较正文。列表日期可能只有日期粒度，比正文里的 UTC 发布时间早一天；边界比较按最粗粒度放宽一天。

## 归档分页

沿 `rel=next` 或年度归档向后翻，直到本页最旧条目到达 cutoff。案例中的站点按年份分页，2026 年的列表通过 `rel=next` 指向 2025 年；跨年时继续进入上一年归档。固定页数会在发布密集或稀疏时出错。

## 失败语义

空列表、缺日期、缺链接、缺结构化数据、非法 JSON、分页循环都应报错。只有完整采集成功后才写状态，写入使用临时文件替换。把抓取失败报告成「无变化」会让损坏静默累积。

## 测试形状

fixture 覆盖页面结构，假网络隔离外部依赖；用例覆盖日期边界、跨年分页、重复条目、标签精确匹配、旧状态迁移、正文修改、畸形响应、写入失败后重试。真实抓取只做一次隔离冒烟，证明当前页面可解析；生产状态迁移与历史回填是单独步骤。

2026-12-07 案例的测试结果为 29 项通过；隔离冒烟抓取 5 篇文章，包含最近 3 篇。2026-12-08 实际生产运行（`20261208T121059.296530Z.json`）恢复正常，`github_copilot_changelog` 返回 `status: "ok"`、83 条变更（`added: 9`, `modified: 74`），其中 74 条 `modified` 来自 `old_article != article` 的记录比对（发布日期 2026-10-14 至 2026-11-25），表示归一化记录与此前本地基线不同，并不直接等同于 74 篇文章发生了实质内容改写。

## 依赖与运行

HTML 解析器属于运行时依赖，写入 requirements 清单并固定版本。案例使用 `beautifulsoup4==4.14.3`，本地与 CI 使用同一条 `uv run --with-requirements` 命令。

## See Also

- [配置清单类 skill 的证据复用与确定性检查](config-inventory-skill-maintenance.md)
- [Horizon 架构与部署方式](../horizon/horizon-architecture-and-deployment.md)
