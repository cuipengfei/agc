# Poteto Pyramid v2 与软件工厂直播摘录（2026-12-10）

> Source: https://www.youtube.com/watch?v=7_kbBlaCQ9k (Matt Palmer × Lauren Tan 直播，1:32:41); https://wayne.is-a.dev/blog/poteto-software-factory/ (截帧与双 Whisper 模型交叉转录); https://pjfp.com/lauren-tan-software-factories-fix-loop-before-automating/ ; https://ai-heartland.com/agent/software-factory/ ; https://ai-heartland.com/agent/judgement-last-job/
> Collected: 2026-12-20
> Published: 2026-12-10（YouTube 发布日期；部分站点按时区记 2026-12-11）

注：原 YouTube 视频无官方字幕，本机未安装 `yt-dlp`，未直接读取或收听视频音轨。以下原话引文、白板文字与时间戳均整理自 Wayne Chiu 对直播的截帧与双 Whisper 模型交叉转录（仅保留两模型一致词汇），并对照 `pjfp.com`（2026-12-11）、`ai-heartland.com/agent/software-factory/`（2026-12-12）与 `ai-heartland.com/agent/judgement-last-job/`（2026-12-14）核查。`https://poteto-club.betterazalea.chatgpt.site/en/columns/poteto-pyramid-v2/` 返回 HTTP 403，未读取。

## 直播章节时间戳（Matt Palmer X 帖转帖记录）

- `0:00` Intro
- `2:54` The future of engineering
- `10:42` Taste (sorry)
- `18:53` What is a software factory?
- `32:24` Verification at scale
- `39:25` The poteto pyramid v2
- `53:54` DevEx
- `58:38` Ira Glass
- `1:05:56` Buyhards
- `1:13:03` Ship at 85%
- `1:20:59` Q&A

## 软件工厂：触发器加循环（18:53–32:24、48:02）

引自 Wayne Chiu（`https://wayne.is-a.dev/blog/poteto-software-factory/`）：

- `0:37`: `"in hindsight that was a bit too harsh of a term"`（回应此前把 "software factory" 称作 weasel word）
- `0:46`: `"the word software factory i think is very ambiguous"`
- `23:33`: `"it's not that I'm against the concept, I'm against the term"`
- `26:58`: `"I prefer to just call it what for what it is which is an automation"`
- **Figure 1（21:48 白板幻灯片）**：包含三类循环——Low trust（agent writes slop code and a human verifies it；标 `"most people get stuck here"`）、High trust（agent writes good code and verifies its own work）、"Factory."（same loop with an automated trigger on top），收尾句为 `"improve your loop before automating!"`。
- `23:03`: `"all you've done is you've created a new problem for yourself, but you now have to review like a thousand pull requests that are all crap"`
- `26:02`: `"whether it's formally or at runtime"`
- `29:28`–`29:54`: `"If you are in a position where you can actually like one shot things"`，每个项目 low touch 且 agent 能自行合并 PR，`"then that's a signal to you, right, that okay, my loop is actually really high quality"`，`"only at that point should you start to bring in like these triggers"`。
- 触发器示例（`pjfp.com`、`ai-heartland.com/agent/software-factory/`）：email、Slack 消息、webhook、app crash 日志、cron 定时任务、监控告警。

## Poteto Pyramid v2 与底部两层成本（39:25–47:40）

引自 Wayne Chiu（`https://wayne.is-a.dev/blog/poteto-software-factory/`）：

- **Figure 2（39:47 白板幻灯片 `"the poteto pyramid"`）**：
  - 标题：`"how do i trust my agents more?"`
  - 自上而下五层：`codebase`、`static analysis`（列表含 tests 和 CI）、`verification`、`prose`、`human review`。
  - 左侧：直播现场画上红色箭头，标明 cost 越往下越高。
  - 与 11 月 X 线程版（附录 **Figure 5**）对比：切片仍是同一组五层；新增的是标题、左侧红色成本箭头，以及把 `verification` 下方标注从 `"(formal, empirical)"` 改为 `"(formal, runtime)"`。
- `25:54`: `"was missing one slice, which was verification"`（谈及更早版本的金字塔少了一层验证）
- **底部两层为什么最贵**：
  - Prose 每次对话消耗 token：`40:57` `"you start your conversation and you're like, why am I already at like 10% context window use?"`；`41:15` `"and not just for you, but everyone working in your code base is just wasting tokens"`。
  - Prose 换新模型需重跑 eval：`44:47` `"every time a new model comes out you should actually do the evals again"`（示例为 LLM as a judge with a rubric）。
  - 人工审查按薪资计费：`45:19` 把工程师年薪除以年工时得出审一个 PR 一小时的成本；`45:33` `"chances are that's way higher than a bunch of tokens"`。
  - 重复工作脚本化：`42:28` 按固定模板制作幻灯片等重复任务可用 script 或 generator，减少 tool call。
  - 确定性检查与团队全员约束：`45:57` `"someone actually called me a token princess"`；`46:23` 移到 `"into determinism"`、`"doesn't cost tokens"`；`46:39` `"even if another co-worker were to ... like open a PR to my repo, I don't have to worry that they're not using the right skill"`，因为 `"the CI will catch it"`。

## 大规模验证与 Buyhards 顺序（32:24–39:25、64:20–80:00）

- `33:13`–`33:45`：Grok Bot 客户端发版前启动一个编排多个 agent 的项目，在独立虚拟机运行生产构建并点击测试新功能，通过 fuzz tests 才发版。
- `36:01`：Property-based tests 断言任意输入返回合理输出并跑成千上万乃至数百万组输入。
- `37:07`：UI 层推荐 Antithesis 开源的 Bombadil，它不是 agent，而是随机点击、快速输入字符并尝试所有快捷键的测试运行器。
- `38:10`：Matt Palmer 化用 Eric S. Raymond 说法提出 `"given enough tokens, all bugs are shallow"`。
- `66:28`–`68:20`：把还没做产品就想建工厂的人比作刚开始打网球就买 5,000 美元球拍（`five thousand dollar racket`），聊天区称之为 `buyhards`。
- `77:35` / `79:38`：`"if you're still trying to build your product, right, I would say don't even think about the factory at all. The factory is a distraction."`；`"mute the word factory, right? If you're building your product, just mute that word."`
- `78:33`–`79:17`：早期由自己充当人工工厂（收集用户反馈 → 交给 agent 修 → 发布），等到 `"bottlenecked by velocity"` 时再做自动化。
- `7:46`–`8:05` / `2026-12-10` 帖 / `88:41`：Grok Bot 框架 Dune 把团队工程品味编码进框架；`"the language you choose is a form of agent harness"`；`"in Rust, ... the language forces the agent to write memory safe code"`。

## 二手整理差异与证据边界

- `https://ai-heartland.com/agent/software-factory/`（2026-12-12）在图示中把 `poteto pyramid v2` 排为 4 格，把「文章・人のレビュー」合为第 4 格；对照 Wayne Chiu 截帧描述，直播原始画面是 5 层。
- `https://ai-heartland.com/agent/judgement-last-job/`（2026-12-14）指出，该对谈未给出迁移前后的实测对照数字：1,000 个 PR、延迟从 100ms 压到 10ms 均是例示，未给出引入确定性检查后审查耗时或漏检率的变化。
- `10%` 上下文占用与「审查一小时」均为直播示例与经验估算，无受控基准。
