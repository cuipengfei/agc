# Stencil Spotlight：工具输出的相关性评分

> Sources: `@oh-my-pi/pi-coding-agent` v18.20.3 `src/spotlight/` 与 `src/config/auxiliary-model-policy.ts` 源码，2026-11-16; `https://cloud.stencil.so/` 公开页面，2026-11-16; `@oh-my-pi/pi-coding-agent` 19.4.11 `src/spotlight/{access,client,session}.ts` 与本机会话实测, 2026-12-10; can1357/oh-my-pi v19.8.2 release notes 与 src/spotlight/{client,scorer,types}.ts 复核, 2026-12-18; 本机 @oh-my-pi/pi-coding-agent@19.8.14 源码与 19.8.12→19.8.14 配置快照核查（#24102/#24103）, 2026-12-24
> Raw: [Stencil Spotlight 评分协议与启用边界取证](../../raw/omp-config/2026-11-16-stencil-spotlight-protocol.md); [Stencil Spotlight：访问门槛、候补状态与定价边界](../../raw/omp-config/2026-12-10-stencil-spotlight-access-and-pricing-boundary.md); [2026-12-18 Spotlight 拒绝、额度冲突与端点覆盖取证](../../raw/omp/2026-12-18-spotlight-access-refusal-and-quota-conflict.md); [fal 收购 Stencil Labs 与 omp pass 摘录](../../raw/omp/2026-12-18-fal-acquires-stencil-labs-and-omp-pass.md); [OMP 19.8.12 → 19.8.14 配置与交互面增量、源码消费方核查与分支 C 闭环记录](../../raw/omp-config/2026-12-24-omp-19-8-12-to-19-8-14-config-delta.md)
> Updated: 2026-12-24

## Overview

Spotlight 是 OMP 内置的批量相关性评分能力：把一段上下文与若干候选项发给 Stencil 的评分服务，取回每个候选项的分数，再据此决定工具输出保留哪部分、或对 `find` 的候选排序。它是随 OMP 一起分发的调用代码加一个远端服务，没有独立客户端需要安装。

请求走专用接口 `POST https://cloud.stencil.so/v1/spotlight`，直接对其发 GET 返回 HTTP 405。协议与聊天类接口无关：没有 `messages`、`input` 或 `content` 这类会话结构。

## 请求形状

```json
{
  "model": "whiskers-latest",
  "state": { "task": "…", "commands": ["…"], "said": "…", "intent": "…" },
  "source": "read src/auth/client.ts",
  "items": ["候选一", "候选二"],
  "questions": { "relevance": { "probe": "这段内容对当前任务有多大帮助？" } },
  "thinking": "low"
}
```

`items` 是候选项数组，`questions` 是以 ID 为键的问题表，每个问题只有 `probe` 文本。这种分法让一次请求可以对同一组候选项回答多个维度的问题。`thinking` 取 `low`、`med`、`high`、`max`，客户端未指定时用 `low`。

`state` 承载共享上下文：用户任务、此前执行的命令（不含输出）、工具调用前 assistant 已说的话、当前处理意图。`source` 标明候选内容来自哪次读取或命令。

## 响应形状

```json
{
  "answers": { "relevance": { "scores": [0.96, 0.02] } },
  "usage": { "input_tokens": 180 }
}
```

每个问题的 `scores` 必须是数字数组，长度等于 `items` 长度；否则客户端按 `bad_reply` 处理。

响应头里的 `stencil-cost-usd` 记入 `costUsd`，`x-request-id` 记入 `requestId`。

## 整理范围

开启实验后，整理覆盖工具输出：代码读取提取结构、测试日志只留失败、长文档保留相关段落、数据导出压缩、已看过的行折叠。其他结果超过约 `3.9k` 字符时，裁剪到排名最高的约 `3k`。agent 自行选择的源码区间与 ASCII 图不裁剪，agent 自己的脚本输出仅在很长时处理。`read`、`bash`、`eval` 在各自执行内整理结果，其余工具在调用返回时按命令输出整理。

## 凭据与门禁

凭据来自 `STENCIL_API_KEY` 环境变量，或 `stencil` 登录（`omp token stencil` 打印的凭据）。缺少凭据时抛 `no_credential`，工具输出整理回退到按规则处理的路径。

启用与限制分三层：

| 层 | 条件 | 结果 |
|---|---|---|
| 实验开关 | `spotlight.experiment.enabled=true` | 才发起工具输出整理与 `find` 排名 |
| 辅助模型策略 | `models.noSpotlight` 或 `models.offline` 为真 | 除默认端点加 `stencil` 会话外，不请求 |
| 单次调用 | 显式 app、relay 等入口 | 按入口决定是否走 Spotlight |

主模型使用其他 provider 时，只要两个限制项为假，Spotlight 仍可工作：它调用的是独立服务，凭据也独立。

