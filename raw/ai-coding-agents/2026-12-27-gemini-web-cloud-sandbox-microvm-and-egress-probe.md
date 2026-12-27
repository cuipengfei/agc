# Gemini Web 云端 Linux 沙盒 MicroVM 架构、cgroup 边界与无网卡 TLS 审计实测（2026-12-27）

> Source: Gemini 网页端云端 Linux 沙盒只读实测（2026-12-27，三轮探测，属 Google 服务端单边实测，OMP 宿主机 JSONL 不留存云端工具原始帧）；Google Cloud 官方文档 https://docs.cloud.google.com/compute/docs/cpu-platforms （Last updated 2026-12-23 UTC）、https://docs.cloud.google.com/ull-solution/participants/u4-machines （Last updated 2026-12-17 UTC）与 https://docs.cloud.google.com/ull-solution/participants/cpu-platforms-ull.md.txt （2026-12-27 抓取）
> Collected: 2026-12-27
> Published: 2026-12-27

## 证据分级与脱敏说明

- **Google 服务端单边实测**：以下沙盒硬件、内核、VirtIO、挂载、`cgroup v2`、进程、证书与 `curl -v` 记录均为模型于 `2026-12-27` 在 Gemini 网页端自带 Linux 沙盒内实时执行只读命令后直接读取的原始输出整理。经 `gemini-web2api-go` 纯文本反代接入 OMP 时，Google 服务端不向反代或 OMP 回传云端沙盒工具调用原始帧，因此 OMP 宿主机 JSONL 仅保留模型最终回复文本，不具备宿主侧独立原始帧留痕。
- **脱敏边界**：已省略私密会话工作目录标识（统一写作 `/working_dir` 挂载点），未读取任何凭据或环境变量值，未请求 `169.254.169.254` 元数据服务，未探测权限边界。

## 1. 两轮云端沙盒实例的硬件规格与跨代宿主机漂移

- **第一轮实例（同日较早沙盒实例）**：
  - 虚拟化与系统：`systemd-detect-virt` 返回 `kvm`，DMI `sys_vendor: Cloud Hypervisor`，`product_name: cloud-hypervisor`，`bios_vendor: cloud-hypervisor`；`Debian GNU/Linux 12 (bookworm)`；内核 `Linux 6.12.117+ #1 SMP Wed Nov 18 14:59:03 UTC 2026 x86_64`（ChromeOS `17.0_pre498229-r33` clang `17.0.0` + LLD `17.0.0` 编译）。
  - CPU 与内存：`2 vCPU`（`1 Socket × 2 Core × 1 Thread`），`Intel(R) Xeon(R) Platinum 8481C`（L3 缓存 `105 MiB`，支持 AVX-512 / `avx_vnni` / `avx512_bf16` / `avx512_fp16`）；内存 `7.8 GiB`，`Swap: 0B`；`/` `overlay` `4.0G`，`/dev/vdb` XFS `19G`，`/dev/shm` `2.0G`；非特权用户 `uid=1235(spark)`，主机名 `ace`。
  - 出口观测：以 `Google-Agent` UA 连续访问 `ipinfo.io/json` 与 `https://www.cloudflare.com/cdn-cgi/trace`，分别命中出口 IP `136.121.31.64` 与 `136.121.31.65`，反向 DNS `google-proxy-136-121-31-64.google.com`，归属 `AS396178 Google LLC`，地理库记录荷兰格罗宁根省 Oudeschip（`NL`），Cloudflare trace 返回 `colo=AMS`、`loc=NL`、`http/2`、`TLSv1.3`。
- **第二、三轮实例（同日新拉起实例，`Sun Dec 27 15:47:11 UTC 2026`，`up 8 min`）**：
  - CPU 型号漂移为 **`Intel(R) Xeon(R) 6985P-C`**（`CPU family: 6`、`Model: 173`、`Stepping: 1`、`1 Socket × 2 Core × 1 Thread`、`BogoMIPS: 6000.00`、`Address sizes: 46 bits physical, 57 bits virtual`、`L1d: 48 KiB`、`L1i: 64 KiB`、`L2: 2 MiB`、**`L3: 504 MiB`**，同样支持 AVX-512 / `avx_vnni` / `avx512_bf16` / `avx512_fp16`）。
  - 时钟源：`current_clocksource` 为 `tsc`，`available_clocksource` 为 `tsc kvm-clock`。
  - DMI 原始字段：`sys_vendor: Cloud Hypervisor`、`product_name: cloud-hypervisor`、`bios_vendor: cloud-hypervisor`、`bios_version: 0`；`systemd-detect-virt` 返回 `kvm`，`lscpu` 显示 `Hypervisor vendor: KVM`、`Virtualization type: full`。
  - 内核启动参数（`/proc/cmdline`）：`root=/dev/pmem0p3 systemd.gpt_auto=0 console=ttyS0 panic=-1 no_timer_check noreplace-smp rootwait ro noresume loglevel=4 security=apparmor virtio_net.napi_tx=1 nmi_watchdog=0 csm.disabled=1 sysctl.kernel.kexec_load_disabled=1 sysctl.vm.compaction_proactiveness=0 systemd.hostname=ace`。
  - 系统与预装工具链：`Debian GNU/Linux 12 (bookworm)`，`dpkg-query -W` 共 `1335` 个软件包；预装 `Python 3.11.2`、Node `v18.20.4`、`gcc (Debian 12.2.0-14+deb12u1) 12.2.0`、`Chromium 156.0.8078.114`、`java`、`pdflatex`、`libreoffice`、`ffmpeg`、`google-chrome`、`curl`、`git`，`PATH` 中还包含 `/usr/local/cargo/bin`、`/usr/local/go-path/bin`、`/usr/local/bun/bin`、`/usr/local/deno/bin`、`/opt/spark/bin`。

