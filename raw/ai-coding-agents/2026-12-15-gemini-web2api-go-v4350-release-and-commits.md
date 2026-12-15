# gemini-web2api-go v4.35.0 发布说明与 v4.34.1...v4.35.0 提交摘录

> Source: https://github.com/zexadev/gemini-web2api-go/releases/tag/v4.35.0; https://github.com/zexadev/gemini-web2api-go/compare/v4.34.1...v4.35.0; 本机 http://127.0.0.1:8083/ 与 http://127.0.0.1:8083/admin/ 探测
> Collected: 2026-12-15
> Published: 2026-12-15

## 本机现状探测（2026-12-15）

- `GET http://127.0.0.1:8083/` 返回 `status: "ok"`、`version: "4.34.1"`，模型清单 22 项。
- 管理面板 `http://127.0.0.1:8083/admin/` 显示：当前版本 `v4.34.1`，最新版本 `v4.35.0 有新版本`。本次会话仅核对变更，未升级本机服务。

## GitHub Release v4.35.0 原文摘录

发布时间与标签：`v4.35.0`（2026-12-15），对应提交 `ab0ea78`（`v4.34.1...v4.35.0` 共 8 个提交、12 个文件改动）。

### 修复

- **流式回复被截断、客户端收不到错误（#135 #137，感谢 @cirinho @RGyAIjhaole）**：上游有时会回头改写已经发给客户端的几个字，以前一旦发现对不上，后面的内容就整段不发，请求照样 200 结束。现在会找到对应位置接着发：客户端拿到的跟最终正文只差被改写的那几个字，后面不丢也不重复。
- **Google Workspace 账号用 4 Neon / 4 Carbon 一律 502（#146，感谢 @Ireseey）**：查账号档位时回 `1007` 的号认作 Workspace 号，请求 Neon / Carbon 时防挂起参数改发 `0`，不再发会触发 `1061`「Gemini isn't available for your account」的 `40`。个人号不受影响。上游回 `1061` 时也不再当空响应反复重试，直接报错。Workspace 号的改动按提报人的对照数据做，我手上没有这类账号验证。
- **`<Timeline>` 时间线显示成裸标签（#139，感谢 @ai-obsessed）**：按日期排列的回答里的时间线组件，现在转成列表：粗体标题、斜体日期，下面是说明。
- **多轮续接成功后没清零账号失败计数（#141，感谢 @gimso2x）**：开着 `multi_turn` 时，偶发失败过的账号会一直排在后面。现在跟单轮请求一样，成功一次就清零。

### 调整

- **带工具时提示词里写明「工具调用没有次数限制」（#91，感谢 @lpreterite 抓帧分析）**：长提示词的多步任务里，模型有时第二三步就收工、说预算用完。抓到的上游原始回复表明这句话是模型自己编的，所以在工具说明里明确告诉它没有预算。效果还在等提报人验证。

## 提交明细（v4.34.1...v4.35.0）

- `7c66b35`（2026-12-11T03:15:49Z）与合并提交 `a32e572`（2026-12-15T04:31:14Z）：合入 PR #141，`fix: reset cookie fail_count on multi-turn success`，多轮续接成功后清零账号失败计数，跟单轮路径一致。
- `b04d1a3`（2026-12-15T03:45:34Z）：`fix: 上游改写已发正文时从对齐点续发，不再整段丢掉后文（#135 #137）`。
  - 旧判据：`deltaTracker.Push` 和收尾 `remainingOf` 都要求「已发内容是新帧 / 最终正文的前缀」，对不上就放弃之后所有增量和收尾补发。上游改写已发的末尾 2 字节（#137，`x. ` → `x.`）或一小段（#135，61 字节）时，后面 945 / 1227 字节整段丢掉，响应照样以 200 正常结束，客户端和请求日志都看不出来。
  - 新判据：`resyncOffset` 先取公共前缀（退到 UTF-8 字符边界），再在新文本开头找跟旧版那段对得上的位置，从那里接着发。改写段 ≤512 字符时逐字算编辑距离，取距离最小、相同时最长的前缀；更长时用已发内容最后 64 字节当锚点。`Push` 续发后 `emitted` 记新帧全文，后续帧照常前缀比对。新增文件 `internal/app/stream_resync.go`（+113 行）及测试 `TestDeltaTrackerResyncAfterRewrite`。