端点默认由 STENCIL_CLOUD_URL（默认 https://cloud.stencil.so）派生，STENCIL_SPOTLIGHT_URL 或 spotlight.url 可单独覆盖 Spotlight 端点，STENCIL_SEARCH_URL 覆盖搜索端点。STENCIL_CLOUD_URL 是部署 origin 覆盖点（指向其他 Stencil Cloud 部署或 omp auth-gateway），不是把私有协议开放成公共标准。omp auth-gateway 的 POST /v1/spotlight 会在网关的 stencil 凭据下转发到 Cloud；无凭证 OMP 可将 spotlight.url 设为 http://gateway:4000/v1/spotlight。

## 访问门槛：invite-only 与候补

登录成功不等于服务可用。Stencil 登录项在 catalog 里名为 `Stencil (invite only)`，Cloud 侧对未放行账号直接返回 403，OMP 把该结果按账号缓存后不再频繁重试。

- 三种访问判定（`src/spotlight/access.ts:59-63`）：`unavailable`（策略禁止、无凭据，或 Cloud 以 403 `waitlisted`/`forbidden` 拒绝）、`granted`（一次 200 后的放行）、`unknown`（有凭据但无裁决）。
- 拒绝缓存：`DENIED_BACKOFF_MS = 6 * 60 * 60_000`，即 6 小时内同一账号不再请求；放行在无过期时间的 API key 下有效 6 小时，登录 token 跟随 token 有效期。裁决写入 `agent.db` 的 `spotlight_access:` 前缀键，跨进程共享。
- 拒绝提示（`src/spotlight/session.ts:77-80`）：`Spotlight ranking is off: … Tool output is cut by the unranked fallback rules; omp asks again in a few hours, or as soon as you sign in to another Stencil account.`
- 控制台：`https://cloud.stencil.so/`（标题 `Stencil Cloud`，`x-robots-tag: noindex`）与 `https://auth.stencil.so/`（标题 `Account · Stencil`）。应用访问在 Cloud 侧单独管理，没有自助开通入口。
- 本机实测（2026-12-10）：账号登录成功后在 `omp spot` 上收到 `Error: spotlight HTTP 403: This Stencil account does not have Stencil Cloud access yet.`（`exitCode: 1`）；Cloud 的 App access 页面显示 `On the waitlist`、入队时间 `2026年10月15日 19:24`、由管理员放行。错误文本没有给出 `waitlisted` 与 `forbidden` 的具体 code。

2026-12-18 更新：OMP v19.8.0 起 stencil 移除 invite only 标签并放到 /login 首位，omp pass 三档均包含 Spotlight。v19.8.2 不再发送 dummy ranking 来检查访问或预热，改用 GET /v1/spotlight（204 No Content 表示可访问，不运行排名也不计推理用量）；Cloud 以 403 waitlisted/forbidden 或 402 拒绝时，客户端把拒绝按账号缓存 6 小时（DENIED_BACKOFF_MS = 6 * 60 * 60_000）。

## omp pass、拒绝原因与额度争议

- omp pass 每档包含 Spotlight、Jev、Web Search；Spotlight 仍是实验开关 spotlight.experiment.enabled 默认 false，默认关闭。
- v19.8.2 release notes：若 Stencil Cloud 因为 omp pass 缺失、you're out of credit 或 plan is past due 拒绝排名，Spotlight 只显示一次原因并暂停请求数小时；client.ts 的 DENIED_BACKOFF_MS 为 6 小时，402 与 403 waitlisted/forbidden 均按账号缓存，跨进程共享。
- 无凭据、超时、transport 或 HTTP 错误时，RecordingScorer 返回 null，调用方退回不依赖分数的裁剪规则；judge/Jev 不接管长工具输出裁剪与上下文压缩，只负责 find 排名与独立 judge 调用。

> **Status: Disputed**
> Can Bölük 在 X 对问题 `Will spotlight work even after we run out of tokens for our subscription?` 回复 `yes!`（https://teapawt.org/can1357/status/2133770816252785114）；但 omp v19.8.2 release notes 把 `you're out of credit` 列为 Stencil Cloud 拒绝 Spotlight 并暂停数小时的原因。同一线程 @monsieurbarti 还追问 `Any idea why it says that when I'm clearly subscribed and using my account through oauth ?`。两方说法尚未消解。

## 配置项

