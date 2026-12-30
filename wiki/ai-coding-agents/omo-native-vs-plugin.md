# OMO 5.0：独立版（omo-ai）与插件版（oh-my-openagent）

> Sources: oh-my-openagent v5.0.0 release notes（code-yeongyu，2026-09-26）; npm registry（oh-my-openagent、omo-ai）; 本机实测（omo-ai 5.0.0 / engine senpi 2026.9.26），2026-09-27; oh-my-openagent dev 源码核对，2026-10-27; oh-my-openagent PR #10439, 2026-10-18; v5.1.106 发布说明, 2026-12-11; 本机 OMO Native 5.1.108 provider、认证与路由实测, 2026-12-13; npm registry dist-tags 与 GitHub oh-my-openagent v5.1.167–v5.1.189 发布说明、本机 omo-configs 5.1.164/5.1.184 盘点（commit 82f7c08）, 2026-12-24; 本机 omo-ai 5.1.164 / Senpi 2026.12.19-12 provider 同步、更新路由、存根排除与零补丁 Advisor 实测, 2026-12-29; Senpi 视觉工具上游源码与本机配置验证, 2026-12-30
> Raw: [OMO 5.0 独立版与插件版区别](../../raw/oh-my-openagent-omo/2026-09-27-omo-5.0-native-vs-plugin.md); [omo 命令面与首启迁移观察](../../raw/oh-my-openagent-omo/2026-09-27-omo-cli-command-surface.md); [Kibitzer/Dream 机制与模型路由直读证据](../../raw/oh-my-openagent-omo/2026-09-27-kibitzer-dream-mechanisms.md); [OMO native 模型配置结构与 senpi adapter 集合](../../raw/oh-my-openagent-omo/2026-09-27-omo-native-model-config.md); [Codex 特性门与 Code Mode 直读](../../raw/ai-coding-agents/2026-09-05-codex-features-and-code-mode.md); [OMO mass ulw 独立版专属证据](../../raw/oh-my-openagent-omo/2026-10-27-mass-ulw-native-only.md); [OMP 本机 provider 端点切换](../../raw/omp-config/2026-11-28-local-provider-8787-to-4140-switch.md); [OmO 与 OpenCode 2：PR #10439 的加载适配与 v5.1.106 回执改名摘录](../../raw/oh-my-openagent-omo/2026-12-11-omo-opencode-v2-load-and-5-1-106.md); [OMO Native 的 provider 结构、认证绑定与路由改动](../../raw/oh-my-openagent-omo/2026-12-13-omo-native-provider-and-api-boundary.md); [oh-my-openagent 5.1.184 与 omo-ai 5.1.164 分发分叉及 omo-configs 升级盘点取证](../../raw/agent-tooling/2026-12-24-omo-configs-5-1-184-upgrade-and-parser-fix.md); [OMO Standalone 5.1.164 与 Senpi Advisor 实测](../../raw/oh-my-openagent-omo/2026-12-29-omo-standalone-senpi-providers-and-advisor.md); [Senpi 视觉路由与单图验证](../../raw/oh-my-openagent-omo/2026-12-30-senpi-look-at-routing-and-vision-smoke.md)
> Updated: 2026-12-30

术语：**插件版** = 装进宿主里跑的扩展；**独立版** = 自带引擎的独立命令行程序；**lane / category** = omo 按任务类型自动挑模型的通道；**bin** = npm 包声明的可执行命令名。

## 一句话

5.0.0 起 OMO 有两条并存产品线：装进宿主的插件版，和自带引擎的独立命令行程序。同一个 `omo` 命令的归属换了包，两者共用版本号但定位不对等。插件版仍可运行。

## 两个包，同版本号，不同东西

| | oh-my-openagent@5.0.0 | omo-ai@5.0.0 |
|---|---|---|
| 定位 | 插件版：装进 OpenCode（及 Codex 的 LazyCodex 支线）跑 | 独立版（OmO Native）：独立 CLI，就是 `omo` 命令 |
| 引擎 | 宿主的 | senpi（release notes 称为 Pi 的 fork），OMO 功能作为 extension 直接加载 |
| `omo` bin | 4.19.4 有，**5.0.0 删除** | `{"omo": "bin/omo.js"}` |
| 依赖 | 16 个 | 仅 senpi + @babel/parser；**不依赖 oh-my-openagent** |
| Node | — | 要求 >= 24.0.0 |

同为 5.0.0、npm `repository` 字段都指向 `code-yeongyu/oh-my-openagent`。据此推测两包出自同一代码库、同步发版——这是从 repository 字段一致得出的**推断**，未读构建/发布配置证实 monorepo 关系。

关键点：**版本号相同不代表两者对等或一样成熟。** 独立版是作者主推，插件版从这版起进入 degraded support——新功能先落 Native，部分功能因宿主承载不了永远不来。作者原话建议弃用插件版，但也说明插件版仍可运行。

## 独立版怎么工作、适合什么

默认形态是交互式编码助手：`omo [消息...]` 直接进 agent。子命令只管三件事——装扩展（`install`/`remove`/`list`/`config`）、认证（`auth print-api-key`/`print-bearer-token`/`check`）、守护进程（`app-server`、`host`）。

release notes 声明的独立版独有能力（插件版无）：

- **Kibitzer**：常驻的第二个 agent loop，碰到没判断过的记忆时自动唤醒提醒，只有 5 个只读工具，不能改记忆。
- **CodeMode**：一个步骤可以是一段能直接调用工具的可执行单元，把多次工具往返压成一次。release notes 自述为独立版独有；与 Codex 的 Code Mode 同轴，两边实现均未直读，机制等价性未验证，不据此判市场级独有。
- **git-markdown 长期记忆 + 后台反思**：记忆存成 git 仓库里的文件。
- **mass ulw**：任务拆成带依赖的图，节点按类型路由到不同模型并行跑。源码核对：skill 位于 `packages/omo-senpi/skills/mass-ulw/`，要求 native `workflow` 工具与 eval cell；插件版 keyword-detector 没有此项，`packages/omo-opencode` 中搜索 `mass-ulw` 与 `tool.workflow` 均为 0 条。详见 [跨 Harness 编排](cross-harness-orchestration.md)。
- **内置浏览器（omowright）**、子会话共享一个后台 daemon（本机 `omo host` 命令的存在与此一致）。

适合：想要常驻记忆、并行委派、内置浏览器、更省资源的重度 agent 工作流。插件版仍可运行；Native 新功能优先，部分功能永远不会进入插件版。

### 比较范围说明

上文「独有能力」清单是 release notes 声明的**产品线比较**——独立版有、插件版没有。这与 [19 家名单的市场级比较](4-agent-comparison.md)是两个范围，不存在口径冲突。CodeMode 与 Codex Code Mode 的等价性、Kibitzer/Dream 相对别家的独有性，属市场级裁定，不据此文判定。

### Status: Disputed（自述性能，未独立验证）

release notes 给出冷启动 5.8s→850ms、每轮上下文约插件版 0.39x～0.69x、97.5% prompt cache 命中等数字。全部作者自述，本会话未独立测量，当广告看。

## native 模型配置（models.json）

独立版从 `~/.omo/agent/models.json` 读 provider（senpi dist 内 `ModelConfig.loadSync`）。senpi 是 Pi 的 fork，api 字段只校验为非空字符串，不是取值枚举；pi-ai 的 `BUILTIN_API_IDS` 只是已知取值（`openai-responses`、`openai-completions`、`anthropic-messages`、`openai-codex-responses` 等），`docs/models.md` 明列这几个为合法 api。

字符串能过解析不代表运行时有实现：写 openai-decisions、typesafe 这类未知 api 不会报 schema 错误，但对应判定/聊天实现不存在。因此 decision 模型不要塞进 OMO 的 models.json。

**按 API 协议分别配置 provider。** opencode 与 OMP 都把同一个 `localhost:8787` 网关按 API 协议分别配置：opencode 用 `4140`（Responses）+ `4140-chat`（chat completions）；OMP 用 `c8787`（openai-responses）+ `c8787-chat`（openai-completions）。本会话按 OMP 参照把 native models.json 重写为 5 provider：`c8787`（openai-responses，9 个 gpt 系）、`c8787-chat`（openai-completions，gemini/kimi 3 个）、`umans`、`justwoker`、`kimi-claw`（均 anthropic-messages）。分组与模型上限经真解析库交叉校验，与 OMP、opencode 源一致。

> **Status: Outdated** (2026-12-13)
> 该段的 provider 名与端口已过时：`4140`、`4140-chat`、`c8787`、`c8787-chat` 四套重复定义已删除，OMO 与 OpenCode 的 provider 都改名为 `copilot-api`（openai-responses）与 `copilot-api-chat`（openai-completions），`baseUrl` 直连 `http://localhost:4140/v1`。

**当前的 OMO Native 写法。** `models.json` 里 `copilot-api` 挂 5 个普通模型（`gpt-5.3-codex`、`gpt-6-luna`、`gpt-6.1-sol`、`gpt-6.1-terra`、`gpt-6-astra`），`copilot-api-chat` 挂 `gemini-3.8-flash` 与 `gemini-4-argon`；另有 `kimi-claw`（3 个）、`sensenova`（9 个）、`aistudio-local`（2 个，`${AISTUDIO2API_KEY}`）、`gemini-web-local`（3 个，`${GEMINI_WEB2API_KEY}`）。改 provider 名时要一起改 `~/.omo/agent/auth.json` 的按键、`settings.json` 的 `defaultProvider` 与 `enabledModels` 通配、`omo.jsonc` 的 `[native]` 路由与 `[opencode]` 块的 `providerConcurrency` 键；漏一处就留下悬空引用。

**baseUrl 必须带 `/v1`。** senpi 内置 OpenAI SDK 不自动补 `/v1`，追加 `/responses`、`/chat/completions` 前直接用 baseUrl，所以 openai 系 provider 的 baseUrl 写 `http://localhost:8787/v1`；anthropic-messages 的 baseUrl 去尾 `/v1`。这与 [pi-ai 不补 `/v1`](../model-gateway-mismatch/sdk-strictness-on-nonstandard-responses-frames.md) 是同一机制在 fork 上的实例。

**`look_at` 单独选视觉模型。** `models.json` 声明 provider 和模型的图片输入能力；Senpi 的 `settings.json` 用 `lookAt.models` 选视觉候选，`/lookat` 可以仅覆盖当前会话。要换看图后端，无需改主会话的模型或 `omo.jsonc` 的任务路由。见 [Senpi `look_at` 的模型路由与 401 排查](senpi-look-at-routing-and-diagnostics.md)。

**8787 == 4140。** opencode 名为 `4140` 的 provider 只是 provider 标识，其 baseURL 指向 `localhost:8787`。

### Status: Outdated（端点并不相等，2026-11-28）

只有「opencode 的 `4140` provider 指向 8787」成立；8787 是 Headroom proxy，4140 是 copilot-api，两者「相等」的表述作废。2026-12-13 起 opencode 与 OMO 的 provider 名也改成 copilot-api / copilot-api-chat，直接指向 4140，「4140 指向 8787」同样不再成立。

### Status: Unverified（生效来源与连通）

models.json 是否为 native 唯一生效来源未定：senpi dist 另有代码级 `registerProvider`（extension/native provider），加载链未追完。native 实际吃 openai-responses/completions 打到 :8787 由源码支持，未发真请求实测。

## 升级后要注意的两处行为变化

**1. metis / momus 别名取消。** 以前 `metis`→`plan-consultant`、`momus`→`plan-reviewer`；5.0 起简称失效（别名窗口在 5.0.0-beta.51 后关闭），被当成两个没配好的普通 agent，静默生效不报错。tag 文档的删除声明针对统一 `omo.jsonc` 的 `agents.metis`。本机 `~/.omo/omo.jsonc` 的 `[opencode]` 块下有这两个 key，但该作用域是否同样适用别名取消未验证。

**2. deep-low 默认模型换成 gpt-5.6-sol-fast**（fallback gpt-5.6-sol）。只有 GPT-6 Sol 的账号会发现这条通道消失，需手动 pin `categories.deep-low.model`。

## ncu 升级不等于换到独立版

`ncu -g` 只把插件版从 4.19.4 升到 5.0.0，不会装独立版。升级后 `omo` 可能仍是旧安装留下的软链，指向插件版 CLI，打印裸版本号而非 `engine: senpi`。要用独立版得单独装 `omo-ai`。

### Status: Unverified（首启迁移的时序与因果）

装完独立版并运行后，`migrations-state.json` 记录 `migrateLegacySenpiDirs`、`migrateSessionsFromAgentRoot` 两项完成；现状是 `~/.pi/agent` 与仓库 `.pi` 为空、`.omo` 有内容。该文件无时间戳，迁移是否由本次首启触发、`.pi` 是本次被清空还是本就近空、是否可逆，均未验证。只有现状可见，因果与时序无证据。

## OpenCode 2：能加载，但不能运行

OpenCode 2 最初拒绝加载插件版，报 `PluginModule.LoadError: Plugin must export a default definition with an id and an effect or setup function`：两个默认导出只有 OpenCode 1.x 的 `{ id, server }` 与 `{ id, tui }` 形状。

PR #10439（2026-10-18 合并）在每个 1.x 入口旁补了一个用 `@opencode/plugin` 的 `Plugin.define` 构建的 `setup`。结果是：插件能在 OpenCode 2 上加载，每次启动弹一个指向 OmO Native 的 TUI toast（`bunx oh-my-openagent install --platform=native`）；**该 PR 明确把「在 OpenCode 2 上运行 agents、tools、hooks」列为 out of scope**，它们仍然不激活。OpenCode 1.x 行为不变，仍调用 `server` 与 `tui`。

因此「OpenCode V2 已获完整双宿主支持」不成立，准确说法是「OpenCode 2 上只加载并提示迁移」。

插件版本按加载面核对：`opencode api GET '/api/plugin?location[directory]=…'` 返回实际加载的版本。本机全局安装 oh-my-openagent 5.1.108，早先服务却加载 5.1.48，重启后才变成 5.1.108；只看全局安装目录会误判。

## v5.1.106：回执字段改名（破坏性）

`thread_send`、`thread_handoff`、`thread_create` 提示、thread SDK 的 `send` 与 `omo thread send --json` 现在把 `delivery.kind` 报为 `new_turn`、`steer`、`follow_up`，取代 `started`、`steered`、`queued`；`queued_offline` 不变。读取旧字段的脚本需要同步修改。

## 2026-12 分发分叉与配置面演进（`5.1.164` / `5.1.184`）

早先根据 `5.0.0` 同版本号与同一 `repository` 字段作出的「两包同步发版」推断在 2026-12 出现明确反例：

- **npm 审核导致的 20 版本分叉（2026-12-24 实测）**：`oh-my-openagent` 在 npm 的 `latest` 已推进至 `5.1.184`（`2026-12-22T21:31:18.452Z`）、`beta` 推至 `5.1.189` / `5.1.190`，而配对独立包 `omo-ai` 的 `latest` 与 `beta` 均停留在 `5.1.164`（`2026-12-19T21:21:58.731Z`，捆绑 `@code-yeongyu/senpi@2026.12.19-12`）。上游多版 release notes 均注明 `omo-ai remains on 5.1.164 pending npm review`。此时经 `bun update -g --latest` 升级会让本机 `oh-my-openagent` 与 `omo-ai` 相差 `20` 个小版本，而 OpenCode V2 适配器仍保持 notice-only（`availability: "inactive"`）。
- **`v5.1.165`–`v5.1.184` 关键演进**：单模型限流不再拉黑整个账号且修复长会话重载监听泄漏（`v5.1.167`，`#17334`）；`omo-config-core` 懒加载 Zod schema 与 `js-yaml` 使合并导入 p50 从 `121.7 ms` 降至 `48.8 ms`、RSS `-18.8 MiB`（`v5.1.174`，`#17565`）；reflection/dream 写入权限通过 OS 沙盒与 `write-confinement.mjs` 收紧至自身 worktree/session（`v5.1.175`，`#17580`）；OpenCode 自动更新改为并排版本目录加原子 symlink 切换（`v5.1.179`，`#17608`）；Claude Opus 5.6 获独立系统提示词与回退链，且 `plan-consultant`/`plan-reviewer` 改读 `getFullBranch()` 在压缩和重开后保留 plan-gate 状态（`v5.1.182`，`#17646`）；刷新至 Bun 1.5、TypeScript 7.1、新版 Senpi 运行时与 `omowright`（`v5.1.184`，`#17261`）。
- **配置与内部工具面增量（相对 `5.1.108` 基线）**：本机 `omo-configs` 盘点总键数 `1121 → 1085`（`senpi: 176` 不变；`omo.native` `197 → 200`，新增 `task/allowedProviders`、`evidence`、`evidence/retention_days` 且消费方回退常量 `DEFAULT_EVIDENCE_RETENTION_DAYS = 30` 读自 `oh-my-opencode@5.1.184`；`omo.opencode` `748 → 709`，新增 `task`/`task/allowedProviders` 并移除 `agents/librarian` 及 40 个子属性共 41 项）；Tier-2 `internalTools` 由 `55` 增至 `56`，新增 `omo.native:thread_restart`。
- **`v5.1.189` 披露的 `isolated` task 既有缺陷（`#17820`、`#17825`）**：若显式开启默认关闭的 `isolated` 模式且任务以 `retained` 报错结束，`~/.omo/wt` 目录内为该工作的唯一副本，下次在任意项目启动 `omo` 会将其删除（Linux 已确认，须先用 `cp -a ~/.omo/wt/<folder>/m ~/saved-work` 拷出）；另切勿向已完成的 `isolated` task 续发消息，后续工作可能静默丢失。

## 2026-12-29 5.1.164 / Senpi 2026.12.19-12 运行面与扩展治理补充

- **OpenCode V2**：`oh-my-openagent@5.1.201` 仍为 notice-only（`availability: "inactive"`），不运行插件功能。
- **模型配置与实测**：`models.json` 中含斜杠的模型 ID，要在 `settings.json` 的 `enabledModels` 中用 `**` 匹配，例如 `nvidia/**`、`openrouter/**`。`sensenova` 已裁至 OMP 当前使用的 6 个模型，移除退役的 `deepseek-v4-flash`、`deepseek-v4.1-flash`、`glm-5.2`、`sensenova-u1.5-lite`。`omo -p --model aws-quick-local/quick-fast` 打印 `OK` 后挂住，至 25 秒 smoke timeout 仍未退出。
- **更新路由与固定版本**：`omo-ai/bin/lib/update-args.js` 将裸 `omo update` 拦截为自身更新（`self` / `senpi` / `omo`），只有 `--extensions` / `--models` 转交 Senpi。Senpi 的 `--extensions` 会跳过带 `@version` 的 npm 固定规格，例如 `@plannotator/pi-extension@0.21.4`；不固定则更新到 `0.29.60`。固定的 Git checkout 却仍可能被 reset/clean。`~/.omo/agent/extensions/{diff,files,prompt-url-widget,tps}.js` 是自动生成的两行转发存根，应排除出仓库跟踪。
- **Advisor**：上游 `#12112` / `PR #12114` 已于 2026-11-02 关闭并转往 StormCode。Senpi 的异步 `SessionManager` 与同步 Pi 1.x 扩展不兼容；零补丁 `npm:pi-omplike-advisor@1.0.2` 不调用 `getBranch()` 即可运行。未设置 `PI_CODING_AGENT_DIR` 时，它读取 `~/.pi/agent/{modes.json,system-prompts/advisor.md}`：该目录与 `pi 1.12.0` CLI 共用，OMP、OpenCode、Codex 不读取。`openrouter/z-ai/glm-5.2` 回退细节见 [Coding Agent 的短反馈闭环：逐轮 Advisor](short-feedback-loop-advisors.md)。

## See Also

- [四 Agent CLI 能力面对比（codex / opencode / omo / omp）](cli-capability-surface.md)
- [omo native 合法 agent 名册与配置三层](omo-native-agent-roster.md)
- [OpenCode v2 下的 OMO 替代方案与生态热度](../opencode/opencode-v2-omo-alternatives.md)
- [配置清单类 skill 的证据复用与确定性检查](../agent-tooling/config-inventory-skill-maintenance.md) — `omo-configs` 适配懒加载打包与 5.1.164/5.1.184 盘点记录

## 证据边界

- 一手直读：registry bin/deps、本机版本/软链/omo.jsonc key/Node 版本、命令树去重、迁移状态文件与目录条目数。
- 文档声明（v5.0.0 tag，同一项目单源）：degraded support、独有功能、senpi 为 Pi fork、metis/momus 取消、deep-low 默认变更。
- 推断/未验证：monorepo 同步发版（据 repository 字段）；性能数字；senpi 相对上游 pi 的改动；首启迁移的时序、因果与可逆性。
