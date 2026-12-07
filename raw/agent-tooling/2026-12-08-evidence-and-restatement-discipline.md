# 事实与推断的标注、矛盾调查与真机验证优先

> Source: 本会话 2026-12-07 至 12-08 的用户批注（Plannotator `pn-05da86`、`pn-053818`、`pn-5cd597`、`pn-e654e1`、`pn-508380`）、advisor 反馈与逐轮回答摘录；`~/.omp/agent/AGENTS.md` 用户级规则
> Collected: 2026-12-08
> Published: Unknown

## 推断要当场标注，不能用旧材料里的表态强行圆场

会话中一度给出「内置 `antigravity-cli` 大概率已经安全了」「OMP 维护者也已经恢复正常维护，不再准备砍掉它」，并拿 11-27 维护者「停用这批集成」的旧话解释「为什么修 bug」。Plannotator `pn-05da86` 直接质疑 `This seems like an assumption. Verify by reading the actual code before proceeding.`，`pn-053818` 要求「do online look up of this, more positive clues?」并对「为什么修 bug 的功能会让账号被停用」提出困惑。

核对源码后作废了旧判断：`can1357` 在 12-01 之后对 `antigravity-cli` 只做过一笔提交（`36268ced`，6 个文件、以定价 kdl 为主），`antigravity-cli.kdl` 的登录警告一字未改，合规问题仍 open。可复用的判据是：把「已核实事实」「推断」「未核实」分开写；维护者继续合入修复只能证明代码仍在维护，不能推出合规或不再停用。

## 面对「为什么修 bug 不删功能」这类矛盾，查时间线与维护者动作

用户原话：`why fix bug of a feature if the feature would cause user account get banned? get it? lets find out`。正确动作是逐笔读提交、PR 状态与维护者回复，而不是编一个「等替代方案」的动机。核对结果是：`#21784`、`#21940` 由外部贡献者 `@koeria`、`@y0usaf` 提交、`can1357` 合并；`d9bc1a2716`、`e81586288c` 由 `@roboomp` 提交；PR `#21383` 的官方登录替代方案仍是 draft。这些是可核对事实，「维护者决定不删」仍属推断。

## 找证据时先分清对象形态

Plannotator `pn-e654e1` 指出：`but not all of them use acp and override agy system instruction and tools, right? we should look for positive clues from the ones that do it like omp does`。把「Zed、T3 Code、Orca 这类原封不动调 `agy` 的薄壳」与「OMP 把 `agy` 掏空、塞自己提示词和 MCP 工具桥」混在一起会让正面线索失真。收窄到同架构的 `SenCha930511`、`trozzelle`、`alphastorm` 之后，才得到可比较的 star、发版与 Issue 记录。

## 两条「故意不学」的理由被批注推翻后要直接作废旧句

`pn-508380` 对「他们为了省空间把内部网址和 MCP 工具目录一刀切了，切掉模型就变成瞎子」与「插件偷改历史消息会让 OMP 每轮掐断重连」两处分别问 `why did they do that? just to hurt themself?` 与 `same here`。核对源码后的更正：两家删内部网址各有原因（`trozzelle` 用 `activate_skill` 取代 OMP 内部网址；`SenCha930511` 的注释写明 `agy refuses a prompt that embeds OMP's internal tool and device schemas`），`cloakText` 只作用于系统提示词，两仓都没有全局历史换词。更正时直接给出完整的新版解释，不在交付内容里保留被推翻的说法。

## 真机验证优先，当前会话本身就可以是验证对象

`pn-053818` 要求 `lightweight test it out, in repo wiki, we have way to do light weight for it`。用本机 `omp -p --no-extensions` 三轮 A/B 与 `acp-server` 日志确认 12-07 原始身份句仍触发 429，比引用 11 月的实验记录更直接。用户随后说 `you are it, already, get it?`、`restarted now, and you are it, so you should know immediately without any tool call`：当前会话本身就跑在 `antigravity-cli` 上，扩展生效与否可以直接读本轮收到的系统提示词，无需外部探测。

## 证据口径的三处收紧（advisor 反馈）

- `#20891` 里 `@jpurss` 于 `2026-12-02T03:01:46Z` 留言自述被停用，未写发生日期；不能记成「12-01 后零封号」。
- 429 之后换中性句得到 `OK`，只记录该次请求时账号仍可完成生成；不能写成「429 不停账号」。
- 「维护者不会删除 provider」「同架构大概率不封号」缺少直接证据；本仓库 `raw/ai-coding-agents/2026-12-03-antigravity-appeal-status-and-post-tos-signals.md` 还记有 12-02 至 12-03 本机日志的 `403 PERMISSION_DENIED`，与正面信号并存。

## 证据边界

以上为会话过程与批注的摘录，不含完整 transcript。原始批注全文与逐轮回答见本会话记录；本文只保留可复用的判据，不把当时的推断当作后来核实的事实。
