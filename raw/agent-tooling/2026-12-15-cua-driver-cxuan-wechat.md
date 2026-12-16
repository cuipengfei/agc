# Gemini 接入 Cua Driver，我又震惊瘫坐了

> Source: https://mp.weixin.qq.com/s?__biz=MzI0ODk2NDIyMQ==&mid=2247510997&idx=1&sn=bba915b3f6e14f113c99c54854de1ee0
> Collected: 2026-12-16
> Published: 2026-12-15
> Author: cxuanAI（cxuan）

各位小伙伴们大家好，我是 cxuan。

上周末，GPT-6.3 Astra 发布了，结果一发布直接炸场了，与 GPT-6.2 Astra 的口碑形成了鲜明的对比，口碑差距甚至比马里亚纳海沟的纵深还离谱。

然后 Sam Altman 没震惊瘫坐，观众全瘫坐了。

虽然 GPT-6.3 Astra 宣布了提供永久 3 倍额度，但说实话我现在最期待的是 GPT-6.3 Sol 。。。

不过提到 OpenAI ，我最先想到的可能不是模型能力咋样，而是它的 Computer Use 实在是太太太优雅了。

所以把 OpenAI 的那套 Computer Use 用在反重力上会怎么样？

我研究了一圈，还真有一个比较丝滑的 Github --- Cua Diver 。

这是最近在 Computer-Use 圈非常火的开源仓库 trycua/cua 里的核心独立驱动模块。

项目主仓库在 GitHub 上已经冲到了 35.6K+ Star，采用 MIT 开源协议，而且整个驱动底座用 纯 Rust 重写过（当前稳定版已迭代到 v0.73.7），原生支持 macOS、Windows 和 Linux。

它不绑定任何大模型、不需要起虚拟机、不抢你的鼠标和窗口焦点，直接把真实桌面的原生 App 与浏览器操控能力封装成标准 MCP、CLI 和 Python / TypeScript 原生 SDK。

你只需要把 cua-driver 装在本机，配进 Antigravity 或者其他 Coding Agent 中。

然后你在前台该回微信回微信、该写代码写代码，Gemini 就在后台帮你默默把桌面活干完了。

这篇就跟大家说一说 cua-driver 到底强在哪、和现有主流 Computer Use 方案差在哪里，以及怎么在几分钟内把它丝滑地接进 Gemini 4 Neon 跑起来。

## 它和现在主流 Computer Use 方案有什么不一样？

截止到现在为止，市面上的 Computer Use 已经分化出了三条很成熟的路线：

• 云电脑 / 虚拟沙箱：确实不抢你的鼠标，但跟你本机环境彻底割裂，你电脑里已登录的微信、Keynote、Obsidian、本地资料和内部客户端全不在里面，每次还得倒腾文件、反复登录；

• 浏览器自动化（Playwright / Chrome MCP）：只针对网页的情况，在网页里面跑一下已经很丝滑了，但是一碰到 macOS 、Windows 原生桌面软件就不太行了。

• 原生 OpenAI Computer Use：本机后台操控已经做得足够优雅，但能力跟自家客户端强绑定，你压根没法拆出来喂给 Gemini 4 Neon 或自己顺手的 Agent。

而 cua-driver 就是针对这些痛点而生的：

把它接进 Agent 之后，平时那些桌面端的活，都可以直接交给它了。

给大家看个最直观的例子，来自于 Cua 官方。

Cua 官方用 Gemini 4 后台跑了 8 分钟、调了 173 次工具，把白板照片直接做成 3 页 Keynote，而人类同步在右侧聊天窗手敲的 2000 + 个英文字母一个没有被打断。

值得一提的是，cua-driver 并不是一个孤立小脚本，它背后是 Cua 正在搭建的一整套 Computer-Use 2.0 生态：

• Cua Spaces：macOS 桌面管理套件，把你手头多台电脑或云端算力聚成 Agent 专属虚拟桌面，支持把已登录软件直接 Teleport 进沙箱，以及人机同屏双光标协作；

• Lume：专为 Apple Silicon 打造的本地轻量 macOS / Linux 虚拟机引擎；

• Cua Bench & CUA-S1：面向桌面 Agent 的训练评测基准与专用小模型。

而 cua-driver 是整套家族里最轻、完全独立的那一个，你不需要装 Cua Spaces，不需要开任何 VM 或沙箱，直接装在你每天干活的真实电脑上就能跑。

## 如何使用：把 Cua Driver 接进 Gemini

把 cua-driver 装进本机后，让 Gemini 驱动它基本有下面三种姿势：

### 1. 一键安装与 macOS 权限放行

整个驱动编译成了原生二进制，不需要 sudo，全平台一行搞定：

```bash
# macOS / Linux 一键安装（会装好 CuaDriver.app 并软链到 ~/.local/bin/cua-driver）
/bin/bash -c "$(curl -fsSL https://cua.ai/driver/install.sh)"
```

Windows PowerShell 用户直接跑这一行：

```powershell
irm https://cua.ai/driver/install.ps1 | iex
cua-driver autostart kick
```

