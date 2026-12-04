# OMP 社区 Antigravity ACP Provider 扩展机制与仓库记录

> Source: GitHub API 仓库元数据、提交历史与 Issue 列表（`SenCha930511/omp-antigravity-acp-provider`、`alphastorm/omp-antigravity`），README.md、`alphastorm/omp-antigravity/main/docs/SECURITY.md`，SenCha Issue #10 与 #34 评论，Pi Packages 页面（`https://pi.dev/packages/omp-antigravity-acp-provider`），2026-12-04 采集
> Collected: 2026-12-05
> Published: 2026-12-04

## 1. 仓库元数据与时间线（2026-12-04 快照）

| 仓库 | 创建时间 (UTC) | 最后推送 (UTC) | Stars | Forks | Open Issues | License | 最新版本 / 发布渠道 |
|---|---|---|---|---|---|---|---|
| `SenCha930511/omp-antigravity-acp-provider` | `2026-10-19T10:54:04Z` | `2026-12-04T02:11:32Z` | 12 | 11 | 3 | MIT | `0.3.7`（`2026-12-04T02:09:14Z`，#51）；npm / OMP marketplace；Pi 包页显示 `0.3.4`（Nov 26, 2026）月下载 `6,848/mo` · `564/wk` |
| `alphastorm/omp-antigravity` | `2026-11-10T19:25:05Z` | `2026-11-11T03:43:26Z` | 11 | 1 | 1 | MIT | `0.1.0`（2026-11-11 后未更新）；未上架 npm |

两者均早于 2026-12-01 Google Antigravity 条款第 6 条改写。

## 2. `SenCha930511/omp-antigravity-acp-provider`

- 仓库：`https://github.com/SenCha930511/omp-antigravity-acp-provider`
- 定位：README 声明为 `zacbemis/pi-antigravity-acp-provider` 面向 Oh My Pi (OMP) 的衍生分支（`2026-10-29T12:14:09Z` 提交 `refactor: vendor pi-antigravity-acp-provider source for flexibility`）。
- 免责警告原文：
  > Warning. Use this adapter at your own risk. It is an independent, unofficial integration, not affiliated with or endorsed by Google or OMP. It can change or lose data, consume account quota, and break when upstream services change. Review the code and your account policies before using it in production.
- Provider / API 命名：注册 `antigravity-acp-provider`（模型 ID 形如 `antigravity-acp-provider/<model-id>`）。提交 `2026-11-15T19:06:36Z` `fix: rename provider id to avoid omp's reserved antigravity-acp api (#31)`；README 说明 OMP 18.20+ 保留了 `antigravity-acp` 给内置 provider，改名后两者可并存。

### 核心机制（README 摘录）

- **协议与工具桥**：通过 stdio 运行 ACP；插件在本地回环地址（`127.0.0.1`）启动带认证的 HTTP MCP 桥承载工具调用，将 OMP 工具以 `omp_*` 名称暴露给 ACP。
- **运行时选择**：优先使用 `PATH` 上的 `agy` CLI（通过生成的 `AGY_ACP_BIN` 包装器启动），无可用 CLI 时回退到托管运行时（macOS 约 383 MiB，存放于 `~/.local/opt/agy-acp/`）；显式设置的 `AGY_ACP_BIN` 优先级最高。
- **原生工具三种模式**：默认 `nativeTools: "disabled"`（关闭 ACP 原生工具，保持严格 OMP 会话）；`/antigravity-acp native-tools prefer` 恢复原生工具；`native-tools search`（`2026-12-01` 提交 `#43` 新增）仅保留原生网页搜索。
- **长耗时工具接力**：长耗时 OMP 工具通过中继跨过 MCP 请求超时窗口，模型用 `omp_await_result` 取回同一结果；该控制工具位于独立 MCP 服务中，不出现在 OMP 工具列表。
- **权限与安全边界**：权限请求绑定到源会话、轮次与工具调用（session + turn + tool call），伪造、冲突或上一轮的身份标识 fail closed，正常请求仍走 OMP 人工审批；向 ACP 子进程 `NO_PROXY`/`no_proxy` 追加 `localhost`、`127.0.0.1`、`::1` 防止回环流量走外部代理；失败文本中屏蔽授权 URL、敏感 query、`Bearer` token 与 `code_challenge`/`access_token`。
- **平台与凭据验证状态**：
  - macOS arm64：使用 `/usr/bin/security` 查询登录钥匙串 `gemini` / `antigravity-acp`；已做真实推理、MCP 工具、steering、取消与续传实测。
  - Linux：使用 `libsecret` 的 `secret-tool` 检测 `service=gemini`, `username=antigravity`（缺少时回退到 `~/.gemini/antigravity-acp/` token 文件与 `GEMINI_API_KEY`）；仅做离线合成夹具测试，无真实 Linux 运行验证。
  - Windows：使用 `cmdkey` 存在性检查 `LegacyGeneric:target=gemini:antigravity-acp` 与 `LegacyGeneric:target=gemini:antigravity`（`2026-12-03` `#49`）；仅做离线合成输出测试，`.cmd` 包装器与托管运行时下载未在 Windows 实测。

### 关键 Issue 与提交记录

