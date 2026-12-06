# AIStudio2API 双进程部署维护手册（WSL 服务端 + Windows 续签客户端）（2026-12-06）

> Source: 本机部署与实测（用户级 systemd `aistudio2api.service`、Windows 计划任务 `AIStudio2API-Pairing`、`uv-bun` 三个更新目标）；Mag1cFall/AIStudio2API v0.3.17 源码（internal/app/admin.go、internal/app/auth_retry.go、internal/chromeauth/）与 docs/development.md；本轮会话的失败与恢复记录
> Collected: 2026-12-06
> Published: Unknown

## 1. 拓扑

| 角色 | 位置 | 常驻 | 职责 |
|---|---|---|---|
| 服务端 | WSL，用户级 systemd `aistudio2api.service` | 是 | 监听 127.0.0.1:2048，账户池、调度、WAA、向 Google 发请求 |
| 续签客户端 | Windows，计划任务 `AIStudio2API-Pairing` | 是 | 读取 Windows Chrome 的 OAuth 材料，每 100 分钟推送新会话 |
| 请求方 | 任意本机客户端 | 按需 | OMP 等调用 2048 的 OpenAI / Gemini 兼容接口 |

服务端文件：

- 单元：`~/.config/systemd/user/aistudio2api.service`，`ExecStart` 为 `aistudio2api -open-ui=false`，`WorkingDirectory=/home/cpf/code-inside/aistudio2api`，`Environment=DISPLAY=:0`
- 程序：`/home/cpf/code-inside/aistudio2api/aistudio2api`
- 数据：同目录下 `.env`、`auth/`、`runtime/`
- 设置：管理页 `http://127.0.0.1:2048/?tab=accounts` 与「设置」

Windows 文件（`C:\Users\<USER>\AppData\Local\AIStudio2API-Pairing\`）：

- `aistudio2api.exe`（与 WSL 同版本，独立副本）
- `manage.ps1`：动作 `Install`、`Status`、`Stop`、`Start`
- `run.ps1`：计划任务实际执行的监督脚本
- `connect.ps1`：首次或重新配对
- `runtime/remote-renewals.json`（权限 0600）、`runtime/renewal.log`
- 桌面快捷方式 `AIStudio2API Connect.lnk`

## 2. 为什么必须两个进程

- 续签依赖 Chrome OAuth 材料，`internal/chromeauth` 的非 Windows 构建直接报「Chrome OAuth 导入仅支持 Windows」，WSL 侧不能自己完成续签。
- 服务端自身带 `authRuntimeRefresher`，只要账户里存有 `AuthExtension`（Chrome OAuth 材料）就能原地续签；材料在 Windows Chrome 里时，服务端读不到。
- 因此「服务端在 WSL + 材料在 Windows」这一组合必须双进程；服务端直接跑在 Windows 时单进程即可。

## 3. run.ps1 的监督逻辑

1. 启动时用 `wsl.exe -d Ubuntu --user <USER> --exec /usr/bin/systemctl --user start aistudio2api.service` 拉起 WSL 服务，失败即抛错。
2. 读 `runtime/remote-renewals.json`，无记录则每 30 秒重试等待首次配对。
3. 轮询 `http://127.0.0.1:2048/api/status`：不可达则重新拉起 WSL 服务，等 15 秒再试。
4. 管理端状态为 `STOPPED` 时调用 `POST /api/control/start`。
5. 存在 `kind=verify` 且 `state=running` 的账户任务时暂停续签 30 秒，避免覆盖正在人工验证的 Cookie。
6. 其余情况每 60 秒执行一次 `aistudio2api.exe setup --remote http://127.0.0.1:2048 --renew`，输出写入 `runtime/renewal.log`。

计划任务：登录触发、交互式非提权、执行时限无限、允许电池启动、失败每分钟重试。这些条件都在 `manage.ps1 -Action Install` 里登记。

## 4. 日常检查

```bash
systemctl --user status aistudio2api.service
curl -s http://127.0.0.1:2048/api/status
curl -s http://127.0.0.1:2048/api/accounts
```

