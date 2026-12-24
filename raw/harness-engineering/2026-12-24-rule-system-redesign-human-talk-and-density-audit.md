# 全局规则体系重构、人话改写规律与 45 会话过密回复实测摘录

> Source: 本机规则重构实录（commit `b777186a61`）、OMP 45 个近期会话扫描输出、一手学术文献检索与 `https://github.com/Da1sypetals/AGENTS.md/blob/main/AGENTS.md`
> Collected: 2026-12-24
> Published: 2026-12-24

## 一、语用学、HCI 与 LLM 对齐文献核验要点

本会话为区分「改交互规矩」「贴性格标签做角色扮演」「只治谄媚与官腔」三条路线，在线核验并摘录了以下一手来源：

- Grice 合作原则与关联理论：`https://plato.stanford.edu/entries/pragmatics/`（Cooperative Principle 与 conversational maxims，以及 Relevance Theory 对信息相关性与认知努力的权衡）。
- 负向面子与自主权边界：`https://arxiv.org/html/2407.12814`（引用 Brown & Levinson 的 positive face 与 negative face；negative face 指个体希望自己的行动不受他人妨碍与强加）。
- 语言模型谄媚研究：`https://arxiv.org/abs/2310.13548`（*Towards Understanding Sycophancy in Language Models*：人类反馈微调会诱导模型迎合用户既有信念而非事实，形成顺坡下驴式谄媚）。
- 对话过度自信与语言校准：`https://arxiv.org/abs/2012.14983`（*Reducing conversational agents' overconfidence through linguistic calibration*：在不知情或证据不足时保持表达透明度）。

结论应用：面向偏好直给结构与高度自主权的用户，有效路径是在常驻规则中约定说话顺序、独立核查预设、分场景摊开选项与不替用户拍板，而不是在 prompt 里贴「你是一个 INTJ」性格标签做角色扮演。

## 二、45 个近期 OMP 会话「太密难读」扫描实测

针对用户反复发出 `/skill:bro` 与 `too dense` 投诉，扫描本机最近 45 个 OMP 会话 JSONL，实测统计为：

- 扫描范围：45 个近期会话，共检出 `bro_count=21`、`total_hits=155`。
- 典型被投诉的上一条助手回复指标：
  - `chars=6895, non_empty_lines=61, table_rows=13, bold_bullets=15, inline_code=147, max_line_chars=429`
  - `chars=3067, non_empty_lines=24, table_rows=8, bold_bullets=0, inline_code=54, max_line_chars=431`
  - `chars=11099, non_empty_lines=94, table_rows=0, bold_bullets=21, inline_code=99, max_line_chars=537`
  - `chars=9501, non_empty_lines=78, table_rows=0, bold_bullets=21, inline_code=83, max_line_chars=523`
  - `chars=7309, non_empty_lines=94, table_rows=6, bold_bullets=30, inline_code=89, max_line_chars=299`
  - `chars=5671, non_empty_lines=100, table_rows=0, bold_bullets=30, inline_code=60, max_line_chars=264`
  - `chars=8010, non_empty_lines=61, table_rows=20, bold_bullets=3, inline_code=241, max_line_chars=393`
- 跨会话范围摘要：被投诉回复长度集中在 3,067–11,099 字符（约 3–11K 字符），加粗列表最高 30 条，行内代码最高 241 处，单行最长 537 字符。
- 实时失守现场观察：在已将防文字墙条款写入 `CLAUDE.md` 与 `WATCHDOG.md`（`nit` 级）之后，一次 before/after 双审长报告中主代理仍输出了两张表、嵌套列表与密集行号，且 Watchdog 事后自认在该轮同样未拦下，表明静态规则文本与静态考题均无法替代生成期的实时克制。

## 三、`Da1sypetals/AGENTS.md` 人话 6 规律与 Plannotator 5 条通用重构原则

读取 `https://github.com/Da1sypetals/AGENTS.md/blob/main/AGENTS.md`（参考其自然口语风格，不采纳其混乱排版与恐吓措辞），提炼出 6 条人话规律：

1. 直接用第一人称「我」和第二人称「你」对话，不写无主语规章口号。
2. 直接举出模型平时犯傻的原话或场景（如删掉 B 后不要再加回去、开头别念叨「我先读文件再改」），不把具体行为压成抽象名词。
3. 一条只讲透一件事，不拿一连串分号把四五条规矩挤成一句。
4. 直接说清真实原因与反感点，不端着装中立员工手册。
5. 去掉每条前面硬戴的 `**四字标签**：` 加粗帽子，宁可多写几个日常汉字也不把词挤扁。
6. 顺着日常口语和程序员通用英文术语自然表达，不端书面腔。

