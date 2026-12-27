# Go 与 sip 安装升级

> Sources: Go 官方文档与本机实测，2026-11-15；Gaurav-Gosain/sip v0.10.0，2026-11-15；本机 sip v0.10.1 运行核验与上游 v0.10.0...v0.10.1 diff，2026-12-27；本机 mise 迁移与 systemd 入口核验，2026-12-27
> Raw: [Go 1.27.4 升级与 sip 安装](../../raw/terminal-multiplexers/2026-11-15-go-1.27.4-upgrade-and-sip-install.md); [sip WSL systemd 自启与 uv-bun 集成](../../raw/terminal-multiplexers/2026-11-15-sip-wsl-systemd-autostart-and-uv-bun-update.md); [sip 本机 v0.10.1 版本核验与 v0.10.0 到 v0.10.1 变更摘录](../../raw/terminal-multiplexers/2026-12-27-sip-v0.10.1-version-check-and-diff.md); [mise 迁移与旧进程 PATH](../../raw/agent-tooling/2026-12-27-uv-bun-mise-migration-and-live-path.md)
> Updated: 2026-12-27

## Overview

Go 在 WSL 里不归 `apt`/`dpkg` 管，官方推荐用 tarball 手动升级，后续用 `GOTOOLCHAIN` 环境变量保持更新。sip 通过 `go install` 安装到 `~/go/bin`，并已接入 `uv-bun` 的版本检查与自动升级。

## Go 升级路径

`dpkg -S /usr/local/go/bin/go` 确认 Go 不归 apt 管。升级步骤：

1. 从 `https://go.dev/dl/go1.27.4.linux-amd64.tar.gz` 下载官方 tarball
2. 用官方 `.sha256` 文件校验（`sha256sum -c` 通过）
3. `sudo rm -rf /usr/local/go` 删除旧版（不残留垃圾）
4. `sudo tar -C /usr/local -xzf go1.27.4.linux-amd64.tar.gz` 解压新版

`go version` 确认 `go1.27.4 linux/amd64`。

## GOTOOLCHAIN 后续更新

`go env -w GOTOOLCHAIN=go1.27.4+auto` 写入持久配置后，Go 在构建要求更高版本的项目时会自动下载并使用对应工具链。恢复由 `/usr/local/go` 决定默认版本用 `go env -u GOTOOLCHAIN`。

## sip 安装

下面是迁移前的直接安装记录；本机现行更新入口见「uv-bun 集成」。

```bash
go install github.com/Gaurav-Gosain/sip/cmd/sip@latest
```

安装到 `/home/cpf/go/bin/sip`。`go version -m` 确认 module 为 `github.com/Gaurav-Gosain/sip v0.10.0`，编译器为 `go1.27.4`。

> **Status: Outdated** (2026-12-27)：本机 `/home/cpf/go/bin/sip` 与运行中的 `sip.service` 均已升级至 `v0.10.1`（commit `bccb9e7c5177f6f917be4fcadd42903f7a47b81d`，mtime `2026-12-17 20:19:08 +0800`），详见下文 `v0.10.1` 核验小节。这里记录迁移前的实测，后来的安装入口已改用 mise。

## uv-bun 集成

本机通过 mise 的 Go 后端声明 sip，uv-bun 从 mise 段检查版本并运行 `mise upgrade --global`。`sip --version` 仍显示 `dev`，用 `go version -m` 检查二进制模块版本。用户级 `sip.service` 的 `ExecStart` 已切到 `/home/cpf/.local/share/mise/shims/sip` 并 `daemon-reload`，迁移时未重启当前进程。

### 迁移前的脚本行为

`uv-bun --check` 读取 sip 的 Go 构建元数据（设 `GOTOOLCHAIN=local` 防止自动下载工具链），查询 Go 官方模块代理 `@latest`，输出本地版本与是否有更新。全程不运行 sip。

`uv-bun --up` 版本不同时执行 `go install github.com/Gaurav-Gosain/sip/cmd/sip@latest`，完成后核验 PATH 中实际 sip 版本是否与代理返回的最新版本一致；不一致时报 `FAILED sip active version check`。

找不到 sip 报 `sip: not found`，找不到 Go 报 `sip: Go not found`，安装失败报 `FAILED sip` 并附原因。隔离环境 9 项行为测试全部通过。