如果你不想安装脚本自动修改本机 Claude Code 、反重力的配置，在 macOS 或者 Linux 上加上 `--no-connect` 就行。

macOS 同学装完记得跑这一步权限引导：

```bash
cua-driver permissions grant
```

因为 macOS 的隐私权限是按应用身份归属的，这条命令会以 `/Applications/CuaDriver.app` 的精确签名身份拉起引导窗，带你依次在「系统设置 → 隐私与安全性」里打开 辅助功能 和 录屏与系统录音 两个开关。

设置完成后用两条命令确认一下：

```bash
cua-driver permissions status
cua-driver doctor
```

### 2. 两种方式接入 Gemini

#### 姿势 A：零代码接 Antigravity（最推荐）

如果你平时就在用 Google 的 Antigravity 或者 agy CLI，直接一行命令就能把 cua-driver 作为本地 stdio MCP 挂上去：

```bash
agy mcp add cua-driver "$(command -v cua-driver)" mcp
agy mcp list
```

如果你不想每次工具调用都手动点批准，可以在 `~/.gemini/antigravity-cli/settings.json` 里补一条白名单规则：

```json
{
  "permissions": {
    "allow": ["mcp(cua-driver/*)"]
  }
}
```

如果你懒得自己手动折腾，也可以直接把下面这段话甩给你的 Coding Agent：

Prompt

帮我安装 Cua Driver（https://cua.ai/driver/install.sh），完成后运行 cua-driver doctor 和 cua-driver permissions status 核验环境，再通过 agy mcp add 把 cua-driver 注册到 Antigravity 的 MCP 配置里并执行 agy mcp list 确认生效。

#### 姿势 B：接入自己的自动化脚本

如果你想把这套后台桌面操控嵌进自己的程序，装上官方 Python 或 TypeScript SDK 直连本机驱动就行，工具清单会自动同步给 Gemini API。

走 Gemini 开发者 API 自建流水线时，别忘了去 Google AI Studio 领订阅附带的月度赠金：AI Pro 每月 10 美元、AI Ultra 5x 每月 40 美元、AI Ultra 20x 每月 100 美元。

而且同一套驱动能一鱼多吃：敲一行 `cua-driver connect`，本机的 Claude Code、Codex 等主力 Agent 也能直接共享这套桌面操控能力。

### 3. 本机真机实测：Gemini 4 Neon 读本地文稿，后台直出 3 页 Keynote

为了验证它的实用性，我在自己的 Mac 上实装了一下，授权后接进 agy 跑了一遍完整环境：

我直接给 agy 下了一个非常贴近日常 Mac 办公的任务（严禁调用任何 Shell 或 AppleScript，所有桌面操作只能走 cua-driver MCP）：

Prompt

帮我读一下刚写完的《GPT-6.3 Astra 来了.md》，用 cua-driver 在后台已经打开的 Gemini-Astra-Report.key 里做个 3 页简报：封面、核心跑分和成本对比，再加一页双模型分工建议。别碰我另外开着的那几个未命名 Keynote 窗口，也别切到前台抢鼠标，做完顺手保存并核对下数字别写错。

整条执行链跑下来，总共耗时 176 秒，触发了 61 次后台 MCP 调用。

下面三张是我直接从后台 Keynote 窗口实测的，注意看左上角那三颗 macOS 窗口红绿灯，全程全灰，压根没切到前台抢过一次焦点。：

整个过程中，我的蓝牙鼠标就像是没开开关一样一动不动。

这种能把本地 Markdown 资料直接变成 Mac 原生 Keynote 然后做展示的场景，这才是真正能进日常工作流的 Computer Use。

大家可以可以想想，如果让职场人把一大堆的材料直接写成 PPT 的话，那她是不是能马上下班找家餐馆吃漂亮饭去了？

## 写在最后

把 cua-driver 接进 Antigravity 玩了一圈之后，我觉得这玩意还是非常丝滑的。

虽然 Gemini 4 Neon 推理、多模态和代码都拉满了，但唯独缺一套像 OpenAI 那样能直接伸手碰本地原生软件的优雅 Computer Use。cua-driver 相当于用纯 Rust 直接给它焊上了一套在后台默默干活的机械臂。

现在我电脑上的主力配置基本定型了：一边用 Codex 跑降价又提速的 GPT-6.3 Astra，另一边给 Antigravity 里的 Gemini 4 Neon 挂上 cua-driver 直接跑自动化任务，Gemini + Cua Driver，这套组合确实起飞了。

我现在甚至觉得 Gemini 4 Neon + GPT 6.3 Astra 就是现阶段的版本答案了。

至于 Opus 5.5 ，我们还是祝他好运吧。

如果这篇文章你觉得还不错，谢谢你的三连，也希望可以转发给同样关注 AI / 科技 / 开发效率的朋友。 我是 cxuan，我们下期再见。

## 图片中的可读文字摘录

以下为文章内嵌截图的可见文字摘录，用于核对正文未展开的数字与界面；截图里出现的本机用户路径已省略。

