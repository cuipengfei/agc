# AIStudio2API v0.3.18 升级、续签恢复与验证闸门（2026-12-09）

> Source: agy 会话 315dd7f1-622c-4003-baa8-1052c744db2b 的会话记录与其中的本机实测输出；本机 uv-bun、AIStudio2API 服务、Windows 配对目录；GitHub 上游 Mag1cFall/AIStudio2API 与 router-for-me/CLIProxyAPI 的 Issue 原文，2026-12-09 直读
> Collected: 2026-12-09
> Published: Unknown

## 1. 初始升级失败

本机运行 `uv-bun --gemini-up` 时，Linux 侧 AIStudio2API 从 v0.3.17 升 v0.3.18 的发布包下载失败。终端输出原文：

```text
FAILED aistudio2api release download (rc=124)
curl: (28) Operation timed out after 120335 milliseconds with 17940349 out of 27659415 bytes received
```

发布包 `aistudio2api-v0.3.18-linux-amd64.tar.gz` 总大小 27,659,415 字节。第一次下载在 120.3 秒时收到 17,940,349 字节，连接仍在传输，但撞上 `curl` 的 `--max-time 120` 被截断。Windows 目标同一轮查询 `releases/latest` 返回 `Get "https://api.github.com/repos/Mag1cFall/AIStudio2API/releases/latest": EOF`，报 `FAILED aistudio2api-windows latest release check (rc=1)`。

`uv-bun` 原下载参数：

```js
curl -fsSL --output <archive> --retry 2 --retry-all-errors --retry-delay 1
  --connect-timeout 10 --max-time 120 <release.url>
```

外层 `spawnSync` 的超时为 150_000 毫秒。`curl` 自身最多重试 2 次，每次 120 秒，外层只给 150 秒；第二次重试从 0 字节开始，二十多秒后被外层终止，`uv-bun` 把 `ETIMEDOUT` 映射成退出码 124。

## 2. 修复内容

2026-12-09 对 `/home/cpf/.local/bin/uv-bun` 的修改：

- 新增 `ghApi(endpoint)`：单次运行内缓存成功响应，最多 3 次尝试，单次 35 秒；命中 `rc=124`、`EOF`、`connection reset`、`broken pipe`、`TLS handshake timeout`、`i/o timeout`、`unexpected EOF`、`context deadline exceeded`、`temporarily unavailable`、`502`、`503`、`504` 时按 1 秒、2 秒退避重试。所有 `gh api` 调用点接入，包括 `goServiceRelease`、`goTagCommit`、`yaziRelease` 与通用 CLI 版本检查。
- 新增 `downloadReleaseArchive(url, archive)`：去掉 `curl` 内置 `--retry` 与 `--max-time 120`，改为外层最多 3 次循环；单次使用 `-C -`、`--connect-timeout 15`、`--speed-limit 10240`、`--speed-time 30`、`--max-time 300`，外层超时 330_000 毫秒；退出码 33 或响应含 416 时先删除残留文件再重下；瞬时错误退出码 6、7、18、28、35、52、55、56、92、124 按 1 秒、2 秒退避重试。
- `goServiceVerify` 放宽验收：版本等于目标且管理端只监听回环地址后，允许 `state === "STOPPED" && accounts.ready === 0` 通过；`accounts.ready > 0` 且 `STOPPED` 仍判失败并回滚。
- `windowsManage` 补 `input: ""`，避免非交互调用 `powershell.exe` 时等待标准输入而挂起。

测试位于 `/home/cpf/.local/lib/uv-bun-tests/`：

- 第一轮修复后 `bun test` 为 27 pass / 0 fail。
- 补 v0.3.18 验收与 Windows 调用用例后为 29 pass / 0 fail，224 次断言，耗时 8.79 秒。
- `gemini.test.ts` 新增 `gh` 瞬时 `EOF` 重试、`curl` 退出码 28 后 `-C -` 续传并通过 SHA-256 校验、`STOPPED && accounts.ready === 0` 验收等用例；`windows.test.ts` 新增同仓库 `releases/latest` 单次缓存、退出码 33 删除残留后重下、`input: ""` 等用例。

## 3. v0.3.18 启动行为与升级回滚

第一次升级到 v0.3.18 后，`uv-bun` 的启动验收失败并自动回滚到 v0.3.17。回滚后现场：

- `systemctl --user is-active aistudio2api.service` 返回 `active`。
- `GET http://127.0.0.1:2048/api/status` 返回 `state: "RUNNING"`、`running: true`、`ready: false`、`version: "v0.3.17"`、`accounts: {total: 1, ready: 0}`。
- 账户为 `state: "restricted"`、`verification_required: true`、`pairing_renewed_at: "2026-12-07T12:41:55Z"`。
- 失败现场与旧版备份在 `/home/cpf/code-inside/aistudio2api/.uv-bun-recovery-3Q5jKt`。

