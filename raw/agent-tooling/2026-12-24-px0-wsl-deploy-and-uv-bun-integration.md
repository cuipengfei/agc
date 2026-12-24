# px0 在 WSL2 中的安装、自启部署与 uv-bun 集成实录

> Source: `px0-ai/px0` v0.1.21 仓库源码与文档直读（`https://github.com/px0-ai/px0`）；线上安装脚本 `https://px0.ai/install.sh` 对比；本机 WSL2（mirrored 网络）systemd 用户服务、`uv-bun` 集成及测试实测
> Collected: 2026-12-24
> Published: Unknown

## 1. 上游 `px0-ai/px0`（v0.1.21）源码与文档核查

### 1.1 安装脚本 `install.sh` 与二进制分发源

- `curl -fsSL https://px0.ai/install.sh` 返回 HTTP 200，共 312 行，`diff -u` 与 `https://github.com/px0-ai/px0/blob/master/install.sh` 逐字节一致。
- `px0.ai` 仅托管 `install.sh` 脚本本身，二进制直接从 GitHub Releases 下载：
  `https://github.com/px0-ai/px0/releases/download/v<VERSION>/px0-<VERSION>-<OS>-<ARCH>`（tag 带 `v` 失败时回退不带 `v` 的同一路径）。
- 脚本步骤：`uname -s`/`uname -m` 识别 OS 与架构（本机为 `linux`/`amd64`） -> 未指定 `VERSION` 时查询 `https://api.github.com/repos/px0-ai/px0/releases/latest` 取 `tag_name`，失败则回退读取 `https://raw.githubusercontent.com/px0-ai/px0/master/VERSION` -> 按 `PX0_INSTALL_DIR`/`INSTALL_DIR` > 已在 `$PATH` 且可写的 `~/.local/bin`、`~/bin`、`/usr/local/bin` > 创建回退目录 > `sudo` 写 `/usr/local/bin` 的顺序选定目标路径 -> 下载并 `chmod 755` -> 仅当目标目录不在当前 `$PATH` 时向 shell profile 追加 `export PATH=...`。
- 校验差异：`install.sh` 不下载也不校验 `checksums.txt` 的 SHA-256 哈希；内建更新器 `px0 --update` 会拉取同次发布的 `checksums.txt` 做 SHA-256 校验，并先试跑新文件 `-version` 后再原子替换。

### 1.2 CLI 标志、浏览器拉起与网络边界（`main.go`、`docs/features/remote-workspaces.md`）

- 默认监听 `-host 127.0.0.1`、`-port 7777`（端口占用时顺序探测后续 100 个端口，再退回系统临时端口）。
- 常用运行标志：`-no-open`、`-no-update`、`-no-telemetry`、`-no-agent`、`-no-lsp`、`-no-git`、`-agent <name>`、`-base-path`、`--update`、`--version`。
- `openBrowser(url)`（`main.go:647-695`）优先执行 `$BROWSER` 环境变量指定的命令（本机环境变量为 `BROWSER=wslview`），只要 `cmd.Start()` 成功即立即 `return`，不会因缺少 `WSL_INTEROP` 跳过或回退到后面的 `powershell.exe` / `cmd.exe` / `xdg-open` 分支。`isWSL()` 检查 `WSL_DISTRO_NAME`、`WSL_INTEROP` 或 `/proc/version` 中的 `microsoft`/`wsl`。
- `docs/features/remote-workspaces.md` 文档宣称单静态二进制体积约 `~3.5 MB`；但 `px0-0.1.21-linux-amd64` 实测下载体积为 `16,072,888` 字节（`15.3 MiB`）。
- 安全限制：agent 编辑功能仅在通过 `localhost` 或直连 IP 访问时允许执行，经外部域名或隧道代理访问默认拒绝；workbench 模式可列出并打开进程可读的任意目录，绑定 `0.0.0.0` 会向同网可达主机开放文件系统浏览与编辑。

### 1.3 自动更新、遥测、Agent 模板、Workbench 与配置目录

- `internal/update/update.go`：`AutoUpdate` 在 HTTP 监听就绪后于后台运行，默认每 `24` 小时检查一次 GitHub Releases，检查状态缓存于 `$XDG_STATE_HOME/px0/update_check.json`（回退 `~/.px0/update_check.json`）。源码仅识别 `-no-update` 标志或 `-quiet`，没有 `PX0_NO_UPDATE` 环境变量。若在已有 workbench 运行时再跑裸 `px0`，会提前复用既有实例退出而不进入 `AutoUpdate`；直接运行 `px0 <目录>` 则仍会触发 `AutoUpdate`。
- `internal/telemetry/telemetry.go`：向 `https://us.i.posthog.com` 发送匿名统计，持久化匿名 ID 存 `~/.px0/anonymous_id`（不收集文件名、代码内容或提交信息）。退订方式：`-no-telemetry`、`DO_NOT_TRACK=1` 或 `PX0_TELEMETRY=0`/`false`/`off`/`no`；`main.go` 仅在编译注入 `main.posthogKey`（官方构建）时启用，本地源码编译默认空 key 不启用遥测。
- `docs/features/agent-editing.md`：默认超时 `120` 秒（范围 `10`–`600` 秒）；官方模板带自动批准参数，例如 `claude --permission-mode acceptEdits --model haiku -p {prompt}`、`codex exec --ask-for-approval never -m gpt-5-codex {prompt}`、`agy --dangerously-skip-permissions --mode accept-edits --model gemini-3.6-flash-low -p {prompt}`、`opencode run -m opencode/big-pickle {prompt}`；启动加 `-no-agent` 可禁用 agent 编辑。
- `docs/features/workbench.md` & `workbench.go`：不带目标跑 `px0` 启动 workbench，各目录或 PR 作为子进程挂载于 `/w/<id>/`；连续 `30` 分钟无打开标签页自动停止子进程释放内存，再次打开自动拉起；代码文件 tab 刷新网页不保存，PR 行内评论草稿持久化在 `~/.px0/`；PR 检出使用临时 `git worktree`，退出 `px0` 时自动删除（未本地克隆时可在 `~/.px0/repos/<owner>/<repo>` 建共享 partial clone）。
- `docs/features/settings-and-configuration.md`：全局配置保存在 `~/.px0/settings.json`（或 `$XDG_CONFIG_HOME/px0/settings.json`），状态在 `~/.px0/workbench.json`（或 `$XDG_STATE_HOME/px0/workbench.json`）；若后续将 `settings.json` 纳入 `agc` `manifest.json`，其中可能保存 forge token，需标 `protected: true`。