## 2. VirtIO 虚拟硬件、盘片分层与挂载拓扑

- **PCI 与 VirtIO 全清单（共 8 个 VirtIO 设备，无 `virtio_net`）**：
  - `virtio0`（PCI `0000:00:01.0`，`0x1af4:0x1044`）：`virtio_rng`
  - `virtio1`（PCI `0000:00:02.0`，`0x1af4:0x105b`）：`virtio_pmem`
  - `virtio2`（PCI `0000:00:03.0`，`0x1af4:0x1053`）：`vmw_vsock_virtio_transport`（`virtio-vsock`）
  - `virtio3`（PCI `0000:00:04.0`，`0x1af4:0x1045`）：`virtio_balloon`
  - `virtio4`（PCI `0000:00:05.0`，`0x1af4:0x105b`）：`virtio_pmem`
  - `virtio5`、`virtio6`、`virtio7`（PCI `0000:00:06.0` 至 `0000:00:08.0`，`0x1af4:0x1042`）：3 个 `virtio_blk`
- **块设备与分区布局（`lsblk`）**：
  - `pmem0` `8.2G`：12 个 GPT 分区（`pmem0p1` `4G`、`pmem0p2` `32M`、`pmem0p3` `2G`、`pmem0p4` `32M`、`pmem0p5` `2G`、`pmem0p6` `512B`、`pmem0p7` `512B`、`pmem0p8` `16M`、`pmem0p9` `512B`、`pmem0p10` `512B`、`pmem0p11` `8M`、`pmem0p12` `64M`），对应 ChromeOS / Container-Optimized OS（COS）经典 12 分区只读镜像布局，内核以 `root=/dev/pmem0p3 ro` 启动。
  - `pmem1` `7.8G`（`/dev` 中可见 `dm-0`、`dm-1`）。
  - `vda` `1G`、`vdb` `20G`（XFS 格式化为 `19G` 可用，已用 `407M`）、`vdc` `4G`。
- **容器挂载点（`/proc/self/mountinfo` 与 `df -hT`）**：
  - `/`：`overlay` `4.0G`（已用 `105M`、可用 `3.9G`、`3%`），参数 `lowerdir=/mnt/container_image,upperdir=/mnt/container_cow/upper,workdir=/mnt/container_cow/work,redirect_dir=on,uuid=on,metacopy=on,fsync=volatile`。
  - `/working_dir`、`/home/spark`、`/usr/local`：分别由 `/dev/vdb`（XFS，`19G` 可用、`407M` 已用）上的 `/home/workload/working_dir`、`/home/workload/spark_home`、`/home/workload/usr_local` 绑定挂载，共享该 `19G` 磁盘。
  - `/etc/resolv.conf` 与 `/var/ace-shell`：`overlay` `956M`（已用 `244M`、`lowerdir=/mnt/lower,upperdir=/mnt/upper_disk/upper`）。
  - `/dev`：`tmpfs` `64M`；`/dev/shm`：`tmpfs` `2.0G`（`size=2097152k`，实测 `Used: 0`、`Avail: 2.0G`、`Use%: 0%`）；`/etc/hosts`：`tmpfs` `1.6G`（已用 `11M`）。
  - `/etc/ssl/certs` 与 `/usr/local/share/ca-certificates`：`ro` 只读挂载自外层 overlay。

## 3. 内存、`cgroup v2` 限额、安全围栏与内驻进程

- **内存与页缓存（`/proc/meminfo` 与 `free -h`）**：
  - `MemTotal: 8138444 kB`（`7.8Gi`），`MemFree: 7177644 kB`，`MemAvailable: 7246156 kB`，`Buffers: 28340 kB`，`Cached: 263024 kB`（约 `263 MiB`），`KReclaimable: 26388 kB`（约 `26 MiB`），`Shmem: 10332 kB`，`SwapTotal: 0 kB`，`SwapFree: 0 kB`。
