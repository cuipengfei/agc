# OMP v19.8.15 `pi-fs-worker` 线程读取归因与 `/proc/<pid>/io` 口径边界

> Source: `can1357/oh-my-pi` `v19.8.15` 源码、`man 5 proc_pid_io`、`microsoft/WSL2-Linux-Kernel` `linux-msft-wsl-6.18.58.1` (`kernel/exit.c`, `fs/proc/base.c`, `fs/netfs/read_collect.c`) 与本机进程观测（2026-12-29 03:52–04:17）
> Collected: 2026-12-29
> Published: 2026-12-29

## 1. 上游源码与内核记账规则

- `can1357/oh-my-pi` `v19.8.15`：
  - `crates/natives/src/task.rs`（与 `packages/natives/CHANGELOG.md` `18.18.0` 条目）：`FS_RUNTIME` 创建独立 Tokio 多线程池，线程名为 `pi-fs-worker`。`glob`、`grep`、`fuzzyFind`、`ast_grep`、`ast_edit` 及内置 shell 的工具实现（`crates/natives/src/shell.rs` 传入 `Some(task::filesystem_runtime())`）均调度在该运行时上，避免长时间目录遍历占满通用调度池。
  - `crates/natives/src/transcripts.rs`（lines 1-22 及实现）：服务于 `archive.calls`、`grep`、`stats`、`messages`，通过 `task::future` / `task::blocking`（`transcript_messages`、`transcript_scan`）调度，不复用 `pi-fs-worker` 命名。
  - `packages/coding-agent/src/autocomplete/mentions/sources/files.ts`：包含 `warm()` 在后台预热工作区目录列表并调用 `fuzzyFind`。
  - `can1357/oh-my-pi#22253`（Closed，macOS `19.1–19.4.9`）：该问题由 `Bun Pool N` 线程沿会话 `local/` symlink 循环遍历导致 `mimalloc` 内存暴涨至 20–80 GB，而 `pi-fs-worker` 在该场景中处于空闲；与本机高 `pi-fs-worker` 读字节数特征不同。
- 内核 I/O 统计口径：
  - `man 5 proc_pid_io` 与 `kernel/exit.c`（`task_io_accounting_add(&sig->ioac, &tsk->ioac)`）：`/proc/<pid>/io` 包含该进程及其**已等待回收子进程**（waited-for children）的累计值，不仅限于当前仍存活的线程。
  - `fs/netfs/read_collect.c`：`task_io_account_read(rreq->transferred)` 会将走 `netfs`（如 WSL `/mnt/c` 的 9P 挂载）的读取同样计入任务的 `read_bytes`。

## 2. 本机 2026-12-29 采样对比

- 本机 3 个 `omp` 进程（`908331`、`1139296`、`1895098`，可执行文件均为 `/home/cpf/.bun/bin/bun`）打开长驻 `.db` 与会话 `.jsonl` 文件，且整进程累计 `read_bytes` 远大于当前存活线程 `read_bytes` 之和：
  - `908331`：进程累计 `16,645.0 MiB` vs 现存线程 `2,780.3 MiB`（差额 `13,864.6 MiB`）。
  - `1139296`：进程累计 `21,694.6 MiB` vs 现存线程 `9,298.7 MiB`（差额 `12,395.9 MiB`）。
  - `1895098`：进程累计 `11,832.3 MiB` vs 现存线程 `3,640.2 MiB`（差额 `8,192.1 MiB`）。
- 03:54:15 清缓存后复盘（时间窗错位教训）：
  - 03:53:42–03:54:54（72.3s，含 03:54:15 清缓存）进程 `1895098` 的整进程 `read_bytes` 增加 `1,805.12 MiB`、`rchar` 增加 `32.08 MiB`（包含清缓存前后 3 次本机大范围 `history://current/full` 与文件检索工具调用及已退出子进程贡献），同期 03:54:15–03:54:40（25s）全机 `Cached` 上升 `1,807 MiB`、`pgpgin` 上升 `1,448 MiB`。因为窗口起止不一致且整进程口径含子进程，`1,805 MiB` 不能直接等同于 `1,807 MiB` 缓存回填全由 `1895098` 自身引发。
- 后续自然突发的分线程精确捕获（PID `1895098`）：
  - 两次连续采集间进程总 `read_bytes` 新增 `928.98 MiB`（现存线程合占 `895.535 MiB`），按线程名拆分如下：
    - `pi-fs-worker`（共 20 个线程）：`879.75 MiB`（占比 `94.7%`）
    - `omp`：`5.91 MiB`
    - `tokio-rt-worker`：`5.14 MiB`
    - `HTTP Client`：`4.12 MiB`
    - `Bun Pool 2`：`0.61 MiB`
    - 整进程与现存线程差额（约 `33.45 MiB`）归属已退出并被回收的线程/子进程。
  - 在另一次 34 秒对 `1895098` 的 `pi-fs-worker` `strace`（`openat`/`getdents64`/`mmap`）期间未再次出现 1 GiB 级读取峰值，因此前述 929 MiB 突发与 1,805 MiB 峰值具体命中的目录或文件树路径尚未抓到逐文件实证。
