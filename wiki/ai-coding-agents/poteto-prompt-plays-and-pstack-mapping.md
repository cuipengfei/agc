# 中文社区转述的 poteto 提示词与 pstack 技能映射

> Sources: 老金带你玩AI 公众号《@土豆姐Lauren的那些神级提示词》（发布日期未载）；菠菜的数字花园 公众号《poteto 姐分享了 2 套工程治理的焚决》（发布日期未载）；本机 skill 目录、lock 与 `poteto-mode/playbooks/eval.md` 核对（2026-12-09）
> Raw: [第一篇公众号转述](../../raw/ai-coding-agents/2026-12-09-poteto-prompt-plays-wechat-laojin.md); [第二篇公众号转述](../../raw/ai-coding-agents/2026-12-09-poteto-engineering-plays-wechat-bocai.md); [本机 principle 目录与 eval playbook 核对](../../raw/ai-coding-agents/2026-12-09-pstack-principle-dirs-and-eval-playbook.md)
> Updated: 2026-12-30

## Overview

2026 年 12 月，两篇中文公众号转述了 `@poteto`（Lauren Tan，账号 `@poteto`）在社区流传的几组工程提示词。老金带你玩AI 那一篇围绕「怎么给 AI 定有野心的目标」展开，附带语音目标四件套、专业术语提问法与仓库文档审计提示词；菠菜的数字花园那一篇把审计提示词和一套极限改写提示词并列，补上作者点评。两篇的价值不在提示词本身有多新，而在它们把 `backnotprop/pstack` 已实现的做法用外部语言讲了一遍：本文逐条映射到本机已安装的技能与 playbook，并核实 principle 的目录层级与触发档位。

## 两篇转述文讲了三件事

**定一个逼人换路的目标。** 老金转述第一条提示是「快 100 倍、代码删掉一半、原来能干的事一件别弄坏」，并借《10x Is Easier Than 2x》解释大数字的用处：说「快一点」，AI 会去压缩图片、调整加载顺序；说「快 100 倍」，它才会问为什么首屏只看前 20 条却要把一万条数据全搬过来。

**多知道一个词，多一种提问角度。** 转述里的例子是郊狼时间（Coyote Time，机翻作「土狼时间」）与乐观 UI：理解机制后，问题会从「交互要丝滑」变成「服务器没保存成功时界面该显示什么」。不知道术语时，反过来让 AI 先说出领域里的叫法、几种做法和各自容易翻车的地方。

**能用检查报错的规则，别写进长文档。** 两篇都贴了同一条审计提示词：盘点仓库里写给 agent 的非结构化文本，按「复述代码」「可机制强制」「不可化简的判断」三类处理，再用盲法消融证明剩下的文字是否值得占用上下文。

## 定大目标的四件套结构

老金把目标写法总结成四句：想把什么变成什么样，哪几件事要保住，动手前先查什么，最后拿什么证明。文章里的完整示例把四句落成可执行约束：同一份数据先测当前耗时并拆开请求、处理数据、页面展示三段；筛两条路线比选；筛选、排序、翻页、导出照常工作；选定方案后在隔离环境交同条件前后对照；到不了 100 倍就说明卡在哪、实际快了多少。

这套结构解决的是验收口径问题：模糊目标下，「改两处、说两句」就能交差；目标加硬约束加测量要求后，模型必须先做取舍，再拿数据交差。

## 消融评估：定义与 pstack 的可操作形态

消融评估（ablation study，针对提示词或上下文时也叫 prompt ablation / context ablation）指故意拿掉某个组件再跑一遍，用结果变化判断它是否真的起作用。转述文给出的具体设计是：在仅测试文本不同的干净提交上，为 A（完整指令）、B（仅领域相关指令）、C（仅最简根目录指令，零技能与额外文档）各跑 3 次隔离实验；运行前预登记淘汰门槛，例如较大文本集的中位数得分不比较小文本集高出 2 分就丢弃；审计对话记录核实文件是否真被打开；只对盲化后的差异与构建产物评分。

本机 `poteto-mode/playbooks/eval.md` 是同一方法的收紧版，其 blinding 禁词清单要求候选看到的目录、文件与提示里不出现 `eval`、`test`、`judge`、`score`、`benchmark`、`candidate`、`arena` 等词，提示要写得像自然用户请求，不诱导候选自报用了哪些技能或文件。七步依次是：预登记变体、任务、评分检查、排除规则与提升门槛；搭消毒环境；写自然提示并先试跑基线排除天花板/地板效应；按 `arena` 的 Phase B 平行扇出候选，波动敏感时每单元 `k >= 2` 并报 `pass^k`；确定性检查优先，需要时再找非同厂商裁判看盲化标签评分；从本地 transcript 核验依从性与零污染，不采信自报；最后人工通读全部输出并与裁判结论对照，给出 promote、trim 或 reject 建议。

对传统软件工程，「消融」一词一般不用；对应说法是对照测试（A/B testing）、开关对照（feature flag）与二分定位（`git bisect`）。

## 把文字规则换成代码护栏

两篇转述文的三分类判据是：与代码或类型重复的陈述直接删除；能用 linter、编译器检查、强类型 API 或测试卡住的，先转成机制再删文字；剩下的不可化简判断才保留，且必须精炼。老金举的采购例子把边界讲清楚了：含税价加运费这种确定算式，写一组「含税价100元，运费10元，合计就是110元」的样例即可，算错自动报错；「运费没写清时找供应商补资料还是按区间估价」这种需要人拍板的事，才值得留下理由给人看。

