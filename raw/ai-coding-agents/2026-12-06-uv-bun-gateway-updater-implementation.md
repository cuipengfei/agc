# uv-bun 多目标网关更新器：三服务接入与安全替换（2026-12-06）

> Source: 本机 `/home/cpf/.local/bin/uv-bun` 与 `/home/cpf/.local/lib/uv-bun-tests/` 源码与测试直读；GitHub Releases API 返回的两个仓库版本与资产 digest（zexadev/gemini-web2api-go、Mag1cFall/AIStudio2API）；`go version -m` 二进制元数据；用户级 systemd 与 Windows 计划任务实测
> Collected: 2026-12-06
> Published: Unknown

## 1. 背景与范围

本机有三套需要跟随上游更新的程序：

| 目标 | 安装方式 | 目录 | 版本判定 | 验收 |
|---|---|---|---|---|
| gemini-web2api-go | 源码编译 | `/home/cpf/code-inside/gemini-web2api-go/` | 二进制 `go version -m` | `GET http://127.0.0.1:8083/` |
| AIStudio2API | 发布版二进制 | `/home/cpf/code-inside/aistudio2api/` | 同上 | `GET http://127.0.0.1:2048/api/status` |
| AIStudio2API Windows 客户端 | 发布版 ZIP | `C:\Users\<USER>\AppData\Local\AIStudio2API-Pairing\` | 同上 | `manage.ps1 -Action Status` |

更新逻辑并入既有脚本的 `--check` / `--up` 第 5 段，并新增只针对这三套的 `--gemini-check` / `--gemini-up`。

## 2. 版本判定与资产选择

- 上游版本来自 GitHub `releases/latest`，只接受非 draft、非 prerelease。
- 查询失败时报告失败，不把「查不到」写成「已最新」。
- 二进制版本优先用 `go version -m` 读 Go module 版本；`Gemini-web2api-go` 源码构建会产生伪版本，因此补一条判定：用 `repos/<repo>/commits/<tag>` 取该 tag 的 commit，与 `vcs.revision` 比对，相同即视为已最新。
- 资产按固定命名匹配，校验 GitHub release API 返回的 `digest`（sha256）；下载后本地再算一遍 SHA-256。
- Windows 资产为 `aistudio2api-v<ver>-windows-amd64.zip`，唯一可执行成员为 `aistudio2api-v<ver>-windows-amd64/aistudio2api.exe`；解包只提取该成员，用 Python 标准库 `zipfile`。

## 3. 替换与恢复

Linux 两个服务：

1. 下载并校验完成后，才停止服务；原本未运行的服务不启动。
2. 在安装目录建 `.uv-bun-recovery-*`（权限 0700），先完整复制旧二进制与状态目录：gemini 为 `.env`、`config.json`、`data/`；AIStudio2API 为 `.env`、`auth/`、`runtime/`。
3. 同目录暂存候选文件，`rename` 原子替换，保留原文件权限位。
4. 启动后验收：`systemctl --user is-active`、进程 `/proc/<pid>/exe` 与磁盘路径一致、端口只监听 `127.0.0.1`、HTTP 返回的版本等于目标版本且状态为 `RUNNING`。
5. 验收失败回滚：先把现场状态目录改名移入 `.uv-bun-recovery-*/failed-state/`，再把备份挪回原位，最后恢复旧二进制并重启。整个过程不再对现场目录做 `rmSync`。
6. 成功后写 `.verified` 标记，并清理**其他**带标记的旧恢复目录；失败或未标记的恢复材料保留。

Windows 客户端：

- 通过 `manage.ps1` 的 `Status` / `Stop` / `Start` 三个动作控制，不直接调用 `systemctl`。
- 备份只覆盖 `runtime/`（含 `remote-renewals.json`），不复制可执行文件以外的散落文件。
- 不使用 `chmod`，避免 DrvFs 覆盖 Windows ACL。

## 4. 测试与实测

测试文件：`~/.local/lib/uv-bun-tests/gemini.test.ts`（11 例）与 `windows.test.ts`（12 例），合计 23 例，最终全部通过。覆盖：无更新跳过、伪版本与 tag commit 判定、release 资产选择、metadata 与网络失败、checksum 不匹配不停止服务、active 升级的 Stop/Start、启动失败后的完整数据恢复、恢复中断时现场数据保留、连续升级只保留最新快照、Windows 无更新跳过、ZIP 成员提取、Windows 任务启停与失败恢复。

真实执行：

- `uv-bun --gemini-up`：gemini-web2api-go 从 4.33.1 升到 4.34.1 并重启；AIStudio2API 已是 v0.3.17，跳过。
- 再次执行：两者均显示 `already latest`，未重启。
- `uv-bun --gemini-check`：三目标均报告已最新。
- 首次升级时曾因 systemd 在进程完成 exec 前就显示 active，误判 `/proc/<pid>/exe` 不一致；改为在等待窗口内重试后通过。

上游版本锚点：gemini-web2api-go `v4.34.1`（2026-12-04T08:19:11Z，main `579d5d666378bcf4bf2747de8889b91d8995b698`）；AIStudio2API `v0.3.17`（main `5deae85ad37f6073cd475d3f5e5b6c77c6da0181`）。

## 5. Windows 计划任务契约

`manage.ps1` 动作：`Install`、`Status`、`Stop`、`Start`。

- 任务名 `AIStudio2API-Pairing`，登录时触发，交互式非提权，执行时限无限，允许电池启动，失败每分钟重试。
- `run.ps1` 作为监督进程：WSL 服务未启动时用 `wsl.exe -d Ubuntu --user <USER> --exec systemctl --user start aistudio2api.service` 拉起；管理端状态为 `STOPPED` 时 `POST /api/control/start`；检测到 `kind=verify` 且 `state=running` 时暂停续签，避免覆盖正在人工验证的 Cookie；其余情况每 60 秒调用一次 `setup --remote http://127.0.0.1:2048 --renew`，输出写入受限目录下的 `runtime/renewal.log`。
- `Stop` 停止计划任务并终止固定可执行路径下的全部进程；`Status` 只输出 `running`、`installed`、`paired` 三个布尔值。
- 目录 ACL 仅当前用户与 SYSTEM，子项继承；不给子文件单独设置继承切断，否则 PowerShell 自身会失去读权限。

## 6. PATH 重复的来源

`where uv-bun` 输出 14 次同一路径。核对结果：`/home/cpf/.local/bin/uv-bun` 是单一普通文件，重复来自 `PATH` 中同一个目录出现 14 次；`.zshrc`、`.zprofile`、`.profile` 中都有无条件追加 `~/.local/bin` 的语句，重复加载启动文件或继承环境的 shell 会继续累加。

修复方式：在 Zsh 初始化中启用唯一值属性 `typeset -U path`。这只影响交互 shell 的可读性，不会让一次命令执行多次。

## 7. 边界

- 更新器只在手动调用时运行，没有定时器；自动安装与重启会中断请求，需单独授权。
- 网络查询依赖 `gh` 的登录态；离线时如实报失败。
- Windows 分支持续运行的监督脚本未在 Windows 重启场景下实测。