Windows 侧：

```powershell
& "$env:LOCALAPPDATA\AIStudio2API-Pairing\manage.ps1" -Action Status
```

`Status` 只输出 `running`、`installed`、`paired` 三个布尔值，不打印凭据。

健康判据：服务端 `active (running)`、`/api/status` 的 `state` 为 `RUNNING`、账户的 `pairing_renewed_at` 每 100 分钟左右更新一次。账户 `state=restricted` 或 `verification_required=true` 表示 Google 要求设备验证，此时模型请求会返回 503。

## 5. 常见故障与处理

| 现象 | 原因 | 处理 |
|---|---|---|
| 管理页点 `Verify` 报无法启动验证浏览器 | WSL2 的 `/tmp/.X11-unix` 是只读挂载，程序回退自建 Xvfb 失败 | 服务加 `Environment=DISPLAY=:0`，`daemon-reload` 后重启 |
| 远程添加返回 409 `account_exists` | 同邮箱账户已存在且带续签令牌 | 取得删除授权后停服备份 `auth`、`runtime`、`.env`，再删除旧账户重配，或改用账户行 `Verify` |
| 账户一直 `restricted` | 受限状态持久化，普通刷新与重启都保留 | 走 `Verify` 扫码，或换一台符合要求的手机；不要手工改 Ready |
| Windows 侧 `paired=false` | 尚未完成配对，或记录被删 | 运行桌面快捷方式 `connect.ps1` 重新配对 |
| 续签日志出现 401 / 404 | 令牌失效或账户已删除 | 重新配对；401 为 `pairing_renewal_invalid`，404 为 `account_not_found` |
| 更新器误判服务未就绪 | systemd 在进程完成 exec 前就报 active | 更新器在等待窗口内重试 `/proc/<pid>/exe`，不要改成一次性判断 |
| PowerShell 读不到自己的脚本 | 对子文件用了 `/inheritance:r` | 只保护根目录，子项继承，`manage.ps1` 的 `Install` 已按此处理 |

## 6. 升级

```bash
uv-bun --gemini-check   # 只查这三套
uv-bun --gemini-up      # 只升这三套
uv-bun --check / --up   # 连同其它工具
```

三个目标：WSL 的 `gemini-web2api-go`、WSL 的 `AIStudio2API`、Windows 的 `aistudio2api.exe`。升级会停服务、备份二进制与状态（Windows 只备份 `runtime/`）、原子替换、启动验收；失败按 `.uv-bun-recovery-*/failed-state/` 回滚。成功的恢复目录带 `.verified` 标记，只保留最新一份。

## 7. 重新配对

1. 2048 账户页「添加账户」→「远程添加」，选「该电脑 Chrome 中的账户」，复制命令或直接运行桌面快捷方式。
2. 令牌可用对话框的「换一个令牌」作废重发。
3. 完成标志：`runtime/remote-renewals.json` 出现该账户，管理页 `pairing_renewed_at` 更新。

删除账户属不可逆操作，须先取得明确授权；获授权后先停服，再一次性备份三项：

```bash
systemctl --user stop aistudio2api.service
d=$(mktemp -d /home/cpf/code-inside/aistudio2api/.pairing-migration-XXXXXX) && chmod 700 "$d"
cp -a /home/cpf/code-inside/aistudio2api/{auth,runtime,.env} "$d/"
systemctl --user start aistudio2api.service
```

核对 `auth/`、`runtime/`、`.env` 都在备份目录后，再执行删除。

## 8. 已知未解决项

- 2026-12-06 实测：账户 `restricted`、`verification_required=true`、`device_bound_session=true`；`Refresh now` 返回 200 仍受限；Windows 续签成功当天 `generateContent` 仍返回 503。手机扫码被 Google 以设备原因拒绝。
- 扫码通过后，下一轮推送是否再次触发验证未跑完一整轮。
- Windows 重启后计划任务自动恢复未实测。