这一条与 pstack 的 `no-prose` 同源：`no-prose` 自顶向下审计仓库里面向 agent 的非结构化文本，用盲测消融裁剪无效散文，与从错误出发向上修补的 `correct` 分工。

## 第二套：极限改写、属性测试与形式化验证

第二篇贴出的另一套提示词只有四条并列要求：把目标提速 100 倍；不破坏功能的前提下删掉一半代码库；把修过的每个 bug 转成属性测试；找出所有隐式不变量，做形式化证明或找反例。

作者点评认为，模型（尤其早期 GPT 系列）写出的代码常带极保守的边界，很多条件现实中不会触发；用这套要求逼它追真实调用链，能砍掉多余防线。属性测试与不变量验证是配套的安全网：删冗余要能证明删得对，而不是凭感觉删。

「隐式不变量」指代码没有明文写出、但不出 bug 全靠它成立的前提，例如账户余额不为负、取消后的订单不再发货、缓存列表长度与数据库计数一致。「形式化证明或找反例」要求超出常规样例测试：要么从状态流转推导出该前提在所有输入与调用顺序下都成立，要么构造出能打破它的具体操作序列。pstack 侧的对应物是把隐式前提写成形式化规约并跑模型检验，违例时给出最短路径。

## 文章做法到本机 pstack 技能的映射

| 文章做法 | pstack 技能 / playbook / 判例 | 作用 |
|---|---|---|
| 提速 100 倍，逼出新方案而非微调 | `principle-redesign-from-first-principles`、`principle-attack-the-premise`、`architect`、`arena` | 先质疑原路径，再用 `arena` 出多套结构不同的草图比选 |
| 删掉一半代码且不弄坏功能 | `principle-subtract-before-you-add`、`principle-laziness-protocol`、`principle-migrate-callers-then-delete-legacy-apis` | 砍多余防线与旧接口，调用方迁移干净后再删 |
| 同份数据测耗时与前后对照 | `benchmark-checklist`、`playbooks/perf-issue.md`、`playbooks/refactoring.md` | 动手前固定基线与测量方法，改后同条件比较 |
| 先学专业词再提问 | `domain-modeling`、`principle-model-the-domain`、`principle-experience-first`、`how` | 先建准领域概念、状态与失败态，边界自然带上 |
| 删掉重复与过时的 AI 文档 | `principle-guard-the-context-window`、`no-prose`、`no-comments`、`unslop` | 守住上下文窗口，清冗余文字、废话注释与 AI 腔 |
| 文字规矩转成类型、lint 与测试 | `principle-encode-lessons-in-structure`、`principle-type-system-discipline` | 能由编译器或强类型卡住的，不再写说明 |
| A/B/C 盲测消融与防泄漏审计 | `playbooks/eval.md`、`swarm`、`principle-prove-it-works`、`show-me-your-work` | 预登记门槛、平行隔离、查 transcript、跨厂商裁判盲评 |
| 修过的 bug 转成测试 | `playbooks/bug-fix.md`、`principle-fix-root-causes`、`principle-test-behavior-not-implementation` | 修根因并把行为约束固化进测试 |
| 找隐式不变量并证明或找反例 | `create-formal-verification-skill`、`maintain-formal-verification-skill`、`statechart`、`principle-boundary-discipline` | 生成形式化规约与模型检验，输出最短反例路径或状态转移图 |
| 选强推理模型、控制 Token 成本 | `setup-pstack`、`poteto-mode` | 按角色与任务难度分配模型和推理档位 |

映射属归纳：文章只给提示词文本与个人点评，技能名与分工来自本机 SKILL.md、playbook 与 lock 的核对。

## 目录层级与触发档位

`principle-*` 与功能技能同级：每个技能在 `~/.agents/skills/` 下是独立的一级子目录，lock 记录的 `skillPath` 是 `skills/<name>/SKILL.md`，`~/.claude/skills/` 里是指向它们的符号链接。本文核对过的 14 个 principle 目录全部存在，不嵌套在 `poteto-mode/` 内；`poteto-mode/playbooks/` 实有 22 本。

因此「它们是 skill，但模型不会自己调用」这个理解成立：本机 59 个 pstack 条目中，除 `setup-pstack` 外均设 `disable-model-invocation: true`；`principle-*` 连用户入口都没有，只在 `poteto-mode` 的 Principles 清单与各 playbook 正文按条件点名后才被读取。

## 证据边界

两篇均为个人公众号转述，浏览量（475万、140万、100万、245万）、机构拼写（SpaceXSI）、模型建议（Gemini Neon）与「烧 Token」判断都是转述者说法，未经独立核实。提示词原文与中英对照可直接用于实验；映射表与目录层级是本文对 SKILL.md、playbook 与 lock 的核对结果，不是文章主张。

## See Also

- [pstack 技能地图与行为](pstack-skill-map-and-behaviors.md)
- [pstack 近期新增能力（0.15.43–0.15.51）](pstack-0-15-51-additions-and-prompt-prep-trio.md)
- [技能系统的组织轴](skill-system-organization-axes.md)
- [pstack 与 matt 技能选型](pstack-vs-matt-skill-selection.md)
- [Poteto Pyramid（v1→v2）与软件工厂高信任循环](../software-factory/poteto-pyramid-and-software-factory-loop.md) — 倒金字塔约束模型三次演化、成本论证与软件工厂前置条件
- [Poteto 三个 Elemental Skills：上游发布核查与本机缺口对照](poteto-three-elemental-skills-status-and-local-gap.md) — 2026-12-28/29 三个新基础 skill 的未公开核验与本机缺口
