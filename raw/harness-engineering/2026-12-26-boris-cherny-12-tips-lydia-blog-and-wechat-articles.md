# Boris Cherny 新版 12 条、Lydia Hallie 官方精简指南与两篇 2026-12 微信实践文章摘录

> Source: Boris Cherny (`@bcherny`), X thread `https://x.com/bcherny/status/2135821781680509089` (archive `https://threadreaderapp.com/thread/2135821781680509089.html`), 2026-12-23; Lydia Hallie (Anthropic), *Rethinking Claude Code best practices* (`https://claude.dev/blog/rethinking-claude-code-best-practices/`), 2026-12-16; 刘小排（公众号「刘小排r」）, 《Claude Code 之父又来亲自教我们用 AI 了》（`https://mp.weixin.qq.com/s/Tz1RHeCrY34t_IbNvI7mdg`）, 2026-12-26; 老金带你玩AI（作者署名「金先森是朝鲜族阿」）, 《测完Opus 5.6和Astra 6.3，过去两年学的提示词全作废了》（`https://mp.weixin.qq.com/s?__biz=MzI0NzU2MDgyNA==&mid=2247497464&idx=1&sn=3d8f3a16bf26d5b6ec29de4ee4902eb2`）, 2026-12-26
> Collected: 2026-12-27
> Published: 2026-12-26

## 一、Boris Cherny（`@bcherny`）2026-12-23/24 X 原串 12 条与评论区（2026-12）

- 发布时间：UTC 2026-12-23 19:36（北京时间 2026-12-24 03:36），共 14 条推文（开篇 + 12 条正文 + 结语），附 3 张配图。
- 12 条核心要点：
  1. **95% 用 Projects，5% 用 Slack Tag**：放弃本地多开终端标签页，在桌面端 Projects 派大任务（示例为「build a local egress proxy」），由 Claude 自编排 subagents，仅在需要人工介入时冒泡提醒。配图展示「CC Sandboxing」Project（运行在 Opus 5.6 Medium），左侧汇总按 7 类排好等待审批的夜间变更单，右侧为 9+ 子任务队列与「Waiting on you」。同时说明团队很多同事仍偏爱终端。
  2. **全部跑在云端**：约六个月前迁至云端，解决不能合盖、维护多份 git worktree、并行 `tsc` 拖垮本机的问题，让任务无人值守跑数小时至数周；纯本地事务（排障 Wi-Fi、清理硬盘）才开本地会话。配图运行环境菜单 `Runs on` 含 `Cloud`、`Local`、`Other machines`。
  3. **全部开启 auto mode**：由第二个 Claude 判断工具调用是否放行，所有付费方案免费默认包含（官方说明 `https://claude.com/resources/articles/auto-mode-default-in-claude-code`）；误拦时用 `/permissions` 调教「这次放行」或「永久放行」。
  4. **给 Claude 自行验收的方法（`.claude/skills/verify/SKILL.md`）**：Boris 认为这可能是唯一一条与一年前同等重要的建议；配齐 iOS 模拟器、Chrome 插件或 Docker 等端到端验证手段。原帖配图晒出 Claude Code 团队验证 CLI 改动的 `SKILL.md` 原文要点：从 `apps/cli` 运行，步骤 1 为 `bun run build`，步骤 2 为故意把改动搞坏（`odd or huge input, Escape halfway, the same thing twice, --resume, -p, the flag off`），步骤 3 为如实汇报运行命令与结果，未编译或未启动直接报错误。
  5. **大量使用 Routines 定时任务**：每周自动跑 7 类维护任务——清理废弃代码（Deleting dead code）、模糊测试（Fuzzing）、将已发布实验内联进主代码、修复不稳定测试（flaky tests）、优化 CI 速度、压缩包体大小、保持文档同步。
  6. **只说要什么，少写步骤**：坏提示词逐步指定查 `tests/unit/`、跑 5 次、写入 `results.txt`、开新 Agent 核对再等确认；好提示词直接给目标与数据源：「fix the root causes for all our flakies. use the data from ci to find flakes. be exhaustive. do it weekly.」。
  7. **常驻接入工作 MCP**：GitHub、Datadog、Slack、BigQuery、Google Docs（配置入口 `https://claude.ai/code#settings/plugins/yours`），每次遇到错判反问「换作我来做对需要看什么信息」。
  8. **把产品、设计与安全原则写入仓库**：尝试在仓库放 `docs/PRODUCT.md`、`docs/DESIGN.md`、`docs/SECURITY.md`，重点强调威胁模型（Threat models）能防止模型往最坏情况假设而表现得过度保守。
  9. **自动化 Code Review、PR 护航与审批**：Anthropic 内部大部分审查、PR 护航（stewarding，自动修挂掉的测试与构建、处理意见直至可合并）及按策略审批由 Claude 完成；会话内可用 `/code-review medium` 或 `low` 手动触发，他个人全放 CI 自动跑（附 `https://claude.dev/blog/solving-code-review-at-anthropic/` 与 `https://claude.com/product/code-review`）。
  10. **围绕定量指标反复优化**：自 Opus 4.8 起结合第 4 条端到端验证持续 profiling 与压测，示例为 `optimize 90th percentile ci time to be <5 mins, and keep tuning it weekly` 与 `make it so when I click the blue button the page loads in <500ms. keep iterating and testing till you hit that`。
  11. **索要交互式 Artifact 与解释视频**：用于快速理解陌生代码库、结对讨论或附进 PR 审查（示例会话 `https://claude.ai/code/cshk_01VZTty5FLrbx8apND1fHQ1ZV71VoPrsZAZu2qhLPSMsGz`）。
  12. **刻意派你觉得太难的更大任务**：Opus 5.6 相对 Opus 4 能力跨度很大，建议把任务从修一条测试放大到修完所有测试并维持绿灯、从修单个 bug 放大到盯反馈队列、从局部模块放大到整套系统设计搭建；做不到则过一两个月再试。
