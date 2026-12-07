# `agy` 单条 prompt 上限、截断通知的通道差异与已提反馈

> Source: `google-antigravity/antigravity-cli` Issue #224 正文与评论（`@aenawi` 2026-05-29、`@arspesk` 2026-06-04、维护者 `@chandrashakherkamasani` 2026-09-24、`@arakasi1` 2026-10-15）、Issue #979 正文（`@Thomasyann` 2026-09-08），2026-12-08 直读；本机 `agy 1.5.25` + OMP 19.4.8 的 `acp-server` 日志与 `brain/<id>/.system_generated/logs/transcript_full.jsonl`，2026-12-08；本会话在 #979／#224 发布的评论（`issuecomment-7491463613`、`issuecomment-7491479604`），2026-12-08
> Collected: 2026-12-08
> Published: Unknown

## 官方口径（维护者原文）

`antigravity-cli#224` 评论，`@chandrashakherkamasani`，2026-09-24：

> Since `v1.0.3`, we have increased the per-message prompt limit 4× (from ~48 KB to ~250 KB / 64K tokens) and added truncation and error notifications in `agy -p` (available in `v1.2.9`).

> Single prompts are capped at ~250 KB (64K tokens) by design to protect the context window—for larger inputs or diffs, please pass them as files in your workspace rather than pasting or piping the full text into a single prompt.

即：上限是**按设计**的 64K token 量级；`agy -p` 自 `v1.2.9` 起有截断与错误通知。

## 各通道的截断表现（按版本分列）

| 版本 | 通道 | 输入 | 结果 | 来源 |
|---|---|---|---|---|
| `1.0.3`（macOS arm64） | `agy -p` | 数百 KB diff | 模型编造读取过的文件与 git commit | `#224` 正文 |
| `1.0.5`（macOS arm64） | `agy -p` | 40 KB / 90 KB / 150 KB / 290 KB | 40 KB 尾部令牌正确；90 KB 空回复；150 KB 与 290 KB 编造令牌 | `#224` 评论 `@arspesk` |
| `1.1.27`（Windows） | `stream-json` 单条 `user` 事件 | 452,639／452,633 字节 | 生成上下文里为 192,024／192,025 字节，标记 `<truncated 261061 bytes>`／`<truncated 261052 bytes>`，无报错 | `#979` 正文 |
| `1.3.5`（Linux） | `stream-json` 单条 274,595 字节 markdown | 保留前 191,581 字节，标记 `<truncated 83014 bytes>`；stderr 无提示，`result` 为 `SUCCESS` | `#224` 评论 `@arakasi1` |
| `1.5.25`（Linux x64 / WSL2） | `agy acp` 的 `session/prompt` | 3,021／3,423／4,431／4,468 个 prompt 块 | 步 0 截到 152,227／152,228 字符，标记 `<truncated 543301>`／`<truncated 1034631>`／`<truncated 718181>`／`<truncated 733399>` 字节；ACP 层无报错 | 本机实测，2026-12-08 |

截断后的步 0 结尾统一为 `<truncated N bytes>` 加：

```
NOTE: The output was truncated because it was too long. Use a more targeted query or a smaller range to get the information you need.
```

这行文案原本属于工具输出截断格式，套在 `USER_INPUT` 上语义不符。

各版本观测到的保留长度并不相同（`1.1.27` 约 19.2 万字节、`1.3.5` 约 19.2 万字节、`1.5.25` 约 15.2 万字符），因此不应把任一次样本的长度当作固定常量；能对齐的是官方给出的 64K token 量级。

## 影响

- 截断从**尾部**切除，而 ACP／`stream-json` 都不返回错误或结构化截断事件，调用方无法感知；在把整段历史拼成单条 prompt 的用法里（例如 OMP `antigravity-cli` 的 `fresh` 重放），最新一轮对话与用户最新指令就在被切掉的那一段。
- 维护者的建议是把长材料作为工作区文件传入，而不是塞进单条 prompt。

## 已提交的反馈

- `google-antigravity/antigravity-cli#979`：https://github.com/google-antigravity/antigravity-cli/issues/979#issuecomment-7491463613 —— 补充 `1.5.25` ACP 四组实测、`152,227` 字符样本长度与 ACP 无报错，请求对 `session/prompt` 明确失败或发结构化截断通知。
- `google-antigravity/antigravity-cli#224`：https://github.com/google-antigravity/antigravity-cli/issues/224#issuecomment-7491479604 —— 呼应 `@arakasi1` 的 `stream-json` 诉求，说明 ACP 通道同样缺失截断通知。

选择在两条既有 issue 下补评论而非新开：底层是同一个 64K token 上限与结构化通知缺失，`#224` 已有维护者回复且带 `stat:awaiting response` 标签，新开单容易按重复处理。

## 证据边界

官方口径来自 `#224` 维护者评论原文；其余各行逐条标注了提报者与版本。`1.5.25` 的 ACP 行为仅来自本机单一环境（Linux x64 / WSL2）实测，未在其他平台复测；`152,227` 字符是该样本观测值，不是官方公布的阈值。交互式 TUI 直接粘贴超大文本的行为本次未测试。
