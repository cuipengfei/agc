# Herdr App、herdr-core 源码边界、安全模型与第三方扩展核验摘录

- **Sources**:
  - https://herdr.dev/mobile/
  - https://herdr.dev/core/
  - https://herdr.dev/tui/docs/session-state/
  - https://herdr.dev/tui/docs/plugins/
  - https://github.com/herdrdev/herdr/blob/v0.9.5/CHANGELOG.md#L1-L15
  - https://github.com/herdrdev/herdr-app/blob/v0.1.21/CHANGELOG.md#L1-L33
  - https://github.com/herdrdev/herdr-core/blob/v0.1.23/CHANGELOG.md#L1-L7
  - https://github.com/herdrdev/herdr-app/blob/68723d07aba8ce0413e67e716d6a81e73c5e4e39/defaults/mods/files/main.js#L1-L4
  - https://github.com/herdrdev/herdr-app/blob/68723d07aba8ce0413e67e716d6a81e73c5e4e39/defaults/mods/changes/main.js#L230-L280
  - https://github.com/herdrdev/herdr-core/blob/eba403a9d6a66be78e603a478578e8202f42c324/docs/security.md#L1-L25
  - https://github.com/derangga/herdr-review-annotate/blob/17ffd37259237e81abc6874e44ab72d6ca84d459/README.md#L234-L253
  - https://github.com/werlang/herdr-file-editor/blob/d1ac1ef73144f685f24c444622f830f8b18adbbd/README.md#L53-L74
  - https://github.com/MattJColes/herdr-web-browser/blob/04638d7a140329dac6c9176cc9a5b9ce7f86c85a/README.md#L163-L175
  - https://github.com/jhionan/herdr-computer-use/blob/943f52fe76f25b0758dc06d19528fb39c0b52007/README.md#L1-L17
  - https://github.com/dissonantP/herdr-web/blob/05e393587969ce8cba8538f66fc20519c5827b40/README.md#L1-L5
  - https://www.bitdoze.com/best-herdr-clients
- **Published**: 2026-10-14 to 2026-12-08
- **Collected**: 2026-12-09

## 两条独立产品线与版本快照

- Herdr 目前存在两条独立产品线：原版 Herdr TUI（稳定版 changelog 为 v0.9.5，2026-10-14）使用独立后台服务器；桌面版 Herdr App（v0.1.21，2026-12-08）与官方手机 App 使用 herdr-core（v0.1.23，2026-12-01）。
- 两条产品线的服务器不互通，不共享正在运行的 agent；官方手机 App 经 SSH 直连 herdr-core，不能直接连接 Herdr TUI 服务器，也不需要 Herdr 账号或厂商中转。
- Herdr App v0.1.19 加入 WSL 集成；herdr-core v0.1.23 支持符合 OSC 7577 的程序在重启后恢复。

## Herdr App 默认 mods 与界面可改写机制

- Herdr App 将布局、侧栏、标签页和 JavaScript mods 保存为本地可编辑文件，支持热重载，可由 agent 直接改写界面或增减面板。
- 官方默认内置 mods 源码核对：
  - `defaults/mods/files/main.js`：默认 `Files` 面板为只读文件预览，不含内置代码编辑保存能力。
  - `defaults/mods/changes/main.js`：默认 `Changes` 面板支持查看 diff 和提交，提交动作会执行 `git add -A`。
- Herdr TUI 插件 v1 通过清单声明动作、事件和终端 pane，不支持动态动作注册或原生非终端插件 UI，且插件不受沙箱限制。

## herdr-core 安全与权限边界

- `herdr-core/docs/security.md` 明确说明：herdr-core 不是沙箱，也不是权限代理；任何能连接其 API 的客户端都可以以运行账号的操作系统权限操作文件与终端，没有独立的逐客户端权限检查。
- 官方体系内未见团队 RBAC、共享算力池或按任务成本核算。

## 第三方社区扩展与非官方客户端边界

- 代码编辑器：`werlang/herdr-file-editor`（第三方 mod，提供可编辑并保存的代码编辑器面板）。
- 图形行级 diff 批注：`derangga/herdr-review-annotate`（第三方 mod，提供图形 diff 行级评论）。
- 浏览器与元素拾取：`MattJColes/herdr-web-browser`（第三方 mod，声称支持面板内浏览器点选元素，将选择器、HTML、计算样式与截图发送给 agent）。
- 桌面操控：`jhionan/herdr-computer-use`（第三方独立 macOS helper / MCP，需系统辅助功能与录屏授权，非 Herdr App 官方内置能力，未声明 Linux / Windows 支持）。
- 非官方 Web 客户端：官方无 Web 客户端，但社区存在面向 herdr-core 的 `dissonantP/herdr-web`。
- 以上第三方项目均基于各自仓库 README 核对，未在本机安装实测。