- 评论区补充与外部质疑：
  - `@lillyemira` 反馈 Opus 5.5 在几十万行代码仓跑几小时会钻牛角尖、为过 eval 乱打补丁；Boris 回复常见原因是 hooks 或 `CLAUDE.md` 往上下文塞入过多无关信息，建议用 `/context`、`/doctor` 排查并用 `/feedback` 上报。
  - 需要本机 GPU 时可用自托管环境（`https://code.claude.com/docs/en/self-hosted-environments`）把云端会话路由到自有算力；云端 Projects 按指令也能访问本机文件；防止子 Agent 扩范围可直接提示「别多做我没要求的，下次也记住」；约半年前起在 CLI 用 `/focus` 屏蔽中间过程。
  - 外部质疑指出该套工作流依赖近乎不计 token 成本与 Anthropic 内部工具链前提；`@RoyDelfino` 质疑复杂难题上仍存在设计漂移与隐蔽绕过。

## 二、Lydia Hallie（Anthropic）2026-12-16 官方博客要点

- 出处：Lydia Hallie，《Rethinking Claude Code best practices》（`https://claude.dev/blog/rethinking-claude-code-best-practices/`），2026-12-16。
- 第一部分「Remove unnecessary instructions」列出应从 `CLAUDE.md` 移除的 6 类内容：
  1. 代码与目录结构描述（模型自己会读代码，手写描述很快过时）。
  2. `"Think hard"` / `"be thorough"` 类催促语（改用 `effort level` 控制）。
  3. 全大写 `IMPORTANT` / `MUST`（模型会过度泛化套用；保留规矩，改用正常句子写）。
  4. 逐步操作步骤（模型知道目标后会自己选步骤；固定流程更适合放进 Skill）。
  5. 几个月前针对某次错误打的补丁（大概率是旧模型犯的错，删掉看新模型还会不会复发）。
  6. 工具能自动检查的规则如代码格式（用 linter 或 hook 自动执行，无需占提示词）。
- 其余部分主张将不可撤回约束从提示词迁到环境配置：清理旧 `permissions.allow`、为不可逆操作配 `permissions.deny`、配置 `autoMode` 信任列表、用 sandbox 限制副作用、用 `verify` skill 与 Stop hook 检查。

## 三、刘小排 2026-12-26 微信文章摘录

- 标题：《Claude Code 之父又来亲自教我们用 AI 了》；公众号「刘小排r」；发布时间 `2026-12-26 00:07`。
- 抓取核验：原始长链（`__biz=MzI1MTUxNzgxMA==`、`mid=2247504231`、`sn=0461af3041def314743a3a0728d33eee`）直抓与 Jina 均跳 `wappoc_appmsgcaptcha`；经聚合站反查短链 `https://mp.weixin.qq.com/s/Tz1RHeCrY34t_IbNvI7mdg` 后，本机带桌面 Chrome UA 拉回原页并逐项核对 `__biz`/`mid`/`sn` 一致，同时读取正文第 2、3、6 张关键配图（排除聚合站把同作者另一篇谈 75% 额度上限与 Orca 换号的文章串篇的 AI 摘要）。
- 1 月 3 日旧 13 条对照 Lex Fridman 第 507 期播客与 12 月 24 日新版 12 条（截至 25 日下午 1080 万次浏览、15.6 万人收藏），配图红线划掉 5 条：终端并排开 5 个 Claude、网页版再开 5 到 10 个、大部分活从 Plan mode 开始、常用自定义子 Agent、逐条提前放行安全命令。作者本人保留本地 Orca，跟着放弃了去年 8 月装过的 73 个子 Agent，自述主力模型已切换为 GPT-6.3 Astra。
- 文中引述数据（属作者转述播客与官方博客，未独立核验原始实验）：Anthropic 发布 Opus 5 时把 Claude Code 系统提示词删去 80%、Opus 5.5 再删一轮，首轮删后写代码成绩未降；官方客服测试加一句「每一单都要格外仔细」成本涨约 11%，派另一模型盯每一步成本涨 89% 且成绩未升。
- 作者自述案例与立场：
  - Raphael AI 仓库原 `CLAUDE.md` 有 1028 行（与 `AGENTS.md` 合计 1263 行），其中近 800 行是去年七八月 `/init` 生成的过时内容（仍写「目前项目无测试」，而仓库已有 900 多个测试文件），仅 85 行业务与上线规矩真正有用（如未定稿只做中英文、定稿后再翻 32 种语言，只说「提交」不动线上、说「上线」才部署）。交 Bot 清理 7 分钟删至 101 行，新 Claude 只读 101 行考 10 题全部答对。
  - 给出两套自查方式：Claude Code 跑 `/doctor prompt-audit`；其他工具按四类审计提示词分类（读代码能知道的、已过期或前后打架的、教怎么写代码的、代码查不到仅人知道及不可逆红线）。
  - 引述其 12 月 24 日文章提到的付费外包项目评测：去年底 Opus 4.5 在 100 个项目里做成不到 4 个，Opus 5.6 接近 53 个。
  - 个人立场强烈质疑坚持人工审 AI 代码的做法，未讨论强合规或高风险系统审计约束。

