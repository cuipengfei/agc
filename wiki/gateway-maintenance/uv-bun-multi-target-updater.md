# uv-bun 多目标网关更新器：三服务接入与安全替换

> Sources: 本机 `/home/cpf/.local/bin/uv-bun` 与 `~/.local/lib/uv-bun-tests/` 源码与测试直读；GitHub Releases API 的版本与资产 digest（zexadev/gemini-web2api-go、Mag1cFall/AIStudio2API）；`go version -m` 元数据；用户级 systemd 与 Windows 计划任务实测，2026-12-06
> Raw: [uv-bun 多目标网关更新器：三服务接入与安全替换](../../raw/ai-coding-agents/2026-12-06-uv-bun-gateway-updater-implementation.md)
> Updated: 2026-12-06

## Overview

本机两套 Gemini 反代在 WSL 跑 systemd 服务，另有一套 Windows 续签客户端。三者的升级方式不同，但可以共用一套判定与替换流程：查 GitHub 最新正式版、校验资产摘要、按二进制自身元数据确认版本、原子替换、启动验收、失败回滚。

## 三个目标

| 目标 | 安装方式 | 版本判定 | 验收 |
|---|---|---|---|
| gemini-web2api-go | 源码编译 | `go version -m`，伪版本时比对 tag commit 与 `vcs.revision` | `GET http://127.0.0.1:8083/` |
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

## 验证结果

`gemini.test.ts` 11 例与 `windows.test.ts` 12 例，合计 23 例通过。真实执行中 gemini-web2api-go 从 4.33.1 升到 4.34.1 并重启；AIStudio2API 已是 v0.3.17 跳过；重复执行均显示 `already latest`。

## PATH 重复

`where uv-bun` 输出 14 次同一路径，原因是 `PATH` 里同一个 `~/.local/bin` 出现 14 次，来自 `.zshrc`、`.zprofile`、`.profile` 中无条件追加。在 Zsh 初始化加 `typeset -U path` 即可去重；这不会让一次命令执行多次。

## 边界

更新器只在手动调用时运行，没有定时器；自动安装与重启会中断请求，需单独授权。网络查询依赖 `gh` 登录态。Windows 监督脚本没有在 Windows 重启场景下实测。

## See Also

- [AIStudio2API 的账户状态与 Windows 远程续签](../ai-coding-agents/aistudio2api-account-state-and-pairing.md) — Windows 客户端的职责边界
- [Gemini 网页池反代项目对照与工具调用机制](../ai-coding-agents/gemini-web-reverse-proxy-ecosystem.md) — 本机两套反代的选型依据