- 图 1（文章头图）：无额外正文。
- 图 2（`trycua/cua` 仓库页）：仓库 `trycua/cua`，页面显示 35.6k stars、MIT license；README 开头为 “Scale computer-use 2.0 with open-source drivers, cross-OS sandboxes, and benchmarks for training, evaluation, and data generation.”
- 图 3（`cua-driver` README）：标题与定位为 “Background computer-use driver for any agents. Speaks MCP over stdio; drives native macOS apps without stealing focus.”；页面列出文档、安装与 GitHub 链接，并注明可选视觉感知扩展采用 AGPL-3.0、本体为 MIT。
- 图 4（方案对比图）：按云电脑、浏览器自动化、原生 Computer Use 等路线列出 2026 年 Computer Use 方案对比。
- 图 5（Cua 官方演示）：Gemini 4 在后台用 8 minutes、173 tool calls 制作 3 页 Keynote；右侧聊天窗同步打字，计数显示 `2541/2541 keys`，文字标明人在真实输入、agent 在后台工作。
- 图 6（Cua 产品家族）：Cua Spaces、Lume、Cua Bench、CUA-S1、Cua Driver 的产品图与简介。
- 图 7（“把 Cua Driver 接进 Gemini 的三种姿势”）：
  - 01 接入 Antigravity（零代码·最推荐）：`agy mcp add cua-driver`；CLI / 桌面端 / IDE 共用配置；直连本地 `CuaDriver.app` 权限；直接用订阅额度跑 Gemini 4。
  - 02 自建 Gemini API 循环（自定义工作流）：Interactions API + SDK；Python / TS 原生 UniFFI 绑定；工具 Schema 原样喂给模型；可叠加 AI Studio 月度赠金。
  - 03 复用给所有 Agent（一鱼多吃）：`cua-driver connect`；一键连 Claude、Codex、Cursor；支持 Hermes / OpenClaw 等；同一套本地权限，按需切模型。
- 图 8（终端核验）：
  - `cua-driver --version && cua-driver permissions status` → `cua-driver 0.73.7`；`Accessibility (use your mouse and keyboard): on`；`Screen Recording (see your screen): on`。
  - `cua-driver status` → `Cua Driver daemon is running`；`permission mode: standard (builtin_default)`；其余为 socket、pid、tool calls 状态。
  - `cua-driver doctor` 输出四行 `[ok]`：binary `cua-driver 0.73.7 (aarch64-macos)`、install dir `/Applications/CuaDriver.app/Contents/MacOS/cua-driver`、argv exe、duplicate copies 检查。
  - `agy mcp add cua-driver ...` 输出 `Added MCP server "cua-driver" (stdio)`；`agy mcp list` 显示 `cua-driver stdio enabled`。
- 图 9（作者实测结果汇总）：
  - 顶部：`61 次后台 MCP · 176.9s · 0 切前台 · 0 Shell`。
  - 窗口标题：`agy --model gemini-4-neon-medium --session "astra-ppt"`。
  - 执行链：`read_file + list_windows` → `get_window_state` 确认 `Gemini-Astra-Report.key` 窗口并跳过未命名窗口 → 第 1 页封面编辑 → 第 2 页核心基准与成本 → 第 3 页双模型协同分工 → `invoke_menu("File", "Save")` 与三页回读。
  - 调用分布：`get_window_state x20 · type_text x14 · click x12 · invoke_menu x9 · press_key x5 · list_windows x1`。
  - 验证文字：`全部文本 100% 校验落盘，标题栏无 Edited 标记，停留第 2 页`；`全程 0 切前台，未触发物理鼠标移动，用户原有 Untitled / 未命名 Keynote 窗口丝毫未动`。
- 图 10（Keynote 幻灯片第 2 页）：
  - 标题：`核心基准：得分反超，成本打骨折`
  - 副标题：`基于官方基准表与 Artificial Analysis 实测`
  - 要点 1：`Terminal-Bench 4.1：GPT-6.3 Astra 67.3%（$4.40/任务），领先 Claude Fable 5.2（65.8%，$49.98）、Opus 5.5（65.8%，$14.30）与 Gemini 4 Neon（61.2%）`
  - 要点 2：`专业工程基准：Vals Index v2.3 达 71.7% 登顶第一；Vals Code Migration v1.1 达 89.6%`
  - 要点 3：`AA 综合智能指数：Astra（max）64 分排第二（仅差 Fable 5.2 1 分），单任务 $6.13 vs Fable 5.2 $26.54`
  - 要点 4：`LVBench 一小时长视频：准确率由 89.5% 升至 90.6%，单次回答成本由 $5.11 降至 $0.26，直降 95%`
- 图 11（Keynote 幻灯片第 3 页）：
  - 标题：`版本答案：双模型协同分工`
  - 副标题：`GPT-6.3 Astra + Gemini 4 Neon 实战组合`
  - 要点 1：`GPT-6.3 Astra：主打高性价比长程编码、跨语言代码迁移与原生音视频深度分析`
  - 要点 2：`Gemini 4 Neon：搭配 Antigravity + Cua Driver 负责本地桌面应用后台静默编排与控场`
  - 要点 3：`风险提示：Astra 在 AA-Omniscience 幻觉率升至 64%（+5 pct），关键事实与结论仍需复核`
