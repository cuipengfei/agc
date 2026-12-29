# sip v0.10.1 Worker engine：普通 Ctrl+V 与浏览器粘贴

> Source: 本机排查会话（用户反馈、按键分流对照、Issue 回执）；[sip v0.10.1 源码](https://github.com/Gaurav-Gosain/sip/tree/v0.10.1)；[sip #25](https://github.com/Gaurav-Gosain/sip/issues/25)
> Collected: 2026-12-29
> Published: 2026-12-29（Issue）；Unknown（本机记录）

## 2026-12-29 用户反馈节录

场景：Windows 宿主运行 Wispr Flow，浏览器打开 sip 的本机入口，WSL2 内经 Herdr 进入 TUI。用户最初报告 OMP 偶发显示 `Clipboard is empty`，后确认 OMO 也会无反应，但不提示：

> yes, and omo same problem, it just does not show the clipboard empty thing

> normal control v not work, with shift ok, and it is worker engine in sip, but opencode tui work ok with wisperflow

> ok, and win key + v, then select one item, also not work, but after selected, then do control shift v, works ok

只针对 `code === 'KeyV'` 放行的临时 Console 处理器启用后：

> after this done, control v ok, but win+v then select still not ok

## 源码摘录与对照范围

`static/terminal.js` 向 webterm 传入 `ctrlV: sipConfig.ctrlV === 'program' ? 'program' : 'paste'`。CLI 帮助原文：`Send Ctrl+V to the program as a key. By default Ctrl+V pastes`。Worker engine 封装未将该选项接到输入处理器。

Worker engine 输入处理器摘录：

```js
// Paste shortcuts produce a paste event; leave them to the browser.
if ((ev.metaKey || (ev.ctrlKey && ev.shiftKey)) && ev.code === 'KeyV') return;
```

未放行的普通 `Ctrl+V` 继续走 `ev.preventDefault()` 和 `post({ type: 'key', ... })`。真正收到浏览器 `paste` 事件时，处理器读取 `ev.clipboardData?.getData('text/plain')`，只在非空时 `post({ type: 'paste', text })`。这条 `paste` 路径传的是文本，事件仅带图片时不会把图片作为粘贴内容转给程序。

隔离逻辑对照（构造按键事件；未采集真实 Windows 标签页事件）：

| 条件 | 物理 Ctrl+V，`code='KeyV'` | 合成 Ctrl+V，`code=''` |
|---|---|---|
| Stock sip v0.10.1 Worker engine | `browserPasteAllowed=false`, `sentToPty=true` | `browserPasteAllowed=false`, `sentToPty=true` |
| 仅检查 `code === 'KeyV'` 的临时处理器 | `browserPasteAllowed=true`, `sentToPty=false` | `browserPasteAllowed=false`, `sentToPty=true` |

`code=''` 是此次对照的输入条件；它解释了用户反馈的一种机制。实际 Wispr Flow 和 `Win+V` 注入事件的字段、焦点顺序及剪贴板恢复时限没有在该标签页测量。

## 上游回执

`number: 25`, `state: OPEN`（发布后回读）。标题：`Worker engine ignores default ctrlV='paste' option and intercepts plain Ctrl+V (including Windows Win+V / dictation synthetic Ctrl+V)`。
