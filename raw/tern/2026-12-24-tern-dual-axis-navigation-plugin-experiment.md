# Tern 双轴导航 CSS 插件实测与上游 Issue 记录（1.0.3 / main 8055aad）

> Source: 本机会话实测（`tern 1.0.3 (8055aad)`）；`https://github.com/stencil-hq/tern`（`main` 分支 commit `8055aad39be577abc82a0d5f1499d32e30988629`）源码；`https://github.com/stencil-hq/tern/issues/591`
> Collected: 2026-12-24
> Published: 2026-12-24

## 1. 问题与目标

用户提出：Herdr 同时有横向和纵向两个方向的空间，左侧栏与顶/底部横向栏各自负责一层；Tern 只能二选一，源码里「横向 tab 栏」与「左侧 session/tab 竖栏」互斥。目标是找到一种办法，让 Tern 同时保留左侧常驻工作区栏与顶/底部横向 Tab 条。

关键术语对照：

- Herdr 左侧栏一行一个 **Workspace**，顶/底部横栏显示当前 Workspace 的 **Tab**。
- Tern 对应层级叫 **Session**（内部数据结构与源码也使用 `space`，见 `app/tern/src/view/sessions.rs:26,105`）。
- 因此 Herdr 的双轴是两套独立层级的导航：左栏管 Workspace，横栏管当前 Workspace 的 Tab；并非把同一份 Tab 菜单摆两遍。

## 2. 先试方案：本地 CSS 插件 `dual-axis-tabs`

### 2.1 插件文件

新建目录 `~/.config/tern/plugins/dual-axis-tabs/`，三个文件：

`plugin.toml`：

```toml
schema = 1
id = "dual-axis-tabs"
name = "Dual Axis Tabs"
version = "0.1.0"
description = "Keep horizontal tabs visible alongside the left sidebar in Tiles and Dock layouts."
host = "host.luau"
styles = ["dual-axis.css"]
```

`host.luau`：

```lua
-- CSS-only plugin: styles are loaded from the manifest on desktop and web.
```

`dual-axis.css`：

```css
/* Keep the horizontal tab strip visible alongside the left sidebar in Tiles and Dock layouts. */
html:is(.lay-tiles, .lay-dock).tabs-v #tabbar .tb-tabs {
	display: flex;
}
```

### 2.2 加载与目录检查命令输出

- `tern --version`：`tern 1.0.3 (8055aad)`。
- `tern plugin reload`：无输出，退出码 0。
- `tern plugin list`：`dual-axis-tabs 0.1.0 Dual Axis Tabs — 0 blocks, 0 lenses  ready`。
- `tern plugin list --json`：`plugins[0].status = "ready"`，`problems = []`，`css` 字段包含上述 CSS 文本；`jit = true`、`canvas = true`。

### 2.3 无头截图验证

场景文件（临时，已删除）：

```text
size 1280 800
ready
tab new
session new "website"
ready
tab new
session switch "Default"
tabs vertical
layout tiles
shot dual-axis-tiles
layout dock
shot dual-axis-dock
```

命令：

```bash
tern plugin test ~/.config/tern/plugins/dual-axis-tabs /tmp/dual-axis-test.txt --out /tmp/tern-dual-axis-shots
```

输出摘要：

- 软件 Vulkan `llvmpipe` 提示无可用 GPU 驱动，帧全部用 CPU 绘制。
- 生成 `dual-axis-test` 与 `dual-axis-test-dark` 两组截图，每张 `1280x800@2`（2560×1600）；共 4 张 `dual-axis-tiles*.png` / `dual-axis-dock*.png` 及对应 `.layout.json`。
- 人工查看了两张暗色截图（`dual-axis-tiles-dark.png`、`dual-axis-dock-dark.png`）：左侧 `#sidebar` 与顶/底部横向 Tab 条同时可见且无重叠；`Tiles` 顶栏显示 `Default`、当前 Session 的两个 tab 与 `+`；`Dock` 底部胶囊显示相同 Tab 与命令输入框。

### 2.4 点击测试的范围与限制

