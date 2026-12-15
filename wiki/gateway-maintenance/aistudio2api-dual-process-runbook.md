# AIStudio2API 双进程运行手册（WSL 服务端 + Windows 续签客户端）

> Sources: 本机部署与实测（`aistudio2api.service`、计划任务 `AIStudio2API-Pairing`、`uv-bun` 三目标）；Mag1cFall/AIStudio2API v0.3.17 源码（internal/app/admin.go、internal/app/auth_retry.go、internal/chromeauth/）与 docs/development.md，2026-12-06；2026-12-07 单实例改造与 CDP 导入实测；2026-12-09 v0.3.18 启动、续签与守护脚本实测；2026-12-13 v0.4.0 续签后表面状态与生成核对不一致的实测；2026-12-14 换机扫码通过、双端健康检查、模型口径核对与 8 模型冒烟实测；2026-12-14 本机 /api/usage 用量核对与 OMP aistudio-local 接入 gemini-4-argon；2026-12-15 gemini-4-argon 下架 404 排查、代理超时缓存残留与 OMP 配置清理
> Raw: [AIStudio2API 双进程部署维护手册](../../raw/ai-coding-agents/2026-12-06-aistudio2api-dual-process-runbook.md); [AIStudio2API Windows 实例与 CDP 导入实测](../../raw/ai-coding-agents/2026-12-07-aistudio2api-windows-cdp-import-and-runner-guard.md); [AIStudio2API v0.3.18 升级、续签恢复与验证闸门](../../raw/ai-coding-agents/2026-12-09-aistudio2api-upgrade-renewal-and-verification.md); [AIStudio2API Camoufox 对照实测与 DBSC/AI Studio 风控策略官方依据](../../raw/ai-coding-agents/2026-12-13-aistudio2api-camoufox-control-and-dbsc-vs-aistudio-strategy.md); [AIStudio2API 换机扫码验证通过、双端健康、模型盘点与多模型冒烟实测（2026-12-14）](../../raw/ai-coding-agents/2026-12-14-aistudio2api-verify-pass-models-and-smoke.md); [AIStudio2API 本机用量统计、Playground 额度面板核查、Gemini 4 四型号权限与 OMP Argon 配置（2026-12-14）](../../raw/ai-coding-agents/2026-12-14-aistudio2api-usage-quota-and-argon-omp-config.md); [AIStudio2API gemini-4-argon 下架 404 排查、目录缓存残留与 OMP 配置清理](../../raw/ai-coding-agents/2026-12-15-aistudio2api-argon-removal-404-and-omp-cleanup.md)
> Updated: 2026-12-15

## 这套部署由两部分组成

服务端在 WSL，只做一件事：对外提供 API 并向 Google 发请求。续签客户端在 Windows，只做一件事：用 Windows Chrome 的 OAuth 材料每 100 分钟换一份新 Cookie 推给服务端。

两者都常驻。服务端停则 API 全断；续签客户端停则约两小时后 Cookie 过期、请求被 Google 拒绝。

| 部分 | 位置 | 入口 |
|---|---|---|
| 服务端 | WSL 用户级 `aistudio2api.service` | `~/.config/systemd/user/aistudio2api.service` |
| 续签客户端 | Windows 计划任务 `AIStudio2API-Pairing` | `%LOCALAPPDATA%\AIStudio2API-Pairing\manage.ps1` |

为什么不能只跑一个：`internal/chromeauth` 的非 Windows 构建读不到 Chrome OAuth 材料，而服务端只有在账户里存有 `AuthExtension` 时才能原地续签。服务端直接跑在 Windows 上时一个进程够用；服务端在 WSL 就必须配 Windows 续签进程。

## 第一步：确认两端都在运行

依次执行，每一步有明确的期望值。

```bash
systemctl --user is-active aistudio2api.service
```
期望输出 `active`。

```bash
curl -s http://127.0.0.1:2048/api/status
```
期望 `state` 为 `RUNNING`。

```bash
curl -s http://127.0.0.1:2048/api/accounts
```
读 `pairing_renewed_at`，应在最近 100 分钟内更新过；同时读 `state` 与 `verification_required`。

这两项只描述续签与本地标志。2026-12-13 实测里，扫码被拒后 Windows 侧出现一次定时续签日志，之后读到 `state` 为 `ready`，而同一账户此前的生成核对结果仍是 `restricted`；要判断能否生成，得看账户是否被生成核对打回，而不是这两个字段。

