# OMP 19.7.1 `antigravity-cli` 凭据托管、自刷新归属与 14 天清理源码摘录

> Source: 本机 `/home/cpf/.bun/install/global/node_modules/@oh-my-pi/pi-ai/src/providers/antigravity-cli/{binary,acp,mcp-bridge,credentials,conversation-store,host}.ts`、`agent.md`、`pi-ai/src/registry/oauth/antigravity-cli.ts`、`pi-coding-agent/src/session/settings.ts`（OMP `19.7.1`）及 `v19.7.1` Release Notes
> Collected: 2026-12-17
> Published: 2026-12-17

## 官方二进制与协议通道（2026-12-17 核查）

- `binary.ts:7-115`：从 Google 官方自动更新清单 `https://antigravity-cli-auto-updater-974169037036.us-central1.run.app/manifests` 获取版本清单，校验下载域名必须为 `storage.googleapis.com`（HTTPS）并验证 SHA-512；`UPDATE_INTERVAL_MS = 24 * 60 * 60 * 1000`；`v19.7.1` 托管更新自动清理早于上一版本的已下载安装包。
- `acp.ts:52-74`：启动 `agy acp --agent bridge --gemini-dir <dir> --ide-mcp-port <port> --dangerously-skip-permissions`，环境变量注入 `agyCredentialEnv()` 与 `AGY_CLI_DISABLE_AUTO_UPDATE=1`。
- `mcp-bridge.ts:1-60`：在 `127.0.0.1` 临时端口启动 NDJSON TCP 回环 MCP 服务（`PROTOCOL_VERSION = "2025-06-18"`、`MAX_FRAME_BYTES = 32 * 1024 * 1024`），对接 `agy` 官方 `--ide-mcp-port` 通道。
- `agent.md:1-9`：写入 `name: bridge`、`mainAgent: true`、`subagent: false`、`tools: []`、`inheritCustomizations: false`、`excludeDefaultComponents: true`。
- `oauth/antigravity-cli.ts:169-185`：通过真实子进程 `agy acp --login --gemini-dir <dir> --app-data-dir <dir>/antigravity-cli` 完成 Google 消费者账号 OAuth 登录，并读取 `<dir>/antigravity-cli/antigravity-oauth-token`。

## 凭据托管与宿主侧自刷新机制（`credentials.ts`）

- `credentials.ts:132` 注释原文：`Revision of the credential source cached by agy; native grants refresh in-process.`（原生 grant 在 `agy` 进程运行期间确实由 `agy` 进程内自动刷新）。
- OMP 仍导出保存并实现 `refreshAgyCredentials()` 与 `stageAgyCredentials()` 的四项源码设计：
  1. **强制文件模式隔离系统 keychain**（`credentials.ts:144-152`）：`agy` 没有“仅文件存储”的启动旗标，其内置 `sshDetector` 通过检测非空 `SSH_TTY` 切换到纯文件存储；`agyCredentialEnv()` 仅对 `agy` 子进程注入 `SSH_TTY: "omp-agy-file-auth"`，避免登录与刷新读写用户系统全局 keychain。登录结果随即导出至 OMP 加密凭据库，由 OMP 持有持久化主副本。
  2. **按账号哈希隔离目录与启动前有效期门禁**（`credentials.ts:119-130,158-168`）：`agyCredentialKey()` 按小写 email 或 `accountId` 计算 SHA-256 隔离 `--gemini-dir`，token 轮换不改变会话归属；`stageAgyCredentials()` 要求 `credentials.expires > Date.now()` 才写入隔离目录（否则抛错要求先刷新），配合 429 `RESOURCE_EXHAUSTED`（`acp.ts:24-26`）实现多账号池统一轮换。
  3. **兼容 Auth Broker / 容器无 `refresh_token` 模式**（`credentials.ts:135-140,161-166`）：当凭据由远端 Auth Broker 托管时，`credentials.refresh === REMOTE_REFRESH_SENTINEL`，`stageAgyCredentials()` 会将写入 `agy` 隔离文件的 `refresh_token` 置为 `undefined`，不向 Google 或 `agy` 暴露真实 refresh token；此类场景下 `agy` 无法自刷，宿主检测到 `agyCredentialVersion()` 变化后重启 `agy` 并重载持久化会话。
  4. **独立刷新校验与吊销分类**（`credentials.ts:206-292`）：`refreshAgyCredentials()` 使用 `agy` 消费者 OAuth 客户端凭据（已脱敏，源码保留 `AGY_OAUTH_CLIENT_ID` 与 `CLIENT_SECRET` 常量）向 `https://oauth2.googleapis.com/token` 刷新，仅对 HTTP 400/401 中的 `invalid_grant`、`invalid_client`、`unauthorized_client` 归类为吊销，避免将代理或限流错误误判为凭据失效，并校验刷新返回 `id_token` 的 `accountId` 与原账号一致。

## `v19.7.1` 14 天空闲会话清理与超限恢复修复

- `conversation-store.ts:16-66`：`CONVERSATION_TTL_MS = 14 * 24 * 60 * 60 * 1000`、`SWEEP_INTERVAL_MS = 24 * 60 * 60 * 1000`、`let sweepEnabled = true`。`sweepConversations(root)` 通过 `conversations-swept` 标记文件控制每 24 小时最多扫描一次，对比每个 `<uuid>.db`、`-wal`、`.ledger` 的最大 `mtimeMs`，超过 14 天未触碰则删除该会话库（后续恢复对应 OMP 会话时回退到 replay）。
- `session/settings.ts:1371-1376`：注册仅配置文件选项 `providers.antigravity-cli.conversationSweep`（boolean，默认 `true`），通过 `effect` 联动 `configureAgyConversationSweep(enabled)`。
- `v19.7.1` Release Notes 声明：Antigravity CLI 现可在账号轮换或重启后恢复超过约 150 KB 回放上限的已保存会话，并修复 tool call 通知迟到导致的 turn 失败（本机未单独复测该恢复路径）。