场景文件（临时，已删除）使用：

- `click "#tabbar .tb-tabs .tt:first-child"`（`Tiles`）
- `click "#tabbar .tb-tabs .tt:last-child"`（`Dock`）

`tern plugin test` 两份场景均正常退出并生成截图；但未查看点击后的截图，也未正确解析 `.layout.json` 选中状态字段（按 `classes` 查找 `.tt` 得到空列表），因此**本次没有程序化断言点击后活动 Tab 真的切换**。

## 3. 用户实测反馈与结论

用户在真实界面操作后的反馈：

- 左侧竖栏与顶/底部横栏是同一份 Tab 菜单显示了两遍。
- 点击其中一边切换 Tab，另一边会跟着一起变化，两边选中态同步。
- 这与 Herdr 的做法不同：Herdr 的两条轴分别管理不同层级（侧栏 Workspace / 横栏当前 Workspace 的 Tab），互相独立。

结论：**纯 CSS 插件只能把已有的 `.tb-tabs` 露出来，得到的只是同一份 Tab 列表的重复渲染，无法形成独立双轴导航。**

## 4. 源码依据

以下均取自 `stencil-hq/tern` `main` 分支 commit `8055aad39be577abc82a0d5f1499d32e30988629`，2026-12-24 读取。

### 4.1 互斥样式与布局预留

- `app/tern/styles/tabs-layout.css:35-53`：

```css
html.tabs-v {
	#sidebar {
		...
		display: flex;
		position: fixed;
		top: 0;
		left: 0;
		bottom: 0;
		width: var(--vt-w);
		...
	}
	#panel {
		left: calc(var(--vt-room) * var(--tn-zoom, 1));
	}
	.tb-tabs {
		display: none;
	}
}
```

- `app/tern/styles/tabs-layout.css:55-60`：

```css
html.lay-tiles.tabs-v #tabbar {
	left: var(--vt-room);
}
html.tabs-v.tn-widgets #widgetbar {
	left: var(--vt-room);
}
html.lay-rail.tabs-h.tn-widgets #widgetbar {
	left: var(--rail-w);
}
```

- `app/tern/styles/layouts.css:66-71`：

```css
#tabbar,
#widgetbar,
#sidebar {
	display: none;
	zoom: var(--tn-zoom, 1);
}
```

- `app/tern/styles/dock.css:201-216`：`#tabbar` 在 Dock 下为 `left: 0; right: 0; bottom: calc(var(--tn-dock-foot) / var(--tn-zoom, 1)); height: 44px; padding: 0 24px; justify-content: center; pointer-events: none;`，且 `.tabs-v #tabbar { left: var(--vt-room); }`。

### 4.2 左栏工作区标题点击行为

`app/tern/src/view/vtabs.rs:785-800`：

```rust
ui.on_action::<NavGroupAction>(h.root, move |doc, action| {
	let action = *action;
	super::defer(doc, move |app| match action {
		NavGroupAction::Action => {
			// The shown session keeps its active tab: switching back to
			// the tab it was last left on would start the new tab in that
			// tab's directory instead of the focused pane's.
			if space != app.session.space {
				app.session.switch_space(space);
			}
			super::commands::Command::NewTab.run(app);
		},
		NavGroupAction::Toggle(folded) => app.session.set_folded(space, folded),
	});
	true
});
```

含义：点击工作区组头只触发 `Toggle(folded)`（折叠/展开）；只有组头的 `+` 按钮（`Action`）会先 `switch_space` 再执行 `NewTab`，或者点击组内某条 Tab 行才会切换工作区。

### 4.3 横栏数据仍在同步，故解隐藏后两边联动

`app/tern/src/view/tabbar.rs:1143-1177`：`pub fn sync(app: &mut Tern)` 中直接取当前 session 的 tab 行：

```rust
let rows = rows_in(app, app.session.space, &app.tabbar.picked);
```

后续用 `buttons(app)` 同步横栏按钮与选中状态；该同步路径没有因为 `vtabs::vertical(app)` 而跳过。因此在 `Vertical tabs` 下用 CSS 恢复 `.tb-tabs` 显示时，横向条与左侧树渲染的是同一批当前 Session 的 Tab 行，选中态天然一起变化。