```powershell
& "$env:LOCALAPPDATA\AIStudio2API-Pairing\manage.ps1" -Action Status
```
期望 `running`、`installed`、`paired` 三个都为 `true`。

四步全部符合才判定这套部署健康。任一步不符，按下表处理。

## 第二步：按现象修复

| 现象 | 原因 | 动作 |
|---|---|---|
| `Verify` 报无法启动验证浏览器 | WSL2 的 `/tmp/.X11-unix` 只读，程序自建 Xvfb 失败 | 单元加 `Environment=DISPLAY=:0`，`systemctl --user daemon-reload` 后 `restart` |
| 远程添加返回 409 `account_exists` | 同邮箱账户已存在且带续签令牌 | 取得删除授权后按「删除账户前的准备」停服备份，再删除旧账户重配 |
| 账户长期 `restricted` | 受限状态持久化，刷新与重启都保留 | 走账户行 `Verify` 扫码，或换符合要求的手机 |
| `paired=false` | 未完成配对，或记录被删 | 运行桌面快捷方式 `connect.ps1` 重新配对 |
| `renewal.log` 出现 401 | `pairing_renewal_invalid`，令牌失效 | 重新配对 |
| `renewal.log` 出现 404 | `account_not_found`，账户已删除 | 重新配对 |
| 更新后服务未就绪 | systemd 在 exec 前就报 active | 等待窗口内重试 `/proc/<pid>/exe`，不要一次性判断 |
| PowerShell 读不到自己的脚本 | 子文件被切断 ACL 继承 | 只保护根目录，子项继承 |

## 第三步：升级

```bash
uv-bun --gemini-check
uv-bun --gemini-up
```

这两个命令覆盖三套程序：WSL 的 `gemini-web2api-go`、WSL 的 `AIStudio2API`、Windows 的 `aistudio2api.exe`。升级会停服务、备份、原子替换、启动验收，失败回滚。细节见 [uv-bun 多目标网关更新器](uv-bun-multi-target-updater.md)。

完成判据：命令输出三个目标均为目标版本或 `already latest`，且第一步的四项检查全部通过。

## 第四步：重新配对

只有账户被删除、令牌失效或换电脑时才需要。

1. 打开 `http://127.0.0.1:2048/?tab=accounts`，点「添加账户」→「远程添加」，来源选「该电脑 Chrome 中的账户」。
2. 运行生成的命令，或双击桌面快捷方式 `AIStudio2API Connect`。
3. 令牌过期就在对话框点「换一个令牌」，旧令牌立即作废。

完成判据：`runtime/remote-renewals.json` 出现该账户，管理页 `pairing_renewed_at` 更新。

### 删除账户前的准备

删除会连带清除该账户的 Cookie、指纹、资源绑定与模型资格记录，属于不可逆操作，须先取得明确授权。

获授权后先停服，再一次性备份 `auth`、`runtime` 与 `.env`：

```bash
systemctl --user stop aistudio2api.service
d=$(mktemp -d /home/cpf/code-inside/aistudio2api/.pairing-migration-XXXXXX) && chmod 700 "$d"
cp -a /home/cpf/code-inside/aistudio2api/{auth,runtime,.env} "$d/"
systemctl --user start aistudio2api.service
```

核对备份目录内有 `auth/`、`runtime/`、`.env` 后再执行删除。

## 续签客户端内部逻辑

`manage.ps1` 负责任务本身：`Install` 登记登录触发、无限执行时限、失败每分钟重试的计划任务；`Stop` 停任务并结束固定可执行路径下的全部进程；`Start` 启动任务；`Status` 只输出三个布尔值。

`run.ps1` 负责运行期：拉起 WSL 服务、轮询 `api/status`、管理端为 `STOPPED` 时 `POST /api/control/start`，其余时间每 60 秒检查一次续签进程。

续签进程按单实例管理：命名互斥量 `Local\AIStudio2API-Pairing` 阻止启动器重入；进程筛选同时匹配本目录 exe 路径、`setup` 与 `--renew` 参数、`--remote` 地址，只管理自己启动的实例；发现重复时保留创建最早的一个；`/api/accounts/tasks` 中存在 `kind` 为 `verify` 或 `relogin` 且 `state` 为 `running` 时停止续签并等待。

