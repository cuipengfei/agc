# VS Code 1.149 Rust + WebAssembly 加速说明与本机 WSL serve-web 核查

> Source: 用户粘贴的微信公众平台图文摘录（引用 https://code.visualstudio.com/updates/v1_149 与 https://github.com/microsoft/vscode-textmate/pull/315）及本机 WSL VS Code Insiders 核查
> Collected: 2026-12-16
> Published: Unknown

## 一、文章摘录：VS Code 1.149 两项 Rust + WebAssembly 加速

VS Code 1.149 更新日志（https://code.visualstudio.com/updates/v1_149）引入了两项底层改用 Rust 并编译为 WebAssembly 的编辑器性能优化：

1. **实验性编辑器 GPU 渲染器（`@vscode/editor-view`）**
   - 绕开传统网页 DOM 节点拼接渲染，直接调用 GPU 绘制编辑区画面。
   - 官方在 MacBook Pro（M5 Pro，120 Hz）上的同台对比：
     - 普通文件滚动跑满 120 帧时，每帧 CPU 耗时省掉 27%。
     - 关闭自动换行的长行文件，每帧 CPU 耗时砍掉 57%。
     - 5K 尺寸窗口塞满 10 px 字号代码，开启空白符显示、括号配对参考线、内联提示和数千处搜索高亮并拖动滚动条：DOM 渲染掉到 68 帧，Rust GPU 渲染器稳在 115 帧。
     - 主线程限速 4 倍时：DOM 渲染跌成 43 帧，GPU 渲染器跑出 114 帧。
   - 开启后当前所有编辑窗口立刻切换，无需重启；若某窗口在 GPU 模式下触发渲染异常，自动回退 DOM 渲染直到手动重载窗口。

2. **TextMate 语法高亮引擎 Rust/WASM 移植（`vscode-textmate` PR #315）**
   - 仓库：https://github.com/microsoft/vscode-textmate，改动记录：https://github.com/microsoft/vscode-textmate/pull/315。
   - 将核心从 TypeScript 逐文件移植到 Rust，并优化底层 C 语言正则库 Oniguruma 的匹配路径，打包为 WebAssembly 模块；在 VS Code 内置 109 组语法高亮测试集上零差异。
   - 速度对比：多数语言分词快 2 到 3 倍；20 万行 JavaScript 文件从 9 秒压到 3.5 秒；近 1.8 万行 TypeScript 文件从 885 毫秒降到 328 毫秒。
   - 内存对比：20 万行 JS 文件保存每行分词状态的内存从 130 MB 降到 70 MB；整套进程跑完 58 种语言、123 个文件后的内存占用从 937 MB 降到 446 MB。
   - 需要在窗口启动时加载，修改配置后需执行 `Developer: Reload Window` 生效。

3. **文章给出的开启配置（适用于 VS Code 1.149 及更新版本）**

```json
{
  "editor.experimentalGpuAcceleration": "on",
  "editor.textMateWebAssembly": true
}
```

## 二、本机 WSL VS Code Insiders 核查记录（2026-12-16）

### 1. 安装版本与后台进程

- 桌面安装包元数据：`/usr/share/code-insiders/resources/app/package.json` 与 `product.json` 显示 `1.152.0-insider`，commit `5c6958af0a7f476e35087488e2eb2f1e61f4c89f`，构建时间 `2026-12-16T00:22:33Z`。
- 后台服务进程：`code-insiders serve-web --host 127.0.0.1 --port 6689 --without-connection-token --accept-server-license-terms`（由 `/usr/share/code-insiders/bin/code-tunnel-insiders` 托管，PID 890 / 902 / 1133）。
- 进程句柄与服务状态：
  - PID 890 / 902 / 1133 的 `/proc/<pid>/fd` 中原桌面安装二进制已标记为 `(deleted)`。
  - PID 1133 持有 `~/.vscode-insiders/cli/serve-web/.locks/5c6958af0a7f476e35087488e2eb2f1e61f4c89f` 与 `/tmp/.tmpNZHwmn/vscode-server-linux-x64-web.tar.gz`（大小 13894680 字节）。
  - 访问 `http://127.0.0.1:6689/version` 返回 HTTP 202：`The latest version of the Visual Studio Code Server is downloading, please wait a moment...`。
  - `~/.vscode-insiders/cli/serve-web/5c6958af0a7f476e35087488e2eb2f1e61f4c89f` 目录尚未解压生成。