---

## 2. 本机 WSL2 环境核查与部署实测（2026-12-24）

### 2.1 环境前提与工具覆盖

- Windows `.wslconfig` 配置含 `networkingMode = mirrored`、`autoproxy = true`；`/etc/wsl.conf` 配置 `systemd=true`、`[user] default=cpf`、`[interop] enabled=true`、`appendWindowsPath=true`；`loginctl show-user cpf -p Linger` 为 `Linger=yes`。
- 本机版本与环境：`go1.27.4`、`bun 1.5.0`、`node v24.22.3`、`gh` 已登录具备 `repo` scope（`px0` 可自动复用 GitHub PR 鉴权）；本地可用 harness 有 `claude`、`codex`、`opencode`、`agy`（`gemini`、`cursor-agent`、`aider`、`goose` 未装）；本地可用 LSP 有 `rust-analyzer`、`typescript-language-server`、`pyright`、`pylsp`、`jdtls`（`gopls`、`ruff`、`clangd` 等未装）。

### 2.2 安装与 systemd 用户服务

- 从 `px0-ai/px0` GitHub Releases 下载 `px0-0.1.21-linux-amd64` 与 `checksums.txt`，`sha256sum -c --ignore-missing checksums.txt` 输出 `px0-0.1.21-linux-amd64: OK`，安装至 `/home/cpf/.local/bin/px0`。
- 文件大小实测：`15.3M`（`16,072,888` 字节）；`/home/cpf/.local/bin/px0 --version` 输出 `px0 0.1.21 (linux/amd64)`。
- 创建并启用 `/home/cpf/.config/systemd/user/px0.service`：

```ini
[Unit]
Description=px0 review workbench on 127.0.0.1:7777
After=network.target
StartLimitIntervalSec=0

[Service]
Type=simple
WorkingDirectory=/home/cpf
ExecStart=/home/cpf/.local/bin/px0 -host 127.0.0.1 -port 7777 -no-open -no-update
Restart=always
RestartSec=3

[Install]
WantedBy=default.target
```

- 启用并启动后验证结果：
  - `systemctl --user is-enabled px0.service`：`enabled`
  - `systemctl --user is-active px0.service`：`active`
  - `systemctl --user status px0.service`：Main PID `1812621`，空载 workbench 内存占用 `7.6M`
  - `ss -tlnp`：`LISTEN 0 4096 127.0.0.1:7777`
  - `curl -fsS -o /tmp/px0_probe.html -w '%{http_code}' http://127.0.0.1:7777/`：`HTTP 200`，页面 `<title>px0 workbench</title>`。

### 2.3 `uv-bun` 接入与回归测试

- 修改 `/home/cpf/.local/bin/uv-bun` 第 3 层 `selfUpdate()`：
  - 工具清单新增 `["px0", "px0-ai/px0"]`，解析 `px0 --version` 输出 `px0 <ver> (<os>/<arch>)` 对照 `repos/px0-ai/px0/releases/latest`。
  - `--up` 阶段在存在新版本时执行 `px0 --update`、复验 `px0 --version` 与目标版本一致，若 `systemctl --user is-active px0.service` 返回 `active`，自动执行 `systemctl --user restart px0.service`。
- 修改 `/home/cpf/.local/bin/uv-bun-regression.test.js`：
  - 沙箱环境变量补充 `UV_BUN_CODE_INSIDE: join(dir, "code-inside")`，避免在启用 mock `systemctl`/`go`/`gh` 时误触宿主机 `/home/cpf/code-inside/` 下的真实 Go 服务检测。
  - 新增 5 条测试用例：活跃服务升级后重启、非活跃服务升级不重启，以及 `px0 --update` 失败、升级后版本号未变化、`px0.service restart` 失败三类异常路径。
- 验证输出：
  - `bun test /home/cpf/.local/bin/uv-bun-regression.test.js /home/cpf/.local/lib/uv-bun-tests/tern.test.ts`：`22 pass, 0 fail`（`2.66s`）。
  - 真实 `uv-bun --check`：退出码 `0`，输出 `px0:  px0 0.1.21 (linux/amd64)` 与 `px0: already latest (0.1.21), skip`。

### 2.4 未解决边界与后续改进点

- 尚未做 Windows 宿主机浏览器实际点开渲染验证，也未重启 WSL 做冷启动复验。
- 手动运行 `px0 <目录>` 且不传 `-no-update` 时，`AutoUpdate` 仍可能将磁盘二进制升级而使 `px0.service` 停在旧 inode；后续若在 `uv-bun` 对照 `/proc/<pid>/exe` inode 不一致即触发重启，可消除该盲区。
- `uv-bun` 当前仅校验 `systemctl --user restart px0.service` 返回码 `0`，未像 `goServices` / `ternVerifyWeb` 那样在重启后短轮询 `is-active` + `/proc/<pid>/exe` + `http://127.0.0.1:7777/` HTTP 200。
