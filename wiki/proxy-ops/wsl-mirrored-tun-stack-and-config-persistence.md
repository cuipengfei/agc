# WSL mirrored 模式下的 TUN 栈与 Clash Verge Rev 配置持久化

> Sources: 本机 Clash Verge Rev（verge-mihomo）配置与 WSL 内实测, 2026-12-06；Clash Verge Rev controller SAFE_PATHS 与 payload 热重载持久化实测，2026-12-26
> Raw: [WSL mirrored 模式下的 TUN 栈与配置持久化实测](../../raw/proxy-ops/2026-12-06-wsl-mirrored-tun-stack-and-config-persistence.md); [Gemini /agent 地区拦截分流与 clients6 后缀改写](../../raw/proxy-ops/2026-12-26-gemini-agent-egress-split-and-clients6-suffix.md)
> Updated: 2026-12-26

## Overview

Windows 宿主开启 Clash Verge Rev 的 TUN，WSL 使用 `networkingMode = mirrored` 时，Windows 的 Mihomo 网卡会镜像成 WSL 里的 `eth0`（198.18.0.1/30），默认路由经它出去，WSL 内进程不设代理环境变量也走代理。此环境下 copilot-api 继续使用 TUN。TUN 栈改为 `mixed` 必须在软件界面设置里改：写在订阅 Merge 文件里的 `tun.stack` 会被软件自己保存的 `config.yaml` 覆盖。

## WSL 如何走到 TUN

- `.wslconfig` 为 `networkingMode = mirrored`、`autoproxy = true`。
- WSL 内 `eth0` 为 198.18.0.1/30，默认路由 `via 198.18.0.2 dev eth0`；解析 `api.business.githubcopilot.com` 得到 fake-ip 198.18.0.214。
- 5 个 `bun src/main.ts start` 进程的环境里没有 `HTTP_PROXY`/`HTTPS_PROXY`/`ALL_PROXY`，`ss -tn` 仍看到它们到 198.18.0.214:443 的连接，说明流量由 TUN 接管。

## TUN 与代理环境变量

两者的转发开销都是毫秒级。握手耗时在 1.005312 到 2.315244 秒之间、`api.github.com` 总耗时在 1.258821 到 5.162788 秒之间的波动来自节点链路；`gvisor` 换 `mixed` 前后量级一致（改后五次总耗时 1.704392 到 3.259489 秒）。

选 TUN 的理由：WSL 内所有工具（git、curl、各 agent）共用同一路径，不需逐个设置；DNS 也被接管。环境变量方案的优势是绕开 gvisor 和 fake-ip，域名直接交给 Clash 做规则匹配，不受 TUN 开关影响，代价是每个客户端必须自己遵守变量。

## TUN 栈三种选项

以下为 Mihomo 文档的描述，本次没有做三种栈的对比实测：

- `system`：用操作系统网络栈，路径最短，开销最低；个别环境下 UDP 表现异常。
- `gvisor`：Mihomo 内置用户态栈，兼容性最好，每个包在用户态重新组装，CPU 占用更高。
- `mixed`：TCP 走 system，UDP 走 gvisor。

copilot-api 的上游流量是 HTTPS over TCP，换 `mixed` 后这类连接走 system 路径。

## 配置持久化：改哪里才不会被冲掉

- 订阅脚本新增的代理组、`tolerance` 在订阅刷新后保留（运行时配置里仍有 `海外备用`、`Copilot故障转移`，`tolerance: 120`）。
- 订阅 Merge 文件里的 `tun.stack: mixed` 在点击订阅刷新后，运行时仍为 `gvisor`。
- 在界面「虚拟网卡模式」设置里改堆栈后，`config.yaml` 与运行时配置的 `stack` 都是 `mixed`。软件运行时把该设置保存在内存，手动改磁盘上的 `config.yaml` 可能在下次保存时被写回旧值（机制推断，未做对照实验）。
- 2026-12-26 实测：向 controller 的 `PUT /configs?force=true` 传 Roaming 目录下配置文件 `path` 时，mihomo 返回 `HTTP 400`，`SAFE_PATHS` 仅放行 `C:\ProgramData\clash-verge-service\users\<USER_HASH>\runtime`。在 WSL 下对该目录执行 `os.path.exists` 会返回 `False`，原因是 Windows `SYSTEM` ACL 返回 `Permission denied`。
- 绕过路径校验的即时热重载做法为 `PUT /configs?force=true` 发送 `{"path": "", "payload": "<clash-verge.yaml 全文>"}`（返回 `HTTP 204`）。该请求仅更新 mihomo 内存运行态，不写回 Service 的 `runtime` 磁盘缓存；同步持久化需同时写入规则增强文件（如 `rSaJ1SEfKznp.yaml`）并在 Clash Verge GUI 对 `红魔馆网络` 触发一次重新应用。

## 稳定性配置与选中项

- `香港自动` 的 `tolerance` 从 0 改为 120，减少节点抖动切换；新增 `海外备用`（日本、新加坡 url-test）与 `Copilot故障转移`（fallback，先 `香港自动`，再 `海外备用`）。
- fallback 组要被主选择组选中才起作用：`红魔馆网络` 仍选 `香港自动` 时，香港节点全部失效不会自动切到备用。
- 备用节点来自订阅节点清单，没有逐节点测速。

## 证据边界

- 已核对：配置文件内容、WSL 路由与连接、环境变量缺席、改动前后的 curl 数字。
- 推断：延迟主要来自节点链路（改栈前后量级未变，样本只有几次）；Mihomo 栈性能差异来自官方文档描述。
- copilot-api 的 5 个进程启动参数含 GitHub 令牌（`-g ghu_...`），可被 `ps` 读到；入库只记该事实，不记值。
- 2026-12-26 的 `SAFE_PATHS` 报错、WSL `Permission denied` 与 `payload` 热重载返回 `HTTP 204` 均经本机实测；GUI 重新应用后重启服务保留新规则的行为未在本次复测。

## See Also

- [地区自动选线与测速判定：url-test 组的实测行为](regional-url-test-auto-fallback.md)
- [域名定向代理规则：把指定域名固定到代理组](domain-targeted-proxy-rules.md)
- [LLM API SSE 流式调用：Clash Verge/mihomo + 机场链路的机制、影响与配置](../llm-proxy-sse/llm-api-sse-proxy-chain.md)
