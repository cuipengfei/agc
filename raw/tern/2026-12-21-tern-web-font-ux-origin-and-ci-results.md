# Tern Web 1.0.1 字体渲染体验、Origin 隔离、进程树与 CI 验收补充记录

> Source: 本机 Tern `1.0.1 (5803524)` 与 `sip` 实测、GitHub `stencil-hq/tern` 源码核对（commit `5803524438263d8d76024bfbcf373c4b27eaf4f1`）、本机提交与 GitHub Actions `run_watch` 输出，2026-12-21
> Collected: 2026-12-21
> Published: 2026-12-21

## `localhost` 与 `127.0.0.1` 的 Origin 隔离

- 浏览器访问裸地址 `http://localhost:8378/` 时出现报错原文：
  ```text
  Tern could not start: the session daemon closed the connection
  Open the address `tern web serve` printed (it carries ?token=…).
  ```
- 实测 `/wire` WebSocket 升级请求：`Host: localhost:8378` + `Origin: http://localhost:8378` 与 `Host: 127.0.0.1:8378` + `Origin: http://127.0.0.1:8378` 行为一致——不带 token 返回 `401 Unauthorized`（`a token is needed (?token=…)`），带 `/home/cpf/.config/tern/web-token` 的有效 token 返回 `101 Switching Protocols`。
- 本机 `/` 返回的 `index.html` 在地址栏不含 `?token=` 时回退读取当前 origin 的 `localStorage["tern-web-token"]`。浏览器把 `http://localhost:8378` 与 `http://127.0.0.1:8378` 视为两个独立 origin，`localStorage` 互不共享。
- 在本地终端生成一次性登录地址并避免 token 进入日志或回复的命令：
  ```bash
  printf 'http://localhost:8378/?token=%s\n' "$(cat ~/.config/tern/web-token)"
  ```

## `not installed` 提示、`sip` 对照与 Windows 后端更正

- 在 Tern Web `1.0.1` 的 Settings › Appearance › Text › Font 填入 `Maple Mono NF CN` 并刷新后，界面仍提示 `not installed`，且用户反馈文字渲染不如 `sip + herdr + omp` 组合圆润。
- 对照 `v1.0.1`（`5803524438263d8d76024bfbcf373c4b27eaf4f1`）源码：
  - `app/tern/src/view/prefs/appearance.rs` 的 `Face::resolve` 查询 `FontSystem` 命名表（`families`）；`lib/text/src/backend/portable/system.rs` 注明 Web 无文件系统，浏览器启动日志为 `font database loaded count=0`。
  - `app/tern/src/web/fonts.rs` 的 `land()` 调用 `app.ui.fonts.add_fallback_data(&face.id, face.bytes, face.index)`；`lib/text/src/fonts.rs` 的 `add_fallback_data` 只写入 `cascade_faces` 参与缺字 fallback，不写入 `self.families`（只有 `add_indexed_face` 会做 `normalize_family` 并写入 `self.families`）。
  - `app/tern/src/view/prefs/user_fonts.rs` 的本地字体上传入口通过 `#[cfg(target_os = "android")]` 仅限 Android 端。
  - `lib/text/src/raster.rs` 中 `portable` 后端采用 A8 灰度抗锯齿，不走 Windows ClearType 亚像素平滑；`Thicken text`（`appearance.rs`）仅限 macOS。
- **后端核对更正**：`lib/text/src/backend/portable/system.rs` 写明 Windows 走 `fontdb` 扫系统字体目录（只有 Apple 走 CoreText）；此前讨论中顺口提及的 `DirectWrite` 未在 `lib/text/src/backend/` 中核实。
- 本机进程中 `sip` 启动参数包含 `--font-family 'sip-ignore,x', 'Maple Mono NFM', 'Maple Mono NF CN', monospace`，由浏览器原生渲染整屏英文与中文；而 Tern Web `1.0.1` 在预设 `Maple Mono NF CN` 时仅中文等缺字走 WSL 送来的 `MapleMono-NF-CN-Regular.ttf`（`20561696` 字节），ASCII/英文仍由内置 `Ioskeley Mono Term` 绘制，形成方正窄长英文与圆角汉字混排。
- `justfile` 中的 `just tern-web`（调用 `wasm-pack build app/tern-web --profile wasm-player --target web`）可自编 Web 客户端；上游功能建议已提交至 `https://github.com/stencil-hq/tern/issues/278`。

## 自托管进程树与 `herdr` 旁路会话

- 实测进程祖先链显示当前会话运行在 Tern `1.0.1` 内部：`systemd --user (413)` → `tern daemon 1.0.1 (556)` → `zsh -l (711)`（Tab 3: `agc`，block `2138893713409`）→ `omp (1758211)`。
- `procs` 输出中的另一条 `omp (289408)` 挂在 `herdr` 的 `pts/53` 下，与 Tern 会话独立。因此在 Tern 会话内维护 daemon 只能执行 `tern restart`，不能重启 `tern-daemon.service`。

## 退役提交推送与 GitHub Actions 验收

- 两笔提交已推送至 `origin/master`（`5128f5e..00ed108`）：
  - `d68207feb8`：`chore(tern): 退役旧维护工具并独立保留 Wiki 证据与同步测试检查`（`174` 个路径，parent `5128f5e410`）。
  - `00ed108a22`：`docs(wiki): 入库 Tern 1.0.1 开源热切与维护工具退役记录`（`5` 个路径，parent `d68207feb8`）。
- 推送后针对 `00ed108a227c` 触发的 3 条 GitHub Actions workflow 全部 `completed` / `success`：
  - `gitleaks`（run `#50830892207`）：`scan` job `6s`。
  - `Repo checks`（run `#50830892217`）：`checks` job `14s`（替代原 `tern-maintain.yml`，无 Bun、无 WABT）。
  - `Skill behavior checks`（run `#50830892488`）：`behavior` job `16s`。
- 当地全量 `bash tools/wiki-check/check.sh` 曾因并行会话留在工作树的未跟踪未引用 `raw/` 文件退出 `1`，而远端 `Repo checks` 只检查已提交快照，两者相互独立。
