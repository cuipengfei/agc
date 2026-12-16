# VS Code 1.149 Rust + WebAssembly 加速在 WSL serve-web 中的可用性

> Sources: 微信公众平台图文摘录（引用 VS Code 1.149 更新日志与 vscode-textmate PR #315）, Unknown; 本机 WSL VS Code Insiders 核查, 2026-12-16
> Raw: [2026-12-16-vscode-1-149-rust-wasm-acceleration](../../raw/vscode/2026-12-16-vscode-1-149-rust-wasm-acceleration.md)
> Updated: 2026-12-16

## Overview

VS Code 1.149 引入了两项用 Rust 重写并编译为 WebAssembly 的编辑区性能加速：TextMate 语法高亮引擎（`editor.textMateWebAssembly`）和实验性编辑区 GPU 渲染器（`editor.experimentalGpuAcceleration`）。两项在代码中均默认关闭。在 WSL 运行 `code-insiders serve-web` 的浏览器工作台模式下，两项表现不同：TextMate WASM 服务端已携带对应 `.wasm` 文件，手动开启并重载窗口即可生效；编辑区 GPU 渲染器依赖的 `@vscode/editor-view` 未被打包进 `serve-web`（核查覆盖 `1.150.0-insider` 至 `1.151.0-insider` 共 5 个版本），打开开关后浏览器端动态导入失败并自动回退 DOM 渲染。

## 两项加速的特性与默认行为

| 配置项 | 默认值 | 生效方式 | 桌面端（`1.152.0-insider`） | WSL `serve-web`（`1.150.0-insider` 至 `1.151.0-insider`） |
| --- | --- | --- | --- | --- |
| `editor.textMateWebAssembly` | `false` | 需重载窗口（`Developer: Reload Window`） | 已打包 `vscode-textmate.wasm`，开启有效 | 已打包 `vscode-textmate.wasm`，开启有效 |
| `editor.experimentalGpuAcceleration` | `"off"` | 保存设置即切换，异常自动回退 DOM | 已打包 `@vscode/editor-view`，开启有效 | 未打包 `@vscode/editor-view`，自动回退 DOM |

### TextMate 语法高亮 Rust/WASM（`vscode-textmate` PR #315）

- 核心逻辑从 TypeScript 移植到 Rust 并优化 Oniguruma 正则匹配路径，编译为 `vscode-textmate/release/wasm/vscode-textmate.wasm`，在内置 109 组语法高亮测试集上零差异。
- 摘录中的官方对比数据：多数语言分词快 2 到 3 倍（20 万行 JavaScript 文件由 9 秒降至 3.5 秒，1.8 万行 TypeScript 文件由 885 毫秒降至 328 毫秒）；内存方面，20 万行 JS 文件行状态内存由 130 MB 降至 70 MB，58 种语言 123 个文件总内存由 937 MB 降至 446 MB。
- 在 `workbench.desktop.main.js` 与 `serve-web` 的 `out/vs/code/browser/workbench/workbench.js` 中，该配置定义为布尔值，默认 `false`，`scope: 4`，`experiment: { mode: "startup" }`，仅在窗口启动时读取。

### 实验性编辑区 GPU 渲染器（`@vscode/editor-view`）

- 绕开网页 DOM 节点渲染，直接经 WebAssembly 调用 GPU 绘制编辑区。
- 摘录中的官方对比数据（MacBook Pro M5 Pro，120 Hz）：普通滚动 120 帧下每帧 CPU 耗时降 27%；关闭自动换行的长行文件降 57%；5K 尺寸 10 px 字号重负载拖动滚动条时，DOM 掉至 68 帧而 GPU 稳在 115 帧；主线程限速 4 倍时，DOM 跌至 43 帧而 GPU 为 114 帧。
- 配置可选 `"off"`、`"on"`、`"editorView"`，校验逻辑将 `"on"` 映射为 `"editorView"`。内置说明（`nls[512]`）写明仅在应用包含 `@vscode/editor-view` 时启用，否则回退 DOM 渲染。

## serve-web 打包差异与手动补包边界

2026-12-16 核查本机 WSL 安装版与缓存目录：

- **桌面端目录**（`/usr/share/code-insiders/resources/app/`，`1.152.0-insider`，commit `5c6958af0a7f476e35087488e2eb2f1e61f4c89f`，构建时间 `2026-12-16T00:22:33Z`）：同时包含 `node_modules.asar.unpacked/vscode-textmate/release/wasm/vscode-textmate.wasm` 与 `node_modules.asar.unpacked/@vscode/editor-view/dist/editor_view_wasm_bg-BfJ-4b5R.wasm`（2608733 字节）；`@vscode/editor-view` 的其余 JS 入口（如 `dist/index.js`）打包在 `node_modules.asar` 归档内。
- **`serve-web` 缓存目录**（`~/.vscode-insiders/cli/serve-web/`）：已解压的最近 5 个版本（`29995c8b2d`、`fe7fbeb4f4`、`20d998eddb`、`8210c00322`、`c1c08d4bc3`）均包含 `node_modules/vscode-textmate/release/wasm/vscode-textmate.wasm`，均不含 `@vscode/editor-view`。
- **浏览器端加载与回退机制**：`out/vs/code/browser/workbench/workbench.js` 的 `_initialize()` 调用 `l1("@vscode/editor-view","dist/index.js")` 动态导入并执行 `EditorView.create(...)`；`out/server-main.js` 含有 `vs/../../node_modules` 路径常量与 `.wasm` 的 `application/wasm` MIME 映射。加载或初始化失败时，前端调用 `disableEditorView()` 回退 DOM 渲染。

关于能否手动把桌面端 `@vscode/editor-view` 补进 `serve-web` 目录，目前仅能基于机制判断，存在三项限制与未验证点：

1. 只复制 `.unpacked` 里的 `.wasm` 不够，必须同时从 `node_modules.asar` 提取 JS 入口文件合并放入 `serve-web/<commit>/node_modules/@vscode/editor-view/`。
2. 尚未核实 `server-main.js` 对 `node_modules` 静态请求是否存在白名单限制，也未提取 `dist/index.js` 验证其是否完全脱离桌面端接口或在 Chrome 中实测。
3. `serve-web` 每次 Insiders 更新都会切换到新的 `<commit>` 目录，手动补包会在更新后失效。

## 本机配置与进程状态记录

- **配置写入**：`~/.vscode-server-insiders/data/Machine/settings.json` 原先只有 `terminal.integrated.gpuAcceleration: "on"`（仅作用于终端，不作用于编辑区）。2026-12-16 已写入 `"editor.textMateWebAssembly": true`，未写入 `editor.experimentalGpuAcceleration`，`python3` `json.load` 校验共 21 个键合法。该设置需在浏览器端刷新页面或执行 `Developer: Reload Window` 后生效。
- **升级后旧进程现象**：后台运行的 `code-insiders serve-web --host 127.0.0.1 --port 6689`（PID 890 / 902 / 1133）因桌面包升级覆盖后未重启，`/proc/<pid>/fd` 中原二进制已标为 `(deleted)`；PID 1133 持有 `5c6958af` 锁文件与 `/tmp/.tmpNZHwmn/vscode-server-linux-x64-web.tar.gz`（13894680 字节），`http://127.0.0.1:6689/version` 持续返回 HTTP 202 下载提示。由于 `5c6958af` 尚未解压完成，该版 `serve-web` 是否新打包了 `@vscode/editor-view` 尚未核实。

## See Also

- [VS Code serve-web 的设置分层：浏览器 User 与 WSL Remote](serve-web-settings-layers.md)
