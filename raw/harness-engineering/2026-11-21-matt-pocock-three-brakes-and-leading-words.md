# Matt Pocock《Why Software Fundamentals Still Matter》三层刹车与 Leading Words 摘录及配套工具核查

> Source: 微信公众号「钉子之家」（老丁888，2026-11-21，《Matt Pocock 最新演讲，AI 时代软件基础更重要》）；原演讲 React Advanced London《Why Software Fundamentals Still Matter》（https://www.youtube.com/watch?v=n_5EDfJ6-uA）；配套仓库 GitHub API 与根目录 LICENSE 核查（2026-12-27）
> Collected: 2026-12-27
> Published: 2026-11-21

## 一、核心立论：代码库是 Agent 最主要的 Prompt（2026-11-21 整理稿摘录）

- Matt Pocock（Total TypeScript 作者、AI Hero 主理人、前 XState 核心团队成员）在 React Advanced London 演讲中反驳「代码很便宜」的笼统说法：代码生成本身变便宜了，但代码同时包含维护成本，更关键的是**代码库本身是 Agent 最主要的 prompt 与运行环境**。
- 健康的代码库通过约束路径、收窄设计选择来提升 Agent 产出质量；代码库越干净，越能按预算把 Agent 规模放大。

## 二、软件工厂的油门与三层刹车

- 将「软件工厂」分为**加速器（油门）**（bug 报告、功能请求、支持工单自动触发 Agent 产出代码）与**刹车**（保证质量、反过来让团队敢提速）。
- 三层刹车目标均为拦截冗余代码，把最稀缺的人工评审压到最少、最快：
  1. **Automated Checks（自动检查）**：确定性检查，主要耗 CPU、几乎不耗 Token。工具链高速化（TypeScript 移植 Go/Rust、Oxlint）后可把规则拉满。对人类写过严 lint 会触碰团队社交默契，Agent 反而从强约束与摩擦中受益。Matt 当前并行启用四项：**Oxlint**、**React Doctor**、**React Compiler 规则**、**自定义 lint 规则**。
  2. **Automated Review（自动评审）**：用独立子 Agent 读取当前 `diff` 检查 linter 管不到的架构、模块与业务编码规范。
  3. **Human Review（人工评审）**：既审代码，也审产出代码的系统；同一条评论绝不写第二遍，通过 `/retro` 向上游固化为自动评审规范与自定义 lint 规则。

## 三、三类会撒谎的测试与深模块 / Reducer 局部性

- 绿色 CI 并不等于可以合并。Matt 从自身 Agent 真实产出中归纳出三类坏测试（整理稿记其调侃「Opus 5 迷上了这种测试」）：
  - **Tautological（同义反复）**：只复述实现，如 `expect(X_POST_CHARACTER_LIMIT).toBe(280)` 直接断言常量自身，不测任何行为。
  - **Structure Sensitive（结构敏感）**：将源码文件读进内存检查两个按钮在源码里的先后顺序，提取常量或调换位置即误报。
  - **Cannot Fail（不可能失败）**：如测试 `useAudioBoost` hook 时用假 `AudioContext` 顶替浏览器真实实现，绕过浏览器对调用时机与状态的严格限制，线上才报错。
- 排查提示词原文："Explore my test suite and identify tests or groups of tests that are tautological, too structure sensitive, or whether mocks don't match reality."
- **深模块（Deep Module）**：引 John Ousterhout《软件设计的哲学》，类似 `JSON.parse` 以极简接口隐藏复杂实现；浅模块则导出所有内部函数与常量（Agent 常见写法）。深模块越多，测试越难触碰内部细节，结构敏感测试随之减少。
- **集中式状态与局部性**：React 的组件可组合性容易诱发浅模块与分散在各处的 `useState`。Matt 主张将前端状态抽离进纯函数 **reducer 或状态机**（不碰 DOM、不发网络请求），所有状态与命名 action 集中在一个文件里，Agent 无需启动浏览器即可通读全流程并补全单测。他自建 `/improve-codebase-architecture` skill 将混乱的 vibe-coded 前端重构为深模块与 reducer/状态机。