| 键 | 允许值 | 默认 | 作用 |
|---|---|---|---|
| `spotlight.experiment.enabled` | 布尔 | `false` | 总开关 |
| `spotlight.experiment.find` | 布尔 | `true` | v19.8.13 新增（支持 `PI_SPOTLIGHT_FIND` 覆写）；为 `false` 时开启实验仍保留 `find` 的 judge 排名 |
| `task.agentSpotlightOverrides` | 记录（`agentName → boolean`） | `{}` | v19.8.13 新增；按精确子代理名在 spawn 与 cold revive 时覆写 `spotlight.experiment.enabled`（`null` 清除低层覆写） |
| `spotlight.experiment.tools` | 工具名数组，`*` 表示全部 | `["*"]` | 参与整理与 journal 的工具；空数组关闭这部分整理 |
| `spotlight.experiment.holdout` | `0`–`1` | `0.05` | 对照组比例：模型收到完整结果，记录保留原计划裁剪 |
| `spotlight.experiment.scoreFree` | `0`–`1` | `0.15` | 未进入对照组的结果中跳过评分的比例 |
| `spotlight.url` | 字符串 | 默认端点 | 空字符串回退默认端点 |
| `spotlight.model` | 字符串 | `whiskers-latest` | 空字符串回退默认模型 |
| `spotlight.thinking` | `low`/`med`/`high`/`max` | `med` | 请求的 thinking 档位 |
| `spotlight.timeoutMs` | 数字，毫秒 | `5000` | 单次排名预算；`0` 立即超时 |
| `models.noSpotlight` | 布尔 | `false` | 限制 Spotlight 请求 |
| `models.offline` | 布尔 | `false` | 同时限制 judge 与 Spotlight 的 provider |

`holdout` 与 `scoreFree` 是实验对照用的两档抽样：前者衡量「裁剪本身的效果」，后者衡量「请求评分与按规则处理的效果」。两者都不控制 `find` 的排名路径。

## 与 Decisions、Jev 的分工

三者的用途相近，外层结构不同：

| 协议 | 请求外层 | 结果 |
|---|---|---|
| Spotlight | `model + state + source + items + questions{probe}` | 每个问题一组逐项分数 |
| OpenAI Decisions | `model + input + questions[]`，问题含 `name`、`type`、`instructions` | predicate、choice、score 等结构化答案 |
| Jev / System One | `model + state + questions{}`，问题含 `type`、`instructions`、`criteria` | 按问题类型返回答案与概率 |

Spotlight 把候选项显式列成 `items`，问题只描述评分角度；Decisions 与 Jev 的问题自带类型，答案形状随类型变化。接到 `spotlight.url` 的服务需要实现 Spotlight 的请求与响应格式。

三者在 OMP 里的接入位置不同：`find` 文件名排名共用同一入口（`src/tools/jfind/cascade.ts:98` 的 `ranker: "judge" | "spotlight"`），未开实验时由 judge 链负责；长工具输出裁剪与上下文压缩只有 Spotlight 能接，judge 不参与。开启 `spotlight.experiment.enabled` 后，工具输出裁剪接管本地的 `read.summarize` 与 `shellMinimizer`，上下文压缩接管 `compaction.idleMethodOrder` 里的 `spotlight` 项。

## 计费

单次请求的美元金额由响应头 `stencil-cost-usd` 返回，客户端不含价目表或计算公式。Stencil 官网与 Cloud 公开页面未列出 Spotlight 单价；public HTML 中没有 `whiskers` 或价目内容。账号额度与计费页需要登录后查看。源码注释说明较高 thinking 档位成本更高，未给费率。

2026-12-10 复核：公开页面仍无单价；单次金额由响应头 `stencil-cost-usd` 动态返回，客户端记账保留 8 位小数（`src/spotlight/index.ts:258` 的 `costUsd.toFixed(8)`）。未取得真实调用账单，「单次很便宜」属推断。

## 延迟与回退

评分请求失败、超时或缺凭据时，调用方使用不依赖分数的规则处理，工具调用继续执行。客户端不重试；单次预算由 `spotlight.timeoutMs` 控制，默认 5000 ms。`omp find` 自身另有 20 秒整体预算。

截至 2026-12-10 源码，会话首次真实排名前客户端可能发一次预热请求（state.task = "warm-up"、items = ["ok"]），每次客户端最多一个预热在途，失败只写 debug 日志。2026-12-18 复核 v19.8.2：不再发送 dummy ranking 预热或访问检查，改为 GET /v1/spotlight 访问检查。

## See Also

- [OMP 配置语义手册](../omp-config/config-semantics.md) — 各设置项的触发条件与行为影响
- [OMP 配置键全量清单、指纹与凭据遮蔽边界](../omp-config/config-key-census.md) — 键集合、指纹与凭据处理
- [OMP 19.4.9–19.4.11 配置增量、本机应用与基线教训](../omp-config/release-config-changes-19-4-9-to-19-4-11.md) — `compaction.spotlightTargetTokens` 与 `compaction.idleMethodOrder` 的默认值
- [fal 收购 Stencil Labs 与 omp pass](omp-pass-subscription-and-fal-acquisition.md) — 收购、套餐、stencil provider 与 Delta Tunnel
- [OpenCode Go 套餐、共享额度与跨客户端规则](../opencode/opencode-go-plans-and-shared-allowance.md)
- [omp pass 与 OpenCode Go 套餐对比](../ai-coding-agents/omp-pass-vs-opencode-go.md)
- [OMP 19.8.12 → 19.8.14 配置与交互面变化及源码消费方核实](../omp-config/release-config-changes-19-8-14.md) — `spotlight.experiment.find` 与 `task.agentSpotlightOverrides` 消费方源码定位
