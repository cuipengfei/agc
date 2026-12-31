# Go 工具链迁入 mise 托管与 sip 运行态核验

> Source: 2026-12-31 任务提供的 Go 官方版本查询、本机迁移和 sip 运行态实测记录；https://go.dev/dl/?mode=json；https://go.dev/doc/devel/release；https://go.dev/doc/go1compat；本轮只读核对 /home/cpf/.config/mise/config.toml、/home/cpf/.zshrc 指定 Go PATH 段、/home/cpf/.bashrc 指定 Go PATH 段与 /home/cpf/.config/environment.d/zz-terminal-path.conf
> Collected: 2026-12-31
> Published: 2026-12-31

## 来源与核对边界

以下版本、命令输出、清理和运行态结果来自任务提供的既有一手记录。本轮入库只读核对指定配置，不重复安装、删除旧 Go 目录、运行全量更新或重启服务；不转录 shell 其他配置、凭据或敏感网络标识。运行中的 sip 未换版与安装已换版是两个不同结论；记录没有提供重启后的具体 PID 或构建元数据，不补写这些结果。

本次更正依据用户对原会话证据顺序及全量运行结果的补充：干净 shell 实测在先，用户随后贴出旧目录删除与查询结果，之后才贴出全量更新输出；不将这些分立观察合并成删除后的 shell 复测。

## Go 版本选型与本机编译对象