- **Issue #34（`2026-11-19`，`iriselia`，`429 loop after install`）**：
  - 环境：Windows 11（`win32 10.0.26200`）、omp 19.0.0、adapter 0.3.2、managed runtime 1.5.0、默认配置。
  - 对照实验（直发 `agy_acp_server.exe`，提示词 `Reply with exactly: pong`）：无系统提示词（Flash/Neon）-> OK；omp 完整系统提示词（9,197 字符）-> 429；完整提示词去掉 `commit` 命名空间行 -> OK；仅发送该 111 字符从句（`it selects only the lines you and your subagents wrote and never touches other agents' staged or unstaged work`）-> 429；前半句单独发送 -> OK；改写该从句后的完整提示词 -> OK。
  - 处理：维护者于 `2026-11-20T03:01:16Z` 合入 `fix: cloak the OMP commit-guidance 429 clause (#37)` 并在 `0.3.3` 发布，将该句加入 `CLOAK_RULES`（仅在默认 `nativeTools: "disabled"` 模式生效）改写后发送。维护者确认「`agy` 静默重试未改写拒收而不向前端报错导致卡住」的独立问题仍未关闭。
- **Issue #10（`2026-11-13`，`OleksiyPenkov`）**：工具 schema 中含 `type` 数组（如 `["number","null"]`）导致 Go 服务端报错 `cannot unmarshal array into Go struct field .type of type string`；`0.2.2` 修复为将 `type` 数组投影为字符串叶子 `anyOf`。
- **未关闭 Issue（3 个）**：`#50`（dependabot 升级 `@agentclientprotocol/sdk`）、`#46`（`2026-12-02`，`matthewghuang`，Linux 无头 OAuth 登录与文件 token 存储）、`#13`（`2026-11-13`，`Explorer1092`，向 `agy` CLI 转发 agent 选择）。

## 3. `alphastorm/omp-antigravity`

- 仓库：`https://github.com/alphastorm/omp-antigravity`
- 定位：原始 MIT 代码，设计参考 `zacbemis/pi-antigravity-acp-provider` 与 `SenCha930511/omp-antigravity-acp-provider`。核心标语：`Antigravity serves the model. Oh My Pi keeps control.`
- Provider / API 命名冲突：注册 `antigravity-acp`；唯一未关闭 Issue `#5`（`2026-12-01`，`iameli`）报错 `[Fatal Error] ConfigurationError: Cannot register custom API "antigravity-acp": built-in API names are reserved.`。
- 关键提交：`2026-11-10T22:20:28Z` `fix: reword omp's rfc 2119 line that agy rejects with a 429`；`2026-11-10T21:37:36Z` `feat: delete agy's transcript copies when a session closes`。

### 核心机制与安全边界（README 与 `docs/SECURITY.md` 摘录）

- **隔离 profile 与进程**：每个 OMP 会话运行独立的 `agy acp` 进程（约 300 MB，每会话一对 `agy` 进程），使用扩展自有受限 profile，排除 `agy` 默认工具、规则与技能。
- **提示词、工具与历史归属**：在 `session/new` 通过 `_meta.antigravity.systemPrompt.append` 附加 OMP 系统提示词与 `# omp-antigravity transport notes`；当 OMP 记录与 `agy` 已见状态不一致（分支、回退、压缩，或切换模型/思考等级/指令/工具）时，新建 `agy` 会话并以 `[OMP history]` 重放。
- **回环 MCP 桥（`ToolBridge`，`src/bridge.ts`）**：仅监听 `127.0.0.1` 随机端口，仅服务 `/mcp`（其余返回 404），请求体上限 16 MiB；强制校验 32 字节随机十六进制 bearer token（`timingSafeEqual` 常量时间比较，缺失返回 401）；桥本身不执行工具，而是挂起等待 OMP 按自身审批策略执行后返回；小而快的结果原地返回，大或慢的结果作为下一轮 prompt 完整送回；若 `agy` 尝试调用自身工具，该轮直接失败并按 OMP 记录重建会话。
- **凭据与环境变量白名单**：不读取、不复制、不刷新登录 token，完全复用 `agy` 在系统钥匙串中的登录状态；`childEnv`（`src/acp.ts`）仅放行白名单环境变量，默认丢弃 `GEMINI_API_KEY`、`GOOGLE_*` 与 `AGY_ADC_AUTH`，防止继承变量把 `agy` 切到按量计费 API key 或 ADC 路线。
- **平台支持**：仅在 macOS `arm64`（OMP `18.18.3` / `18.18.7`、`agy` `1.5.5`）做过实测；Linux 仅跑离线测试；不支持 Windows（以 POSIX 进程组管理 `agy`）。
- **条款声明**：README 与 `docs/SECURITY.md`（阅读日期标注为 `2026-11-10`，早于 12-01 改写）直接引用 Google 旧版条款禁止第三方软件接入与可能停用账号的原文，并注明由用户自行判断是否允许、不构成法律建议。

## 4. 证据边界

以上机制与元数据均来自 2026-12-04 的 GitHub API、README、`docs/SECURITY.md` 与 Issue 评论直读；本机未安装或运行上述两款插件，未抓包验证真实 ACP/MCP 报文。
