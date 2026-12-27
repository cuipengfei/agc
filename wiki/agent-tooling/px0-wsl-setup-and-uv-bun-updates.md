# px0 在 WSL2 中的安装、自启部署与 uv-bun 维护

> Sources: `px0-ai/px0` v0.1.21 仓库源码与文档、线上 `install.sh` 对比，2026-12-24；本机 WSL2 systemd 服务与 `uv-bun` 集成实测，2026-12-24；本机 uv-bun mise 迁移与模块拆分，2026-12-27
> Raw: [2026-12-24-px0-wsl-deploy-and-uv-bun-integration](../../raw/agent-tooling/2026-12-24-px0-wsl-deploy-and-uv-bun-integration.md); [mise 迁移与旧进程 PATH](../../raw/agent-tooling/2026-12-27-uv-bun-mise-migration-and-live-path.md); [uv-bun 模块与验证](../../raw/agent-tooling/2026-12-27-uv-bun-summary-split-and-verification.md)
> Updated: 2026-12-27

## Overview

`px0` 是单静态 Go 二进制代码审阅台与轻量浏览器编辑器（`v0.1.21` 实测 `15.3 MiB`）。在开启 `networkingMode = mirrored`、`systemd=true` 与 `Linger=yes` 的 WSL2 环境下，以用户级 `systemd` 服务绑定 `127.0.0.1:7777` 运行 workbench 即可由 Windows 浏览器直连，并通过 `/home/cpf/.local/bin/uv-bun` 统一追踪更新。

## 安装来源与校验差异

线上脚本 `https://px0.ai/install.sh`（312 行）与 GitHub 仓库根目录 `install.sh` 逐字节一致。`px0.ai` 仅托管该脚本本身，二进制文件直接从 GitHub Releases 下载（`https://github.com/px0-ai/px0/releases/download/v<VERSION>/px0-<VERSION>-<OS>-<ARCH>`）。

`install.sh` 未拉取 `checksums.txt` 做 SHA-256 校验；`px0 --update` 或手动从 Releases 下载 `checksums.txt` 校验后再安装会补齐这层验证。本机通过 `sha256sum -c --ignore-missing checksums.txt` 验证 `px0-0.1.21-linux-amd64`（`16,072,888` 字节 / `15.3 MiB`）后安装到 `/home/cpf/.local/bin/px0`。与 `docs/features/remote-workspaces.md` 仍写着的 `~3.5 MB` 不符，实际单文件体积为 `15.3 MiB`。

## WSL2 自启服务与网络边界

本机 Windows `.wslconfig` 已设 `networkingMode = mirrored` 且 `/etc/wsl.conf` 已设 `systemd=true`，Windows 宿主机浏览器可直接访问 WSL2 的 `127.0.0.1:7777`，不需要传 `-host 0.0.0.0`。保持绑定 `127.0.0.1` 同时满足以下两条安全边界：

- workbench 允许访问者列出并打开进程可读的任意目录，绑定 `0.0.0.0` 会向同网或 Tailscale 可达主机暴露读写能力。
- `px0` 的 agent 编辑功能仅在通过 `localhost` 或直连 IP 访问时放行。

参照 `code-serve-web.service` 与 `tern-web.service`，本机已启用 `/home/cpf/.config/systemd/user/px0.service`（挂在 `default.target`）：

- 启动命令：`/home/cpf/.local/bin/px0 -host 127.0.0.1 -port 7777 -no-open -no-update`。
- 加 `-no-open` 避免无交互会话触发 `BROWSER=wslview`；加 `-no-update` 将升级统一交由 `uv-bun` 控制，防止后台自动替换磁盘二进制而常驻进程仍停留在旧版本。
- 实测 `systemctl --user is-enabled px0.service` 为 `enabled`、`is-active` 为 `active`；空载 workbench 进程内存为 `7.6M`，`http://127.0.0.1:7777/` 返回 `HTTP 200`（页面标题 `px0 workbench`）。

## 运行机制与本机配套现状

