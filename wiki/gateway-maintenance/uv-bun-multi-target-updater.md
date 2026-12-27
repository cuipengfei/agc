# uv-bun 多目标网关更新器：三服务接入与安全替换

> Sources: 本机 `/home/cpf/.local/bin/uv-bun` 与 `~/.local/lib/uv-bun-tests/` 源码与测试直读；GitHub Releases API 的版本与资产 digest（zexadev/gemini-web2api-go、Mag1cFall/AIStudio2API）；`go version -m` 元数据；用户级 systemd 与 Windows 计划任务实测，2026-12-06；2026-12-09 超时修复与 v0.3.18 验收实测；2026-12-19 `/home/cpf/.local/bin/uv-bun` 576–587 行核对与 `gemini-web2api-go` 二进制/源码树版本分叉排查；本机 uv-bun 模块拆分核对，2026-12-27
> Raw: [uv-bun 多目标网关更新器：三服务接入与安全替换](../../raw/ai-coding-agents/2026-12-06-uv-bun-gateway-updater-implementation.md); [AIStudio2API v0.3.18 升级、续签恢复与验证闸门](../../raw/ai-coding-agents/2026-12-09-aistudio2api-upgrade-renewal-and-verification.md); [Gemini Web2API v4.37.0 二进制与源码树版本分叉及 Chrome 扩展三方对照（2026-12-19）](../../raw/ai-coding-agents/2026-12-19-gemini-web2api-v4370-binary-tree-and-extension-audit.md); [uv-bun 模块与验证](../../raw/agent-tooling/2026-12-27-uv-bun-summary-split-and-verification.md)
> Updated: 2026-12-27

## Overview

本机两套 Gemini 反代在 WSL 跑 systemd 服务，另有一套 Windows 续签客户端。三者的升级方式不同，但可以共用一套判定与替换流程：查 GitHub 最新正式版、校验资产摘要、按二进制自身元数据确认版本、原子替换、启动验收、失败回滚。

## 三个目标

| 目标 | 安装方式 | 版本判定 | 验收 |
|---|---|---|---|
| gemini-web2api-go | 初始源码编译，后续由 release 二进制原地替换 | `go version -m`，伪版本时比对 tag commit 与 `vcs.revision` | `GET http://127.0.0.1:8083/` |
| AIStudio2API | 发布版二进制 | 同上 | `GET http://127.0.0.1:2048/api/status` |
| AIStudio2API Windows 客户端 | 发布版 ZIP | 同上 | `manage.ps1 -Action Status` |

命令入口：`--check` / `--up` 会带上这三套；`--gemini-check` / `--gemini-up` 只处理它们。

## 判定与资产选择

- 版本来自 GitHub `releases/latest`，只接受非 draft、非 prerelease。
- 查询失败按失败报告，不写成「已最新」。
- 资产按固定命名匹配，校验 release API 的 `digest` 并在本地重算 SHA-256。
- Windows ZIP 只提取预期成员 `aistudio2api-v<ver>-windows-amd64/aistudio2api.exe`，用 Python 标准库 `zipfile`，不手写 ZIP 解析。

## 替换与恢复

Linux 两个服务：下载校验完成后才停服；先完整备份旧二进制与状态目录（gemini 为 `.env`、`config.json`、`data/`，AIStudio2API 为 `.env`、`auth/`、`runtime/`）；`rename` 原子替换并保留权限位；启动后核对进程可执行文件、监听地址、HTTP 版本与状态；失败时先把现场状态移入 `.uv-bun-recovery-*/failed-state/`，再恢复备份。

Windows 客户端通过 `manage.ps1` 的 `Status` / `Stop` / `Start` 控制，备份只覆盖 `runtime/`，不使用 `chmod`，避免 DrvFs 覆盖 Windows ACL。

成功后写 `.verified` 标记，只清理其他带标记的旧恢复目录；失败材料保留。

## 两个容易踩的点

systemd `Type=simple` 会在进程完成 exec 前就报 active，此时 `/proc/<pid>/exe` 可能还不一致，需要在等待窗口内重试而不是立即判失败。

恢复现场数据不能先 `rmSync` 整个状态目录再复制备份：中途失败会把唯一一份真实数据删掉。改成先把现场改名移走，再把备份挪回原位。

## 2026-12-09 下载与验收修复

2026-12-09 的 `--gemini-up` 暴露三层超时参数相互挤压：发布包共 27,659,415 字节，第一次下载在 120.3 秒收到 17,940,349 字节后被 `curl --max-time 120` 截断；`curl` 自带 `--retry 2` 从 0 字节重下，外层 `spawnSync` 只给 150 秒，第二次重试二十多秒后被终止，退出码 124。`gh api releases/latest` 对 Windows 目标返回 `EOF`，原逻辑没有重试。

修复后的行为：

