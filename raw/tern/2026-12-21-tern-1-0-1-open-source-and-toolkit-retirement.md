# Tern 1.0.1 开源、原版热切升级与维护工具退役

> Source: `https://github.com/stencil-hq/tern`（MIT License，tag `v1.0.1` commit `5803524438263d8d76024bfbcf373c4b27eaf4f1`）、`https://github.com/stencil-hq/tern/issues/278`、本机原版升级与 Windows Chrome 实测输出、AGC 仓库 Git 历史与退役操作，2026-12-21
> Collected: 2026-12-21
> Published: 2026-12-21

## Tern 开源与源码核对

- 仓库 `https://github.com/stencil-hq/tern` 于 2026-12-20 公开开源，采用 MIT License（Copyright 2026 Stencil Labs, Inc.），发布 `v1.0.0` 并取消 waitlist，同日推进到 `v1.0.1`（commit `5803524438263d8d76024bfbcf373c4b27eaf4f1`）。
- 仓库保留 2026-09-28 起共 4,572 个 commit，包含 `lib/`（84 个底层 crate）、`app/`（15 个应用 crate，含 `app/tern` 与 `app/tern-web`）、`sdk/`、`docs/`、`bench/`、`tools/`。
- Web 端动态字体机制已在 `v1.0.1` 源码核实：
  - `app/tern/src/web/fonts.rs` 的 `land()` 调用 `app.ui.fonts.add_fallback_data(&face.id, face.bytes, face.index)`。
  - `lib/text/src/fonts.rs` 的 `add_fallback_data` 按设计只将字体加入 `cascade_faces` 参与缺字 fallback，不写入 `self.families` 名称表；只有 `add_indexed_face` 写入 `self.families`。
  - `app/tern/src/view/prefs/appearance.rs` 的 `Face::resolve` 查询命名表，且 Web 端启动日志为 `font database loaded count=0`。
  - `app/tern/src/view/prefs/user_fonts.rs` 的本地字体上传入口通过 `#[cfg(target_os = "android")]` 仅限 Android 端。
  - `lib/text/src/raster.rs` 中 `portable` 后端采用 A8 灰度抗锯齿，不走 Windows ClearType 亚像素平滑；`Thicken text` 仅限 macOS。
- 已提交上游功能建议 issue：`https://github.com/stencil-hq/tern/issues/278`（标题 `feat(web): load and register configured host font families by name in the web client`）。

## 本机原版 1.0.1 热切升级与 Web 实测

- 安装包 `Tern-1.0.1-linux-x86_64.tar.gz` 大小 `133609392` 字节，SHA-256 `a9f4557a71b31d804125197492a7bf7c884b9b7b59ec417e95fae371815fdb71`，使用官方公钥验证 `tern-build-manifest.txt.sig` 输出 `Verified OK`。
- 解包 `tern/tern` 大小 `385592144` 字节，SHA-256 `83551f21dbd65aa7046a92f37c36c64f84b4815c085fcf182625cf918a698acc`，版本 `tern 1.0.1 (5803524)`；同目录原子替换 `/home/cpf/.local/bin/tern`（inode 从 `763196` 变为 `56524`）后执行 `tern restart --json` 与 `systemctl --user restart tern-web.service`。
- Daemon PID `556` 原地接管，Web PID 从 `559` 变为 `1041018`；`/proc/556/exe` 与 `/proc/1041018/exe` 均指向 inode `56524`、`tern 1.0.1 (5803524)`。既有三个 pane ID `347892350977`、`2138893713413`、`2138893713409` 全部保留。
- 备份与证据保存在 `/home/cpf/.local/share/tern-maintain/1.0.1-raw/`（含 `backup/tern-0.9.42-5d808c64`）。token 文件 SHA-256 与两份 systemd unit 均未改变。
- Windows `HeadlessChrome/158.0.0.0`（独立临时 profile）取得 `nvidia ampere` WebGPU adapter，零 `pageerror`，冷启动挂载耗时 `10268` ms（含拉取 `119.9 MB` WASM；WASM 就绪后到 `interactive` 为 `623.2` ms），视口由 `1280×720` 调至 `1360×760` 后 GPU `queue.submit` 从 `3` 增至 `14`。
- 浏览器侧实测观测到 `/fonts` 请求与 `tern-fonts` Cache API：未设置 `font_family` 时请求 `/fonts?chars=539f,751f,59cb` 并拉回 `NotoSansCJK-Regular.ttc`（`19484784` 字节）；预设 `localStorage['settings.json'] = {"font_family":"Maple Mono NF CN"}` 时附带 `families="Maple Mono NF CN"` 并拉回 `MapleMono-NF-CN-Regular.ttf`（`20561696` 字节）。ASCII 仍由内置 `Ioskeley Mono Term` 绘制，仅中文等缺字回落到宿主字体。
- `localhost:8378` 与 `127.0.0.1:8378` 均在带有效 token 时返回 `101 Switching Protocols`、无 token 时返回 `401 Unauthorized`；浏览器将两者视为独立 origin，不共享 `localStorage["tern-web-token"]`。