`app/tern/src/view/sidebar.rs:5`：

```rust
//! `#sidebar` shows only with vertical tabs (`html.tabs-v`, `tabs.css`); the
//! rows and the filter are `vtabs`'s.
```

`app/tern/src/view/tabbar.rs:855-865` 的 `anchor(app)` 与 `1019-1030` 的 `focus_tabs(app)` 在垂直模式下也会优先指向 `vtabs` 的行/列表。若实现真正的双轴，需要让弹窗锚点与键盘聚焦回到横向 `#tabbar`。

### 4.4 插件 SDK 边界

- `app/tern-plugins/src/replica/slots.rs:12-24` 定义了 `Slot::Sidebar`，序列化名 `sidebar.panel`，说明插件具备侧栏挂载槽位。
- `app/tern-plugins/types/tern.d.luau:1233-1259, 2847` 定义 `SessionsCx` 并在 `WindowCx` 中暴露为 `cx.sessions`，包含 `list`、`current`、`create`、`switch`、`rename`、`close`、`lock`、`unlock`，标注为 `Window only`。桌面窗口插件可以据此列出 Session 并切换（`cx.sessions.switch`）；该 API 存在，完整双轴侧栏插件尚未实测。Web 端不运行 `window.luau`，无法使用该接口绘制侧栏。
- 既有插件架构边界：桌面与 iOS 的 `window.luau` 运行窗口半部，Web 端不运行任何 Lua，只消费 host catalog；因此依赖 `window.luau` 重绘侧栏的方案无法覆盖 `tern web serve`。
- 插件清单规范：`docs/src/reference/manifest.md` 要求 `schema = 1`，`id` 为小写字母开头、长度 1–32 的 `[a-z0-9-]`，并要求 `host`/`window`/`ui`/`syntaxes` 至少一项；未知键会报错。

## 5. 可行的代码路径（未实施）

若要让 Tern 具备与 Herdr 等价的双轴，需改源码（或由上游实现），涉及：

1. 在 `Tiles`/`Dock` 等保留横向栏的布局中允许 `.tb-tabs` 与 `#sidebar` 同时显示。
2. 左侧栏仅列 Session（一行一个 Session），点击 Session 行调用 `app.session.switch_space(space)`；隐藏同一 Session 下的子 Tab 行，或另设模式。
3. 保持横向栏只显示当前 Session 的 Tab；`anchor` 与 `focus_tabs` 在双轴模式下指向横向条。
4. 桌面端与 `tern web serve` 共用同一 Rust 渲染路径，可同时生效。

- 桌面端候选路径（未实测）：可用 `sidebar.panel` 槽位与 `cx.sessions` 自绘 Session-only 侧栏，但需重做现有侧栏交互，且 Web 端不运行 `window.luau`，无法覆盖 `tern web serve`。

## 6. 上游 Issue 与查重

- 已提交 issue：`https://github.com/stencil-hq/tern/issues/591`
- 标题：`Feature request: Session-only left sidebar combined with horizontal tab bar`
- 正文包含：当前一维导航痛点、双轴侧栏提案、为何 CSS 插件无法替代，以及 `cx.sessions` 插件接口的桌面可用性与 Web 限制、预期行为。
- 查重：检索 `sidebar horizontal tabs`、`sessions sidebar`、`session list horizontal`、`tabs vertical horizontal both`、`workspace sidebar` 等关键词；`#134` 是按目录分组历史聊天，`#495` 是插件侧栏槽位，均未覆盖本需求。

## 7. 清理与当前状态

- 插件卸载命令：`tern plugin remove dual-axis-tabs`，输出 `removed dual-axis-tabs (/home/cpf/.config/tern/plugins/dual-axis-tabs)`。
- 复查 `tern plugin list`：`no plugins`；`~/.config/tern/plugins` 目录为空。
- 临时测试场景与截图目录已清理。
- 本轮未修改 Tern 自身源码，也未验证 `tern web serve` 页面。
