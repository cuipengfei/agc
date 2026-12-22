# Apache Asyncband：执行器无关的 Async Rust 并发原语库

> Sources: `apache/asyncband` 文档与配置（v0.8.1）, 2026-11-30; `apache/asyncband-site` 首页数据、迁移指南与成熟度报告, 2026-11-22; ASF Incubator 状态页, 2026-12-15; Zili Chen (`tison`) 毕业博文, 2026-12
> Raw: [Apache Asyncband: Repository Docs, Website Data, Migration Guide, and Graduation Notes](../../raw/apache-ecosystem/2026-12-22-apache-asyncband-docs-and-graduation.md)
> Updated: 2026-12-22

## Overview

Apache Asyncband™（`apache/asyncband`，Apache-2.0，2026-12-22 快照 338 stars / 69 forks，crate `asyncband` v0.8.1，MSRV `1.86.0`）是面向 Async Rust 的执行器无关（runtime-agnostic）并发原语库。项目前身为 Zili Chen（`tison`）2024 年 10 月为 ScopeDB 创建的 `fast/mea`（并替代已归档的 `fast/fastpool`），于 `2026-08-18` 进入 ASF Incubator，并在 `2026-12-15` 毕业为 Apache Top-Level Project（TLP）。crates.io 累计下载中，`asyncband` 单独已超 `6.7 million`，合并历史 `mea` 超 `18.2 million`。

## 为什么存在：Rust 标准库与生态缝隙

Rust 标准库只提供同步阻塞版锁与通道，在异步模型上故意只收录 `core::future::Future` 与 `core::task::Waker` 协议而不内置任务调度器，以兼容从云端服务到嵌入式系统的迥异调度需求。由此形成两条生态困境：

- 直接依赖 `tokio::sync` 会把公共库绑定到 Tokio 依赖树或语义；
- 追求执行器中立的项目往往被迫同时拼凑 `flume`、`async-channel`、`async-lock`、`event-listener`、`async-once-cell`、`bb8`、`deadpool` 等多个分散 crate（如 `apache/iggy` 混用多套通道库、`astral-sh/uv` 自维护 `uv-once-map`），取消语义与长期维护预期不统一。

Asyncband 遵循 "Mechanism in the library. Policy in your code."，仅基于标准 `Future` 和 `Waker` 实现并发机制，不绑执行器、I/O reactor 或系统定时器，也不派生后台线程；调度、超时、重试与按 QPS 限流均交由调用方与宿主 runtime 组合。

## 能力矩阵与设计边界

`asyncband` `0.8.1` 默认开启 `0` 个 feature（`default = []`），提供 `26` 个可组合 API 与 `24` 个独立开关 feature；仅 `once-map` 和 `singleflight` 可选引入 `hashbrown`，其余 `22` 个 feature 零第三方运行期依赖。

| 类别 | API 与对应 Feature | 核心用途 |
| --- | --- | --- |
| 锁与条件变量（4） | `Mutex` (`mutex`)、`RwLock` (`rwlock`)、`UpgradableRwLock` (`rwlock`)、`Condvar` (`condvar`) | 异步互斥、读写锁、可升级读锁与条件等待 |
| 任务协调（8） | `Semaphore` (`semaphore`)、`Barrier` (`barrier`)、`ManualResetEvent` / `AutoResetEvent` (`event`)、`Latch` (`latch`)、`Phaser` (`phaser`)、`WaitGroup` (`waitgroup`)、`Shutdown` (`shutdown`) | 并发配额计费、阶段同步、动态等待组与优雅停机排空 |
| 请求合并与初始化（5） | `Once` (`once`)、`OnceCell` (`once-cell`)、`LazyCell` (`lazy-cell`)、`OnceMap` (`once-map`)、`singleflight::Group` (`singleflight`) | 异步单次初始化、按 key 缓存或仅合并在途并发请求 |
| 异步通信（7） | `Completion` (`completion`)、`oneshot`、`mpsc`、`mpmc`、`spmc`、`broadcast`、`watch` | 单次结果广播（含迟到观察者）与完整异步通道矩阵 |
| 对象复用（1） | `pool` (`pool`) | 有界/无界异步对象池，不含后台定时清理 |
| 同步边界（1） | `blocking::FutureExt` (`blocking`) | 同步线程挂起驱动单个异步 future，仅作边界适配器 |

