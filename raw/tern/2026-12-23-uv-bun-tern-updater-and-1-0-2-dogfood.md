# uv-bun 接入 Tern 自动热切更新器与 1.0.2 真实 Dogfood 验收

> Source: 本机 `/home/cpf/.local/bin/uv-bun` 与 `/home/cpf/.local/lib/uv-bun-tests/tern.test.ts` 实现及测试输出；Stencil 官方稳定通道 `https://build.stencil.so/api/products/tern/latest/linux-x86_64?channel=stable` 与签名清单；本机 `uv-bun --tern-check` / `--tern-up`（`1.0.1` -> `1.0.2`）实测与独立验收输出
> Collected: 2026-12-23
> Published: 2026-12-23

## 1. 上游稳定版通道与验签格式

- 官方稳定通道查询地址：`https://build.stencil.so/api/products/tern/latest/linux-x86_64?channel=stable`
- 2026-12-23 检出稳定版：`1.0.2`（二进制 `--version` 输出 `tern 1.0.2 (2d7f515)`），压缩包约 134 MB。
- 配套签名清单地址：`https://build.stencil.so/web/tern/<version>/tern-build-manifest.txt` 与对应 `.sig`，由 Stencil 官方 RSA 公钥通过 `openssl dgst -sha256 -verify` 验签，并与 API 返回的 `version`、`sha256`、`size` 交叉校验。

## 2. `/home/cpf/.local/bin/uv-bun` 实现要点

- CLI 入口：新增 `--tern-check`（只读检查）与 `--tern-up`（签名校验 + 原地热切升级，无交互确认），并接入全量 `--check` 与 `--up` 流程（紧随 `yazi()` 之后调用 `tern()`）；`--tern-up` 复用 `/tmp/uv-bun.lock` 单实例 `flock` 锁。
- 平台与前提检查：`ternInstall` 限定 `linux/x64`；缺少 `tern` 时打印 `tern not found, skip` 并以 0 退出。
- 网络与校验 helper：
  - `ternCurl(url, outputPath)` 统一 `-fsSL --retry 2 --retry-delay 1 --max-time 30` 参数；大压缩包下载复用 `downloadReleaseArchive`（内置 `-C -` 断点续传与 300s 单次超时重试）。
  - `ternVerifyManifest` 下载并验签 `tern-build-manifest.txt` + `.sig`，随后 `ternDownloadAndVerify` 交叉核对 API 与签名清单的 `version`、`sha256`、`size`，下载完成后再校验字节数、`sha256sum`、解包出的 `tern/tern --version` 与 `ldd`，全部通过后才触碰已安装文件。
- 服务快照、原地热切与失败回滚：
  - `ternUnitInfo` 与 `ternServiceSnapshot` 读取 `systemctl --user show` 的 `MainPID` 与 `ExecStart`，动态解析 `--socket` 与 `--listen` 地址，不读取也不输出 `--token` 文件内容。
  - `ternExtractBlockIds` 解析 `tern ls --json` 的全部 block ID，同时兼容 `sessions[].tabs[].blocks[]`、`detached` 以及 `1.0.2+` 新增的 `sessions[].parked`。
  - `ternAtomicReplace` 在目标二进制同目录写 `.tern.uv-bun-<pid>-<ts>` 临时文件并原子替换，保留权限位。
  - `ternVerifyDaemon` 调用 `TERN_DAEMON_SOCKET=<socket> tern restart --json` 原地替换 daemon（绝不调用 `systemctl --user restart tern-daemon.service`，避免按 cgroup 终止运行中的 pane 与 agent），验收 `/proc/<pid>/exe` 路径与 `dev`/`ino` 匹配且升级前全部 block ID 存活。
  - `ternVerifyWeb` 重启 `tern-web.service` 并验收 `/proc/<pid>/exe` 匹配及监听地址 HTTP `200`。
  - `ternHotSwitchAndVerify` 汇总核验；任一步骤失败则调用 `ternRollback` 原子还原旧二进制与服务；全部通过后在 `/home/cpf/.local/share/tern-maintain/uv-bun-recovery-*`（权限 `0700`）写入 `.verified` 标记并仅保留最新一份已验证恢复备份。

## 3. 隔离行为测试与基线观察

- 新建隔离测试文件：`/home/cpf/.local/lib/uv-bun-tests/tern.test.ts`，共 11 项行为测试：
  1. `tern` 不在 `PATH` 时跳过；
  2. 已为最新版本时只读跳过；
  3. 存在更新时 `--tern-check` 仅报告不修改；
  4. 临时生成真实 RSA 密钥对完成验签、下载、热切与二次复跑幂等；
  5. 篡改清单签名拒装；
  6. 压缩包损坏拒装；
  7. 重启后丢 pane 触发自动回滚；
  8. Web 健康检查失败触发自动回滚；
  9. systemd 服务未激活时仅原子替换二进制并验收版本；
  10. 下载前即拒绝 API 与签名清单 SHA-256 不一致；
  11. 拒绝签名清单版本号与目标版本不一致。