- **自动更新与遥测边界**：`AutoUpdate` 默认每 `24` 小时查一次 GitHub Releases（状态缓存于 `~/.px0/update_check.json`），源码仅有 `-no-update` 与 `-quiet`，没有 `PX0_NO_UPDATE` 环境变量。匿名遥测发往 `https://us.i.posthog.com`（ID 存 `~/.px0/anonymous_id`），可通过 `-no-telemetry`、`PX0_TELEMETRY=0` 或 `DO_NOT_TRACK=1` 关闭；从源码自行编译且未注入 `main.posthogKey` 时默认不启用。
- **Agent 调用模板**：派发编辑时默认超时 `120` 秒，官方命令模板对 `claude`、`codex`、`agy` 带自动批准参数（如 `acceptEdits`、`--ask-for-approval never`、`--dangerously-skip-permissions`）。只做代码阅读或 PR 审阅时，可加 `-no-agent` 关闭编辑入口。
- **Workbench 与 PR 状态**：每个工作区作为子进程挂在 `/w/<id>/`，连续 `30` 分钟无打开标签页自动停止；刷新浏览器不保留文件 tab，PR 行内评论草稿与配置保存在 `~/.px0/`（`settings.json`、`workbench.json`），PR 临时 `git worktree` 在退出时删除。若以后将 `~/.px0/settings.json` 纳入 `agc` 的 `manifest.json` 同步，因其中可能存有 forge token，必须标 `protected: true`。
- **本机已有配套**：`gh` 已登录（`px0` 审阅 GitHub PR 时可直接复用）；已安装 `claude`、`codex`、`opencode`、`agy` 四个受支持 harness；已安装 `rust-analyzer`、`typescript-language-server`、`pyright`、`pylsp`、`jdtls` 五个 LSP（`gopls`、`ruff`、`clangd` 当前未装，缺失时退回正则大纲与全文搜索）。

## `uv-bun` 集成与未验证边界

`px0` 更新由 `uv-bun` 的第 4 段 `self-update` 处理，代码位于 `/home/cpf/.local/lib/uv-bun/self-update.js`，候选版本来自 `repos/px0-ai/px0/releases/latest`。

- `uv-bun --check` 检测 `px0 --version` 与最新 Release 是否一致。
- `uv-bun --up` 发现新版本时执行 `px0 --update`（带 `checksums.txt` SHA-256 校验与原子替换）、复验版本号，并在 `px0.service` 为 `active` 时执行 `systemctl --user restart px0.service`。
- `/home/cpf/.local/bin/uv-bun-regression.test.js` 新增 5 条回归用例（并通过 `UV_BUN_CODE_INSIDE` 隔离测试沙箱），联合 `tern.test.ts` 运行 `22 pass, 0 fail`（`2.66s`）；实跑 `uv-bun --check` 退出码 `0`。

两项待留意边界与未测项：

1. **手动运行 `px0 <目录>` 的 inode 漂移与重启后核验**：运行中已有 workbench 时，裸 `px0` 会提前复用退出；但手动运行 `px0 <目录>` 且不加 `-no-update` 仍会触发 `AutoUpdate` 替换磁盘二进制，之后 `uv-bun --up` 若仅比对磁盘 `--version` 会跳过服务重启。另外 `uv-bun` 当前只检查 `systemctl --user restart px0.service` 的返回码，尚未像 `goServices` 那样在重启后轮询 `is-active`、`/proc/<pid>/exe` 与 HTTP 200。
2. **尚未实测项**：WSL 整机冷重启后的自启恢复与 Windows 宿主机浏览器页面交互渲染尚未实际点验。

## See Also

- [uv-bun 编排与验证](uv-bun-orchestration-and-verification.md)
- [WSL 浏览器代码审阅与文件查看工具选型（2026-12-24）](wsl-browser-code-review-viewers.md)
- [uv-bun 多目标网关更新器：三服务接入与安全替换](../gateway-maintenance/uv-bun-multi-target-updater.md)
- [WSL 服务排障手法](../wsl-windows/wsl-service-debug-playbook.md)