结合用户对规则初稿的 7 条 Plannotator 批注（含全局要求「把每条反馈当通用原则全量排查，不做单点打补丁」），提炼出 5 条通用重构原则：

1. 优先级、覆盖与触发条件的逻辑动词必须准确，不为了口语化使用「按这个顺序听」「听后面的」等含糊词。
2. 不用「换题」「凭空推」「修和验」「写改」「判走样」「升 blocker」等截短或别扭动词，保持自然完整的日常中文。
3. 一个章节只管一类事，拒绝把三四类不相干主题硬塞进「A、B 和 C」式大杂烩标题。
4. 多角色交互（用户 / 主代理 / Watchdog）明确准确主客对象（如 Watchdog 是「主代理的捧哏搭档」而非「我的捧哏搭档」），去掉「替别人背锅」「拉住缰绳」「砖墙」「补刀」等无对应行为的空洞比喻。
5. 规则文件只写增量信息，不复述上下文已经加载的背景（如 `WATCHDOG.md` 不再重复介绍主代理读 `CLAUDE.md` 与三份手册）。

## 四、2026-12-24 定稿结构与文件实测（commit `b777186a61`）

2026-12-24 经 `./pull.sh` 同步并提交为 `b777186a61`（`7 files changed, 277 insertions(+), 122 deletions(-)`，`manifest.json` 先前已随 `22fa037` 补齐 `claude-workflow-rules` 与 `claude-style-eval-cases` 条目）：

| 仓库路径 | 行数 | 字节数 | 职责变化 |
| --- | --- | --- | --- |
| `claude/CLAUDE.md` | 82 | 10,149 | 重组为十节单一主题结构；常驻保留底线、高频禁字/塑料词/说教词/免责词短锚点与「番茄炒蛋（无东坡肉）」反例；距 `agy` 24,000 bytes 上限余量 13,851 bytes |
| `claude/coding-rules.md` | 37 | 5,234 | 按五节单一主题整理；删去与主文件重复的安全红线复述；新增「schema 合法只说明格式对，字段自洽不等于事实为真，成功声明必须对应真实调用与业务验收」条款 |
| `claude/workflow-rules.md` | 41 | 2,871 | 新建按需手册，按 9 个单一小节承接读链接、撤回改动、半道插话、非编码边界、工具检索、记忆、Skill、大改规则流程与全量回顾流程 |
| `claude/writing-style-reference.md` | 131 | 8,484 | 保留全部 25 组 AI 词、10 句免责禁语与反例表；把原第三、九节按类别分成十二节，补齐清晰表达与防文字墙细则，明确正文禁令与讨论规则原文/必要代码引用例外 |
| `claude/style-eval-cases.md` | 55 | 4,798 | 新建 9 题按需静态回归验收集（反谄媚、旧配置陷阱、开放选型、竞争假说、陌生概念与防文字墙、纯问 vs 委派、长文保锋芒、无损重构、Advisor 分寸） |
| `omp/agent/WATCHDOG.md` | 50 | 6,754 | 定位改为「主代理的捧哏搭档（于谦式配角）」；取消末尾 `@writing-style-reference.md` 启动自动展开（日常盯主文件高频禁词，长文再按需翻全表）；删去与上下文重复的背景，保留 `block-cya-and-br.md` 事后提醒说明 |
| `omp/agent/rules/block-cya-and-br.md` | 14 | 1,135 | 修正描述与正文为事后提醒，放宽第十句正则至「不代表所有场景」 |

验证记录：`python3 -m unittest discover -s tests -q` 59 项通过（0.182s），`./sync.py status` 无待同步项，`git diff --check` 无告警，7 份文件与本机来源逐字节一致且无 `<REDACTED>` 误伤，本机 3 条指向 `/home/cpf/.claude/CLAUDE.md` 的 symlink 完好；独立审查子代理 `PrinciplesRefactorReviewer` 复核确认跨文件章节名、导入、词表与 9 题覆盖对齐，并标注 `CLAUDE.md` 第 3 行重读触发条件由旧版 `HEAD`「提到 `CLAUDE.md` 或 `AGENTS.md` 即重读」收窄为「指出规则变动或怀疑背离时重读」这一已知行为变化；未跑真实模型文风抽测。
