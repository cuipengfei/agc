# Magpie `agy-cli` 桥接机制与 2026 年 11–12 月 403 停用报告

> Source: Magpie 官方 X 公告（https://x.com/magpie_router/status/2122031713065091293），2026-11-15；Magpie 订阅文档（https://usemagpie.ai/docs/subscriptions），2026-12-03 抓取；`magpie-community/plugins` 仓库首页与 `packages/agy-cli/README.md`（https://raw.githubusercontent.com/magpie-community/plugins/main/packages/agy-cli/README.md），2026-12-03 直读；GitHub Issues `#1563`、`#1800`、`#1824`、`#1943`（`https://github.com/magpie-community/plugins/issues/...`），2026-12-03 抓取
> Collected: 2026-12-03
> Published: 2026-12-03

## 1. Magpie 两代 Antigravity 接入线的演进与归属

- **第一代（已停止新装）**：Magpie 内置 Antigravity 与 Magpie 官方 `opencode-antigravity-auth` 插件（模拟客户端直连 Google 内部接口，由 Magpie 管理 OAuth）。
  - Magpie 官方 X 公告（`2026-11-15T18:19:20+00:00`）：「magpie 内置的 Antigravity 和我们官方的 Antigravity 插件（opencode-antigravity-auth）都已下线（v0.1.4232 起）。原因：它们模拟客户端直连 Google 的接口，账号容易被封。现在 magpie 不再用这种方式向 Google 发任何请求。想继续用 Antigravity，请改装社区插件「Antigravity (local agy CLI)」：通过 ACP 驱动你本机登录好的 agy CLI，请求由官方客户端自己发出。风险更低，但不是零，别多号同时高频跑。」
  - Magpie 订阅文档：`Signing in to Antigravity in magpie directly is retired: Google bans accounts used that way. If you already have the old Antigravity plugin, it keeps working, and the Providers page tells you the risk; it is no longer installed for anyone new.`
  - `NoeFabris/opencode-antigravity-auth` 为独立开源项目，与 Magpie 前述同名插件无归属关系。
- **第二代（当前主推）**：`@magpie-community/opencode-agy-cli-auth`（包名与 provider id 均为 `agy-cli`），另有一款 `agy-tui` 插件通过向交互式 `agy` TUI 键入请求并读取 transcript 运行。

## 2. `agy-cli` 插件实现机制（`packages/agy-cli/README.md` 直读）

- **协议翻译与握手身份**：客户端向 Magpie 发送 Anthropic Messages 格式请求，插件将其翻译为 ACP 消息交给本机 `agy acp`（要求 `agy 1.5.19` 及以上），再把输出转回流式响应。ACP 握手 `clientInfo` 使用插件自身包名与版本（`opencode-agy-cli-auth`），不冒充 Zed 或其他编辑器。
- **工具桥接与循环归属**：
  - 正常对话关闭 `agy` 内置工具（仅发送音频、视频或 PDF 附件时允许 `agy` 使用 `view_file` 或 `read_file`；启用原生联网搜索时放行 `search_web`）。
  - `agy` 连接 `--ide-mcp-port` 时会调用 `nc 127.0.0.1 <端口>`，插件在 `agy` 的 `PATH` 最前方放置私有 `nc` 将连接导入插件自建回环 MCP 服务（每进程独立令牌）。
  - 客户端工具（读写文件、执行命令等）均附带 `_meta: {"antigravity/alwaysLoad": true}` 经 MCP 暴露并由客户端执行，结果回传至同一轮 `agy` 对话；每次工具调用前 `agy` 仍执行自身安全检查（`sir_flash_lite`，约 `1.3–2.6 秒`）并串行逐个发出调用。
- **会话池、并发与超长重放**：
  - 默认进程池上限与 `package.json` 的 `magpie.maxConcurrency` 均为 `16`（可在 Magpie 页面改为 `0–1000`）。
  - 同一对话复用 `agy` 会话并在重启后通过 `session/resume` 续接；历史差异超过 `64 KiB` 或超过对话一半时重放。因 `agy`（1.5.17 起）单条提示词截断上限为 `128 KiB`，超长重放会拆分为多条提示词发出，除最后一条外均在模型回答前取消（直到 `AGY_BRIDGE_MAX_REPLAY_BYTES` 窗口）。
- **凭据读取与多账号隔离**：
  - Google 凭据由 `agy` 保管在系统钥匙串或文件。但若登录缺少 `id_token_email`，插件在登录/导入时会用 `agy` 存储的 access token 请求一次 `https://www.googleapis.com/oauth2/v2/userinfo` 读取邮箱命名（每次登录最多一次，不缓存，不为其续期）。
  - 为防止终端切换账号覆盖登录，插件会把当前账号登录按原样复制到 `~/.local/state/magpie-agy-bridge/accounts/` 下的独立主目录；添加多账号时各自拥有隔离主目录并可在 Magpie 中切换轮换。