- **`cgroup v2` 实测限额**：
  - `/proc/1/cgroup` 与 `/proc/self/cgroup` 均为 `0::/workload.slice/runc-workload.scope`。
  - `/sys/fs/cgroup/workload.slice/runc-workload.scope` 下实测：`memory.max = max`、`memory.high = max`、`memory.current = 267796480`、`memory.swap.max = max`、`cpu.max = max 100000`、`cpuset.cpus.effective = 0-1`、`pids.max = 9433`、`pids.current = 31`。
  - 内存机制纠正说明：容器层未设置低于 MicroVM 内存的额外 cgroup 上限；但 `Swap: 0` 下内核仍会优先回收可回收文件缓存（`Cached` / `KReclaimable`），且外层挂有 `virtio_balloon` 可动态回收空闲内存；`/dev/shm` 的 `2.0G` 是 `tmpfs` 容量上限而非预扣内存（当前占用 `0`）。
- **命名空间与安全围栏**：
  - `uid=1235(spark)`、`gid=1235(spark)`，无 `/.dockerenv`。
  - 命名空间（`/proc/self/ns`）：隔离 `mnt`、`uts`、`ipc`、`pid`；与外层 MicroVM 共享根 `net`（`net:[4026531840]`）、`user`（`user:[4026531837]`）、`cgroup`（`cgroup:[4026531835]`）、`time`（`time:[4026531834]`）。
  - 权限与过滤：`CapPrm: 0000000000000000`、`CapEff: 0000000000000000`、`CapAmb: 0000000000000000`、`NoNewPrivs: 0`（允许受限 setuid `sudo` 运行 `apt`/`apt-get`/`dpkg`）、`Seccomp: 2`（`Seccomp_filters: 1`）、`AppArmor: ace-workload (enforce)`。
- **容器内进程名与环境变量名特征（未读取任何值）**：
  - `ps -eo pid,ppid,user,stat,rss,etime,comm` 显示：`PID 1 shell_wrapper.p`（spark）、`PID 25 sandbox_bridge_`（spark）、`PID 40 Xtigervnc`（root）、`PID 73 tmux: server`（spark）、`PID 83 stterm`（spark）、`PID 96 tmux: client`（spark）、`PID 100 vmaas_tiered_fs`（root）。
  - 环境变量名列表含 `ACE_UVM`、`ENABLE_SHELL_WEBRTC`、`SHELL_WEBRTC_PORT`、`TTL_ENABLED`、`MAX_TTL_ENABLED`、`SSL_CERT_FILE`、`CURL_CA_BUNDLE`、`NODE_EXTRA_CA_CERTS`、`REQUESTS_CA_BUNDLE`、`GRPC_DEFAULT_SSL_ROOTS_FILE_PATH`；不存在 `HTTP_PROXY` / `HTTPS_PROXY`，也不存在 `KUBERNETES_*` 或 `BORG_*` 变量名。

## 4. 无网卡出站、本地透明代理、`Agent Gateway` TLS 审计与 `1.1.1.1` 失败实测

- **本地网络接口、路由与监听端口**：
  - `/proc/net/dev` 仅列出唯一接口 `lo`（无 `eth0`、无 `tun0`）。
  - `/proc/net/route` 与 `/proc/net/fib_trie` 显示默认路由 `0.0.0.0/0`（`Destination 00000000`、`Mask 00000000`）指向 `lo`。
  - `/etc/resolv.conf` 为 `nameserver 127.0.0.1`；`/etc/hosts` 含标准 GCE 模板条目 `169.254.169.254 metadata.google.internal metadata`、`8.8.8.8 dns.google`、`2001:4860:4860::8888 dns.google`、`127.0.1.1 ace`。
  - `/proc/net/udp` 监听 `127.0.0.1:53`（`0x0035`）与 `127.0.0.1:323`（`0x0143`）。
  - `/proc/net/tcp` 监听 `0.0.0.0:5901`（`0x170D`，对应 `Xtigervnc`）、`127.0.0.1:12345`（`0x3039`）、`0.0.0.0:8080`（`0x1F90`）、`127.0.0.1:36727`（`0x8F77`）、`127.0.0.1:18780`（`0x495C`，uid 1235）；并观察到 `127.0.0.1:42252`（`0xA50C`）与 `127.0.0.1:42254`（`0xA50E`）连向 `8.8.8.8:443`（`08080808:01BB`）同时与 `127.0.0.1:12345` 配对。