`journalctl --user -u aistudio2api.service` 显示 21:42:39 启动的新版本在 32 毫秒内拉起管理监听 `127.0.0.1:2048`，进程没有崩溃。区别在生成服务：唯一账户为 `restricted`，模型目录同步得到 `models: 0`，随后报：

```text
Generation service startup failed: "No eligible AI Studio accounts"
Generation service startup failed: "Please enable an available account first"
```

生成服务停在 `STOPPED`。v0.3.17 在无可用账户时仍带 52 个缓存模型把 `state` 报成 `RUNNING`。`uv-bun` 的 `goServiceVerify` 当时固定要求 `value.state === "RUNNING"`，5 次轮询都拿不到，报 `FAILED aistudio2api post-upgrade check (service did not come back serving 0.3.18)` 并回滚。

放宽验收后再次执行 `uv-bun --gemini-up`，WSL 侧升到 v0.3.18；Windows 侧经缓存复用识别为 `aistudio2api-windows: already latest (0.3.18), skip`。

## 4. Windows 守护脚本

`run.ps1` 原逻辑在管理端状态为 `STOPPED` 时无条件 `POST /api/control/start`。v0.3.18 在无可用账户时拒绝该请求，脚本抛错退出，计划任务被带停，`LastTaskResult: 1`、`running: false`。

修改后只在 `$status.state -eq 'STOPPED'` 且 `$status.accounts` 为空或 `ready -gt 0` 时调用 `/api/control/start`；另补 `WebException` 捕获，避免代理抖动或上游报错把计划任务带退。`tests/run.test.ps1` 增加 `stopped-no-ready` 与 `stopped-with-ready` 两个场景，全部 7 项测试通过；补 `WebException` 后 8/8 通过。

## 5. 续签失效与重新配对

Windows 续签材料来自 `runtime/remote-renewals.json`，该文件写于 2026-12-06 18:53。服务端 `pairing_renewed_at` 停在 2026-12-07T12:41:55Z。`runtime/renewal.log` 从 2026-12-08 晚启动后每 5 分钟报：

```text
Chrome OAuth 续签材料失效
OAuthMultilogin challenge 阶段失败 HTTP 403 status INVALID_TOKENS
```

`internal/chromeauth/auth.go` 与 `protocol.go` 的链路：首次配对时读取 Windows Chrome 本地 `Web Data` 的 `token_service` 表，取 OAuth Refresh Token（v20 加密）与设备绑定密钥 `WrappedBindingKey`，解密后写入 `remote-renewals.json`；之后 `setup --remote ... --renew` 每 100 分钟直接用这份材料调 Google 的 `OAuthMultilogin`，先取 DBSC challenge、用设备密钥签名、再换新 Cookie 推给 WSL。续签过程不连 Chrome CDP，也不重读 Chrome 的 `Web Data`。

`connect.ps1` 执行的是 `aistudio2api.exe setup --remote http://127.0.0.1:2048 --token ...`，不使用 `--cdp`。`--cdp` 是另起在 `AIStudio2API-CDP` 目录的独立实例，只导出一次 Cookie，不做自动续签。

修复顺序：

1. 停 WSL 服务，把 `.env`、`auth/`、`runtime/` 备份到 `/home/cpf/code-inside/aistudio2api/.pairing-migration-dkT52e`（权限 700）。
2. 启动服务，`DELETE /api/accounts/{id}` 返回 204，删除旧账户。
3. `manage.ps1 -Action Stop`，把 Windows 旧配对文件与日志归档到 `.pairing-backup-20261209`。
4. 在 Windows 本地临时目录重新执行 `connect.ps1`，从 Windows Chrome 提取最新 OAuth 材料并上传。
5. 验收。

重新配对结果：

- 初始导入 53 个模型。
- `renewal.log`：`2026-12-09 22:12:02 已续签，下次续签 23:51:39`；`renewal.err.log` 为 0 字节。
- `GET http://127.0.0.1:2048/api/accounts` 返回 `state: "ready"`、`pairing_renewed_at: "2026-12-09T14:12:02.525844035Z"`（北京时间 22:12:02）。
- `manage.ps1 -Action Status` 返回 `{"running":true,"installed":true,"paired":true}`，单实例续签进程 PID 12140 运行。

失效原因：本地日志只能看到旧刷新令牌被 Google 拒绝，无法区分是 Chrome 侧重新登录、退出、令牌轮换，还是 Google 风控吊销。两项都列为推断。

## 6. 代理地区拒绝与验证闸门

重新配对后，`POST /api/control/start` 通过认证与 WAA 阶段，在 `GetLoggingContext` 收到：

```text
HTTP 403、协议错误码 7: Region not supported
```

生成服务仍为 `STOPPED`，`accounts: {total: 1, ready: 1}`。修改 Clash 分流后（见 `raw/proxy-ops/2026-12-09-ai-studio-domain-routing-and-agy-group.md`），`agy` 组自动切换节点，服务端拉到 `RUNNING`，53 个模型，Pro 档位。