## 四、老金带你玩AI 2026-12-26 微信文章摘录

- 标题：《测完Opus 5.6和Astra 6.3，过去两年学的提示词全作废了》；公众号「老金带你玩AI」（作者署名「金先森是朝鲜族阿」，原创）；发布时间 `2026-12-26 17:21`；正文约 6,199 字，1 张头图，0 个外部链接。
- 抓取核验：原分享长链带 `chksm` 与 `mpshare=1&scene=1` 参数，本机 Python 带桌面 Chrome UA 直接返回 200 及完整 4.69 MB 原页；同一链接走 Jina 仍被重定向至 `wappoc_appmsgcaptcha`。
- 核心论点与自标边界：GPT-6.3 Astra 与 Claude Opus 5.6 转向目标导向，保姆级步骤提示词反而拖慢速度、容易卡住；作者自称砍掉旧系统八成规则后准确率上升、token 开销省一半（全文 0 外链、无测试样本与前后明细）。作者明确标注「除 Opus 5.6 和 Astra 6.3 外，市面上其他大多数模型尚未具备该能力（个人体感）」。
- 开篇配额重置插曲：针对 Tibo 宣布 12 月 26 日与 12 月 27 日早 8 点重置及当天到期重置卡，给出往 Windows 全局 Codex 指令文件（必要时建 `AGENTS.md`）追加「无需等待明确请求并行启动最多 128 个子代理」的临时清额度提示词；需注意在 WSL2 共享 symlink 环境（`~/.codex/AGENTS.md -> /home/cpf/.claude/CLAUDE.md`）下直接执行会波及五家共享总规则。
- 四部分实战模板摘要：
  1. 完整目标与闭环优化：根治 flaky test（结合 CI 历史数据 + 每周自动维护）；性能闭环优化（点击蓝色按钮 500 毫秒内加载 + 先测基准循环压测 + 严禁篡改测试脚本、跳过校验或削减功能）。
  2. 对抗式验收与防幻觉：五类极端场景自测（异常格式与超大输入、执行到一半强行中断取消、同一操作连续重复两次、带历史恢复参数重跑、关闭关键开关重跑，强制贴真实命令与终端输出或报错原文）；苛刻审计与架构评审（禁空泛猜测，每条问题必须附本地可复现命令或最小测试用例及预期报错，无证据直接丢弃）；带真实源码文件路径与函数名、靠随机抽查倒逼诚实并显式标注推断环节的一页纸链路图。
  3. 无人值守与多代理控费：通宵单一量化指标（如核心接口 P99 从 800 毫秒压到 200 毫秒且核心用例 100% 通过）+ 原子修改即刻回滚 + 决策日志与晨间审计报告（注意自动提交与回滚与本机当轮授权及禁 `git` 回滚红线冲突）；跨上下文压缩前建 `TASKS.md` 记清单、关键决定、踩坑与放弃旧方案的原因，压缩或重启后先重读；多代理互斥切片并发 + 独立审核证伪 + 互相审查返工最多 3 轮上限；团队规则按产品、设计、安全威胁模型三份原则文档分开引用并写明安全里什么不用防。
  4. 通用防翻车模板、多模态与办公模板：三段纠偏（防擅自扩范围与过度复检、治一反问就盲从并把其他 agent 警告与历史笔记当待核实线索、中途停滞时列出全部限制并标明来源删掉脑补限制）；长任务节点汇报与遇阻自主换路；白板草图转单文件 HTML（删除线忽略、列提取规则与默认决策）与原生音视频按秒分两栏（声画客观事实 vs 原因推断与改进建议）；四套办公模板（四单交叉重算金额、带反转条件的两分钟决策备忘录、对外通知隔离内部背景、150 字排期写明真人执行主体防 Opus 5.6 默认按自己速度报 25 分钟）。
- 模型分工建议（作者主观体感）：优先 Claude Opus 5.6（日常默认 Medium）做重度写代码、大仓重构、超长合同核对与快速可视化页面；优先 GPT-6.3 Astra 做原生音视频排错、十几个小时的复杂难题、成品级前端交互质感与长文润色。
