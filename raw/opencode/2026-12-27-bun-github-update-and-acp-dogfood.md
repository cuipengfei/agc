# Bun GitHub 依赖重解析与 opencode-acp-client 真机升级

> Source: 2026-12-27 本机会话第 1–5 轮，用户失败输出、Bun `bun-v1.5.0` 源码、隔离 Bun 实验和授权后的宿主机 `uv-bun --up` 输出
> Collected: 2026-12-27
> Published: Unknown

## 用户报告与源码核对（上下文压缩前）

用户报告 `1629 packages installed [33.11s]`，接着出现 `upgraded` 和 `FAILED opencode-acp-client main commit check (expected 8842c0a, got 26b3dd4)`。安装行仍显示 `opencode-acp-client@github:pi-is314/opencode-acp-client#26b3dd4`。

本机 `bun --revision` 为 `1.5.0+9749a871a`。此前读到的 [Bun `bun-v1.5.0` 源码](https://github.com/oven-sh/bun/tree/bun-v1.5.0/src/install) 中，`dependency.rs` 将 `git+https://github.com/pi-is314/opencode-acp-client.git` 归类为 `Tag::Github`；`lockfile/Package.rs` 的 `Diff::generate_inner` 区分声明未变、显式更新目标与 `repins_tarball`。`PackageManager/updatePackageJSONAndInstall.rs` 仅为 `Update` 设置 `to_update`；`PackageManager/PackageManagerDirectories.rs` 中的 `repins_tarball` 路径只适用于 `Tag::Tarball`。`PackageManager/runTasks.rs` 的 GitHub tarball 请求使用 `Authorization::NoAuthorization`，目标基址受 `GITHUB_API_URL` 控制。

当时的回归替身匹配仓库 URL 就用 `sed` 改写 `bun.lock`，未调用真实 Bun。另据当时对 shell 命令时间和 Bun 缓存写入时间的比对，5 次缓存新提交均紧跟手动 `bun update -g --latest --verbose`；这是历史归因线索，与下述命令对照分开。未摘录 shell 历史原文。

## 隔离命令对照

在独立临时目录将依赖声明恢复为不带 `#SHA` 的仓库 URL，锁文件预置 `26b3dd4`，另装 npm 包 `ms`。下列为该次实验的输出节录；失败实验中的临时端口省略。

```text
=== Test A: bun add --trust --force git+https://... rc=0 (8.93s) ===
  [AFTER A] pkg.json=git+https://github.com/pi-is314/opencode-acp-client.git | lock=opencode-acp-client@github:pi-is314/opencode-acp-client#26b3dd4 | dist=exists(sz=178900)
    + opencode-acp-client@github:pi-is314/opencode-acp-client#26b3dd4
    158 packages installed [8.93s]
=== Test B: bun update --trust opencode-acp-client rc=0 (13.31s) ===
  [AFTER B] pkg.json=git+https://github.com/pi-is314/opencode-acp-client.git | lock=opencode-acp-client@github:pi-is314/opencode-acp-client#682f9a1 | dist=exists(sz=178900)
    + opencode-acp-client@github:pi-is314/opencode-acp-client#682f9a1
    1 package installed [13.31s]
    > HTTP/1.1 GET https://api.github.com/repos/pi-is314/opencode-acp-client/tarball/
    < Location: https://codeload.github.com/pi-is314/opencode-acp-client/legacy.tar.gz/refs/heads/main
=== Test C: bun update --trust opencode-acp-client w/ 403 GITHUB_API_URL rc=1 (0.01s) ===
  [AFTER C] pkg.json=git+https://github.com/pi-is314/opencode-acp-client.git | lock=opencode-acp-client@github:pi-is314/opencode-acp-client#26b3dd4 | dist=exists(sz=178900)
    < 403 Forbidden
```

A 退出 0，重装 158 个包，锁仍是 `26b3dd4`；其 verbose 输出中没有 GitHub HTTP 请求；B 重新解析并运行安装脚本；C 使用本地固定返回 `403` 的端点。对照 D 另用 `bun add --trust git+https://github.com/pi-is314/opencode-acp-client.git#<fullSha>`，实际更新到 `261cc8b`，同时将具体 SHA 写入 `package.json`。独立 `BUN_INSTALL` 下执行 `bun update -g --trust opencode-acp-client`，输出 `rc=0`、锁变为 `682f9a1`、`dist/index.js: True`、`bins: ['oc-acp-client', 'opencode-acp-client']`，声明保持未固定的 URL。

## 实现与运行收据

实现查询 `gh api repos/pi-is314/opencode-acp-client/commits/main`。只有锁内 SHA 落后才启动临时回环服务，经子进程 `GITHUB_API_URL` 将该仓库的 tarball 请求 `302` 到 `https://codeload.github.com/pi-is314/opencode-acp-client/legacy.tar.gz/<fullSha>`；子进程的代理排除列表含 `127.0.0.1`。其它 API 路径仍交原上游。执行 `bun update -g --trust opencode-acp-client` 后回读锁文件并与查询到的 SHA 比对。

独立 `HOME` / `BUN_INSTALL` 验收中，给原 API 基址注入固定 `403`，执行修复后的 `uv-bun --up`。记录为 `E2E Run 1 (upgrade) rc=0 (12.60s) | hostile403 hits=0`；锁从 `26b3dd4` 到 `682f9a1`，`package.json` 不变并生成两个 bin；第二次返回 `already latest (682f9a1), skip`。

2026-12-27，用户随后明确要求在宿主机执行真实 `uv-bun --up`。该次运行共 10 段，退出 `0`。升级前锁为 `261cc8b`，`oc-acp-client service status` 返回 `stopped`、退出 `0`；升级后锁为 `682f9a1`、服务仍 `stopped`、依赖声明仍是未带 SHA 的仓库 URL。第 1 段原输出节录：

```text
  opencode-acp-client (main): upgrade available (261cc8b -> 682f9a1)
  upgrade: bun update -g --trust opencode-acp-client
  upgrading opencode-acp-client from main (682f9a1)...
  bun update v1.5.0 (9749a871a)
  + opencode-acp-client@github:pi-is314/opencode-acp-client#682f9a1
  1 package installed [18.22s]
  opencode-acp-client: now 682f9a1
```

服务重启分支在回归中测试，本次宿主机因服务停止未进入该分支。此收据早于后来的 mise 迁移与汇总模块重构。