随后执行 1-token 最小生成请求：

- `POST http://127.0.0.1:2048/v1/chat/completions`
- 模型 `gemini-4-hydrogen`
- 耗时 11 秒
- 返回空响应（`message: None`）
- `/api/accounts` 立即转为 `state: "restricted"`、`verification_required: true`
- 报错原文：`Google 要求先验证该账户才能继续使用 Gemini API，在官网完成账户验证，官网跳转 https://aistudio.google.com/verify-account`
- `/api/status` 为 `state: "RUNNING"`、`ready: false`、`accounts: {total: 1, ready: 0}`

这次实测发生时，代理分流与 Windows 续签都已恢复，账户刚从 Windows Chrome 重新导入并完成续签。生成请求仍触发验证。

## 7. Camoufox 与 SpiderMonkey

v0.3.18 的 `WAA_BACKEND` 有两个值：

- `spidermonkey`：Go 进程内执行 WAA，直接发 HTTP/RPC，没有浏览器进程。
- `camoufox`：常驻无头 Firefox 159，由页面内 `XMLHttpRequest` 发 `GenerateContent`。

当前 `/api/status` 返回 `camoufox: {ready: false, preparing: false}`。按上游发布说明，首次使用会下载约 88.7 MB 的 Camoufox。

上游证据：

- `Mag1cFall/AIStudio2API` 的 `#181`（`wait for QR-code verification before closing Camoufox login`）说明 Camoufox 登录并跑 Playground 时同样会弹扫码验证，因此专门加了等待流程。
- `#371`（2026-12-04）对比 Chrome 158 CDP 活体抓包与反编译的 BotGuard 解释器，列出 `spidermonkey` 沙箱与真实浏览器的差异；v0.3.18 源码直读确认部分差异仍在：
  - `internal/waa/dom.js` 的 `Performance.getEntriesByType` 只对 `navigation` 返回数据，对 `resource` 和 `paint` 返回空数组，而 Clearcut 1957 遥测带非零资源计数。
  - `internal/aistudio/navigation_timing.go` 把 `secureConnectionStart` 固定等于 `connectEnd`（0 毫秒 TLS 握手），`responseEnd` 固定等于 `responseStart`（0 毫秒响应体下载）；真实浏览器通常为 20–60 毫秒。
  - 沙箱内 `getContext('webgl')` 与 `getContext('webgl2')` 返回 `null`；Clearcut 1957 缺 CLS，LCP 固定等于 FCP；重跑按钮坐标计算指向 Edit 按钮。

本机从未用 `camoufox` 做过生成实测，无法给出对照结果。按上游证据，切换后端仍是一个全新的、未验证的 Firefox 实例，不继承 Windows Chrome 的已验证状态；切换前还要下载 Camoufox，之后常驻 Firefox 进程（冷启动约 15 秒，内存开销高于 SpiderMonkey 的约 119 MiB）。

## 8. 替代品复核

2026-12-09 检索并直读以下 Issue：

- `router-for-me/CLIProxyAPI` `#7079`（2026-10-28）：AI Studio Build App 通道调流式生成返回 `400 PROXY_GENERATION_DISABLED: streamGenerateContent is not supported`，浏览器提示旧版 Gemini API 配置已停用；2026-11-03 维护者称 Google 已停用该特性，Issue 仍为 open/pending。
- `#2884`：该通道要求 Chrome 一直开着 AI Studio Build App 标签页维持 `ws://127.0.0.1:8317` WebSocket，长时使用会挂起；标签页休眠、刷新或广告拦截器都会断流。
- `#7095`（2026-10-29）：只修复 SSE 分片重组，未处理 `PROXY_GENERATION_DISABLED`。
- `iBUHub/AIStudioToAPI`：最后推送 2026-10-28，`#292` 报 400 错误，`#142` 报切号 180 秒超时。
- `BinaryBeastMaster/chat-relay` 与 `WAcry/AIStudio2API`：前者接管已打开的 AI Studio 标签页，后者另开独立 Chrome；两者都不支持 `tool_calls`，前者也不支持流式。

结论：在这条“AI Studio 网页池反代 + 原生 `tool_calls` + 流式”的赛道上，没有项目在可靠性与协议完整度上超过 `Mag1cFall/AIStudio2API`；Build App 中继通道已被 Google 停用。更稳的通道是 `agy` 或付费 Gemini API key。

## 9. 证据边界

- 旧刷新令牌为何失效，本地日志无法区分具体触发项；重新登录、令牌轮换、风控吊销都列为可能。
- 本机未实测 `camoufox` 后端；Camoufox 同样触发验证的判断来自上游 `#181` 与源码阅读。
- 替代品复核是 2026-12-09 的检索与 Issue 直读，不是 GitHub 全量普查。
- `Region not supported` 与 `verify-account` 是两道不同闸门；本次只证明了修好分流与续签后仍会触发 `verify-account`。
