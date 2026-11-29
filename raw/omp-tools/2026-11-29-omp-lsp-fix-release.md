# OMP LSP null 参数修复的发布包含关系

> Source: GitHub PR #20664 元数据、v19.3.0 发布元数据与 compare 接口；本机 OMP 19.3.0 随包源码及本会话配置回读
> Collected: 2026-11-29
> Published: 2026-11-29

## 上游元数据

- PR: https://github.com/can1357/oh-my-pi/pull/20664
- `state: closed`，`merged: true`。
- `merged_at: 2026-11-26T18:01:07Z`。
- `merge_commit_sha: 9fff679aa6f4d995e5744673d2b2a732b070a899`。
- Release: https://github.com/can1357/oh-my-pi/releases/tag/v19.3.0
- `tag_name: v19.3.0`，`published_at: 2026-11-29T00:31:19Z`。
- Compare: https://github.com/can1357/oh-my-pi/compare/9fff679aa6f4d995e5744673d2b2a732b070a899...v19.3.0
- Compare 返回 `status: ahead`、`ahead_by: 978`、`behind_by: 0`，`merge_base_commit.sha` 为 `9fff679aa6f4d995e5744673d2b2a732b070a899`。合并提交是发布 tag 的祖先。

## 随包源码

OMP 19.3.0 的 `@oh-my-pi/pi-coding-agent/src/ui/tools/lsp.tsx` 声明 `line?: number | null` 与 `new_name?: string | null`。presenter 的 `lspTerm` 使用：

```ts
const newName = args?.new_name ?? undefined;
```

因此 `new_name: null` 在进入工具卡片绘制层之前转为 `undefined`。该修复对应旧版 19.2.1 把 null 交给字符串绘制函数的崩溃。

## 配置与验证范围

本会话已将来源配置中的 `lsp.enabled` 设为 `true`，执行 `omp config get lsp.enabled` 回读为 `true`，并通过 `./pull.sh` 同步到仓库。上述发布关系来自 GitHub 元数据，presenter 判空行为来自随包源码；本次维护没有重放旧版崩溃会话。