### 2. 桌面端与 serve-web 产物打包对照

- 桌面端 `/usr/share/code-insiders/resources/app/`：
  - 存在 `node_modules.asar.unpacked/@vscode/editor-view/dist/editor_view_wasm_bg-BfJ-4b5R.wasm`（2608733 字节），该 `.unpacked` 目录下仅此 1 个文件；其余 JS 入口与元数据在 `node_modules.asar` 归档内。
  - 存在 `node_modules.asar.unpacked/vscode-textmate/release/wasm/vscode-textmate.wasm`。
- `serve-web` 缓存目录 `~/.vscode-insiders/cli/serve-web/` 中已解压的最近 5 个版本：
  - `1.151.0-insider`（`29995c8b2d`，`2026-12-14T12:56:39+01:00`）：`editor-view=0`，`textmate-wasm=1`
  - `1.151.0-insider`（`fe7fbeb4f4`，`2026-12-11T15:36:11-08:00`）：`editor-view=0`，`textmate-wasm=1`
  - `1.151.0-insider`（`20d998eddb`，`2026-12-11T08:27:12Z`）：`editor-view=0`，`textmate-wasm=1`
  - `1.151.0-insider`（`8210c00322`，`2026-12-10T01:00:37Z`）：`editor-view=0`，`textmate-wasm=1`
  - `1.150.0-insider`（`c1c08d4bc3`，`2026-12-08T21:19:55-08:00`）：`editor-view=0`，`textmate-wasm=1`
  - 以上 5 版均包含 `node_modules/vscode-textmate/release/wasm/vscode-textmate.wasm`，均不含 `@vscode/editor-view`。

### 3. 配置定义、回退逻辑与本机变更

- `workbench.desktop.main.js` 与 `serve-web` 的 `out/vs/code/browser/workbench/workbench.js`（`29995c8b2d`）：
  - `editor.textMateWebAssembly`：`type: "boolean"`，`default: false`，`scope: 4`，`experiment: { mode: "startup" }`；内置说明 `nls[306]`：`Controls whether TextMate grammars are tokenized by the WebAssembly build of the Rust port of vscode-textmate instead of its JavaScript implementation. Requires a window reload.`
  - `editor.experimentalGpuAcceleration`：`default: "off"`，枚举 `["off", "on", "editorView"]`；校验逻辑将 `"on"` 映射为 `"editorView"`；内置说明 `nls[512]`：`Use the experimental @vscode/editor-view (Rust/WASM) GPU renderer when the application includes it, and DOM-based rendering otherwise.`
  - `workbench.js` 的 `_initialize()` 调用 `await import(\`${l1("@vscode/editor-view","dist/index.js")}\`)` 与 `t.EditorView.create(...)`；初始化或设备恢复失败时调用 `disableEditorView()` 自动回退 DOM 渲染。
  - `out/server-main.js` 包含 `vs/../../node_modules` 路径常量与 `.wasm: "application/wasm"` MIME 映射。
- 本机配置变更：
  - 原 `~/.vscode-server-insiders/data/Machine/settings.json` 仅含 `terminal.integrated.gpuAcceleration: "on"`（终端 GPU 加速），不含上述两项编辑器配置。
  - 已向 `~/.vscode-server-insiders/data/Machine/settings.json` 写入 `"editor.textMateWebAssembly": true`（未写入 `editor.experimentalGpuAcceleration`），`python3` `json.load` 校验共 21 个键合法。
- 未核查边界：
  - `5c6958af` 压缩包尚未解压完成，未核实该版 `serve-web` 是否开始打包 `@vscode/editor-view`。
  - 未提取桌面端 `node_modules.asar` 内的 `@vscode/editor-view/dist/index.js`，未核查 `server-main.js` 对 `node_modules` 静态文件的白名单限制，也未在 Chrome 中实测手动补包加载。
