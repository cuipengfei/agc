# 刘小排：《Orca 极简入门指南》正文摘录（No material 留档）

- **Sources**:
  - https://mp.weixin.qq.com/s?__biz=MzI1MTUxNzgxMA==&mid=2247504043&idx=1&sn=7f91cddd84ebbe242db3ffd778dad2ea（公众号「刘小排」/「刘小排r」，因微信环境验证页拦截，由用户于 2026-12-15 贴入正文文本；正文未标发布日期，截图仅留文字说明）
- **Published**: Unknown
- **Collected**: 2026-12-15

## 核心主张与两阶段上手路径

- 面向被 Orca 上手门槛劝退的新手，主张先用开启 Computer Use 权限的 Codex 充当装机工，把整篇文章贴给 Codex 自动完成环境配置。
- 分两阶段使用：第一阶段先用按资源权限隔离的 Bot 跑通单线小项目；第二阶段在产品同时推进多条业务线时迁入左侧下半区的项目与 Git Worktree。

## 一、装机、官方技能包与移动端配对

- 装好 Orca（`orca.dev` / `stablyai/orca`）后，首先在终端执行 `orca skills install --all`，将与当前版本匹配的 `orca-cli`、`orca-computer-use`、`orchestration` 软链进本机 Codex、Claude、Antigravity 与 Pi（作者称不联网、不依赖 Node）。
- 手机端安装 Orca Mobile 扫码绑定；连多机时可用官方 Relay（国内直连可用）或 Tailscale。Bot 与 Worktree 均运行在本地，合盖断网即失联，需关闭自动休眠或使用常开主机。
- 运行 `orca computer permissions` 唤出权限面板，开启「计算机控制」及 macOS 辅助功能与屏幕录制权限；起步阶段保持「编排」关闭。

## 二、可选扩展：Pi Agent 与免审查模型

- 作者在主力机加装 Pi Agent（`pi.dev`），目的有二：以个人版 Google AI Ultra 账号获取独立于 Antigravity 的第二条月度额度池；接入免审查模型处理运维排障、批量发外链、改底层算子、生物医学数据处理等易被大厂拒答的任务。
- 挑选免审查模型渠道的三项关注点：长会话缓存命中率（作者称正常往往在 94% 以上）、是否激进量化导致工具调用报错、是否严格数据零留存（ZDR）。
- 以 `bf16.ai` 的 `deepseek/deepseek-v4.1-flash-uncensored`（原生 1M 上下文，文本+视觉，输入 $0.26/1M、缓存 $0.045/1M、输出 $1.00/1M，ZDR）为例，建议在 macOS 下将密钥单独写入 `chmod 600` 的 `~/.pi/agent/.bf16_api_key`，在 `~/.pi/agent/models.json` 中配置 `providers.bf16`（`api: anthropic-messages`，`baseUrl: https://api.bf16.ai` 末尾不加 `/v1`，`apiKey` 优先读环境变量 `BF16_API_KEY` 并回退读文件），以规避 macOS 图标启动 Orca 读不到 `~/.zshrc` 环境变量的问题；验证命令为 `pi --list-models` 与 `pi auth check --provider bf16 --json`。

## 三、按资源权限建 Bot 与系统层安全红线

- 借用 Multica 创始人 Jiayuan Zhang 的划分方式：按代码库、生产数据、埋点和对外回复的「读写 / 只读 / 不给」划分 Bot，而非按公司岗位封官。完整版为 4 个 Bot（代码、数据、运维、外联），新手先建代码 + 数据 + 外联 3 个。
- 底层 Agent 对应：代码 Bot 用 `codex`（GPT-6.3 Astra）或 `antigravity`（Gemini 4 Neon）；数据、运维、外联 Bot 用 `pi`（Uncensored DeepSeek），在 `SOUL.md` 约定需写复杂代码时委派本机 Codex / Gemini 4 Neon，遇人机验证码或高危节点停在 `Needs you`，跨权限查数用 `orca orchestration send --to bot:<名字>`。
- 外联 Bot 接入三层：官方原生连接器（Slack/GitHub/Linear/Google 全家桶，`orca bot connectors --offer <服务名>`）、内置 Composio（`orca bot composio setup`）、Webhook + API 脚本 / 专属 MCP（飞书、企业微信、公众号、小红书、抖音等）。
- 安全提醒：`~/.orca/bots/<bot目录名>/SOUL.md` 仅是提示词，拦不住外部输入的提示词注入，而新建 Bot 默认权限为 `Full access`。需在系统层做三项配置：
  1. 用 `orca bot tools add` 按单个 Bot 独立挂载工具与只读密钥，不放全局配置。
  2. 将接触外部输入的「外联 Bot」权限改为 `Ask for approval`。
  3. 将外部连接器 `Who can ask` 设为仅自己，不需要收发邮件日历的 Bot 关闭 Google 直连。

## 四、Worktree 工作台与多机资源治理

- 多业务线并行时（作者举自家产品 A7s 的修 Bug、扩容重构、开源 Starter 三线）迁入 Worktree，核心增量能力为内置浏览器 Design Mode、右侧 Diff 逐行批注（Annotate AI Diff）与按项目绑定 Browser Profile（`orca repo set --browser-profile`）。
- 多机多号：`orca account add --agent codex / claude` 托管多订阅号并热切额度池。
- 三项资源配置：
  - 防占满硬盘：`orca.yaml` 的 `worktree.sharedDirectories` 共享 `node_modules`、`.cache`（macOS APFS 零拷贝克隆或软链）；`.worktreeinclude` 仅写 `.env`、`.env.local` 等字面路径，不可写 `node_modules`（逐文件复制）。
  - 防占满内存：暂停业务线点 `Sleep`，并开启「设置 → 工作区清理」自动清理已合并 PR 的旧工作树。
  - 防 `MEMORY.md` 膨胀：将 Bot 的 `Memory upkeep` 改为按周或手动。

## 五、事实边界与商业/平台前提

- **利益相关**：`bf16.ai` 链接带作者邀请参数（`?ref=s7racemv`，首充送 +20% 赠金）；`A7s` 与开源 Starter 为作者自家产品。
- **单方数据**：北京 MacBook Pro（2,987 次智能体、16 天时长、91 个 PR）与新加坡 Mac Mini（合计 8 Bot、36 工作树、12 并发智能体）、94% 以上缓存命中率、A7s 千万级访问均为作者单方叙述。
- **平台假设与适用范围**：`orca computer permissions`、APFS 零拷贝、图标启动读不到 `~/.zshrc` 均基于 macOS；作者自身在文末指出，对绝大多数人而言直接用 Codex 或 Claude Code 已足够，待多业务线并行扛不住时再用 Orca。
- **Disposition 说明**：本文为二手实践教程且命令细节未逐条二次核对 Orca 官方文档；Orca Bot 权限与平台限制已有一手官方文档文章（`wiki/agent-development-environments/herdr-orca-multica-comparison.md` 等），`bf16.ai` 推广链亦已记录于 `wiki/agent-tooling/a7s-builder.md`，故本文件按 `No material` 留档。
