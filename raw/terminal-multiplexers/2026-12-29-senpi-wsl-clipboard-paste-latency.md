# Senpi 在 WSL2 里的文本粘贴：图片检查与 PowerShell 回退

> Source: 本机排查会话（键位配置、用户反馈、bundle 源码、分步计时及 Issue 回执）；[Senpi #10056](https://github.com/code-yeongyu/senpi/issues/10056)
> Collected: 2026-12-29
> Published: 2026-12-29（Issue）；Unknown（本机记录）

## 2026-12-29 本机配置与可见结果

- OMO 使用 `@code-yeongyu/senpi` `2026.12.19-12`。在此次 WSL 环境，未覆写时 `app.clipboard.pasteImage` 默认绑 `alt+v`。
- 用户批准后，在 `~/.omo/agent/keybindings.json` 配置 `"app.clipboard.pasteImage": ["ctrl+v", "alt+v"]`，经 `manifest.json` 的 `omo-agent-keybindings` 条目同步至 `omo/agent/keybindings.json`。加载配置后的本机键位检查匹配原始 `^V`、Kitty 编码的 `ctrl+v` 及 `alt+v`。
- 用户反馈：`ok, i did /reload in omo, and win+v work ok, but slow, lag`。
- 后续会话收到一条含 `[Image #1]` 的用户消息。附件已送达 OMO；消息未记录触发键、图片的读取后端或是否经过 `wl-paste` 包装。

## 源码与分步计时

`handleClipboardPaste()` 在读文本前等待图片检查。`packages/coding-agent/src/utils/clipboard-image.ts` 中，`wl-paste` 失败或不可用时，以 `undefined` 表示；成功列出类型但没有图片时，以 `null` 表示。此段源码也在安装包中核对过：

```ts
if (isWaylandSession(env) || wsl) {
	image = await readClipboardImageViaWlPaste();
}
if (image === undefined) image = await readClipboardImageViaXclip();
// Preserve Linux's empty/unavailable distinction if Windows has no image.
if (!image && wsl) image = (await readClipboardImageViaPowerShell()) ?? image;
if (image === undefined) image = await readClipboardImageViaNativeClipboard();
```

`!image && wsl` 同时匹配 `null` 和 `undefined`。这解释了为何 Wayland 返回纯文本类型后仍等待 Windows 图片检查。Wayland 未提供图片类型时，Windows 侧仍可能有图片；上游报告保留这种情形的回退。

同一纯文本剪贴板上逐步复跑读取命令，未在运行中的 `handleClipboardPaste()` 内插桩。复测摘录：

| 步骤 | 实测 | 输出节录 |
|---|---:|---|
| `wl-paste --list-types` | 6.7 ms | `rc=0`，`text/plain;charset=utf-8`、`STRING` |
| `wslpath -w` 加原 `powershell.exe` 图片检查脚本 | 1459.5 ms | `rc=0`，`empty` |
| 文本读取 | 11.3 ms | 读取成功；不保存内容 |

## 上游回执

`number: 10056`, `state: OPEN`（发布并修订后回读）。标题：`WSL: readClipboardImage cold-starts powershell.exe (~1.4s lag) on every plain-text clipboard paste even when wl-paste already confirmed no image`。标题的 `~1.4s` 来自分步复测的图片回退耗时。
