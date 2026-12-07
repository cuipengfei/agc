# AIStudio2API Windows 实例与 CDP 导入实测

> Source: 本机实测记录（WSL `aistudio2api.service`、Windows 计划任务 `AIStudio2API-Pairing`、Windows 实例 `C:\Users\<USER>\AppData\Local\AIStudio2API-CDP`）
> Collected: 2026-12-07
> Published: 2026-12-07

## 起点：双进程与进程堆积

本次实测日期：2026-12-07。

- WSL `aistudio2api.service`：`active (running)`，Main PID 4078309，版本 `v0.3.17`，`DISPLAY=:0` 下 `xdpyinfo` 返回 `X.Org version: 24.1.12`。
- Windows 计划任务 `AIStudio2API-Pairing`：`Running`，宿主 `powershell.exe` PID 14156。
- 进程清点：`aistudio2api.exe` 并发实例 256 个，`journalctl` 中每秒多条 `Account renewed by paired computer`。
- 根因：Windows 发布包的 `aistudio2api.exe` 为 GUI 子系统程序，PE 头 `Subsystem = 2`（`WINDOWS_GUI`）；PowerShell 启动 GUI 子系统程序后不等待退出，`run.ps1` 的 `while ($true)` 每 60 秒再启动一个 `setup --remote ... --renew`，进程持续累积。
- 同一时段 2048 管理页显示 `state: "ready"`，而 `auth/<ACCOUNT>/runtime-state.json` 仍保存 `restricted`；续签推送覆盖了页面展示。

## 续签脚本修复与验证

- 单实例：命名互斥量 `Local\AIStudio2API-Pairing`，第二个启动器拿不到锁立即退出。
- 进程筛选：`ExecutablePath` 等于本目录 exe、`CommandLine` 含 `setup` 与 `--renew`、`--remote` 地址等于 `$origin` 三项同时匹配，只管理自己启动的实例。
- 重复实例：保留 `CreationDate` 最早的一个，其余结束。
- 人工验证期间让路：`/api/accounts/tasks` 中存在 `kind` 为 `verify` 或 `relogin` 且 `state` 为 `running` 时，停止续签进程并等待。
- 测试：`tests/run.test.ps1` 覆盖 5 个场景（空、单实例、重复、verify、relogin），全部通过；每轮检查外来实例（其他目录的 exe、其他 `--remote` 地址、`--cdp` 命令）未被终止。
- 双重启动：手动再启动一份 `run.ps1`，5 秒内退出，退出码 0，不产生新进程。
- 跨周期观测：启动计划任务后第 8 秒与第 70 秒各查一次，均为同一个 `aistudio2api.exe` 进程。

## Windows 独立实例

- 目录：`C:\Users\<USER>\AppData\Local\AIStudio2API-CDP`；ACL 关闭继承，仅保留当前用户 SID 与 `S-1-5-18`（SYSTEM）。
- `.env`：`LISTEN_ADDR=127.0.0.1:2052`、`PREVIEW_LISTEN_ADDR=127.0.0.1:2051`、`AISTUDIO_AUTH_STATES=auth`、`AUTO_START=false`、`WAA_BACKEND=spidermonkey`、`NONSTREAM_KEEPALIVE=false`。
- 端口：先用 2049，Chrome 打开 `http://127.0.0.1:2049/` 被判为受限端口，页面无法加载；改为 2052 后正常。
- 首次启动：WAA 脚本下载失败，服务未进入 RUNNING；再次点击 Start service 后成功。
- 启动后 `/v1/models` 返回 78 个模型 id。

## Chrome 调试入口与 CDP 导入

- Chrome 版本 158。
- 打开 `chrome://inspect/#remote-debugging`，勾选 `Allow remote debugging`；页面显示 `Server running at: 127.0.0.1:9222`，无需带 `--remote-debugging-port` 重启。
- 端点文件：`%LOCALAPPDATA%\Google\Chrome\User Data\DevToolsActivePort`，首行为端口，次行为 `/devtools/browser/...` 路径。
- 导入命令：`aistudio2api.exe setup --cdp ws://127.0.0.1:<PORT>/devtools/browser/<ID>`。
- 导入输出：`按出口 <EGRESS_IP>（HK）设置账户语言 zh-HK、时区 Asia/Hong_Kong`；`账户已保存: <ACCOUNT>`。
- PowerShell 细节：`Start-Process -NoNewWindow -PassThru` 后立即读 `ExitCode` 为空，改为 `-Wait` 后可读到真实退出码 0。

## 导入后的账户形态与生成结果

| 观测 | 结果 |
|---|---|
| 账户列表 | 1 个账户，`Pro · Direct · zh-HK · Asia/Hong_Kong` |
| 有效期 | `Expires in ~2h` |
| 模型数 | `Models 52` |
| 页面状态 | `Verification required` |
| API 字段 | `state=restricted`、`verification_required=true`、`device_bound_session=true`、`benefit_tier=Pro` |
| `gemini-4-hydrogen:generateContent` | HTTP 503，`Your account must be verified before it can continue using the Gemini API` |

## 边界

- `WAA_BACKEND` 保持 `spidermonkey`，未切换到 `camoufox` 对照。
- `--cdp` 只导入 Cookie 与会话材料，不带 Chrome OAuth 续签材料，页面显示约 2 小时到期。
- 未跑满一轮 100 分钟远程续签，无法判断续签后是否再次触发验证。
- 设备绑定密钥与请求环境对本次 503 的贡献未分离。