## v0.10.1 版本核验与变更（2026-12-27）

### 本机核验与两个常见查询陷阱

- **运行中二进制身份核对**：2026-12-27 实测 `sip.service`（`/home/cpf/.config/systemd/user/sip.service`，自 `2026-12-21 10:19:07 CST` 启动，PID `555`，监听 `-H localhost -p 7682`）的 `/proc/555/exe` 与 `/home/cpf/go/bin/sip` 同属 inode `1463504`（`25674143` 字节）。`go version -m /proc/555/exe` 记录 `mod github.com/Gaurav-Gosain/sip v0.10.1 h1:YL6POy6uz56HgN8Alf9zIaQE9inyCCBo2GCmmIHMqpg=`，与本机 Go 模块缓存 `v0.10.1.ziphash`、`v0.10.1.info`（`Hash: bccb9e7c5177f6f917be4fcadd42903f7a47b81d`）及上游 `v0.10.1` tag 完全一致。
- **`sip --version` 显示 `dev`**：因经 `go install` 编译未注入 `-ldflags`，直接执行 `sip --version` 会输出 `sip version dev / Commit: none / Built: unknown`，核查版本必须以 `go version -m` 为准。
- **上游仅打 tag 未建 Release**：`gh release view v0.10.1 -R Gaurav-Gosain/sip` 返回 `release not found`（正式 Release 列表最新停在 `v0.10.0`），查最新版本需同时看 git tags（`repos/Gaurav-Gosain/sip/tags`）。截至 2026-12-27，`v0.10.1` 仍为最新 tag，`main` 分支其后另有未打 tag 提交（最新为 `2026-12-19T16:14:42Z` 的 `a4214726da92e468fd8bee9524dc3dfbb3f5cc37`）。

### v0.10.0 到 v0.10.1 的 3 项改动

两者相差 3 个 commit（无 `go.mod` 依赖更新，也未升级内置 `webterm` 引擎）：

1. **移动端轻点软键盘策略（`569e05a`，`2026-11-25`）**：触屏轻点默认改为仅在程序未开启鼠标上报（`mouseTrackingMode === 'none'`）时唤起软键盘；程序开启鼠标上报时，对触控合成的非信任 `mousedown` 临时屏蔽 `textarea.focus()`，防止点击 TUI 界面反复弹键盘。实体鼠标与底栏 `abc` 键不受影响；Go 嵌入配置 `Config.MobileMouse.TapKeyboard` 支持 `auto`（默认）、`always`、`never`，CLI 未加对应 flag。
2. **单网络地址绑定补齐防 DNS rebinding 的 Host 校验（`e32b1f2`，`2026-12-16`）**：`bindNetwork`（绑定单个非回环网络地址）在无 TLS 且无 Basic 密码时改为与 `0.0.0.0`/`::` 相同策略——启用 `Host` 校验，任意 IP 访问放行，域名须命中允许列表；开启 TLS 或设密码时维持跳过。本机 `sip.service` 绑定 `localhost`（loopback 原已常开 `Host` 校验），无行为变化。
3. **托管自签 CA 增加 Name Constraints 与路径长度限制（`bccb9e7`，`2026-12-16`）**：`CreateManagedCert` 生成的 CA 新增 `MaxPathLen: 0`（禁止签发子 CA）与关键扩展 `PermittedDNSDomains` / `PermittedIPRanges`（限定为自身域名与 `/32` 或 `/128` 单主机 IP，空列表分别填 `invalid` 与 `0.0.0.0/32` 避免退化为无限制）。仅对新建托管 CA 生效，旧版已签发并安装在手机上的证书需重建重装。

### 核查边界

本次仅核对了运行中 `sip.service` 与 `/usr/local/bin`、`/home/cpf/.local/bin`、`/home/cpf/go/bin` 下的同名文件及非测试文件 diff，未在真实手机或局域网非回环绑定下实测上述 3 项改动。

## See Also

- [sip v0.10.0 使用参考](sip-v0.10.0-usage-reference.md)
- [ttyd 与 sip 并存部署](ttyd-and-sip-side-by-side.md)
- [uv-bun：工具更新、旧会话兼容与实装验收](../agent-tooling/uv-bun-orchestration-and-verification.md)