- 2026-12-31，[Go 官方下载 JSON](https://go.dev/dl/?mode=json) 与[发布历史](https://go.dev/doc/devel/release)显示最新稳定版为 `1.27.5`，发布于 `2026-12-08`，含安全修复。
- Ubuntu `resolute` 源的 `apt-cache policy golang-go` 候选版仅为 `2:1.26~1`。无需给 uv-bun 自写 Go 下载器，直接复用已有 mise 安装与更新路径。

| 对象 | 本机 Go 依赖与已知版本 |
|---|---|
| sip | 在已核对的更新步骤中，仅 sip 在有新版本时经本机 Go 重编；已安装到 `v0.10.4`，其 `go.mod` 要求 `go 1.26.0`；此次全量运行 Go 与 sip 均已最新，未触发这条重编路径 |
| ast-metrics | `v0.45.0`，安装位置 `/home/cpf/go/bin/ast-metrics`，依赖本机 Go 编译 |
| cursor2api-go | `Makefile` 优先找 `go1.24.0`，缺失时退回 PATH 的 `go`，亦依赖本机 Go |
| gemini-web2api | 日常下载上游二进制，仅调用本机 `go version -m` 读版本 |
| aistudio2api | 日常下载上游二进制，仅调用本机 `go version -m` 读版本 |

兼容判断主要依据 [Go 1 兼容承诺](https://go.dev/doc/go1compat)。`go.mod` 的版本感知约束相应语言版本及部分兼容行为，不会把整个工具链冻结在旧版本默认。对已核对对象，日常追新风险较低，但仍可能遇到边缘不兼容；更换编译器不影响已编译二进制。遇跨 Go 1.x 功能版本的边缘不兼容，可通过 mise 或 `GOTOOLCHAIN` 临时回退。

## mise 接管配置与环境实测

`/home/cpf/.config/mise/config.toml` 增加 `[settings.go]` 的 `set_gobin = false`，并在 `[tools]` 声明 `go = "latest"`。Go 本体与 sip 均由 mise 全局托管，随 `uv-bun --up` 自动更新；`go.set_gobin = false` 保留手动 `go install` 到 `~/go/bin`，不把安装目的地改进 mise 工具目录。

- 已安装 Go `1.27.5`，可执行文件为 `/home/cpf/.local/share/mise/installs/go/1.27.5/bin/go`。
- `mise exec -- go env GOROOT GOPATH GOBIN GOTOOLCHAIN` 的实测值如下。

| 环境项 | 实测值 |
|---|---|
| `GOROOT` | `/home/cpf/.local/share/mise/installs/go/1.27.5` |
| `GOPATH` | `/home/cpf/go` |
| `GOBIN` | `/home/cpf/go/bin` |
| `GOTOOLCHAIN` | `auto` |

- `go env -changed GOBIN` 输出为空；该实测表示 mise 未导出覆盖 `GOBIN`，手动 `go install` 继续进入 `/home/cpf/go/bin`。
- `mise doctor` 报告 `No problems found`。
- `GOTOOLCHAIN=auto` 保留按项目需要临时切换工具链，不再承担日常全局升级。早先用 `/usr/local/go` 的手工 tarball 升级路径及持久指定 `GOTOOLCHAIN` 的更新方案已由 mise 托管替代。

## 旧硬编码路径审计与清理

- 除 `/home/cpf/.zshrc` 与 `/home/cpf/.bashrc` 外，systemd 用户静态环境 `/home/cpf/.config/environment.d/zz-terminal-path.conf` 也包含旧路径：有两处 `/usr/local/go/bin` 与两处 `/home/cpf/go/bin`。这份静态环境中的重复项是 PATH 重复叠加的根因。
- 其余 systemd service、cron，以及 `/usr/local/bin`、`/usr/bin`、`~/.local/bin` 未发现指向 `/usr/local/go` 的 symlink。
- `.zshrc` 与 `.bashrc` 已移除旧 Go 路径，改成先检查再追加 `$HOME/go/bin` 的幂等 `case` 写法。当前只读核对的 Go PATH 段为下列结构；重复加载不会再次追加同一目录。

```sh
case ":$PATH:" in
  *":$HOME/go/bin:"*) ;;
  *) export PATH="$PATH:$HOME/go/bin" ;;
esac
```

- `zz-terminal-path.conf` 已删除两处 `/usr/local/go/bin`，去重后只保留一处 `/home/cpf/go/bin`。本轮只保存 Go 相关变化，不转录完整 PATH。
- 配置与 PATH 清理后、删除旧目录之前，干净新 Zsh/Bash 已解析到 mise 的 `1.27.5`，PATH 无旧目录。这是删除前的干净 shell 实测，不是删除后的复测。
- 用户随后贴出 `sudo rm -rf -- /usr/local/go` 无输出，以及后续 `ls | grep` 无匹配的结果；这是旧目录删除操作与目录查询的观察，未附删除后的干净 shell 复测。
- 用户之后才贴出全量 `uv-bun --up`：Go 与 sip 均已最新，未触发 sip 本机重编；`go-services.js` 正常读出网关二进制版本。这证明该次全量运行的版本读取路径可用，不是 sip 经新工具链重编成功的证据。
- 旧终端若缓存了已删除路径并报 `No such file`，运行 `hash -r` 或重开 shell 解决；不要误判为 mise 未安装 Go。

## sip 运行态二进制身份

- sip 已安装升级到 `v0.10.4`，但 `procs` 显示的 `latest/bin/sip` 只是启动时命令行，不能证明运行中进程已用新二进制。
- 当时 `sip.service` 的 MainPID 为 `383`。读取 `/proc/383/exe` 的 `go version -m`，模块版本仍为旧 `v0.10.1`。升级磁盘文件、shim 或 `latest` 路径不会自动替换已运行进程。
- 应执行 `systemctl --user restart sip.service`，再取新的 MainPID，读取新的 `/proc/<MainPID>/exe` 的 `go version -m`，以模块版本达到 `v0.10.4` 为切换验收。记录未提供重启后具体输出，不能仅凭启动路径声称运行态验收通过。

## Go CLI 的 --version 机制

- sip 使用 `charmbracelet/fang` `v0.4.4`。fang 在 `version == ""` 且有模块摘要时，本来会用 `debug.ReadBuildInfo()` 兜底读取版本。
- sip 硬传 `version = "dev"`，使空版本条件不成立，挡住该兜底；因此 `sip --version` 显示 `dev` 不能用于判断已安装或运行中模块版本。
- 自维护 Go CLI 应优先读 `runtime/debug.ReadBuildInfo()`；本地临时带版本编译可用 `-ldflags="-X main.version=v0.10.4"`。本机 sip 的版本核对仍使用 `go version -m`，并区分 PATH 中的安装文件与 `/proc/<MainPID>/exe` 的运行文件。