这样做的原因是发布包的 `aistudio2api.exe` 为 GUI 子系统程序（PE `Subsystem = 2`），PowerShell 启动后不等待退出。早期脚本按周期无条件启动，曾在 2026-12-07 积累 256 个并发进程。`tests/run.test.ps1` 覆盖空、单实例、重复、verify、relogin 五个场景，并检查其他目录或其他 `--remote` 地址的实例不被终止。

## 凭据边界

- WSL `auth/` 存账户 Cookie 与指纹，`runtime/` 存数据库与队列。
- Windows `runtime/remote-renewals.json`（权限 0600）存 OAuth 材料与续签令牌。
- 两处都不进版本库；备份同样要限权。

## v0.3.18 的启动与验收（2026-12-09）

`v0.3.18` 启动后 32 毫秒内拉起管理监听 `127.0.0.1:2048`，进程没有崩溃。唯一账户为 `restricted` 时，模型目录同步得到 `models: 0`，生成服务报 `No eligible AI Studio accounts` 与 `Please enable an available account first`，停在 `STOPPED`；`v0.3.17` 会带 52 个缓存模型把 `state` 报成 `RUNNING`。`STOPPED` 只指生成服务，管理页与 `/api/accounts` 仍可访问。验收应接受 `STOPPED && accounts.ready === 0`，`accounts.ready > 0` 且 `STOPPED` 仍判失败；`uv-bun` 已按此调整。

`run.ps1` 原逻辑在 `STOPPED` 时无条件 `POST /api/control/start`，`v0.3.18` 在无可用账户时拒绝后脚本抛错，计划任务 `LastTaskResult: 1`、`running: false`。现在只在 `STOPPED` 且 `accounts.ready > 0`（或 accounts 为空）时调用，并补 `WebException` 捕获；`run.test.ps1` 的 7 项场景全部通过，补捕获后 8/8 通过。

2026-12-09 重新配对后的续签结果：`remote-renewals.json` 原先写于 2026-12-06 18:53，`pairing_renewed_at` 停在 2026-12-07T12:41:55Z，`renewal.log` 每 5 分钟报 `HTTP 403 status INVALID_TOKENS`。重新配对后日志为 `2026-12-09 22:12:02 已续签，下次续签 23:51:39`，`pairing_renewed_at` 为 `2026-12-09T14:12:02.525844035Z`，导入 53 个模型。

## 当前未解决

2026-12-06 实测：账户 `restricted`、`verification_required=true`、`device_bound_session=true`；`Refresh now` 返回 200 仍受限；Windows 续签成功当天 `generateContent` 仍返回 503；手机扫码被 Google 以设备原因拒绝。

2026-12-07 另测 Windows 独立实例：用 Chrome 的 `Allow remote debugging` 端点执行 `setup --cdp` 导入，账户仍为 `restricted`，生成仍返回 503。

扫码通过后下一轮推送是否再次触发验证，以及 Windows 重启后计划任务能否自动恢复，均未跑完实机验证。

2026-12-09 重新配对与分流修复后，向 `2048` 发 `gemini-4-hydrogen` 的 1-token 请求，11 秒返回空响应，账户转为 `restricted`，要求访问 `https://aistudio.google.com/verify-account`；设备验证仍未通过。

> **Status: Outdated** (2026-12-14)
> 2026-12-14 在 `v0.4.0`（`WAA_BACKEND=camoufox`）下换用另一部手机扫码后，验证于 `22:06:06` 完成（耗时 `2m4.269s`），随后 WSL `aistudio2api.service`（`active`、`RUNNING`）与 Windows `manage.ps1 -Action Status`（`running`、`installed`、`paired` 均为 `true`）四步检查全过，8 个对话模型（`gemini-4-hydrogen`、`gemini-4-neon`、`gemini-4-argon`、`gemini-3.8-flash`、`gemini-3.6-flash`、`gemini-3.1-pro-preview`、`gemini-3-flash-preview`、`gemma-4-31b-it`）单轮冒烟全部返回 HTTP `200`（`STOP`），测后账户维持 `state=ready`。长期稳定性与后续续签周期是否复发仍待观察。

### 模型目录口径与 OMP 接入（2026-12-14）