- `e2220ef`（2026-12-15T04:19:15Z）：`fix: 上游回 BardErrorInfo 1061 时直接报错，不当空响应重试（#146）`。
  - 旧判据：HTTP 200 且没有内容帧一律当瞬时拒绝（1155 那类）重试。1061（「Gemini isn't available for your account」）也落进这一支：Workspace 号带 `inner[49]=40` 请求 Neon / Carbon 时上游 0.2 秒回 269 字节的 1061 错误帧，提报人 3 个号 100% 出现，重发只会原样再来，最后报成含糊的「no content frame」502。
  - 新判据：没有内容帧时先看错误帧里有没有 1061（`hasBardError` 按码精确匹配），有就以 `errAccountNoGemini` 结束、不重试。正常响应的结束帧也带 1096，不能拿「有没有 BardErrorInfo」判失败。不记账号失败：1061 跟请求形状有关（同号 49=0 正常），不代表 cookie 失效。
- `5413d99`（2026-12-15T04:19:46Z）：`feat: jSf9Qc 回 1007 时把账号认成 Workspace 号（#146）`。
  - 旧判据：`jSf9Qc` 拿不到数字档位一律当「查失败」，按未知（0）处理、10 分钟后再查。Workspace 号查个人版用量接口稳定回 `BardErrorInfo 1007`（「You don't have permission for this action」），导致每 10 分钟打一次日志「查账号档位失败」。
  - 新判据：响应里有 1007 → 档位 `tierWorkspace`（-1），按正常结果缓存 12 小时；不算付费号，`paidAccount` 行为不变。
- `8b4dffa`（2026-12-15T04:20:52Z）：`fix: Workspace 号请求 Neon / Carbon 发 inner[49]=0，不发 40（#146）`。
  - 旧判据：登录态 mode 3（Neon）一律补 `inner[49]=40`，mode 8（Carbon）全套槽里也是 40。Workspace 号带 40 时上游 0.2 秒回 1061，提报人 3 个号 Neon / Carbon 100% 502。
  - 新判据：`applyNoHangSlots` 改收档位（原来只收「是否付费」），档位是 `tierWorkspace`（`jSf9Qc` 回 1007）时 mode 3 / 8 的 `inner[49]` 改成 0，mode 8 其余槽不变。依据是提报人同号对照：49=0 时 Neon、Neon High、Carbon 都正常（8-15 秒），不填 49 的 Carbon 挂起，浏览器 Carbon 请求发的也是 49=0。个人号（付费 / 免费 / 查不到档位）的行为不变。作者手上没有 Workspace 号，没有自己实测。
- `b1354de`（2026-12-15T04:26:14Z）与 `8fedf7e`（2026-12-15T04:27:06Z）：抽取 `uiChildrenWellFormed` / `uiChildItems` 并将 `<Timeline>` / `<TimelineEvent title=… time=…>` 渲染为 Markdown 列表（#139），仅认行首标签、跳过代码围栏、事件外夹正文则原样保留。
- `79dea9d`（2026-12-15T04:32:13Z）：`feat: 带工具的提示词明说没有工具调用次数限制（#91）`。
  - 现象：长提示词 + 多步任务时，模型做到第 2-3 步就收工，回「tool budget exhausted」这类话。提报人在服务端抓了上游原始帧：这句话是上游模型自己生成的，发出的 prompt 里 0 处 `"budget"`；删掉注入的「Know when to STOP」后照样提前收工（3/3）。
  - 改动：工具指令里在「多步时先做第一步」之后加一句：没有工具调用 / 轮次的预算或额度、不会用完，别以预算为由提前停，做完再停。不带工具时不加。
  - 边界：作者自己没复现出提前收工（12-05 登录号 40 次 0 次拒绝），这句是否压得住要提报人验证。
- `ab0ea78`（2026-12-15T04:32:44Z）：`chore: 版本 4.35.0 + CHANGELOG（#135 #137 #146 #139 #141 #91）`。

## 变更文件统计

共 12 个文件：`CHANGELOG.md`（+20/-0）、`internal/app/conversation.go`（+6/-2）、`internal/app/gemini.go`（+53/-16）、`internal/app/gemini_test.go`（+80/-13）、`internal/app/messages.go`（+7/-0）、`internal/app/nohang_test.go`（+29/-16）、`internal/app/server.go`（+7/-5）、`internal/app/stream_resync.go`（新增 +113/-0）、`internal/app/tier.go`（+10/-2）、`internal/app/tier_test.go`（+29/-0）、`internal/app/ui_markup.go`（+79/-30）、`internal/app/ui_markup_test.go`（+37/-0）。
