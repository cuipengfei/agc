# `read-book` 技能 34 篇网页系列实战记录：CI 无头浏览器超时修复与跨压缩双语断档排查

- **Source**: AGC 仓库 GitHub Actions CI 运行日志（Run `52219304621`、`52220919075`、`52221208949`）、提交 `07c99394b6` 与 `12f2ae508b`、`.agents/skills/read-book/SKILL.md`、`scripts/render_shelf.py` 与 `reading/exploring-generative-ai/map.md`（2026-12-28 至 2026-12-29）
- **Collected**: 2026-12-29
- **Published**: 2026-12-29

## 一、全系列 34 篇网页抓书与精读完结实测（2026-12-28 至 2026-12-29）

- 首次用 `read-book` 跑完多作者网页博客系列《Exploring Generative AI》（官方目录页 `33` 篇 + 第 26 篇官方后续 *Maintainability sensors for coding agents*，合计 `34` 篇、`93` 张本地配图、`68,438` 英文词），跨越 `80` 轮对话与 `12` 轮上下文压缩，全部 `34/34` A 档完结（`reading/exploring-generative-ai/map.md`、`memo.md`、`takeaways.md`）。

## 二、CI 无头 Chromium CDP 超时故障排查与修复（2026-12-28）

- **故障现象**：`Skill behavior checks`（`.github/workflows/skills.yml`）在 Run `52219304621`（head `c918526661`）第 10 步 `Read-book scripts` 中 `35` 个测试挂了 `1` 个（`test_render_shelf.py` 无头浏览器回归），在约 `5` 秒（`50` 次轮询）内未等到 CDP 返回 `shelf.html` 页面 target；其余 `34` 项测试全部通过。
- **两步修复与根因确认**：
  - 提交 `07c99394b6`：在 `.github/workflows/skills.yml` 设置 `CHROME_BIN=/usr/bin/google-chrome`，令 `test_render_shelf.py` 遵守 `CHROME_BIN` 并优先选择 `google-chrome`、CI 缺失浏览器改为失败、保留浏览器 stderr 输出。重跑 CI Run `52220919075` 仍超时，但新增 stderr 证实 DevTools 已监听且进程未崩溃（`returncode=None`），排除崩溃假说，坐实为冷启动页面 target 就绪慢于 `5` 秒。
  - 提交 `12f2ae508b`：将 `test_render_shelf.py` 等待页面 target 的上限由 `50` 次轮询（约 `5` 秒）改为 `20` 秒单调时钟期限，且检测到浏览器进程退出时提前终止等待。
- **验证结果**：CI Run `52221208949`（`Skill behavior checks`）全部 `35` 项通过、`0` 跳过；`gitleaks` Run `52221208905` 通过；本地 `/usr/bin/chromium` 运行 `35` 项全过、`0` 跳过。
- **遗留已知边界**：
  - `.github/workflows/skills.yml` 的 `paths` 未包含 `wiki/software-fundamentals-reading/classified-master-reading-index.md`，单独修改书架主索引不会触发该 workflow。
  - runner 使用未固定版本的 `ubuntu-latest`（实测 Ubuntu 26.04、Python 3.14.4），存在环境漂移风险。

## 三、长会话跨压缩后漏翻双语的根因诊断（2026-12-29）

- **故障现象**：读完第 29–31 篇并经历上下文压缩后，推进最后三篇（第 32–34 篇）时，agent 读到磁盘上由 `split_book.py` 切出的纯英文原稿，未按本书既有惯例先转成中英上下对照就直接以纯英文打开 Plannotator。
- **根因排查（排除外部上下文污染）**：核对 `<memories>` 与 `<conversation-checkpoint>` 均无第三方污染；真正原因是三个结构断档叠加一次局部漏读：
  - `reading/exploring-generative-ai/map.md` 第 4–12 行明确写明「单章审读阶段按中英上下对照 + Plannotator 原生提示框标记」，但 `render_shelf.py status <slug>` 仅输出 `Progress`、`Next A`、`Last memo`、`Carry-forward`、`Files`，未透传 `map.md` 头部的 `Reader Ruler` 与阅读格式约定。
  - `.agents/skills/read-book/SKILL.md` 入口路由第 3 条未要求续读时回读 `map.md` 头部，且阶段 1 第 1 条写着「译本读前纠错与核验（译本或双语对照章必做，原版原文跳过）」，缺少「按 `map.md` 约定将纯英文原章先转为双语对照」的前置分支。
  - 上下文压缩摘要保留了前批「译文修正处数」，却未保留「前批由纯英文转为双语」的操作记录；叠加 agent 仅读取 `map.md` 表格尾部第 45–70 行取文件名，触发了错误跳过。
- **待修方向（本轮仅诊断，未修改脚本与 skill）**：在 `render_shelf.py status` 输出中带出 `map.md` 的 `Reader Ruler`／格式约定，并在 `SKILL.md` 阶段 1 显式区分「纯原版直读」与「按 `map.md` 约定需先双语对照再校对」。