- 最终重构后运行 `bun test /home/cpf/.local/lib/uv-bun-tests/tern.test.ts /home/cpf/.local/bin/uv-bun-regression.test.js`：`17 pass, 0 fail`（耗时 `2.18s`）。
- 测试工程观察（基线对比）：既有 `/home/cpf/.local/bin/uv-bun-yazi.test.ts` 存在 5 例无关既有失败，原因是其假 `curl` 第 21 行按固定位置匹配 `$1 = "-fsSL"` 与 `$2 = "--output"`，未适配 2026-12-09 引入的 `-C -` 断点续传参数；`tern.test.ts` 的假 `curl` 改为按参数名遍历解析 `--output`/`-o`/`-w` 与 URL，不受参数顺序变化影响。

## 4. 真实 Dogfood 升级与独立验收（`1.0.1` -> `1.0.2`）

- 升级前只读检查：`uv-bun --tern-check` 检出 `1.0.1 -> 1.0.2`。
- 升级前宿主机快照：
  - `/home/cpf/.local/bin/tern`：`dev=2096`、`inode=56524`、`size=385592144`、SHA-256 `83551f21dbd65aa7046a92f37c36c64f84b4815c085fcf182625cf918a698acc`（`1.0.1`）。
  - `tern-daemon.service`：`active`、`MainPID=556`。
  - `tern-web.service`：`active`、`MainPID=1041018`。
  - `tern ls --json` 既有 block ID：`[347892350977, 2138893713413, 2138893713409]`。
  - `/home/cpf/.config/tern/web-token` SHA-256：`2ee0f517cbadffb5776192cd9032ea3c5680f73d09115837e44577a95797e855`（全程未读取或打印明文）。
- 实跑 `uv-bun --tern-up`：总耗时 `342.46s`，期间 134 MB 安装包下载触及单次 300s 超时并靠 `-C -` 自动断点续传完成。
- 升级后独立验收输出（2026-12-23 22:58）：
  - `/home/cpf/.local/bin/tern`：`dev=2096`、`inode=1542821`、`size=386677328`、SHA-256 `febad35fa059494c2d153ce8f0eac9b148bed759da761fae5b0665084b0a6413`、`tern --version` 输出 `tern 1.0.2 (2d7f515)`，`/home/cpf/.local/bin/` 无 `.tern*` 临时文件残留。
  - `tern-daemon.service`：`ActiveState=active`、`MainPID=556`（原地存活未重启），`/proc/556/exe` 指向 `/home/cpf/.local/bin/tern`（`dev=2096`、`inode=1542821`、`size=386677328`、SHA-256 `febad35fa059494c2d153ce8f0eac9b148bed759da761fae5b0665084b0a6413`、`--version` 输出 `tern 1.0.2 (2d7f515)`）。
  - `tern-web.service`：`ActiveState=active`、`MainPID=3202117`，`/proc/3202117/exe` 指向同 inode `1542821` 与同 SHA-256，`--version` 输出 `tern 1.0.2 (2d7f515)`。
  - 凭据未变动：`/home/cpf/.config/tern/web-token` SHA-256 仍为 `2ee0f517cbadffb5776192cd9032ea3c5680f73d09115837e44577a95797e855`。
  - 窗格与 JSON 结构：`TERN_DAEMON_SOCKET=/run/user/1000/tern/daemon.sock /home/cpf/.local/bin/tern ls --json` 顶层键为 `['sessions', 'detached']`，session 键为 `['id', 'name', 'shown', 'tabs', 'parked']`（`parked: 0`），block ID 为 `[347892350977, 2138893713413, 2138893713409]`（`all before blocks retained: True`）。
  - Web 资源与鉴权：`http://127.0.0.1:8378/` 返回 `5428` 字节，内嵌 WASM 指向 `https://build.stencil.so/web/tern/1.0.2/stencil_tern_web_bg.wasm`；WebSocket `/wire` 无 token 返回 `HTTP/1.1 401 Unauthorized`，有效 token 返回 `HTTP/1.1 101 Switching Protocols`。
  - 恢复备份：`/home/cpf/.local/share/tern-maintain/uv-bun-recovery-*` 权限 `drwx------`（`0700`），内含 `.verified` 标记与 `385592144` 字节的旧版 `tern`。
  - 幂等性：复跑 `uv-bun --tern-check` 与 `uv-bun --tern-up` 均输出 `tern: already latest (1.0.2), skip` 并以 0 退出。
- 未检查项边界：未在最终重构后重跑耗时较长的 `gemini.test.ts`/`windows.test.ts` 与既有失败的 `uv-bun-yazi.test.ts`，也未在 Windows Chrome 中做 `1.0.2` 视觉截图；`settings.json` 与 `~/.local/share/tern/` 不存在仅表明未发现原生本地设置文件，未解析浏览器 `localStorage` 与二进制 `daemon.state`。