- `ghApi(endpoint)` 单次运行内缓存成功响应，最多 3 次尝试，单次 35 秒；命中 `rc=124`、`EOF`、`connection reset`、`broken pipe`、`TLS handshake timeout`、`i/o timeout`、`unexpected EOF`、`context deadline exceeded`、`temporarily unavailable`、`502`、`503`、`504` 时按 1 秒、2 秒退避重试。所有 `gh api` 调用点接入。
- `downloadReleaseArchive` 去掉 `curl` 内置重试，改为外层最多 3 次；单次使用 `-C -`、`--connect-timeout 15`、`--speed-limit 10240`、`--speed-time 30`、`--max-time 300`，外层超时 330 秒；退出码 33 或响应含 416 时先删残留再重下；瞬时错误退出码 6、7、18、28、35、52、55、56、92、124 按 1 秒、2 秒退避。
- `goServiceVerify` 允许 `state === "STOPPED" && accounts.ready === 0` 通过；`accounts.ready > 0` 且 `STOPPED` 仍判失败。
- `windowsManage` 补 `input: ""`，避免非交互调用 `powershell.exe` 时等待标准输入。

补例后 `bun test` 为 29 pass / 0 fail，224 次断言。真实执行中 WSL 侧升到 `v0.3.18`，Windows 侧显示 `already latest`。

## 2026-12-19 排查：二进制替换与 Git 源码树分叉

网关更新逻辑现位于 `/home/cpf/.local/lib/uv-bun/go-services.js`。该模块对 `gemini-web2api-go`（`repository: "zexadev/gemini-web2api-go"`、`service: "gemini-web2api.service"`、`binary: "gemini-web2api-go"`、`port: 8083`）直接拉取 GitHub Release 资产 `gemini-web2api-go_{tag}_linux_amd64`（`member: null`）并原子替换二进制，不会同步更新 `/home/cpf/code-inside/gemini-web2api-go` 下的 Git 工作树。

2026-12-19 实测核对显示：运行中的 `/home/cpf/code-inside/gemini-web2api-go/gemini-web2api-go` 为 `v4.37.0`（`vcs.revision=56db53eac3fb45d290db4ece3e99b3c0c4c86b1a`，短 hash `56db53e`，`vcs.time=2026-12-17T08:55:03Z`，`vcs.modified=false`，`go1.26.8`，`mtime=2026-12-17 20:21:36 +0800`，`19910818` 字节）；同目录 Git `HEAD` 仍停留在 `0eafbdb0263ca9afe5ddd5ee03cb143f6b9c7403`（短 hash `0eafbdb`，`2026-12-02 16:02:57 +0800`，`4.33.1` 加 `#118`）。

这带来两项维护前提：排障读源码前须先用 `go version -m` 对齐运行中的 `vcs.revision`，不能直接把本地源码树当成线上代码；若要打本地补丁并用 `go build` 重编，必须先把 Git 工作树同步到当前运行 tag，否则直接编译会把服务从 `v4.37.0` 静默降级回 `4.33.1` 加 `#118`。

## 验证结果

2026-12-06 的 `gemini.test.ts` 11 例与 `windows.test.ts` 12 例，合计 23 例通过。2026-12-09 补下载重试、断点续传、v0.3.18 空闲验收与 Windows 调用用例后为 29 pass / 0 fail，224 次断言。

真实执行中 gemini-web2api-go 从 4.33.1 升到 4.34.1 并重启；AIStudio2API 已是 v0.3.17 跳过；重复执行均显示 `already latest`。

## PATH 重复

`where uv-bun` 输出 14 次同一路径，原因是 `PATH` 里同一个 `~/.local/bin` 出现 14 次，来自 `.zshrc`、`.zprofile`、`.profile` 中无条件追加。在 Zsh 初始化加 `typeset -U path` 即可去重；这不会让一次命令执行多次。

## 边界

更新器只在手动调用时运行，没有定时器；自动安装与重启会中断请求，需单独授权。网络查询依赖 `gh` 登录态。Windows 监督脚本没有在 Windows 重启场景下实测。

## See Also

- [uv-bun 编排与验证](../agent-tooling/uv-bun-orchestration-and-verification.md) — 模块拆分与验证
- [Tern 升级辅助工具与验收边界](../tern/maintenance-toolkit.md) — `uv-bun` 接入 Tern 官方签名校验与 `tern restart --json` 原地热切更新路径
- [Gemini Web2API：WSL2 休眠唤醒后的半开 HTTP/2 连续 502 与上游 Issue #182](gemini-web2api-sleep-wake-stale-http2-502.md) — 在 v4.37.0 上排查半开 HTTP/2 连接超时并发现二进制与源码树版本分叉的现场记录
- [Gemini Web2API：Windows Chrome Cookie 自动同步与恢复](gemini-web2api-chrome-cookie-sync.md) — 8083 服务的 Cookie 同步扩展与 v4.37.0 上游扩展对照
- [AIStudio2API 的账户状态与 Windows 远程续签](../ai-coding-agents/aistudio2api-account-state-and-pairing.md) — Windows 客户端的职责边界
- [Gemini 网页池反代项目对照与工具调用机制](../ai-coding-agents/gemini-web-reverse-proxy-ecosystem.md) — 本机两套反代的选型依据