共同不变式（`DESIGN.md` 与 `SECURITY-THREAT-MODEL.md`）：任意挂起点取消 future 必须保持配额与等待队列活性；安全代码经 `mem::forget` 泄漏值不得破坏内存安全；默认不因 panic 中毒共享锁；在内部锁外唤醒与释放 `Waker`、锁外执行用户回调与析构；`Send`/`Sync` 按内部值条件实现；严禁在异步执行器线程内调用 `blocking` 以免饥饿或僵住。

## 与 `tokio::sync` 的关键语义差异

项目可以继续跑在 Tokio runtime 上，仅将同步原语替换为 Asyncband。主要差异包括：

- **有界 `broadcast`**：`asyncband::broadcast::mpmc::bounded` 在慢消费者未读前施加发送端 backpressure（`send().await` 等待），`tokio::sync::broadcast` 则覆盖旧消息并对慢消费者返回 `RecvError::Lagged`。
- **`Semaphore`**：`acquire` 接收 `usize` 且无 `close()` 状态（规避 `tokio::sync::Semaphore` 的 `u32` / 固定上限与关闭报错）；`reduce_permits(n)` 可在全部 permit 借出时在线扣减逻辑容量，后续归还先抵扣赤字，与只删当前可用余量的 `drain_permits(n)` 区分；排队按 FIFO 分配。
- **`Completion` vs `SetOnce`**：`Completer` 未发布即丢弃时观察者收到 `Abandoned`，`tokio::sync::SetOnce` 等待方则会无限挂起。
- **停机与事件**：`Shutdown`、`ManualResetEvent` 等避免 `tokio::sync::Notify` 在停机路径上漏唤醒，并补齐 `tokio::sync` 缺失的 `singleflight::Group`、`OnceMap`、`LazyCell`、`WaitGroup`、`Latch`、`Phaser`、`UpgradableRwLock`、`Condvar`、`mpmc`、`spmc` 与 `pool`。

## 适用画像、真实采用者与当前局限

**核心目标用户**：跨 runtime 公共库作者（最核心）、高并发数据库/网关/推理基础设施工程师，以及希望以单一 ASF 顶级项目替代多个分散小 crate 的团队（10 人 PMC、1:1 PMC 与 Committer 比例、Apache Trusted Releases 与 `.agents/skills/release/SKILL.md` 发布流水线、`security@apache.org` 漏洞响应）。

**已核实采用者**：
- **ScopeDB**：`Semaphore`、`pool`、`WaitGroup`、`Shutdown`（查询/写入准入、连接池与停机排空）。
- **Apache OpenDAL™**：`Semaphore`（`ConcurrentLimitLayer`，将 `OwnedSemaphorePermit` 随 HTTP 响应流生命周期持有）与 `singleflight::Group`（合并远端目录创建）。
- **Apache Reqsign™**：`singleflight::Group`（合并并发云凭据与委托密钥刷新）。
- **prek**（`j178/prek`）：共享 `Semaphore` 限制跨 workspace 并行 hook 执行。
- **polymorph-components/polymorph-webcrypto**（尚在 `mea`）：以 FIFO 计数信号量替代易出错的手写等待队列（规避锁外唤醒重入、释放后队头准入判定与取消摘除三类并发缺陷）。
- 仍有活跃项目待从 `mea` 迁移：`getgat-dev/gat`、`OrbitInfra/OrbitKV`、`novitalabs/pegaflow`。

**不适用对象与现实局限**：
- 常规 Tokio 业务应用若只用基础 `Mutex`/`mpsc`/`oneshot`，无必要在 `1.0` 前额外引入依赖；需要内置定时探活、按 QPS 限流或纯同步多线程高性能锁的场景同样不在目标范围内。
- 当前为 `0.8.1`，发 `1.0` 前仍有 API 审视期；创始人明确指出通道矩阵胜在完整，但在部分负载的原始吞吐上仍低于最快专用单功能通道 crate；`MSRV 1.86.0` 且允许次版本上调；`io_uring` 与 `compio` 等 thread-per-core 执行器边界仍在探索中。

## See Also

- [Apache 基金会在 Agentic 时代的动向、项目与采用现状](asf-agentic-era-initiatives-and-adoption.md)