- `/api/accounts` 列出 `models: 53`、`callable_models: 49`（含 5 个 `-build` 变体，另有 `antigravity-preview-09-2026`、`gemini-4-carbon`、`gemini-4-carbon-build`、`genie-4` 4 个不可调用）；`/v1beta/models?pageSize=200` 返回 `67` 项（`45` 个基础模型 + `22` 个 `-search` 变体，描述含 `Automatically enables Google Search`），因 `BUILD_CHAT_MODELS=false` 隐藏了 5 个 `-build` 模型。
- 49 个可调用模型中，真正支持 `generateContent` 的通用文本对话模型共 14 个（Gemini 4 3 个、Gemini 3.x 6 个、latest 别名 3 个、Gemma 4 2 个）；9 个实时模型（7 个实时对话 + 2 个实时转写）只支持 `bidiGenerateContent`，`gemini-decision-1` 只支持 `createDecision`。
- `~/.omp/agent/models.yml`（及仓库副本 `omp/agent/models.yml`）的 `aistudio-local` 已配置 `gemini-4-neon`、`gemini-4-hydrogen`、`gemini-4-argon` 3 个模型：其中 `gemini-4-argon` 按上游元数据（`accessModes: [1, 3]`、`paid: true`、`outputTokenLimit: 32768`、`thinkingLevels: ["LOW", "MEDIUM", "HIGH"]`）设置 `maxTokens: 32768` 与 `efforts: [low, medium, high]`（无 `EXTRA_HIGH`），经 `omp models aistudio-local`（显示 `1M` / `33K` / `low,medium,high` / `yes`）及 OMP 实时会话切换验证通过。

> **Status: Outdated** (2026-12-15)
> `gemini-4-argon` 已于 `2026-12-15` 从 AI Studio 下架（`Mag1cFall/AIStudio2API` Issue `#414` 确认）：本机 2026-12-14 `23:20:34` 同参数调用仍返回 HTTP `200`，2026-12-15 `19:50:29`–`19:51:26` 连续 `12` 次调用均返回 `502`（上游 `AI Studio GenerateContent` 返回 HTTP `404`、协议错误码 `5`：`Requested entity was not found.`），同期 `19:51:45`（`completed`）与 `19:58:06`–`19:58:57`（`5` 次 `tool_calls`）调用 `gemini-4-neon` 均返回 HTTP `200`。当日已从 `~/.omp/agent/models.yml` 与 `omp/agent/models.yml` 的 `aistudio-local` 移除 `gemini-4-argon`（`omp models aistudio-local` 验收余 `gemini-4-hydrogen`、`gemini-4-neon` 2 项，`./sync.py status` 确认 `omp-models` 为 `pull: unchanged`）。

- 经 `127.0.0.1:2048` 发出的 Playground 请求不会计入 Google 官方 `/rate-limit?project=...`（该页只统计绑定的 API Key），本地已用次数与 token 需在 Web 控制台 Usage 页或 `GET /api/usage?from=<RFC3339>&to=<RFC3339>` 查看（如 2026-12-14 `12:51:01Z` 至 `14:56:01Z` 记录 `49` 次请求、`5,065,413` 总 tokens，按目录单价折算等值约 `$2.87`，`gemma-4-31b-it` 列入 `unpriced_models`）。
- 完整 8 组 52 个 Web 设置项（含官方默认值、允许枚举与单账号取舍）见 [AIStudio2API v0.4.0 全量设置参考与单账号配置取舍](aistudio2api-settings-reference.md)。

### 启动代理超时与目录缓存残留（2026-12-15）

- 服务启动时若出口代理 `127.0.0.1:7897` 连接超时（`dial tcp 127.0.0.1:7897: i/o timeout`），Camoufox WAA Worker 两次启动均卡在第 `5/7` 步失败并跳过预热，同时后台目录同步回退沿用本地旧缓存（`From cache 1 Synced 0`，`Models 53`）。
- 代理恢复后，首个请求可按需冷启动 WAA Worker（实测 `23.567s` 完成 `7/7` 步），但 `/api/models` 仍会继续展示旧缓存里已下架的模型（如 `gemini-4-argon`），调用时直接收到上游 HTTP `404`。需在面板 Model catalog 手动刷新以更新动态模型列表（按 Issue `#408` 动态列表机制与 `Synced 0` 日志推断，本次未实际点击刷新验证）。

## See Also

- [AIStudio2API v0.4.0 全量设置参考与单账号配置取舍](aistudio2api-settings-reference.md) — 52 项 Web 设置与 .env 键的默认值、枚举与单账号取舍
- [AIStudio2API 的账户状态与 Windows 远程续签](../ai-coding-agents/aistudio2api-account-state-and-pairing.md) — 状态机、续签条件与单/双进程判定
- [uv-bun 多目标网关更新器：三服务接入与安全替换](uv-bun-multi-target-updater.md) — 升级、备份与回滚细节