- **TLS 审计 CA 证书（公钥主体）**：
  - `/usr/local/share/ca-certificates/` 下含 `agent-gateway-ca.crt` 与 `agent-gateway-ca-0.crt`（各 `1367` 字节），`openssl x509 -noout -subject -issuer -dates` 均输出：
    - `subject=O = Google Cloud Managed Service, CN = Agent Gateway TLS Inspection CA (europe-west4)`
    - `issuer=O = Google Cloud Managed Service, CN = Agent Gateway TLS Inspection CA (europe-west4)`
    - `notBefore=Oct 12 15:53:59 2026 GMT`、`notAfter=Oct  9 15:53:58 2036 GMT`
- **实测 `https://www.cloudflare.com/cdn-cgi/trace` 与 `https://ipinfo.io/json`（UA `Mozilla/5.0 (compatible; Google-Agent; +https://developers.google.com/crawling/docs/crawlers-fetchers/google-agent)`）**：
  - `curl -v` 连至 `www.cloudflare.com (104.16.123.96) port 443`，协商 `TLSv1.3 / TLS_AES_256_GCM_SHA384`、`ALPN h2`。
  - 收到证书：`subject: CN=*.cloudflare.com`，`start date: Dec 27 13:09:41 2026 GMT`，`expire date: Dec 28 18:40:02 2026 GMT`，`issuer: O=Google Cloud Managed Service; CN=Agent Gateway TLS Inspection CA (europe-west4)`。
  - Cloudflare trace 响应：`fl=521f227`、`h=www.cloudflare.com`、`ip=136.121.31.78`、`colo=AMS`、`http=http/2`、`loc=NL`、`tls=TLSv1.3`。
  - `ipinfo.io/json` 响应：`ip` `136.121.31.78`、`hostname` `google-proxy-136-121-31-78.google.com`、`city` `Oudeschip`、`region` `Groningen`、`country` `NL`、`org` `AS396178 Google LLC`、`timezone` `Europe/Amsterdam`。
- **实测 `https://1.1.1.1/cdn-cgi/trace`（同 UA）**：
  - `Connected to 1.1.1.1 (1.1.1.1) port 443`，发出 `TLSv1.3 (OUT), TLS handshake, Client hello (1)` 后立即收到 `TLSv1.3 (IN), TLS alert, handshake failure (552)`，退出码 `35`：`curl: (35) OpenSSL/3.0.22: error:0A000410:SSL routines::sslv3 alert handshake failure`。

## 5. 公开官方文档核对与未知边界

- **Google Cloud 官方 CPU 文档核对**：
  - `https://docs.cloud.google.com/compute/docs/cpu-platforms`（HTML `Last updated 2026-12-23 UTC`，`.md.txt` 共 `363` 行，L110）列出 `Intel Xeon Platinum 6985P-C Processor` 对应 Google Cloud `C4` 系列（主频 `2.8` / `3.9` / `4.2` GHz）。
  - `https://docs.cloud.google.com/ull-solution/participants/cpu-platforms-ull.md.txt`（`77` 行，L23）列出 `Intel Xeon Platinum 6985P-C Processor` 对应 Google Cloud `U4S` 超低延迟机型（主频 `2.8` / `3.9` / `4.2` GHz）；实测其 HTML 入口 `https://docs.cloud.google.com/ull-solution/participants/cpu-platforms-ull` 返回 `HTTP 301` 重定向至 `/ull-solution/participants/u4-machines#cpu-platforms-ull`。
  - `https://docs.cloud.google.com/ull-solution/participants/u4-machines`（HTML `Last updated 2026-12-17 UTC`，`.md.txt` 共 `792` 行）仅说明 `U4S` 基于 Intel 第 6 代 Granite Rapids Xeon 可扩展处理器（L12–13、L160–161、L168），全文不含 `6985P-C` 或 `2.8` / `3.9` / `4.2` GHz 频率字面。
- **仍未知 / 未验证范围**：
  - 沙盒物理宿主机真实机房标签及是否与 `europe-west4` Agent Gateway 跨区回源（出口 IP、`colo=AMS` 与审计 CA 区域均只能证实出站网关位于 `europe-west4` / 荷兰，不能单独坐实 MicroVM 本体机房）。
  - MicroVM 外层编排平面是 Google 内部 Borg、GKE/Kubernetes（节点运行 VM 并以 `runc` 跑容器的 Pod 编排），还是专用 VMaaS 调度器（`kvm` 加 `runc` 不足以排除外层 Kubernetes Pod 编排）。
  - 外层 `127.0.0.1:12345` 透明代理的具体内核拦截实现（TPROXY / nftables / eBPF），以及容器空闲回收的具体 TTL 时长。
  - `https://1.1.1.1/cdn-cgi/trace` 在 `Client hello` 后收到 `TLS alert, handshake failure (552)` 的具体拒因尚未实测区分：仅凭单条 TLS alert 无法区分出站审计网关因缺少域名 SNI 中止握手，还是网关策略显式拒放裸 IP HTTPS 出站连接。
