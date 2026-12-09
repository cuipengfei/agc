# Orca v1.4.300 运行面、视觉调试、Computer Use 与 Bot 权限核验摘录

- **Sources**:
  - https://orca.dev/docs/ways-to-run
  - https://github.com/stablyai/orca/blob/v1.4.300/docs/site/content/docs/remote-servers.mdx#L173-L220
  - https://orca.dev/docs/browser/design-mode
  - https://orca.dev/docs/editing/monaco
  - https://orca.dev/docs/review/annotate-ai-diff
  - https://orca.dev/docs/bots/security
  - https://orca.dev/docs/bots/connectors
  - https://orca.dev/docs/remote-servers
  - https://orca.dev/docs/review/github#tasks
  - https://orca.dev/docs/review/linear
  - https://orca.dev/docs/terminal
  - https://orca.dev/docs/cli/orchestration
  - https://orca.dev/docs/cli/computer-use
  - https://orca.dev/docs/agents/usage-tracking
  - https://orca.dev/changelog
  - https://orca.dev/changelog/1-4-265
  - https://orca.dev/changelog/1-4-268
  - https://orca.dev/changelog/1-4-294
  - https://orca.dev/changelog/1-4-300
- **Published**: 2026-10-30 to 2026-12-09
- **Collected**: 2026-12-09

## 版本与近期更新（2026-10 至 2026-12-09）

- 2026-10-30：changelog 列出插件与 macOS 后台 Computer Use。
- 2026-11-19（v1.4.265）：推出 Orca Bots。
- 2026-11-21（v1.4.268）：加入远程页面批注（要求远端支持新版批注工具）。
- 2026-12-07（v1.4.294）：加入多仓库项目，支持将包含多个仓库的目录作为一个项目打开，每仓库一个 worktree，并提供共享 Source Control 视图与合并拉取操作。
- 2026-12-09：最新发布版本为 v1.4.300。

## 运行形态与无头服务端边界

- 桌面端为 Electron GUI，另提供手机客户端、配对 Web 客户端、远程服务器与云 VM 模式；主要工作单元为 Git worktree 与文件夹工作区。
- v1.4.300 固定版本 `remote-servers.mdx` 说明：Linux 独立无头服务包不依赖 Electron、GTK 或 X11，但定位是远程服务端，不是 SSH 纯终端交互式多路复用器界面；且该无头服务包自身不包含浏览器 pane 或配对 Web 客户端。
- 终端内置支持 OSC 52、Kitty 键盘协议与多种图片协议，但文档不保证 vim、yazi、lazygit、omp 的全部原生终端特性均完全等同原生终端模拟器。

## 视觉调试闭环与 Computer Use 限制

- 官方内置 Monaco 编辑器、内置 Chromium 浏览器、Design Mode 与应用内行级/多行 diff 批注（可批量发送给 agent 修改后复审）。
- Design Mode 可在内置浏览器点选页面元素并发送 HTML、计算后 CSS、截图和备注；但源码位置定位仅在存在开发模式 source map 时可用。
- `orca computer`（Computer Use）操控内置浏览器之外的桌面应用，仍标为 Beta，依赖系统辅助权限（macOS 截图另需屏幕录制权限）：
  - macOS：多数操作可在后台执行，部分应用或拖拽需置前。
  - Windows：受 UI Automation 支持度限制，坐标点击、拖拽和部分键盘输入需置前。
  - Linux：Wayland 原生窗口不接受需要模拟鼠标或键盘的操作（即使置前也不行），GNOME Wayland 窗口截图会报错，且 Linux 目前不支持 `launch-app`。
  - Linux/Windows 操作内容会短暂经过本地操作文件。

## 看板、Bot 权限、编排与成本边界

- Orca 内置 GitHub Projects 看板与 Linear 看板视图，但工单与权限归属外部服务。
- Slack、GitHub、Linear 与 webhook 可触发 Orca Bots；默认仅所有者可直接提问，可按 Bot 增加允许名单，但官方明确说明受邀者触发的 Bot 使用**所有者的机器、账号和权限**，且新会话默认继承聊天权限（官方默认值为 `Full access`）。外部事件自动化与 webhook 不受“谁可以提问”名单的同一限制。
- 配对客户端各自持有可撤销 token；多 agent 编排文档标为 Experimental，且注明部分面板和开关暂不可用。
- 提供账户用量及本地估算成本，未见团队按任务权威账单；云 VM 由用户自己的云账号计费。
