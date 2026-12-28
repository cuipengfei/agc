# Herdr v0.9.5 渲染节流与本机高频匿名映射实测

> Source: `herdrdev/herdr` `v0.9.5` 上游源码、`config-reference-0.9.5.json`、issue `#1862` / `#5194` 及本机运行观测（2026-12-29 03:52–04:32）
> Collected: 2026-12-29
> Published: 2026-12-29

## 1. 上游源码与 Issue 核查（`herdrdev/herdr` `v0.9.5`）

- `src/app/mod.rs`（line 39）：`pub(crate) const MIN_RENDER_INTERVAL: Duration = Duration::from_millis(16);`（约 60 FPS 间隔）。
- `config-reference-0.9.5.json`（14 sections / 211 keys）：检索 `fps`、`frame_rate`、`throttle`、`render_interval`、`refresh_rate`、`animation` 均无对应的用户刷新率上限设置项；`keys.detach` 默认为 `"prefix+q"`（`keys.prefix` 默认 `"ctrl+b"`），`ui.redraw_on_focus_gained` 默认 `true`。
- `src/server/headless.rs`（lines 454-602）：
  - `render_dirty` 触发判断中，若只有 PTY 脏事件而无全量/图形重绘且 `!self.pty_sources_visible_to_any_render_target(&render_request.pty_sources)`，将记录 `render.skipped.hidden_sources` 并跳过本次画面渲染；否则调用 `render_and_stream()`（或已保留表面路径）并更新 `interactive_render_budget`。
- `src/server/clients.rs`（lines 502-530）与 `src/server/headless/render.rs`（lines 345-390, 454-648）：`render_targets()` 枚举所有已连接且带 `writer` 的客户端（包含 `ClientShell` 与 `TerminalAttach`/`TerminalObserve`），按各自 `(cols, rows)` 终端尺寸渲染页面表面与生成流式帧。
- `src/client/transport.rs`（lines 9-65）：`endpoint-reader` 线程持续从流读取完整帧并通过 `surface_decoder` 解码渲染消息。
- 关联上游 issue：
  - `herdrdev/herdr#1862`（Closed / Completed）：无输入时 3 个 TUI 客户端连接同一会话且 2 个 Codex pane 处于 `working` 状态，服务端平均单核 CPU 20.1%（16.2%–23.0%）。
  - `herdrdev/herdr#5194`（Open）：16 个空闲 pane 下 2 个客户端订阅 `pane.agent_status_changed` 时，无事件推送情况下服务端单核 CPU 从 0.37% 升至 4.37%。

## 2. 本机 2026-12-29 运行观测与公式核对

- 03:52:26 起 `75.8s` 初测窗口：7 个 `herdr` 进程合计产生 `5,345,920` 次 `minflt`、`1` 次 `majflt`、`0.7 MiB` 存储读；同期 5 个 `omp` 进程为 `207,001` 次 `minflt`、`31` 次 `majflt`、`17.3 MiB`（`herdr` 软缺页约为 `omp` 的 25.8 倍）。
- `03:55:34`–`04:10:35` `wsl-memory-guard` 15 分钟多轮快照中，7 个稳定 `herdr` 进程计入 `Pss_KiB + SwapPss_KiB` 的总占用净变化仅 `+2.7 MiB`（逐段分别为 `+2 MiB`、`-1 MiB`、`+2 MiB`），未显示持续驻留内存泄漏。
- 252.9 秒进程/Socket 对照采样（`ss -xnpH` 与 `stty size` 绑定各客户端到对应服务端）：

| 会话 | 服务端 PID | 连接客户端 PID | 客户端终端尺寸（行 × 列） | 服务端每秒 `minflt` | 服务端 CPU（单核占比） |
|---|---|---|---:|---:|---:|
| `main` | `15078` | `1501168`、`3021063`（2 个） | `120×200`、`54×165` | 30,281.65 | 22.61% |
| `mon` | `4452` | `3017596`（1 个） | `54×249` | 12,824.6 | 10.29% |
| `sec` | `16797` | `1868504`（1 个） | `54×165` | 263.87 | 0.46% |

- 4 秒 `strace -e trace=mmap,munmap` 采样结果：
  - 服务端 `15078`：匿名 `mmap` 1,508 次累计 `473 MiB`，`munmap` `468 MiB`；堆栈回溯指向 `herdr(__mmap+0x3c)`。
  - 服务端 `4452`：匿名 `mmap` 844 次累计 `279 MiB`，`munmap` `277 MiB`。
  - 三个活跃客户端与终端尺寸严格匹配公式 `cols * rows * 40 + 20` 字节的高频反复 `mmap`/`munmap`：
    - `3017596`（`249 × 54 = 13,446` 格）：主重复尺寸 `537,860` 字节（`(537860 - 20) / 13446 = 40.0`），4 秒出现 96 次。
    - `3021063`（`165 × 54 = 8,910` 格）：主重复尺寸 `356,420` 字节（`(356420 - 20) / 8910 = 40.0`），4 秒出现 87 次。
    - `1501168`（`200 × 120 = 24,000` 格）：主重复尺寸 `960,020` 字节（`(960020 - 20) / 24000 = 40.0`），4 秒出现 25 次。
  - 注：`endpoint-reader` 线程同样伴随大块匿名 `mmap`/`munmap`（如 `3017605` 重复 `587,684`、`3021072` 重复 `373,988`、`1501177` 重复 `1,039,604` 字节）。
- 未验证边界：尚未在固定 Agent 负载下执行「断开 `main` 多余客户端或缩小终端行列数后对比 `Normal` 区 `order:7` 衰减速率」的受控单变量实验。