## 维护工具退役与公共检查抽离

- 2026-12-21 从当前工作树整目录移除：
  - `tools/tern-maintain/`（152 个已跟踪文件，11,155 行）。
  - `.agents/skills/tern-font-only-deploy/`（16 个已跟踪文件，1,199 行）。
  - `.github/workflows/tern-maintain.yml`（由 `.github/workflows/repo-checks.yml` 替代）。
- 退役前固定 Git commit 可查阅全部历史源码、`evidence/`、`patches/` 与 `profiles/`：
  - 退役前工作树基线 commit：`5128f5e4105e4d87f39015283e63af887383bb3d`（短哈希 `5128f5e`）。
  - 最后一个改动 `tools/tern-maintain/` 或 `.agents/skills/tern-font-only-deploy/` 的提交：`9a9a538e8585bd38d5d96b06e6d2fa91008f0914`（短哈希 `9a9a538`）。
  - 查阅方式示例：`git show 5128f5e4105e4d87f39015283e63af887383bb3d:tools/tern-maintain/evidence/0.9.2.json`、`git show 5128f5e4105e4d87f39015283e63af887383bb3d:tools/tern-maintain/evidence/0.9.5.json`、`git show 5128f5e4105e4d87f39015283e63af887383bb3d:tools/tern-maintain/patches/0.9.5/manifest.txt`、`git show 5128f5e4105e4d87f39015283e63af887383bb3d:tools/tern-maintain/profiles/0.9.5.json`。
- 被 `.gitignore` 忽略且 Git 无法还原的本地目录 `tools/tern-maintain/artifacts/`（约 `103M`）在删除前已移至 `/home/cpf/.local/share/tern-maintain/archived-artifacts-2026-12-21` 留底；仓库外 `/home/cpf/.local/share/tern-maintain/` 其余目录保持不动。
- 仓库外 `/home/cpf/.omp/agent/managed-skills/tern-web-serve-credential-guard/` 继续保留：原版 `1.0.1` 的 `tern web serve` 仍需防止启动 stdout 泄露 live token URL。
- 原先耦合在 `tern-maintain.yml` 与 `tools/tern-maintain/ci/check.sh` 里的两项全仓公共检查已抽离保留：
  - 新增 `tools/wiki-check/check.sh`（支持无参全量扫描与 `--staged` 暂存快照检查，零 Bun、零 WABT 依赖）。
  - 新增 `.github/workflows/repo-checks.yml`，仅用 `python3` 与 `uv` 执行 `bash tools/wiki-check/check.sh` 和根目录全量 `tests/` unittest，触发 `paths` 补入 `src/agc_sync/**` 与 `sync.py`。
  - `.pre-commit-config.yaml` 保留 `gitleaks`，将原 `tern-ci-checks` 替换为调用 `bash tools/wiki-check/check.sh --staged` 的 `wiki-evidence-check`。

## 原版热切标准命令（替代 `inspect-runtime`）

```bash
# 替换 /home/cpf/.local/bin/tern 后原地热切 daemon 并仅重启 Web 服务
TERN_DAEMON_SOCKET=/run/user/1000/tern/daemon.sock /home/cpf/.local/bin/tern restart --json
systemctl --user restart tern-web.service
# 核对运行进程二进制身份与 pane 列表
/home/cpf/.local/bin/tern --version
sha256sum /home/cpf/.local/bin/tern /proc/<daemon_pid>/exe /proc/<web_pid>/exe
TERN_DAEMON_SOCKET=/run/user/1000/tern/daemon.sock /home/cpf/.local/bin/tern ls --json
```