## 四、规范脱离 `AGENTS.md` 与自建评审

- **实现者与评审者分离**：实现阶段主 Agent 需探索代码库、编码、调试、修报错，上下文严重过载，往往忽略写入每次全量加载的 `AGENTS.md` 中的编码规范。
- Matt 的 `/code-review` skill 另起上下文干净的子 Agent（比喻电影《记忆碎片》主角醒来），只看当前 `diff` 及附近代码，专读独立的 `CODING_STANDARDS.md`。对应 TDD 节奏：实现阶段负责 red 到 green（跑通），评审阶段负责 refactor（改好）。
- **不外包给通用评审工具**：点名 Cursor BugBot、CodeRabbit 等通用工具不贴合具体业务应用的真实踩坑点；自建评审门槛低，应基于团队亲历失误维护 `CODING_STANDARDS.md`（例如合理用 effects、状态归入 reducer、Server/Client Components 边界规则）。

## 五、Leading Words（引导词）与从历史 PR 提炼规范

- 原演讲英文术语为 **leading words**（中文整理稿译作「引导词」）：专业术语是人类知识的压缩版，Agent 会沿提示词与代码库中的精准术语展开并强化思考轨迹；冗长大白话则容易被忽略或跑样。
- 示例对照：
  - 冗长描述「用户点赞时立刻更新计数，别等服务器返回…」 -> `Likes, follows, and saves are optimistic updates.`
  - `Long lists are slow to scroll` -> `Virtualize the list`
  - `If one widget throws, the rest shouldn't go blank` -> `Every dashboard widget sits inside its own error boundary`
- 从团队历史 PR 评论提炼规则的提示词原文："Take a look at as many GitHub PR comments as you have access to from my team. Create suggestions for automated checks and updates to CODING_STANDARDS.md."
- Matt 公开站点：`https://www.aihero.dev/`、`https://www.totaltypescript.com/`、`https://github.com/mattpocock`。

## 六、配套开源仓库核查快照（2026-12-27 GitHub API 与 LICENSE 原件）

- `mattpocock/skills`：357,905 stars，MIT，pushed 2026-12-23，根目录 `skills/` 含 `engineering`、`productivity`、`misc`、`in-progress`、`deprecated`。
- `oxc-project/oxc`（含 Oxlint）：24,047 stars，MIT，pushed 2026-12-26。
- `millionco/react-doctor`：15,373 stars，pushed 2026-12-21；直读根目录 `LICENSE` 确认为 **Modified MIT**——标准 MIT 外附两条需书面许可的限制：① 禁止将软件、源码或衍生品用于机器学习/AI 模型训练、微调、评测数据或自动训练管线；② 禁止作为付费、托管或 SaaS/API 产品向第三方出售。
- `microsoft/TypeScript`（TypeScript 7.0 原生 Go 编译器）：原过渡仓 `microsoft/typescript-go`（26,003 stars，Apache-2.0，pushed 2026-08-31）已在 README 宣告 TypeScript 7.0 原生移植完成并于 2026 年 9 月永久归档，开发迁回主仓 `microsoft/TypeScript`。
- `stryker-mutator/stryker-js`：3,542 stars，Apache-2.0，pushed 2026-12-26（JS/TS 变异测试）。
- `antithesishq/bombadil`：4,373 stars，MIT，pushed 2026-12-25（Web 与终端 UI 属性测试）。
- `statelyai/xstate`：30,702 stars，MIT，pushed 2026-12-26（状态机与状态图库）。
- `Factory-AI/eslint-plugin`：301 stars，Apache-2.0，pushed 2026-09-30（自定义 lint 示范仓）。
- 证据边界：微信稿为中文二次整理笔记，未附原视频完整字幕逐句比对；将规范全部迁出 `AGENTS.md` 到 `CODING_STANDARDS.md` 是否推高实现期返工轮次，无定量对照数据。
