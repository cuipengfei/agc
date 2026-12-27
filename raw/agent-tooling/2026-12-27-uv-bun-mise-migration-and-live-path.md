# uv-bun 的 mise 迁移、旧进程 PATH 与宿主机升级收据

> Source: 2026-12-27 本机会话第 6–9 轮，Topgrade 源码和 mise 文档摘录、本机配置、mise-setup/check-live-path 子代理实测报告、宿主机 `uv-bun --up` 日志
> Collected: 2026-12-27
> Published: Unknown

## 选型证据

本会话核对的 [Topgrade step 源码](https://github.com/topgrade-rs/topgrade/blob/7d07771d9033e17ac5a0fc9d84b2d750f7574158/src/step.rs) 包含 Bun、BunPackages、Uv、Skills、AntigravityCli、Codex、Opencode、Pi、Yazi 与 Mise 等系统/工具步骤。[BunPackages 实现](https://github.com/topgrade-rs/topgrade/blob/7d07771d9033e17ac5a0fc9d84b2d750f7574158/src/steps/os/unix.rs) 执行 `bun -g update`；查阅的 Yazi 步骤执行 `ya pkg upgrade`，更新 Yazi 插件。Topgrade 的 dry-run 显示计划命令，当前 `uv-bun --check` 会查询并汇总部分工具的候选版本。Topgrade 未于本次宿主机安装实跑。

[mise GitHub backend 文档](https://mise.jdx.dev/dev-tools/backends/github.html) 对 `additional_asset_patterns` 的原句：`Downloads more archives from the same release and extracts them into the primary asset's install directory, in the order listed.` 本会话亦核对 [mise 安装](https://mise.jdx.dev/installing-mise.html)、[self-update](https://mise.jdx.dev/cli/self-update.html) 与 [backend 清单](https://mise.jdx.dev/dev-tools/backends/)。官方二进制通过 `https://mise.run` 安装；脚本的 mise 段使用 `mise --version`、`mise ls --global`、`mise outdated --global` 检查，升级顺序为 `mise self-update -y`、`mise upgrade --global`。

脚本源码摘录中的留存例子：Plannotator 调用官方安装器并带 `--no-minimal --non-interactive`；witr 的 GitHub release 安装同时处理 `witr.1`；px0 调 `px0 --update`，服务活跃时执行 `systemctl --user restart px0.service`。`hc update` 留在 `self-update`，现为第 4 段而非第 3 段。

## 本机声明和版本

`/home/cpf/.config/mise/config.toml` 摘录：

```toml
[tools]
"github:sxyazi/yazi" = { version = "latest", asset_pattern = "yazi-x86_64-unknown-linux-gnu.zip" }
rtk = "latest"
"github:Gaurav-Gosain/tuios" = { version = "latest", platforms.linux-x64 = { asset_pattern = "tuios_*_Linux_x86_64.tar.gz", additional_asset_patterns = ["tuios-web_*_Linux_x86_64.tar.gz"] } }
"go:github.com/Gaurav-Gosain/sip/cmd/sip" = "latest"
```

安装子代理 `mise-setup` 的实测报告：mise 为 `2026.12.18 linux-x64`，rtk 由 `aqua:rtk-ai/rtk` 解析。`yazi` / `ya` 为 `26.9.1`，`tuios` / `tuios-web` 为 `0.13.3`，`rtk` 为 `1.4.0`；`sip --version` 输出 `sip version dev`，`go version -m` 记录模块 `v0.10.1`。用户自己的 `mise --version` 输出 `2026.12.18 linux-x64 (2026-12-25)`。用户 `where mise` 显示 shell 函数，函数调用 `/home/cpf/.local/bin/mise`，另有重复的同一绝对路径；输出没有出现第二个不同的二进制路径。

2026-12-27，`sip.service` 中原 `/home/cpf/go/bin/sip` 改为 `/home/cpf/.local/share/mise/shims/sip`，其他启动参数保留。`env -i HOME=/home/cpf /home/cpf/.local/share/mise/shims/sip --version` 退出 `0`；完成 `daemon-reload` 后，服务仍 active、MainPID 仍为 `555`，没有用这份 unit 重启进程。迁移时移除旧工具文件，之后在已有用户目录 `/home/cpf/.local/bin/` 放回 6 个指向对应 mise shims 的符号链接，不复制二进制。

## 旧进程复现

`check-live-path` 子代理的实际环境检查报告摘录：

> Using Herdr PID 1501168’s inherited pre-migration PATH, **none of the six commands resolved**.
>
> Process snapshot: **79/79 readable matching processes lacked the shims directory**: 67 zsh, 7 Herdr, 3 OMP, 2 Tern. No matching `tuios`, `codex` or `opencode` process was observed. One systemd process’s environment was inaccessible; `systemctl --user show-environment` reported a PATH without shims.
>
> Extension/hook search found one direct caller: `extensions/tuios-omp-agent-state.ts:36` spawns `tuios`.

同一子代理的后续报告摘录：

> All eight requested shell `mise doctor` checks: **exit 0**, `No problems found`, **0 warnings**.
>
> Both clean login shells resolved all six commands to `/home/cpf/.local/share/mise/shims/<tool>`.
>
> Herdr’s inherited PATH resolved all six to `/home/cpf/.local/bin/<tool>`; every `--version` exited **0**.

作业摘要：`/home/cpf/.zshenv` 与 `/home/cpf/.profile` 复用 `/home/cpf/.local/bin/env`；`/home/cpf/.zprofile`、`/home/cpf/.profile` 避免重复把已有的 `.local/bin` 提到 shims 前；交互式配置 `/home/cpf/.zshrc`、`/home/cpf/.bashrc` 调 `mise activate`。本次 `systemctl --user show-environment` 返回的 PATH 以 `/home/cpf/.local/share/mise/shims:` 开头。独立 `MISE_DATA_DIR` 的 `mise reshim --force` 重建了相同入口路径，指向这些路径的外部软链接仍可执行。未在 PATH 调整后用真实 `mise upgrade` 复验该兼容行为，也未验证 OMP 扩展真的发出状态事件。

## 迁移阶段真实 `--up`

`/tmp/uv-bun-real-up.log` 原文节录，运行时还没有后续兼容软链接和 shell 路径修正：

```text
== [3/11] mise (self + tools) ==
  current: 2026.12.18 linux-x64 (2026-12-25)
  upgrade: mise self-update -y
  mise All tools are up to date
  upgrade: mise upgrade --global
  mise All tools are up to date
== [4/11] self-update (herdr, hc, umans, agy, plannotator, witr, px0) ==
  Error: update already in progress
  FAILED agy update (rc=1)
```

执行子代理 `uv-bun-refactor` 的完成报告：11 段均执行，mise 段成功，唯一失败为 `agy update`，整次退出 `1`。未处理 agy 锁，也未确认该报错的具体成因。