- **提示词改写（`cloak.mjs`）**：据 Issue `#1824` 与 `#1943` 披露，插件通过 `cloak.mjs`（如 `cloak.mjs:157`）改写客户端系统提示词中被 Antigravity 拒绝的身份语句。
- **额度读取演进**：`magpie v0.1.5339` 与 `agy-cli 0.1.186`（`2026-12-02`）起取消后台额度轮询与路由联动，仅在用户手动点击刷新或运行 `magpie quota refresh agy-cli` 时执行单次 `agy usage`（旧版 `agy -p /usage`）。此前版本在地区受限场景下曾尝试用 `--settings` 启动交互式 TUI 读取 statusLine（`usage.mjs:519`、`usage.mjs:624`）。

## 3. 403 `TOS_VIOLATION` 一手社区案例（`magpie-community/plugins`）

### 3.1 2026-11-26 至 11-28（Issue `#1563`）

- `@dalamudx`（`2026-11-26`，`magpie v0.1.4823`、`agy-cli v0.1.140`、`agy 1.5.18`）：局域网单人用 Pi 经 Magpie 网关运行一周，未设 `AGY_BRIDGE_MINIMAL_AGENT=1`，突遇 502（底层 403 `This service has been disabled in this account for violation of Terms of Service`）。
- `@dmiedog`（`2026-11-26`，`magpie 0.1.4845`、`agy-cli 0.1.135–0.1.138`、`agy 1.5.18`、dsh 客户端）：两小时内日志记录 31 条 `session_new`（涉及 21 个 `conv`，含 22 条 `no_live`、1 条 `history`、8 条 `fresh_after_first`）；首条报错期间 1 分钟内两个对话各发生 1 条 `no_live` 加 4 条 `fresh_after_first`，`tries=10`。`@yetone` 核查后确认：早期 `0.1.138` 在重试时每轮停掉旧进程新开会话，且 Magpie 读流文本未识别内嵌 `403` 而当成 `502` 连试 10 次；`magpie v0.1.4905` 与 `agy-cli 0.1.149` 已修为识别 403 后立即中止并在 10 分钟内拒绝请求（仅用于止损，不能证明此前重试与封禁的因果）。
- 其他报告：`@451008604`（`agy-cli v0.1.144`，第二句即 403）、`@JoryHe20` / `@xtf0214`（仅点测试即被封）、`@aohuidai`（三个号全被封）、`@vansonffff`（dsh 正常用一周后被封）、`@sterben-s`（未先在官方客户端开通即登录新 Pro 号触发查询后半小时被封）。

### 3.2 2026-12-01 至 12-03 新政后（Issues `#1800`、`#1824`、`#1943`）

- **Issue `#1800`**（`2026-12-01T09:22:55Z`，`@zhaoyi2018`，Windows `magpie 0.1.5140` + `agy 1.5.21`，SSH）：经 `agy-cli` 调用返回 HTTP 403 停用错误。
- **Issue `#1824` 评论**（`2026-12-02T12:42:49Z`，`@tianhuanyun`，macOS 26.5.2 `magpie 0.1.5295` + `agy-cli 0.1.185` + `agy 1.5.21`）：
  - 当时处于 `0.1.5295` 硬编码停读配额状态，**封禁发生时没有任何后台 usage 轮询**；挂 2 个账号，主账号同机也在 Antigravity Desktop App 登录。
  - 封前行为：12-01 夜间出现 `agy_bridge_session action=replay`（218 条消息重放裁至 97 条、1.19MB 降至 328KB，context 200K–386K）；12-02 10:12 最后一次成功，~11:47 App 与 bridge 均返回 403 `Terms of Service`，当天两个账号先后停用。
- **Issue `#1943`**（`2026-12-03`，`@jiaoshifu` 与 `@chengshenyangtai`）：
  - `@jiaoshifu`（`magpie 0.1.5484`、`agy-cli 0.1.204`）：三年个人 Google 老号、日区正价 AI Pro 账号被停用。
  - `@chengshenyangtai`（`magpie 0.1.5538`、`agy-cli 0.1.204`）：默认并发但**全程仅开单个对话**；两个账号中第一个用完后将第二个设为首选，当天连续自动写代码约 6 小时后第二个账号被停用。

### 3.3 维护者 `@yetone` 的总结口径（2026-12-03）

- `@yetone` 在 `#1824`（`2026-12-03T13:09:00Z`、`2026-12-03T17:15:40Z`）与 `#1943`（`2026-12-03T13:08:58Z`）指出：
  - 插件确实通过本机 `agy acp` 发请求且不冒充客户端，但存在三处与官方客户端不同的行为：`cloak.mjs` 改写被拒绝的客户端系统提示词；默认并发 `16`（官方一般一次只跑一个对话）；超过 `128 KiB` 的重放拆成多条提示词发出并在模型回答前取消前面几条。
  - 结合 `#1943` 单对话案例，并发 `16` 未必是触发因素，共同点是「长时间、连续的自动化使用，以及长对话的拆分发送」。
  - Google 未公开停用判定依据，维护者无法从外部确认具体触发项，也不能保证使用该插件不被封；插件排名第一仅反映安装与点赞，不代表官方认可，建议重要账号不要接入。
